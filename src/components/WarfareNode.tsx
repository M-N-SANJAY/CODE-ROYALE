import React, { useCallback, useId, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Check, CircleDot, Link2, Lock, ShieldCheck, Skull, type LucideIcon } from 'lucide-react';
import type { CampaignSectorStatus } from '../types';

/* ============================================================================
 * WarfareNode — backlit, 3D-beveled SVG military installation for the
 * Tactical Warfare battlefield map. Renders as an SVG <g> centred on (x, y),
 * so it composes directly inside a parent <svg> canvas.
 *
 * Theater identity (resolved from sector id, overridable via `theater`):
 *   ACT1    N00–N09  Emerald & Amber   hex bunker · reactor core · radar dish
 *   ACT2    N10–N22  Cobalt Cyan/Steel octagonal turret · core ring · orbit pips
 *   ACT3    N23–N29  Crimson & Magma   star-fort citadel · warning strobes
 *   VAULT   V01–V04  Violet & Gold     diamond monolith · counter-rotating rings
 *   ARSENAL ARS      Gold / Amber      live-fire range · crosshairs
 *
 * Center icon mapping mirrors the WarfareCampaign division rail (1.5 stroke):
 *   conquered → ShieldCheck · cleared/skipped/recon → Check · locked → Lock
 *   unlocked → CircleDot (Skull when the sector itself is a boss sector)
 * ========================================================================== */

export type WarfareTheater = 'ACT1' | 'ACT2' | 'ACT3' | 'VAULT' | 'ARSENAL';

interface TheaterPalette {
  /** Primary theater hue (core, plate tint). */
  core: string;
  /** Hot white-tinted core center. */
  coreHi: string;
  /** Bright rim / icon tone. */
  rim: string;
  /** Secondary theater hue (hazard, steel, gold, magma). */
  accent: string;
  /** Deep plate base. */
  deep: string;
}

export const WARFARE_THEATER_PALETTES: Record<WarfareTheater, TheaterPalette> = {
  ACT1: { core: '#10b981', coreHi: '#d1fae5', rim: '#34d399', accent: '#f59e0b', deep: '#03261a' },
  ACT2: { core: '#06b6d4', coreHi: '#cffafe', rim: '#38bdf8', accent: '#94a3b8', deep: '#03202d' },
  ACT3: { core: '#ef4444', coreHi: '#fed7aa', rim: '#f87171', accent: '#f97316', deep: '#2a0606' },
  VAULT: { core: '#8b5cf6', coreHi: '#ede9fe', rim: '#a78bfa', accent: '#fbbf24', deep: '#170a33' },
  ARSENAL: { core: '#f59e0b', coreHi: '#fef3c7', rim: '#fbbf24', accent: '#fcd34d', deep: '#271802' },
};

const SECURED_TEAL = '#2dd4bf';
const RECON_BLUE = '#60a5fa';
const BOSS_CRIMSON = '#ef4444';
const BOSS_AMBER = '#f59e0b';
const JOINT_AMBER = '#f59e0b';
const LOCK_GRAPHITE = '#a1a1aa';
const CONQUERED_GOLD = '#fcd34d';
const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function resolveWarfareTheater(sectorId: string): WarfareTheater {
  const key = sectorId.trim().toUpperCase();
  if (key.startsWith('ARS')) return 'ARSENAL';
  if (/^V\d+/.test(key)) return 'VAULT';
  const match = key.match(/^N(\d+)/);
  if (match) {
    const n = parseInt(match[1], 10);
    if (n <= 9) return 'ACT1';
    if (n <= 22) return 'ACT2';
    return 'ACT3';
  }
  return 'ACT1';
}

export function getWarfareNodeIcon(status: CampaignSectorStatus, isBoss = false): LucideIcon {
  if (status === 'conquered') return ShieldCheck;
  if (status === 'cleared' || status === 'skipped' || status === 'recon') return Check;
  if (status === 'locked') return Lock;
  return isBoss ? Skull : CircleDot;
}

