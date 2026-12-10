import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Search,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Info,
  X,
  Trophy,
  Users,
} from 'lucide-react';
import { useCodeRoyale } from '../context/CodeRoyaleContext';
import { api } from '../services/api';
import { RankedUser, RatingHistoryEntry } from '../types';
import { formatRating, getRatingTier, RATING_TIERS } from '../utils/ratingTiers';

export const GlobalRankings: React.FC = () => {
  const { currentUser } = useCodeRoyale();
  const [rankings, setRankings] = useState<RankedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'ALL' | 'RATED' | 'UNRATED'>('ALL');
  const [showGuide, setShowGuide] = useState(false);

  const [selectedUser, setSelectedUser] = useState<RankedUser | null>(null);
  const [history, setHistory] = useState<RatingHistoryEntry[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const loadRankings = async () => {
    setLoading(true);
    try {
      const res = await api.getGlobalRankings();
      setRankings(res.rankings);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRankings();
  }, []);

  const openUserHistory = async (user: RankedUser) => {
    setSelectedUser(user);
    setLoadingHistory(true);
    try {
      const res = await api.getUserRatingHistory(user.id);
      setHistory(res.history);
    } catch {
      setHistory([]);
    } finally {
      setLoadingHistory(false);
    }
  };

  const filtered = useMemo(() => {
    return rankings.filter((u) => {
      const matchesSearch =
        u.username.toLowerCase().includes(search.toLowerCase()) ||
        u.name.toLowerCase().includes(search.toLowerCase());
      if (!matchesSearch) return false;
      if (filter === 'RATED') return u.rating !== null;
      if (filter === 'UNRATED') return u.rating === null;
      return true;
    });
  }, [rankings, search, filter]);

  const ratedUsers = rankings.filter((u) => u.rating !== null);
  const myRankEntry = rankings.find((u) => u.id === currentUser.id);
  const myTier = getRatingTier(currentUser.rating);

  const renderSvgChart = (entries: RatingHistoryEntry[]) => {
    if (entries.length === 0) return null;
    const width = 540;
    const height = 160;
    const padX = 36;
    const padY = 20;
    const values = entries.map((e) => e.newRating);
    const minV = Math.min(...values) - 80;
    const maxV = Math.max(...values) + 80;
    const span = Math.max(100, maxV - minV);

    const points = entries.map((e, idx) => {
      const x =
        entries.length === 1
          ? width / 2
          : padX + (idx / (entries.length - 1)) * (width - padX * 2);
      const y = height - padY - ((e.newRating - minV) / span) * (height - padY * 2);
      return { x, y, entry: e };
    });

    const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');

    return (
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: '160px', background: 'var(--bg-code)', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
        <line x1={padX} y1={height / 2} x2={width - padX} y2={height / 2} stroke="var(--border-subtle)" strokeDasharray="4 4" />
        {points.length > 1 && (
          <polyline fill="none" stroke="var(--accent-amber)" strokeWidth="2.5" points={polyline} />
        )}
        {points.map((p) => (
          <g key={p.entry.id}>
            <circle cx={p.x} cy={p.y} r="5" fill={getRatingTier(p.entry.newRating).color} stroke="var(--bg-secondary)" strokeWidth="2" />
            <text x={p.x} y={p.y - 10} textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">
              {p.entry.newRating}
            </text>
          </g>
        ))}
      </svg>
    );
  };

  return (
    <div style={{ maxWidth: '1320px', margin: '0 auto', padding: '28px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 900, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Award size={28} color="var(--accent-amber)" />
            Global Player Rankings
          </h1>
          <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', marginTop: '3px' }}>
            Official CODE ROYALE Elo-MMR ratings across all contestants. Players start as <strong>Unrated</strong> until they compete in a rated contest.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => setShowGuide(!showGuide)} className="btn-secondary">
            <Info size={14} color="var(--accent-purple)" />
            {showGuide ? 'Hide Rating Guide' : 'Rating System'}
          </button>
          <button onClick={loadRankings} className="btn-secondary">
            <RefreshCw size={14} className={loading ? 'animate-pulse-slow' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* Collapsible Rating Guide */}
      {showGuide && (
        <div className="royale-card" style={{ padding: '18px 20px', marginBottom: '22px', borderColor: 'var(--accent-purple-border)' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '8px' }}>
            CODE ROYALE Elo-MMR Rating Engine
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.55, marginBottom: '12px' }}>
            Every player starts <strong>Unrated</strong> with zero prior contest history. When you compete in a rated contest, your expected rank is computed via pairwise logistic win probabilities against the field, blended with your actual placement via geometric mean ranking and normalized for field inflation.
          </p>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {RATING_TIERS.map((tier) => (
              <span
                key={tier.name}
                style={{
                  padding: '4px 10px',
                  borderRadius: '8px',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  color: tier.color,
                  background: tier.bg,
                  border: `1px solid ${tier.border}`,
                }}
              >
                {tier.name} ({tier.minRating === 0 ? '< 1200' : `${tier.minRating}+`})
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Personal Summary + Field Stats */}
      <div className="cr-stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px', marginBottom: '24px' }}>
        <div className="royale-card cr-card-interactive" style={{ padding: '18px' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Your Current Rating
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '6px' }}>
            <span style={{ fontSize: '26px', fontWeight: 900, color: myTier.color }}>
              {formatRating(currentUser.rating)}
            </span>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 800,
                padding: '2px 8px',
                borderRadius: '999px',
                color: myTier.color,
                background: myTier.bg,
                border: `1px solid ${myTier.border}`,
              }}
            >
              {myTier.name}
            </span>
          </div>
          <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '4px' }}>
            {myRankEntry?.rank ? `Global Rank #${myRankEntry.rank}` : 'Participate in a rated contest to get ranked'}
          </div>
        </div>

        <div className="royale-card cr-card-interactive" style={{ padding: '18px' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Peak Rating &amp; Contests
          </div>
          <div style={{ fontSize: '26px', fontWeight: 900, color: 'var(--text-primary)', marginTop: '6px' }}>
            {currentUser.maxRating ?? '—'}
          </div>
          <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '4px' }}>
            {currentUser.contestsParticipated ?? 0} rated contest(s) played
          </div>
        </div>

        <div className="royale-card cr-card-interactive" style={{ padding: '18px' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Rated Players
          </div>
          <div style={{ fontSize: '26px', fontWeight: 900, color: 'var(--accent-amber)', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Trophy size={22} color="var(--accent-amber)" />
            {ratedUsers.length}
          </div>
          <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '4px' }}>
            of {rankings.length} total registered players
          </div>
        </div>

        <div className="royale-card cr-card-interactive" style={{ padding: '18px' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Season Status
          </div>
          <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-primary)', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Users size={18} color="var(--accent-purple)" />
            {ratedUsers.length === 0 ? 'Fresh Season (0 Rated)' : 'Active Season'}
          </div>
          <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '4px' }}>
            Click any player row to inspect rating history
          </div>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ position: 'relative', width: '320px' }}>
          <Search size={15} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '11px' }} />
          <input
            type="text"
            placeholder="Search username or name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', paddingLeft: '36px', height: '38px' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '6px' }}>
          {(['ALL', 'RATED', 'UNRATED'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setFilter(m)}
              className="btn-secondary"
              style={{
                fontSize: '12px',
                padding: '6px 12px',
                background: filter === m ? 'var(--accent-amber-bg)' : 'var(--bg-secondary)',
                borderColor: filter === m ? 'var(--accent-amber-border)' : 'var(--border-subtle)',
                color: filter === m ? 'var(--accent-amber)' : 'var(--text-secondary)',
              }}
            >
              {m === 'ALL' ? 'All Players' : m === 'RATED' ? 'Rated Only' : 'Unrated'}
            </button>
          ))}
        </div>
      </div>

      {/* Rankings Table */}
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
              <th style={{ padding: '12px 16px', width: '75px' }}>Rank</th>
              <th style={{ padding: '12px 16px' }}>Player</th>
              <th style={{ padding: '12px 16px', width: '160px' }}>Tier</th>
              <th style={{ padding: '12px 16px', width: '110px' }}>Rating</th>
              <th style={{ padding: '12px 16px', width: '110px' }}>Peak</th>
              <th style={{ padding: '12px 16px', width: '110px' }}>Last Δ</th>
              <th style={{ padding: '12px 16px', width: '100px' }}>Contests</th>
              <th style={{ padding: '12px 16px', width: '110px' }}>Solved</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No players match your filter.
                </td>
              </tr>
            ) : (
              filtered.map((u) => {
                const tier = getRatingTier(u.rating);
                const totalSolved = u.solvedCount.easy + u.solvedCount.medium + u.solvedCount.hard;
                return (
                  <tr
                    key={u.id}
                    className="cr-row-hover"
                    onClick={() => openUserHistory(u)}
                    style={{
                      borderBottom: '1px solid var(--border-subtle)',
                      cursor: 'pointer',
                      background: u.id === currentUser.id ? 'var(--accent-amber-bg)' : 'transparent',
                    }}
                  >
                    <td style={{ padding: '12px 16px', fontWeight: 800, color: u.rank ? 'var(--text-primary)' : 'var(--text-dim)' }}>
                      {u.rank ? `#${u.rank}` : '—'}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <img src={u.avatar} alt={u.username} style={{ width: '30px', height: '30px', borderRadius: '50%', objectFit: 'cover' }} />
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '13.5px', color: tier.color }}>
                            @{u.username} {u.id === currentUser.id && <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>(You)</span>}
                          </div>
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                            {u.name} • {u.country || 'US'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span
                        style={{
                          padding: '2px 9px',
                          borderRadius: '999px',
                          fontSize: '11px',
                          fontWeight: 700,
                          color: tier.color,
                          background: tier.bg,
                          border: `1px solid ${tier.border}`,
                        }}
                      >
                        {tier.name}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', fontWeight: 800, fontSize: '14px', color: tier.color, fontFamily: 'var(--font-mono)' }}>
                      {formatRating(u.rating)}
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: '13px', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                      {u.maxRating ?? '—'}
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: '12.5px', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                      {u.recentDelta === null || u.recentDelta === undefined ? (
                        <span style={{ color: 'var(--text-dim)' }}>—</span>
                      ) : u.recentDelta >= 0 ? (
                        <span style={{ color: 'var(--verdict-ac)', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                          <TrendingUp size={13} /> +{u.recentDelta}
                        </span>
                      ) : (
                        <span style={{ color: 'var(--verdict-wa)', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                          <TrendingDown size={13} /> {u.recentDelta}
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                      {u.contestsParticipated ?? 0}
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {totalSolved}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Player Rating History Modal */}
      {selectedUser && (
        <div
          className="cr-modal-backdrop"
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
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-medium)',
              borderRadius: '16px',
              width: '100%',
              maxWidth: '640px',
              maxHeight: '85vh',
              overflowY: 'auto',
              padding: '24px',
              boxShadow: 'var(--shadow-lg)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <img src={selectedUser.avatar} alt={selectedUser.username} style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover' }} />
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: 800, color: getRatingTier(selectedUser.rating).color }}>
                    @{selectedUser.username}
                  </h3>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    {selectedUser.name} • Rating: <strong>{formatRating(selectedUser.rating)}</strong> • Peak: <strong>{selectedUser.maxRating ?? '—'}</strong>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setSelectedUser(null)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            {loadingHistory ? (
              <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading rating history...</div>
            ) : history.length === 0 ? (
              <div style={{ padding: '32px', textAlign: 'center', background: 'var(--bg-tertiary)', borderRadius: '10px', color: 'var(--text-muted)', fontSize: '13px' }}>
                @{selectedUser.username} is currently <strong>Unrated</strong> and has not completed a rated contest yet.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {renderSvgChart(history)}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {[...history].reverse().map((h) => (
                    <div
                      key={h.id}
                      style={{
                        background: 'var(--bg-tertiary)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: '8px',
                        padding: '10px 14px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '10px',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '13px', color: 'var(--text-primary)' }}>
                          {h.contestTitle}
                        </div>
                        <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                          Rank #{h.rank} of {h.participantsCount} • Performance: {h.performanceRating} • {new Date(h.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right', fontFamily: 'var(--font-mono)' }}>
                        <div style={{ fontWeight: 800, fontSize: '14px', color: getRatingTier(h.newRating).color }}>
                          {h.oldRating ?? 'Unrated'} → {h.newRating}
                        </div>
                        <div style={{ fontSize: '11.5px', fontWeight: 700, color: h.delta >= 0 ? 'var(--verdict-ac)' : 'var(--verdict-wa)' }}>
                          {h.delta >= 0 ? `+${h.delta}` : h.delta}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
