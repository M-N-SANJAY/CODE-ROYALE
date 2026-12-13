import { useEffect, useRef } from 'react';
import { CampaignSector, CampaignSectorStatus } from '../../types';

export type WarfareTone = 'amber' | 'success' | 'danger' | 'info' | 'neutral';

export type WarfareArcKey =
  | '0_PROLOGUE'
  | '1_ACT1'
  | '2_ACT2'
  | '3_ACT3'
  | '4_VAULT';

export interface WarfareArcMeta {
  key: WarfareArcKey;
  title: string;
  shortTitle: string;
  range: string;
  track: 'INTERVIEW' | 'ACT1' | 'ACT2' | 'ACT3' | 'BLACK_VAULT';
}

export const WARFARE_ARC_GROUPS: Record<WarfareArcKey, WarfareArcMeta> = {
  '0_PROLOGUE': {
    key: '0_PROLOGUE',
    title: 'Prologue & Live-Fire',
    shortTitle: 'Prologue',
    range: 'N00 · ARS',
    track: 'INTERVIEW',
  },
  '1_ACT1': {
    key: '1_ACT1',
    title: 'Act I — Border Breach',
    shortTitle: 'Act I',
    range: 'N01–N09',
    track: 'ACT1',
  },
  '2_ACT2': {
    key: '2_ACT2',
    title: 'Act II — Operation IronCore',
    shortTitle: 'Act II',
    range: 'N10–N22',
    track: 'ACT2',
  },
  '3_ACT3': {
    key: '3_ACT3',
    title: 'Act III — Citadel Zero',
    shortTitle: 'Act III',
    range: 'N23–N29',
    track: 'ACT3',
  },
  '4_VAULT': {
    key: '4_VAULT',
    title: 'Black-Vault Archive',
    shortTitle: 'Black-Vault',
    range: 'V01–V04',
    track: 'BLACK_VAULT',
  },
};

export function getSectorArcKey(sector: CampaignSector): WarfareArcKey {
  if (sector.id === 'ARSENAL' || sector.id === 'N00') return '0_PROLOGUE';
  if (sector.track === 'BLACK_VAULT') return '4_VAULT';
  if (sector.tier === 1) return '1_ACT1';
  if (sector.tier === 2) return '2_ACT2';
  if (sector.tier === 3) return '3_ACT3';
  return '4_VAULT';
}

export interface SectorStatusMeta {
  label: string;
  shortLabel: string;
  tone: WarfareTone;
}

export function isSectorAdvanced(status: CampaignSectorStatus): boolean {
  return status === 'cleared' || status === 'conquered' || status === 'skipped' || status === 'recon';
}

export function getSectorStatusMeta(sector: CampaignSector): SectorStatusMeta {
  switch (sector.status) {
    case 'conquered':
      return { label: 'Conquered', shortLabel: 'Conquered', tone: 'success' };
    case 'cleared':
      return { label: 'Cleared', shortLabel: 'Cleared', tone: 'info' };
    case 'skipped':
      return { label: 'Bypassed', shortLabel: 'Bypassed', tone: 'info' };
    case 'recon':
      return { label: 'Recon Clear', shortLabel: 'Recon', tone: 'info' };
    case 'unlocked':
      return {
        label: sector.isStandalone ? 'Live-Fire' : 'Active',
        shortLabel: sector.isStandalone ? 'Live-Fire' : 'Active',
        tone: 'amber',
      };
    default:
      return { label: 'Locked', shortLabel: 'Locked', tone: 'neutral' };
  }
}

export function getSpeakerTone(speaker: string): WarfareTone {
  const key = speaker.toUpperCase();
  if (key.includes('VANCE')) return 'amber';
  if (key.includes('ARIA')) return 'info';
  if (key.includes('KNOX')) return 'success';
  if (key.includes('ECLIPSE') || key.includes('KANE')) return 'danger';
  return 'neutral';
}

export function getScrollBehavior(): ScrollBehavior {
  if (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return 'auto';
  }
  return 'smooth';
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

function getFocusableElements(container: HTMLElement | null): HTMLElement[] {
  if (!container) return [];
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => el.offsetParent !== null || el === document.activeElement
  );
}

let activeModalLocks = 0;
let savedBodyOverflow: string | null = null;

/**
 * Traps keyboard focus inside an open modal dialog, locks document body scroll,
 * dismisses on Escape, and restores focus to the opener on close.
 */
export function useDialogFocusTrap(
  isOpen: boolean,
  containerRef: React.RefObject<HTMLElement | null>,
  onClose: () => void,
  initialFocusRef?: React.RefObject<HTMLElement | null>
): void {
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const previousActive =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (activeModalLocks === 0) {
      savedBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    activeModalLocks += 1;

    const rafId = window.requestAnimationFrame(() => {
      const container = containerRef.current;
      if (!container) return;
      if (initialFocusRef?.current) {
        initialFocusRef.current.focus();
        return;
      }
      const focusables = getFocusableElements(container);
      if (focusables.length > 0) {
        focusables[0].focus();
      } else {
        container.focus();
      }
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onCloseRef.current();
        return;
      }

      if (e.key !== 'Tab') return;
      const container = containerRef.current;
      if (!container) return;

      const focusables = getFocusableElements(container);
      if (focusables.length === 0) {
        e.preventDefault();
        container.focus();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (e.shiftKey) {
        if (!active || !container.contains(active) || active === first) {
          e.preventDefault();
          last.focus();
        }
      } else if (!active || !container.contains(active) || active === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('keydown', handleKeyDown);
      activeModalLocks = Math.max(0, activeModalLocks - 1);
      if (activeModalLocks === 0) {
        document.body.style.overflow = savedBodyOverflow ?? '';
        savedBodyOverflow = null;
      }
      if (previousActive && previousActive.isConnected) {
        previousActive.focus();
      }
    };
  }, [isOpen, containerRef, initialFocusRef]);
}
