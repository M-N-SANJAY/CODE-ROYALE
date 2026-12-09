import React, { useEffect, useMemo, useState } from 'react';
import {
  Trophy,
  Search,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import { useCodeRoyale } from '../context/CodeRoyaleContext';

interface ContestLeaderboardProps {
  contestId?: string;
  onBack?: () => void;
}

export const ContestLeaderboard: React.FC<ContestLeaderboardProps> = ({
  contestId = 'contest-108',
  onBack,
}) => {
  const {
    contests,
    getContestStandings,
    fetchStandings,
    currentUser,
    disqualifyParticipant,
    pardonParticipant,
  } = useCodeRoyale();

  const [selectedContestId, setSelectedContestId] = useState<string>(contestId);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterMode, setFilterMode] = useState<'ALL' | 'TOP_100' | 'SUSPICIOUS' | 'DISQUALIFIED'>('ALL');
  const [page, setPage] = useState<number>(1);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const pageSize = 25;

  const currentContest = contests.find((c) => c.id === selectedContestId) || contests[0];
  const standings = getContestStandings(selectedContestId);

  useEffect(() => {
    if (!selectedContestId) return;
    fetchStandings(selectedContestId).catch(() => {});
    const timer = setInterval(() => {
      fetchStandings(selectedContestId).catch(() => {});
    }, 10000);
    return () => clearInterval(timer);
  }, [selectedContestId, fetchStandings]);

  const handleManualRefresh = async () => {
    setRefreshing(true);
    await fetchStandings(selectedContestId).catch(() => {});
    setRefreshing(false);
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
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
  };

  return (
    <div style={{ maxWidth: '1320px', margin: '0 auto', padding: '28px 24px' }}>
      {/* Header Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '28px',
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
              Live Contest Standings
            </h1>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
              Real-time ICPC-style leaderboard computed from verified contest submissions &amp; Sentinel risk telemetry.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <select
            value={selectedContestId}
            onChange={(e) => {
              setSelectedContestId(e.target.value);
              setPage(1);
            }}
            style={{ height: '38px', fontWeight: 700, minWidth: '250px' }}
          >
            {contests.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title} ({c.status})
              </option>
            ))}
          </select>

          <button onClick={handleManualRefresh} className="btn-secondary" title="Refresh standings">
            <RefreshCw size={14} className={refreshing ? 'animate-pulse-slow' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* Top 3 Podium */}
      {top1 && top2 && top3 && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.1fr 1fr', gap: '18px', marginBottom: '28px', alignItems: 'end', paddingTop: '24px' }}>
          {/* Rank 2 */}
          <div className="royale-card" style={{ padding: '22px', textAlign: 'center' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, #e2e8f0, #94a3b8)', color: '#0f172a', fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '-40px auto 10px' }}>
              2
            </div>
            <img src={top2.avatar} alt={top2.username} style={{ width: '44px', height: '44px', borderRadius: '50%', margin: '0 auto 8px', objectFit: 'cover' }} />
            <div style={{ fontWeight: 800, fontSize: '15px', color: 'var(--text-primary)' }}>{top2.username}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{top2.country} • <strong>{top2.totalScore} pts</strong></div>
            <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', marginTop: '4px' }}>Penalty: {formatPenalty(top2.totalPenaltyTime)}</div>
          </div>

          {/* Rank 1 */}
          <div className="royale-card" style={{ padding: '24px', textAlign: 'center', borderColor: 'var(--accent-amber-border)' }}>
            <div style={{ width: '46px', height: '46px', borderRadius: '50%', background: 'linear-gradient(135deg, #fbbf24, #d97706)', color: '#0f172a', fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '-44px auto 10px', fontSize: '18px' }}>
              1
            </div>
            <img src={top1.avatar} alt={top1.username} style={{ width: '52px', height: '52px', borderRadius: '50%', margin: '0 auto 8px', objectFit: 'cover', border: '2px solid var(--accent-amber)' }} />
            <div style={{ fontWeight: 900, fontSize: '17px', color: 'var(--text-primary)' }}>{top1.username}</div>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{top1.country} • <strong style={{ color: 'var(--accent-amber)' }}>{top1.totalScore} pts</strong></div>
            <div style={{ fontSize: '12px', color: 'var(--accent-amber)', marginTop: '4px', fontWeight: 700 }}>Penalty: {formatPenalty(top1.totalPenaltyTime)}</div>
          </div>

          {/* Rank 3 */}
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
              <th style={{ padding: '12px 16px', width: '90px' }}>Score</th>
              <th style={{ padding: '12px 16px', width: '100px' }}>Penalty</th>
              {currentContest?.problems.map((cp, i) => (
                <th key={cp.problemId} style={{ padding: '12px 12px', textAlign: 'center', width: '80px' }}>
                  Q{i + 1}
                </th>
              ))}
              <th style={{ padding: '12px 16px', width: '140px' }}>Sentinel Risk</th>
              {(currentUser.role === 'admin' || currentUser.role === 'owner') && (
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
              paginatedStandings.map((s) => (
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
                        <div style={{ fontWeight: 700, fontSize: '13.5px', color: 'var(--text-primary)' }}>
                          {s.username} {s.userId === currentUser.id && '(You)'}
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{s.country}</div>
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
                      <td key={cp.problemId} style={{ padding: '12px', textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
                        {ps?.isSolved ? (
                          <span style={{ color: 'var(--verdict-ac)', fontWeight: 700 }}>
                            +{ps.points} ({ps.solvedTimeMinutes}m)
                          </span>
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

                  {(currentUser.role === 'admin' || currentUser.role === 'owner') && (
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
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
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
    </div>
  );
};
