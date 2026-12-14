import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { WARFARE_SECTORS } from '../server/warfareAgents.ts';
import {
  BORDER_WALL_SPLINE,
  HANGAR_DELTA_RUNWAY,
  RED_DAM_RIVER_SPLINE,
  SECTOR_AIRFIELD_RUNWAY,
  THEATER_NODE_LAYOUTS,
  THEATER_NODE_LIST,
  THEATER_WORLD_HEIGHT,
  THEATER_WORLD_WIDTH,
  buildPrerequisiteRoutes,
  type Point2D,
} from '../src/components/warfare/theaterLayout.ts';

const MASTER_SCALE = 1.6;
const MW = Math.round(THEATER_WORLD_WIDTH * MASTER_SCALE); // 5760
const MH = Math.round(THEATER_WORLD_HEIGHT * MASTER_SCALE); // 2496
const OVERVIEW_W = 1800;
const OVERVIEW_H = 780;
const TILE_COLS = 4;
const TILE_ROWS = 2;
const TILE_W = MW / TILE_COLS; // 1440
const TILE_H = MH / TILE_ROWS; // 1248

const MASTERS_DIR = path.resolve(process.cwd(), 'assets', 'warfare-masters');
const REFS_DIR = path.join(MASTERS_DIR, 'refs');
const POC_A_PUBLIC_DIR = path.resolve(process.cwd(), 'public', 'assets', 'warfare', 'poc-a');
const POC_A_TILES_DIR = path.join(POC_A_PUBLIC_DIR, 'tiles');

const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const smoothstep = (e0: number, e1: number, x: number): number => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

/* -------------------------------------------------------------------------- */
/* Deterministic Seeded 2D Simplex & Cellular Noise                           */
/* -------------------------------------------------------------------------- */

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

const GRAD2: ReadonlyArray<readonly [number, number]> = [
  [1, 1],
  [-1, 1],
  [1, -1],
  [-1, -1],
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

const F2 = 0.5 * (Math.sqrt(3) - 1);
const G2 = (3 - Math.sqrt(3)) / 6;

function createSimplex2D(seed: number): (x: number, y: number) => number {
  const rand = mulberry32(seed);
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = p[i];
    p[i] = p[j];
    p[j] = tmp;
  }
  const perm = new Uint8Array(512);
  const permMod8 = new Uint8Array(512);
  for (let i = 0; i < 512; i++) {
    perm[i] = p[i & 255];
    permMod8[i] = perm[i] & 7;
  }

  return (xin: number, yin: number): number => {
    const s = (xin + yin) * F2;
    const i = Math.floor(xin + s);
    const j = Math.floor(yin + s);
    const t = (i + j) * G2;
    const X0 = i - t;
    const Y0 = j - t;
    const x0 = xin - X0;
    const y0 = yin - Y0;

    const i1 = x0 > y0 ? 1 : 0;
    const j1 = x0 > y0 ? 0 : 1;

    const x1 = x0 - i1 + G2;
    const y1 = y0 - j1 + G2;
    const x2 = x0 - 1 + 2 * G2;
    const y2 = y0 - 1 + 2 * G2;

    const ii = i & 255;
    const jj = j & 255;

    let n0 = 0;
    let t0 = 0.5 - x0 * x0 - y0 * y0;
    if (t0 > 0) {
      t0 *= t0;
      const g0 = GRAD2[permMod8[ii + perm[jj]]];
      n0 = t0 * t0 * (g0[0] * x0 + g0[1] * y0);
    }

    let n1 = 0;
    let t1 = 0.5 - x1 * x1 - y1 * y1;
    if (t1 > 0) {
      t1 *= t1;
      const g1 = GRAD2[permMod8[ii + i1 + perm[jj + j1]]];
      n1 = t1 * t1 * (g1[0] * x1 + g1[1] * y1);
    }

    let n2 = 0;
    let t2 = 0.5 - x2 * x2 - y2 * y2;
    if (t2 > 0) {
      t2 *= t2;
      const g2 = GRAD2[permMod8[ii + 1 + perm[jj + 1]]];
      n2 = t2 * t2 * (g2[0] * x2 + g2[1] * y2);
    }

    return 70 * (n0 + n1 + n2);
  };
}

function fbm(noise: (x: number, y: number) => number, x: number, y: number, octaves: number): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise(x * freq + i * 31.7, y * freq - i * 19.3);
    norm += amp;
    amp *= 0.5;
    freq *= 2.04;
  }
  return sum / norm;
}

function ridged(noise: (x: number, y: number) => number, x: number, y: number, octaves: number): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let weight = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    let signal = 1 - Math.abs(noise(x * freq + i * 17.1, y * freq + i * 29.9));
    signal = signal * signal * weight;
    weight = clamp(signal * 1.85, 0.2, 1.0);
    sum += signal * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.08;
  }
  return sum / norm;
}

/* -------------------------------------------------------------------------- */
/* Coarse Spatial Distance Grids for River & Border Wall                      */
/* -------------------------------------------------------------------------- */

function distToSegmentWithT(px: number, py: number, a: Point2D, b: Point2D): { d: number; t: number } {
  const vx = b.x - a.x;
  const vy = b.y - a.y;
  const len2 = vx * vx + vy * vy;
  if (len2 < 1e-6) return { d: Math.hypot(px - a.x, py - a.y), t: 0 };
  const t = clamp(((px - a.x) * vx + (py - a.y) * vy) / len2, 0, 1);
  return { d: Math.hypot(px - (a.x + vx * t), py - (a.y + vy * t)), t };
}

