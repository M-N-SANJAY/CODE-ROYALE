import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Eye,
  RefreshCw,
  Search,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { useCodeRoyale } from '../context/CodeRoyaleContext';
import { api } from '../services/api';
import { ContestSubmissionItem, RatingChangeItem } from '../types';
import { formatRating } from '../utils/ratingTiers';
import { VerdictBadge } from './VerdictBadge';
import { EmptyState } from './ui/EmptyState';
import { InlineNotice } from './ui/InlineNotice';
import { SkeletonTableRows } from './ui/Skeleton';
import { getScrollBehavior, useDialogFocusTrap } from './warfare/warfareUtils';

interface ContestLeaderboardProps {
  contestId?: string;
  onBack?: () => void;
  embedded?: boolean;
}

export const ContestLeaderboard: React.FC<ContestLeaderboardProps> = ({
  contestId,
  onBack,
  embedded = false,
}) => {
  const {
    contests,
    getContestStandings,
    fetchStandings,
    currentUser,
    disqualifyParticipant,
    pardonParticipant,
    finalizeContestRatings,
  } = useCodeRoyale();

  const [selectedContestId, setSelectedContestId] = useState<string>(contestId || '');
  const [innerTab, setInnerTab] = useState<'standings' | 'submissions'>('standings');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterMode, setFilterMode] = useState<'ALL' | 'TOP_100' | 'SUSPICIOUS' | 'DISQUALIFIED'>('ALL');
  const [page, setPage] = useState<number>(1);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [initialLoading, setInitialLoading] = useState<boolean>(true);
  const [finalizing, setFinalizing] = useState<boolean>(false);
  const [confirmFinalizeOpen, setConfirmFinalizeOpen] = useState<boolean>(false);
  const [confirmDqTarget, setConfirmDqTarget] = useState<{ userId: string; username: string } | null>(null);
  const [modBusy, setModBusy] = useState<boolean>(false);
  const [ratingResultBanner, setRatingResultBanner] = useState<RatingChangeItem[] | null>(null);
  const [finalizeError, setFinalizeError] = useState<string | null>(null);
  const [submissions, setSubmissions] = useState<ContestSubmissionItem[]>([]);
  const [inspectedSub, setInspectedSub] = useState<ContestSubmissionItem | null>(null);

  const myRowRef = useRef<HTMLTableRowElement | null>(null);
  const inspectorDialogRef = useRef<HTMLDivElement | null>(null);
  const confirmFinalizeDialogRef = useRef<HTMLDivElement | null>(null);
  const confirmDqDialogRef = useRef<HTMLDivElement | null>(null);
  const inspectorBackdropDown = useRef(false);
  const finalizeBackdropDown = useRef(false);
  const dqBackdropDown = useRef(false);
  const scrollTimerRef = useRef<number | null>(null);
  const pageSize = 25;

  useDialogFocusTrap(Boolean(inspectedSub), inspectorDialogRef, () => setInspectedSub(null));
  useDialogFocusTrap(confirmFinalizeOpen, confirmFinalizeDialogRef, () => setConfirmFinalizeOpen(false));
  useDialogFocusTrap(Boolean(confirmDqTarget), confirmDqDialogRef, () => setConfirmDqTarget(null));

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
    };
  }, []);

  const effectiveContestId = useMemo(() => {
    if (selectedContestId && contests.some((c) => c.id === selectedContestId)) {
      return selectedContestId;
    }
    if (contestId && contests.some((c) => c.id === contestId)) {
      return contestId;
    }
    return contests[0]?.id || '';
  }, [selectedContestId, contestId, contests]);

  const currentContest = useMemo(
    () => contests.find((c) => c.id === effectiveContestId) || contests[0] || null,
    [contests, effectiveContestId]
  );

  const standings = useMemo(
    () => (effectiveContestId ? getContestStandings(effectiveContestId) : []),
    [effectiveContestId, getContestStandings]
  );

  useEffect(() => {
    if (!effectiveContestId) return;
    let active = true;

    const pull = async () => {
      try {
        await fetchStandings(effectiveContestId).catch(() => {});
        const subsRes = await api
          .getContestSubmissions(effectiveContestId)
          .catch(() => ({ submissions: [] }));
        if (active) setSubmissions(subsRes.submissions);
      } finally {
        if (active) setInitialLoading(false);
      }
    };

    void pull();
    const timer = window.setInterval(() => {
      fetchStandings(effectiveContestId).catch(() => {});
    }, 10000);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [effectiveContestId, fetchStandings]);

  const handleManualRefresh = async () => {
    if (!effectiveContestId) return;
    setRefreshing(true);
    try {
      await fetchStandings(effectiveContestId).catch(() => {});
      const subsRes = await api
        .getContestSubmissions(effectiveContestId)
        .catch(() => ({ submissions: [] }));
      setSubmissions(subsRes.submissions);
    } finally {
      setRefreshing(false);
    }
  };

  const handleFinalizeRatings = async () => {
    if (!currentContest || finalizing) return;
    setFinalizing(true);
    setFinalizeError(null);
    try {
      const res = await finalizeContestRatings(currentContest.id);
      setRatingResultBanner(res.changes);
      setConfirmFinalizeOpen(false);
    } catch (err) {
      setFinalizeError((err as Error).message);
      setConfirmFinalizeOpen(false);
    } finally {
      setFinalizing(false);
    }
  };

  const handleConfirmDq = async () => {
    if (!confirmDqTarget || !effectiveContestId || modBusy) return;
    setModBusy(true);
    setFinalizeError(null);
    try {
      await disqualifyParticipant(effectiveContestId, confirmDqTarget.userId, 'Flagged by Admin Sentinel');
      setConfirmDqTarget(null);
    } catch (err) {
      setFinalizeError((err as Error).message || 'Could not disqualify participant.');
      setConfirmDqTarget(null);
    } finally {
      setModBusy(false);
    }
  };

  const handlePardon = async (userId: string) => {
    if (!effectiveContestId || modBusy) return;
    setModBusy(true);
    setFinalizeError(null);
    try {
      await pardonParticipant(effectiveContestId, userId);
    } catch (err) {
      setFinalizeError((err as Error).message || 'Could not pardon participant.');
    } finally {
      setModBusy(false);
    }
  };

  const { firstBloodByProblem, acCountByProblem } = useMemo(() => {
    const fbMap = new Map<string, string>();
    const acMap = new Map<string, number>();
    if (!currentContest) return { firstBloodByProblem: fbMap, acCountByProblem: acMap };

    const dqSet = new Set(standings.filter((s) => s.isDisqualified).map((s) => s.userId));

    // Prefer exact earliest ACCEPTED submission timestamps when available
    const earliestSubByProb = new Map<string, { userId: string; ts: number }>();
    for (const sub of submissions) {
      if (sub.verdict !== 'ACCEPTED' || dqSet.has(sub.userId)) continue;
      const ts = new Date(sub.submittedAt).getTime();
      const prev = earliestSubByProb.get(sub.problemId);
      if (!prev || ts < prev.ts) {
        earliestSubByProb.set(sub.problemId, { userId: sub.userId, ts });
      }
    }

    for (const cp of currentContest.problems) {
      let acCount = 0;
      let bestFallback: { userId: string; mins: number; ts: number } | null = null;

      for (const s of standings) {
        if (s.isDisqualified) continue;
        const ps = s.problemScores[cp.problemId];
        if (!ps?.isSolved) continue;
        acCount += 1;

        const ts = ps.lastSubmittedAt ? new Date(ps.lastSubmittedAt).getTime() : Number.MAX_SAFE_INTEGER;
        if (
          !bestFallback ||
          ps.solvedTimeMinutes < bestFallback.mins ||
          (ps.solvedTimeMinutes === bestFallback.mins && ts < bestFallback.ts)
        ) {
          bestFallback = { userId: s.userId, mins: ps.solvedTimeMinutes, ts };
        }
      }

      acMap.set(cp.problemId, acCount);
      const fromSubs = earliestSubByProb.get(cp.problemId);
      if (fromSubs) {
        fbMap.set(cp.problemId, fromSubs.userId);
      } else if (bestFallback) {
        fbMap.set(cp.problemId, bestFallback.userId);
      }
    }

    return { firstBloodByProblem: fbMap, acCountByProblem: acMap };
  }, [currentContest, standings, submissions]);

  const filteredStandings = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return standings.filter((s) => {
      const matchesSearch = !q || s.username.toLowerCase().includes(q);
      if (!matchesSearch) return false;
      if (filterMode === 'TOP_100') return s.rank <= 100;
      if (filterMode === 'SUSPICIOUS') return s.cheatRiskScore >= 50 && !s.isDisqualified;
      if (filterMode === 'DISQUALIFIED') return s.isDisqualified;
      return true;
    });
  }, [standings, searchTerm, filterMode]);

  const totalPages = Math.max(1, Math.ceil(filteredStandings.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedStandings = filteredStandings.slice((safePage - 1) * pageSize, safePage * pageSize);

  const myStanding = useMemo(
    () => standings.find((s) => s.userId === currentUser.id) || null,
    [standings, currentUser.id]
  );

  const mySolvedCount = useMemo(() => {
    if (!myStanding || !currentContest) return 0;
    return currentContest.problems.filter((cp) => myStanding.problemScores[cp.problemId]?.isSolved).length;
  }, [myStanding, currentContest]);

  const handleLocateMyRow = () => {
    if (!myStanding) return;
    setSearchTerm('');
    setFilterMode('ALL');
    const idx = standings.findIndex((s) => s.userId === currentUser.id);
    if (idx >= 0) {
      setPage(Math.floor(idx / pageSize) + 1);
    }
    if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
    scrollTimerRef.current = window.setTimeout(() => {
      myRowRef.current?.scrollIntoView({ behavior: getScrollBehavior(), block: 'center' });
      scrollTimerRef.current = null;
    }, 50);
  };

  const top3 = standings.slice(0, 3);

  const formatPenalty = (minutes: number) => {
    if (minutes >= 999999) return 'DQ';
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
  };

  const isAdmin = currentUser.role === 'admin' || currentUser.role === 'owner';

  if (contests.length === 0) {
    return (
      <div className="cr-container cr-cs-root">
        <EmptyState
          icon={<Trophy size={20} strokeWidth={1.5} aria-hidden="true" />}
          title="No Contests Available Yet"
          description="Standings and per-contest submission trackers appear here once a contest is created. Check Rankings in the top bar for the global player leaderboard."
        />
      </div>
    );
  }

  return (
    <div className="cr-container cr-cs-root">
      {/* Header Bar */}
      <div className="cr-page-header" style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="btn-secondary"
              style={{ padding: '6px 12px', fontSize: '12.5px', marginTop: '2px' }}
            >
              <ChevronLeft size={14} strokeWidth={1.5} aria-hidden="true" />
              Back
            </button>
          )}

          <div>
            {embedded ? (
              <h2 className="cr-page-title" style={{ fontSize: '18px' }}>
                Contest Standings
              </h2>
            ) : (
              <h1 className="cr-page-title">Contest Standings</h1>
            )}
            {currentContest && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  flexWrap: 'wrap',
                  marginTop: '5px',
                  fontSize: '12.5px',
                  color: 'var(--text-secondary)',
                }}
              >
                <span
                  className={`cr-ct-badge ${
                    currentContest.status === 'LIVE'
                      ? 'is-live'
                      : currentContest.status === 'UPCOMING'
                      ? 'is-amber'
                      : 'is-neutral'
                  }`}
                >
                  {currentContest.status}
                </span>
                <span>{currentContest.isRated ? 'Rated (Elo-MMR)' : 'Unrated'}</span>
                <span aria-hidden="true">·</span>
                <span>{currentContest.allowPartialScoring ? 'Partial Marking' : 'All-or-Nothing'}</span>
                <span aria-hidden="true">·</span>
                <span className="cr-mono cr-tabular">
                  {currentContest.penaltyMinutes === 0 ? '0m Penalty' : `${currentContest.penaltyMinutes}m Penalty`}
                </span>
                {currentContest.ratingsFinalized && (
                  <span className="cr-ct-badge is-live">Ratings Finalized</span>
                )}
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <select
            id="standings-contest-select"
            name="standingsContestSelect"
            aria-label="Select contest"
            value={effectiveContestId}
            onChange={(e) => {
              setSelectedContestId(e.target.value);
              setPage(1);
              setRatingResultBanner(null);
            }}
            style={{ height: '36px', fontWeight: 600, maxWidth: '100%', minWidth: '210px' }}
          >
            {contests.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title} ({c.status})
              </option>
            ))}
          </select>

          {isAdmin && currentContest && currentContest.isRated && !currentContest.ratingsFinalized && (
            <button
              type="button"
              onClick={() => setConfirmFinalizeOpen(true)}
              disabled={finalizing}
              className="btn-primary"
              title="End contest (if live) and apply Elo-MMR rating updates to participants"
            >
              <Award size={14} strokeWidth={1.5} aria-hidden="true" />
              {finalizing ? 'Updating Ratings...' : 'Finalize Ratings'}
            </button>
          )}

          <button
            type="button"
            disabled={refreshing}
            onClick={() => void handleManualRefresh()}
            className="btn-secondary"
            title="Refresh standings"
          >
            <RefreshCw
              size={14}
              strokeWidth={1.5}
              className={refreshing ? 'cr-spin' : undefined}
              aria-hidden="true"
            />
            Refresh
          </button>
        </div>
      </div>

      {finalizeError && (
        <div style={{ marginBottom: '14px' }}>
          <InlineNotice variant="error" onDismiss={() => setFinalizeError(null)}>
            {finalizeError}
          </InlineNotice>
        </div>
      )}

      {ratingResultBanner && (
        <div
          role="status"
          style={{
            background: 'var(--verdict-ac-bg)',
            border: '1px solid var(--verdict-ac-border)',
            borderRadius: '10px',
            padding: '12px 16px',
            marginBottom: '16px',
          }}
        >
          <div
            className="cr-ct-text-live cr-tabular"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              fontWeight: 700,
              fontSize: '13.5px',
              marginBottom: '8px',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle2 size={15} strokeWidth={1.5} aria-hidden="true" />
              Elo-MMR Ratings Finalized ({ratingResultBanner.length} contestants updated)
            </span>
            <button
              type="button"
              aria-label="Dismiss rating summary"
              onClick={() => setRatingResultBanner(null)}
              className="cr-notice-dismiss"
            >
              <X size={14} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', fontSize: '12px' }}>
            {ratingResultBanner.map((ch) => (
              <span
                key={ch.userId}
                className="cr-mono cr-tabular"
                style={{
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-subtle)',
                  padding: '3px 9px',
                  borderRadius: '6px',
                  color: 'var(--text-primary)',
                }}
              >
                @{ch.username}: {ch.oldRating ?? 'Unrated'} to <strong>{ch.newRating}</strong> (
                {ch.delta >= 0 ? `+${ch.delta}` : ch.delta})
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Segmented View Switcher */}
      <div className="cr-cs-tabs">
        <div className="cr-ca-seg-group" role="tablist" aria-label="Standings sections">
          <button
            type="button"
            role="tab"
            aria-selected={innerTab === 'standings'}
            onClick={() => setInnerTab('standings')}
            className="cr-ca-seg-btn"
          >
            <Trophy size={14} strokeWidth={1.5} aria-hidden="true" />
            Leaderboard
            <span className="cr-mono cr-tabular" style={{ opacity: 0.85 }}>
              ({standings.length})
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={innerTab === 'submissions'}
            onClick={() => setInnerTab('submissions')}
            className="cr-ca-seg-btn"
          >
            <Activity size={14} strokeWidth={1.5} aria-hidden="true" />
            Submissions Tracker
            <span className="cr-mono cr-tabular" style={{ opacity: 0.85 }}>
              ({submissions.length})
            </span>
          </button>
        </div>
      </div>

      {innerTab === 'standings' ? (
        <>
          {/* Compact Top-3 Podium Strip */}
          {top3.length >= 3 && (
            <div className="cr-cs-podium" aria-label="Top 3 standings">
              {top3.map((entry, idx) => {
                const isFirst = idx === 0;
                return (
                  <div
                    key={entry.userId}
                    className={`cr-cs-podium-slot${isFirst ? ' is-first' : ''}`}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                      <span
                        className={`cr-ct-badge cr-mono cr-tabular ${isFirst ? 'is-amber' : 'is-neutral'}`}
                      >
                        #{entry.rank}
                      </span>
                      <img
                        src={entry.avatar}
                        alt=""
                        width={28}
                        height={28}
                        loading="lazy"
                        style={{ width: '28px', height: '28px', borderRadius: '999px', objectFit: 'cover', flexShrink: 0 }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: '13.5px',
                            fontWeight: 700,
                            color: 'var(--text-primary)',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {entry.username}
                        </div>
                        <div className="cr-mono cr-tabular" style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                          {entry.country} · {formatRating(entry.userRating)}
                        </div>
                      </div>
                    </div>

                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div
                        className={`cr-mono cr-tabular ${isFirst ? 'cr-ct-text-amber' : ''}`}
                        style={{
                          fontSize: '13.5px',
                          fontWeight: 700,
                          color: isFirst ? undefined : 'var(--text-primary)',
                        }}
                      >
                        {entry.totalScore} pts
                      </div>
                      <div className="cr-mono cr-tabular" style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                        {formatPenalty(entry.totalPenaltyTime)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Current-User Row Anchoring Bar */}
          {myStanding && (
            <div className="cr-cs-my-bar">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <span className="cr-ct-badge is-amber cr-mono cr-tabular">
                  Your Rank #{myStanding.rank}
                </span>
                <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                  @{myStanding.username}
                </span>
                <span className="cr-mono cr-tabular cr-ct-text-amber" style={{ fontSize: '13px', fontWeight: 700 }}>
                  {myStanding.totalScore} pts
                </span>
                <span className="cr-mono cr-tabular" style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  {formatPenalty(myStanding.totalPenaltyTime)} penalty
                </span>
                {currentContest && (
                  <span className="cr-mono cr-tabular" style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                    {mySolvedCount}/{currentContest.problems.length} solved
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={handleLocateMyRow}
                className="btn-secondary"
                style={{ padding: '4px 10px', fontSize: '12px' }}
              >
                <Crosshair size={13} strokeWidth={1.5} aria-hidden="true" />
                Locate My Row
              </button>
            </div>
          )}

          {/* Search, Filters & Cell State Legend */}
          <div className="cr-cs-toolbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', flex: '1 1 280px' }}>
              <div style={{ position: 'relative', flex: '1 1 200px', maxWidth: '280px', minWidth: 0 }}>
                <Search
                  size={14}
                  strokeWidth={1.5}
                  style={{
                    position: 'absolute',
                    left: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-secondary)',
                    pointerEvents: 'none',
                  }}
                  aria-hidden="true"
                />
                <input
                  id="standings-search"
                  name="standingsSearch"
                  aria-label="Search contestant"
                  type="text"
                  placeholder="Search handle..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setPage(1);
                  }}
                  style={{ width: '100%', paddingLeft: '32px', height: '34px' }}
                />
              </div>

              <div className="cr-ct-filter-group" role="group" aria-label="Filter standings">
                {(
                  [
                    { id: 'ALL', label: 'All' },
                    { id: 'TOP_100', label: 'Top 100' },
                    { id: 'SUSPICIOUS', label: 'Suspicious' },
                    { id: 'DISQUALIFIED', label: 'Disqualified' },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    aria-pressed={filterMode === mode.id}
                    onClick={() => {
                      setFilterMode(mode.id);
                      setPage(1);
                    }}
                    className="cr-ct-filter-btn"
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="cr-cs-legend" aria-label="Cell state legend">
              <span className="cr-cs-legend-item">
                <Zap size={12} strokeWidth={1.5} className="cr-ct-text-amber" aria-hidden="true" />
                First Blood
              </span>
              <span className="cr-cs-legend-item">
                <span
                  aria-hidden="true"
                  className="cr-cs-legend-swatch"
                  style={{ background: 'var(--verdict-ac-bg)', borderColor: 'var(--verdict-ac-border)' }}
                />
                Accepted
              </span>
              <span className="cr-cs-legend-item">
                <span
                  aria-hidden="true"
                  className="cr-cs-legend-swatch"
                  style={{ background: 'var(--accent-amber-bg)', borderColor: 'var(--accent-amber-border)' }}
                />
                Partial
              </span>
              <span className="cr-cs-legend-item">
                <span
                  aria-hidden="true"
                  className="cr-cs-legend-swatch"
                  style={{ background: 'var(--verdict-wa-bg)', borderColor: 'var(--verdict-wa-border)' }}
                />
                Wrong
              </span>
            </div>
          </div>

          {/* High-Density Precision Standings Table */}
          <div className="cr-cs-table-wrap">
            <table className="cr-cs-table">
              <thead>
                <tr>
                  <th scope="col" className="cr-cs-col-rank">Rank</th>
                  <th scope="col" className="cr-cs-col-user">Contestant</th>
                  <th scope="col" style={{ width: '88px', textAlign: 'right' }}>Score</th>
                  <th scope="col" style={{ width: '92px', textAlign: 'right' }}>Penalty</th>
                  {currentContest?.problems.map((cp, i) => {
                    const acCount = acCountByProblem.get(cp.problemId) ?? 0;
                    return (
                      <th
                        scope="col"
                        key={cp.problemId}
                        title={cp.title}
                        style={{ textAlign: 'center', minWidth: '96px' }}
                      >
                        <div className="cr-mono cr-tabular">
                          Q{i + 1}{' '}
                          <span style={{ fontWeight: 500, color: 'var(--text-secondary)' }}>
                            ({cp.points}p)
                          </span>
                        </div>
                        <div
                          className="cr-mono cr-tabular"
                          style={{ fontSize: '11px', fontWeight: 500, color: 'var(--text-secondary)', textTransform: 'none' }}
                        >
                          {acCount} AC
                        </div>
                      </th>
                    );
                  })}
                  <th scope="col" style={{ width: '124px' }}>Sentinel</th>
                  {isAdmin && <th scope="col" style={{ width: '96px', textAlign: 'right' }}>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {initialLoading && Boolean(effectiveContestId) && standings.length === 0 ? (
                  <tr>
                    <td colSpan={5 + (currentContest?.problems.length || 0) + (isAdmin ? 1 : 0)} style={{ padding: '16px' }}>
                      <SkeletonTableRows rows={5} cols={5 + (currentContest?.problems.length || 0) + (isAdmin ? 1 : 0)} />
                    </td>
                  </tr>
                ) : paginatedStandings.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5 + (currentContest?.problems.length || 0) + (isAdmin ? 1 : 0)}
                      style={{ padding: 0 }}
                    >
                      <EmptyState
                        flush
                        icon={<Trophy size={18} strokeWidth={1.5} />}
                        title={
                          standings.length === 0
                            ? 'No participants registered yet'
                            : 'No matching contestants'
                        }
                        description={
                          standings.length === 0
                            ? 'Registered contestants and live standings will populate once participants join or submit.'
                            : 'Clear your handle search or switch back to All contestants.'
                        }
                        action={
                          standings.length > 0 && (searchTerm || filterMode !== 'ALL') ? (
                            <button
                              type="button"
                              onClick={() => {
                                setSearchTerm('');
                                setFilterMode('ALL');
                                setPage(1);
                              }}
                              className="btn-secondary"
                            >
                              Reset Filters
                            </button>
                          ) : undefined
                        }
                      />
                    </td>
                  </tr>
                ) : (
                  paginatedStandings.map((s) => {
                    const isSelf = s.userId === currentUser.id;
                    return (
                      <tr
                        key={s.userId}
                        ref={isSelf ? myRowRef : undefined}
                        className={[isSelf ? 'is-self' : '', s.isDisqualified ? 'is-dq' : '']
                          .filter(Boolean)
                          .join(' ')}
                      >
                        <td
                          className={`cr-cs-col-rank cr-mono cr-tabular ${isSelf ? 'cr-ct-text-amber' : ''}`}
                          style={{ fontWeight: 700 }}
                        >
                          #{s.rank}
                        </td>

                        <td className="cr-cs-col-user">
                          <div style={{ display: 'flex', alignItems: 'center', gap: '9px', minWidth: 0 }}>
                            <img
                              src={s.avatar}
                              alt=""
                              width={26}
                              height={26}
                              loading="lazy"
                              className="cr-cs-avatar"
                              style={{ width: '26px', height: '26px', borderRadius: '999px', objectFit: 'cover', flexShrink: 0 }}
                            />
                            <div style={{ minWidth: 0 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
                                <span
                                  style={{
                                    fontWeight: 600,
                                    fontSize: '13px',
                                    color: 'var(--text-primary)',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {s.username}
                                </span>
                                {isSelf && (
                                  <span className="cr-ct-badge is-amber" style={{ padding: '0 5px' }}>
                                    You
                                  </span>
                                )}
                                {s.ratingDelta !== null && s.ratingDelta !== undefined && (
                                  <span
                                    className={`cr-mono cr-tabular cr-cs-rating-txt ${
                                      s.ratingDelta >= 0 ? 'cr-ct-text-live' : 'cr-ct-text-danger'
                                    }`}
                                    style={{ fontSize: '11px' }}
                                  >
                                    {s.ratingDelta >= 0 ? `+${s.ratingDelta}` : s.ratingDelta}
                                  </span>
                                )}
                              </div>
                              <div className="cr-mono cr-tabular" style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                                {s.country} · {formatRating(s.userRating)}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td
                          className={`cr-mono cr-tabular ${s.totalScore > 0 ? 'cr-ct-text-amber' : ''}`}
                          style={{ textAlign: 'right', fontWeight: 700 }}
                        >
                          {s.totalScore}
                        </td>

                        <td
                          className="cr-mono cr-tabular"
                          style={{ textAlign: 'right', color: 'var(--text-secondary)' }}
                        >
                          {formatPenalty(s.totalPenaltyTime)}
                        </td>

                        {currentContest?.problems.map((cp) => {
                          const ps = s.problemScores[cp.problemId];
                          const isFirstBlood =
                            Boolean(ps?.isSolved) &&
                            !s.isDisqualified &&
                            firstBloodByProblem.get(cp.problemId) === s.userId;

                          return (
                            <td key={cp.problemId} className="cr-cs-cell">
                              {ps?.isSolved ? (
                                <div className={`cr-cs-cell-pill ${isFirstBlood ? 'is-first-blood' : 'is-ac'}`}>
                                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontWeight: 700 }}>
                                    {isFirstBlood && (
                                      <>
                                        <Zap size={11} strokeWidth={1.5} aria-hidden="true" />
                                        <span className="cr-sr-only">First blood: </span>
                                      </>
                                    )}
                                    +{ps.earnedPoints ?? ps.points}
                                  </span>
                                  <span className="cr-cs-cell-sub">
                                    {ps.solvedTimeMinutes}m{ps.attempts > 1 ? ` · -${ps.attempts - 1}` : ''}
                                  </span>
                                </div>
                              ) : ps?.isPartial ? (
                                <div className="cr-cs-cell-pill is-partial">
                                  <span style={{ fontWeight: 700 }}>
                                    {ps.earnedPoints}/{ps.maxPoints}
                                  </span>
                                  <span className="cr-cs-cell-sub">
                                    {ps.bestPassedCases}/{ps.totalCases} cases
                                  </span>
                                </div>
                              ) : ps?.attempts ? (
                                <div className="cr-cs-cell-pill is-wa">
                                  <span style={{ fontWeight: 700 }}>-{ps.attempts}</span>
                                </div>
                              ) : (
                                <span style={{ color: 'var(--text-secondary)', opacity: 0.55 }}>—</span>
                              )}
                            </td>
                          );
                        })}

                        <td>
                          {s.isDisqualified ? (
                            <span className="cr-ct-badge is-danger">DQ</span>
                          ) : s.cheatRiskScore > 40 ? (
                            <span className="cr-ct-badge is-amber cr-mono cr-tabular">
                              {s.cheatRiskScore}% Risk
                            </span>
                          ) : (
                            <span className="cr-ct-badge is-live cr-mono cr-tabular">
                              Safe ({s.cheatRiskScore}%)
                            </span>
                          )}
                        </td>

                        {isAdmin && (
                          <td style={{ textAlign: 'right' }}>
                            {s.isDisqualified ? (
                              <button
                                type="button"
                                disabled={modBusy}
                                onClick={() => void handlePardon(s.userId)}
                                className="btn-secondary"
                                aria-label={`Pardon ${s.username}`}
                                style={{ fontSize: '11.5px', padding: '4px 9px' }}
                              >
                                Pardon
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={modBusy}
                                onClick={() => setConfirmDqTarget({ userId: s.userId, username: s.username })}
                                className="btn-danger"
                                aria-label={`Disqualify ${s.username}`}
                                style={{ fontSize: '11.5px', padding: '4px 9px' }}
                              >
                                DQ
                              </button>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {filteredStandings.length > pageSize && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px', flexWrap: 'wrap', gap: '10px' }}>
              <div className="cr-mono cr-tabular" style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                Showing {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, filteredStandings.length)} of{' '}
                {filteredStandings.length}
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={safePage === 1}
                  className="btn-secondary"
                  style={{ fontSize: '12px' }}
                >
                  <ChevronLeft size={14} strokeWidth={1.5} aria-hidden="true" />
                  Prev
                </button>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage === totalPages}
                  className="btn-secondary"
                  style={{ fontSize: '12px' }}
                >
                  Next
                  <ChevronRight size={14} strokeWidth={1.5} aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        /* Submissions & Code Tracker Table */
        initialLoading && Boolean(effectiveContestId) && submissions.length === 0 ? (
          <SkeletonTableRows rows={5} cols={8} />
        ) : submissions.length === 0 ? (
          <EmptyState
            icon={<Activity size={18} strokeWidth={1.5} />}
            title="No submissions yet"
            description="Contest submissions and code inspections will appear here once participants submit solutions."
          />
        ) : (
          <div className="cr-table-wrap">
            <table className="cr-table">
              <thead>
                <tr>
                  <th scope="col">Timestamp</th>
                  <th scope="col">Contestant</th>
                  <th scope="col">Problem</th>
                  <th scope="col">Language</th>
                  <th scope="col">Verdict</th>
                  <th scope="col">Passed / Failed Cases</th>
                  <th scope="col">Points</th>
                  <th scope="col" style={{ textAlign: 'right' }}>Code</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((s) => (
                  <tr key={s.id} style={{ fontSize: '12.5px' }}>
                    <td className="cr-mono cr-tabular" style={{ fontSize: '12px', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                      <div>{new Date(s.submittedAt).toLocaleString()}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                        +{s.elapsedMinutes}m into round
                      </div>
                    </td>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>@{s.username}</td>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{s.problemTitle}</td>
                    <td className="cr-mono" style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                      {s.language.toUpperCase()}
                    </td>
                    <td>
                      <VerdictBadge verdict={s.verdict} size="sm" />
                    </td>
                    <td className="cr-mono cr-tabular">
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
                    <td style={{ textAlign: 'right' }}>
                      {s.code !== undefined ? (
                        <button
                          type="button"
                          onClick={() => setInspectedSub(s)}
                          className="btn-secondary"
                          style={{ padding: '4px 10px', fontSize: '11.5px' }}
                        >
                          <Eye size={12} strokeWidth={1.5} aria-hidden="true" />
                          View
                        </button>
                      ) : (
                        <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>Locked</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {inspectedSub && (
        <div
          className="cr-modal-overlay"
          onMouseDown={(e) => {
            inspectorBackdropDown.current = e.target === e.currentTarget;
          }}
          onClick={(e) => {
            if (inspectorBackdropDown.current && e.target === e.currentTarget) {
              setInspectedSub(null);
            }
            inspectorBackdropDown.current = false;
          }}
        >
          <div
            ref={inspectorDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cs-inspector-title"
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
                    id="cs-inspector-title"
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
                {inspectedSub.code || '(empty)'}
              </pre>
            </div>
          </div>
        </div>
      )}

      {confirmFinalizeOpen && currentContest && (
        <div
          className="cr-modal-overlay"
          onMouseDown={(e) => {
            finalizeBackdropDown.current = e.target === e.currentTarget;
          }}
          onClick={(e) => {
            if (finalizeBackdropDown.current && e.target === e.currentTarget && !finalizing) {
              setConfirmFinalizeOpen(false);
            }
            finalizeBackdropDown.current = false;
          }}
        >
          <div
            ref={confirmFinalizeDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cs-finalize-title"
            aria-describedby="cs-finalize-desc"
            tabIndex={-1}
            className="cr-modal-dialog"
            style={{ maxWidth: '440px', padding: '20px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '12px' }}>
              <h2 id="cs-finalize-title" style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Finalize Elo-MMR Ratings
              </h2>
              <button
                type="button"
                disabled={finalizing}
                aria-label="Close finalize ratings dialog"
                onClick={() => setConfirmFinalizeOpen(false)}
                className="cr-modal-close"
              >
                <X size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
            <p id="cs-finalize-desc" style={{ margin: '0 0 18px', fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
              End <strong>{currentContest.title}</strong> (if currently live) and apply permanent Elo-MMR rating deltas across eligible participants?
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button
                type="button"
                disabled={finalizing}
                onClick={() => setConfirmFinalizeOpen(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={finalizing}
                onClick={() => void handleFinalizeRatings()}
                className="btn-primary"
              >
                {finalizing ? 'Updating Ratings...' : 'Confirm & Finalize'}
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmDqTarget && (
        <div
          className="cr-modal-overlay"
          onMouseDown={(e) => {
            dqBackdropDown.current = e.target === e.currentTarget;
          }}
          onClick={(e) => {
            if (dqBackdropDown.current && e.target === e.currentTarget && !modBusy) {
              setConfirmDqTarget(null);
            }
            dqBackdropDown.current = false;
          }}
        >
          <div
            ref={confirmDqDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cs-dq-title"
            aria-describedby="cs-dq-desc"
            tabIndex={-1}
            className="cr-modal-dialog"
            style={{ maxWidth: '420px', padding: '20px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '12px' }}>
              <h2 id="cs-dq-title" style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Disqualify @{confirmDqTarget.username}?
              </h2>
              <button
                type="button"
                disabled={modBusy}
                aria-label="Close disqualify dialog"
                onClick={() => setConfirmDqTarget(null)}
                className="cr-modal-close"
              >
                <X size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
            <p id="cs-dq-desc" style={{ margin: '0 0 18px', fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
              This voids <strong>@{confirmDqTarget.username}</strong>&apos;s standings score for this contest under Sentinel review. You can still pardon them later if needed.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button
                type="button"
                disabled={modBusy}
                onClick={() => setConfirmDqTarget(null)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={modBusy}
                onClick={() => void handleConfirmDq()}
                className="btn-danger"
              >
                {modBusy ? 'Disqualifying...' : 'Confirm DQ'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