export interface WarfareNodeProps {
  /** Sector id (`N00`–`N29`, `V01`–`V04`, `ARS`…). Drives theater identity. */
  id: string;
  /** Display code under the installation; defaults to `id`. */
  code?: string;
  /** Accessible name suffix, e.g. the agent / division name. */
  label?: string;
  status: CampaignSectorStatus;
  selected?: boolean;
  /** Sector itself is a boss citadel. */
  isBoss?: boolean;
  /** Sector carries a joint operation (cross-sector dependency). */
  isJointOp?: boolean;
  /** Center X in parent SVG user units. */
  x?: number;
  /** Center Y in parent SVG user units. */
  y?: number;
  /** Installation footprint in px (default 72). */
  size?: number;
  /** Override theater resolution (e.g. standalone Arsenal sectors). */
  theater?: WarfareTheater;
  /** Render the code label beneath the node. */
  showLabel?: boolean;
  /** Fade the node (e.g. outside the active track filter). */
  dimmed?: boolean;
  onSelect?: (id: string) => void;
  onHoverChange?: (id: string, hovered: boolean) => void;
  className?: string;
}

/* ------------------------------- geometry -------------------------------- */

const r2 = (n: number) => Math.round(n * 100) / 100;

function polyVerts(n: number, r: number, rotDeg: number): Array<[number, number]> {
  return Array.from({ length: n }, (_, i) => {
    const a = ((rotDeg + (i * 360) / n) * Math.PI) / 180;
    return [r2(r * Math.cos(a)), r2(r * Math.sin(a))] as [number, number];
  });
}

const toPoints = (pts: Array<[number, number]>) => pts.map(([px, py]) => `${px},${py}`).join(' ');

/** Star-fort citadel outline (bastions at each corner), in 100-unit art space. */
const CITADEL_OUTLINE: Array<[number, number]> = [
  [-32, -32], [-12, -28], [-12, -22], [12, -22], [12, -28], [32, -32],
  [28, -12], [22, -12], [22, 12], [28, 12], [32, 32], [12, 28],
  [12, 22], [-12, 22], [-12, 28], [-32, 32], [-28, 12], [-22, 12],
  [-22, -12], [-28, -12],
];
const CITADEL_SCALE = 1.08;

type FrameAttrs = Pick<
  React.SVGAttributes<SVGElement>,
  | 'fill'
  | 'stroke'
  | 'strokeWidth'
  | 'strokeOpacity'
  | 'fillOpacity'
  | 'opacity'
  | 'strokeLinejoin'
  | 'strokeDasharray'
  | 'filter'
>;

/** The installation's outer silhouette for a theater, uniformly scaled by `s`. */
function frameShape(theater: WarfareTheater, s: number, attrs: FrameAttrs): React.ReactElement {
  switch (theater) {
    case 'ACT1':
      return <polygon points={toPoints(polyVerts(6, 38 * s, 0))} {...attrs} />;
    case 'ACT2':
      return <polygon points={toPoints(polyVerts(8, 38 * s, 22.5))} {...attrs} />;
    case 'ACT3':
      return (
        <polygon
          points={toPoints(CITADEL_OUTLINE.map(([px, py]) => [r2(px * CITADEL_SCALE * s), r2(py * CITADEL_SCALE * s)]))}
          {...attrs}
        />
      );
    case 'VAULT':
      return <polygon points={toPoints(polyVerts(4, 42 * s, -90))} {...attrs} />;
    case 'ARSENAL':
    default:
      return <circle r={36 * s} {...attrs} />;
  }
}

/* ------------------------------ SMIL helpers ------------------------------ */

const Spin: React.FC<{ dur: number; reverse?: boolean }> = ({ dur, reverse }) => (
  <animateTransform
    attributeName="transform"
    type="rotate"
    from="0 0 0"
    to={`${reverse ? -360 : 360} 0 0`}
    dur={`${dur}s`}
    repeatCount="indefinite"
  />
);

