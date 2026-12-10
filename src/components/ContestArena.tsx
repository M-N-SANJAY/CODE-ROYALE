import React, { useState, useEffect, useCallback } from 'react';
import {
  Clock,
  Shield,
  CheckCircle2,
  ChevronLeft,
  ListOrdered,
  Plus,
  Code2,
  Activity,
  Trophy,
  Users,
  Eye,
  X,
  RefreshCw,
} from 'lucide-react';
import { useCodeRoyale } from '../context/CodeRoyaleContext';
import { api } from '../services/api';
import { Contest, ContestSubmissionItem, Problem } from '../types';
import { ProblemWorkspace } from './ProblemWorkspace';
import { AddProblemModal } from './AddProblemModal';
import { ContestLeaderboard } from './ContestLeaderboard';
import { VerdictBadge } from './VerdictBadge';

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
  const [loadingSubs, setLoadingSubs] = useState<boolean>(false);
  const [inspectedSub, setInspectedSub] = useState<ContestSubmissionItem | null>(null);
  const [subFilterUser, setSubFilterUser] = useState('');
  const [subFilterVerdict, setSubFilterVerdict] = useState('ALL');

  const isAdmin = currentUser.role === 'admin' || currentUser.role === 'owner';

  const contestProblems: { problem: Problem; points: number }[] = contest.problems
    .map((cp) => {
      const p = problems.find((prob) => prob.id === cp.problemId);
      return p ? { problem: p, points: cp.points } : null;
    })
    .filter(Boolean) as { problem: Problem; points: number }[];

  const currentProblem = contestProblems[activeProblemIndex]?.problem || contestProblems[0]?.problem || problems[0];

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
    loadContestTelemetry();
  }, [loadContestTelemetry]);

  const standings = getContestStandings(contest.id);
  const myStanding = standings.find((s) => s.userId === currentUser.id);
  const mySubs = contestSubs.filter((s) => s.userId === currentUser.id);

  const [secondsRemaining, setSecondsRemaining] = useState<number>(() => {
    const endMs = new Date(contest.endTime).getTime();
    return Math.max(0, Math.floor((endMs - Date.now()) / 1000));
  });

  useEffect(() => {
    const interval = setInterval(() => {
      const endMs = new Date(contest.endTime).getTime();
      const rem = Math.max(0, Math.floor((endMs - Date.now()) / 1000));
      setSecondsRemaining(rem);
      if (rem <= 0) {
        clearInterval(interval);
      }
    }, 1000);
    return () => clearInterval(interval);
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
      <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>
        No problems are attached to this contest yet.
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

  const renderSubmissionTable = (rows: ContestSubmissionItem[], showUserCol: boolean) => (
    <div
      style={{
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border-subtle)',
        borderRadius: '12px',
        overflowX: 'auto',
      }}
    >
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
        <thead>
          <tr style={{ background: 'var(--bg-tertiary)', borderBottom: '1px solid var(--border-subtle)', fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
            <th style={{ padding: '11px 14px' }}>Timestamp</th>
            {showUserCol && <th style={{ padding: '11px 14px' }}>Contestant</th>}
            <th style={{ padding: '11px 14px' }}>Problem</th>
            <th style={{ padding: '11px 14px' }}>Language</th>
            <th style={{ padding: '11px 14px' }}>Verdict</th>
            <th style={{ padding: '11px 14px' }}>Testcases (Pass / Fail)</th>
            <th style={{ padding: '11px 14px' }}>Points</th>
            <th style={{ padding: '11px 14px' }}>Runtime</th>
            <th style={{ padding: '11px 14px', textAlign: 'right' }}>Code</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={showUserCol ? 9 : 8} style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>
                No submissions recorded yet.
              </td>
            </tr>
          ) : (
            rows.map((s) => (
              <tr key={s.id} style={{ borderBottom: '1px solid var(--border-subtle)', fontSize: '12.5px' }}>
                <td style={{ padding: '11px 14px', fontFamily: 'var(--font-mono)', fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                  <div>{new Date(s.submittedAt).toLocaleTimeString()}</div>
                  <div style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>+{s.elapsedMinutes}m into contest</div>
                </td>
                {showUserCol && (
                  <td style={{ padding: '11px 14px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    @{s.username}
                  </td>
                )}
                <td style={{ padding: '11px 14px', fontWeight: 600, color: 'var(--text-primary)' }}>{s.problemTitle}</td>
                <td style={{ padding: '11px 14px', fontFamily: 'var(--font-mono)', fontSize: '11.5px', color: 'var(--text-muted)' }}>
                  {s.language.toUpperCase()}
                </td>
                <td style={{ padding: '11px 14px' }}>
                  <VerdictBadge verdict={s.verdict} size="sm" />
                </td>
                <td style={{ padding: '11px 14px', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
                  <span style={{ color: 'var(--verdict-ac)', fontWeight: 700 }}>{s.passedTestCases} passed</span>
                  {' / '}
                  <span style={{ color: s.failedTestCases > 0 ? 'var(--verdict-wa)' : 'var(--text-muted)', fontWeight: 700 }}>
                    {s.failedTestCases} failed
                  </span>
                  <span style={{ color: 'var(--text-dim)', fontSize: '11px' }}> ({s.totalTestCases} total)</span>
                </td>
                <td style={{ padding: '11px 14px', fontWeight: 700, color: s.earnedPoints > 0 ? 'var(--accent-amber)' : 'var(--text-dim)' }}>
                  {s.earnedPoints} / {s.maxPoints}
                </td>
                <td style={{ padding: '11px 14px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-secondary)' }}>
                  {s.runtimeMs} ms
                </td>
                <td style={{ padding: '11px 14px', textAlign: 'right' }}>
                  {s.code !== undefined ? (
                    <button
                      onClick={() => setInspectedSub(s)}
                      className="btn-secondary"
                      style={{ padding: '4px 9px', fontSize: '11px' }}
                    >
                      <Eye size={12} /> Inspect
                    </button>
                  ) : (
                    <span style={{ fontSize: '11px', color: 'var(--text-dim)' }}>Hidden until end</span>
                  )}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 58px)', background: 'var(--bg-app)' }}>
      {/* Contest Top Status Bar */}
      <div
        style={{
          height: '50px',
          backgroundColor: 'var(--bg-secondary)',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 14px',
          flexShrink: 0,
          gap: '10px',
          overflowX: 'auto',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
          <button
            onClick={onExit}
            className="btn-secondary"
            style={{ padding: '4px 10px', fontSize: '12px', height: '30px' }}
          >
            <ChevronLeft size={14} /> Exit
          </button>

          <span style={{ fontWeight: 800, fontSize: '14px', color: 'var(--text-primary)' }}>
            {contest.title}
          </span>

          <span
            style={{
              fontSize: '11px',
              background: 'var(--accent-amber-bg)',
              color: 'var(--accent-amber)',
              padding: '2px 8px',
              borderRadius: '999px',
              fontWeight: 700,
            }}
          >
            SCORE: {totalPointsEarned} / {totalPossiblePoints}
          </span>
        </div>

        {/* Problem Tabs when solving */}
        {arenaView === 'solve' && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              background: 'var(--bg-tertiary)',
              padding: '3px',
              borderRadius: '8px',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {contestProblems.map((cp, idx) => {
              const pScore = myStanding?.problemScores[cp.problem.id];
              const isSolved = !!pScore?.isSolved;
              const isPartial = !!pScore?.isPartial;
              const isActive = idx === activeProblemIndex;
              return (
                <button
                  key={cp.problem.id}
                  onClick={() => setActiveProblemIndex(idx)}
                  style={{
                    background: isActive ? 'var(--bg-secondary)' : 'transparent',
                    color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                    border: isActive ? '1px solid var(--border-medium)' : '1px solid transparent',
                    padding: '4px 10px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                  }}
                >
                  {isSolved ? (
                    <CheckCircle2 size={13} color="var(--verdict-ac)" />
                  ) : (
                    <span style={{ color: isPartial ? 'var(--accent-purple)' : 'var(--accent-amber)', fontWeight: 800 }}>
                      Q{idx + 1}
                    </span>
                  )}
                  <span>
                    {isPartial ? `${pScore?.earnedPoints}/${cp.points}` : `${cp.points}p`}
                  </span>
                </button>
              );
            })}

            {isAdmin && (
              <button
                onClick={() => setShowAddModal(true)}
                style={{
                  background: 'var(--accent-amber-bg)',
                  color: 'var(--accent-amber)',
                  border: '1px dashed var(--accent-amber-border)',
                  padding: '4px 8px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '11px',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '3px',
                }}
              >
                <Plus size={12} /> Add
              </button>
            )}
          </div>
        )}

        {/* Right: Arena View Switcher + Timer */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
          <div
            style={{
              display: 'inline-flex',
              background: 'var(--bg-tertiary)',
              padding: '3px',
              borderRadius: '8px',
              border: '1px solid var(--border-subtle)',
              gap: '2px',
            }}
          >
            {[
              { id: 'solve', label: 'Solve', Icon: Code2 },
              { id: 'progress', label: `My Progress (${mySubs.length})`, Icon: Activity },
              { id: 'standings', label: 'Standings', Icon: Trophy },
              ...(isAdmin ? [{ id: 'all-submissions', label: `All Subs (${contestSubs.length})`, Icon: Users }] : []),
            ].map((tab) => {
              const active = arenaView === tab.id;
              const { Icon } = tab;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setArenaView(tab.id as typeof arenaView);
                    if (tab.id !== 'solve') loadContestTelemetry();
                  }}
                  style={{
                    background: active ? 'var(--bg-secondary)' : 'transparent',
                    color: active ? 'var(--accent-amber)' : 'var(--text-secondary)',
                    border: active ? '1px solid var(--border-medium)' : '1px solid transparent',
                    padding: '4px 9px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                  }}
                >
                  <Icon size={12} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              background: secondsRemaining < 300 ? 'var(--verdict-wa-bg)' : 'var(--bg-tertiary)',
              border: secondsRemaining < 300 ? '1px solid var(--verdict-wa-border)' : '1px solid var(--border-medium)',
              padding: '4px 9px',
              borderRadius: '6px',
              fontFamily: 'var(--font-mono)',
              fontSize: '12.5px',
              fontWeight: 700,
              color: secondsRemaining < 300 ? 'var(--verdict-wa)' : 'var(--text-primary)',
            }}
          >
            <Clock size={13} color={secondsRemaining < 300 ? 'var(--verdict-wa)' : 'var(--accent-amber)'} />
            <span>{formatTimer(secondsRemaining)}</span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              background: 'var(--accent-purple-bg)',
              border: '1px solid var(--accent-purple-border)',
              padding: '4px 8px',
              borderRadius: '6px',
              fontSize: '10.5px',
              color: 'var(--accent-purple)',
              fontWeight: 700,
            }}
          >
            <Shield size={11} /> SENTINEL
          </div>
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
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px', maxWidth: '1280px', width: '100%', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-primary)' }}>
                Your Contest Progress &amp; Submissions Tracker
              </h2>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                Real-time testcase pass/fail breakdown, timestamps, and penalty calculation ({contest.penaltyMinutes}m per wrong attempt • {contest.allowPartialScoring ? 'Partial Marking ON' : 'All-or-Nothing'}).
              </p>
            </div>
            <button onClick={loadContestTelemetry} className="btn-secondary">
              <RefreshCw size={14} className={loadingSubs ? 'animate-pulse-slow' : ''} /> Refresh
            </button>
          </div>

          {/* Per-Problem Progress Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '14px', marginBottom: '24px' }}>
            {contestProblems.map((cp, idx) => {
              const pScore = myStanding?.problemScores[cp.problem.id];
              const passed = pScore?.bestPassedCases ?? 0;
              const total = pScore?.totalCases || (cp.problem.sampleTestCases.length + (cp.problem.hiddenTestCasesCount ?? cp.problem.hiddenTestCases.length));
              const pct = total > 0 ? Math.round((passed / total) * 100) : 0;

              return (
                <div
                  key={cp.problem.id}
                  onClick={() => {
                    setActiveProblemIndex(idx);
                    setArenaView('solve');
                  }}
                  className="royale-card"
                  style={{
                    padding: '16px',
                    cursor: 'pointer',
                    borderColor: pScore?.isSolved ? 'var(--verdict-ac-border)' : pScore?.isPartial ? 'var(--accent-purple-border)' : undefined,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <span style={{ fontWeight: 800, color: 'var(--accent-amber)', fontSize: '13px' }}>Q{idx + 1}</span>
                    <span style={{ fontWeight: 800, fontSize: '12.5px', color: pScore?.isSolved ? 'var(--verdict-ac)' : 'var(--text-secondary)' }}>
                      {pScore?.earnedPoints ?? 0} / {cp.points} pts
                    </span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)', marginBottom: '10px' }}>
                    {cp.problem.title}
                  </div>
                  <div style={{ height: '6px', background: 'var(--bg-tertiary)', borderRadius: '999px', overflow: 'hidden', marginBottom: '8px' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: pScore?.isSolved ? 'var(--verdict-ac)' : 'var(--accent-amber)' }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', color: 'var(--text-muted)' }}>
                    <span>Best: {passed}/{total} cases</span>
                    <span>{pScore?.attempts || 0} attempt(s)</span>
                  </div>
                </div>
              );
            })}
          </div>

          <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '10px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ListOrdered size={17} color="var(--accent-amber)" /> Submission Timeline
          </h3>
          {renderSubmissionTable(mySubs, false)}
        </div>
      )}

      {arenaView === 'standings' && (
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <ContestLeaderboard contestId={contest.id} />
        </div>
      )}

      {arenaView === 'all-submissions' && isAdmin && (
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px', maxWidth: '1320px', width: '100%', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-primary)' }}>
                All Contestant Submissions Tracker
              </h2>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                Monitor every submission timestamp, passed/failed testcases, and inspect submitted code in real time.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <input
                type="text"
                placeholder="Filter by username or problem..."
                value={subFilterUser}
                onChange={(e) => setSubFilterUser(e.target.value)}
                style={{ height: '34px', fontSize: '12.5px', width: '230px' }}
              />
              <select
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
              <button onClick={loadContestTelemetry} className="btn-secondary" style={{ height: '34px' }}>
                <RefreshCw size={13} />
              </button>
            </div>
          </div>
          {renderSubmissionTable(filteredAllSubs, true)}
        </div>
      )}

      <AddProblemModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        contestId={contest.id}
        onProblemCreated={() => setActiveProblemIndex(contestProblems.length)}
      />

      {/* Code Inspector Modal */}
      {inspectedSub && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.75)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2500,
            padding: '20px',
          }}
        >
          <div
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-medium)',
              borderRadius: '14px',
              width: '100%',
              maxWidth: '760px',
              maxHeight: '85vh',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            <div style={{ padding: '14px 20px', background: 'var(--bg-tertiary)', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <VerdictBadge verdict={inspectedSub.verdict} size="sm" />
                <span style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)' }}>
                  @{inspectedSub.username} • {inspectedSub.problemTitle}
                </span>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  {inspectedSub.passedTestCases}/{inspectedSub.totalTestCases} passed • {new Date(inspectedSub.submittedAt).toLocaleString()}
                </span>
              </div>
              <button onClick={() => setInspectedSub(null)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '16px', overflowY: 'auto' }}>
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
                  overflowX: 'auto',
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
