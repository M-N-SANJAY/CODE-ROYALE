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
  Award,
  Clock,
  CheckSquare,
} from 'lucide-react';
import { useCodeRoyale } from '../../context/CodeRoyaleContext';
import { api } from '../../services/api';
import { AntiCheatStrictness, Contest, Language, Problem } from '../../types';
import { AddProblemModal } from '../AddProblemModal';

function toLocalDateTimeInput(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const ALL_LANGUAGES: Array<{ id: Language; label: string }> = [
  { id: 'javascript', label: 'JavaScript' },
  { id: 'python', label: 'Python 3' },
  { id: 'java', label: 'Java 21' },
  { id: 'cpp', label: 'C++ 17' },
];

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
  const [isPrivate, setIsPrivate] = useState(initialContest ? initialContest.isPrivate : false);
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

  // HackerRank-inspired Contest Scoring & Rating Rules
  const [penaltyMinutes, setPenaltyMinutes] = useState<number>(
    initialContest?.penaltyMinutes !== undefined ? initialContest.penaltyMinutes : 5
  );
  const [allowPartialScoring, setAllowPartialScoring] = useState<boolean>(
    initialContest ? !!initialContest.allowPartialScoring : false
  );
  const [isRated, setIsRated] = useState<boolean>(
    initialContest ? initialContest.isRated !== false : true
  );
  const [allowedLanguages, setAllowedLanguages] = useState<Language[]>(
    initialContest?.allowedLanguages && initialContest.allowedLanguages.length > 0
      ? initialContest.allowedLanguages
      : ['javascript', 'python', 'java', 'cpp']
  );

  const [attachedProblems, setAttachedProblems] = useState<Array<{ problemId: string; points: number }>>(
    initialContest
      ? initialContest.problems.map((p) => ({ problemId: p.problemId, points: p.points }))
      : []
  );

  const [probSearch, setProbSearch] = useState('');
  const [diffFilter, setDiffFilter] = useState('All');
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

  const toggleLanguage = (lang: Language) => {
    setAllowedLanguages((prev) => {
      if (prev.includes(lang)) {
        if (prev.length <= 1) return prev;
        return prev.filter((l) => l !== lang);
      }
      return [...prev, lang];
    });
  };

  const toggleProblem = (probId: string) => {
    setAttachedProblems((prev) => {
      if (prev.some((p) => p.problemId === probId)) {
        return prev.filter((p) => p.problemId !== probId);
      }
      return [...prev, { problemId: probId, points: allowPartialScoring ? 100 : 10 }];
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
      setError('Attach at least one problem from the bank or create a custom problem.');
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
        penaltyMinutes: Math.max(0, Number(penaltyMinutes) || 0),
        allowPartialScoring,
        isRated,
        allowedLanguages,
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

  const filteredProblems = problems.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(probSearch.toLowerCase()) ||
      p.tags.some((t) => t.toLowerCase().includes(probSearch.toLowerCase()));
    const matchesDiff = diffFilter === 'All' || p.difficulty === diffFilter;
    return matchesSearch && matchesDiff;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <button type="button" onClick={onCancel} className="btn-secondary">
            <ArrowLeft size={15} /> Back to Contests
          </button>

          <button type="submit" disabled={saving} className="btn-primary" style={{ padding: '10px 22px' }}>
            <Save size={15} />
            {saving ? 'Saving...' : isEditMode ? 'Update Contest' : 'Create & Launch Contest'}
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

        {/* 1. Contest Metadata & Schedule */}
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
                placeholder="e.g. CODE ROYALE Round #1"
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

        {/* 2. Scoring, Penalty & Rating Rules */}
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
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Award size={17} color="var(--accent-amber)" />
            2. Scoring, Penalty &amp; Rating Rules
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
            {/* Wrong Submission Penalty */}
            <div style={{ background: 'var(--bg-tertiary)', padding: '14px', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
              <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '6px' }}>
                <Clock size={12} color="var(--accent-amber)" />
                WRONG SUBMISSION PENALTY (MINUTES)
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  type="number"
                  min={0}
                  max={120}
                  value={penaltyMinutes}
                  onChange={(e) => setPenaltyMinutes(Math.max(0, Number(e.target.value)))}
                  style={{ width: '90px', fontWeight: 700, textAlign: 'center' }}
                />
                <div style={{ display: 'flex', gap: '4px' }}>
                  {[0, 5, 10, 20].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setPenaltyMinutes(preset)}
                      className="btn-secondary"
                      style={{
                        padding: '4px 8px',
                        fontSize: '11px',
                        borderColor: penaltyMinutes === preset ? 'var(--accent-amber-border)' : undefined,
                        color: penaltyMinutes === preset ? 'var(--accent-amber)' : undefined,
                      }}
                    >
                      {preset}m
                    </button>
                  ))}
                </div>
              </div>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '6px' }}>
                {penaltyMinutes === 0
                  ? 'No penalty time added for wrong submissions.'
                  : `Each wrong attempt before solving adds +${penaltyMinutes} min tiebreaker penalty.`}
              </p>
            </div>

            {/* Partial Marking Toggle */}
            <div style={{ background: 'var(--bg-tertiary)', padding: '14px', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 700, fontSize: '13.5px', color: 'var(--text-primary)' }}>
                <input
                  type="checkbox"
                  checked={allowPartialScoring}
                  onChange={(e) => setAllowPartialScoring(e.target.checked)}
                  style={{ width: '16px', height: '16px' }}
                />
                Allow Partial Marking
              </label>
              <p style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '6px', lineHeight: 1.45 }}>
                {allowPartialScoring
                  ? 'Enabled: Contestants earn proportional points (maxPoints × passed / total testcases).'
                  : 'Disabled: All-or-nothing scoring (points awarded only when all test cases pass).'}
              </p>
            </div>

            {/* Rated Contest Toggle */}
            <div style={{ background: 'var(--bg-tertiary)', padding: '14px', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 700, fontSize: '13.5px', color: 'var(--text-primary)' }}>
                <input
                  type="checkbox"
                  checked={isRated}
                  onChange={(e) => setIsRated(e.target.checked)}
                  style={{ width: '16px', height: '16px' }}
                />
                Rated Contest (Elo-MMR)
              </label>
              <p style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '6px', lineHeight: 1.45 }}>
                {isRated
                  ? 'Rated: Player ratings update after contest completion using our Elo-MMR engine.'
                  : 'Unrated: Practice / fun round that does not affect player ratings.'}
              </p>
            </div>
          </div>

          {/* Allowed Languages */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap', paddingTop: '4px' }}>
            <span style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              <CheckSquare size={13} color="var(--accent-purple)" /> ALLOWED LANGUAGES:
            </span>
            {ALL_LANGUAGES.map((lang) => {
              const checked = allowedLanguages.includes(lang.id);
              return (
                <label
                  key={lang.id}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    padding: '4px 10px',
                    borderRadius: '6px',
                    background: checked ? 'var(--bg-tertiary)' : 'transparent',
                    border: checked ? '1px solid var(--border-medium)' : '1px solid var(--border-subtle)',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleLanguage(lang.id)}
                    style={{ width: '14px', height: '14px' }}
                  />
                  {lang.label}
                </label>
              );
            })}
          </div>
        </div>

        {/* 3. Attached Problems Order & Points */}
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
                3. Contest Problems ({attachedProblems.length} Selected)
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                Add problems directly from the platform bank below, or create a brand-new custom problem inline.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAddProblemModal(true)}
              className="btn-primary"
              style={{ fontSize: '12.5px' }}
            >
              <Plus size={14} />
              Create &amp; Attach Custom Problem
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
                      flexWrap: 'wrap',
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
                          {prob?.difficulty} • {prob?.problemType?.replace('_', ' ')} • {prob?.sampleTestCases.length || 0} sample / {prob?.hiddenTestCasesCount ?? prob?.hiddenTestCases.length ?? 0} hidden cases
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Points:</span>
                      <input
                        type="number"
                        min={1}
                        max={1000}
                        value={ap.points}
                        onChange={(e) => {
                          const pts = Number(e.target.value);
                          setAttachedProblems((prev) =>
                            prev.map((item) => (item.problemId === ap.problemId ? { ...item, points: pts } : item))
                          );
                        }}
                        style={{ width: '74px', textAlign: 'center', fontWeight: 700, padding: '4px 6px' }}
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
            <div style={{ display: 'flex', gap: '10px', marginBottom: '10px', flexWrap: 'wrap' }}>
              <div style={{ position: 'relative', flex: 1, minWidth: '240px', maxWidth: '380px' }}>
                <Search size={14} color="var(--text-muted)" style={{ position: 'absolute', left: '10px', top: '10px' }} />
                <input
                  type="text"
                  value={probSearch}
                  onChange={(e) => setProbSearch(e.target.value)}
                  placeholder="Search platform problems to attach..."
                  style={{ width: '100%', paddingLeft: '32px', height: '34px', fontSize: '12.5px' }}
                />
              </div>

              <select value={diffFilter} onChange={(e) => setDiffFilter(e.target.value)} style={{ height: '34px', fontSize: '12.5px' }}>
                <option value="All">All Difficulties</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '8px', maxHeight: '240px', overflowY: 'auto' }}>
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
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {p.difficulty} • {p.problemType === 'linked_list' ? 'Linked List' : p.problemType === 'binary_tree' ? 'Binary Tree' : p.problemType === 'stdio' ? 'Stdin/Stdout' : 'Function'}
                      </div>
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
          setAttachedProblems((prev) => [...prev, { problemId: newProb.id, points: allowPartialScoring ? 100 : 10 }]);
        }}
      />
    </div>
  );
};