const Blink: React.FC<{ dur: number; begin?: number; values?: string }> = ({ dur, begin = 0, values = '1;0.18;1' }) => (
  <animate attributeName="opacity" values={values} dur={`${dur}s`} begin={`${begin}s`} repeatCount="indefinite" />
);

/* --------------------------- theater detailing ---------------------------- */

interface DetailCtx {
  theater: WarfareTheater;
  pal: TheaterPalette;
  ids: Record<'sweep' | 'gold' | 'glow', string>;
  locked: boolean;
  /** Live animated subsystems (unlocked / cleared). */
  live: boolean;
}

function TheaterDetail({ theater, pal, ids, locked, live }: DetailCtx) {
  const lineOpacity = locked ? 0.32 : 0.72;

  switch (theater) {
    /* ---- Act I: armored hex bunker, amber hazard skirt, radar dish ---- */
    case 'ACT1': {
      const rivets = polyVerts(6, 33, 0);
      return (
        <g>
          <polygon points={toPoints(polyVerts(6, 29, 0))} fill="none" stroke={pal.rim} strokeOpacity={lineOpacity} strokeWidth={1.1} />
          {rivets.map(([vx, vy], i) => (
            <circle key={i} cx={vx} cy={vy} r={1.5} fill="#9ca3af" fillOpacity={locked ? 0.35 : 0.6} />
          ))}
          <g stroke={pal.accent} strokeWidth={1.8} strokeLinecap="square" opacity={locked ? 0.3 : 0.85}>
            {[-12, -7, -2, 3, 8].map((hx) => (
              <line key={hx} x1={hx} y1={31} x2={hx + 3} y2={26.6} />
            ))}
          </g>
          <g opacity={locked ? 0.35 : 1}>
            {live && <path d="M0 0 L-10.8 -20.3 A23 23 0 0 1 0 -23 Z" fill={`url(#${ids.sweep})`} />}
            <line x1={0} y1={0} x2={0} y2={-22} stroke={pal.rim} strokeWidth={1.2} strokeLinecap="round" />
            <path d="M-5.5 -25 Q0 -19.5 5.5 -25" fill="none" stroke={pal.accent} strokeWidth={1.6} strokeLinecap="round" />
            <circle cx={0} cy={-22.6} r={1.1} fill={pal.coreHi} />
            {live && <Spin dur={6} />}
          </g>
        </g>
      );
    }

    /* ---- Act II: octagonal turret housing, steel seams, orbiting pips ---- */
    case 'ACT2': {
      const seams = polyVerts(8, 1, 22.5);
      const pips = polyVerts(3, 26, -90);
      return (
        <g>
          <polygon points={toPoints(polyVerts(8, 29, 22.5))} fill="none" stroke={pal.rim} strokeOpacity={lineOpacity} strokeWidth={1.1} />
          <g stroke={pal.accent} strokeOpacity={locked ? 0.28 : 0.55} strokeWidth={1}>
            {seams.map(([ux, uy], i) => (
              <line key={i} x1={r2(ux * 30)} y1={r2(uy * 30)} x2={r2(ux * 36)} y2={r2(uy * 36)} />
            ))}
          </g>
          <circle r={18} fill="none" stroke={pal.core} strokeWidth={2.4} strokeDasharray="7.6 3.7" opacity={locked ? 0.35 : 0.9}>
            {live && <Spin dur={20} reverse />}
          </circle>
          <g opacity={locked ? 0.35 : 1}>
            {pips.map(([px, py], i) => (
              <circle key={i} cx={px} cy={py} r={2.3} fill={pal.coreHi} stroke={pal.core} strokeWidth={0.8} filter={locked ? undefined : `url(#${ids.glow})`} />
            ))}
            {live && <Spin dur={9} />}
          </g>
        </g>
      );
    }

    /* ---- Act III: black-site citadel, magma ring, corner warning strobes ---- */
    case 'ACT3': {
      const keep: Array<[number, number]> = [
        [-17, -21], [17, -21], [21, -17], [21, 17], [17, 21], [-17, 21], [-21, 17], [-21, -17],
      ];
      const strobes: Array<[number, number]> = [[-29, -29], [29, -29], [29, 29], [-29, 29]];
      return (
        <g>
          <polygon points={toPoints(keep)} fill="none" stroke={pal.rim} strokeOpacity={lineOpacity} strokeWidth={1.1} />
          <circle r={16.5} fill="none" stroke={pal.accent} strokeWidth={1.6} strokeDasharray="2.2 2.6" opacity={locked ? 0.3 : 0.85}>
            {live && <Spin dur={14} reverse />}
          </circle>
          {strobes.map(([sx, sy], i) => (
            <g key={i} transform={`translate(${sx} ${sy})`}>
              {!locked && (
                <circle r={5} fill={pal.core} fillOpacity={0.28}>
                  {live && <Blink dur={1.6} begin={i * 0.4} values="0.9;0;0.9" />}
                </circle>
              )}
              <circle r={2.3} fill={locked ? '#3f3f46' : pal.core} stroke={locked ? pal.core : pal.coreHi} strokeOpacity={locked ? 0.45 : 0.8} strokeWidth={0.8}>
                {live && <Blink dur={1.6} begin={i * 0.4} />}
              </circle>
            </g>
          ))}
        </g>
      );
    }

    /* ---- Black-Vault: diamond containment monolith, counter-rotating rings ---- */
    case 'VAULT': {
      const caps = polyVerts(4, 42, -90);
      return (
        <g>
          <polygon points={toPoints(polyVerts(4, 27, -90))} fill="none" stroke={pal.rim} strokeOpacity={lineOpacity} strokeWidth={1.1} />
          {caps.map(([cx, cy], i) => (
            <polygon
              key={i}
              transform={`translate(${cx} ${cy})`}
              points={toPoints(polyVerts(4, 3.4, -90))}
              fill={`url(#${ids.gold})`}
              opacity={locked ? 0.45 : 1}
            />
          ))}
          <circle r={21} fill="none" stroke={pal.core} strokeWidth={1.6} strokeDasharray="12 4.5" opacity={locked ? 0.35 : 0.9}>
            {live && <Spin dur={12} />}
          </circle>
          <circle r={16} fill="none" stroke={pal.accent} strokeWidth={1.3} strokeDasharray="3 3" opacity={locked ? 0.3 : 0.85}>
            {live && <Spin dur={8} reverse />}
          </circle>
        </g>
      );
    }

    /* ---- Arsenal: live-fire range with crosshairs ---- */
    case 'ARSENAL':
    default: {
      const ticks = Array.from({ length: 12 }, (_, i) => i * 30);
      return (
        <g>
          <circle r={27} fill="none" stroke={pal.core} strokeOpacity={locked ? 0.3 : 0.6} strokeWidth={1.1} />
          <circle r={20} fill="none" stroke={pal.rim} strokeOpacity={locked ? 0.25 : 0.55} strokeWidth={1} strokeDasharray="4 3">
            {live && <Spin dur={16} />}
          </circle>
          <g stroke={pal.accent} strokeOpacity={locked ? 0.3 : 0.7} strokeLinecap="round">
            {ticks.map((deg) => {
              const a = (deg * Math.PI) / 180;
              const major = deg % 90 === 0;
              const r0 = major ? 29.5 : 31;
              return (
                <line
                  key={deg}
                  x1={r2(r0 * Math.cos(a))}
                  y1={r2(r0 * Math.sin(a))}
                  x2={r2(34 * Math.cos(a))}
                  y2={r2(34 * Math.sin(a))}
                  strokeWidth={major ? 1.4 : 0.9}
                />
              );
            })}
          </g>
          <g stroke={pal.accent} strokeWidth={1.4} strokeLinecap="round" opacity={locked ? 0.35 : 0.9}>
            <line x1={0} y1={-26} x2={0} y2={-15} />
            <line x1={0} y1={15} x2={0} y2={26} />
            <line x1={-26} y1={0} x2={-15} y2={0} />
            <line x1={15} y1={0} x2={26} y2={0} />
          </g>
        </g>
      );
    }
  }
}

