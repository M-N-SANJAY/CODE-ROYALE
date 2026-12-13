import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  KeyRound,
  Plus,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useCodeRoyale } from '../../context/CodeRoyaleContext';
import { api } from '../../services/api';
import { AntiCheatStrictness, Contest, Language, Problem } from '../../types';
import { getWorkspaceDifficultyStyle } from '../../utils/workspaceSemantics';
import { AddProblemModal } from '../AddProblemModal';
import { InlineNotice } from '../ui/InlineNotice';

function toLocalDateTimeInput(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(
    d.getMinutes()
  )}`;
}

const ALL_LANGUAGES: Array<{ id: Language; label: string }> = [
  { id: 'javascript', label: 'JavaScript' },
  { id: 'python', label: 'Python 3' },
  { id: 'java', label: 'Java 21' },
  { id: 'cpp', label: 'C++ 17' },
];

const DURATION_PRESETS = [60, 90, 120, 180];
const PENALTY_PRESETS = [0, 5, 10, 20];

function formatStructureLabel(type?: Problem['problemType']): string {
  if (type === 'linked_list') return 'Linked List';
  if (type === 'binary_tree') return 'Binary Tree';
  if (type === 'stdio') return 'Stdin/Stdout';
  return 'Function';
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
  const defaultStart = initialContest
    ? toLocalDateTimeInput(initialContest.startTime)
    : toLocalDateTimeInput(now.toISOString());
  const defaultDuration = initialContest ? initialContest.durationMinutes : 90;
  const defaultEnd = initialContest
    ? toLocalDateTimeInput(initialContest.endTime)
    : toLocalDateTimeInput(new Date(now.getTime() + defaultDuration * 60 * 1000).toISOString());

  const [title, setTitle] = useState(initialContest?.title || '');
  const [description, setDescription] = useState(
    initialContest?.description ||
      'Solve algorithmic problems under real-time execution and Sentinel proctoring.'
  );
  const [isPrivate, setIsPrivate] = useState(initialContest ? initialContest.isPrivate : false);
  const [accessCode, setAccessCode] = useState(initialContest?.accessCode || 'ROYALE-2026');
  const [startLocal, setStartLocal] = useState(defaultStart);
  const [endLocal, setEndLocal] = useState(defaultEnd);
  const [durationMinutes, setDurationMinutes] = useState(defaultDuration);
  const [strictness, setStrictness] = useState<AntiCheatStrictness>(
    initialContest?.antiCheatStrictness || 'strict'
  );
  const [allowPaste, setAllowPaste] = useState<boolean>(
    initialContest ? !!initialContest.allowPaste : false
  );
  const [maxTabSwitchesAllowed, setMaxTabSwitchesAllowed] = useState<number>(
    initialContest?.maxTabSwitchesAllowed !== undefined ? initialContest.maxTabSwitchesAllowed : 3
  );
  const [statusOverride, setStatusOverride] = useState<'AUTO' | 'UPCOMING' | 'LIVE' | 'ENDED'>(
    initialContest?.statusOverride || 'AUTO'
  );

  // Scoring & Rating Rules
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

  const [attachedProblems, setAttachedProblems] = useState<
    Array<{ problemId: string; points: number }>
  >(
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

  const handleStrictnessChange = (next: AntiCheatStrictness) => {
    setStrictness(next);
    if (next === 'standard') {
      setAllowPaste(true);
      setMaxTabSwitchesAllowed(5);
    } else if (next === 'strict') {
      setAllowPaste(false);
      setMaxTabSwitchesAllowed(3);
    } else {
      setAllowPaste(false);
      setMaxTabSwitchesAllowed(1);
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
    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime()) ||
      endDate <= startDate
    ) {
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
        allowPaste,
        maxTabSwitchesAllowed: Math.max(0, Math.min(20, Number(maxTabSwitchesAllowed) || 0)),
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

  const filteredProblems = useMemo(() => {
    const q = probSearch.trim().toLowerCase();
    return problems.filter((p) => {
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q));
      const matchesDiff = diffFilter === 'All' || p.difficulty === diffFilter;
      return matchesSearch && matchesDiff;
    });
  }, [problems, probSearch, diffFilter]);

  const totalPoints = attachedProblems.reduce((sum, ap) => sum + (Number(ap.points) || 0), 0);

  return (
    <div>
      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="cr-adm-editor-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <button type="button" onClick={onCancel} className="btn-secondary">
              <ArrowLeft size={14} strokeWidth={1.5} aria-hidden="true" />
              Back to Contests
            </button>

            <nav className="cr-adm-jump-nav" aria-label="Contest builder sections">
              <a href="#contest-sec-schedule" className="cr-adm-jump-link">
                Schedule &amp; Access
              </a>
              <a href="#contest-sec-rules" className="cr-adm-jump-link">
                Scoring &amp; Validation
              </a>
              <a href="#contest-sec-problems" className="cr-adm-jump-link cr-tabular">
                Problems ({attachedProblems.length})
              </a>
            </nav>
          </div>

          <button type="submit" disabled={saving} className="btn-primary">
            <Save size={14} strokeWidth={1.5} aria-hidden="true" />
            {saving ? 'Saving...' : isEditMode ? 'Update Contest' : 'Create & Launch Contest'}
          </button>
        </div>

        {error && (
          <InlineNotice variant="error" onDismiss={() => setError('')}>
            {error}
          </InlineNotice>
        )}

        {/* Schedule & Access */}
        <section id="contest-sec-schedule" className="cr-adm-section">
          <div className="cr-adm-section-head">
            <div>
              <h2 className="cr-adm-section-title">Contest Schedule &amp; Access</h2>
              <p className="cr-adm-section-subtitle">
                Configure round identity, start/end window, status override, and entry PIN.
              </p>
            </div>
            <span className="cr-adm-badge is-neutral cr-mono cr-tabular">
              {durationMinutes} min window
            </span>
          </div>

          <div className="cr-adm-section-body">
            <div className="cr-adm-form-grid-2">
              <div className="cr-adm-field">
                <label htmlFor="contest-title" className="cr-adm-label">
                  Contest Title *
                </label>
                <input
                  id="contest-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. CODE ROYALE Round #1"
                  style={{ width: '100%' }}
                  required
                />
              </div>

              <div className="cr-adm-field">
                <label htmlFor="contest-status-mode" className="cr-adm-label">
                  Status Mode
                </label>
                <select
                  id="contest-status-mode"
                  value={statusOverride}
                  onChange={(e) =>
                    setStatusOverride(e.target.value as 'AUTO' | 'UPCOMING' | 'LIVE' | 'ENDED')
                  }
                  style={{ width: '100%' }}
                >
                  <option value="AUTO">Automatic (from Start &amp; End time)</option>
                  <option value="LIVE">Force LIVE</option>
                  <option value="UPCOMING">Force UPCOMING</option>
                  <option value="ENDED">Force ENDED</option>
                </select>
              </div>
            </div>

            <div className="cr-adm-field">
              <label htmlFor="contest-description" className="cr-adm-label">
                Description
              </label>
              <textarea
                id="contest-description"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                style={{ width: '100%', fontSize: '13px' }}
              />
            </div>

            <div className="cr-adm-form-grid-3" style={{ alignItems: 'start' }}>
              <div className="cr-adm-field">
                <label htmlFor="contest-start" className="cr-adm-label">
                  Start Time
                </label>
                <input
                  id="contest-start"
                  type="datetime-local"
                  value={startLocal}
                  onChange={(e) => handleStartChange(e.target.value)}
                  className="cr-mono"
                  style={{ width: '100%', fontSize: '12.5px' }}
                  required
                />
              </div>

              <div className="cr-adm-field">
                <label htmlFor="contest-end" className="cr-adm-label">
                  End Time
                </label>
                <input
                  id="contest-end"
                  type="datetime-local"
                  value={endLocal}
                  onChange={(e) => handleEndChange(e.target.value)}
                  className="cr-mono"
                  style={{ width: '100%', fontSize: '12.5px' }}
                  required
                />
              </div>

              <div className="cr-adm-field">
                <label htmlFor="contest-duration" className="cr-adm-label">
                  Duration (min)
                </label>
                <input
                  id="contest-duration"
                  type="number"
                  min={5}
                  max={1440}
                  value={durationMinutes}
                  onChange={(e) => handleDurationChange(Number(e.target.value))}
                  className="cr-mono cr-tabular"
                  style={{ width: '100%' }}
                />
                <div className="cr-adm-preset-row">
                  {DURATION_PRESETS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => handleDurationChange(m)}
                      className={`cr-adm-preset-chip${durationMinutes === m ? ' is-active' : ''}`}
                    >
                      {m}m
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="cr-adm-divider-row cr-adm-form-grid-2" style={{ alignItems: 'end' }}>
              <div className="cr-adm-field">
                <span className="cr-adm-label">Room Access Policy</span>
                <div className="cr-adm-seg" role="group" aria-label="Contest access policy">
                  <button
                    type="button"
                    aria-pressed={!isPrivate}
                    onClick={() => setIsPrivate(false)}
                    className="cr-adm-seg-btn"
                  >
                    Public Contest
                  </button>
                  <button
                    type="button"
                    aria-pressed={isPrivate}
                    onClick={() => setIsPrivate(true)}
                    className="cr-adm-seg-btn"
                  >
                    Private PIN Required
                  </button>
                </div>
              </div>

              {isPrivate ? (
                <div className="cr-adm-field">
                  <label htmlFor="contest-access-code" className="cr-adm-label">
                    Access PIN
                  </label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      id="contest-access-code"
                      type="text"
                      value={accessCode}
                      onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                      placeholder="ROYALE-2026"
                      className="cr-mono"
                      style={{
                        flex: 1,
                        fontWeight: 700,
                        textTransform: 'uppercase',
                      }}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setAccessCode(`CR-${Math.floor(100000 + Math.random() * 900000)}`)
                      }
                      className="btn-secondary"
                      title="Generate random PIN"
                    >
                      <KeyRound size={14} strokeWidth={1.5} aria-hidden="true" />
                      Generate
                    </button>
                  </div>
                </div>
              ) : (
                <div className="cr-adm-help">
                  Any authenticated user can join directly from the Contests directory.
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Scoring, Penalties & Validation */}
        <section id="contest-sec-rules" className="cr-adm-section">
          <div className="cr-adm-section-head">
            <div>
              <h2 className="cr-adm-section-title">Scoring, Penalties &amp; Validation Rules</h2>
              <p className="cr-adm-section-subtitle">
                Tightly coupled scoring model, allowed languages, and Sentinel proctoring settings.
              </p>
            </div>
            <span className={`cr-adm-badge ${isRated ? 'is-amber' : 'is-neutral'}`}>
              <span className="cr-adm-dot" aria-hidden="true" />
              {isRated ? 'Rated (Elo-MMR)' : 'Unrated'}
            </span>
          </div>

          <div className="cr-adm-rule-matrix">
            <div className="cr-adm-rule-cell">
              <label htmlFor="contest-penalty" className="cr-adm-label">
                Wrong Submission Penalty (min)
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <input
                  id="contest-penalty"
                  type="number"
                  min={0}
                  max={120}
                  value={penaltyMinutes}
                  onChange={(e) => setPenaltyMinutes(Math.max(0, Number(e.target.value)))}
                  className="cr-mono cr-tabular"
                  style={{ width: '82px', fontWeight: 700, textAlign: 'center' }}
                />
                <div className="cr-adm-preset-row">
                  {PENALTY_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setPenaltyMinutes(preset)}
                      className={`cr-adm-preset-chip${
                        penaltyMinutes === preset ? ' is-active' : ''
                      }`}
                    >
                      {preset}m
                    </button>
                  ))}
                </div>
              </div>
              <div className="cr-adm-help cr-tabular">
                {penaltyMinutes === 0
                  ? 'No time penalty added for wrong attempts.'
                  : `+${penaltyMinutes} min tiebreaker penalty per wrong attempt before AC.`}
              </div>
            </div>

            <div className="cr-adm-rule-cell">
              <span className="cr-adm-label">Testcase Marking Mode</span>
              <label className="cr-adm-toggle-row">
                <input
                  type="checkbox"
                  checked={allowPartialScoring}
                  onChange={(e) => setAllowPartialScoring(e.target.checked)}
                  style={{ width: '16px', height: '16px' }}
                />
                <span>Allow Partial Marking</span>
              </label>
              <div className="cr-adm-help">
                {allowPartialScoring
                  ? 'Proportional score: maxPoints x (passed / total test cases).'
                  : 'All-or-nothing: points awarded only when 100% of test cases pass.'}
              </div>
            </div>

            <div className="cr-adm-rule-cell">
              <span className="cr-adm-label">Rating Engine</span>
              <label className="cr-adm-toggle-row">
                <input
                  type="checkbox"
                  checked={isRated}
                  onChange={(e) => setIsRated(e.target.checked)}
                  style={{ width: '16px', height: '16px' }}
                />
                <span>Rated Contest (Elo-MMR)</span>
              </label>
              <div className="cr-adm-help">
                {isRated
                  ? 'Updates official global Elo-MMR ratings when finalized.'
                  : 'Practice / unrated round; global ratings remain untouched.'}
              </div>
            </div>
          </div>

          <div className="cr-adm-section-body">
            {/* Sentinel Validation Controls */}
            <div className="cr-adm-form-grid-3">
              <div className="cr-adm-field">
                <label htmlFor="contest-strictness" className="cr-adm-label">
                  Sentinel Validation Mode
                </label>
                <select
                  id="contest-strictness"
                  value={strictness}
                  onChange={(e) =>
                    handleStrictnessChange(e.target.value as AntiCheatStrictness)
                  }
                  style={{ width: '100%' }}
                >
                  <option value="standard">Standard (5 tabs, paste allowed)</option>
                  <option value="strict">Strict (3 tabs, paste flagged)</option>
                  <option value="extreme">Extreme (1 tab, lockdown)</option>
                </select>
              </div>

              <div className="cr-adm-field">
                <span className="cr-adm-label">Clipboard Paste Policy</span>
                <div className="cr-adm-seg" role="group" aria-label="Clipboard paste policy">
                  <button
                    type="button"
                    aria-pressed={!allowPaste}
                    onClick={() => setAllowPaste(false)}
                    className="cr-adm-seg-btn"
                  >
                    Blocked / Flagged
                  </button>
                  <button
                    type="button"
                    aria-pressed={allowPaste}
                    onClick={() => setAllowPaste(true)}
                    className="cr-adm-seg-btn"
                  >
                    Allowed
                  </button>
                </div>
              </div>

              <div className="cr-adm-field">
                <label htmlFor="contest-max-tabs" className="cr-adm-label">
                  Max Tab Switches Allowed
                </label>
                <input
                  id="contest-max-tabs"
                  type="number"
                  min={0}
                  max={20}
                  value={maxTabSwitchesAllowed}
                  onChange={(e) =>
                    setMaxTabSwitchesAllowed(
                      Math.max(0, Math.min(20, Number(e.target.value) || 0))
                    )
                  }
                  className="cr-mono cr-tabular"
                  style={{ width: '100%' }}
                />
              </div>
            </div>

            {/* Allowed Languages */}
            <div className="cr-adm-divider-row">
              <div className="cr-adm-field">
                <span className="cr-adm-label">
                  Allowed Languages (at least 1 required)
                </span>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {ALL_LANGUAGES.map((lang) => {
                    const checked = allowedLanguages.includes(lang.id);
                    return (
                      <label
                        key={lang.id}
                        className={`cr-adm-lang-pill${checked ? ' is-checked' : ''}`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleLanguage(lang.id)}
                          style={{ width: '14px', height: '14px' }}
                        />
                        <span>{lang.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Contest Problems Selection & Ordering */}
        <section id="contest-sec-problems" className="cr-adm-section">
          <div className="cr-adm-section-head">
            <div>
              <h2 className="cr-adm-section-title">
                Contest Problems{' '}
                <span className="cr-mono cr-tabular">({attachedProblems.length} selected)</span>
              </h2>
              <p className="cr-adm-section-subtitle">
                Attach problems from the platform bank, configure point weights, or author a custom problem inline.
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <span
                className="cr-mono cr-tabular"
                style={{ fontSize: '12px', color: 'var(--text-secondary)' }}
              >
                Total: <strong style={{ color: 'var(--text-primary)' }}>{totalPoints}</strong> pts
              </span>
              <button
                type="button"
                onClick={() => setShowAddProblemModal(true)}
                className="btn-secondary"
              >
                <Plus size={14} strokeWidth={1.5} color="var(--accent-amber-text)" aria-hidden="true" />
                Create &amp; Attach Problem
              </button>
            </div>
          </div>

          <div className="cr-adm-section-body">
            {attachedProblems.length === 0 ? (
              <div className="cr-adm-help">
                No problems attached yet. Select one or more problems from the bank below.
              </div>
            ) : (
              <div className="cr-table-wrap">
                <table className="cr-table cr-adm-table" aria-label="Selected contest problems">
                  <thead>
                    <tr>
                      <th scope="col" style={{ width: '56px' }}>
                        Slot
                      </th>
                      <th scope="col">Problem</th>
                      <th scope="col" className="cr-adm-col-hide-sm" style={{ width: '120px' }}>
                        Structure
                      </th>
                      <th scope="col" style={{ width: '110px' }}>
                        Points
                      </th>
                      <th scope="col" style={{ width: '150px', textAlign: 'right' }}>
                        Order &amp; Remove
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {attachedProblems.map((ap, idx) => {
                      const prob = problems.find((p) => p.id === ap.problemId);
                      const hiddenCnt =
                        prob?.hiddenTestCasesCount ?? prob?.hiddenTestCases.length ?? 0;
                      return (
                        <tr key={ap.problemId}>
                          <td
                            className="cr-mono cr-tabular"
                            style={{ fontWeight: 700, color: 'var(--accent-amber-text)' }}
                          >
                            Q{idx + 1}
                          </td>
                          <td>
                            <div
                              style={{
                                fontWeight: 600,
                                fontSize: '13px',
                                color: 'var(--text-primary)',
                              }}
                            >
                              {prob?.title || ap.problemId}
                            </div>
                            <div
                              className="cr-mono cr-tabular"
                              style={{
                                fontSize: '11px',
                                color: 'var(--text-secondary)',
                                marginTop: '2px',
                              }}
                            >
                              {prob?.difficulty || '—'} · {prob?.sampleTestCases.length || 0}S /{' '}
                              {hiddenCnt}H cases
                            </div>
                          </td>
                          <td className="cr-adm-col-hide-sm cr-adm-cell-mono">
                            {formatStructureLabel(prob?.problemType)}
                          </td>
                          <td>
                            <input
                              type="number"
                              aria-label={`Points for Q${idx + 1}`}
                              min={1}
                              max={1000}
                              value={ap.points}
                              onChange={(e) => {
                                const pts = Number(e.target.value);
                                setAttachedProblems((prev) =>
                                  prev.map((item) =>
                                    item.problemId === ap.problemId
                                      ? { ...item, points: pts }
                                      : item
                                  )
                                );
                              }}
                              className="cr-mono cr-tabular"
                              style={{
                                width: '78px',
                                textAlign: 'center',
                                fontWeight: 700,
                                padding: '4px 6px',
                              }}
                            />
                          </td>
                          <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                            <div style={{ display: 'inline-flex', gap: '4px' }}>
                              <button
                                type="button"
                                aria-label={`Move Q${idx + 1} (${prob?.title || ap.problemId}) up`}
                                onClick={() => moveProblem(idx, -1)}
                                disabled={idx === 0}
                                className="btn-secondary"
                                style={{ padding: '4px 6px', minWidth: '28px', minHeight: '28px', justifyContent: 'center' }}
                              >
                                <ArrowUp size={13} strokeWidth={1.5} aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                aria-label={`Move Q${idx + 1} (${prob?.title || ap.problemId}) down`}
                                onClick={() => moveProblem(idx, 1)}
                                disabled={idx === attachedProblems.length - 1}
                                className="btn-secondary"
                                style={{ padding: '4px 6px', minWidth: '28px', minHeight: '28px', justifyContent: 'center' }}
                              >
                                <ArrowDown size={13} strokeWidth={1.5} aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                aria-label={`Remove ${prob?.title || ap.problemId}`}
                                onClick={() => toggleProblem(ap.problemId)}
                                className="btn-danger"
                                style={{ padding: '4px 8px', fontSize: '12px' }}
                              >
                                <Trash2 size={13} strokeWidth={1.5} aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Bank Picker */}
            <div className="cr-adm-divider-row" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div className="cr-adm-toolbar">
                <div className="cr-adm-toolbar-left">
                  <div className="cr-adm-search-wrap">
                    <Search
                      size={14}
                      strokeWidth={1.5}
                      color="var(--text-secondary)"
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        left: '11px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        pointerEvents: 'none',
                      }}
                    />
                    <input
                      type="text"
                      aria-label="Search platform problems to attach"
                      value={probSearch}
                      onChange={(e) => setProbSearch(e.target.value)}
                      placeholder="Search bank by ID, title, or tag..."
                      className="cr-adm-search-input"
                    />
                    {probSearch && (
                      <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => setProbSearch('')}
                        className="cr-adm-search-clear"
                      >
                        <X size={13} strokeWidth={1.5} aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <select
                    aria-label="Filter bank by difficulty"
                    value={diffFilter}
                    onChange={(e) => setDiffFilter(e.target.value)}
                    className="cr-adm-select"
                  >
                    <option value="All">All Difficulties</option>
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>

                <div className="cr-adm-toolbar-right">
                  <span className="cr-adm-count cr-tabular">
                    {filteredProblems.length}/{problems.length} available
                  </span>
                </div>
              </div>

              <div className="cr-table-wrap" style={{ maxHeight: '270px', overflowY: 'auto' }}>
                <table className="cr-table cr-adm-table" aria-label="Problem bank picker">
                  <thead>
                    <tr>
                      <th scope="col">Problem</th>
                      <th scope="col" className="cr-adm-col-hide-sm" style={{ width: '100px' }}>
                        Difficulty
                      </th>
                      <th scope="col" className="cr-adm-col-hide-sm" style={{ width: '115px' }}>
                        Structure
                      </th>
                      <th scope="col" style={{ width: '110px', textAlign: 'right' }}>
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProblems.length === 0 ? (
                      <tr>
                        <td
                          colSpan={4}
                          style={{
                            textAlign: 'center',
                            padding: '18px 12px',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          No problems match your search query.
                        </td>
                      </tr>
                    ) : (
                      filteredProblems.map((p) => {
                        const isAttached = attachedProblems.some((ap) => ap.problemId === p.id);
                        const diffMeta = getWorkspaceDifficultyStyle(p.difficulty);
                        return (
                          <tr key={p.id}>
                            <td>
                              <div
                                style={{
                                  fontWeight: 600,
                                  fontSize: '13px',
                                  color: 'var(--text-primary)',
                                }}
                              >
                                {p.title}
                              </div>
                              <div className="cr-adm-mobile-meta">
                                <span className={`cr-pl-diff-text ${diffMeta.toneClass}`}>
                                  {p.difficulty}
                                </span>
                                <span>·</span>
                                <span>{formatStructureLabel(p.problemType)}</span>
                              </div>
                            </td>
                            <td className="cr-adm-col-hide-sm">
                              <span className={`cr-pl-diff-text ${diffMeta.toneClass}`}>
                                {p.difficulty}
                              </span>
                            </td>
                            <td className="cr-adm-col-hide-sm cr-adm-cell-mono">
                              {formatStructureLabel(p.problemType)}
                            </td>
                            <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                              <button
                                type="button"
                                aria-label={isAttached ? `Detach ${p.title}` : `Attach ${p.title}`}
                                onClick={() => toggleProblem(p.id)}
                                className={isAttached ? 'btn-secondary' : 'btn-primary'}
                                style={{
                                  padding: '4px 10px',
                                  fontSize: '12px',
                                  borderColor: isAttached
                                    ? 'var(--accent-amber-border)'
                                    : undefined,
                                }}
                              >
                                {isAttached ? (
                                  <>
                                    <Check
                                      size={12}
                                      strokeWidth={1.5}
                                      color="var(--accent-amber-text)"
                                      aria-hidden="true"
                                    />
                                    Attached
                                  </>
                                ) : (
                                  <>
                                    <Plus size={12} strokeWidth={1.5} aria-hidden="true" />
                                    Attach
                                  </>
                                )}
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom Action Footer */}
        <div className="cr-adm-action-foot">
          <div
            className="cr-mono cr-tabular"
            style={{ fontSize: '12px', color: 'var(--text-secondary)' }}
          >
            {attachedProblems.length} problem(s) · {totalPoints} pts · {durationMinutes}m ·{' '}
            {penaltyMinutes}m penalty · {strictness.toUpperCase()}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <button type="button" onClick={onCancel} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              <Save size={14} strokeWidth={1.5} aria-hidden="true" />
              {saving ? 'Saving...' : isEditMode ? 'Update Contest' : 'Create & Launch Contest'}
            </button>
          </div>
        </div>
      </form>

      {showAddProblemModal && (
        <AddProblemModal
          isOpen={showAddProblemModal}
          onClose={() => setShowAddProblemModal(false)}
          onProblemCreated={async (newProb: Problem) => {
            await refreshProblems();
            setAttachedProblems((prev) => [
              ...prev,
              { problemId: newProb.id, points: allowPartialScoring ? 100 : 10 },
            ]);
          }}
        />
      )}
    </div>
  );
};
