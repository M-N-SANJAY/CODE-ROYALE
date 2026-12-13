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
    color: 'var(--verdict-wa-text)',
    bg: 'var(--verdict-wa-bg)',
    border: 'var(--verdict-wa-border)',
    minRating: 2400,
  },
  {
    name: 'Master',
    shortName: 'M',
    color: 'var(--accent-amber-text)',
    bg: 'var(--accent-amber-bg)',
    border: 'var(--accent-amber-border)',
    minRating: 2100,
  },
  {
    name: 'Candidate Master',
    shortName: 'CM',
    color: 'var(--text-primary)',
    bg: 'var(--bg-tertiary)',
    border: 'var(--accent-amber-border)',
    minRating: 1900,
  },
  {
    name: 'Expert',
    shortName: 'EXP',
    color: 'var(--accent-blue-text)',
    bg: 'var(--accent-blue-bg)',
    border: 'var(--accent-blue-border)',
    minRating: 1600,
  },
  {
    name: 'Specialist',
    shortName: 'SPEC',
    color: 'var(--verdict-ac-text)',
    bg: 'var(--verdict-ac-bg)',
    border: 'var(--verdict-ac-border)',
    minRating: 1400,
  },
  {
    name: 'Pupil',
    shortName: 'PUP',
    color: 'var(--verdict-ac-text)',
    bg: 'var(--bg-tertiary)',
    border: 'var(--verdict-ac-border)',
    minRating: 1200,
  },
  {
    name: 'Newbie',
    shortName: 'NEW',
    color: 'var(--text-secondary)',
    bg: 'var(--bg-tertiary)',
    border: 'var(--border-medium)',
    minRating: 0,
  },
];

export const UNRATED_TIER: RatingTier = {
  name: 'Unrated',
  shortName: 'UNRATED',
  color: 'var(--text-secondary)',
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
