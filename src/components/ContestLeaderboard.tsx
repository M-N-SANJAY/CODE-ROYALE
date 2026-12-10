import React, { useEffect, useMemo, useState } from 'react';
import {
  Trophy,
  Search,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Award,
  Activity,
  Eye,
  X,
  CheckCircle2,
} from 'lucide-react';
import { useCodeRoyale } from '../context/CodeRoyaleContext';
import { api } from '../services/api';
import { ContestSubmissionItem, RatingChangeItem } from '../types';
import { VerdictBadge } from './VerdictBadge';
import { formatRating, getRatingTier } from '../utils/ratingTiers';

interface ContestLeaderboardProps {
  contestId?: string;
  onBack?: () => void;
}

export const ContestLeaderboard: React.FC<ContestLeaderboardProps> = ({
  contestId,
  onBack,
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

  const [selectedContestId, setSelectedContestId] = useState<string>(contestId || contests[0]?.id || '');
  const [innerTab, setInnerTab] = useState<'standings' | 'submissions'>('standings');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterMode, setFilterMode] = useState<'ALL' | 'TOP_100' | 'SUSPICIOUS' | 'DISQUALIFIED'>('ALL');
  const [page, setPage] = useState<number>(1);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [finalizing, setFinalizing] = useState<boolean>(false);
  const [ratingResultBanner, setRatingResultBanner] = useState<RatingChangeItem[] | null>(null);
  const [submissions, setSubmissions] = useState<ContestSubmissionItem[]>([]);
  const [inspectedSub, setInspectedSub] = useState<ContestSubmissionItem | null>(null);
  const pageSize = 25;

  useEffect(() => {
    if (contestId) {
      setSelectedContestId(contestId);
    } else if (!selectedContestId && contests.length > 0) {
      setSelectedContestId(contests[0].id);
    }
  }, [contestId, contests, selectedContestId]);

  const currentContest = contests.find((c) => c.id === selectedContestId) || contests[0];
  const standings = selectedContestId ? getContestStandings(selectedContestId) : [];

  const loadData = async () => {
    if (!selectedContestId) return;
    await fetchStandings(selectedContestId).catch(() => {});
    const subsRes = await api.getContestSubmissions(selectedContestId).catch(() => ({ submissions: [] }));
    setSubmissions(subsRes.submissions);
  };

  useEffect(() => {
    if (!selectedContestId) return;
    loadData();
    const timer = setInterval(() => {
      fetchStandings(selectedContestId).catch(() => {});
    }, 10000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedContestId]);

  const handleManualRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleFinalizeRatings = async () => {
    if (!currentContest) return;
    setFinalizing(true);
    try {
      const res = await finalizeContestRatings(currentContest.id);
      setRatingResultBanner(res.changes);
    } catch (err) {
      alert((err as Error).message);
    } finally {
      setFinalizing(false);
    }
  };

  const filteredStandings = useMemo(() => {
    return standings.filter((s) => {
      const matchesSearch = s.username.toLowerCase().includes(searchTerm.toLowerCase());
      if (!matchesSearch) return false;
      if (filterMode === 'TOP_100') return s.rank <= 100;
      if (filterMode === 'SUSPICIOUS') return s.cheatRiskScore >= 50 && !s.isDisqualified;
      if (filterMode === 'DISQUALIFIED') return s.isDisqualified;
      return true;
    });
  }, [standings, searchTerm, filterMode]);

  const totalPages = Math.ceil(filteredStandings.length / pageSize) || 1;
  const paginatedStandings = filteredStandings.slice((page - 1) * pageSize, page * pageSize);

  const top1 = standings[0];
  const top2 = standings[1];
  const top3 = standings[2];

  const formatPenalty = (minutes: number) => {
    if (minutes >= 999999) return 'DQ';
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
  };

  const isAdmin = currentUser.role === 'admin' || currentUser.role === 'owner';

  if (contests.length === 0) {
    return (
      <div style={{ maxWidth: '720px', margin: '60px auto', padding: '44px 24px', textAlign: 'center' }}>
        <div className="royale-card" style={{ padding: '44px 24px' }}>
          <Trophy size={42} color="var(--accent-amber)" style={{ margin: '0 auto 12px' }} />
          <h2 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-primary)' }}>
            No Contests Available Yet
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '6px' }}>
            Standings and per-contest submission trackers appear here once a contest is created. Check <strong>Rankings</strong> in the top bar for the global player leaderboard.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1320px', margin: '0 auto', padding: '28px 24px' }}>
      {/* Header Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '20px',
          flexWrap: 'wrap',
          gap: '14px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          {onBack && (
            <button onClick={onBack} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '13px' }}>
              <ChevronLeft size={15} /> Back
            </button>
          )}

          <div>
            <h1 style={{ fontSize: '26px', fontWeight: 900, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Trophy size={26} color="var(--accent-amber)" />
              Contest Standings &amp; Tracker
            </h1>
            {currentContest && (
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '4px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                <span>{currentContest.isRated ? 'Rated (Elo-MMR)' : 'Unrated'}</span>
                <span>•</span>
                <span>{currentContest.allowPartialScoring ? 'Partial Marking Enabled' : 'All-or-Nothing Scoring'}</span>
                <span>•</span>
                <span>{currentContest.penaltyMinutes === 0 ? 'No Wrong-Submission Penalty' : `Penalty: ${currentContest.penaltyMinutes}m`}</span>
                {currentContest.ratingsFinalized && (
                  <>
                    <span>•</span>
                    <span style={{ color: 'var(--verdict-ac)', fontWeight: 700 }}>Ratings Finalized</span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <select
            value={selectedContestId}
            onChange={(e) => {
              setSelectedContestId(e.target.value);
              setPage(1);
              setRatingResultBanner(null);
            }}
            style={{ height: '38px', fontWeight: 700, minWidth: '250px' }}
          >
            {contests.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title} ({c.status})
              </option>
            ))}
          </select>

          {isAdmin && currentContest && currentContest.isRated && !currentContest.ratingsFinalized && (
            <button
              onClick={handleFinalizeRatings}
              disabled={finalizing}
              className="btn-primary"
              title="End contest (if live) and apply Elo-MMR rating updates to participants"
            >
              <Award size={14} />
              {finalizing ? 'Updating Ratings...' : 'Finalize & Update Ratings'}
            </button>
          )}

          <button onClick={handleManualRefresh} className="btn-secondary" title="Refresh standings">
            <RefreshCw size={14} className={refreshing ? 'animate-pulse-slow' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {ratingResultBanner && (
        <div
          style={{
            background: 'var(--verdict-ac-bg)',
            border: '1px solid var(--verdict-ac-border)',
            borderRadius: '10px',
            padding: '12px 16px',
            marginBottom: '20px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800, color: 'var(--verdict-ac)', fontSize: '13.5px', marginBottom: '6px' }}>
            <CheckCircle2 size={16} />
            Elo-MMR Ratings Finalized ({ratingResultBanner.length} contestants updated)
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', fontSize: '12px' }}>
            {ratingResultBanner.map((ch) => (
              <span
                key={ch.userId}
                style={{
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-subtle)',
                  padding: '3px 9px',
                  borderRadius: '6px',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                @{ch.username}: {ch.oldRating ?? 'Unrated'} → <strong>{ch.newRating}</strong> ({ch.delta >= 0 ? `+${ch.delta}` : ch.delta})
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Inner View Tabs */}
      <div style={{ display: 'flex', gap: '6px', borderBottom: '1px solid var(--border-subtle)', marginBottom: '20px' }}>
        <button
          onClick={() => setInnerTab('standings')}
          style={{
            background: innerTab === 'standings' ? 'var(--bg-secondary)' : 'transparent',
            color: innerTab === 'standings' ? 'var(--accent-amber)' : 'var(--text-secondary)',
            border: 'none',
            borderBottom: innerTab === 'standings' ? '2px solid var(--accent-amber)' : '2px solid transparent',
            padding: '9px 16px',
            cursor: 'pointer',
            fontWeight: 700,
            fontSize: '13.5px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
          }}
        >
          <Trophy size={15} /> Leaderboard ({standings.length})
        </button>

        <button
          onClick={() => setInnerTab('submissions')}
          style={{
            background: innerTab === 'submissions' ? 'var(--bg-secondary)' : 'transparent',
            color: innerTab === 'submissions' ? 'var(--accent-amber)' : 'var(--text-secondary)',
            border: 'none',
            borderBottom: innerTab === 'submissions' ? '2px solid var(--accent-amber)' : '2px solid transparent',
            padding: '9px 16px',
            cursor: 'pointer',
            fontWeight: 700,
            fontSize: '13.5px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
          }}
        >
          <Activity size={15} /> Submissions &amp; Code Tracker ({submissions.length})
        </button>
      </div>

      {innerTab === 'standings' ? (
        <>
          {/* Top 3 Podium */}
          {top1 && top2 && top3 && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.1fr 1fr', gap: '18px', marginBottom: '28px', alignItems: 'end', paddingTop: '24px' }}>
              <div className="royale-card" style={{ padding: '22px', textAlign: 'center' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, #e2e8f0, #94a3b8)', color: '#0f172a', fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '-40px auto 10px' }}>
                  2
                </div>
                <img src={top2.avatar} alt={top2.username} style={{ width: '44px', height: '44px', borderRadius: '50%', margin: '0 auto 8px', objectFit: 'cover' }} />
                <div style={{ fontWeight: 800, fontSize: '15px', color: 'var(--text-primary)' }}>{top2.username}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{top2.country} • <strong>{top2.totalScore} pts</strong></div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', marginTop: '4px' }}>Penalty: {formatPenalty(top2.totalPenaltyTime)}</div>
              </div>

              <div className="royale-card" style={{ padding: '24px', textAlign: 'center', borderColor: 'var(--accent-amber-border)' }}>
                <div style={{ width: '46px', height: '46px', borderRadius: '50%', background: 'linear-gradient(135deg, #fbbf24, #d97706)', color: '#0f172a', fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '-44px auto 10px', fontSize: '18px' }}>
                  1
                </div>
                <img src={top1.avatar} alt={top1.username} style={{ width: '52px', height: '52px', borderRadius: '50%', margin: '0 auto 8px', objectFit: 'cover', border: '2px solid var(--accent-amber)' }} />
                <div style={{ fontWeight: 900, fontSize: '17px', color: 'var(--text-primary)' }}>{top1.username}</div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{top1.country} • <strong style={{ color: 'var(--accent-amber)' }}>{top1.totalScore} pts</strong></div>
                <div style={{ fontSize: '12px', color: 'var(--accent-amber)', marginTop: '4px', fontWeight: 700 }}>Penalty: {formatPenalty(top1.totalPenaltyTime)}</div>
              </div>

              <div className="royale-card" style={{ padding: '22px', textAlign: 'center' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, #d97706, #92400e)', color: '#fff', fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '-40px auto 10px' }}>
                  3
                </div>
                <img src={top3.avatar} alt={top3.username} style={{ width: '44px', height: '44px', borderRadius: '50%', margin: '0 auto 8px', objectFit: 'cover' }} />
                <div style={{ fontWeight: 800, fontSize: '15px', color: 'var(--text-primary)' }}>{top3.username}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{top3.country} • <strong>{top3.totalScore} pts</strong></div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', marginTop: '4px' }}>Penalty: {formatPenalty(top3.totalPenaltyTime)}</div>
              </div>
            </div>
          )}

          {/* Search & Filters */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ position: 'relative', width: '300px' }}>
              <Search size={15} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '11px' }} />
              <input
                type="text"
                placeholder="Search contestant..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                style={{ width: '100%', paddingLeft: '36px', height: '38px' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '6px' }}>
              {(['ALL', 'TOP_100', 'SUSPICIOUS', 'DISQUALIFIED'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => {
                    setFilterMode(mode);
                    setPage(1);
                  }}
                  className="btn-secondary"
                  style={{
                    fontSize: '12px',
                    padding: '6px 12px',
                    background: filterMode === mode ? 'var(--accent-amber-bg)' : 'var(--bg-secondary)',
                    borderColor: filterMode === mode ? 'var(--accent-amber-border)' : 'var(--border-subtle)',
                    color: filterMode === mode ? 'var(--accent-amber)' : 'var(--text-secondary)',
                  }}
                >
                  {mode.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Standings Table */}
          <div
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '12px',
              overflowX: 'auto',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr
                  style={{
                    borderBottom: '1px solid var(--border-subtle)',
                    background: 'var(--bg-tertiary)',
                    color: 'var(--text-secondary)',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                  }}
                >
                  <th style={{ padding: '12px 16px', width: '70px' }}>Rank</th>
                  <th style={{ padding: '12px 16px' }}>Contestant</th>
                  <th style={{ padding: '12px 16px', width: '95px' }}>Score</th>
                  <th style={{ padding: '12px 16px', width: '100px' }}>Penalty</th>
                  {currentContest?.problems.map((cp, i) => (
                    <th key={cp.problemId} style={{ padding: '12px 12px', textAlign: 'center', minWidth: '90px' }}>
                      Q{i + 1} ({cp.points}p)
                    </th>
                  ))}
                  <th style={{ padding: '12px 16px', width: '130px' }}>Sentinel Risk</th>
                  {isAdmin && (
                    <th style={{ padding: '12px 16px', width: '110px', textAlign: 'right' }}>Actions</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {paginatedStandings.length === 0 ? (
                  <tr>
                    <td colSpan={7 + (currentContest?.problems.length || 0)} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                      No participants registered in this contest yet.
                    </td>
                  </tr>
                ) : (
                  paginatedStandings.map((s) => {
                    const tier = getRatingTier(s.userRating);
                    return (
                      <tr
                        key={s.userId}
                        style={{
                          borderBottom: '1px solid var(--border-subtle)',
                          background: s.userId === currentUser.id ? 'var(--accent-amber-bg)' : 'transparent',
                          opacity: s.isDisqualified ? 0.55 : 1,
                        }}
                      >
                        <td style={{ padding: '12px 16px', fontWeight: 800, color: 'var(--text-primary)' }}>#{s.rank}</td>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <img src={s.avatar} alt={s.username} style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }} />
                            <div>
                              <div style={{ fontWeight: 700, fontSize: '13.5px', color: tier.color, display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <span>{s.username}</span>
                                {s.userId === currentUser.id && <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>(You)</span>}
                                {s.ratingDelta !== null && s.ratingDelta !== undefined && (
                                  <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: s.ratingDelta >= 0 ? 'var(--verdict-ac)' : 'var(--verdict-wa)' }}>
                                    {s.ratingDelta >= 0 ? `+${s.ratingDelta}` : s.ratingDelta}
                                  </span>
                                )}
                              </div>
                              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                                {s.country} • {formatRating(s.userRating)}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '12px 16px', fontWeight: 800, color: 'var(--accent-amber)' }}>
                          {s.totalScore} pts
                        </td>
                        <td style={{ padding: '12px 16px', fontSize: '12.5px', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                          {formatPenalty(s.totalPenaltyTime)}
                        </td>
                        {currentContest?.problems.map((cp) => {
                          const ps = s.problemScores[cp.problemId];
                          return (
                            <td key={cp.problemId} style={{ padding: '12px', textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: '11.5px' }}>
                              {ps?.isSolved ? (
                                <div>
                                  <div style={{ color: 'var(--verdict-ac)', fontWeight: 700 }}>
                                    +{ps.earnedPoints ?? ps.points} ({ps.solvedTimeMinutes}m)
                                  </div>
                                  {ps.attempts > 1 && (
                                    <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                                      {ps.attempts} tries
                                    </div>
                                  )}
                                </div>
                              ) : ps?.isPartial ? (
                                <div>
                                  <div style={{ color: 'var(--accent-purple)', fontWeight: 700 }}>
                                    +{ps.earnedPoints}/{ps.maxPoints}
                                  </div>
                                  <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                                    {ps.bestPassedCases}/{ps.totalCases} cases
                                  </div>
                                </div>
                              ) : ps?.attempts ? (
                                <span style={{ color: 'var(--verdict-wa)' }}>-{ps.attempts}</span>
                              ) : (
                                <span style={{ color: 'var(--text-dim)' }}>—</span>
                              )}
                            </td>
                          );
                        })}
                        <td style={{ padding: '12px 16px' }}>
                          {s.isDisqualified ? (
                            <span style={{ background: 'var(--verdict-wa-bg)', color: 'var(--verdict-wa)', padding: '2px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 800 }}>
                              DISQUALIFIED
                            </span>
                          ) : s.cheatRiskScore > 40 ? (
                            <span style={{ background: 'var(--verdict-tle-bg)', color: 'var(--verdict-tle)', padding: '2px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 800 }}>
                              {s.cheatRiskScore}% RISK
                            </span>
                          ) : (
                            <span style={{ background: 'var(--verdict-ac-bg)', color: 'var(--verdict-ac)', padding: '2px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 700 }}>
                              SAFE ({s.cheatRiskScore}%)
                            </span>
                          )}
                        </td>

                        {isAdmin && (
                          <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                            {s.isDisqualified ? (
                              <button
                                onClick={() => pardonParticipant(selectedContestId, s.userId)}
                                className="btn-secondary"
                                style={{ fontSize: '11px', padding: '3px 9px' }}
                              >
                                Pardon
                              </button>
                            ) : (
                              <button
                                onClick={() => disqualifyParticipant(selectedContestId, s.userId, 'Flagged by Admin Sentinel')}
                                className="btn-danger"
                                style={{ fontSize: '11px', padding: '3px 9px' }}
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px' }}>
              <div style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
                Showing {(page - 1) * pageSize + 1} - {Math.min(page * pageSize, filteredStandings.length)} of {filteredStandings.length}
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary" style={{ fontSize: '12px' }}>
                  <ChevronLeft size={14} /> Prev
                </button>
                <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-secondary" style={{ fontSize: '12px' }}>
                  Next <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        /* Submissions & Code Tracker Table */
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
                <th style={{ padding: '12px 14px' }}>Timestamp</th>
                <th style={{ padding: '12px 14px' }}>Contestant</th>
                <th style={{ padding: '12px 14px' }}>Problem</th>
                <th style={{ padding: '12px 14px' }}>Language</th>
                <th style={{ padding: '12px 14px' }}>Verdict</th>
                <th style={{ padding: '12px 14px' }}>Passed / Failed Cases</th>
                <th style={{ padding: '12px 14px' }}>Points</th>
                <th style={{ padding: '12px 14px', textAlign: 'right' }}>Code</th>
              </tr>
            </thead>
            <tbody>
              {submissions.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ padding: '36px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No submissions in this contest yet.
                  </td>
                </tr>
              ) : (
                submissions.map((s) => (
                  <tr key={s.id} style={{ borderBottom: '1px solid var(--border-subtle)', fontSize: '12.5px' }}>
                    <td style={{ padding: '11px 14px', fontFamily: 'var(--font-mono)', fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                      <div>{new Date(s.submittedAt).toLocaleString()}</div>
                      <div style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>+{s.elapsedMinutes}m</div>
                    </td>
                    <td style={{ padding: '11px 14px', fontWeight: 700, color: 'var(--text-primary)' }}>@{s.username}</td>
                    <td style={{ padding: '11px 14px', fontWeight: 600 }}>{s.problemTitle}</td>
                    <td style={{ padding: '11px 14px', fontFamily: 'var(--font-mono)', fontSize: '11.5px', color: 'var(--text-muted)' }}>{s.language.toUpperCase()}</td>
                    <td style={{ padding: '11px 14px' }}>
                      <VerdictBadge verdict={s.verdict} size="sm" />
                    </td>
                    <td style={{ padding: '11px 14px', fontFamily: 'var(--font-mono)' }}>
                      <span style={{ color: 'var(--verdict-ac)', fontWeight: 700 }}>{s.passedTestCases} passed</span>
                      {' / '}
                      <span style={{ color: s.failedTestCases > 0 ? 'var(--verdict-wa)' : 'var(--text-muted)', fontWeight: 700 }}>
                        {s.failedTestCases} failed
                      </span>
                    </td>
                    <td style={{ padding: '11px 14px', fontWeight: 700, color: s.earnedPoints > 0 ? 'var(--accent-amber)' : 'var(--text-dim)' }}>
                      {s.earnedPoints} / {s.maxPoints}
                    </td>
                    <td style={{ padding: '11px 14px', textAlign: 'right' }}>
                      {s.code !== undefined ? (
                        <button onClick={() => setInspectedSub(s)} className="btn-secondary" style={{ padding: '4px 9px', fontSize: '11px' }}>
                          <Eye size={12} /> View
                        </button>
                      ) : (
                        <span style={{ fontSize: '11px', color: 'var(--text-dim)' }}>Locked</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {inspectedSub && (
        <div
          className="cr-modal-backdrop"
          onClick={() => setInspectedSub(null)}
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
            className="cr-modal-panel"
            onClick={(e) => e.stopPropagation()}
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
                <span style={{ fontWeight: 700, fontSize: '14px' }}>@{inspectedSub.username} • {inspectedSub.problemTitle}</span>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  {inspectedSub.passedTestCases}/{inspectedSub.totalTestCases} passed • {new Date(inspectedSub.submittedAt).toLocaleString()}
                </span>
              </div>
              <button onClick={() => setInspectedSub(null)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '16px', overflowY: 'auto' }}>
              <pre style={{ background: 'var(--bg-code)', border: '1px solid var(--border-subtle)', borderRadius: '8px', padding: '14px', fontFamily: 'var(--font-mono)', fontSize: '12.5px', whiteSpace: 'pre-wrap' }}>
                {inspectedSub.code || '(empty)'}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
