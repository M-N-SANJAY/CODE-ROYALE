import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  KeyRound,
  Lock,
  Plus,
  Shield,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { useCodeRoyale } from '../context/CodeRoyaleContext';
import { Contest } from '../types';
import { getWorkspaceDifficultyStyle } from '../utils/workspaceSemantics';
import { EmptyState } from './ui/EmptyState';
import { InlineNotice } from './ui/InlineNotice';
import { useDialogFocusTrap } from './warfare/warfareUtils';

interface ContestListProps {
  onSelectContest: (contest: Contest) => void;
  onOpenCreateContest: () => void;
  onOpenLeaderboard: (contestId: string) => void;
}

type ContestFilter = 'ALL' | 'LIVE' | 'UPCOMING' | 'PAST';

function formatClockDuration(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(clamped / 3600);
  const m = Math.floor((clamped % 3600) / 60);
  const s = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatCountdown(targetIso: string, nowMs: number, precisionClock = false): string {
  const diffSec = Math.max(0, Math.floor((new Date(targetIso).getTime() - nowMs) / 1000));
  if (diffSec <= 0) return precisionClock ? '00:00:00' : 'Starting now';
  if (precisionClock && diffSec < 86400) {
    return formatClockDuration(diffSec);
  }
  const days = Math.floor(diffSec / 86400);
  const hrs = Math.floor((diffSec % 86400) / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  if (days > 0) return `${days}d ${hrs}h`;
  return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
}

function computeElapsedPct(startIso: string, endIso: string, nowMs: number): number {
  const start = new Date(startIso).getTime();
  const end = new Date(endIso).getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return 0;
  const pct = ((nowMs - start) / (end - start)) * 100;
  return Math.max(0, Math.min(100, Math.round(pct)));
}

export const ContestList: React.FC<ContestListProps> = ({
  onSelectContest,
  onOpenCreateContest,
  onOpenLeaderboard,
}) => {
  const { contests, currentUser, joinContestWithCode, fetchStandings, getContestStandings, problems } =
    useCodeRoyale();

  const [filter, setFilter] = useState<ContestFilter>('ALL');
  const [inspectedContestId, setInspectedContestId] = useState<string | null>(null);
  const [selectedContestForJoin, setSelectedContestForJoin] = useState<Contest | null>(null);
  const [accessCodeInput, setAccessCodeInput] = useState('');
  const [accessError, setAccessError] = useState('');
  const [joinError, setJoinError] = useState('');
  const [joining, setJoining] = useState(false);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const pinDialogRef = useRef<HTMLDivElement | null>(null);
  const pinInputRef = useRef<HTMLInputElement | null>(null);
  const pinBackdropMouseDown = useRef(false);

  useDialogFocusTrap(
    Boolean(selectedContestForJoin),
    pinDialogRef,
    () => setSelectedContestForJoin(null),
    pinInputRef
  );

  const liveContests = useMemo(() => contests.filter((c) => c.status === 'LIVE'), [contests]);
  const upcomingContests = useMemo(() => contests.filter((c) => c.status === 'UPCOMING'), [contests]);
  const endedContests = useMemo(() => contests.filter((c) => c.status === 'ENDED'), [contests]);
  const canManage = currentUser.role === 'admin' || currentUser.role === 'owner';

  const hasTickingContests = liveContests.length > 0 || upcomingContests.length > 0;
  useEffect(() => {
    if (!hasTickingContests) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [hasTickingContests]);

  const inspectedContest = useMemo(
    () => (inspectedContestId ? contests.find((c) => c.id === inspectedContestId) || null : null),
    [contests, inspectedContestId]
  );

  useEffect(() => {
    if (!inspectedContest) return;
    fetchStandings(inspectedContest.id).catch(() => {});
  }, [inspectedContest, fetchStandings]);

  const handleJoinClick = async (contest: Contest) => {
    const isAdmin = currentUser.role === 'owner' || currentUser.role === 'admin';
    const isReg = contest.registeredUserIds.includes(currentUser.id);
    setJoinError('');

    if (!contest.isPrivate || isReg || isAdmin) {
      if (!isReg) {
        try {
          const res = await joinContestWithCode(contest.id, '');
          if (!res.success) {
            setJoinError(res.message || 'Could not enter this contest round.');
            return;
          }
        } catch {
          setJoinError('Could not reach the arena server to register.');
          return;
        }
      }
      onSelectContest(contest);
      return;
    }

    setSelectedContestForJoin(contest);
    setAccessCodeInput('');
    setAccessError('');
  };

  const handleValidateCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContestForJoin || joining) return;

    setJoining(true);
    setAccessError('');
    try {
      const res = await joinContestWithCode(selectedContestForJoin.id, accessCodeInput);
      if (res.success) {
        const c = selectedContestForJoin;
        setSelectedContestForJoin(null);
        onSelectContest(c);
      } else {
        setAccessError(res.message || 'Invalid access code.');
      }
    } catch {
      setAccessError('Failed to verify access code. Please try again.');
    } finally {
      setJoining(false);
    }
  };

  const renderRuleBadges = (c: Contest) => (
    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '8px' }}>
      <span className={`cr-ct-badge ${c.isRated ? 'is-amber' : 'is-neutral'}`}>
        {c.isRated ? 'Rated · Elo-MMR' : 'Unrated'}
      </span>
      <span className="cr-ct-badge is-neutral">
        {c.allowPartialScoring ? 'Partial Marking' : 'All-or-Nothing'}
      </span>
      <span className="cr-ct-badge is-neutral cr-mono cr-tabular">
        {c.penaltyMinutes === 0 ? 'No Penalty' : `${c.penaltyMinutes}m Penalty`}
      </span>
      <span className="cr-ct-badge is-neutral cr-mono cr-tabular">
        {c.problems.length} Problems
      </span>
      {c.ratingsFinalized && <span className="cr-ct-badge is-live">Ratings Finalized</span>}
    </div>
  );

  const pinModal = selectedContestForJoin && (
    <div
      className="cr-modal-overlay"
      onMouseDown={(e) => {
        pinBackdropMouseDown.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (pinBackdropMouseDown.current && e.target === e.currentTarget) {
          setSelectedContestForJoin(null);
        }
        pinBackdropMouseDown.current = false;
      }}
    >
      <div
        ref={pinDialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cr-ct-pin-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="cr-modal-dialog"
        style={{
          padding: '20px',
          maxWidth: '420px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '12px',
            marginBottom: '16px',
          }}
        >
          <div style={{ minWidth: 0 }}>
            <h2
              id="cr-ct-pin-title"
              style={{
                fontSize: '16px',
                fontWeight: 700,
                color: 'var(--text-primary)',
                margin: 0,
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <KeyRound size={16} strokeWidth={1.5} className="cr-ct-text-amber" aria-hidden="true" />
              Private Arena Access Code
            </h2>
            <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
              {selectedContestForJoin.title}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSelectedContestForJoin(null)}
            aria-label="Close access code dialog"
            className="cr-modal-close"
          >
            <X size={16} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleValidateCode}>
          <div style={{ marginBottom: '14px' }}>
            <label
              htmlFor="contest-pin-input"
              style={{
                fontSize: '11.5px',
                fontWeight: 600,
                color: 'var(--text-secondary)',
                display: 'block',
                marginBottom: '6px',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              Contest Access Code
            </label>
            <input
              ref={pinInputRef}
              id="contest-pin-input"
              name="contestAccessCode"
              type="text"
              placeholder="e.g. ROYALE-2026"
              value={accessCodeInput}
              onChange={(e) => setAccessCodeInput(e.target.value)}
              style={{
                width: '100%',
                fontSize: '15px',
                fontWeight: 700,
                fontFamily: 'var(--font-mono)',
                letterSpacing: '0.1em',
                textAlign: 'center',
                height: '42px',
              }}
              required
            />
          </div>

          {accessError && (
            <div style={{ marginBottom: '12px' }}>
              <InlineNotice variant="error" onDismiss={() => setAccessError('')}>
                {accessError}
              </InlineNotice>
            </div>
          )}

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              onClick={() => setSelectedContestForJoin(null)}
              className="btn-secondary"
              style={{ flex: 1, justifyContent: 'center' }}
            >
              Cancel
            </button>
            <button type="submit" disabled={joining} className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
              {joining ? 'Joining...' : 'Join Arena'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  /* ==================== CONTEST LOBBY / DETAIL VIEW ==================== */
  if (inspectedContest) {
    const standings = getContestStandings(inspectedContest.id);
    const myStanding = standings.find((s) => s.userId === currentUser.id);
    const isRegistered = inspectedContest.registeredUserIds.includes(currentUser.id);
    const isAdmin = currentUser.role === 'admin' || currentUser.role === 'owner';
    const isLive = inspectedContest.status === 'LIVE';
    const isUpcoming = inspectedContest.status === 'UPCOMING';
    const totalPossiblePoints = inspectedContest.problems.reduce((sum, cp) => sum + cp.points, 0);
    const solvedCount = inspectedContest.problems.filter(
      (cp) => myStanding?.problemScores[cp.problemId]?.isSolved
    ).length;
    const solvedPct =
      inspectedContest.problems.length > 0
        ? Math.round((solvedCount / inspectedContest.problems.length) * 100)
        : 0;

    const primaryCtaLabel = isLive
      ? inspectedContest.isPrivate && !isRegistered && !isAdmin
        ? 'Unlock & Enter Arena'
        : 'Enter Live Arena'
      : isUpcoming
      ? isRegistered
        ? 'Open Arena Lobby'
        : 'Register & Open'
      : 'Open Arena Tracker';

    return (
      <div className="cr-container cr-ct-root">
        <div className="cr-ct-lobby-nav">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setInspectedContestId(null)}
              className="btn-secondary"
              style={{ padding: '6px 12px', fontSize: '12.5px' }}
            >
              <ArrowLeft size={14} strokeWidth={1.5} aria-hidden="true" />
              All Contests
            </button>

            {isLive ? (
              <span className="cr-ct-badge is-live cr-mono cr-tabular">
                <span className="cr-live-dot" style={{ width: '6px', height: '6px' }} aria-hidden="true" />
                LIVE · {formatCountdown(inspectedContest.endTime, nowMs, true)} left
              </span>
            ) : isUpcoming ? (
              <span className="cr-ct-badge is-amber cr-mono cr-tabular">
                UPCOMING · Starts in {formatCountdown(inspectedContest.startTime, nowMs, true)}
              </span>
            ) : (
              <span className="cr-ct-badge is-neutral">ENDED</span>
            )}

            {inspectedContest.isPrivate && (
              <span className="cr-ct-badge is-amber">
                <Lock size={11} strokeWidth={1.5} aria-hidden="true" />
                Private PIN
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onOpenLeaderboard(inspectedContest.id)}
            className="btn-secondary"
            style={{ fontSize: '12.5px' }}
          >
            <Trophy size={14} strokeWidth={1.5} className="cr-ct-text-amber" aria-hidden="true" />
            Standings
          </button>
        </div>

        <div className="cr-ct-lobby-hero">
          <div style={{ minWidth: 0, maxWidth: '72ch' }}>
            <h1 className="cr-page-title" style={{ textWrap: 'balance' }}>
              {inspectedContest.title}
            </h1>
            <p className="cr-page-subtitle">{inspectedContest.description}</p>
          </div>

          <button
            type="button"
            onClick={() => void handleJoinClick(inspectedContest)}
            className="btn-primary"
            style={{ padding: '9px 16px', fontSize: '13px' }}
          >
            {primaryCtaLabel}
            <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        {/* Flat Hairline-Divided Rules Strip */}
        <div className="cr-ct-rules-strip">
          <div className="cr-ct-rule-cell">
            <span className="cr-ct-rule-label">Duration &amp; Window</span>
            <span className="cr-ct-rule-value cr-mono cr-tabular">
              {inspectedContest.durationMinutes} mins
            </span>
            <span className="cr-ct-rule-sub cr-mono cr-tabular">
              {isLive
                ? `${computeElapsedPct(inspectedContest.startTime, inspectedContest.endTime, nowMs)}% elapsed`
                : `${new Date(inspectedContest.startTime).toLocaleString()}`}
            </span>
          </div>

          <div className="cr-ct-rule-cell">
            <span className="cr-ct-rule-label">Scoring &amp; Rating</span>
            <span className="cr-ct-rule-value">
              {inspectedContest.isRated ? 'Rated (Elo-MMR)' : 'Unrated Practice'}
            </span>
            <span className="cr-ct-rule-sub">
              {inspectedContest.allowPartialScoring
                ? 'Partial testcase marking enabled'
                : 'All-or-nothing full AC scoring'}
            </span>
          </div>

          <div className="cr-ct-rule-cell">
            <span className="cr-ct-rule-label">Penalty Policy</span>
            <span className="cr-ct-rule-value cr-mono cr-tabular">
              {inspectedContest.penaltyMinutes === 0
                ? '0m (No Penalty)'
                : `${inspectedContest.penaltyMinutes}m / wrong try`}
            </span>
            <span className="cr-ct-rule-sub cr-mono cr-tabular">
              {inspectedContest.problems.length} problems · {totalPossiblePoints} pts max
            </span>
          </div>

          <div className="cr-ct-rule-cell">
            <span className="cr-ct-rule-label">Sentinel &amp; Roster</span>
            <span className="cr-ct-rule-value" style={{ textTransform: 'capitalize' }}>
              {inspectedContest.antiCheatStrictness} Proctoring
            </span>
            <span className="cr-ct-rule-sub cr-mono cr-tabular">
              {inspectedContest.allowPaste ? 'Paste allowed' : 'Paste blocked'} ·{' '}
              {inspectedContest.maxTabSwitchesAllowed} tab{' '}
              {inspectedContest.maxTabSwitchesAllowed === 1 ? 'switch' : 'switches'} ·{' '}
              <span style={{ whiteSpace: 'nowrap' }}>
                {inspectedContest.participantCount ?? inspectedContest.registeredUserIds.length} joined
              </span>
            </span>
          </div>
        </div>

        {/* Contest Problem Roster */}
        {joinError && (
          <div style={{ marginBottom: '14px' }}>
            <InlineNotice variant="error" onDismiss={() => setJoinError('')}>
              {joinError}
            </InlineNotice>
          </div>
        )}

        <div className="cr-ct-roster-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
              Problem Roster
            </h2>
            {inspectedContest.problems.length > 0 && (
              <div
                role="progressbar"
                aria-label="Solved contest problems"
                aria-valuenow={solvedCount}
                aria-valuemin={0}
                aria-valuemax={inspectedContest.problems.length}
                className="cr-ct-progress-track"
              >
                <div className="cr-ct-progress-fill" style={{ width: `${solvedPct}%` }} />
              </div>
            )}
            <span className="cr-mono cr-tabular" style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
              <strong style={{ color: 'var(--text-primary)' }}>
                {solvedCount}/{inspectedContest.problems.length}
              </strong>{' '}
              solved
            </span>
          </div>

          <span className="cr-mono cr-tabular" style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
            Your Score:{' '}
            <strong className="cr-ct-text-amber">
              {myStanding?.totalScore ?? 0} / {totalPossiblePoints} pts
            </strong>
          </span>
        </div>

        {inspectedContest.problems.length === 0 ? (
          <EmptyState
            icon={<Trophy size={18} strokeWidth={1.5} />}
            title="No problems published yet"
            description="Contest directors have not attached problems to this round yet."
          />
        ) : (
          <div className="cr-table-wrap">
            <table className="cr-table cr-ct-roster-table">
              <thead>
                <tr>
                  <th scope="col" style={{ width: '54px' }}>Slot</th>
                  <th scope="col">Problem</th>
                  <th scope="col" className="cr-ct-col-diff" style={{ width: '104px' }}>Difficulty</th>
                  <th scope="col" style={{ width: '84px' }}>Points</th>
                  <th scope="col" style={{ width: '148px', textAlign: 'right' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {inspectedContest.problems.map((cp, idx) => {
                  const fullProb = problems.find((p) => p.id === cp.problemId);
                  const diffStyle = getWorkspaceDifficultyStyle(fullProb?.difficulty || cp.difficulty);
                  const ps = myStanding?.problemScores[cp.problemId];
                  const structLabel =
                    (fullProb?.problemType || cp.problemType) === 'linked_list'
                      ? 'ListNode'
                      : (fullProb?.problemType || cp.problemType) === 'binary_tree'
                      ? 'TreeNode'
                      : null;

                  return (
                    <tr
                      key={cp.problemId}
                      onClick={() => void handleJoinClick(inspectedContest)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td className="cr-mono cr-tabular" style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                        Q{idx + 1}
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              void handleJoinClick(inspectedContest);
                            }}
                            className="cr-ct-title-btn"
                            style={{ fontSize: '13.5px', marginBottom: 0, textAlign: 'left' }}
                          >
                            {fullProb?.title || cp.title}
                          </button>
                          {structLabel && (
                            <span className="cr-pl-struct-tag">{structLabel}</span>
                          )}
                        </div>
                      </td>
                      <td className="cr-ct-col-diff">
                        <span className={`cr-pl-diff-text ${diffStyle.toneClass}`}>{diffStyle.label}</span>
                      </td>
                      <td className="cr-mono cr-tabular" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        {cp.points} pts
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {ps?.isSolved ? (
                          <span className="cr-ct-badge is-live cr-mono cr-tabular">
                            <CheckCircle2 size={12} strokeWidth={1.5} aria-hidden="true" />
                            +{ps.earnedPoints ?? ps.points} ({ps.solvedTimeMinutes}m)
                          </span>
                        ) : ps?.isPartial ? (
                          <span className="cr-ct-badge is-amber cr-mono cr-tabular">
                            Partial {ps.earnedPoints}/{ps.maxPoints}
                          </span>
                        ) : ps?.attempts ? (
                          <span className="cr-ct-badge is-danger cr-mono cr-tabular">
                            Attempted (-{ps.attempts})
                          </span>
                        ) : (
                          <span className="cr-ct-badge is-neutral">Unattempted</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {pinModal}
      </div>
    );
  }

  /* ==================== CONTESTS INDEX VIEW ==================== */
  const showLive = filter === 'ALL' || filter === 'LIVE';
  const showUpcoming = filter === 'ALL' || filter === 'UPCOMING';
  const showPast = filter === 'ALL' || filter === 'PAST';

  return (
    <div className="cr-container cr-ct-root">
      <div className="cr-page-header">
        <div>
          <h1 className="cr-page-title">Contests</h1>
          <p className="cr-page-subtitle">
            Timed algorithmic rounds with Elo-MMR ratings, configurable penalties, partial marking, and Sentinel proctoring.
          </p>
        </div>

        {canManage && (
          <button type="button" onClick={onOpenCreateContest} className="btn-primary">
            <Plus size={15} strokeWidth={1.5} aria-hidden="true" />
            Create Contest
          </button>
        )}
      </div>

      {contests.length === 0 ? (
        <EmptyState
          icon={<Trophy size={20} strokeWidth={1.5} aria-hidden="true" />}
          title="No Contests Scheduled Yet"
          description={
            canManage
              ? 'Create your first contest using problems from the platform bank or build custom problems inline with penalty and partial scoring controls.'
              : 'New rated and practice contests will appear here as soon as your contest directors publish them.'
          }
          action={
            canManage ? (
              <button type="button" onClick={onOpenCreateContest} className="btn-primary">
                <Plus size={15} strokeWidth={1.5} aria-hidden="true" />
                Create First Contest
              </button>
            ) : undefined
          }
        />
      ) : (
        <>
          {/* Filter & Status Telemetry Strip */}
          <div className="cr-ct-summary">
            <div className="cr-ct-filter-group" role="group" aria-label="Filter contests by phase">
              {(
                [
                  { id: 'ALL', label: 'All Rounds', count: contests.length },
                  { id: 'LIVE', label: 'Live', count: liveContests.length },
                  { id: 'UPCOMING', label: 'Upcoming', count: upcomingContests.length },
                  { id: 'PAST', label: 'Past', count: endedContests.length },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={filter === tab.id}
                  onClick={() => setFilter(tab.id)}
                  className="cr-ct-filter-btn"
                >
                  <span>{tab.label}</span>
                  <span className="cr-mono cr-tabular" style={{ fontSize: '11.5px', opacity: 0.85 }}>
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '12px', color: 'var(--text-secondary)' }}>
              <span className="cr-mono cr-tabular">
                <strong className="cr-ct-text-live">{liveContests.length}</strong> Live
              </span>
              <span className="cr-mono cr-tabular">
                <strong className="cr-ct-text-amber">{upcomingContests.length}</strong> Upcoming
              </span>
              <span className="cr-mono cr-tabular">
                <strong style={{ color: 'var(--text-primary)' }}>{endedContests.length}</strong> Archived
              </span>
            </div>
          </div>

          {joinError && (
            <div style={{ marginBottom: '14px' }}>
              <InlineNotice variant="error" onDismiss={() => setJoinError('')}>
                {joinError}
              </InlineNotice>
            </div>
          )}

          {/* LIVE CONTESTS */}
          {showLive && (
            <section aria-label="Live contests">
              <div className="cr-ct-section-hdr" style={{ marginTop: 0 }}>
                <h2 className="cr-ct-section-title">
                  <span className="cr-live-dot cr-ct-text-live" style={{ width: '8px', height: '8px' }} aria-hidden="true" />
                  Live Contests
                  <span className="cr-ct-badge is-live cr-mono cr-tabular">{liveContests.length} Active</span>
                </h2>
              </div>

              {liveContests.length === 0 ? (
                <div className="cr-surface">
                  <EmptyState
                    flush
                    icon={<Clock size={18} strokeWidth={1.5} />}
                    title="No live contests right now"
                    description="Check upcoming scheduled rounds or inspect archived standings."
                    action={
                      filter !== 'ALL' ? (
                        <button type="button" onClick={() => setFilter('ALL')} className="btn-secondary">
                          Show All Rounds
                        </button>
                      ) : undefined
                    }
                  />
                </div>
              ) : (
                <div className="cr-ct-live-stack">
                  {liveContests.map((contest) => {
                    const elapsedPct = computeElapsedPct(contest.startTime, contest.endTime, nowMs);
                    const isReg = contest.registeredUserIds.includes(currentUser.id);
                    const participantCount =
                      contest.participantCount ?? contest.registeredUserIds.length;

                    return (
                      <div key={contest.id} className="cr-ct-live-panel">
                        {/* Unmistakable Tactical Status Bar */}
                        <div className="cr-ct-live-bar">
                          <div className="cr-ct-live-bar-left">
                            <span className="cr-ct-badge is-live cr-mono">
                              <span className="cr-live-dot" style={{ width: '6px', height: '6px' }} aria-hidden="true" />
                              LIVE ROUND
                            </span>

                            <span
                              className="cr-mono cr-tabular cr-ct-text-live"
                              style={{ fontSize: '13px', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                            >
                              <Clock size={13} strokeWidth={1.5} aria-hidden="true" />
                              Ends in {formatCountdown(contest.endTime, nowMs, true)}
                            </span>

                            <div
                              role="progressbar"
                              aria-label={`${contest.title} elapsed time`}
                              aria-valuenow={elapsedPct}
                              aria-valuemin={0}
                              aria-valuemax={100}
                              className="cr-ct-progress-track"
                            >
                              <div className="cr-ct-progress-fill" style={{ width: `${elapsedPct}%` }} />
                            </div>
                          </div>

                          <div className="cr-ct-live-bar-right">
                            {isReg && <span className="cr-ct-badge is-info">Registered</span>}
                            {contest.isPrivate && (
                              <span className="cr-ct-badge is-amber">
                                <Lock size={11} strokeWidth={1.5} aria-hidden="true" />
                                Private PIN
                              </span>
                            )}
                            <span className="cr-ct-badge is-neutral">
                              <Shield size={11} strokeWidth={1.5} aria-hidden="true" />
                              Sentinel {contest.antiCheatStrictness}
                            </span>
                          </div>
                        </div>

                        {/* Contest Body & Actions */}
                        <div className="cr-ct-live-body">
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <button
                              type="button"
                              onClick={() => setInspectedContestId(contest.id)}
                              className="cr-ct-title-btn"
                            >
                              {contest.title}
                            </button>
                            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5, maxWidth: '72ch' }}>
                              {contest.description}
                            </p>

                            {renderRuleBadges(contest)}

                            <div className="cr-ct-meta-line">
                              <span className="cr-mono cr-tabular" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                                <Clock size={13} strokeWidth={1.5} aria-hidden="true" />
                                {contest.durationMinutes}m window
                              </span>
                              <span className="cr-ct-meta-dot" aria-hidden="true">·</span>
                              <span className="cr-mono cr-tabular" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                                <Users size={13} strokeWidth={1.5} aria-hidden="true" />
                                {participantCount} joined
                              </span>
                            </div>
                          </div>

                          <div className="cr-ct-actions">
                            <button
                              type="button"
                              onClick={() => setInspectedContestId(contest.id)}
                              className="btn-secondary"
                              style={{ fontSize: '12.5px' }}
                            >
                              Lobby
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenLeaderboard(contest.id)}
                              className="btn-secondary"
                              style={{ fontSize: '12.5px' }}
                            >
                              <Trophy size={14} strokeWidth={1.5} className="cr-ct-text-amber" aria-hidden="true" />
                              Standings
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleJoinClick(contest)}
                              className="btn-primary"
                              style={{ fontSize: '12.5px' }}
                            >
                              {contest.isPrivate && !isReg && !canManage ? 'Join with PIN' : 'Enter Arena'}
                              <ArrowRight size={14} strokeWidth={1.5} aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* UPCOMING CONTESTS */}
          {showUpcoming && (
            <section aria-label="Upcoming contests">
              <div className="cr-ct-section-hdr">
                <h2 className="cr-ct-section-title">
                  <Calendar size={16} strokeWidth={1.5} className="cr-ct-text-amber" aria-hidden="true" />
                  Upcoming Contests
                  <span className="cr-ct-badge is-amber cr-mono cr-tabular">{upcomingContests.length}</span>
                </h2>
              </div>

              {upcomingContests.length === 0 ? (
                <div className="cr-surface">
                  <EmptyState
                    flush
                    icon={<Calendar size={18} strokeWidth={1.5} />}
                    title="No upcoming contests scheduled"
                    description="New rated rounds will appear here as soon as directors publish the schedule."
                    action={
                      filter !== 'ALL' ? (
                        <button type="button" onClick={() => setFilter('ALL')} className="btn-secondary">
                          Show All Rounds
                        </button>
                      ) : undefined
                    }
                  />
                </div>
              ) : (
                <div className="cr-ct-ledger">
                  {upcomingContests.map((contest) => {
                    const isReg = contest.registeredUserIds.includes(currentUser.id);
                    const participantCount =
                      contest.participantCount ?? contest.registeredUserIds.length;
                    return (
                      <div key={contest.id} className="cr-ct-row">
                        <div className="cr-ct-row-main">
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                            <button
                              type="button"
                              onClick={() => setInspectedContestId(contest.id)}
                              className="cr-ct-title-btn"
                              style={{ fontSize: '15px', marginBottom: 0 }}
                            >
                              {contest.title}
                            </button>
                            <span className="cr-ct-badge is-amber cr-mono cr-tabular">
                              Starts in {formatCountdown(contest.startTime, nowMs, true)}
                            </span>
                            {contest.isPrivate && (
                              <span className="cr-ct-badge is-neutral">
                                <Lock size={11} strokeWidth={1.5} aria-hidden="true" />
                                Private
                              </span>
                            )}
                            {isReg && <span className="cr-ct-badge is-info">Registered</span>}
                          </div>

                          <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5, maxWidth: '72ch' }}>
                            {contest.description}
                          </p>
                          {renderRuleBadges(contest)}
                        </div>

                        <div className="cr-ct-row-right">
                          <div className="cr-ct-row-time">
                            <div className="cr-mono cr-tabular" style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>
                              {contest.durationMinutes}m · {participantCount} joined
                            </div>
                            <div className="cr-mono cr-tabular" style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                              {new Date(contest.startTime).toLocaleString()}
                            </div>
                          </div>

                          <div className="cr-ct-actions">
                            <button
                              type="button"
                              onClick={() => setInspectedContestId(contest.id)}
                              className="btn-secondary"
                              style={{ fontSize: '12px', padding: '6px 11px' }}
                            >
                              Lobby
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleJoinClick(contest)}
                              className="btn-primary"
                              style={{ fontSize: '12px', padding: '6px 12px' }}
                            >
                              {isReg ? 'Open' : 'Register'}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* PAST / ARCHIVED CONTESTS */}
          {showPast && (
            <section aria-label="Past and archived contests">
              <div className="cr-ct-section-hdr">
                <h2 className="cr-ct-section-title">
                  <CheckCircle2 size={16} strokeWidth={1.5} style={{ color: 'var(--text-secondary)' }} aria-hidden="true" />
                  Past &amp; Archived Contests
                  <span className="cr-ct-badge is-neutral cr-mono cr-tabular">{endedContests.length}</span>
                </h2>
              </div>

              {endedContests.length === 0 ? (
                <div className="cr-surface">
                  <EmptyState
                    flush
                    icon={<CheckCircle2 size={18} strokeWidth={1.5} />}
                    title="No archived contests yet"
                    description="Completed rounds move here with final standings and Elo-MMR rating updates."
                    action={
                      filter !== 'ALL' ? (
                        <button type="button" onClick={() => setFilter('ALL')} className="btn-secondary">
                          Show All Rounds
                        </button>
                      ) : undefined
                    }
                  />
                </div>
              ) : (
                <div className="cr-ct-ledger">
                  {endedContests.map((contest) => {
                    const participantCount =
                      contest.participantCount ?? contest.registeredUserIds.length;
                    return (
                      <div key={contest.id} className="cr-ct-row">
                        <div className="cr-ct-row-main">
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                            <button
                              type="button"
                              onClick={() => setInspectedContestId(contest.id)}
                              className="cr-ct-title-btn"
                              style={{ fontSize: '15px', marginBottom: 0 }}
                            >
                              {contest.title}
                            </button>
                            <span className="cr-ct-badge is-neutral">Ended</span>
                          </div>

                          <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5, maxWidth: '72ch' }}>
                            {contest.description}
                          </p>
                          {renderRuleBadges(contest)}
                        </div>

                        <div className="cr-ct-row-right">
                          <div className="cr-ct-row-time">
                            <div className="cr-mono cr-tabular" style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>
                              {participantCount} {participantCount === 1 ? 'contestant' : 'contestants'}
                            </div>
                            <div className="cr-mono cr-tabular" style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                              {contest.durationMinutes}m · {new Date(contest.endTime).toLocaleDateString()}
                            </div>
                          </div>

                          <div className="cr-ct-actions">
                            <button
                              type="button"
                              onClick={() => setInspectedContestId(contest.id)}
                              className="btn-secondary"
                              style={{ fontSize: '12px', padding: '6px 11px' }}
                            >
                              Lobby
                            </button>
                            <button
                              type="button"
                              onClick={() => onSelectContest(contest)}
                              className="btn-secondary"
                              style={{ fontSize: '12px', padding: '6px 11px' }}
                            >
                              Arena
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenLeaderboard(contest.id)}
                              className="btn-secondary"
                              style={{ fontSize: '12px', padding: '6px 11px' }}
                            >
                              Standings
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </>
      )}

      {pinModal}
    </div>
  );
};
