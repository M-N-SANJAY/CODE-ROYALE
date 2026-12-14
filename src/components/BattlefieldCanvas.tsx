import React, { memo, useEffect, useLayoutEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

/* ==========================================================================
   BattlefieldCanvas
   --------------------------------------------------------------------------
   Full-theater atmospheric backdrop for the Operation IronHorizon map.
   Renders a viewport-sized HTML5 <canvas> and projects world coordinates
   (same space as the map SVG viewBox) through `zoom` and `(panX, panY)`:

       screen = world * zoom - pan          (CSS px)

   Intended placement: absolutely positioned behind the scrolling map
   viewport (pointer-events: none), sized to the viewport. Pass the viewport
   element as `scrollSourceRef` to read scrollLeft/scrollTop every frame
   without re-rendering React on scroll; otherwise `panX`/`panY` props are used.
   ========================================================================== */

export interface BattlefieldStrobe {
  x: number;
  y: number;
  /** "r,g,b" triplet. Defaults to warning red. */
  color?: string;
  /** Seconds per blink cycle. */
  period?: number;
  /** Seconds offset into the blink cycle. */
  phase?: number;
}

export interface BattlefieldCanvasProps {
  /** World width in map units (SVG viewBox width). */
  worldWidth: number;
  /** World height in map units (SVG viewBox height). */
  worldHeight: number;
  /** Horizontal pan in CSS px (viewport scrollLeft). */
  panX: number;
  /** Vertical pan in CSS px (viewport scrollTop). */
  panY: number;
  /** Zoom factor (mapZoomPct / 100). */
  zoom: number;
  /** Optional scroll container; when set, its scroll offsets override panX/panY each frame. */
  scrollSourceRef?: React.RefObject<HTMLElement | null>;
  /** Outpost strobe lights in world coordinates. Defaults to a built-in theater set. */
  strobes?: BattlefieldStrobe[];
  /** Optional painted terrain plate blended over the procedural relief. `null` disables. */
  terrainSrc?: string | null;
  /** Halts the animation loop (a still frame is still drawn on change). */
  paused?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

interface ViewState {
  panX: number;
  panY: number;
  zoom: number;
}

type Noise2D = (x: number, y: number) => number;
type RGB = [number, number, number];

/* -------------------------------------------------------------------------- */
/* Constants                                                                  */
/* -------------------------------------------------------------------------- */

const TAU = Math.PI * 2;
const MAX_DPR = 2;
const BASE_WORLD_HEIGHT = 980;
const DEFAULT_TERRAIN_SRC = '/assets/warfare/theater-terrain.webp';

const COAST_STEP = 4;
const RELIEF_CELL = 4;
const CONTOUR_STRIDE = 3;
const STATIC_SCALE = 0.5;
const CAUSTIC_CELL = 6;

const SUB_CYCLE = 24;
const SUB_X0 = 560;
const SUB_TRAVEL = 300;
const STATIC_TIME = SUB_CYCLE * 0.56;

const JET_CYCLE = 46;
const JET_PASS = 17;
const WAKE_LIFE = 4.5;
const CONTRAIL_LIFE = 5;
const MAX_EMBERS = 140;
const MAX_WAKE_PUFFS = 160;

/** Rugged southern coastline control points (x, y @ 980-high world). Bay under Act I, shelf east. */
const COAST_KEYS: ReadonlyArray<readonly [number, number]> = [
  [0, 905],
  [190, 888],
  [290, 790],
  [370, 722],
  [520, 704],
  [700, 716],
  [880, 734],
  [1060, 708],
  [1190, 722],
  [1270, 790],
  [1330, 885],
  [1420, 936],
  [1700, 944],
  [2300, 940],
  [2900, 946],
  [3600, 942],
];

/** Act frontiers (between theater zones) where the fighting is hottest. */
const FRONTLINES = [1287, 2337];

/** Burning positions: frontier skirmishes and the Citadel Zero highlands. */
const HOTSPOTS: ReadonlyArray<{ x: number; y: number; r: number }> = [
  { x: 1287, y: 330, r: 26 },
  { x: 1292, y: 650, r: 22 },
  { x: 2337, y: 150, r: 24 },
  { x: 2342, y: 470, r: 28 },
  { x: 2545, y: 330, r: 22 },
  { x: 2740, y: 380, r: 20 },
  { x: 2950, y: 560, r: 18 },
];

const DEFAULT_STROBES: BattlefieldStrobe[] = [
  { x: 240, y: 250, color: '255,64,64', period: 2.6, phase: 0.2 },
  { x: 650, y: 118, color: '255,64,64', period: 3.1, phase: 1.1 },
  { x: 860, y: 390, color: '255,176,64', period: 2.2, phase: 0.6 },
  { x: 1070, y: 118, color: '235,245,255', period: 3.4, phase: 2.0 },
  { x: 1490, y: 350, color: '255,64,64', period: 2.8, phase: 0.9 },
  { x: 1700, y: 640, color: '255,176,64', period: 2.4, phase: 1.7 },
  { x: 1910, y: 118, color: '255,64,64', period: 3.0, phase: 0.3 },
  { x: 2120, y: 390, color: '235,245,255', period: 2.6, phase: 1.4 },
  { x: 2540, y: 400, color: '255,64,64', period: 2.1, phase: 0.5 },
  { x: 2745, y: 645, color: '255,64,64', period: 2.3, phase: 1.9 },
  { x: 2960, y: 130, color: '255,176,64', period: 2.9, phase: 0.8 },
  { x: 980, y: 865, color: '70,255,150', period: 3.6, phase: 1.2 },
  { x: 1950, y: 962, color: '70,255,150', period: 3.2, phase: 2.4 },
];

const THEATER_GLOWS: ReadonlyArray<{ x: number; y: number; r: number; rgb: string; a: number; minWidth?: number }> = [
  { x: 140, y: 560, r: 320, rgb: '245,158,11', a: 0.06 },
  { x: 770, y: 390, r: 640, rgb: '16,185,129', a: 0.075 },
  { x: 1810, y: 480, r: 660, rgb: '34,211,238', a: 0.065 },
  { x: 2640, y: 440, r: 500, rgb: '244,63,94', a: 0.085 },
  { x: 2700, y: 290, r: 280, rgb: '251,146,60', a: 0.06 },
  { x: 3100, y: 520, r: 320, rgb: '139,92,246', a: 0.09, minWidth: 3000 },
];

const LAND_RAMP: Array<[number, RGB]> = [
  [0.0, [8, 12, 11]],
  [0.32, [14, 20, 18]],
  [0.55, [22, 29, 26]],
  [0.76, [33, 39, 35]],
  [1.0, [50, 54, 49]],
];

const SEA_RAMP: Array<[number, RGB]> = [
  [0.0, [12, 50, 82]], // #0c3252
  [0.45, [6, 26, 46]], // #061a2e
  [1.0, [2, 8, 19]], //   #020813
];

/* -------------------------------------------------------------------------- */
/* Math & noise                                                               */
/* -------------------------------------------------------------------------- */

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);
const smoothstep = (e0: number, e1: number, v: number) => {
  const t = clamp((v - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createValueNoise(seed: number): Noise2D {
  const rand = mulberry32(seed);
  const base = new Uint8Array(256);
  for (let i = 0; i < 256; i++) base[i] = i;
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = base[i];
    base[i] = base[j];
    base[j] = tmp;
  }
  const perm = new Uint8Array(512);
  for (let i = 0; i < 512; i++) perm[i] = base[i & 255];
  const values = new Float32Array(256);
  for (let i = 0; i < 256; i++) values[i] = rand() * 2 - 1;
  const lattice = (ix: number, iy: number) => values[perm[(ix & 255) + perm[iy & 255]]];

  return (x: number, y: number) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const u = fx * fx * (3 - 2 * fx);
    const v = fy * fy * (3 - 2 * fy);
    const a = lattice(ix, iy);
    const b = lattice(ix + 1, iy);
    const c = lattice(ix, iy + 1);
    const d = lattice(ix + 1, iy + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}

function fbm(noise: Noise2D, x: number, y: number, octaves: number): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise(x * freq + i * 17.3, y * freq - i * 9.1);
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return sum / norm;
}

function sampleRamp(ramp: Array<[number, RGB]>, t: number, out: RGB): RGB {
  for (let i = 0; i < ramp.length - 1; i++) {
    const [t0, c0] = ramp[i];
    const [t1, c1] = ramp[i + 1];
    if (t <= t1 || i === ramp.length - 2) {
      const u = clamp((t - t0) / (t1 - t0), 0, 1);
      out[0] = c0[0] + (c1[0] - c0[0]) * u;
      out[1] = c0[1] + (c1[1] - c0[1]) * u;
      out[2] = c0[2] + (c1[2] - c0[2]) * u;
      return out;
    }
  }
  return out;
}

function createCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
}

/* -------------------------------------------------------------------------- */
/* Sprites                                                                    */
/* -------------------------------------------------------------------------- */

const glowCache = new Map<string, HTMLCanvasElement>();

/** Multi-stop radial light sprite, tinted by "r,g,b". */
function getGlow(rgb: string): HTMLCanvasElement {
  const cached = glowCache.get(rgb);
  if (cached) return cached;
  const s = createCanvas(64, 64);
  const g = s.getContext('2d');
  if (g) {
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, `rgba(${rgb},1)`);
    grad.addColorStop(0.16, `rgba(${rgb},0.85)`);
    grad.addColorStop(0.42, `rgba(${rgb},0.24)`);
    grad.addColorStop(0.7, `rgba(${rgb},0.06)`);
    grad.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
  }
  glowCache.set(rgb, s);
  return s;
}

function drawGlow(ctx: CanvasRenderingContext2D, rgb: string, x: number, y: number, r: number, alpha: number) {
  if (alpha <= 0.004 || r <= 0) return;
  ctx.globalAlpha = Math.min(1, alpha);
  ctx.drawImage(getGlow(rgb), x - r, y - r, r * 2, r * 2);
}

function createCloudSprite(rand: () => number, rgb: string, alpha: number): HTMLCanvasElement {
  const s = createCanvas(320, 200);
  const g = s.getContext('2d');
  if (!g) return s;
  for (let k = 0; k < 16; k++) {
    const cx = 60 + rand() * 200;
    const cy = 55 + rand() * 90;
    const r = 26 + rand() * 58;
    const grad = g.createRadialGradient(cx, cy, 0, cx, cy, r);
    grad.addColorStop(0, `rgba(${rgb},${alpha})`);
    grad.addColorStop(0.55, `rgba(${rgb},${alpha * 0.45})`);
    grad.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = grad;
    g.beginPath();
    g.arc(cx, cy, r, 0, TAU);
    g.fill();
  }
  return s;
}

/* -------------------------------------------------------------------------- */
/* Vehicle geometry (local space, heading +x)                                 */
/* -------------------------------------------------------------------------- */

interface SubPaths {
  hull: Path2D;
  sail: Path2D;
  sailPlanes: Path2D;
  sternPlanes: Path2D;
  rudder: Path2D;
}

let subPathsCache: SubPaths | null = null;

function getSubPaths(): SubPaths {
  if (subPathsCache) return subPathsCache;
  const hull = new Path2D();
  hull.moveTo(60, 0);
  hull.bezierCurveTo(60, -6, 52, -9.5, 40, -9.5);
  hull.lineTo(-28, -9.5);
  hull.bezierCurveTo(-44, -9.5, -54, -5, -60, -1.2);
  hull.lineTo(-60, 1.2);
  hull.bezierCurveTo(-54, 5, -44, 9.5, -28, 9.5);
  hull.lineTo(40, 9.5);
  hull.bezierCurveTo(52, 9.5, 60, 6, 60, 0);
  hull.closePath();

  const sail = new Path2D();
  sail.moveTo(33, 0);
  sail.bezierCurveTo(33, -3.2, 29, -4.4, 24, -4.4);
  sail.lineTo(14, -4.4);
  sail.bezierCurveTo(10.5, -4.4, 9, -2.4, 9, 0);
  sail.bezierCurveTo(9, 2.4, 10.5, 4.4, 14, 4.4);
  sail.lineTo(24, 4.4);
  sail.bezierCurveTo(29, 4.4, 33, 3.2, 33, 0);
  sail.closePath();

  const sailPlanes = new Path2D();
  for (const s of [-1, 1]) {
    sailPlanes.moveTo(24, 4 * s);
    sailPlanes.lineTo(22.5, 14 * s);
    sailPlanes.lineTo(19, 14 * s);
    sailPlanes.lineTo(17.5, 4 * s);
    sailPlanes.closePath();
  }

  const sternPlanes = new Path2D();
  for (const s of [-1, 1]) {
    sternPlanes.moveTo(-43, 8 * s);
    sternPlanes.lineTo(-50, 17.5 * s);
    sternPlanes.lineTo(-54.5, 17.5 * s);
    sternPlanes.lineTo(-53, 6 * s);
    sternPlanes.closePath();
  }

  const rudder = new Path2D();
  rudder.moveTo(-56, -1);
  rudder.lineTo(-66, -0.6);
  rudder.lineTo(-66, 0.6);
  rudder.lineTo(-56, 1);
  rudder.closePath();

  subPathsCache = { hull, sail, sailPlanes, sternPlanes, rudder };
  return subPathsCache;
}

let jetPathCache: Path2D | null = null;

function getJetPath(): Path2D {
  if (jetPathCache) return jetPathCache;
  const p = new Path2D();
  p.moveTo(24, 0);
  p.lineTo(-6, -27);
  p.lineTo(-10, -27);
  p.lineTo(-14, -19);
  p.lineTo(-9, -13);
  p.lineTo(-15, -6);
  p.lineTo(-11, 0);
  p.lineTo(-15, 6);
  p.lineTo(-9, 13);
  p.lineTo(-14, 19);
  p.lineTo(-10, 27);
  p.lineTo(-6, 27);
  p.closePath();
  jetPathCache = p;
  return p;
}

/* -------------------------------------------------------------------------- */
/* Theater assets (deterministic, cached per world size)                      */
/* -------------------------------------------------------------------------- */

interface TheaterAssets {
  coast: Float32Array;
  minCoast: number;
  coastLine: Path2D;
  ocean: Path2D;
  land: Path2D;
  relief: HTMLCanvasElement;
  contourMinor: Path2D;
  contourMajor: Path2D;
  causticY0: number;
  causticCols: number;
  causticRows: number;
  causticDepth: Float32Array;
  glints: Array<{ x: number; y: number; seed: number }>;
}

const assetCache = new Map<string, TheaterAssets>();

function coastAt(coast: Float32Array, x: number): number {
  const f = clamp(x / COAST_STEP, 0, coast.length - 1.001);
  const i = Math.floor(f);
  const u = f - i;
  return coast[i] + (coast[i + 1] - coast[i]) * u;
}

function buildCoast(W: number, H: number, noise: Noise2D): Float32Array {
  const n = Math.ceil(W / COAST_STEP) + 2;
  const out = new Float32Array(n);
  const ys = H / BASE_WORLD_HEIGHT;
  let k = 0;
  for (let i = 0; i < n; i++) {
    const x = i * COAST_STEP;
    while (k < COAST_KEYS.length - 2 && x > COAST_KEYS[k + 1][0]) k++;
    const [x0, y0] = COAST_KEYS[k];
    const [x1, y1] = COAST_KEYS[k + 1];
    const u = clamp((x - x0) / (x1 - x0), 0, 1);
    const eased = (1 - Math.cos(u * Math.PI)) / 2;
    const base = (y0 + (y1 - y0) * eased) * ys;
    const amp = x < 1420 ? 1 : 0.3;
    const detail = fbm(noise, x * 0.011, 3.7, 3) * 15 + noise(x * 0.05, 11.3) * 4.5;
    out[i] = clamp(base + detail * amp, H * 0.6, H - 16);
  }
  return out;
}

function heightAt(noise: Noise2D, x: number, y: number): number {
  const broad = fbm(noise, x * 0.0032, y * 0.0032, 5) * 0.5 + 0.5;
  const ridgeN = 1 - Math.abs(noise(x * 0.0075 + 40, y * 0.0075 - 13));
  const ridge = ridgeN * ridgeN;
  const highlands = smoothstep(2050, 2900, x) * 0.22; // Citadel Zero mountains
  return broad * 0.62 + ridge * 0.28 + highlands;
}

function addContourLevel(
  path: Path2D,
  heights: Float32Array,
  coastDist: Float32Array,
  gw: number,
  gh: number,
  level: number
) {
  const step = CONTOUR_STRIDE;
  const s = step * RELIEF_CELL;
  for (let j = 0; j + step < gh; j += step) {
    for (let i = 0; i + step < gw; i += step) {
      const i0 = j * gw + i;
      const i1 = j * gw + i + step;
      const i2 = (j + step) * gw + i + step;
      const i3 = (j + step) * gw + i;
      if (coastDist[i0] > -10 || coastDist[i1] > -10 || coastDist[i2] > -10 || coastDist[i3] > -10) continue;
      const a = heights[i0];
      const b = heights[i1];
      const c = heights[i2];
      const d = heights[i3];
      let idx = 0;
      if (a > level) idx |= 8;
      if (b > level) idx |= 4;
      if (c > level) idx |= 2;
      if (d > level) idx |= 1;
      if (idx === 0 || idx === 15) continue;
      const x = i * RELIEF_CELL;
      const y = j * RELIEF_CELL;
      const f = (p: number, q: number) => (level - p) / (q - p || 1e-6);
      const T: [number, number] = [x + s * f(a, b), y];
      const R: [number, number] = [x + s, y + s * f(b, c)];
      const B: [number, number] = [x + s * f(d, c), y + s];
      const L: [number, number] = [x, y + s * f(a, d)];
      const seg = (p: [number, number], q: [number, number]) => {
        path.moveTo(p[0], p[1]);
        path.lineTo(q[0], q[1]);
      };
      switch (idx) {
        case 1: seg(L, B); break;
        case 2: seg(B, R); break;
        case 3: seg(L, R); break;
        case 4: seg(T, R); break;
        case 5: seg(T, R); seg(L, B); break;
        case 6: seg(T, B); break;
        case 7: seg(L, T); break;
        case 8: seg(L, T); break;
        case 9: seg(T, B); break;
        case 10: seg(L, T); seg(B, R); break;
        case 11: seg(T, R); break;
        case 12: seg(L, R); break;
        case 13: seg(R, B); break;
        case 14: seg(L, B); break;
        default: break;
      }
    }
  }
}

function buildTheaterAssets(W: number, H: number): TheaterAssets {
  const key = `${W}x${H}`;
  const cached = assetCache.get(key);
  if (cached) return cached;

  const noise = createValueNoise(1337);
  const coast = buildCoast(W, H, noise);
  let minCoast = H;
  for (let i = 0; i < coast.length; i++) minCoast = Math.min(minCoast, coast[i]);

  // Coastline / ocean / land paths in world space.
  const coastLine = new Path2D();
  const ocean = new Path2D();
  const land = new Path2D();
  coastLine.moveTo(0, coast[0]);
  ocean.moveTo(0, coast[0]);
  land.moveTo(0, -4);
  land.lineTo(0, coast[0]);
  for (let i = 1; i < coast.length; i++) {
    const x = i * COAST_STEP;
    coastLine.lineTo(x, coast[i]);
    ocean.lineTo(x, coast[i]);
    land.lineTo(x, coast[i]);
  }
  const lastX = (coast.length - 1) * COAST_STEP;
  ocean.lineTo(lastX, H + 4);
  ocean.lineTo(0, H + 4);
  ocean.closePath();
  land.lineTo(lastX, -4);
  land.closePath();

  // Heightfield + hillshaded relief.
  const gw = Math.ceil(W / RELIEF_CELL) + 1;
  const gh = Math.ceil(H / RELIEF_CELL) + 1;
  const heights = new Float32Array(gw * gh);
  const coastDist = new Float32Array(gw * gh);
  for (let i = 0; i < gw; i++) {
    const x = i * RELIEF_CELL;
    const c = coastAt(coast, x);
    for (let j = 0; j < gh; j++) {
      const y = j * RELIEF_CELL;
      const idx = j * gw + i;
      const d = y - c;
      coastDist[idx] = d;
      let h = heightAt(noise, x, y);
      if (d > -150) h *= 0.32 + 0.68 * smoothstep(0, 150, -d);
      heights[idx] = h;
    }
  }

  const reliefSmall = createCanvas(gw, gh);
  const rctx = reliefSmall.getContext('2d');
  if (rctx) {
    const img = rctx.createImageData(gw, gh);
    const data = img.data;
    const col: RGB = [0, 0, 0];
    const lx = -0.55;
    const ly = -0.65;
    const lz = 0.52;
    const ll = Math.hypot(lx, ly, lz);
    for (let j = 0; j < gh; j++) {
      for (let i = 0; i < gw; i++) {
        const idx = j * gw + i;
        const p = idx * 4;
        const d = coastDist[idx];
        const x = i * RELIEF_CELL;
        const y = j * RELIEF_CELL;
        if (d > 0) {
          const depth = clamp(d / 230 + noise(x * 0.012, y * 0.012) * 0.07, 0, 1);
          sampleRamp(SEA_RAMP, depth, col);
          const shelf = 1 - smoothstep(0, 26, d);
          col[0] += (16 - col[0]) * shelf * 0.55;
          col[1] += (78 - col[1]) * shelf * 0.55;
          col[2] += (102 - col[2]) * shelf * 0.55;
        } else {
          const h = heights[idx];
          const hl = heights[j * gw + Math.max(0, i - 1)];
          const hr = heights[j * gw + Math.min(gw - 1, i + 1)];
          const hu = heights[Math.max(0, j - 1) * gw + i];
          const hd = heights[Math.min(gh - 1, j + 1) * gw + i];
          const nx = -(hr - hl) * 70;
          const ny = -(hd - hu) * 70;
          const nl = Math.hypot(nx, ny, 1);
          const lambert = (nx * lx + ny * ly + lz) / (nl * ll);
          const shade = clamp(0.32 + 0.98 * lambert, 0.22, 1.4);
          sampleRamp(LAND_RAMP, clamp((h - 0.18) / 0.82, 0, 1), col);
          col[0] *= shade;
          col[1] *= shade;
          col[2] *= shade;
          if (d > -16) {
            const sand = (d + 16) / 16;
            col[0] += (26 - col[0]) * sand * 0.8;
            col[1] += (27 - col[1]) * sand * 0.8;
            col[2] += (23 - col[2]) * sand * 0.8;
          }
        }
        data[p] = clamp(col[0], 0, 255);
        data[p + 1] = clamp(col[1], 0, 255);
        data[p + 2] = clamp(col[2], 0, 255);
        data[p + 3] = 255;
      }
    }
    rctx.putImageData(img, 0, 0);
  }

  const relief = createCanvas(W * STATIC_SCALE, H * STATIC_SCALE);
  const sctx = relief.getContext('2d');
  if (sctx) {
    sctx.imageSmoothingEnabled = true;
    sctx.imageSmoothingQuality = 'high';
    sctx.drawImage(reliefSmall, 0, 0, gw * RELIEF_CELL * STATIC_SCALE, gh * RELIEF_CELL * STATIC_SCALE);
    sctx.save();
    sctx.scale(STATIC_SCALE, STATIC_SCALE);

    // Scorched frontier corridors.
    for (const fx of FRONTLINES) {
      if (fx > W) continue;
      const g = sctx.createLinearGradient(fx - 80, 0, fx + 80, 0);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(0.5, 'rgba(0,0,0,0.32)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      sctx.fillStyle = g;
      sctx.fillRect(fx - 80, 40, 160, coastAt(coast, fx) - 40);
    }

    // Theater lighting: multi-stop radial washes, screened over the relief.
    sctx.globalCompositeOperation = 'screen';
    for (const tg of THEATER_GLOWS) {
      if (tg.minWidth && W < tg.minWidth) continue;
      const g = sctx.createRadialGradient(tg.x, tg.y, 0, tg.x, tg.y, tg.r);
      g.addColorStop(0, `rgba(${tg.rgb},${tg.a})`);
      g.addColorStop(0.35, `rgba(${tg.rgb},${tg.a * 0.6})`);
      g.addColorStop(0.7, `rgba(${tg.rgb},${tg.a * 0.2})`);
      g.addColorStop(1, `rgba(${tg.rgb},0)`);
      sctx.fillStyle = g;
      sctx.beginPath();
      sctx.arc(tg.x, tg.y, tg.r, 0, TAU);
      sctx.fill();
    }
    for (const hs of HOTSPOTS) {
      if (hs.x > W) continue;
      const g = sctx.createRadialGradient(hs.x, hs.y, 0, hs.x, hs.y, hs.r * 4);
      g.addColorStop(0, 'rgba(255,120,40,0.16)');
      g.addColorStop(0.4, 'rgba(255,80,30,0.06)');
      g.addColorStop(1, 'rgba(255,60,20,0)');
      sctx.fillStyle = g;
      sctx.beginPath();
      sctx.arc(hs.x, hs.y, hs.r * 4, 0, TAU);
      sctx.fill();
    }
    sctx.globalCompositeOperation = 'source-over';

    // Teal shallows hugging the shore (sea side only).
    sctx.save();
    sctx.clip(ocean);
    sctx.lineJoin = 'round';
    for (const [w, a] of [
      [46, 0.07],
      [22, 0.09],
      [9, 0.12],
    ] as const) {
      sctx.strokeStyle = `rgba(40,150,175,${a})`;
      sctx.lineWidth = w;
      sctx.stroke(coastLine);
    }
    sctx.restore();

    // Wet-sand darkening (land side only).
    sctx.save();
    sctx.clip(land);
    sctx.strokeStyle = 'rgba(0,0,0,0.3)';
    sctx.lineWidth = 18;
    sctx.stroke(coastLine);
    sctx.restore();

    sctx.restore();
  }

  // Topographic isolines (vector, stroked per frame for crispness at any zoom).
  const contourMinor = new Path2D();
  const contourMajor = new Path2D();
  const levels = [0.34, 0.4, 0.46, 0.52, 0.58, 0.64, 0.7, 0.76, 0.82, 0.88];
  levels.forEach((lv, i) => addContourLevel(i % 3 === 0 ? contourMajor : contourMinor, heights, coastDist, gw, gh, lv));

  // Caustic buffer geometry.
  const causticY0 = Math.max(0, Math.floor(minCoast - 12));
  const causticCols = Math.ceil(W / CAUSTIC_CELL) + 1;
  const causticRows = Math.ceil((H - causticY0) / CAUSTIC_CELL) + 1;
  const causticDepth = new Float32Array(causticCols * causticRows);
  for (let i = 0; i < causticCols; i++) {
    const c = coastAt(coast, i * CAUSTIC_CELL);
    for (let j = 0; j < causticRows; j++) {
      causticDepth[j * causticCols + i] = causticY0 + j * CAUSTIC_CELL - c;
    }
  }

  // Sun-glint points scattered over the shallows.
  const grand = mulberry32(77);
  const glints: TheaterAssets['glints'] = [];
  for (let k = 0; k < 90; k++) {
    const x = 200 + grand() * (W - 220);
    const c = coastAt(coast, x);
    const room = H - 10 - c;
    if (room < 18) continue;
    glints.push({ x, y: c + 10 + grand() * Math.min(220, room - 10), seed: grand() * TAU });
  }

  const assets: TheaterAssets = {
    coast,
    minCoast,
    coastLine,
    ocean,
    land,
    relief,
    contourMinor,
    contourMajor,
    causticY0,
    causticCols,
    causticRows,
    causticDepth,
    glints,
  };
  assetCache.set(key, assets);
  return assets;
}

/* -------------------------------------------------------------------------- */
/* Drawing helpers                                                            */
/* -------------------------------------------------------------------------- */

/** Soft gradient ring (no hairlines): transparent → color → transparent across width `w`. */
function softRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  w: number,
  rgb: string,
  alpha: number
) {
  if (alpha <= 0.004 || r <= 1) return;
  const inner = Math.max(0, r - w);
  const g = ctx.createRadialGradient(cx, cy, inner, cx, cy, r + w);
  g.addColorStop(0, `rgba(${rgb},0)`);
  g.addColorStop(0.5, `rgba(${rgb},${alpha})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r + w, 0, TAU);
  ctx.fill();
}

function drawSubmarine(ctx: CanvasRenderingContext2D, x: number, y: number, heading: number, e: number, t: number) {
  const P = getSubPaths();
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(heading);
  ctx.lineJoin = 'round';

  // Hull shadow cast onto the water column.
  ctx.save();
  ctx.translate(3.5, 6);
  ctx.globalAlpha = 0.5 * e;
  ctx.fillStyle = '#000307';
  ctx.fill(P.hull);
  ctx.restore();

  ctx.globalAlpha = e;

  // Displaced-water halo.
  ctx.strokeStyle = 'rgba(170,225,255,0.09)';
  ctx.lineWidth = 9;
  ctx.stroke(P.hull);

  // Control surfaces (under hull).
  const planeGrad = ctx.createLinearGradient(0, -18, 0, 18);
  planeGrad.addColorStop(0, '#4a5868');
  planeGrad.addColorStop(0.5, '#1b232d');
  planeGrad.addColorStop(1, '#0d1218');
  ctx.fillStyle = planeGrad;
  ctx.fill(P.sternPlanes);
  ctx.fill(P.rudder);

  // Pressure hull: cross-section shading with a specular band (light from north-west).
  const hg = ctx.createLinearGradient(0, -9.5, 0, 9.5);
  hg.addColorStop(0, '#141b23');
  hg.addColorStop(0.18, '#3d4b5a');
  hg.addColorStop(0.36, '#71869a');
  hg.addColorStop(0.5, '#33414f');
  hg.addColorStop(0.78, '#18212b');
  hg.addColorStop(1, '#06090d');
  ctx.fillStyle = hg;
  ctx.fill(P.hull);

  const lg = ctx.createLinearGradient(-60, 0, 60, 0);
  lg.addColorStop(0, 'rgba(0,0,0,0.5)');
  lg.addColorStop(0.24, 'rgba(0,0,0,0)');
  lg.addColorStop(0.82, 'rgba(0,0,0,0)');
  lg.addColorStop(1, 'rgba(0,0,0,0.32)');
  ctx.fillStyle = lg;
  ctx.fill(P.hull);

  // Hull plating seams.
  ctx.save();
  ctx.clip(P.hull);
  ctx.strokeStyle = 'rgba(0,0,0,0.38)';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  for (const sx of [36, 4, -22, -42]) {
    ctx.moveTo(sx, -10);
    ctx.lineTo(sx, 10);
  }
  ctx.stroke();
  ctx.restore();

  // Spine specular.
  ctx.strokeStyle = 'rgba(205,228,245,0.45)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(50, -2.6);
  ctx.lineTo(-38, -2.2);
  ctx.stroke();

  // Conning tower sail + fairwater planes.
  ctx.fillStyle = planeGrad;
  ctx.fill(P.sailPlanes);
  const sg = ctx.createLinearGradient(0, -4.4, 0, 4.4);
  sg.addColorStop(0, '#27323e');
  sg.addColorStop(0.3, '#7d92a6');
  sg.addColorStop(0.62, '#2c3845');
  sg.addColorStop(1, '#0b1016');
  ctx.fillStyle = sg;
  ctx.fill(P.sail);
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.lineWidth = 0.6;
  ctx.stroke(P.sail);
  ctx.fillStyle = '#0a0e13';
  ctx.beginPath();
  ctx.arc(27, 0, 1.3, 0, TAU);
  ctx.fill();

  // Water column tint while partially submerged.
  if (e < 1) {
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.clip(P.hull);
    ctx.fillStyle = `rgba(4,22,40,${(1 - e) * 0.82})`;
    ctx.fillRect(-70, -20, 140, 40);
    ctx.restore();
  }

  // Waterline foam + bow wave.
  if (e > 0.3) {
    ctx.setLineDash([6, 4, 2, 5]);
    ctx.lineDashOffset = -t * 14;
    ctx.strokeStyle = `rgba(228,246,255,${0.5 * e})`;
    ctx.lineWidth = 1.3;
    ctx.stroke(P.hull);
    ctx.setLineDash([]);
    ctx.strokeStyle = `rgba(220,242,255,${0.38 * e})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(62, 0);
    ctx.quadraticCurveTo(58, -12, 45, -17);
    ctx.moveTo(62, 0);
    ctx.quadraticCurveTo(58, 12, 45, 17);
    ctx.stroke();
  }
  ctx.restore();

  // Navigation lights (world space, additive).
  if (e > 0.55) {
    const lightA = smoothstep(0.55, 0.9, e);
    const cos = Math.cos(heading);
    const sin = Math.sin(heading);
    const at = (px: number, py: number): [number, number] => [x + px * cos - py * sin, y + px * sin + py * cos];
    ctx.globalCompositeOperation = 'lighter';
    const [px, py] = at(21, -5.6);
    const [stx, sty] = at(21, 5.6);
    const [mx, my] = at(27, 0);
    const [ax, ay] = at(-60, 0);
    drawGlow(ctx, '255,50,60', px, py, 7, 0.95 * lightA);
    drawGlow(ctx, '60,255,130', stx, sty, 7, 0.95 * lightA);
    drawGlow(ctx, '230,240,255', ax, ay, 5, 0.5 * lightA);
    const bt = t % 1.8;
    const blink = bt < 0.1 ? 1 : bt > 0.26 && bt < 0.36 ? 0.75 : 0.08;
    drawGlow(ctx, '255,240,210', mx, my, 13, blink * lightA);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  }
}

function drawJet(ctx: CanvasRenderingContext2D, x: number, y: number, heading: number, t: number) {
  const path = getJetPath();
  const cos = Math.cos(heading);
  const sin = Math.sin(heading);

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(heading);
  const g = ctx.createLinearGradient(0, -27, 0, 27);
  g.addColorStop(0, '#0b0f15');
  g.addColorStop(0.42, '#2f3946');
  g.addColorStop(0.5, '#4a5666');
  g.addColorStop(0.58, '#262f3a');
  g.addColorStop(1, '#07090d');
  ctx.globalAlpha = 1;
  ctx.fillStyle = g;
  ctx.fill(path);
  ctx.strokeStyle = 'rgba(150,170,190,0.28)';
  ctx.lineWidth = 0.6;
  ctx.stroke(path);
  ctx.strokeStyle = 'rgba(190,210,230,0.4)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(22, 0);
  ctx.lineTo(-9, 0);
  ctx.stroke();
  ctx.fillStyle = 'rgba(180,140,60,0.75)';
  ctx.beginPath();
  ctx.ellipse(10, 0, 4, 1.7, 0, 0, TAU);
  ctx.fill();
  ctx.restore();

  const at = (px: number, py: number): [number, number] => [x + px * cos - py * sin, y + px * sin + py * cos];
  const [lx, ly] = at(-8, -27);
  const [rx, ry] = at(-8, 27);
  const [tx, ty] = at(-12, 0);
  ctx.globalCompositeOperation = 'lighter';
  drawGlow(ctx, '255,50,60', lx, ly, 6, 0.9);
  drawGlow(ctx, '60,255,130', rx, ry, 6, 0.9);
  const st = t % 1.1;
  if (st < 0.07) {
    drawGlow(ctx, '255,255,255', lx, ly, 16, 1);
    drawGlow(ctx, '255,255,255', rx, ry, 16, 1);
  }
  if (st > 0.5 && st < 0.56) drawGlow(ctx, '255,255,255', tx, ty, 12, 0.9);
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
}

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
  seed: number;
}