function resampleSmoothSpline(pts: readonly Point2D[], subsPerSeg = 12): Point2D[] {
  const out: Point2D[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let s = 0; s < (i === pts.length - 2 ? subsPerSeg + 1 : subsPerSeg); s++) {
      const t = s / subsPerSeg;
      const t2 = t * t;
      const t3 = t2 * t;
      const x =
        0.5 *
        (2 * p1.x +
          (-p0.x + p2.x) * t +
          (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
          (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
      const y =
        0.5 *
        (2 * p1.y +
          (-p0.y + p2.y) * t +
          (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
          (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
      out.push({ x, y });
    }
  }
  return out;
}

function samplePolylineDist(
  px: number,
  py: number,
  pts: readonly Point2D[]
): { dist: number; param: number } {
  let bestD = Infinity;
  let bestParam = 0;
  const nSeg = pts.length - 1;
  for (let i = 0; i < nSeg; i++) {
    const { d, t } = distToSegmentWithT(px, py, pts[i], pts[i + 1]);
    if (d < bestD) {
      bestD = d;
      bestParam = (i + t) / nSeg;
    }
  }
  return { dist: bestD, param: bestParam };
}

/* -------------------------------------------------------------------------- */
/* Infrastructure & Contours Vector Overlay (Shared by POC A and POC B)       */
/* -------------------------------------------------------------------------- */

function extractMarchingContoursSvg(
  dem: Float32Array,
  waterMask: Float32Array,
  gw: number,
  gh: number,
  stepPx: number,
  minorLevels: number[],
  majorLevels: number[]
): { minorPath: string; majorPath: string } {
  const buildLevel = (levels: number[]): string => {
    const chunks: string[] = [];
    for (const lv of levels) {
      for (let j = 0; j + stepPx < gh; j += stepPx) {
        const y = j;
        for (let i = 0; i + stepPx < gw; i += stepPx) {
          const i0 = j * gw + i;
          const i1 = j * gw + i + stepPx;
          const i2 = (j + stepPx) * gw + i + stepPx;
          const i3 = (j + stepPx) * gw + i;
          if (
            waterMask[i0] > 0.25 ||
            waterMask[i1] > 0.25 ||
            waterMask[i2] > 0.25 ||
            waterMask[i3] > 0.25
          ) {
            continue;
          }
          const a = dem[i0];
          const b = dem[i1];
          const c = dem[i2];
          const d = dem[i3];
          let idx = 0;
          if (a > lv) idx |= 8;
          if (b > lv) idx |= 4;
          if (c > lv) idx |= 2;
          if (d > lv) idx |= 1;
          if (idx === 0 || idx === 15) continue;

          const x = i;
          const f = (p: number, q: number) => (lv - p) / (q - p || 1e-6);
          const T: [number, number] = [x + stepPx * f(a, b), y];
          const R: [number, number] = [x + stepPx, y + stepPx * f(b, c)];
          const B: [number, number] = [x + stepPx * f(d, c), y + stepPx];
          const L: [number, number] = [x, y + stepPx * f(a, d)];
          const seg = (p: [number, number], q: [number, number]) => {
            chunks.push(`M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`);
          };
          switch (idx) {
            case 1:
              seg(L, B);
              break;
            case 2:
              seg(B, R);
              break;
            case 3:
              seg(L, R);
              break;
            case 4:
              seg(T, R);
              break;
            case 5:
              seg(T, R);
              seg(L, B);
              break;
            case 6:
              seg(T, B);
              break;
            case 7:
              seg(L, T);
              break;
            case 8:
              seg(L, T);
              break;
            case 9:
              seg(T, B);
              break;
            case 10:
              seg(L, T);
              seg(B, R);
              break;
            case 11:
              seg(T, R);
              break;
            case 12:
              seg(L, R);
              break;
            case 13:
              seg(R, B);
              break;
            case 14:
              seg(L, B);
              break;
            default:
              break;
          }
        }
      }
    }
    return chunks.join('');
  };

  return {
    minorPath: buildLevel(minorLevels),
    majorPath: buildLevel(majorLevels),
  };
}

function buildInfrastructureOverlaySvg(minorContourPath: string, majorContourPath: string): string {
  const routes = buildPrerequisiteRoutes(WARFARE_SECTORS).filter((r) => r.tier === 'operational');
  const wallPts = BORDER_WALL_SPLINE.map((p) => `${p.x},${p.y}`).join(' ');

  const runwaySvg = (r: readonly [Point2D, Point2D], width: number) => {
    const cx = (r[0].x + r[1].x) / 2;
    const cy = (r[0].y + r[1].y) / 2;
    const len = Math.hypot(r[1].x - r[0].x, r[1].y - r[0].y);
    const ang = (Math.atan2(r[1].y - r[0].y, r[1].x - r[0].x) * 180) / Math.PI;
    return `
      <g transform="translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${ang.toFixed(2)})">
        <rect x="${(-len / 2 - 14).toFixed(1)}" y="${(-width * 0.9).toFixed(1)}" width="${(len + 28).toFixed(1)}" height="${(width * 1.8).toFixed(1)}" rx="6" fill="rgba(54, 58, 54, 0.55)" />
        <rect x="${(-len / 2).toFixed(1)}" y="${(-width / 2).toFixed(1)}" width="${len.toFixed(1)}" height="${width.toFixed(1)}" rx="2" fill="#3a4046" stroke="#5b646d" stroke-width="1.4" />
        <line x1="${(-len / 2 + 12).toFixed(1)}" y1="0" x2="${(len / 2 - 12).toFixed(1)}" y2="0" stroke="rgba(218, 224, 228, 0.42)" stroke-width="1.2" stroke-dasharray="10 8" />
        <rect x="${(-len / 2 + 4).toFixed(1)}" y="${(-width / 2 + 4).toFixed(1)}" width="12" height="${(width - 8).toFixed(1)}" fill="rgba(218, 224, 228, 0.25)" />
        <rect x="${(len / 2 - 16).toFixed(1)}" y="${(-width / 2 + 4).toFixed(1)}" width="12" height="${(width - 8).toFixed(1)}" fill="rgba(218, 224, 228, 0.25)" />
      </g>
    `;
  };

  // Red Dam concrete arch across the canyon centered at N04 (940, 310)
  const damCenter = THEATER_NODE_LAYOUTS.N04;
  const redDamSvg = `
    <g transform="translate(${damCenter.x}, ${damCenter.y}) rotate(-26)">
      <path d="M -52,-8 Q 0,-18 52,-8 L 56,10 Q 0,0 -56,10 Z" fill="rgba(16, 20, 24, 0.55)" transform="translate(3,4)" />
      <path d="M -52,-8 Q 0,-18 52,-8 L 55,8 Q 0,-2 -55,8 Z" fill="#6b747d" stroke="#8a949e" stroke-width="1.4" />
      <rect x="-34" y="6" width="68" height="22" rx="3" fill="rgba(78, 92, 102, 0.55)" stroke="rgba(154, 174, 188, 0.45)" stroke-width="1" />
      <g stroke="rgba(210, 226, 236, 0.35)" stroke-width="1.4">
        <line x1="-22" y1="8" x2="-22" y2="26" />
        <line x1="-8" y1="8" x2="-8" y2="26" />
        <line x1="8" y1="8" x2="8" y2="26" />
        <line x1="22" y1="8" x2="22" y2="26" />
      </g>
    </g>
  `;

  // Grounded physical gravel/service roads along surface operational corridors (exclude subterranean Black-Vault)
  const surfaceRoutes = routes.filter(
    (r) => !r.fromId.startsWith('V') && !r.toId.startsWith('V')
  );
  const roadPathsSvg = surfaceRoutes
    .map(
      (r) => `
      <path d="${r.pathD}" fill="none" stroke="rgba(26, 24, 21, 0.20)" stroke-width="5.2" stroke-linecap="round" />
      <path d="${r.pathD}" fill="none" stroke="rgba(104, 94, 80, 0.28)" stroke-width="2.2" stroke-linecap="round" />
    `
    )
    .join('\n');

  // 35 Diegetic concrete installation pads differentiated by archetype
  const padsSvg = THEATER_NODE_LIST.map((node) => {
    const r = node.padRadius;
    const isCitadel = node.landmarkTier === 'citadel' || node.landmarkTier === 'vault_apex';
    const outerR = r + 6;
    const padFill =
      node.biome === 'citadel_alpine'
        ? 'rgba(66, 74, 82, 0.72)'
        : node.biome === 'black_vault'
        ? 'rgba(46, 52, 58, 0.78)'
        : 'rgba(70, 76, 80, 0.64)';

    let footprint = `<circle r="${r}" fill="${padFill}" stroke="rgba(148, 158, 166, 0.36)" stroke-width="1.1" />`;
    if (node.archetype === 'systems_core') {
      const w = Math.round(r * 1.85);
      const h = Math.round(r * 1.45);
      footprint = `
        <rect x="${-w / 2 - 4}" y="${-h / 2 - 4}" width="${w + 8}" height="${h + 8}" rx="4" fill="rgba(56,54,48,0.42)" />
        <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="3" fill="${padFill}" stroke="rgba(148, 158, 166, 0.38)" stroke-width="1.1" />
        <line x1="${-w / 2 + 5}" y1="0" x2="${w / 2 - 5}" y2="0" stroke="rgba(164,174,184,0.18)" stroke-width="1" />
      `;
    } else if (node.archetype === 'fortified_emplacement') {
      const k = Math.round(r * 0.92);
      const c = Math.round(r * 0.42);
      const pts = `${-k},${-c} ${-c},${-k} ${c},${-k} ${k},${-c} ${k},${c} ${c},${k} ${-c},${k} ${-k},${c}`;
      footprint = `
        <polygon points="${pts}" fill="${padFill}" stroke="rgba(154,164,172,0.42)" stroke-width="1.2" />
      `;
    } else if (node.archetype === 'forward_outpost') {
      const k = Math.round(r * 0.94);
      footprint = `
        <rect x="${-k}" y="${-k}" width="${k * 2}" height="${k * 2}" rx="8" fill="rgba(64,62,54,0.48)" />
        <circle r="${Math.round(r * 0.78)}" fill="${padFill}" stroke="rgba(148,158,166,0.34)" stroke-width="1.1" />
      `;
    } else if (node.archetype === 'vault_seal') {
      const k = Math.round(r * 0.96);
      footprint = `
        <polygon points="0,${-k} ${k},0 0,${k} ${-k},0" fill="${padFill}" stroke="rgba(140,152,164,0.36)" stroke-width="1.1" />
      `;
    }

    return `
      <g transform="translate(${node.x}, ${node.y})">
        <circle r="${outerR}" fill="rgba(16, 18, 20, 0.34)" transform="translate(2.5, 3)" />
        <circle r="${outerR}" fill="rgba(62, 58, 50, 0.28)" />
        ${footprint}
        ${
          isCitadel
            ? `<circle r="${Math.round(r * 0.68)}" fill="rgba(44, 50, 56, 0.76)" stroke="rgba(176, 186, 196, 0.38)" stroke-width="1.1" />
               <path d="M${-r + 4} 0 H${r - 4} M0 ${-r + 4} V${r - 4}" stroke="rgba(180, 190, 200, 0.2)" stroke-width="1" />`
            : ''
        }
        ${
          node.id === 'ARSENAL'
            ? `<circle cx="-28" cy="24" r="13" fill="#3a4148" stroke="rgba(218,224,228,0.38)" stroke-width="1.1" />
               <circle cx="-28" cy="24" r="8" fill="none" stroke="rgba(224,155,50,0.42)" stroke-width="1.1" />`
            : ''
        }
      </g>
    `;
  }).join('\n');

  // Subtle MGRS frame ticks only (never a grid)
  const ticks: string[] = [];
  for (let x = 240; x < THEATER_WORLD_WIDTH; x += 240) {
    ticks.push(`<line x1="${x}" y1="0" x2="${x}" y2="10" />`);
    ticks.push(`<line x1="${x}" y1="${THEATER_WORLD_HEIGHT - 10}" x2="${x}" y2="${THEATER_WORLD_HEIGHT}" />`);
  }
  for (let y = 240; y < THEATER_WORLD_HEIGHT; y += 240) {
    ticks.push(`<line x1="0" y1="${y}" x2="10" y2="${y}" />`);
    ticks.push(`<line x1="${THEATER_WORLD_WIDTH - 10}" y1="${y}" x2="${THEATER_WORLD_WIDTH}" y2="${y}" />`);
  }

  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="${MW}" height="${MH}" viewBox="0 0 ${THEATER_WORLD_WIDTH} ${THEATER_WORLD_HEIGHT}">
      <!-- Baked Elevation Contours (1.6x coordinates scaled back to 3600x1560 via transform) -->
      <g transform="scale(${(1 / MASTER_SCALE).toFixed(6)})" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="${minorContourPath}" stroke="rgba(224, 234, 228, 0.075)" stroke-width="1.15" />
        <path d="${majorContourPath}" stroke="rgba(230, 240, 235, 0.14)" stroke-width="1.65" />
      </g>

      <!-- Grounded military gravel roads -->
      <g>${roadPathsSvg}</g>

      <!-- Northern Border Wall concrete barrier & ESE cast shadow -->
      <g fill="none" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="${wallPts}" stroke="rgba(12, 15, 18, 0.55)" stroke-width="11" transform="translate(3.5, 2)" />
        <polyline points="${wallPts}" stroke="#59626a" stroke-width="6.5" />
        <polyline points="${wallPts}" stroke="#87919b" stroke-width="2.1" />
      </g>

      <!-- Airfield runways (Hangar Delta & Sector Airfield) -->
      ${runwaySvg(HANGAR_DELTA_RUNWAY, 24)}
      ${runwaySvg(SECTOR_AIRFIELD_RUNWAY, 22)}

      <!-- Red Dam concrete crest -->
      ${redDamSvg}

      <!-- 35 Grounded Concrete Installation Pads -->
      <g>${padsSvg}</g>

      <!-- Perimeter MGRS ruler ticks -->
      <g stroke="rgba(220, 230, 238, 0.24)" stroke-width="1.2">${ticks.join('')}</g>
    </svg>
  `;
}

function buildCalibrationSvg(title: string, outW = 2400, outH = 1040): string {
  const markers = THEATER_NODE_LIST.map(
    (n) => `
      <g transform="translate(${n.x}, ${n.y})">
        <circle r="${n.padRadius}" fill="none" stroke="#f2be63" stroke-width="1.8" stroke-dasharray="4 3" />
        <line x1="-12" y1="0" x2="12" y2="0" stroke="#e09b32" stroke-width="1.5" />
        <line x1="0" y1="-12" x2="0" y2="12" stroke="#e09b32" stroke-width="1.5" />
        <text x="0" y="${n.padRadius + 16}" text-anchor="middle" fill="#f4f6f8" stroke="#0c1014" stroke-width="3.5" paint-order="stroke" font-family="monospace" font-size="13" font-weight="700">${n.id}</text>
      </g>
    `
  ).join('');

  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="${outW}" height="${outH}" viewBox="0 0 ${THEATER_WORLD_WIDTH} ${THEATER_WORLD_HEIGHT}">
      <rect x="24" y="20" width="520" height="36" rx="4" fill="rgba(16, 20, 24, 0.82)" stroke="#e09b32" stroke-width="1.2" />
      <text x="40" y="43" fill="#f4f6f8" font-family="monospace" font-size="16" font-weight="700">${title} — 35-NODE CALIBRATION</text>
      ${markers}
    </svg>
  `;
}

/* -------------------------------------------------------------------------- */
/* Master Terrain Synthesis                                                   */
/* -------------------------------------------------------------------------- */

async function main() {
  const t0 = Date.now();
  fs.mkdirSync(MASTERS_DIR, { recursive: true });
  fs.mkdirSync(REFS_DIR, { recursive: true });
  fs.mkdirSync(POC_A_TILES_DIR, { recursive: true });

  console.log(`[POC A] Synthesizing ${MW}x${MH} elevation field & hydrology...`);

  const nMacro = createSimplex2D(4109);
  const nRidge = createSimplex2D(7919);
  const nDetail = createSimplex2D(2311);
  const nCanopy = createSimplex2D(9091);
  const nMicro = createSimplex2D(5503);

  // Coarse 4px spatial grid (1440 x 624) for fast river & wall signed-distance lookup
  const CW = Math.ceil(MW / 4) + 1;
  const CH = Math.ceil(MH / 4) + 1;
  const cRiverDist = new Float32Array(CW * CH);
  const cRiverParam = new Float32Array(CW * CH);
  const cWallDist = new Float32Array(CW * CH);

  const smoothRiver = resampleSmoothSpline(RED_DAM_RIVER_SPLINE, 12);

  for (let j = 0; j < CH; j++) {
    const wy = (j * 4) / MASTER_SCALE;
    for (let i = 0; i < CW; i++) {
      const wx = (i * 4) / MASTER_SCALE;
      const idx = j * CW + i;
      const meander = fbm(nDetail, wx * 0.005, wy * 0.005, 2) * 18;
      const riv = samplePolylineDist(wx + meander, wy, smoothRiver);
      cRiverDist[idx] = riv.dist;
      cRiverParam[idx] = riv.param;
      cWallDist[idx] = samplePolylineDist(wx, wy, BORDER_WALL_SPLINE).dist;
    }
  }

  const sampleCoarse = (buf: Float32Array, px: number, py: number): number => {
    const gx = clamp(px / 4, 0, CW - 1.001);
    const gy = clamp(py / 4, 0, CH - 1.001);
    const ix = gx | 0;
    const iy = gy | 0;
    const fx = gx - ix;
    const fy = gy - iy;
    const i0 = iy * CW + ix;
    const v00 = buf[i0];
    const v10 = buf[i0 + 1];
    const v01 = buf[i0 + CW];
    const v11 = buf[i0 + CW + 1];
    return lerp(lerp(v00, v10, fx), lerp(v01, v11, fx), fy);
  };

  // Precompute pad flattening records in master pixel units
  const pads = THEATER_NODE_LIST.map((n) => ({
    x: n.x,
    y: n.y,
    rInner: n.padRadius * 1.15,
    rOuter: n.padRadius * 2.4,
    targetH: 0,
  }));

  const evalBaseTerrainHeight = (wx: number, wy: number, rDist: number, rParam: number, wDist: number): number => {
    const warpX = fbm(nDetail, wx * 0.0022, wy * 0.0022, 3) * 85;
    const warpY = fbm(nDetail, wx * 0.0022 + 52.3, wy * 0.0022 - 17.8, 3) * 85;
    const qx = wx + warpX;
    const qy = wy + warpY;

    const broad = fbm(nMacro, qx * 0.0014, qy * 0.0014, 4) * 0.5 + 0.5;
    const ridges = ridged(nRidge, qx * 0.0023, qy * 0.0023, 5);
    const fine = fbm(nMicro, wx * 0.011, wy * 0.011, 3) * 0.035;

    // West-to-east geological progression:
    // West lowlands (0.20) -> Border canyon & Watchtower ridge (0.38) -> IronCore massif (0.56) -> Citadel alpine (0.94) -> East Vault glacial wall drop (0.44)
    const eastRamp =
      0.19 +
      smoothstep(220, 1280, wx) * 0.14 +
      smoothstep(1260, 2150, wx) * 0.19 +
      smoothstep(2360, 2940, wx) * 0.34 -
      smoothstep(3040, 3550, wx) * 0.36;

    // Southern Watchtower Ridge spur (N05, N06 zone)
    const watchtowerRidge =
      smoothstep(600, 950, wx) * (1 - smoothstep(1150, 1450, wx)) * smoothstep(820, 1250, wy) * 0.13;

    // Citadel Zero Summit peak focus near N29 (2960, 520)
    const distSummit = Math.hypot((wx - 2910) * 0.9, (wy - 520) * 1.12);
    const summitPeak = Math.exp(-(distSummit * distSummit) / (410 * 410)) * 0.25;

    // Alpine ridge intensity grows strongly in Act II/III and keeps faceted rock ridges in Vault east face
    const ridgeWeight = 0.14 + smoothstep(1150, 2550, wx) * 0.38;
    let h = eastRamp + watchtowerRidge + summitPeak + (broad - 0.45) * 0.18 + (ridges - 0.35) * ridgeWeight + fine;

    // Carve Red River Canyon along RED_DAM_RIVER_SPLINE
    // Upstream (rParam < 0.21 -> north of Red Dam N04 at (940,310)): wider impounded canyon
    const damParam = 0.215;
    const isUpstream = rParam < damParam;
    const canyonW = isUpstream ? 118 : 88;
    const canyonCut = (1 - smoothstep(14, canyonW, rDist)) * (isUpstream ? 0.17 : 0.22);
    h -= canyonCut;

    // Subtle flooded Bravo Bunker drainage basin around N19 (2030, 760)
    const dBravo = Math.hypot(wx - 2030, wy - 760);
    if (dBravo < 130) h -= (1 - smoothstep(25, 130, dBravo)) * 0.08;

    // Level Sector Airfield plateau around N08 (1220, 490) & Hangar Delta (210, 1260)
    const dAirfield = Math.hypot((wx - 1220) * 0.78, wy - 490);
    if (dAirfield < 140) h = lerp(h, 0.355, (1 - smoothstep(55, 140, dAirfield)) * 0.85);
    const dHangar = Math.hypot((wx - 210) * 0.78, wy - 1260);
    if (dHangar < 145) h = lerp(h, 0.22, (1 - smoothstep(65, 145, dHangar)) * 0.9);

    // Clear level corridor along Northern Border Wall
    if (wDist < 36) h = lerp(h, 0.29, (1 - smoothstep(8, 36, wDist)) * 0.55);

    return clamp(h, 0.04, 0.99);
  };

  // Sample target elevation at each of the 35 pad centers
  for (const pad of pads) {
    const px = pad.x * MASTER_SCALE;
    const py = pad.y * MASTER_SCALE;
    pad.targetH = evalBaseTerrainHeight(
      pad.x,
      pad.y,
      sampleCoarse(cRiverDist, px, py),
      sampleCoarse(cRiverParam, px, py),
      sampleCoarse(cWallDist, px, py)
    );
  }

  const dem = new Float32Array(MW * MH);
  const waterMask = new Float32Array(MW * MH);
  const riverMeanderNoise = createSimplex2D(3301);

  for (let py = 0; py < MH; py++) {
    const wy = py / MASTER_SCALE;
    for (let px = 0; px < MW; px++) {
      const wx = px / MASTER_SCALE;
      const idx = py * MW + px;
      const rDist = sampleCoarse(cRiverDist, px, py);
      const rParam = sampleCoarse(cRiverParam, px, py);
      const wDist = sampleCoarse(cWallDist, px, py);

      let h = evalBaseTerrainHeight(wx, wy, rDist, rParam, wDist);

      // Smoothly grade installation terraces so every pad integrates cleanly into mountain/valley slopes
      for (let p = 0; p < pads.length; p++) {
        const pad = pads[p];
        const dx = wx - pad.x;
        const dy = wy - pad.y;
        if (Math.abs(dx) > pad.rOuter || Math.abs(dy) > pad.rOuter) continue;
        const d = Math.hypot(dx, dy);
        if (d < pad.rOuter) {
          const blend = 1 - smoothstep(pad.rInner, pad.rOuter, d);
          h = lerp(h, pad.targetH, blend * 0.92);
        }
      }

      dem[idx] = h;

      // Water channel mask: wide reservoir north of Red Dam (rParam < 0.205), narrow whitewater channel below dam
      const bankWobble = riverMeanderNoise(wx * 0.025, wy * 0.025) * 6.5;
      const damWiden = rParam < 0.21 ? 42 * smoothstep(0.05, 0.205, rParam) + 22 : 13 + rParam * 7;
      const damGap = Math.abs(rParam - 0.215) < 0.014 ? 1 : 0; // dry dam wall crest itself
      const halfWidth = damWiden + bankWobble;
      if (!damGap && rDist < halfWidth) {
        const depth = clamp(1 - rDist / Math.max(4, halfWidth), 0, 1);
        waterMask[idx] = Math.pow(depth, 0.6);
      } else {
        // Subtle flooded subterranean retention canal south-west of N19 (Flooded Bravo Bunker Maze)
        const bx = wx - 2015;
        const by = wy - 815;
        const dCanal = Math.hypot(bx * 0.65, by * 1.45);
        if (dCanal < 46 && Math.hypot(wx - 2030, wy - 760) > 35) {
          const edgeWobble = riverMeanderNoise(wx * 0.05, wy * 0.05) * 6;
          waterMask[idx] = clamp((1 - smoothstep(18, 46 + edgeWobble, dCanal)) * 0.72, 0, 0.75);
        }
      }
    }
  }

  console.log(`[POC A] Computing WNW hillshade + 8-direction horizon AO...`);

  const hillAoGray = new Uint8Array(MW * MH);
  const waterMaskGray = new Uint8Array(MW * MH);
  const rawRgb = new Uint8Array(MW * MH * 3);

  // Light vector from WNW at 35 deg elevation
  const lx = -0.57;
  const ly = -0.57;
  const lz = 0.59;
  const zExag = 24.0;

  const AO_DIRS: ReadonlyArray<readonly [number, number]> = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [0.707, 0.707],
    [-0.707, 0.707],
    [0.707, -0.707],
    [-0.707, -0.707],
  ];
  const AO_RADII = [5, 13, 28, 54];

  for (let py = 0; py < MH; py++) {
    const wxBase = 0;
    const wy = py / MASTER_SCALE;
    const pyU = Math.max(0, py - 1);
    const pyD = Math.min(MH - 1, py + 1);

    for (let px = 0; px < MW; px++) {
      const wx = wxBase + px / MASTER_SCALE;
      const idx = py * MW + px;
      const h = dem[idx];

      // Central difference terrain normal
      const hl = dem[py * MW + Math.max(0, px - 1)];
      const hr = dem[py * MW + Math.min(MW - 1, px + 1)];
      const hu = dem[pyU * MW + px];
      const hd = dem[pyD * MW + px];
      const dx = (hr - hl) * zExag;
      const dy = (hd - hu) * zExag;
      const invLen = 1 / Math.hypot(dx, dy, 1);
      const nx = -dx * invLen;
      const ny = -dy * invLen;
      const nz = invLen;
      const slope = 1 - nz;

      const lambert = clamp(nx * lx + ny * ly + nz * lz, 0, 1);

      // 8-dir horizon ambient occlusion
      let occ = 0;
      for (let d = 0; d < 8; d++) {
        const ddx = AO_DIRS[d][0];
        const ddy = AO_DIRS[d][1];
        let maxHorizon = 0;
        for (let r = 0; r < 4; r++) {
          const rad = AO_RADII[r];
          const sx = clamp((px + ddx * rad) | 0, 0, MW - 1);
          const sy = clamp((py + ddy * rad) | 0, 0, MH - 1);
          const dh = (dem[sy * MW + sx] - h) / (rad * 0.011);
          if (dh > maxHorizon) maxHorizon = dh;
        }
        occ += clamp(maxHorizon * 0.55, 0, 0.85);
      }
      const ao = clamp(1 - occ / 8, 0.34, 1.0);

      // Lighting intensity (warm-neutral sun vs cool slate ambient shadows)
      const lightVal = clamp(0.28 + 0.78 * lambert, 0.24, 1.15) * (0.48 + 0.52 * ao);
      hillAoGray[idx] = clamp(Math.round(lightVal * 185), 0, 255);

      const wm = waterMask[idx];
      waterMaskGray[idx] = clamp(Math.round(wm * 255), 0, 255);

      // Biome Material Splatting
      const rDist = sampleCoarse(cRiverDist, px, py);
      const rParam = sampleCoarse(cRiverParam, px, py);
      const wDist = sampleCoarse(cWallDist, px, py);

      // Base earthy loam -> mineral scree transition (organic fBm rather than sine bands)
      const microTex = nMicro(wx * 0.09, wy * 0.09) * 0.5 + nDetail(wx * 0.035, wy * 0.035) * 0.5;
      const strataTex = fbm(nDetail, wx * 0.016 + h * 1.4, wy * 0.022 - h * 0.9, 3) * 0.5 + 0.5;

      // Grassland / scrub / boreal floor
      let matR = lerp(68, 86, strataTex * 0.4 + 0.3) + microTex * 10;
      let matG = lerp(74, 79, strataTex * 0.4 + 0.3) + microTex * 8;
      let matB = lerp(58, 63, strataTex * 0.4 + 0.3) + microTex * 6;

      // Dense Boreal Conifer Forest Canopy (west & Act I sheltered valleys, ragged firebreak around wall)
      const wallEdgeNoise = nDetail(wx * 0.028, wy * 0.028) * 14;
      const forestElevMask = 1 - smoothstep(0.46, 0.62, h);
      const forestWestMask = 1 - smoothstep(1380, 2150, wx);
      const forestSlopeMask = 1 - smoothstep(0.14, 0.30, slope);
      const forestWaterClear = smoothstep(8, 22, rDist);
      const forestWallClear = smoothstep(15, 34, wDist + wallEdgeNoise);
      const forestMacroPatch = smoothstep(-0.18, 0.24, fbm(nMacro, wx * 0.0045 + 11, wy * 0.0045 - 7, 3));
      const forestDensity =
        forestElevMask * forestWestMask * forestSlopeMask * forestWaterClear * forestWallClear * forestMacroPatch;

      if (forestDensity > 0.02) {
        // Multi-scale conifer crown bumps + micro crown directional shadow
        const c1 = nCanopy(wx * 0.24, wy * 0.24);
        const c2 = nCanopy(wx * 0.24 - 0.35, wy * 0.24 - 0.35);
        const crownLit = clamp(0.55 + (c1 - c2) * 1.4, 0.15, 1.15);
        const treeR = lerp(30, 56, crownLit) + microTex * 5;
        const treeG = lerp(42, 72, crownLit) + microTex * 6;
        const treeB = lerp(33, 52, crownLit) + microTex * 4;
        matR = lerp(matR, treeR, forestDensity);
        matG = lerp(matG, treeG, forestDensity);
        matB = lerp(matB, treeB, forestDensity);
      }

      // Exposed Basalt & Weathered Slate Cliffs (steep slopes & IronCore quarry faces)
      const rockBySlope = smoothstep(0.10, 0.26, slope);
      const rockByEast = smoothstep(1200, 1750, wx) * 0.52;
      const rockMask = clamp(Math.max(rockBySlope, rockByEast * (0.45 + 0.55 * strataTex)), 0, 1);
      if (rockMask > 0.01) {
        const rBase = lerp(46, 78, strataTex * 0.65 + (1 - slope) * 0.2) + microTex * 9;
        const rR = rBase * 0.96;
        const rG = rBase * 1.00;
        const rB = rBase * 1.06;
        matR = lerp(matR, rR, rockMask);
        matG = lerp(matG, rG, rockMask);
        matB = lerp(matB, rB, rockMask);
      }

      // High-Altitude Alpine Snow & Glacial Ridges (elev > 0.56, sheds cleanly off sheer rock cliffs)
      const snowAlt = smoothstep(0.55, 0.72, h + microTex * 0.045);
      const snowCliffShed = 1 - smoothstep(0.24, 0.44, slope);
      const snowMask = clamp(snowAlt * (0.18 + 0.82 * snowCliffShed), 0, 1);
      if (snowMask > 0.01) {
        // Cool slate snow shadows -> muted off-white sunlit snow ridges
        const sLit = clamp(0.35 + 0.65 * lambert + microTex * 0.1, 0, 1);
        const snR = lerp(112, 186, sLit);
        const snG = lerp(124, 196, sLit);
        const snB = lerp(138, 206, sLit);
        matR = lerp(matR, snR, snowMask);
        matG = lerp(matG, snG, snowMask);
        matB = lerp(matB, snB, snowMask);
      }

      // Apply directional lighting + horizon AO + subtle cool shadow tinting
      const shadowCool = (1 - lambert) * 0.22;
      let outR = matR * lightVal * (1 - shadowCool * 0.22);
      let outG = matG * lightVal * (1 - shadowCool * 0.05);
      let outB = matB * lightVal * (1 + shadowCool * 0.24);

      // Wet riparian riverbank darkening + cold slate river water
      if (rDist < 72 && wm <= 0.01) {
        const wetEdge = 1 - smoothstep(14, 48, rDist);
        outR *= 1 - wetEdge * 0.16;
        outG *= 1 - wetEdge * 0.14;
        outB *= 1 - wetEdge * 0.10;
      }

      if (wm > 0.01) {
        const waterDepth = clamp(wm, 0, 1);
        const wRipple = nMicro(wx * 0.14, wy * 0.14) * 0.5 + 0.5;
        let wR = lerp(52, 30, waterDepth) + wRipple * 6;
        let wG = lerp(76, 48, waterDepth) + wRipple * 7;
        let wB = lerp(88, 62, waterDepth) + wRipple * 8;
        // Subtle whitewater spillway turbulence just downstream of Red Dam N04
        if (rParam > 0.22 && rParam < 0.29) {
          const foam = (1 - smoothstep(0.22, 0.29, rParam)) * smoothstep(0.35, 0.85, wRipple);
          wR = lerp(wR, 146, foam * 0.65);
          wG = lerp(wG, 166, foam * 0.65);
          wB = lerp(wB, 178, foam * 0.65);
        }
        const waterBlend = smoothstep(0.01, 0.22, wm);
        outR = lerp(outR, wR, waterBlend);
        outG = lerp(outG, wG, waterBlend);
        outB = lerp(outB, wB, waterBlend);
      }

      // Subtle atmospheric altitude haze in deep canyons / distant alpine horizon
      const alpineHaze = smoothstep(2250, 3450, wx) * 0.08;
      outR = lerp(outR, 108, alpineHaze);
      outG = lerp(outG, 120, alpineHaze);
      outB = lerp(outB, 134, alpineHaze);

      const p3 = idx * 3;
      rawRgb[p3] = clamp(Math.round(outR), 0, 255);
      rawRgb[p3 + 1] = clamp(Math.round(outG), 0, 255);
      rawRgb[p3 + 2] = clamp(Math.round(outB), 0, 255);
    }
  }

  console.log(`[POC A] Extracting baked elevation contours & infrastructure overlay...`);

  const contours = extractMarchingContoursSvg(
    dem,
    waterMask,
    MW,
    MH,
    6,
    [0.24, 0.28, 0.32, 0.36, 0.44, 0.48, 0.52, 0.56, 0.64, 0.68, 0.72, 0.76, 0.84, 0.88, 0.92],
    [0.2, 0.4, 0.6, 0.8]
  );

  const infraSvg = buildInfrastructureOverlaySvg(contours.minorPath, contours.majorPath);
  const infraBuf = await sharp(Buffer.from(infraSvg)).resize(MW, MH).png().toBuffer();
  await fs.promises.writeFile(path.join(MASTERS_DIR, 'mask-infra-overlay.png'), infraBuf);

  // Save uncompressed registration masks and raw terrain master
  const heightGray = new Uint8Array(MW * MH);
  for (let i = 0; i < MW * MH; i++) heightGray[i] = clamp(Math.round(dem[i] * 255), 0, 255);

  await sharp(heightGray, { raw: { width: MW, height: MH, channels: 1 } })
    .png()
    .toFile(path.join(MASTERS_DIR, 'mask-height.png'));

  await sharp(hillAoGray, { raw: { width: MW, height: MH, channels: 1 } })
    .png()
    .toFile(path.join(MASTERS_DIR, 'mask-hillshade-ao.png'));

  await sharp(waterMaskGray, { raw: { width: MW, height: MH, channels: 1 } })
    .png()
    .toFile(path.join(MASTERS_DIR, 'mask-water.png'));

  const rawPngPath = path.join(MASTERS_DIR, 'poc-a-raw-terrain.png');
  await sharp(rawRgb, { raw: { width: MW, height: MH, channels: 3 } })
    .png({ compressionLevel: 6 })
    .toFile(rawPngPath);

  // Save clean downsampled & regional reference images for POC B Nano Banana pipeline
  await sharp(rawPngPath)
    .resize(2304, 998, { fit: 'fill' })
    .png()
    .toFile(path.join(REFS_DIR, 'ref-master-full.png'));

  const stripSpecs = [
    { name: 'ref-strip-west.png', left: 0, width: 2304 },
    { name: 'ref-strip-center.png', left: 1728, width: 2304 },
    { name: 'ref-strip-east.png', left: 3456, width: 2304 },
  ];
  for (const st of stripSpecs) {
    await sharp(rawPngPath)
      .extract({ left: st.left, top: 0, width: st.width, height: MH })
      .resize(1382, 1498)
      .png()
      .toFile(path.join(REFS_DIR, st.name));
  }

  // Composite POC A Master = Raw Terrain + Deterministic Infra/Pads/Contours
  const pocAMasterPath = path.join(MASTERS_DIR, 'poc-a-master.png');
  await sharp(rawPngPath)
    .composite([{ input: infraBuf, blend: 'over' }])
    .png({ compressionLevel: 6 })
    .toFile(pocAMasterPath);

  // Diagnostic calibration image with 35 exact crosshairs
  const calBuf = await sharp(Buffer.from(buildCalibrationSvg('POC A', 2400, 1040))).png().toBuffer();
  await sharp(pocAMasterPath)
    .resize(2400, 1040)
    .composite([{ input: calBuf, blend: 'over' }])
    .png()
    .toFile(path.join(MASTERS_DIR, 'calibration-poc-a-35-nodes.png'));

  // Produce production-ready WebP overview + 4x2 tiles + seamless cloud-shadow tile
  console.log(`[POC A] Writing WebP overview, 4x2 tiles, and cloud-shadow tile...`);
  await sharp(pocAMasterPath)
    .resize(OVERVIEW_W, OVERVIEW_H, { kernel: 'lanczos3' })
    .webp({ quality: 92, smartSubsample: true })
    .toFile(path.join(POC_A_PUBLIC_DIR, 'overview.webp'));

  for (let row = 0; row < TILE_ROWS; row++) {
    for (let col = 0; col < TILE_COLS; col++) {
      await sharp(pocAMasterPath)
        .extract({
          left: col * TILE_W,
          top: row * TILE_H,
          width: TILE_W,
          height: TILE_H,
        })
        .webp({ quality: 92, smartSubsample: true })
        .toFile(path.join(POC_A_TILES_DIR, `tile-${col}-${row}.webp`));
    }
  }

  // Generate seamless 512x512 cloud-shadow texture (tiling periodically in 2D via cosine blend)
  const CS = 512;
  const nCloud = createSimplex2D(8821);
  const cloudRgba = new Uint8Array(CS * CS * 4);
  for (let y = 0; y < CS; y++) {
    for (let x = 0; x < CS; x++) {
      // Toroidal sampling for seamless tiling
      const u = (x / CS) * Math.PI * 2;
      const v = (y / CS) * Math.PI * 2;
      const sx = Math.cos(u) * 2.2 + 4.5;
      const sy = Math.sin(u) * 2.2 + Math.cos(v) * 2.2 + 9.2;
      const sz = Math.sin(v) * 2.2 - 3.1;
      const n = fbm(nCloud, sx + sz * 0.4, sy - sz * 0.3, 4);
      const a = clamp(smoothstep(0.04, 0.42, n) * 165, 0, 180);
      const p4 = (y * CS + x) * 4;
      cloudRgba[p4] = 8;
      cloudRgba[p4 + 1] = 12;
      cloudRgba[p4 + 2] = 16;
      cloudRgba[p4 + 3] = Math.round(a);
    }
  }
  await sharp(cloudRgba, { raw: { width: CS, height: CS, channels: 4 } })
    .webp({ quality: 88 })
    .toFile(path.join(POC_A_PUBLIC_DIR, 'cloud-shadow-tile.webp'));

  const manifest = {
    version: 1,
    prototype: 'poc-a',
    worldWidth: THEATER_WORLD_WIDTH,
    worldHeight: THEATER_WORLD_HEIGHT,
    masterWidth: MW,
    masterHeight: MH,
    overviewWidth: OVERVIEW_W,
    overviewHeight: OVERVIEW_H,
    cols: TILE_COLS,
    rows: TILE_ROWS,
    tileWidth: TILE_W,
    tileHeight: TILE_H,
    overviewPath: '/assets/warfare/poc-a/overview.webp',
    tilePattern: '/assets/warfare/poc-a/tiles/tile-{col}-{row}.webp',
    cloudShadowPath: '/assets/warfare/poc-a/cloud-shadow-tile.webp',
  };
  await fs.promises.writeFile(
    path.join(POC_A_PUBLIC_DIR, 'manifest.json'),
    JSON.stringify(manifest, null, 2)
  );

  console.log(`[POC A] Complete in ${((Date.now() - t0) / 1000).toFixed(1)}s.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
