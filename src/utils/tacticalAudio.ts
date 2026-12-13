import { useCallback, useSyncExternalStore } from 'react';

const STORAGE_KEY = 'code_royale_tactical_audio';

let audioCtx: AudioContext | null = null;
const listeners = new Set<() => void>();

function readInitialEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

let audioEnabled = readInitialEnabled();

function emitChange(): void {
  listeners.forEach((listener) => {
    try {
      listener();
    } catch {
      // ignore subscriber error
    }
  });
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    if (!audioCtx || audioCtx.state === 'closed') {
      audioCtx = new Ctor();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

export function isTacticalAudioEnabled(): boolean {
  return audioEnabled;
}

export function setTacticalAudioEnabled(enabled: boolean): void {
  if (audioEnabled === enabled) return;
  audioEnabled = enabled;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, enabled ? '1' : '0');
    } catch {
      // ignore storage quota errors
    }
  }
  emitChange();
}

export function toggleTacticalAudio(): boolean {
  const next = !audioEnabled;
  setTacticalAudioEnabled(next);
  if (next) {
    getAudioContext();
    playNodeSelect();
  }
  return next;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): boolean {
  return audioEnabled;
}

function getServerSnapshot(): boolean {
  return false;
}

export function useTacticalAudio(): { enabled: boolean; toggle: () => void } {
  const enabled = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const toggle = useCallback(() => {
    toggleTacticalAudio();
  }, []);
  return { enabled, toggle };
}

/**
 * Crisp 28ms mechanical micro-click detent for node/tab selection.
 */
export function playNodeSelect(): void {
  if (!audioEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1100, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.028);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.036);
  } catch {
    // ignore Web Audio playback failure
  }
}

/**
 * Soft two-step mechanical lock-release tone when a mission, boss, or division unlocks.
 */
export function playMissionUnlock(): void {
  if (!audioEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;

    const step1Osc = ctx.createOscillator();
    const step1Gain = ctx.createGain();
    step1Osc.type = 'sine';
    step1Osc.frequency.setValueAtTime(440, now);
    step1Gain.gain.setValueAtTime(0.075, now);
    step1Gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);
    step1Osc.connect(step1Gain);
    step1Gain.connect(ctx.destination);
    step1Osc.start(now);
    step1Osc.stop(now + 0.055);

    const step2Osc = ctx.createOscillator();
    const step2Gain = ctx.createGain();
    step2Osc.type = 'triangle';
    step2Osc.frequency.setValueAtTime(659.25, now + 0.065);
    step2Gain.gain.setValueAtTime(0.0001, now);
    step2Gain.gain.setValueAtTime(0.09, now + 0.065);
    step2Gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.225);
    step2Osc.connect(step2Gain);
    step2Gain.connect(ctx.destination);
    step2Osc.start(now + 0.065);
    step2Osc.stop(now + 0.235);
  } catch {
    // ignore Web Audio playback failure
  }
}

/**
 * Clean tactical precision triad chime on Accepted (AC) verdict.
 */
export function playAcceptedChime(): void {
  if (!audioEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const notes: Array<{ freq: number; offset: number; duration: number; peak: number }> = [
      { freq: 523.25, offset: 0, duration: 0.22, peak: 0.085 },
      { freq: 659.25, offset: 0.075, duration: 0.24, peak: 0.09 },
      { freq: 783.99, offset: 0.15, duration: 0.28, peak: 0.1 },
      { freq: 1046.5, offset: 0.225, duration: 0.32, peak: 0.065 },
    ];

    for (const note of notes) {
      const start = now + note.offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(note.freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(note.peak, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + note.duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + note.duration + 0.015);
    }
  } catch {
    // ignore Web Audio playback failure
  }
}

/**
 * Restrained low telemetry cue on campaign non-AC verdicts (WA/TLE/RTE/CE/MLE).
 */
export function playCountermeasureCue(): void {
  if (!audioEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(175, now + 0.09);

    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.105);
  } catch {
    // ignore Web Audio playback failure
  }
}
