import React from 'react';
import { AlertTriangle, CheckCircle2, Clock, Cpu, Loader2, Terminal, XCircle } from 'lucide-react';
import { SubmissionVerdict } from '../types';

export type VerdictState = SubmissionVerdict | 'EXECUTED' | 'PENDING';

interface VerdictMeta {
  code: string;
  label: string;
  toneClass: string;
  color: string;
  bg: string;
  border: string;
  Icon: React.FC<{ size?: number; strokeWidth?: number; color?: string; className?: string; 'aria-hidden'?: boolean }>;
  spin?: boolean;
}

export function getVerdictMeta(verdict: VerdictState): VerdictMeta {
  switch (verdict) {
    case 'ACCEPTED':
      return {
        code: 'AC',
        label: 'Accepted',
        toneClass: 'is-ac',
        color: 'var(--verdict-ac)',
        bg: 'var(--verdict-ac-bg)',
        border: 'var(--verdict-ac-border)',
        Icon: CheckCircle2,
      };
    case 'EXECUTED':
      return {
        code: 'OK',
        label: 'Executed',
        toneClass: 'is-ac',
        color: 'var(--verdict-ac)',
        bg: 'var(--verdict-ac-bg)',
        border: 'var(--verdict-ac-border)',
        Icon: Terminal,
      };
    case 'WRONG_ANSWER':
      return {
        code: 'WA',
        label: 'Wrong Answer',
        toneClass: 'is-wa',
        color: 'var(--verdict-wa)',
        bg: 'var(--verdict-wa-bg)',
        border: 'var(--verdict-wa-border)',
        Icon: XCircle,
      };
    case 'TIME_LIMIT_EXCEEDED':
      return {
        code: 'TLE',
        label: 'Time Limit Exceeded',
        toneClass: 'is-tle',
        color: 'var(--verdict-tle)',
        bg: 'var(--verdict-tle-bg)',
        border: 'var(--verdict-tle-border)',
        Icon: Clock,
      };
    case 'MEMORY_LIMIT_EXCEEDED':
      return {
        code: 'MLE',
        label: 'Memory Limit Exceeded',
        toneClass: 'is-tle',
        color: 'var(--verdict-tle)',
        bg: 'var(--verdict-tle-bg)',
        border: 'var(--verdict-tle-border)',
        Icon: Cpu,
      };
    case 'COMPILE_ERROR':
      return {
        code: 'CE',
        label: 'Compilation Error',
        toneClass: 'is-ce',
        color: 'var(--accent-amber)',
        bg: 'var(--accent-amber-bg)',
        border: 'var(--accent-amber-border)',
        Icon: AlertTriangle,
      };
    case 'PENDING':
      return {
        code: 'PENDING',
        label: 'Pending',
        toneClass: 'is-pending',
        color: 'var(--accent-blue)',
        bg: 'var(--accent-blue-bg)',
        border: 'var(--accent-blue-border)',
        Icon: Loader2,
        spin: true,
      };
    case 'RUNTIME_ERROR':
    default:
      return {
        code: 'RTE',
        label: 'Runtime Error',
        toneClass: 'is-re',
        color: 'var(--verdict-re)',
        bg: 'var(--verdict-re-bg)',
        border: 'var(--verdict-re-border)',
        Icon: AlertTriangle,
      };
  }
}

interface VerdictBadgeProps {
  verdict: VerdictState;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  compact?: boolean;
}

export const VerdictBadge: React.FC<VerdictBadgeProps> = ({
  verdict,
  size = 'md',
  label,
  compact = false,
}) => {
  const meta = getVerdictMeta(verdict);
  const { Icon } = meta;
  const iconSize = size === 'sm' ? 12 : size === 'lg' ? 16 : 13;
  const displayLabel = label ?? meta.label;

  return (
    <span className={`cr-verdict cr-verdict-${size} ${meta.toneClass}`}>
      <Icon size={iconSize} strokeWidth={1.5} className={meta.spin ? 'cr-spin' : undefined} aria-hidden={true} />
      <span className="cr-verdict-code">{meta.code}</span>
      {!compact && displayLabel !== meta.code && (
        <span>{displayLabel}</span>
      )}
    </span>
  );
};