/* ------------------------------- component -------------------------------- */

const WarfareNodeImpl: React.FC<WarfareNodeProps> = ({
  id,
  code,
  label,
  status,
  selected = false,
  isBoss = false,
  isJointOp = false,
  x = 0,
  y = 0,
  size = 72,
  theater: theaterOverride,
  showLabel = true,
  dimmed = false,
  onSelect,
  onHoverChange,
  className,
}) => {
  const reduce = Boolean(useReducedMotion());
  const rawId = useId();
  const uid = useMemo(() => `wfn-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`, [rawId]);
  const [hovered, setHovered] = useState(false);
  const [focusVisible, setFocusVisible] = useState(false);

  const theater = theaterOverride ?? resolveWarfareTheater(id);
  const pal = WARFARE_THEATER_PALETTES[theater];

  const locked = status === 'locked';
  const unlocked = status === 'unlocked';
  const cleared = status === 'cleared';
  const skipped = status === 'skipped' || status === 'recon';
  const conquered = status === 'conquered';
  const live = !reduce && (unlocked || cleared);

  const ids = {
    ambient: `${uid}-ambient`,
    metal: `${uid}-metal`,
    bevel: `${uid}-bevel`,
    hl: `${uid}-hl`,
    plate: `${uid}-plate`,
    core: `${uid}-core`,
    gold: `${uid}-gold`,
    sheen: `${uid}-sheen`,
    sweep: `${uid}-sweep`,
    glow: `${uid}-glow`,
    shadow: `${uid}-shadow`,
  };

  const k = size / 100;
  const Icon = getWarfareNodeIcon(status, isBoss);
  const iconPx = Math.max(10, Math.round(size * 0.19));
  const iconColor = locked
    ? LOCK_GRAPHITE
    : conquered
    ? CONQUERED_GOLD
    : cleared
    ? '#5eead4'
    : skipped
    ? '#93c5fd'
    : isBoss
    ? '#f87171'
    : pal.rim;

  const ambientBase = locked ? 0.14 : conquered ? 0.42 : unlocked ? 0.5 : cleared ? 0.38 : 0.24;
  const ambientOpacity = Math.min(0.8, ambientBase + (hovered ? 0.16 : 0));
  const metalStops = locked ? ['#262a33', '#15171d', '#0a0b0e'] : ['#3b414d', '#1f232b', '#0e1015'];

  const statusText = locked
    ? 'locked'
    : conquered
    ? 'conquered'
    : cleared
    ? 'core operations cleared, boss pending'
    : skipped
    ? status === 'recon'
      ? 'recon'
      : 'skipped'
    : 'unlocked';
  const ariaLabel = [
    `${code ?? id}${label ? ` ${label}` : ''}`,
    statusText,
    isBoss ? 'boss sector' : null,
    isJointOp ? 'joint operation' : null,
  ]
    .filter(Boolean)
    .join(', ');

  const handleActivate = useCallback(() => onSelect?.(id), [onSelect, id]);
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<SVGGElement>) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onSelect?.(id);
      }
    },
    [onSelect, id]
  );
  const setHover = (next: boolean) => {
    setHovered(next);
    onHoverChange?.(id, next);
  };

  // Pixel-space geometry for crisp overlays (brackets, badges, icons).
  const bracketHalf = size / 2 + 6;
  const bracketArm = Math.round(size * 0.17);
  const badgeOffset = size * 0.35;
  const badgeR = Math.max(7, size * 0.12);
  const badgeIcon = Math.max(9, Math.round(size * 0.15));
  const coreDiscR = 13;

  // Chevron placement on diagonals (art space), pointing inward.
  const chevronAngles = [45, 135, 225, 315];

  return (
    <g
      transform={`translate(${x} ${y})`}
      className={className}
      role="button"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-pressed={selected}
      data-sector-id={id}
      data-status={status}
      data-theater={theater}
      onClick={handleActivate}
      onKeyDown={handleKeyDown}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={(e) => {
        let visible = true;
        try {
          visible = e.currentTarget.matches(':focus-visible');
        } catch {
          /* older engines: treat as visible */
        }
        setFocusVisible(visible);
      }}
      onBlur={() => setFocusVisible(false)}
      style={{
        cursor: onSelect ? 'pointer' : 'default',
        outline: 'none',
        opacity: dimmed ? 0.38 : 1,
        transition: 'opacity 150ms cubic-bezier(0.2, 0, 0, 1)',
      }}
    >
      <defs>
        <radialGradient id={ids.ambient}>
          <stop offset="0%" stopColor={conquered ? CONQUERED_GOLD : pal.core} stopOpacity={0.55} />
          <stop offset="55%" stopColor={conquered ? CONQUERED_GOLD : pal.core} stopOpacity={0.16} />
          <stop offset="100%" stopColor={pal.core} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={ids.metal} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={metalStops[0]} />
          <stop offset="55%" stopColor={metalStops[1]} />
          <stop offset="100%" stopColor={metalStops[2]} />
        </linearGradient>
        <linearGradient id={ids.bevel} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9aa3b2" />
          <stop offset="48%" stopColor="#3a3f4a" />
          <stop offset="100%" stopColor="#07080a" />
        </linearGradient>
        <linearGradient id={ids.hl} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity={locked ? 0.18 : 0.32} />
          <stop offset="50%" stopColor="#ffffff" stopOpacity={0} />
        </linearGradient>
        <radialGradient id={ids.plate} cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor={pal.core} stopOpacity={locked ? 0.16 : 0.36} />
          <stop offset="65%" stopColor={pal.deep} />
          <stop offset="100%" stopColor="#050608" />
        </radialGradient>
        <radialGradient id={ids.core}>
          <stop offset="0%" stopColor={pal.coreHi} />
          <stop offset="62%" stopColor={pal.core} stopOpacity={0.95} />
          <stop offset="100%" stopColor={pal.core} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={ids.gold} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>
        <linearGradient id={ids.sheen} x1="0" y1="0" x2="1" y2="1">
          <stop offset="28%" stopColor="#ffffff" stopOpacity={0} />
          <stop offset="44%" stopColor="#fff7d6" stopOpacity={0.16} />
          <stop offset="60%" stopColor="#ffffff" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={ids.sweep} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={pal.core} stopOpacity={0} />
          <stop offset="100%" stopColor={pal.core} stopOpacity={0.5} />
        </linearGradient>
        <filter id={ids.glow} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="2.4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id={ids.shadow} x="-40%" y="-40%" width="180%" height="190%">
          <feDropShadow dx="0" dy="3" stdDeviation="2.6" floodColor="#000000" floodOpacity="0.6" />
        </filter>
      </defs>

      {/* Hit target */}
      <circle r={size / 2 + 8} fill="transparent" />

      {/* ===================== Art layer (100-unit space) ===================== */}
      <g transform={`scale(${k})`} pointerEvents="none" aria-hidden="true">
        {/* Ambient backlight */}
        <circle
          r={50}
          fill={`url(#${ids.ambient})`}
          opacity={ambientOpacity}
          style={{ transition: 'opacity 150ms cubic-bezier(0.2, 0, 0, 1)' }}
        />

        {/* Unlocked: rotating segmented targeting ring */}
        {unlocked && (
          <g opacity={0.8}>
            <circle r={46} fill="none" stroke={isBoss ? BOSS_CRIMSON : pal.rim} strokeWidth={1.6} strokeDasharray="15.5 8.6" />
            {live && <Spin dur={18} />}
          </g>
        )}
        {unlocked && isBoss && (
          <circle r={49.5} fill="none" stroke={BOSS_CRIMSON} strokeOpacity={0.5} strokeWidth={0.9} strokeDasharray="2.5 4" />
        )}

        {/* Cleared / skipped: secured perimeter */}
        {(cleared || skipped) && (
          <g>
            <circle r={46} fill="none" stroke={cleared ? SECURED_TEAL : RECON_BLUE} strokeOpacity={0.85} strokeWidth={1.7} />
            <circle r={42.5} fill="none" stroke={cleared ? SECURED_TEAL : RECON_BLUE} strokeOpacity={0.4} strokeWidth={0.9} strokeDasharray="3 3" />
          </g>
        )}

        {/* Outer armor shell */}
        {frameShape(theater, 1, {
          fill: `url(#${ids.metal})`,
          stroke: conquered ? `url(#${ids.gold})` : `url(#${ids.bevel})`,
          strokeWidth: conquered ? 2.8 : 2,
          strokeLinejoin: 'round',
          filter: `url(#${ids.shadow})`,
        })}
        {/* Top bevel highlight */}
        {frameShape(theater, 0.955, { fill: 'none', stroke: `url(#${ids.hl})`, strokeWidth: 1.2, strokeLinejoin: 'round' })}

        {/* Inner theater plate */}
        {frameShape(theater, 0.8, {
          fill: `url(#${ids.plate})`,
          stroke: conquered ? CONQUERED_GOLD : pal.core,
          strokeOpacity: locked ? 0.32 : 0.7,
          strokeWidth: 1,
          strokeLinejoin: 'round',
        })}

        <TheaterDetail theater={theater} pal={pal} ids={ids} locked={locked} live={live} />

        {/* Reactor core glow */}
        <circle r={20} fill={`url(#${ids.core})`} opacity={locked ? 0.32 : 1} filter={`url(#${ids.glow})`}>
          {live && unlocked && <Blink dur={2.8} values="0.82;1;0.82" />}
        </circle>
        {/* Icon housing */}
        <circle
          r={coreDiscR}
          fill="#0a0b0f"
          fillOpacity={0.9}
          stroke={locked ? '#71717a' : conquered ? CONQUERED_GOLD : pal.rim}
          strokeOpacity={locked ? 0.7 : 0.85}
          strokeWidth={1.3}
        />

        {/* Conquered: gold trim, command chevrons, metallic sheen */}
        {conquered && (
          <g>
            {frameShape(theater, 0.89, {
              fill: 'none',
              stroke: `url(#${ids.gold})`,
              strokeWidth: 0.9,
              strokeOpacity: 0.75,
              strokeLinejoin: 'round',
            })}
            {frameShape(theater, 1, { fill: `url(#${ids.sheen})` })}
            <g fill="none" stroke={`url(#${ids.gold})`} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              {chevronAngles.map((deg) => (
                <g key={deg} transform={`rotate(${deg}) translate(47 0) rotate(-90)`}>
                  <path d="M-4.5 2.5 L0 -2 L4.5 2.5" />
                  <path d="M-4.5 6.5 L0 2 L4.5 6.5" strokeOpacity={0.55} />
                </g>
              ))}
            </g>
          </g>
        )}

        {/* Cleared: Boss-alert beacon */}
        {cleared && (
          <g transform="translate(31 -34)">
            <circle r={6} fill="none" stroke={BOSS_AMBER} strokeWidth={1.4} opacity={reduce ? 0.6 : 0.9}>
              {!reduce && (
                <>
                  <animate attributeName="r" values="5;12" dur="1.6s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.9;0" dur="1.6s" repeatCount="indefinite" />
                </>
              )}
            </circle>
            <circle r={5.4} fill="#1a0505" stroke={BOSS_CRIMSON} strokeWidth={1.4} />
            <circle r={2.7} fill={BOSS_CRIMSON} filter={`url(#${ids.glow})`}>
              {!reduce && <Blink dur={1.6} values="1;0.4;1" />}
            </circle>
          </g>
        )}
      </g>

      {/* ===================== Pixel layer (crisp overlays) ===================== */}
      <g pointerEvents="none" aria-hidden="true">
        <Icon
          x={-iconPx / 2}
          y={-iconPx / 2}
          size={iconPx}
          strokeWidth={1.5}
          color={iconColor}
          aria-hidden="true"
          focusable="false"
        />

        {isJointOp && (
          <g transform={`translate(${r2(badgeOffset)} ${r2(badgeOffset)})`}>
            <circle r={badgeR} fill="#0a0b0f" stroke={JOINT_AMBER} strokeWidth={1.2} />
            <Link2 x={-badgeIcon / 2} y={-badgeIcon / 2} size={badgeIcon} strokeWidth={1.5} color={JOINT_AMBER} aria-hidden="true" focusable="false" />
          </g>
        )}
        {isBoss && !unlocked && (
          <g transform={`translate(${r2(-badgeOffset)} ${r2(badgeOffset)})`}>
            <circle r={badgeR} fill="#0a0b0f" stroke={locked ? '#7f1d1d' : BOSS_CRIMSON} strokeWidth={1.2} />
            <Skull
              x={-badgeIcon / 2}
              y={-badgeIcon / 2}
              size={badgeIcon}
              strokeWidth={1.5}
              color={locked ? '#b91c1c' : '#f87171'}
              aria-hidden="true"
              focusable="false"
            />
          </g>
        )}

        {/* Selected: [ ] target lock-on brackets */}
        {selected && (
          <motion.g
            key="lock-on"
            initial={reduce ? false : { opacity: 0, scale: 1.35 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reduce ? 0 : 0.24, ease: EASE_OUT_EXPO }}
          >
            <g
              fill="none"
              stroke="var(--border-focus, #f59e0b)"
              strokeWidth={1.5}
              strokeLinecap="square"
              shapeRendering="crispEdges"
            >
              <path d={`M${-bracketHalf} ${-bracketHalf + bracketArm} V${-bracketHalf} H${-bracketHalf + bracketArm}`} />
              <path d={`M${bracketHalf - bracketArm} ${-bracketHalf} H${bracketHalf} V${-bracketHalf + bracketArm}`} />
              <path d={`M${bracketHalf} ${bracketHalf - bracketArm} V${bracketHalf} H${bracketHalf - bracketArm}`} />
              <path d={`M${-bracketHalf + bracketArm} ${bracketHalf} H${-bracketHalf} V${bracketHalf - bracketArm}`} />
              {!reduce && (
                <animateTransform
                  attributeName="transform"
                  type="scale"
                  values="1;0.95;1"
                  dur="1.8s"
                  repeatCount="indefinite"
                />
              )}
            </g>
          </motion.g>
        )}

        {focusVisible && (
          <circle r={bracketHalf + 5} fill="none" stroke="var(--border-focus, #f59e0b)" strokeWidth={2} />
        )}

        {showLabel && (
          <text
            y={size / 2 + (selected ? 22 : 17)}
            textAnchor="middle"
            dominantBaseline="hanging"
            fontFamily="var(--font-mono)"
            fontSize={11}
            fontWeight={600}
            fill={locked ? 'var(--text-secondary)' : 'var(--text-primary)'}
            stroke="var(--bg-app)"
            strokeWidth={3}
            strokeLinejoin="round"
            style={{ paintOrder: 'stroke', fontVariantNumeric: 'tabular-nums' }}
          >
            {code ?? id}
          </text>
        )}
      </g>
    </g>
  );
};

export const WarfareNode = React.memo(WarfareNodeImpl);
WarfareNode.displayName = 'WarfareNode';

/** Standalone wrapper for use outside an SVG canvas (legends, briefings, rails). */
export const WarfareNodeGlyph: React.FC<
  Omit<WarfareNodeProps, 'x' | 'y'> & { padding?: number }
> = ({ size = 72, padding = 14, showLabel = false, ...rest }) => {
  const extent = size + padding * 2;
  const labelSpace = showLabel ? 28 : 0;
  return (
    <svg
      width={extent}
      height={extent + labelSpace}
      viewBox={`${-extent / 2} ${-extent / 2} ${extent} ${extent + labelSpace}`}
      style={{ overflow: 'visible', display: 'block' }}
    >
      <WarfareNode {...rest} size={size} showLabel={showLabel} />
    </svg>
  );
};

export default WarfareNode;
