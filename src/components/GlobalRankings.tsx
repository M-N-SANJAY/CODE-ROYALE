import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Crosshair,
  Info,
  RefreshCw,
  RotateCcw,
  Search,
  TrendingDown,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { useCodeRoyale } from '../context/CodeRoyaleContext';
import { api } from '../services/api';
import { RankedUser, RatingHistoryEntry } from '../types';
import { formatRating, getRatingTier, RATING_TIERS } from '../utils/ratingTiers';
import { EmptyState } from './ui/EmptyState';
import { InlineNotice } from './ui/InlineNotice';
import { Skeleton, SkeletonTableRows } from './ui/Skeleton';
import { getScrollBehavior, useDialogFocusTrap } from './warfare/warfareUtils';

type StatusFilter = 'ALL' | 'RATED' | 'UNRATED';

interface TierPresentation {
  name: string;
  shortName: string;
  badgeClass: string;
  dotColor: string;
  valueColor: string;
}

const TIER_PRESENTATION: Record<string, TierPresentation> = {
  Grandmaster: {
    name: 'Grandmaster',
    shortName: 'GM',
    badgeClass: 'cr-rk-tier-gm',
    dotColor: 'var(--verdict-wa)',
    valueColor: 'var(--verdict-wa)',
  },
  Master: {
    name: 'Master',
    shortName: 'M',
    badgeClass: 'cr-rk-tier-m',
    dotColor: 'var(--accent-amber)',
    valueColor: 'var(--accent-amber)',
  },
  'Candidate Master': {
    name: 'Candidate Master',
    shortName: 'CM',
    badgeClass: 'cr-rk-tier-cm',
    dotColor: 'var(--accent-amber)',
    valueColor: 'var(--text-primary)',
  },
  Expert: {
    name: 'Expert',
    shortName: 'EXP',
    badgeClass: 'cr-rk-tier-exp',
    dotColor: 'var(--accent-blue)',
    valueColor: 'var(--accent-blue)',
  },
  Specialist: {
    name: 'Specialist',
    shortName: 'SPEC',
    badgeClass: 'cr-rk-tier-spec',
    dotColor: 'var(--verdict-ac)',
    valueColor: 'var(--verdict-ac)',
  },
  Pupil: {
    name: 'Pupil',
    shortName: 'PUP',
    badgeClass: 'cr-rk-tier-pup',
    dotColor: 'var(--verdict-ac)',
    valueColor: 'var(--verdict-ac)',
  },
  Newbie: {
    name: 'Newbie',
    shortName: 'NEW',
    badgeClass: 'cr-rk-tier-app',
    dotColor: 'var(--text-secondary)',
    valueColor: 'var(--text-primary)',
  },
  Unrated: {
    name: 'Unrated',
    shortName: 'UNRATED',
    badgeClass: 'cr-rk-tier-unrated',
    dotColor: 'var(--text-secondary)',
    valueColor: 'var(--text-secondary)',
  },
};

function getTierPresentation(rating: number | null | undefined): TierPresentation {
  const tier = getRatingTier(rating);
  return TIER_PRESENTATION[tier.name] ?? TIER_PRESENTATION.Unrated;
}

function getTierRangeLabel(minRating: number | null): string {
  if (minRating === null) return 'Unrated';
  if (minRating === 0) return '< 1200';
  return `${minRating}+`;
}

function getTotalSolved(u: Pick<RankedUser, 'solvedCount'>): number {
  return u.solvedCount.easy + u.solvedCount.medium + u.solvedCount.hard;
}

