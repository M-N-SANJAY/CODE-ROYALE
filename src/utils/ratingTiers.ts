export interface RatingTier {
  name: string;
  shortName: string;
  color: string;
  bg: string;
  border: string;
  minRating: number | null;
}

export const RATING_TIERS: RatingTier[] = [
  {
    name: 'Grandmaster',
    shortName: 'GM',
    color: '#ef4444',
    bg: 'rgba(239, 68, 68, 0.14)',
    border: 'rgba(239, 68, 68, 0.36)',
    minRating: 2400,
  },
  {
    name: 'Master',
    shortName: 'M',
    color: '#f97316',
    bg: 'rgba(249, 115, 22, 0.14)',
    border: 'rgba(249, 115, 22, 0.36)',
    minRating: 2100,
  },
  {
    name: 'Candidate Master',
    shortName: 'CM',
    color: '#a855f7',
    bg: 'rgba(168, 85, 247, 0.14)',
    border: 'rgba(168, 85, 247, 0.36)',
    minRating: 1900,
  },
  {
    name: 'Expert',
    shortName: 'EXP',
    color: '#3b82f6',
    bg: 'rgba(59, 130, 246, 0.14)',
    border: 'rgba(59, 130, 246, 0.36)',
    minRating: 1600,
  },
  {
    name: 'Specialist',
    shortName: 'SPEC',
    color: '#06b6d4',
    bg: 'rgba(6, 182, 212, 0.14)',
    border: 'rgba(6, 182, 212, 0.36)',
    minRating: 1400,
  },
  {
    name: 'Pupil',
    shortName: 'PUP',
    color: '#22c55e',
    bg: 'rgba(34, 197, 94, 0.14)',
    border: 'rgba(34, 197, 94, 0.36)',
    minRating: 1200,
  },
  {
    name: 'Newbie',
    shortName: 'NEW',
    color: '#94a3b8',
    bg: 'rgba(148, 163, 184, 0.14)',
    border: 'rgba(148, 163, 184, 0.3)',
    minRating: 0,
  },
];

export const UNRATED_TIER: RatingTier = {
  name: 'Unrated',
  shortName: 'UNRATED',
  color: 'var(--text-muted)',
  bg: 'var(--bg-tertiary)',
  border: 'var(--border-subtle)',
  minRating: null,
};

export function getRatingTier(rating: number | null | undefined): RatingTier {
  if (rating === null || rating === undefined) return UNRATED_TIER;
  for (const tier of RATING_TIERS) {
    if (tier.minRating !== null && rating >= tier.minRating) {
      return tier;
    }
  }
  return RATING_TIERS[RATING_TIERS.length - 1];
}

export function formatRating(rating: number | null | undefined): string {
  if (rating === null || rating === undefined) return 'Unrated';
  return String(rating);
}
