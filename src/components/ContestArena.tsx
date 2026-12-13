import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  ChevronLeft,
  Clock,
  Code2,
  Eye,
  ListOrdered,
  Plus,
  RefreshCw,
  Shield,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { useCodeRoyale } from '../context/CodeRoyaleContext';
import { api } from '../services/api';
import { Contest, ContestSubmissionItem, Problem } from '../types';
import { AddProblemModal } from './AddProblemModal';
import { ContestLeaderboard } from './ContestLeaderboard';
import { ProblemWorkspace } from './ProblemWorkspace';
import { VerdictBadge } from './VerdictBadge';
import { EmptyState } from './ui/EmptyState';
import { SkeletonTableRows } from './ui/Skeleton';
import { useDialogFocusTrap } from './warfare/warfareUtils';

interface ContestArenaProps {
  contest: Contest;
  onExit: () => void;
  onOpenLeaderboard?: () => void;
}

export const ContestArena: React.FC<ContestArenaProps> = ({ contest, onExit }) => {
  const { problems, currentUser, getContestStandings, fetchStandings } = useCodeRoyale();

  const [arenaView, setArenaView] = useState<'solve' | 'progress' | 'standings' | 'all-submissions'>('solve');
  const [activeProblemIndex, setActiveProblemIndex] = useState<number>(0);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);

  const [contestSubs, setContestSubs] = useState<ContestSubmissionItem[]>([]);
  const [loadingSubs, setLoadingSubs] = useState<boolean>(true);
  const [inspectedSub, setInspectedSub] = useState<ContestSubmissionItem | null>(null);
  const [subFilterUser, setSubFilterUser] = useState('');
  const [subFilterVerdict, setSubFilterVerdict] = useState('ALL');

  const inspectorDialogRef = useRef<HTMLDivElement | null>(null);
  const inspectorBackdropMouseDown = useRef(false);
  useDialogFocusTrap(Boolean(inspectedSub), inspectorDialogRef, () => setInspectedSub(null));

  const isAdmin = currentUser.role === 'admin' || currentUser.role === 'owner';

  const contestProblems: { problem: Problem; points: number }[] = contest.problems
    .map((cp) => {
      const p = problems.find((prob) => prob.id === cp.problemId);
      return p ? { problem: p, points: cp.points } : null;
    })
    .filter(Boolean) as { problem: Problem; points: number }[];

  const currentProblem =
    contestProblems[activeProblemIndex]?.problem || contestProblems[0]?.problem || problems[0];

  const loadContestTelemetry = useCallback(async () => {
    setLoadingSubs(true);
    try {
      const [subsRes] = await Promise.all([
        api.getContestSubmissions(contest.id).catch(() => ({ submissions: [] })),
        fetchStandings(contest.id).catch(() => []),
      ]);
      setContestSubs(subsRes.submissions);
    } finally {
      setLoadingSubs(false);
    }
  }, [contest.id, fetchStandings]);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.getContestSubmissions(contest.id).catch(() => ({ submissions: [] })),
      fetchStandings(contest.id).catch(() => []),
    ])
      .then(([subsRes]) => {
        if (active) setContestSubs(subsRes.submissions);
      })
      .finally(() => {
        if (active) setLoadingSubs(false);
      });
    return () => {
      active = false;
    };
  }, [contest.id, fetchStandings]);

  const standings = getContestStandings(contest.id);
  const myStanding = standings.find((s) => s.userId === currentUser.id);
  const mySubs = contestSubs.filter((s) => s.userId === currentUser.id);

  const [secondsRemaining, setSecondsRemaining] = useState<number>(() => {
    const endMs = new Date(contest.endTime).getTime();
    return Math.max(0, Math.floor((endMs - Date.now()) / 1000));
  });

  useEffect(() => {
    const interval = window.setInterval(() => {
      const endMs = new Date(contest.endTime).getTime();
      const rem = Math.max(0, Math.floor((endMs - Date.now()) / 1000));
      setSecondsRemaining(rem);
      if (rem <= 0) {
        window.clearInterval(interval);
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, [contest.endTime]);

  const formatTimer = (totalSec: number) => {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const totalPointsEarned = myStanding?.totalScore ?? 0;
  const totalPossiblePoints = contestProblems.reduce((acc, curr) => acc + curr.points, 0);

  if (!currentProblem) {
    return (
      <div className="cr-container">
        <EmptyState
          icon={<Code2 size={18} strokeWidth={1.5} aria-hidden="true" />}
          title="No problems attached yet"
          description="This contest has no problems published yet."
          action={
            <button type="button" onClick={onExit} className="btn-secondary">
              Back to Contests
            </button>
          }
        />
      </div>
    );
  }

  const filteredAllSubs = contestSubs.filter((s) => {
    const matchUser =
      s.username.toLowerCase().includes(subFilterUser.toLowerCase()) ||
      s.problemTitle.toLowerCase().includes(subFilterUser.toLowerCase());
    const matchVerdict = subFilterVerdict === 'ALL' || s.verdict === subFilterVerdict;
    return matchUser && matchVerdict;
  });

  const renderSubmissionTable = (rows: ContestSubmissionItem[], showUserCol: boolean) =>
    loadingSubs && contestSubs.length === 0 ? (
      <SkeletonTableRows rows={5} cols={showUserCol ? 9 : 8} />
    ) : rows.length === 0 ? (
      <EmptyState
        icon={<Activity size={18} strokeWidth={1.5} />}
        title="No submissions recorded yet"
        description="Submissions made during this contest will appear here with testcase breakdown and timestamps."
      />
    ) : (
      <div className="cr-table-wrap">
        <table className="cr-table">
          <thead>
            <tr>
              <th scope="col">Timestamp</th>
              {showUserCol && <th scope="col">Contestant</th>}
              <th scope="col">Problem</th>
              <th scope="col">Language</th>
              <th scope="col">Verdict</th>
              <th scope="col">Testcases (Pass / Fail)</th>
              <th scope="col">Points</th>
              <th scope="col">Runtime</th>
              <th scope="col" style={{ textAlign: 'right' }}>Code</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.id} style={{ fontSize: '12.5px' }}>
                <td className="cr-mono cr-tabular" style={{ fontSize: '12px', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                  <div>{new Date(s.submittedAt).toLocaleTimeString()}</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                    +{s.elapsedMinutes}m into round
                  </div>
                </td>
                {showUserCol && (
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>@{s.username}</td>
                )}
                <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{s.problemTitle}</td>
                <td className="cr-mono" style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                  {s.language.toUpperCase()}
                </td>
                <td>
                  <VerdictBadge verdict={s.verdict} size="sm" />
                </td>
                <td className="cr-mono cr-tabular" style={{ fontSize: '12px' }}>
                  <span className="cr-ct-text-live" style={{ fontWeight: 600 }}>
                    {s.passedTestCases} passed
                  </span>
                  {' / '}
                  <span
                    className={s.failedTestCases > 0 ? 'cr-ct-text-danger' : undefined}
                    style={{
                      fontWeight: 600,
                      color: s.failedTestCases > 0 ? undefined : 'var(--text-secondary)',
                    }}
                  >
                    {s.failedTestCases} failed
                  </span>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '11px' }}>
                    {' '}
                    ({s.totalTestCases} total)
                  </span>
                </td>
                <td
                  className={`cr-mono cr-tabular ${s.earnedPoints > 0 ? 'cr-ct-text-amber' : ''}`}
                  style={{
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                    color: s.earnedPoints > 0 ? undefined : 'var(--text-secondary)',
                  }}
                >
                  {s.earnedPoints} / {s.maxPoints}
                </td>
                <td className="cr-mono cr-tabular" style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  {s.runtimeMs} ms
                </td>
                <td style={{ textAlign: 'right' }}>
                  {s.code !== undefined ? (
                    <button
                      type="button"
                      onClick={() => setInspectedSub(s)}
                      className="btn-secondary"
                      style={{ padding: '4px 10px', fontSize: '11.5px' }}
                    >
                      <Eye size={12} strokeWidth={1.5} aria-hidden="true" />
                      Inspect
                    </button>
                  ) : (
                    <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>Hidden until end</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );

  return (
    <div className="cr-ca-root">
      {/* Contest Top Status Bar */}
      <div className="cr-ca-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', minWidth: 0 }}>
          <button
            type="button"
            onClick={onExit}
            className="btn-secondary"
            style={{ padding: '5px 10px', fontSize: '12px' }}
          >
            <ChevronLeft size={14} strokeWidth={1.5} aria-hidden="true" />
            Exit
          </button>

          {arenaView === 'solve' ? (
            <span style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)' }}>
              {contest.title}
            </span>
          ) : (
            <h1 style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)', margin: 0 }}>
              {contest.title}
            </h1>
          )}

          <span className="cr-ct-badge is-amber cr-mono cr-tabular">
            SCORE {totalPointsEarned} / {totalPossiblePoints}
          </span>
        </div>

        {/* Problem Tabs when solving */}
        {arenaView === 'solve' && (
          <div className="cr-ca-seg-group" role="group" aria-label="Contest problems">
            {contestProblems.map((cp, idx) => {
              const pScore = myStanding?.problemScores[cp.problem.id];
              const isSolved = Boolean(pScore?.isSolved);
              const isPartial = Boolean(pScore?.isPartial);
              const isActive = idx === activeProblemIndex;
              return (
                <button
                  key={cp.problem.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveProblemIndex(idx)}
                  className="cr-ca-prob-btn"
                >
                  {isSolved && (
                    <CheckCircle2 size={13} strokeWidth={1.5} className="cr-ct-text-live" aria-hidden="true" />
                  )}
                  <span
                    className={`cr-mono cr-tabular ${
                      isSolved ? 'cr-ct-text-live' : isPartial ? 'cr-ct-text-amber' : ''
                    }`}
                    style={{
                      fontWeight: 700,
                      color:
                        isSolved || isPartial
                          ? undefined
                          : isActive
                          ? 'var(--text-primary)'
                          : 'var(--text-secondary)',
                    }}
                  >
                    Q{idx + 1}
                  </span>
                  <span className="cr-mono cr-tabular">
                    {isPartial ? `${pScore?.earnedPoints}/${cp.points}` : `${cp.points}p`}
                  </span>
                </button>
              );
            })}

            {isAdmin && (
              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="cr-ca-prob-btn cr-ct-text-amber"
                style={{ borderColor: 'var(--accent-amber-border)' }}
              >
                <Plus size={12} strokeWidth={1.5} aria-hidden="true" />
                Add
              </button>
            )}
          </div>
        )}

        {/* Right: Arena View Switcher + Timer */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', flexShrink: 0 }}>
          <div className="cr-ca-seg-group" role="tablist" aria-label="Arena views">
            {[
              { id: 'solve', label: 'Solve', Icon: Code2 },
              { id: 'progress', label: `Progress (${mySubs.length})`, Icon: Activity },
              { id: 'standings', label: 'Standings', Icon: Trophy },
              ...(isAdmin ? [{ id: 'all-submissions', label: `All Subs (${contestSubs.length})`, Icon: Users }] : []),
            ].map((tab) => {
              const active = arenaView === tab.id;
              const { Icon } = tab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setArenaView(tab.id as typeof arenaView);
                    if (tab.id !== 'solve') void loadContestTelemetry();
                  }}
                  className="cr-ca-seg-btn cr-tabular"
                >
                  <Icon size={13} strokeWidth={1.5} aria-hidden="true" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div
            role="timer"
            className={`cr-ca-timer${secondsRemaining < 300 ? ' is-urgent' : ''}`}
            aria-label="Time remaining"
          >
            <Clock
              size={13}
              strokeWidth={1.5}
              className={secondsRemaining < 300 ? 'cr-ct-text-danger' : 'cr-ct-text-amber'}
              aria-hidden="true"
            />
            <span>{formatTimer(secondsRemaining)}</span>
          </div>

          <span className="cr-ct-badge is-info">
            <Shield size={11} strokeWidth={1.5} aria-hidden="true" />
            Sentinel
          </span>
        </div>
      </div>

      {/* Main Arena Body */}
      {arenaView === 'solve' && (
        <div style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
          <ProblemWorkspace
            key={currentProblem.id}
            problem={currentProblem}
            contestId={contest.id}
            onBack={onExit}
            onSubmitted={loadContestTelemetry}
          />
        </div>
      )}

      {arenaView === 'progress' && (
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <div className="cr-container">
            <div className="cr-page-header" style={{ marginBottom: '16px' }}>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                  Contest Progress &amp; Submissions
                </h2>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  Testcase pass/fail breakdown and penalty rules (
                  <span className="cr-mono cr-tabular">{contest.penaltyMinutes}m</span> per wrong try ·{' '}
                  {contest.allowPartialScoring ? 'Partial Marking ON' : 'All-or-Nothing'}).
                </p>
              </div>
              <button
                type="button"
                disabled={loadingSubs}
                onClick={() => void loadContestTelemetry()}
                className="btn-secondary"
              >
                <RefreshCw
                  size={14}
                  strokeWidth={1.5}
                  className={loadingSubs ? 'cr-spin' : undefined}
                  aria-hidden="true"
                />
                Refresh
              </button>
            </div>

            {/* Precision Per-Problem Progress Table */}
            <div className="cr-table-wrap" style={{ marginBottom: '22px' }}>
              <table className="cr-table">
                <thead>
                  <tr>
                    <th scope="col" style={{ width: '64px' }}>Slot</th>
                    <th scope="col">Problem</th>
                    <th scope="col" style={{ width: '120px' }}>Score</th>
                    <th scope="col" style={{ width: '190px' }}>Best Testcases</th>
                    <th scope="col" style={{ width: '100px' }}>Attempts</th>
                    <th scope="col" style={{ width: '100px', textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {contestProblems.map((cp, idx) => {
                    const pScore = myStanding?.problemScores[cp.problem.id];
                    const passed = pScore?.bestPassedCases ?? 0;
                    const total =
                      pScore?.totalCases ||
                      cp.problem.sampleTestCases.length +
                        (cp.problem.hiddenTestCasesCount ?? cp.problem.hiddenTestCases.length);
                    const pct = total > 0 ? Math.round((passed / total) * 100) : 0;

                    return (
                      <tr key={cp.problem.id}>
                        <td className="cr-mono cr-tabular" style={{ fontWeight: 700 }}>
                          Q{idx + 1}
                        </td>
                        <td style={{ fontWeight: 600 }}>{cp.problem.title}</td>
                        <td
                          className={`cr-mono cr-tabular ${
                            pScore?.isSolved ? 'cr-ct-text-live' : pScore?.isPartial ? 'cr-ct-text-amber' : ''
                          }`}
                          style={{ fontWeight: 600 }}
                        >
                          {pScore?.earnedPoints ?? 0} / {cp.points}
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div
                              role="progressbar"
                              aria-label={`${cp.problem.title} testcase progress`}
                              aria-valuenow={passed}
                              aria-valuemin={0}
                              aria-valuemax={Math.max(1, total)}
                              className="cr-ct-progress-track"
                              style={{ width: '84px' }}
                            >
                              <div
                                className={`cr-ct-progress-fill${!pScore?.isSolved ? ' is-amber' : ''}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="cr-mono cr-tabular" style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                              {passed}/{total}
                            </span>
                          </div>
                        </td>
                        <td className="cr-mono cr-tabular" style={{ color: 'var(--text-secondary)' }}>
                          {pScore?.attempts || 0}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveProblemIndex(idx);
                              setArenaView('solve');
                            }}
                            className="btn-secondary"
                            style={{ padding: '4px 10px', fontSize: '12px' }}
                          >
                            Open
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <h3
              style={{
                fontSize: '15px',
                fontWeight: 700,
                marginBottom: '10px',
                color: 'var(--text-primary)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <ListOrdered size={16} strokeWidth={1.5} className="cr-ct-text-amber" aria-hidden="true" />
              Submission Timeline
            </h3>
            {renderSubmissionTable(mySubs, false)}
          </div>
        </div>
      )}

      {arenaView === 'standings' && (
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <ContestLeaderboard contestId={contest.id} embedded />
        </div>
      )}

      {arenaView === 'all-submissions' && isAdmin && (
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <div className="cr-container">
            <div className="cr-page-header" style={{ marginBottom: '16px' }}>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                  All Contestant Submissions
                </h2>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  Monitor submission timestamps, testcase counts, and submitted code in real time.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                <input
                  id="arena-subs-filter"
                  name="arenaSubsFilter"
                  aria-label="Filter submissions by contestant or problem"
                  type="text"
                  placeholder="Filter username or problem..."
                  value={subFilterUser}
                  onChange={(e) => setSubFilterUser(e.target.value)}
                  style={{ height: '34px', fontSize: '12.5px', width: '100%', maxWidth: '220px', flex: '1 1 160px' }}
                />
                <select
                  id="arena-subs-verdict"
                  name="arenaSubsVerdict"
                  aria-label="Filter submissions by verdict"
                  value={subFilterVerdict}
                  onChange={(e) => setSubFilterVerdict(e.target.value)}
                  style={{ height: '34px', fontSize: '12.5px' }}
                >
                  <option value="ALL">All Verdicts</option>
                  <option value="ACCEPTED">Accepted</option>
                  <option value="WRONG_ANSWER">Wrong Answer</option>
                  <option value="TIME_LIMIT_EXCEEDED">TLE</option>
                  <option value="RUNTIME_ERROR">Runtime Error</option>
                  <option value="COMPILE_ERROR">Compile Error</option>
                </select>
                <button
                  type="button"
                  disabled={loadingSubs}
                  aria-label="Refresh submissions"
                  onClick={() => void loadContestTelemetry()}
                  className="btn-secondary"
                  style={{ height: '34px' }}
                >
                  <RefreshCw
                    size={13}
                    strokeWidth={1.5}
                    className={loadingSubs ? 'cr-spin' : undefined}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
            {renderSubmissionTable(filteredAllSubs, true)}
          </div>
        </div>
      )}

      {showAddModal && (
        <AddProblemModal
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
          contestId={contest.id}
          onProblemCreated={() => setActiveProblemIndex(contestProblems.length)}
        />
      )}

      {/* Code Inspector Modal */}
      {inspectedSub && (
        <div
          className="cr-modal-overlay"
          onMouseDown={(e) => {
            inspectorBackdropMouseDown.current = e.target === e.currentTarget;
          }}
          onClick={(e) => {
            if (inspectorBackdropMouseDown.current && e.target === e.currentTarget) {
              setInspectedSub(null);
            }
            inspectorBackdropMouseDown.current = false;
          }}
        >
          <div
            ref={inspectorDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ca-inspector-title"
            tabIndex={-1}
            className="cr-wf-modal-panel cr-modal-dialog"
            style={{ maxWidth: '760px', maxHeight: '85vh' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="cr-wf-modal-head">
              <div className="cr-wf-modal-head-row" style={{ alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', minWidth: 0 }}>
                  <VerdictBadge verdict={inspectedSub.verdict} size="sm" />
                  <h2
                    id="ca-inspector-title"
                    style={{ fontWeight: 700, fontSize: '15px', color: 'var(--text-primary)', margin: 0 }}
                  >
                    @{inspectedSub.username} · {inspectedSub.problemTitle}
                  </h2>
                  <span className="cr-mono cr-tabular" style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                    {inspectedSub.passedTestCases}/{inspectedSub.totalTestCases} passed ·{' '}
                    {new Date(inspectedSub.submittedAt).toLocaleString()}
                  </span>
                </div>
                <button
                  type="button"
                  aria-label="Close code inspector"
                  onClick={() => setInspectedSub(null)}
                  className="cr-modal-close"
                >
                  <X size={16} strokeWidth={1.5} aria-hidden="true" />
                </button>
              </div>
            </div>
            <div className="cr-wf-modal-body" style={{ padding: '16px' }}>
              <pre
                style={{
                  background: 'var(--bg-code)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '8px',
                  padding: '14px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12.5px',
                  color: 'var(--text-primary)',
                  whiteSpace: 'pre-wrap',
                  overflowWrap: 'anywhere',
                  overflowX: 'auto',
                  margin: 0,
                }}
              >
                {inspectedSub.code || '(no code)'}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
