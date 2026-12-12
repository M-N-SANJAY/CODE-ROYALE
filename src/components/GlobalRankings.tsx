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
import { EmptyState } from './ui/EmptyState';
import { Skeleton, SkeletonTableRows } from './ui/Skeleton';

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

  useEffect(() => {
    if (!selectedUser) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedUser(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedUser]);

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
    <div className="cr-container">
      {/* Header */}
      <div className="cr-page-header">
        <div>
          <h1 className="cr-page-title" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Award size={22} color="var(--accent-amber)" />
            Global Player Rankings
          </h1>
          <p className="cr-page-subtitle">
            Official CODE ROYALE Elo-MMR ratings across all contestants. Players start as <strong>Unrated</strong> until they compete in a rated contest.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button type="button" onClick={() => setShowGuide(!showGuide)} className="btn-secondary">
            <Info size={14} color="var(--accent-amber)" />
            {showGuide ? 'Hide Rating Guide' : 'Rating System'}
          </button>
          <button type="button" onClick={loadRankings} className="btn-secondary">
            <RefreshCw size={14} className={loading ? 'animate-pulse-slow' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* Collapsible Rating Guide */}
      {showGuide && (
        <div className="cr-surface cr-panel-fade" style={{ padding: '16px 18px', marginBottom: '18px' }}>
          <h3 style={{ fontSize: '14.5px', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 8px' }}>
            CODE ROYALE Elo-MMR Rating Engine
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.55, margin: '0 0 12px' }}>
            Every player starts <strong>Unrated</strong> with zero prior contest history. When you compete in a rated contest, your expected rank is computed via pairwise logistic win probabilities against the field, blended with your actual placement via geometric mean ranking and normalized for field inflation.
          </p>
          <div style={{ display: 'flex', gap: '7px', flexWrap: 'wrap' }}>
            {RATING_TIERS.map((tier) => (
              <span
                key={tier.name}
                className="cr-tabular"
                style={{
                  padding: '3px 9px',
                  borderRadius: '7px',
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
      <div className="cr-grid-4 cr-stagger" style={{ marginBottom: '20px' }}>
        <div className="cr-surface" style={{ padding: '16px 18px' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Your Current Rating
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px', flexWrap: 'wrap' }}>
            <span className="cr-tabular" style={{ fontSize: '24px', fontWeight: 700, letterSpacing: '-0.02em', color: myTier.color }}>
              {formatRating(currentUser.rating)}
            </span>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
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

        <div className="cr-surface" style={{ padding: '16px 18px' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Peak Rating &amp; Contests
          </div>
          <div className="cr-tabular" style={{ fontSize: '24px', fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--text-primary)', marginTop: '6px' }}>
            {currentUser.maxRating ?? '—'}
          </div>
          <div className="cr-tabular" style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '4px' }}>
            {currentUser.contestsParticipated ?? 0} rated contest(s) played
          </div>
        </div>

        <div className="cr-surface" style={{ padding: '16px 18px' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Rated Players
          </div>
          <div className="cr-tabular" style={{ fontSize: '24px', fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--accent-amber)', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Trophy size={20} color="var(--accent-amber)" />
            {ratedUsers.length}
          </div>
          <div className="cr-tabular" style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '4px' }}>
            of {rankings.length} total registered players
          </div>
        </div>

        <div className="cr-surface" style={{ padding: '16px 18px' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Season Status
          </div>
          <div style={{ fontSize: '16.5px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Users size={17} color="var(--text-secondary)" />
            {ratedUsers.length === 0 ? 'Fresh Season (0 Rated)' : 'Active Season'}
          </div>
          <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '4px' }}>
            Click any player row to inspect rating history
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="cr-surface" style={{ padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
        <div style={{ position: 'relative', flex: '1 1 220px', maxWidth: '340px', minWidth: 0 }}>
          <Search size={14} color="var(--text-muted)" style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
          <input
            id="rankings-search"
            name="rankingsSearch"
            aria-label="Search username or name"
            type="text"
            placeholder="Search username or name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', paddingLeft: '34px', height: '36px' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {(['ALL', 'RATED', 'UNRATED'] as const).map((m) => (
            <button
              type="button"
              key={m}
              onClick={() => setFilter(m)}
              className="btn-secondary"
              style={{
                fontSize: '12px',
                padding: '6px 12px',
                background: filter === m ? 'var(--accent-amber-bg)' : 'var(--bg-primary)',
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
      {loading && rankings.length === 0 ? (
        <SkeletonTableRows rows={6} cols={8} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Users size={20} />}
          title="No players match your filter"
          description="Try clearing your search query or switching between All, Rated, and Unrated players."
          action={
            search || filter !== 'ALL' ? (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setFilter('ALL');
                }}
                className="btn-secondary"
              >
                Show All Players
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="cr-table-wrap">
          <table className="cr-table">
            <thead>
              <tr>
                <th style={{ width: '75px' }}>Rank</th>
                <th>Player</th>
                <th style={{ width: '155px' }}>Tier</th>
                <th style={{ width: '105px' }}>Rating</th>
                <th style={{ width: '100px' }}>Peak</th>
                <th style={{ width: '105px' }}>Last Δ</th>
                <th style={{ width: '95px' }}>Contests</th>
                <th style={{ width: '95px' }}>Solved</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => {
                const tier = getRatingTier(u.rating);
                const totalSolved = u.solvedCount.easy + u.solvedCount.medium + u.solvedCount.hard;
                return (
                  <tr
                    key={u.id}
                    className="cr-row-hover"
                    onClick={() => openUserHistory(u)}
                    style={{
                      cursor: 'pointer',
                      background: u.id === currentUser.id ? 'var(--accent-amber-bg)' : undefined,
                    }}
                  >
                    <td className="cr-tabular" style={{ fontWeight: 700, fontFamily: 'var(--font-mono)', color: u.rank ? 'var(--text-primary)' : 'var(--text-dim)' }}>
                      {u.rank ? `#${u.rank}` : '—'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <img src={u.avatar} alt={u.username} style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 700, fontSize: '13.5px', color: tier.color }}>
                            @{u.username} {u.id === currentUser.id && <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>(You)</span>}
                          </div>
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                            {u.name} · {u.country || 'US'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span
                        style={{
                          padding: '2px 9px',
                          borderRadius: '999px',
                          fontSize: '11px',
                          fontWeight: 700,
                          color: tier.color,
                          background: tier.bg,
                          border: `1px solid ${tier.border}`,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {tier.name}
                      </span>
                    </td>
                    <td className="cr-tabular" style={{ fontWeight: 700, fontSize: '13.5px', color: tier.color, fontFamily: 'var(--font-mono)' }}>
                      {formatRating(u.rating)}
                    </td>
                    <td className="cr-tabular" style={{ fontSize: '12.5px', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                      {u.maxRating ?? '—'}
                    </td>
                    <td className="cr-tabular" style={{ fontSize: '12.5px', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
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
                    <td className="cr-tabular" style={{ fontSize: '12.5px', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
                      {u.contestsParticipated ?? 0}
                    </td>
                    <td className="cr-tabular" style={{ fontSize: '12.5px', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                      {totalSolved}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Player Rating History Modal */}
      {selectedUser && (
        <div
          className="cr-modal-backdrop"
          onClick={() => setSelectedUser(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.72)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2500,
            padding: '16px',
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Rating history for ${selectedUser.username}`}
            onClick={(e) => e.stopPropagation()}
            className="cr-modal-panel"
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-medium)',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '640px',
              maxHeight: '85vh',
              overflowY: 'auto',
              padding: '20px',
              boxShadow: 'var(--shadow-lg)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                <img src={selectedUser.avatar} alt={selectedUser.username} style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
                <div style={{ minWidth: 0 }}>
                  <h3 style={{ fontSize: '17px', fontWeight: 700, color: getRatingTier(selectedUser.rating).color, margin: 0 }}>
                    @{selectedUser.username}
                  </h3>
                  <div className="cr-tabular" style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {selectedUser.name} · Rating: <strong>{formatRating(selectedUser.rating)}</strong> · Peak: <strong>{selectedUser.maxRating ?? '—'}</strong>
                  </div>
                </div>
              </div>

              <button
                type="button"
                aria-label="Close rating history"
                onClick={() => setSelectedUser(null)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', padding: '4px', flexShrink: 0 }}
              >
                <X size={18} />
              </button>
            </div>

            {loadingHistory ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <Skeleton width="100%" height={140} borderRadius={10} />
                <Skeleton width="100%" height={48} borderRadius={8} />
                <Skeleton width="100%" height={48} borderRadius={8} />
              </div>
            ) : history.length === 0 ? (
              <EmptyState
                icon={<Award size={18} />}
                title={`@${selectedUser.username} is currently Unrated`}
                description="Rating history and progression charts will appear here after completing a rated contest."
              />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {renderSvgChart(history)}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {[...history].reverse().map((h) => (
                    <div
                      key={h.id}
                      style={{
                        background: 'var(--bg-primary)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: '8px',
                        padding: '10px 14px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '10px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text-primary)' }}>
                          {h.contestTitle}
                        </div>
                        <div className="cr-tabular" style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                          Rank #{h.rank} of {h.participantsCount} · Performance: {h.performanceRating} · {new Date(h.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="cr-tabular" style={{ textAlign: 'right', fontFamily: 'var(--font-mono)' }}>
                        <div style={{ fontWeight: 700, fontSize: '13.5px', color: getRatingTier(h.newRating).color }}>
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