function renderDelta(delta: number | null | undefined): React.ReactNode {
  if (delta === null || delta === undefined) {
    return <span className="cr-mono cr-rk-delta-flat">—</span>;
  }
  if (delta > 0) {
    return (
      <span
        className="cr-mono cr-rk-delta-pos"
        style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 700 }}
      >
        <TrendingUp size={13} strokeWidth={1.5} aria-hidden="true" />
        +{delta}
      </span>
    );
  }
  if (delta < 0) {
    return (
      <span
        className="cr-mono cr-rk-delta-neg"
        style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 700 }}
      >
        <TrendingDown size={13} strokeWidth={1.5} aria-hidden="true" />
        {delta}
      </span>
    );
  }
  return (
    <span className="cr-mono cr-tabular cr-rk-delta-flat" style={{ fontWeight: 600 }}>
      0
    </span>
  );
}

export const GlobalRankings: React.FC = () => {
  const { currentUser } = useCodeRoyale();
  const [rankings, setRankings] = useState<RankedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [rankingsError, setRankingsError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [tierFilter, setTierFilter] = useState<string>('ALL');
  const [showGuide, setShowGuide] = useState(false);

  const [selectedUser, setSelectedUser] = useState<RankedUser | null>(null);
  const [history, setHistory] = useState<RatingHistoryEntry[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);

  const selfRowRef = useRef<HTMLTableRowElement | null>(null);
  const modalRef = useRef<HTMLDivElement | null>(null);
  const historyReqIdRef = useRef(0);
  const modalBackdropDown = useRef(false);

  const closeModal = useCallback(() => {
    historyReqIdRef.current += 1;
    setSelectedUser(null);
    setHistory([]);
    setHistoryError(null);
    setLoadingHistory(false);
  }, []);

  useDialogFocusTrap(Boolean(selectedUser), modalRef, closeModal);

  useEffect(() => {
    let cancelled = false;
    api
      .getGlobalRankings()
      .then((res) => {
        if (!cancelled) {
          setRankings(res.rankings);
          setRankingsError(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setRankingsError('Could not load global rankings. Check your connection and retry.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    setRankingsError(null);
    try {
      const res = await api.getGlobalRankings();
      setRankings(res.rankings);
    } catch {
      setRankingsError('Could not refresh rankings right now.');
    } finally {
      setRefreshing(false);
    }
  };

  const openUserHistory = async (user: RankedUser) => {
    const reqId = ++historyReqIdRef.current;
    setSelectedUser(user);
    setHistory([]);
    setHistoryError(null);
    setLoadingHistory(true);
    try {
      const res = await api.getUserRatingHistory(user.id);
      if (historyReqIdRef.current === reqId) {
        setHistory(res.history);
      }
    } catch {
      if (historyReqIdRef.current === reqId) {
        setHistory([]);
        setHistoryError('Could not load rating history for this contestant.');
      }
    } finally {
      if (historyReqIdRef.current === reqId) {
        setLoadingHistory(false);
      }
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rankings.filter((u) => {
      if (q) {
        const matchesQuery =
          u.username.toLowerCase().includes(q) ||
          u.name.toLowerCase().includes(q) ||
          (u.country || '').toLowerCase().includes(q);
        if (!matchesQuery) return false;
      }
      if (statusFilter === 'RATED' && u.rating === null) return false;
      if (statusFilter === 'UNRATED' && u.rating !== null) return false;
      if (tierFilter !== 'ALL') {
        const tierName = getRatingTier(u.rating).name;
        if (tierName !== tierFilter) return false;
      }
      return true;
    });
  }, [rankings, search, statusFilter, tierFilter]);

  const ratedCount = useMemo(() => rankings.filter((u) => u.rating !== null).length, [rankings]);
  const myRankEntry = useMemo(
    () => rankings.find((u) => u.id === currentUser.id) ?? null,
    [rankings, currentUser.id]
  );
  const myVisibleInTable = useMemo(
    () => filtered.some((u) => u.id === currentUser.id),
    [filtered, currentUser.id]
  );

  const hasActiveFilters = search.trim() !== '' || statusFilter !== 'ALL' || tierFilter !== 'ALL';

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('ALL');
    setTierFilter('ALL');
  };

  const locateMyRow = () => {
    if (!myVisibleInTable) {
      resetFilters();
    }
    requestAnimationFrame(() => {
      selfRowRef.current?.scrollIntoView({
        behavior: getScrollBehavior(),
        block: 'center',
      });
    });
  };

  const myDisplayRating = myRankEntry ? myRankEntry.rating : currentUser.rating;
  const myDisplayPeak = myRankEntry ? myRankEntry.maxRating : currentUser.maxRating;
  const myDisplayContests = myRankEntry
    ? myRankEntry.contestsParticipated ?? 0
    : currentUser.contestsParticipated ?? 0;
  const myDisplaySolved = myRankEntry
    ? getTotalSolved(myRankEntry)
    : getTotalSolved(currentUser);
  const myTier = getTierPresentation(myDisplayRating);

  const renderSvgChart = (entries: RatingHistoryEntry[]) => {
    if (entries.length === 0) return null;
    const width = 560;
    const height = 168;
    const padX = 40;
    const padY = 24;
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
      return { x, y, entry: e, tier: getTierPresentation(e.newRating) };
    });

    const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');
    const labelStep = points.length > 6 ? Math.ceil(points.length / 6) : 1;
    const minRating = Math.min(...values);
    const maxRating = Math.max(...values);

    return (
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Contest rating progression chart"
        style={{
          width: '100%',
          height: '168px',
          background: 'var(--bg-code)',
          borderRadius: '10px',
          border: '1px solid var(--border-subtle)',
          display: 'block',
        }}
      >
        <line
          x1={padX}
          y1={padY}
          x2={width - padX}
          y2={padY}
          stroke="var(--border-subtle)"
          strokeDasharray="3 4"
        />
        <line
          x1={padX}
          y1={height / 2}
          x2={width - padX}
          y2={height / 2}
          stroke="var(--border-subtle)"
          strokeDasharray="3 4"
        />
        <line
          x1={padX}
          y1={height - padY}
          x2={width - padX}
          y2={height - padY}
          stroke="var(--border-subtle)"
          strokeDasharray="3 4"
        />
        {points.length > 1 && (
          <polyline
            fill="none"
            stroke="var(--accent-amber)"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polyline}
          />
        )}
        {points.map((p, idx) => {
          const isEndpoint = idx === 0 || idx === points.length - 1;
          const isExtreme = p.entry.newRating === minRating || p.entry.newRating === maxRating;
          const showLabel = points.length <= 6 || isEndpoint || isExtreme || idx % labelStep === 0;
          return (
            <g key={p.entry.id}>
              <circle
                cx={p.x}
                cy={p.y}
                r="5"
                fill={p.tier.dotColor}
                stroke="var(--bg-secondary)"
                strokeWidth="2"
              />
              {showLabel && (
                <text
                  x={p.x}
                  y={p.y - 10}
                  textAnchor="middle"
                  fill="var(--text-primary)"
                  fontSize="11"
                  fontWeight="700"
                  style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
                >
                  {p.entry.newRating}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    );
  };

  const selectedTier = selectedUser ? getTierPresentation(selectedUser.rating) : null;

  return (
    <div className="cr-container cr-rk-page">
      {/* Compact Header */}
      <div className="cr-rk-header">
        <div>
          <h1 className="cr-page-title" style={{ textWrap: 'balance' }}>
            Global Rankings
          </h1>
          <p className="cr-page-subtitle">
            Official CODE ROYALE Elo-MMR standings.{' '}
            <span className="cr-mono" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
              {ratedCount}
            </span>{' '}
            rated of{' '}
            <span className="cr-mono" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
              {rankings.length}
            </span>{' '}
            contestants.
          </p>
        </div>

        <div className="cr-rk-header-actions">
          <button
            type="button"
            onClick={() => setShowGuide((v) => !v)}
            aria-expanded={showGuide}
            aria-controls="rk-rating-scale"
            className="btn-secondary"
          >
            <Info size={14} strokeWidth={1.5} color="var(--accent-amber-text)" aria-hidden="true" />
            {showGuide ? 'Hide Divisions' : 'Rating Scale'}
          </button>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="btn-secondary"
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

      {/* Pinned Current-User Global Rank Summary Bar */}
      <section className="cr-rk-self-bar" aria-label="Your global ranking summary">
        <div className="cr-rk-self-identity">
          <span className="cr-rk-you-tag">Your Standing</span>
          <span className="cr-rk-self-rank cr-tabular">
            {myRankEntry?.rank ? `#${myRankEntry.rank}` : 'Unrated'}
          </span>
          <span style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)' }}>
            {currentUser.name}
          </span>
          <span className="cr-mono" style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            @{currentUser.username}
          </span>
          <span className={`cr-rk-tier-badge ${myTier.badgeClass}`}>
            <span className="cr-rk-tier-dot" aria-hidden="true" />
            <span>{myTier.name}</span>
          </span>
        </div>

        <div className="cr-rk-self-metrics cr-tabular">
          <div className="cr-rk-self-metric">
            <span className="cr-rk-self-metric-label">Rating</span>
            <span className="cr-rk-self-metric-val">{formatRating(myDisplayRating)}</span>
          </div>
          <div className="cr-rk-self-metric">
            <span className="cr-rk-self-metric-label">Peak</span>
            <span className="cr-rk-self-metric-val">{myDisplayPeak ?? '—'}</span>
          </div>
          <div className="cr-rk-self-metric">
            <span className="cr-rk-self-metric-label">
              <abbr title="Latest rating change" style={{ textDecoration: 'none' }}>
                Last Δ
              </abbr>
            </span>
            <span className="cr-rk-self-metric-val">{renderDelta(myRankEntry?.recentDelta)}</span>
          </div>
          <div className="cr-rk-self-metric">
            <span className="cr-rk-self-metric-label">Contests</span>
            <span className="cr-rk-self-metric-val">{myDisplayContests}</span>
          </div>
          <div className="cr-rk-self-metric">
            <span className="cr-rk-self-metric-label">Solved</span>
            <span className="cr-rk-self-metric-val">{myDisplaySolved}</span>
          </div>
        </div>

        {myRankEntry && (
          <button
            type="button"
            onClick={locateMyRow}
            className="btn-secondary"
            style={{ fontSize: '12px', padding: '6px 11px' }}
          >
            <Crosshair size={13} strokeWidth={1.5} aria-hidden="true" />
            {myVisibleInTable ? 'Locate My Row' : 'Show & Locate'}
          </button>
        )}
      </section>

      {/* Collapsible Rating Division Scale */}
      {showGuide && (
        <section id="rk-rating-scale" className="cr-rk-scale" aria-label="Rating divisions scale">
          <div className="cr-rk-scale-head">
            <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Elo-MMR Division Thresholds
            </div>
            <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)' }}>
              Players start Unrated; rated contests adjust MMR via pairwise logistic win probabilities.
            </p>
          </div>
          <div className="cr-rk-scale-grid">
            {RATING_TIERS.map((tier) => {
              const pres = TIER_PRESENTATION[tier.name] ?? TIER_PRESENTATION.Unrated;
              return (
                <div key={tier.name} className="cr-rk-scale-cell">
                  <span className={`cr-rk-tier-badge ${pres.badgeClass}`}>
                    <span className="cr-rk-tier-dot" aria-hidden="true" />
                    <span>{tier.name}</span>
                  </span>
                  <span className="cr-rk-scale-range">{getTierRangeLabel(tier.minRating)}</span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Search + Status + Division Filter Bar */}
      <div className="cr-rk-toolbar">
        <div className="cr-rk-toolbar-left">
          <div className="cr-rk-search-wrap">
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
              id="rankings-search"
              name="rankingsSearch"
              aria-label="Search contestants by name, handle, or country"
              type="text"
              placeholder="Search name, @handle, or country..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="cr-rk-search-input"
            />
            {search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearch('')}
                className="cr-rk-search-clear"
              >
                <X size={13} strokeWidth={1.5} aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="cr-rk-seg" role="group" aria-label="Filter by rating status">
            {(['ALL', 'RATED', 'UNRATED'] as const).map((m) => (
              <button
                type="button"
                key={m}
                onClick={() => setStatusFilter(m)}
                aria-pressed={statusFilter === m}
                className="cr-rk-seg-btn"
              >
                {m === 'ALL' ? 'All' : m === 'RATED' ? 'Rated' : 'Unrated'}
              </button>
            ))}
          </div>

          <select
            id="rankings-division"
            name="rankingsDivision"
            aria-label="Filter by division"
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value)}
            className="cr-rk-select"
          >
            <option value="ALL">All Divisions</option>
            {RATING_TIERS.map((tier) => (
              <option key={tier.name} value={tier.name}>
                {tier.name} ({getTierRangeLabel(tier.minRating)})
              </option>
            ))}
            <option value="Unrated">Unrated</option>
          </select>
        </div>

        <div className="cr-rk-toolbar-right">
          <span className="cr-rk-count cr-tabular">
            {filtered.length} / {rankings.length}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="btn-secondary"
              style={{ fontSize: '12px', padding: '5px 10px' }}
            >
              <RotateCcw size={13} strokeWidth={1.5} aria-hidden="true" />
              Reset
            </button>
          )}
        </div>
      </div>

      {rankingsError && (
        <div style={{ marginBottom: '12px' }}>
          <InlineNotice
            variant="error"
            onDismiss={() => setRankingsError(null)}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <span>{rankingsError}</span>
              <button
                type="button"
                onClick={() => void handleRefresh()}
                disabled={refreshing}
                className="btn-secondary cr-btn-compact"
              >
                Retry
              </button>
            </span>
          </InlineNotice>
        </div>
      )}

      {/* Rankings Table */}
      {loading && rankings.length === 0 ? (
        <SkeletonTableRows rows={7} cols={8} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Users size={20} strokeWidth={1.5} />}
          title="No contestants match your filters"
          description="Clear your search query or reset the status and division filters to view the full leaderboard."
          action={
            hasActiveFilters ? (
              <button type="button" onClick={resetFilters} className="btn-secondary">
                <RotateCcw size={14} strokeWidth={1.5} aria-hidden="true" />
                Reset Filters
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="cr-table-wrap">
          <table className="cr-table cr-rk-table" aria-label="Global contestant rankings">
            <thead>
              <tr>
                <th scope="col" className="cr-rk-col-rank" style={{ textAlign: 'right' }}>
                  Rank
                </th>
                <th scope="col" className="cr-rk-col-player">
                  Player
                </th>
                <th scope="col" style={{ width: '164px' }}>
                  Division
                </th>
                <th scope="col" style={{ width: '100px', textAlign: 'right' }}>
                  Rating
                </th>
                <th scope="col" style={{ width: '96px', textAlign: 'right' }}>
                  <abbr title="Latest rating change" style={{ textDecoration: 'none' }}>
                    Last Δ
                  </abbr>
                </th>
                <th scope="col" style={{ width: '90px', textAlign: 'right' }}>
                  Peak
                </th>
                <th scope="col" style={{ width: '88px', textAlign: 'right' }}>
                  Contests
                </th>
                <th scope="col" style={{ width: '140px', textAlign: 'right' }}>
                  Solved
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => {
                const isMe = u.id === currentUser.id;
                const tier = getTierPresentation(u.rating);
                const totalSolved = getTotalSolved(u);
                const emhSummary = `${u.solvedCount.easy}/${u.solvedCount.medium}/${u.solvedCount.hard}`;

                return (
                  <tr
                    key={u.id}
                    ref={isMe ? selfRowRef : undefined}
                    className={isMe ? 'is-self' : undefined}
                    onClick={() => openUserHistory(u)}
                  >
                    <td
                      className="cr-rk-col-rank cr-mono cr-tabular"
                      style={{
                        textAlign: 'right',
                        fontWeight: 700,
                        color: u.rank ? 'var(--text-primary)' : 'var(--text-secondary)',
                      }}
                    >
                      {u.rank ? `#${u.rank}` : '—'}
                    </td>

                    <td className="cr-rk-col-player">
                      <div className="cr-rk-player-cell">
                        <img
                          src={u.avatar}
                          alt=""
                          width={30}
                          height={30}
                          loading="lazy"
                          aria-hidden="true"
                          className="cr-rk-avatar"
                        />
                        <div style={{ minWidth: 0 }}>
                          <button
                            type="button"
                            aria-haspopup="dialog"
                            onClick={(e) => {
                              e.stopPropagation();
                              openUserHistory(u);
                            }}
                            className="cr-rk-player-btn"
                          >
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {u.name}
                            </span>
                            {isMe && <span className="cr-rk-you-tag">You</span>}
                          </button>
                          <div className="cr-rk-player-sub">
                            <span className="cr-mono">@{u.username}</span>
                            {u.country && <span>{u.country}</span>}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className={`cr-rk-tier-badge ${tier.badgeClass}`}>
                        <span className="cr-rk-tier-dot" aria-hidden="true" />
                        <span>{tier.name}</span>
                      </span>
                    </td>

                    <td
                      className="cr-mono cr-tabular"
                      style={{
                        textAlign: 'right',
                        fontWeight: 700,
                        fontSize: '13.5px',
                        color: u.rating !== null ? 'var(--text-primary)' : 'var(--text-secondary)',
                      }}
                    >
                      {formatRating(u.rating)}
                    </td>

                    <td style={{ textAlign: 'right', fontSize: '12.5px' }}>
                      {renderDelta(u.recentDelta)}
                    </td>

                    <td
                      className="cr-mono cr-tabular"
                      style={{
                        textAlign: 'right',
                        fontSize: '12.5px',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {u.maxRating ?? '—'}
                    </td>

                    <td
                      className="cr-mono cr-tabular"
                      style={{
                        textAlign: 'right',
                        fontSize: '12.5px',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {u.contestsParticipated ?? 0}
                    </td>

                    <td
                      style={{ textAlign: 'right', whiteSpace: 'nowrap' }}
                      title={`Easy ${u.solvedCount.easy} · Medium ${u.solvedCount.medium} · Hard ${u.solvedCount.hard}`}
                    >
                      <span
                        className="cr-mono cr-tabular"
                        style={{
                          fontWeight: 700,
                          fontSize: '13px',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {totalSolved}
                      </span>
                      <span className="cr-rk-solved-breakdown cr-tabular">{emhSummary}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Player Rating History Modal */}
      {selectedUser && selectedTier && (
        <div
          className="cr-rk-modal-overlay"
          onMouseDown={(e) => {
            modalBackdropDown.current = e.target === e.currentTarget;
          }}
          onClick={(e) => {
            if (modalBackdropDown.current && e.target === e.currentTarget) {
              closeModal();
            }
            modalBackdropDown.current = false;
          }}
        >
          <div
            ref={modalRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="rk-history-title"
            className="cr-rk-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="cr-rk-modal-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                <img
                  src={selectedUser.avatar}
                  alt=""
                  width={40}
                  height={40}
                  loading="lazy"
                  aria-hidden="true"
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '1px solid var(--border-subtle)',
                    flexShrink: 0,
                  }}
                />
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <h2
                      id="rk-history-title"
                      style={{
                        margin: 0,
                        fontSize: '16px',
                        fontWeight: 700,
                        color: 'var(--text-primary)',
                        textWrap: 'balance',
                      }}
                    >
                      {selectedUser.name}
                    </h2>
                    <span className={`cr-rk-tier-badge ${selectedTier.badgeClass}`}>
                      <span className="cr-rk-tier-dot" aria-hidden="true" />
                      <span>{selectedTier.name}</span>
                    </span>
                  </div>
                  <div
                    className="cr-mono cr-tabular"
                    style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '3px' }}
                  >
                    @{selectedUser.username}
                    {selectedUser.country ? ` · ${selectedUser.country}` : ''}
                    {selectedUser.rank ? ` · Global #${selectedUser.rank}` : ''}
                  </div>
                </div>
              </div>

              <button
                type="button"
                aria-label="Close rating history"
                onClick={closeModal}
                className="cr-modal-close"
              >
                <X size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>

            <div className="cr-rk-modal-kpis">
              <div className="cr-rk-modal-kpi">
                <span className="cr-rk-self-metric-label">Current</span>
                <span className="cr-mono cr-tabular" style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {formatRating(selectedUser.rating)}
                </span>
              </div>
              <div className="cr-rk-modal-kpi">
                <span className="cr-rk-self-metric-label">Peak</span>
                <span className="cr-mono cr-tabular" style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {selectedUser.maxRating ?? '—'}
                </span>
              </div>
              <div className="cr-rk-modal-kpi">
                <span className="cr-rk-self-metric-label">Contests</span>
                <span className="cr-mono cr-tabular" style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {selectedUser.contestsParticipated ?? 0}
                </span>
              </div>
              <div className="cr-rk-modal-kpi">
                <span className="cr-rk-self-metric-label">Solved</span>
                <span className="cr-mono cr-tabular" style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {getTotalSolved(selectedUser)}
                </span>
              </div>
            </div>

            <div className="cr-rk-modal-body">
              {loadingHistory ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <Skeleton width="100%" height={168} borderRadius={10} />
                  <Skeleton width="100%" height={48} borderRadius={8} />
                  <Skeleton width="100%" height={48} borderRadius={8} />
                </div>
              ) : historyError ? (
                <InlineNotice variant="error">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <span>{historyError}</span>
                    <button
                      type="button"
                      onClick={() => void openUserHistory(selectedUser)}
                      className="btn-secondary cr-btn-compact"
                    >
                      Retry
                    </button>
                  </span>
                </InlineNotice>
              ) : history.length === 0 ? (
                <EmptyState
                  icon={<TrendingUp size={18} strokeWidth={1.5} />}
                  title={`@${selectedUser.username} is currently Unrated`}
                  description="Rating trajectory and contest deltas will appear here after finishing a rated contest."
                />
              ) : (
                <>
                  {renderSvgChart(history)}

                  <div className="cr-rk-history-ledger">
                    {[...history].reverse().map((h) => (
                      <div key={h.id} className="cr-rk-history-row">
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text-primary)' }}>
                            {h.contestTitle}
                          </div>
                          <div
                            className="cr-mono cr-tabular"
                            style={{ fontSize: '11.5px', color: 'var(--text-secondary)', marginTop: '2px' }}
                          >
                            Rank #{h.rank}/{h.participantsCount} · Perf {h.performanceRating} ·{' '}
                            {new Date(h.createdAt).toLocaleDateString()}
                          </div>
                        </div>

                        <div style={{ textAlign: 'right', flexShrink: 0 }}>
                          <div
                            className="cr-mono cr-tabular"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              fontWeight: 700,
                              fontSize: '13px',
                              color: 'var(--text-primary)',
                            }}
                          >
                            <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                              {h.oldRating ?? 'Unrated'}
                            </span>
                            <ArrowRight size={12} strokeWidth={1.5} color="var(--text-secondary)" aria-hidden="true" />
                            <span>{h.newRating}</span>
                          </div>
                          <div style={{ fontSize: '12px', marginTop: '2px' }}>
                            {renderDelta(h.delta)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
