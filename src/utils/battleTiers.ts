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
    color: 'var(--accent-amber)',
    bg: 'var(--accent-amber-bg)',
    border: 'var(--accent-amber-border)',
  },
  {
    name: 'APEX',
    label: 'APEX',
    minRating: 2000,
    color: 'var(--verdict-wa)',
    bg: 'var(--verdict-wa-bg)',
    border: 'var(--verdict-wa-border)',
  },
  {
    name: 'WARLORD',
    label: 'WARLORD',
    minRating: 1700,
    color: 'var(--accent-purple)',
    bg: 'var(--accent-purple-bg)',
    border: 'var(--accent-purple-border)',
  },
  {
    name: 'ELITE',
    label: 'ELITE',
    minRating: 1400,
    color: 'var(--accent-amber)',
    bg: 'var(--accent-amber-bg)',
    border: 'var(--accent-amber-border)',
  },
  {
    name: 'VANGUARD',
    label: 'VANGUARD',
    minRating: 1100,
    color: 'var(--accent-cyan)',
    bg: 'var(--accent-cyan-bg)',
    border: 'var(--accent-cyan-border)',
  },
  {
    name: 'RECRUIT',
    label: 'RECRUIT',
    minRating: 800,
    color: 'var(--verdict-ac)',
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