interface WakePuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
  alpha: number;
}

interface WakePoint {
  x: number;
  y: number;
  t: number;
  e: number;
  h: number;
}

interface ContrailPoint {
  lx: number;
  ly: number;
  rx: number;
  ry: number;
  t: number;
}

interface Cloud {
  x0: number;
  y: number;
  w: number;
  h: number;
  speed: number;
  alpha: number;
  seed: number;
  sprite: HTMLCanvasElement;
}

export const BattlefieldCanvas = memo<BattlefieldCanvasProps>(function BattlefieldCanvas({
  worldWidth,
  worldHeight,
  panX,
  panY,
  zoom,
  scrollSourceRef,
  strobes,
  terrainSrc = DEFAULT_TERRAIN_SRC,
  paused = false,
  className,
  style,
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reduceMotion = Boolean(useReducedMotion());

  const viewRef = useRef<ViewState>({ panX, panY, zoom });
  const strobesRef = useRef<BattlefieldStrobe[]>(strobes ?? DEFAULT_STROBES);
  const pausedRef = useRef(paused);
  const terrainRef = useRef<HTMLImageElement | null>(null);
  const engineRef = useRef<{ requestFrame: () => void; syncLoop: () => void } | null>(null);

  // Keep latest props visible to the render loop without restarting it.
  useLayoutEffect(() => {
    viewRef.current = { panX, panY, zoom };
    strobesRef.current = strobes ?? DEFAULT_STROBES;
    pausedRef.current = paused;
    engineRef.current?.syncLoop();
    engineRef.current?.requestFrame();
  }, [panX, panY, zoom, strobes, paused]);

  // Optional painted terrain plate; silently falls back to procedural relief.
  useEffect(() => {
    terrainRef.current = null;
    if (!terrainSrc) return;
    let cancelled = false;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (cancelled) return;
      terrainRef.current = img;
      engineRef.current?.requestFrame();
    };
    img.onerror = () => {
      if (!cancelled) terrainRef.current = null;
    };
    img.src = terrainSrc;
    return () => {
      cancelled = true;
      img.onload = null;
      img.onerror = null;
    };
  }, [terrainSrc]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const W = Math.max(1, worldWidth);
    const H = Math.max(1, worldHeight);
    const live = !reduceMotion;
    const A = buildTheaterAssets(W, H);
    const rand = mulberry32(2026);

    const shadowSprites = [createCloudSprite(rand, '0,2,6', 0.42), createCloudSprite(rand, '0,2,6', 0.42)];
    const smokeSprite = createCloudSprite(rand, '150,158,168', 0.16);
    const clouds: Cloud[] = [];
    for (let k = 0; k < 6; k++) {
      clouds.push({
        x0: rand() * (W + 900),
        y: 80 + rand() * (H - 260),
        w: 520 + rand() * 420,
        h: 300 + rand() * 200,
        speed: 5 + rand() * 7,
        alpha: 0.32 + rand() * 0.18,
        seed: rand() * TAU,
        sprite: shadowSprites[k % 2],
      });
    }
    const smokes: Cloud[] = HOTSPOTS.filter((h) => h.x < W)
      .slice(0, 4)
      .map((h, k) => ({
        x0: h.x,
        y: h.y - 40,
        w: 260,
        h: 150,
        speed: 3 + k,
        alpha: 0.5,
        seed: k * 1.7,
        sprite: smokeSprite,
      }));

    const causticCanvas = createCanvas(A.causticCols, A.causticRows);
    const cctx = causticCanvas.getContext('2d');
    const causticImg = cctx ? cctx.createImageData(A.causticCols, A.causticRows) : null;

    const embers: Ember[] = [];
    const wakePuffs: WakePuff[] = [];
    const wakeTrail: WakePoint[] = [];
    const contrail: ContrailPoint[] = [];
    let emberAccum = 0;
    let puffAccum = 0;
    let lastWakeSample = -1;
    let lastContrailSample = -1;
    let jetPass = -1;

    let cssW = 0;
    let cssH = 0;
    let dpr = 1;
    let vignette: CanvasGradient | null = null;
    let simTime = live ? 0 : STATIC_TIME;
    let frame = 0;
    let raf = 0;
    let pendingRaf = 0;
    let lastNow = 0;
    let running = false;
    let inView = true;
    let docVisible = typeof document === 'undefined' ? true : !document.hidden;
    let disposed = false;

    const readView = (): ViewState => {
      const v = viewRef.current;
      const el = scrollSourceRef?.current;
      if (el) return { panX: el.scrollLeft, panY: el.scrollTop, zoom: v.zoom };
      return v;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      cssW = Math.max(1, rect.width);
      cssH = Math.max(1, rect.height);
      dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
      const bw = Math.round(cssW * dpr);
      const bh = Math.round(cssH * dpr);
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
      }
      vignette = ctx.createRadialGradient(
        cssW / 2,
        cssH / 2,
        Math.min(cssW, cssH) * 0.32,
        cssW / 2,
        cssH / 2,
        Math.hypot(cssW, cssH) * 0.62
      );
      vignette.addColorStop(0, 'rgba(1,3,6,0)');
      vignette.addColorStop(0.65, 'rgba(1,3,6,0.22)');
      vignette.addColorStop(1, 'rgba(1,3,6,0.62)');
    };

    /* ---------------- simulation ---------------- */

    const spawnEmber = () => {
      if (embers.length >= MAX_EMBERS) return;
      const r = Math.random();
      let x: number;
      let y: number;
      if (r < 0.45) {
        const hs = HOTSPOTS[Math.floor(Math.random() * HOTSPOTS.length)];
        x = hs.x + (Math.random() - 0.5) * hs.r * 2.4;
        y = hs.y + (Math.random() - 0.5) * hs.r * 1.6;
      } else if (r < 0.8) {
        x = FRONTLINES[Math.random() < 0.5 ? 0 : 1] + (Math.random() - 0.5) * 110;
        y = 90 + Math.random() * Math.max(40, coastAt(A.coast, x) - 140);
      } else {
        x = 2380 + Math.random() * 580;
        y = 100 + Math.random() * 640;
      }
      if (x < 0 || x > W) return;
      embers.push({
        x,
        y,
        vx: 3 + Math.random() * 6,
        vy: -(9 + Math.random() * 20),
        age: 0,
        life: 2.6 + Math.random() * 3.8,
        size: 0.9 + Math.random() * 1.7,
        seed: Math.random() * TAU,
      });
    };

    const subState = (t: number) => {
      const p = (t % SUB_CYCLE) / SUB_CYCLE;
      const pos = (q: number) => {
        const x = SUB_X0 + q * SUB_TRAVEL;
        const c = coastAt(A.coast, x);
        const y = clamp(c + 150 + Math.sin(q * TAU) * 8, c + 60, H - 36);
        return { x, y };
      };
      const a = pos(p);
      const b = pos(Math.min(1, p + 0.004));
      const heading = Math.atan2(b.y - a.y, b.x - a.x || 1e-3);
      let e = 0;
      if (p >= 0.3 && p < 0.42) e = smoothstep(0.3, 0.42, p);
      else if (p >= 0.42 && p < 0.76) e = 1;
      else if (p >= 0.76 && p < 0.88) e = 1 - smoothstep(0.76, 0.88, p);
      return { p, x: a.x, y: a.y, heading, e };
    };

    const jetAt = (u: number) => ({
      x: -260 + (W + 520) * u,
      y: H * 0.15 + Math.sin(u * Math.PI * 1.4 + 0.5) * H * 0.07 - u * H * 0.03,
    });

    const simulate = (t: number, dt: number) => {
      // Embers
      emberAccum += dt * 26;
      while (emberAccum >= 1) {
        emberAccum -= 1;
        spawnEmber();
      }
      for (let i = embers.length - 1; i >= 0; i--) {
        const em = embers[i];
        em.age += dt;
        if (em.age >= em.life) {
          embers[i] = embers[embers.length - 1];
          embers.pop();
          continue;
        }
        em.vx += Math.sin(t * 0.7 + em.seed) * dt * 7;
        em.x += (em.vx + 5) * dt;
        em.y += em.vy * dt;
        em.vy *= 1 - dt * 0.12;
      }

      // Submarine wake
      const sub = subState(t);
      const sternX = sub.x - Math.cos(sub.heading) * 60;
      const sternY = sub.y - Math.sin(sub.heading) * 60;
      if (sub.e > 0.15) {
        puffAccum += dt * 42 * sub.e;
        while (puffAccum >= 1 && wakePuffs.length < MAX_WAKE_PUFFS) {
          puffAccum -= 1;
          const back = sub.heading + Math.PI + (Math.random() - 0.5) * 0.9;
          const sp = 4 + Math.random() * 8;
          wakePuffs.push({
            x: sternX + (Math.random() - 0.5) * 3,
            y: sternY + (Math.random() - 0.5) * 3,
            vx: Math.cos(back) * sp,
            vy: Math.sin(back) * sp,
            age: 0,
            life: 1.8 + Math.random() * 1.4,
            size: 2 + Math.random() * 2,
            alpha: 0.35 + 0.25 * sub.e,
          });
        }
      } else {
        puffAccum = 0;
      }
      for (let i = wakePuffs.length - 1; i >= 0; i--) {
        const wp = wakePuffs[i];
        wp.age += dt;
        if (wp.age >= wp.life) {
          wakePuffs[i] = wakePuffs[wakePuffs.length - 1];
          wakePuffs.pop();
          continue;
        }
        wp.x += wp.vx * dt;
        wp.y += wp.vy * dt;
        wp.vx *= 1 - dt * 0.9;
        wp.vy *= 1 - dt * 0.9;
      }
      if (t - lastWakeSample > 0.08 || t < lastWakeSample) {
        lastWakeSample = t;
        wakeTrail.push({ x: sternX, y: sternY, t, e: sub.e, h: sub.heading });
      }
      while (wakeTrail.length && (t - wakeTrail[0].t > WAKE_LIFE || wakeTrail[0].t > t)) wakeTrail.shift();

      // Recon jet contrail
      const pass = Math.floor(t / JET_CYCLE);
      if (pass !== jetPass) {
        jetPass = pass;
        contrail.length = 0;
      }
      const jt = t - pass * JET_CYCLE;
      if (jt < JET_PASS && t - lastContrailSample > 0.04) {
        lastContrailSample = t;
        const u = jt / JET_PASS;
        const a = jetAt(u);
        const b = jetAt(Math.min(1, u + 0.002));
        const h = Math.atan2(b.y - a.y, b.x - a.x);
        const c = Math.cos(h);
        const s = Math.sin(h);
        contrail.push({
          lx: a.x - 8 * c + 27 * s,
          ly: a.y - 8 * s - 27 * c,
          rx: a.x - 8 * c - 27 * s,
          ry: a.y - 8 * s + 27 * c,
          t,
        });
      }
      while (contrail.length && t - contrail[0].t > CONTRAIL_LIFE) contrail.shift();
    };

    const computeCaustics = (t: number, x0: number, x1: number) => {
      if (!cctx || !causticImg) return;
      const data = causticImg.data;
      const cols = A.causticCols;
      const i0 = clamp(Math.floor(x0 / CAUSTIC_CELL) - 2, 0, cols - 1);
      const i1 = clamp(Math.ceil(x1 / CAUSTIC_CELL) + 2, 0, cols - 1);
      for (let j = 0; j < A.causticRows; j++) {
        const y = A.causticY0 + j * CAUSTIC_CELL;
        const wy = y * 0.026;
        for (let i = i0; i <= i1; i++) {
          const idx = j * cols + i;
          const p = idx * 4;
          const d = A.causticDepth[idx];
          if (d < -6) {
            data[p + 3] = 0;
            continue;
          }
          const wx = i * CAUSTIC_CELL * 0.018;
          const warpX = Math.sin(wy * 1.7 + t * 0.6) * 0.9 + Math.sin(wx * 0.8 - t * 0.35) * 0.5;
          const warpY = Math.cos(wx * 1.3 - t * 0.5) * 0.9;
          const a = Math.sin(wx * 2.1 + warpX * 2 + t * 0.9);
          const b = Math.sin(wy * 2.6 + warpY * 2 - t * 0.7 + wx * 0.6);
          const c = Math.sin((wx - wy) * 1.6 + t * 0.45 + warpX);
          const web1 = 1 - Math.min(1, Math.abs(a + b) * 1.15);
          const web2 = 1 - Math.min(1, Math.abs(b - c) * 1.15);
          let v = web1 > web2 ? web1 : web2;
          v = v * v * v;
          const shallow = 1 - clamp(d / 260, 0, 1);
          const alpha = v * (0.22 + 0.78 * shallow) * smoothstep(-6, 8, d);
          data[p] = 100 + 100 * shallow;
          data[p + 1] = 200 + 45 * shallow;
          data[p + 2] = 255;
          data[p + 3] = alpha * 210;
        }
      }
      cctx.putImageData(causticImg, 0, 0);
    };

    /* ---------------- render ---------------- */

    const draw = (t: number, dt: number) => {
      if (disposed) return;
      if (dt > 0) simulate(t, dt);
      frame++;

      const { panX: px, panY: py, zoom: zRaw } = readView();
      const z = Math.max(0.05, zRaw);
      const k = dpr * z;
      const vx0 = px / z;
      const vy0 = py / z;
      const vx1 = (px + cssW) / z;
      const vy1 = (py + cssH) / z;
      const visible = (x: number, y: number, m: number) => x > vx0 - m && x < vx1 + m && y > vy0 - m && y < vy1 + m;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#04070a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(k, 0, 0, k, -px * dpr, -py * dpr);
      ctx.imageSmoothingEnabled = true;

      // 1. Procedural relief (visible sub-rect only).
      const rx0 = clamp(vx0, 0, W);
      const ry0 = clamp(vy0, 0, H);
      const rx1 = clamp(vx1, 0, W);
      const ry1 = clamp(vy1, 0, H);
      if (rx1 > rx0 && ry1 > ry0) {
        ctx.drawImage(
          A.relief,
          rx0 * STATIC_SCALE,
          ry0 * STATIC_SCALE,
          (rx1 - rx0) * STATIC_SCALE,
          (ry1 - ry0) * STATIC_SCALE,
          rx0,
          ry0,
          rx1 - rx0,
          ry1 - ry0
        );
      }

      // 2. Optional painted terrain plate.
      const terrain = terrainRef.current;
      if (terrain && terrain.complete && terrain.naturalWidth > 0) {
        ctx.globalAlpha = 0.35;
        ctx.globalCompositeOperation = 'lighten';
        ctx.drawImage(terrain, 0, 0, W, H);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
      }

      // 3. Topographic isolines.
      ctx.lineWidth = 1 / z;
      ctx.strokeStyle = 'rgba(150,172,160,0.055)';
      ctx.stroke(A.contourMinor);
      ctx.lineWidth = 1.2 / z;
      ctx.strokeStyle = 'rgba(172,194,178,0.1)';
      ctx.stroke(A.contourMajor);

      // 4. Ocean (clipped).
      const sub = subState(t);
      if (vy1 > A.minCoast - 30) {
        ctx.save();
        ctx.clip(A.ocean);

        // Caustic light webs.
        if (live ? frame % 2 === 0 || dt === 0 : true) computeCaustics(t, vx0, vx1);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.6;
        ctx.drawImage(
          causticCanvas,
          0,
          A.causticY0,
          A.causticCols * CAUSTIC_CELL,
          A.causticRows * CAUSTIC_CELL
        );

        // Sun glints.
        for (const gl of A.glints) {
          if (!visible(gl.x, gl.y, 20)) continue;
          const tw = Math.max(0, Math.sin(t * 1.3 + gl.seed * 5));
          drawGlow(ctx, '220,245,255', gl.x, gl.y, 5, Math.pow(tw, 8) * 0.8);
        }

        // Seabed sonar station + soft depth rings.
        const sonarX = 430;
        const sonarY = Math.min(H - 30, coastAt(A.coast, sonarX) + 165);
        drawGlow(ctx, '80,220,255', sonarX, sonarY, 14, 0.35 + 0.15 * Math.sin(t * 2));
        ctx.globalCompositeOperation = 'source-over';
        for (let r = 0; r < 3; r++) {
          const q = ((t / 7 + r / 3) % 1 + 1) % 1;
          softRing(ctx, sonarX, sonarY, 20 + q * 300, 10 + q * 10, '90,210,255', 0.1 * Math.pow(1 - q, 1.4));
        }

        // Submerged hull shadow.
        const deep = 1 - sub.e;
        if (deep > 0.02) {
          ctx.save();
          ctx.translate(sub.x, sub.y);
          ctx.rotate(sub.heading);
          ctx.scale(1, 0.22);
          const sg = ctx.createRadialGradient(0, 0, 0, 0, 0, 74);
          sg.addColorStop(0, `rgba(0,3,9,${0.7 * deep})`);
          sg.addColorStop(0.6, `rgba(0,3,9,${0.35 * deep})`);
          sg.addColorStop(1, 'rgba(0,3,9,0)');
          ctx.fillStyle = sg;
          ctx.globalAlpha = 1;
          ctx.beginPath();
          ctx.arc(0, 0, 74, 0, TAU);
          ctx.fill();
          ctx.restore();
        }

        // Surface disturbance ripples + sonar ping.
        for (const e0 of [0.24, 0.27, 0.3, 0.33, 0.36, 0.39, 0.79, 0.82, 0.85, 0.88]) {
          const age = sub.p - e0;
          if (age < 0 || age > 0.11) continue;
          const q = age / 0.11;
          softRing(ctx, sub.x, sub.y, 12 + q * 150, 5 + q * 8, '200,236,255', 0.22 * Math.pow(1 - q, 1.6));
        }
        const pingAge = sub.p - 0.27;
        if (pingAge >= 0 && pingAge < 0.14) {
          const q = pingAge / 0.14;
          softRing(ctx, sub.x, sub.y, q * 340, 7 + q * 6, '70,220,255', 0.34 * Math.pow(1 - q, 1.2));
          if (q < 0.18) {
            ctx.globalCompositeOperation = 'lighter';
            drawGlow(ctx, '120,235,255', sub.x, sub.y, 60, (1 - q / 0.18) * 0.7);
            ctx.globalCompositeOperation = 'source-over';
          }
        }

        // Propeller wake: Kelvin arms, churned centerline, foam puffs.
        ctx.globalAlpha = 1;
        ctx.lineCap = 'round';
        for (let i = 1; i < wakeTrail.length; i++) {
          const a = wakeTrail[i - 1];
          const b = wakeTrail[i];
          const age = t - b.t;
          const life = 1 - age / WAKE_LIFE;
          const e = Math.min(a.e, b.e);
          if (life <= 0 || e < 0.05) continue;
          ctx.strokeStyle = `rgba(214,242,255,${0.3 * Math.pow(life, 1.5) * e})`;
          ctx.lineWidth = 4 + age * 5;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
          const spreadA = (t - a.t) * 11;
          const spreadB = age * 11;
          for (const side of [-1, 1]) {
            const na = a.h + (side * Math.PI) / 2;
            const nb = b.h + (side * Math.PI) / 2;
            ctx.strokeStyle = `rgba(190,232,255,${0.2 * life * e})`;
            ctx.lineWidth = 1.6 + age * 1.4;
            ctx.beginPath();
            ctx.moveTo(a.x + Math.cos(na) * spreadA, a.y + Math.sin(na) * spreadA);
            ctx.lineTo(b.x + Math.cos(nb) * spreadB, b.y + Math.sin(nb) * spreadB);
            ctx.stroke();
          }
        }
        ctx.globalCompositeOperation = 'lighter';
        for (const wp of wakePuffs) {
          const q = wp.age / wp.life;
          drawGlow(ctx, '205,242,255', wp.x, wp.y, wp.size * (1 + q * 2.4), wp.alpha * Math.pow(1 - q, 1.6));
        }
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;

        // Submarine hull.
        if (sub.e > 0.01 && visible(sub.x, sub.y, 120)) drawSubmarine(ctx, sub.x, sub.y, sub.heading, sub.e, t);
        ctx.restore();

        // 5. Shoreline surf & foam (lapping on the sand).
        const ci0 = clamp(Math.floor(vx0 / COAST_STEP) - 2, 0, A.coast.length - 1);
        const ci1 = clamp(Math.ceil(vx1 / COAST_STEP) + 2, 0, A.coast.length - 1);
        const surfPath = (base: number, amp: number, speed: number, phase: number) => {
          ctx.beginPath();
          for (let i = ci0; i <= ci1; i++) {
            const x = i * COAST_STEP;
            const wave = Math.sin(t * speed + x * 0.012 + phase) * 0.5 + 0.5;
            const jitter = Math.sin(x * 0.11 + phase * 3) * 1.2;
            const yy = A.coast[i] + base + amp * wave + jitter;
            if (i === ci0) ctx.moveTo(x, yy);
            else ctx.lineTo(x, yy);
          }
        };
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        // Outer swell line.
        surfPath(16, 7, 0.55, 1.4);
        ctx.strokeStyle = 'rgba(170,225,250,0.05)';
        ctx.lineWidth = 8;
        ctx.stroke();
        ctx.strokeStyle = 'rgba(190,235,255,0.08)';
        ctx.lineWidth = 2;
        ctx.stroke();
        // Breaking foam.
        surfPath(4, 6, 0.8, 0);
        ctx.strokeStyle = 'rgba(225,245,255,0.1)';
        ctx.lineWidth = 7;
        ctx.stroke();
        ctx.setLineDash([14, 6, 4, 9]);
        ctx.lineDashOffset = live ? -t * 6 : 0;
        ctx.strokeStyle = 'rgba(236,250,255,0.55)';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.setLineDash([]);
        // Swash sheet sliding up the beach.
        surfPath(-4, 5, 0.8, 0.9);
        ctx.strokeStyle = 'rgba(160,220,240,0.16)';
        ctx.lineWidth = 4;
        ctx.stroke();
      }

      // 6. Drifting cloud shadows & frontier smoke.
      for (const c of clouds) {
        const span = W + 900;
        const x = (((c.x0 + (live ? t : STATIC_TIME) * c.speed) % span) + span) % span - 450;
        const y = c.y + Math.sin(t * 0.05 + c.seed) * 20;
        if (!visible(x + c.w / 2, y + c.h / 2, Math.max(c.w, c.h))) continue;
        ctx.globalAlpha = c.alpha;
        ctx.drawImage(c.sprite, x, y, c.w, c.h);
      }
      for (const s of smokes) {
        const drift = ((live ? t : STATIC_TIME) * s.speed) % 260;
        const fade = Math.sin((drift / 260) * Math.PI);
        if (!visible(s.x0 + drift, s.y, 300)) continue;
        ctx.globalAlpha = s.alpha * fade;
        ctx.drawImage(s.sprite, s.x0 - s.w / 2 + drift, s.y - s.h / 2 - drift * 0.35, s.w, s.h);
      }
      ctx.globalAlpha = 1;

      // 7. Emissives: burning hotspots, strobes, embers.
      ctx.globalCompositeOperation = 'lighter';
      for (const hs of HOTSPOTS) {
        if (hs.x > W || !visible(hs.x, hs.y, hs.r * 3)) continue;
        const flick = 0.75 + 0.25 * Math.sin(t * 9 + hs.x) * Math.sin(t * 5.3 + hs.y);
        drawGlow(ctx, '255,120,40', hs.x, hs.y, hs.r * 1.6, 0.32 * flick);
        drawGlow(ctx, '255,200,120', hs.x, hs.y, hs.r * 0.5, 0.45 * flick);
      }
      for (const s of strobesRef.current) {
        if (s.x > W || !visible(s.x, s.y, 30)) continue;
        const rgb = s.color ?? '255,64,64';
        const period = s.period ?? 2.6;
        const local = ((((live ? t : 0) + (s.phase ?? 0)) % period) + period) % period / period;
        const flash = !live ? 0 : local < 0.05 ? 1 : local > 0.12 && local < 0.17 ? 0.7 : 0;
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = '#0d1116';
        ctx.beginPath();
        ctx.arc(s.x, s.y, 2.6, 0, TAU);
        ctx.fill();
        ctx.globalCompositeOperation = 'lighter';
        drawGlow(ctx, rgb, s.x, s.y, 4, 0.55);
        drawGlow(ctx, rgb, s.x, s.y, 24, flash * 0.9);
      }
      for (const em of embers) {
        if (!visible(em.x, em.y, 12)) continue;
        const f = em.age / em.life;
        const rgb = f < 0.3 ? '255,214,140' : f < 0.65 ? '255,154,60' : '255,90,36';
        const flicker = 0.55 + 0.45 * Math.sin(em.age * 14 + em.seed);
        const alpha = Math.pow(1 - f, 0.8) * flicker * Math.min(1, em.age * 4);
        drawGlow(ctx, rgb, em.x, em.y, em.size * 5, alpha);
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;

      // 8. Stealth recon jet: ground shadow, contrail, airframe.
      const jt = t - Math.floor(t / JET_CYCLE) * JET_CYCLE;
      if (live && contrail.length > 1) {
        ctx.lineCap = 'round';
        for (let i = 1; i < contrail.length; i++) {
          const a = contrail[i - 1];
          const b = contrail[i];
          const age = t - b.t;
          const life = 1 - age / CONTRAIL_LIFE;
          if (life <= 0) continue;
          ctx.strokeStyle = `rgba(226,236,246,${0.3 * Math.pow(life, 1.3)})`;
          ctx.lineWidth = 1.2 + age * 2.2;
          ctx.beginPath();
          ctx.moveTo(a.lx, a.ly);
          ctx.lineTo(b.lx, b.ly);
          ctx.moveTo(a.rx, a.ry);
          ctx.lineTo(b.rx, b.ry);
          ctx.stroke();
        }
      }
      if (live && jt < JET_PASS) {
        const u = jt / JET_PASS;
        const a = jetAt(u);
        const b = jetAt(Math.min(1, u + 0.002));
        const h = Math.atan2(b.y - a.y, b.x - a.x);
        if (visible(a.x + 60, a.y + 90, 140)) {
          ctx.save();
          ctx.translate(a.x + 62, a.y + 96);
          ctx.rotate(h);
          ctx.globalAlpha = 0.3;
          ctx.fillStyle = '#000205';
          ctx.fill(getJetPath());
          ctx.restore();
          ctx.globalAlpha = 1;
        }
        if (visible(a.x, a.y, 60)) drawJet(ctx, a.x, a.y, h, t);
      }

      // 9. Atmospheric vignette (screen space).
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      if (vignette) {
        ctx.fillStyle = vignette;
        ctx.fillRect(0, 0, cssW, cssH);
      }
    };

    /* ---------------- loop control ---------------- */

    const shouldRun = () => live && !pausedRef.current && inView && docVisible && !disposed;

    const tick = (now: number) => {
      raf = window.requestAnimationFrame(tick);
      const dt = lastNow ? Math.min(0.05, (now - lastNow) / 1000) : 1 / 60;
      lastNow = now;
      simTime += dt;
      draw(simTime, dt);
    };

    const syncLoop = () => {
      if (shouldRun()) {
        if (!running) {
          running = true;
          lastNow = 0;
          raf = window.requestAnimationFrame(tick);
        }
      } else if (running) {
        running = false;
        window.cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const requestFrame = () => {
      if (running || pendingRaf || disposed) return;
      pendingRaf = window.requestAnimationFrame(() => {
        pendingRaf = 0;
        draw(simTime, 0);
      });
    };

    engineRef.current = { requestFrame, syncLoop };

    resize();
    draw(simTime, 0);
    syncLoop();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => {
      resize();
      requestFrame();
    }) : null;
    ro?.observe(canvas);

    const onWindowResize = () => {
      resize();
      requestFrame();
    };
    window.addEventListener('resize', onWindowResize);

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          inView = entries[0]?.isIntersecting ?? true;
          syncLoop();
        },
        { threshold: 0.01 }
      );
      io.observe(canvas);
    }

    const onVisibility = () => {
      docVisible = !document.hidden;
      syncLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const scrollEl = scrollSourceRef?.current ?? null;
    const onScroll = () => requestFrame();
    scrollEl?.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      disposed = true;
      running = false;
      window.cancelAnimationFrame(raf);
      if (pendingRaf) window.cancelAnimationFrame(pendingRaf);
      ro?.disconnect();
      io?.disconnect();
      window.removeEventListener('resize', onWindowResize);
      document.removeEventListener('visibilitychange', onVisibility);
      scrollEl?.removeEventListener('scroll', onScroll);
      engineRef.current = null;
    };
  }, [worldWidth, worldHeight, reduceMotion, scrollSourceRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        display: 'block',
        pointerEvents: 'none',
        ...style,
      }}
    />
  );
});

BattlefieldCanvas.displayName = 'BattlefieldCanvas';
