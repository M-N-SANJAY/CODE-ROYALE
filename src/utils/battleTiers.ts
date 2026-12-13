import { Difficulty } from '../types';

export type BattleTierName = 'RECRUIT' | 'VANGUARD' | 'ELITE' | 'WARLORD' | 'APEX' | 'MYTHIC';

export interface BattleTierMeta {
  name: BattleTierName;
  label: string;
  minRating: number;
  color: string;
  bg: string;
  border: string;
}

export const BATTLE_TIERS: BattleTierMeta[] = [
  {
    name: 'MYTHIC',
    label: 'MYTHIC',
    minRating: 2400,
    color: 'var(--text-primary)',
    bg: 'var(--bg-tertiary)',
    border: 'var(--accent-amber-border)',
  },
  {
    name: 'APEX',
    label: 'APEX',
    minRating: 2000,
    color: 'var(--verdict-wa-text)',
    bg: 'var(--verdict-wa-bg)',
    border: 'var(--verdict-wa-border)',
  },
  {
    name: 'WARLORD',
    label: 'WARLORD',
    minRating: 1700,
    color: 'var(--accent-amber-text)',
    bg: 'var(--accent-amber-bg)',
    border: 'var(--accent-amber-border)',
  },
  {
    name: 'ELITE',
    label: 'ELITE',
    minRating: 1400,
    color: 'var(--verdict-tle-text)',
    bg: 'var(--verdict-tle-bg)',
    border: 'var(--verdict-tle-border)',
  },
  {
    name: 'VANGUARD',
    label: 'VANGUARD',
    minRating: 1100,
    color: 'var(--accent-blue-text)',
    bg: 'var(--accent-blue-bg)',
    border: 'var(--accent-blue-border)',
  },
  {
    name: 'RECRUIT',
    label: 'RECRUIT',
    minRating: 800,
    color: 'var(--verdict-ac-text)',
    bg: 'var(--verdict-ac-bg)',
    border: 'var(--verdict-ac-border)',
  },
];

export function getBattleTier(rating?: number | null): BattleTierMeta {
  const r = rating ?? 1000;
  for (const tier of BATTLE_TIERS) {
    if (r >= tier.minRating) return tier;
  }
  return BATTLE_TIERS[BATTLE_TIERS.length - 1];
}

export function defaultRatingForDifficulty(diff: Difficulty): number {
  if (diff === 'Easy') return 950;
  if (diff === 'Medium') return 1500;
  return 2050;
}
