import React, { useState } from 'react';
import {
  Save,
  ArrowLeft,
  Plus,
  ArrowUp,
  ArrowDown,
  Search,
  AlertCircle,
  KeyRound,
} from 'lucide-react';
import { useCodeRoyale } from '../../context/CodeRoyaleContext';
import { api } from '../../services/api';
import { AntiCheatStrictness, Contest, Problem } from '../../types';
import { AddProblemModal } from '../AddProblemModal';

function toLocalDateTimeInput(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

interface ContestEditorProps {
  initialContest?: Contest | null;
  onCancel: () => void;
  onSaved: (contest: Contest) => void;
}

export const ContestEditor: React.FC<ContestEditorProps> = ({
  initialContest,
  onCancel,
  onSaved,
}) => {
  const { problems, refreshProblems } = useCodeRoyale();
  const isEditMode = !!initialContest;

  const now = new Date();
  const defaultStart = initialContest ? toLocalDateTimeInput(initialContest.startTime) : toLocalDateTimeInput(now.toISOString());
  const defaultDuration = initialContest ? initialContest.durationMinutes : 90;
  const defaultEnd = initialContest
    ? toLocalDateTimeInput(initialContest.endTime)
    : toLocalDateTimeInput(new Date(now.getTime() + defaultDuration * 60 * 1000).toISOString());

  const [title, setTitle] = useState(initialContest?.title || '');
  const [description, setDescription] = useState(
    initialContest?.description || 'Solve algorithmic problems under real-time execution and Sentinel proctoring.'
  );
  const [isPrivate, setIsPrivate] = useState(initialContest ? initialContest.isPrivate : true);
  const [accessCode, setAccessCode] = useState(initialContest?.accessCode || 'ROYALE-2026');
  const [startLocal, setStartLocal] = useState(defaultStart);
  const [endLocal, setEndLocal] = useState(defaultEnd);
  const [durationMinutes, setDurationMinutes] = useState(defaultDuration);
  const [strictness, setStrictness] = useState<AntiCheatStrictness>(
    initialContest?.antiCheatStrictness || 'strict'
  );
  const [statusOverride, setStatusOverride] = useState<'AUTO' | 'UPCOMING' | 'LIVE' | 'ENDED'>(
    initialContest?.statusOverride || 'AUTO'
  );

  const [attachedProblems, setAttachedProblems] = useState<Array<{ problemId: string; points: number }>>(
    initialContest
      ? initialContest.problems.map((p) => ({ problemId: p.problemId, points: p.points }))
      : problems.slice(0, 2).map((p, i) => ({ problemId: p.id, points: i === 0 ? 3 : 5 }))
  );

  const [probSearch, setProbSearch] = useState('');
  const [showAddProblemModal, setShowAddProblemModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleStartChange = (val: string) => {
    setStartLocal(val);
    const s = new Date(val).getTime();
    if (Number.isFinite(s)) {
      setEndLocal(toLocalDateTimeInput(new Date(s + durationMinutes * 60 * 1000).toISOString()));
    }
  };

  const handleDurationChange = (mins: number) => {
    const clean = Math.max(5, mins || 5);
    setDurationMinutes(clean);
    const s = new Date(startLocal).getTime();
    if (Number.isFinite(s)) {
      setEndLocal(toLocalDateTimeInput(new Date(s + clean * 60 * 1000).toISOString()));
    }
  };

  const handleEndChange = (val: string) => {
    setEndLocal(val);
    const s = new Date(startLocal).getTime();
    const e = new Date(val).getTime();
    if (Number.isFinite(s) && Number.isFinite(e) && e > s) {
      setDurationMinutes(Math.max(5, Math.round((e - s) / 60000)));
    }
  };

  const toggleProblem = (probId: string) => {
    setAttachedProblems((prev) => {
      if (prev.some((p) => p.problemId === probId)) {
        return prev.filter((p) => p.problemId !== probId);
      }
      return [...prev, { problemId: probId, points: 5 }];
    });
  };

  const moveProblem = (idx: number, dir: -1 | 1) => {
    const next = idx + dir;
    if (next < 0 || next >= attachedProblems.length) return;
    const copy = [...attachedProblems];
    const [item] = copy.splice(idx, 1);
    copy.splice(next, 0, item);
    setAttachedProblems(copy);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!title.trim()) {
      setError('Contest title is required.');
      return;
    }
    if (attachedProblems.length === 0) {
      setError('Attach at least one problem to the contest.');
      return;
    }

    const startDate = new Date(startLocal);
    const endDate = new Date(endLocal);
    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime()) || endDate <= startDate) {
      setError('End time must be after start time.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description,
        isPrivate,
        accessCode: isPrivate ? accessCode.trim().toUpperCase() : '',
        startTime: startDate.toISOString(),
        endTime: endDate.toISOString(),
        durationMinutes,
        statusOverride: statusOverride === 'AUTO' ? null : statusOverride,
        antiCheatStrictness: strictness,
        allowPaste: strictness === 'standard',
        maxTabSwitchesAllowed: strictness === 'extreme' ? 1 : strictness === 'strict' ? 3 : 5,
        problems: attachedProblems as Contest['problems'],
      };

      const res = isEditMode
        ? await api.updateContest(initialContest!.id, payload)
        : await api.createContest(payload);

      onSaved(res.contest);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const filteredProblems = problems.filter(
    (p) =>
      p.title.toLowerCase().includes(probSearch.toLowerCase()) ||
      p.tags.some((t) => t.toLowerCase().includes(probSearch.toLowerCase()))
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <button type="button" onClick={onCancel} className="btn-secondary">
            <ArrowLeft size={15} /> Back to Contests
          </button>

          <button type="submit" disabled={saving} className="btn-primary" style={{ padding: '10px 22px' }}>
            <Save size={15} />
            {saving ? 'Saving...' : isEditMode ? 'Update Contest' : 'Create Contest'}
          </button>
        </div>

        {error && (
          <div
            style={{
              background: 'var(--verdict-wa-bg)',
              border: '1px solid var(--verdict-wa-border)',
              color: 'var(--verdict-wa)',
              padding: '10px 14px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '13px',
            }}
          >
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        {/* Contest Metadata & Schedule */}
        <div
          style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '12px',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
            1. Contest Details &amp; Schedule
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '14px' }}>
            <div>
              <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                CONTEST TITLE *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. CODE ROYALE Weekly Round #12"
                style={{ width: '100%' }}
                required
              />
            </div>

            <div>
              <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                STATUS MODE
              </label>
              <select
                value={statusOverride}
                onChange={(e) => setStatusOverride(e.target.value as 'AUTO' | 'UPCOMING' | 'LIVE' | 'ENDED')}
                style={{ width: '100%' }}
              >
                <option value="AUTO">Automatic (from Start &amp; End time)</option>
                <option value="LIVE">Force LIVE</option>
                <option value="UPCOMING">Force UPCOMING</option>
                <option value="ENDED">Force ENDED</option>
              </select>
            </div>
          </div>

          <div>
            <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
              DESCRIPTION
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={{ width: '100%' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 140px', gap: '14px' }}>
            <div>
              <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                START TIME
              </label>
              <input
                type="datetime-local"
                value={startLocal}
                onChange={(e) => handleStartChange(e.target.value)}
                style={{ width: '100%' }}
                required
              />
            </div>

            <div>
              <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                END TIME
              </label>
              <input
                type="datetime-local"
                value={endLocal}
                onChange={(e) => handleEndChange(e.target.value)}
                style={{ width: '100%' }}
                required
              />
            </div>

            <div>
              <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                DURATION (min)
              </label>
              <input
                type="number"
                min={5}
                max={1440}
                value={durationMinutes}
                onChange={(e) => handleDurationChange(Number(e.target.value))}
                style={{ width: '100%' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', alignItems: 'end' }}>
            <div>
              <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                SENTINEL ANTI-CHEAT LEVEL
              </label>
              <select
                value={strictness}
                onChange={(e) => setStrictness(e.target.value as AntiCheatStrictness)}
                style={{ width: '100%' }}
              >
                <option value="standard">Standard (Max 5 tab switches, paste allowed)</option>
                <option value="strict">Strict (Max 3 tab switches, fullscreen required, paste flagged)</option>
                <option value="extreme">Extreme (Max 1 tab switch, strict proctoring)</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                <input
                  type="checkbox"
                  checked={isPrivate}
                  onChange={(e) => setIsPrivate(e.target.checked)}
                  style={{ width: '16px', height: '16px' }}
                />
                Private PIN
              </label>

              {isPrivate && (
                <div style={{ display: 'flex', flex: 1, gap: '6px' }}>
                  <input
                    type="text"
                    value={accessCode}
                    onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                    placeholder="ROYALE-2026"
                    style={{ flex: 1, fontFamily: 'var(--font-mono)', fontWeight: 700, textTransform: 'uppercase' }}
                  />
                  <button
                    type="button"
                    onClick={() => setAccessCode(`CR-${Math.floor(100000 + Math.random() * 900000)}`)}
                    className="btn-secondary"
                    title="Generate random PIN"
                    style={{ padding: '6px 10px' }}
                  >
                    <KeyRound size={14} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Attached Problems Order & Points */}
        <div
          style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '12px',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
                2. Contest Problems ({attachedProblems.length} Selected)
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                Attach existing problems with custom point values, reorder them, or create a new problem inline.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAddProblemModal(true)}
              className="btn-secondary"
              style={{ fontSize: '12.5px' }}
            >
              <Plus size={14} color="var(--accent-amber)" />
              Create &amp; Attach New Problem
            </button>
          </div>

          {attachedProblems.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {attachedProblems.map((ap, idx) => {
                const prob = problems.find((p) => p.id === ap.problemId);
                return (
                  <div
                    key={ap.problemId}
                    style={{
                      background: 'var(--bg-tertiary)',
                      border: '1px solid var(--accent-amber-border)',
                      borderRadius: '8px',
                      padding: '10px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontWeight: 800, color: 'var(--accent-amber)', fontSize: '13px' }}>
                        Q{idx + 1}
                      </span>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '13.5px', color: 'var(--text-primary)' }}>
                          {prob?.title || ap.problemId}
                        </div>
                        <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                          {prob?.difficulty} • {prob?.sampleTestCases.length || 0} sample / {prob?.hiddenTestCasesCount ?? prob?.hiddenTestCases.length ?? 0} hidden cases
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Points:</span>
                      <input
                        type="number"
                        min={1}
                        max={100}
                        value={ap.points}
                        onChange={(e) => {
                          const pts = Number(e.target.value);
                          setAttachedProblems((prev) =>
                            prev.map((item) => (item.problemId === ap.problemId ? { ...item, points: pts } : item))
                          );
                        }}
                        style={{ width: '68px', textAlign: 'center', fontWeight: 700, padding: '4px 6px' }}
                      />
                      <button
                        type="button"
                        onClick={() => moveProblem(idx, -1)}
                        disabled={idx === 0}
                        className="btn-secondary"
                        style={{ padding: '4px 6px' }}
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveProblem(idx, 1)}
                        disabled={idx === attachedProblems.length - 1}
                        className="btn-secondary"
                        style={{ padding: '4px 6px' }}
                      >
                        <ArrowDown size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleProblem(ap.problemId)}
                        className="btn-danger"
                        style={{ padding: '4px 8px', fontSize: '11.5px' }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Available Problem Picker */}
          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '14px' }}>
            <div style={{ position: 'relative', marginBottom: '10px', maxWidth: '360px' }}>
              <Search size={14} color="var(--text-muted)" style={{ position: 'absolute', left: '10px', top: '10px' }} />
              <input
                type="text"
                value={probSearch}
                onChange={(e) => setProbSearch(e.target.value)}
                placeholder="Search problem bank to attach..."
                style={{ width: '100%', paddingLeft: '32px', height: '34px', fontSize: '12.5px' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '8px', maxHeight: '220px', overflowY: 'auto' }}>
              {filteredProblems.map((p) => {
                const isAttached = attachedProblems.some((ap) => ap.problemId === p.id);
                return (
                  <div
                    key={p.id}
                    onClick={() => toggleProblem(p.id)}
                    style={{
                      padding: '9px 12px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      border: isAttached ? '1px solid var(--accent-amber-border)' : '1px solid var(--border-subtle)',
                      background: isAttached ? 'var(--accent-amber-bg)' : 'var(--bg-tertiary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '12.5px', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {p.title}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{p.difficulty}</div>
                    </div>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: isAttached ? 'var(--accent-amber)' : 'var(--text-secondary)' }}>
                      {isAttached ? 'Attached' : '+ Attach'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </form>

      <AddProblemModal
        isOpen={showAddProblemModal}
        onClose={() => setShowAddProblemModal(false)}
        onProblemCreated={async (newProb: Problem) => {
          await refreshProblems();
          setAttachedProblems((prev) => [...prev, { problemId: newProb.id, points: 5 }]);
        }}
      />
    </div>
  );
};
