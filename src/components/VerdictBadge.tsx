import React from 'react';
import { AlertTriangle, CheckCircle2, Clock, Cpu, Terminal, XCircle } from 'lucide-react';
import { SubmissionVerdict } from '../types';

interface VerdictMeta {
  label: string;
  color: string;
  bg: string;
  border: string;
  Icon: React.FC<{ size?: number; color?: string }>;
}

export function getVerdictMeta(verdict: SubmissionVerdict | 'EXECUTED'): VerdictMeta {
  switch (verdict) {
    case 'ACCEPTED':
      return {
        label: 'Accepted',
        color: 'var(--verdict-ac)',
        bg: 'var(--verdict-ac-bg)',
        border: 'var(--verdict-ac-border)',
        Icon: CheckCircle2,
      };
    case 'EXECUTED':
      return {
        label: 'Executed',
        color: 'var(--verdict-ac)',
        bg: 'var(--verdict-ac-bg)',
        border: 'var(--verdict-ac-border)',
        Icon: Terminal,
      };
    case 'WRONG_ANSWER':
      return {
        label: 'Wrong Answer',
        color: 'var(--verdict-wa)',
        bg: 'var(--verdict-wa-bg)',
        border: 'var(--verdict-wa-border)',
        Icon: XCircle,
      };
    case 'TIME_LIMIT_EXCEEDED':
      return {
        label: 'Time Limit Exceeded',
        color: 'var(--verdict-tle)',
        bg: 'var(--verdict-tle-bg)',
        border: 'var(--verdict-tle-border)',
        Icon: Clock,
      };
    case 'MEMORY_LIMIT_EXCEEDED':
      return {
        label: 'Memory Limit Exceeded',
        color: 'var(--verdict-tle)',
        bg: 'var(--verdict-tle-bg)',
        border: 'var(--verdict-tle-border)',
        Icon: Cpu,
      };
    case 'COMPILE_ERROR':
      return {
        label: 'Compilation Error',
        color: 'var(--verdict-ce)',
        bg: 'var(--verdict-ce-bg)',
        border: 'var(--verdict-ce-border)',
        Icon: AlertTriangle,
      };
    case 'RUNTIME_ERROR':
    default:
      return {
        label: 'Runtime Error',
        color: 'var(--verdict-re)',
        bg: 'var(--verdict-re-bg)',
        border: 'var(--verdict-re-border)',
        Icon: AlertTriangle,
      };
  }
}

interface VerdictBadgeProps {
  verdict: SubmissionVerdict | 'EXECUTED';
  size?: 'sm' | 'md' | 'lg';
}

export const VerdictBadge: React.FC<VerdictBadgeProps> = ({ verdict, size = 'md' }) => {
  const meta = getVerdictMeta(verdict);
  const { Icon } = meta;
  const fontSize = size === 'sm' ? '11px' : size === 'lg' ? '16px' : '12.5px';
  const padding = size === 'sm' ? '2px 8px' : size === 'lg' ? '6px 14px' : '4px 10px';
  const iconSize = size === 'sm' ? 12 : size === 'lg' ? 18 : 14;

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding,
        borderRadius: '999px',
        fontSize,
        fontWeight: 700,
        color: meta.color,
        background: meta.bg,
        border: `1px solid ${meta.border}`,
      }}
    >
      <Icon size={iconSize} color={meta.color} />
      {meta.label}
    </span>
  );
};
