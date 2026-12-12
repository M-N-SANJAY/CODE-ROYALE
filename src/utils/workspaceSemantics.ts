import { Difficulty } from '../types';
import { BattleTierName, getBattleTier } from './battleTiers';

export type WorkspaceSemanticTone = 'easy' | 'info' | 'medium' | 'amber' | 'hard' | 'mythic';

export interface WorkspaceTierStyle {
  name: BattleTierName;
  label: string;
  rating: number;
  tone: WorkspaceSemanticTone;
  toneClass: string;
  dotColor: string;
  isMythic: boolean;
}

const TONE_MAP: Record<BattleTierName, { tone: WorkspaceSemanticTone; dotColor: string; isMythic: boolean }> = {
  RECRUIT: { tone: 'easy', dotColor: 'var(--status-easy)', isMythic: false },
  VANGUARD: { tone: 'info', dotColor: 'var(--accent-blue)', isMythic: false },
  ELITE: { tone: 'medium', dotColor: 'var(--status-medium)', isMythic: false },
  WARLORD: { tone: 'amber', dotColor: 'var(--accent-amber)', isMythic: false },
  APEX: { tone: 'hard', dotColor: 'var(--status-hard)', isMythic: false },
  MYTHIC: { tone: 'mythic', dotColor: 'var(--accent-amber)', isMythic: true },
};

/**
 * Maps a problem's battle tier rating strictly to DESIGN.md semantic tokens
 * (zero purple/cyan, distinct restrained framing for MYTHIC).
 */
export function getWorkspaceTierStyle(rating?: number | null): WorkspaceTierStyle {
  const tier = getBattleTier(rating);
  const resolvedRating = rating ?? 1000;
  const meta = TONE_MAP[tier.name];
  return {
    name: tier.name,
    label: tier.label,
    rating: resolvedRating,
    tone: meta.tone,
    toneClass: `is-${meta.tone}`,
    dotColor: meta.dotColor,
    isMythic: meta.isMythic,
  };
}

export function getWorkspaceDifficultyStyle(diff: Difficulty): {
  label: Difficulty;
  tone: 'easy' | 'medium' | 'hard';
  toneClass: string;
} {
  if (diff === 'Easy') return { label: 'Easy', tone: 'easy', toneClass: 'is-easy' };
  if (diff === 'Medium') return { label: 'Medium', tone: 'medium', toneClass: 'is-medium' };
  return { label: 'Hard', tone: 'hard', toneClass: 'is-hard' };
}

export function formatAcceptanceRate(rate: number): string {
  if (!Number.isFinite(rate)) return '0%';
  return Number.isInteger(rate) ? `${rate}%` : `${rate.toFixed(1)}%`;
}
