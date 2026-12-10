import { Difficulty } from '../types.ts';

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
    color: '#fbbf24',
    bg: 'rgba(251, 191, 36, 0.16)',
    border: 'rgba(251, 191, 36, 0.45)',
  },
  {
    name: 'APEX',
    label: 'APEX',
    minRating: 2000,
    color: '#ef4444',
    bg: 'rgba(239, 68, 68, 0.14)',
    border: 'rgba(239, 68, 68, 0.38)',
  },
  {
    name: 'WARLORD',
    label: 'WARLORD',
    minRating: 1700,
    color: '#a855f7',
    bg: 'rgba(168, 85, 247, 0.14)',
    border: 'rgba(168, 85, 247, 0.38)',
  },
  {
    name: 'ELITE',
    label: 'ELITE',
    minRating: 1400,
    color: '#f59e0b',
    bg: 'rgba(245, 158, 11, 0.14)',
    border: 'rgba(245, 158, 11, 0.38)',
  },
  {
    name: 'VANGUARD',
    label: 'VANGUARD',
    minRating: 1100,
    color: '#06b6d4',
    bg: 'rgba(6, 182, 212, 0.14)',
    border: 'rgba(6, 182, 212, 0.38)',
  },
  {
    name: 'RECRUIT',
    label: 'RECRUIT',
    minRating: 800,
    color: '#10b981',
    bg: 'rgba(16, 185, 129, 0.14)',
    border: 'rgba(16, 185, 129, 0.38)',
  },
];

export function getBattleTier(rating?: number | null): BattleTierMeta {
  const r = rating ?? 1000;
  for (const tier of BATTLE_TIERS) {
    if (r >= tier.minRating) return tier;
  }
  return BATTLE_TIERS[BATTLE_TIERS.length - 1];
}

export function difficultyFromRating(rating: number): Difficulty {
  if (rating < 1300) return 'Easy';
  if (rating < 1900) return 'Medium';
  return 'Hard';
}
