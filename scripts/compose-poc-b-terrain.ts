import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import {
  THEATER_NODE_LIST,
  THEATER_WORLD_HEIGHT,
  THEATER_WORLD_WIDTH,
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

const STRIP_W = 2304;
const CENTER_X = 1728;
const EAST_X = 3456;
const OVERLAP_W = 576;

const ARTIFACT_DIR =
  'C:\\Users\\Admin\\.gemini\\antigravity\\brain\\323fcfc7-7051-43f5-9281-6706bcf74459';
const NANO_SRC = {
  west: path.join(ARTIFACT_DIR, 'poc_b_nano_west_1797277533768.jpg'),
  center: path.join(ARTIFACT_DIR, 'poc_b_nano_center_1797277531731.jpg'),
  east: path.join(ARTIFACT_DIR, 'poc_b_nano_east_1797277541554.jpg'),
};

const MASTERS_DIR = path.resolve(process.cwd(), 'assets', 'warfare-masters');
const POC_A_PUBLIC_DIR = path.resolve(process.cwd(), 'public', 'assets', 'warfare', 'poc-a');
const POC_B_PUBLIC_DIR = path.resolve(process.cwd(), 'public', 'assets', 'warfare', 'poc-b');
const POC_B_TILES_DIR = path.join(POC_B_PUBLIC_DIR, 'tiles');

const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const smoothstep = (e0: number, e1: number, x: number): number => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

interface ChannelStats {
  meanR: number;
  meanG: number;
  meanB: number;
  stdR: number;
  stdG: number;
  stdB: number;
  count: number;
}

function measureOverlapStats(
  buf: Uint8Array,
  stripStartX: number,
  x0: number,
  x1: number,
  excludeBrightSnow: boolean,
  partnerBuf?: Uint8Array,
  partnerStartX?: number
): ChannelStats {
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let sumR2 = 0;
  let sumG2 = 0;
  let sumB2 = 0;
  let count = 0;

  for (let y = 0; y < MH; y += 2) {
    for (let wx = x0; wx < x1; wx += 2) {
      const lx = wx - stripStartX;
      const idx = (y * STRIP_W + lx) * 3;
      const r = buf[idx];
      const g = buf[idx + 1];
      const b = buf[idx + 2];
      if (excludeBrightSnow) {
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        if (lum > 165) continue;
        if (partnerBuf && partnerStartX !== undefined) {
          const plx = wx - partnerStartX;
          const pidx = (y * STRIP_W + plx) * 3;
          const pLum =
            0.299 * partnerBuf[pidx] + 0.587 * partnerBuf[pidx + 1] + 0.114 * partnerBuf[pidx + 2];
          if (pLum > 165) continue;
        }
      }
      sumR += r;
      sumG += g;
      sumB += b;
      sumR2 += r * r;
      sumG2 += g * g;
      sumB2 += b * b;
      count++;
    }
  }

  const inv = 1 / Math.max(1, count);
  const meanR = sumR * inv;
  const meanG = sumG * inv;
  const meanB = sumB * inv;
  return {
    meanR,
    meanG,
    meanB,
    stdR: Math.sqrt(Math.max(1, sumR2 * inv - meanR * meanR)),
    stdG: Math.sqrt(Math.max(1, sumG2 * inv - meanG * meanG)),
    stdB: Math.sqrt(Math.max(1, sumB2 * inv - meanB * meanB)),
    count,
  };
}

function applyAffineMatch(
  buf: Uint8Array,
  srcStats: ChannelStats,
  tgtStats: ChannelStats,
  strength = 0.6
): { gain: [number, number, number]; bias: [number, number, number] } {
  const gR = clamp(tgtStats.stdR / srcStats.stdR, 0.85, 1.18);
  const gG = clamp(tgtStats.stdG / srcStats.stdG, 0.85, 1.18);
  const gB = clamp(tgtStats.stdB / srcStats.stdB, 0.85, 1.18);

  const bR = clamp(tgtStats.meanR - gR * srcStats.meanR, -16, 16);
  const bG = clamp(tgtStats.meanG - gG * srcStats.meanG, -16, 16);
  const bB = clamp(tgtStats.meanB - gB * srcStats.meanB, -16, 16);

  for (let i = 0; i < buf.length; i += 3) {
    const r = buf[i];
    const g = buf[i + 1];
    const b = buf[i + 2];
    buf[i] = clamp(Math.round(lerp(r, r * gR + bR, strength)), 0, 255);
    buf[i + 1] = clamp(Math.round(lerp(g, g * gG + bG, strength)), 0, 255);
    buf[i + 2] = clamp(Math.round(lerp(b, b * gB + bB, strength)), 0, 255);
  }

  return {
    gain: [gR, gG, gB],
    bias: [bR, bG, bB],
  };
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

function measureVerticalBoundaryDelta(
  rgb: Uint8Array,
  xLeft: number
): { meanAbsDiff: number; maxAbsDiff: number } {
  let sum = 0;
  let maxD = 0;
  let count = 0;
  for (let y = 0; y < MH; y++) {
    const iL = (y * MW + xLeft) * 3;
    const iR = (y * MW + xLeft + 1) * 3;
    const d =
      (Math.abs(rgb[iL] - rgb[iR]) +
        Math.abs(rgb[iL + 1] - rgb[iR + 1]) +
        Math.abs(rgb[iL + 2] - rgb[iR + 2])) /
      3;
    sum += d;
    if (d > maxD) maxD = d;
    count++;
  }
  return { meanAbsDiff: sum / Math.max(1, count), maxAbsDiff: maxD };
}

async function main() {
  const t0 = Date.now();
  fs.mkdirSync(MASTERS_DIR, { recursive: true });
  fs.mkdirSync(POC_B_TILES_DIR, { recursive: true });

  console.log('[POC B] Archiving Nano Banana regional plates cleanly to lossless PNG masters...');
  await Promise.all([
    sharp(NANO_SRC.west).png().toFile(path.join(MASTERS_DIR, 'poc-b-nano-west.png')),
    sharp(NANO_SRC.center).png().toFile(path.join(MASTERS_DIR, 'poc-b-nano-center.png')),
    sharp(NANO_SRC.east).png().toFile(path.join(MASTERS_DIR, 'poc-b-nano-east.png')),
  ]);

  console.log('[POC B] Decoding and resizing regional strips to 2304x2496 raw RGB...');
  const [westRgb, centerRgb, eastRgb] = await Promise.all([
    sharp(path.join(MASTERS_DIR, 'poc-b-nano-west.png'))
      .resize(STRIP_W, MH, { fit: 'fill', kernel: 'lanczos3' })
      .removeAlpha()
      .raw()
      .toBuffer(),
    sharp(path.join(MASTERS_DIR, 'poc-b-nano-center.png'))
      .resize(STRIP_W, MH, { fit: 'fill', kernel: 'lanczos3' })
      .removeAlpha()
      .raw()
      .toBuffer(),
    sharp(path.join(MASTERS_DIR, 'poc-b-nano-east.png'))
      .resize(STRIP_W, MH, { fit: 'fill', kernel: 'lanczos3' })
      .removeAlpha()
      .raw()
      .toBuffer(),
  ]);

  const west = new Uint8Array(westRgb);
  const center = new Uint8Array(centerRgb);
  const east = new Uint8Array(eastRgb);

  console.log('[POC B] Performing per-channel affine seam matching across 576px overlaps...');
  const westOverlapStats = measureOverlapStats(west, 0, CENTER_X, STRIP_W, false);
  const centerLeftOverlapStats = measureOverlapStats(center, CENTER_X, CENTER_X, STRIP_W, false);
  const westAdj = applyAffineMatch(west, westOverlapStats, centerLeftOverlapStats, 0.6);

  const centerRightOverlapStats = measureOverlapStats(
    center,
    CENTER_X,
    EAST_X,
    CENTER_X + STRIP_W,
    true,
    east,
    EAST_X
  );
  const eastOverlapStats = measureOverlapStats(
    east,
    EAST_X,
    EAST_X,
    CENTER_X + STRIP_W,
    true,
    center,
    CENTER_X
  );
  const eastAdj = applyAffineMatch(east, eastOverlapStats, centerRightOverlapStats, 0.6);

  console.log(
    `[POC B] West affine adjust gain=[${westAdj.gain.map((v) => v.toFixed(3)).join(', ')}] bias=[${westAdj.bias.map((v) => v.toFixed(2)).join(', ')}]`
  );
  console.log(
    `[POC B] East affine adjust (non-snow samples=${eastOverlapStats.count}) gain=[${eastAdj.gain.map((v) => v.toFixed(3)).join(', ')}] bias=[${eastAdj.bias.map((v) => v.toFixed(2)).join(', ')}]`
  );

  console.log('[POC B] Loading authoritative registration masks & POC A water baseline...');
  const [hillAoBuf, waterMaskBuf, pocARawBuf, infraBuf] = await Promise.all([
    sharp(path.join(MASTERS_DIR, 'mask-hillshade-ao.png')).raw().toBuffer(),
    sharp(path.join(MASTERS_DIR, 'mask-water.png')).raw().toBuffer(),
    sharp(path.join(MASTERS_DIR, 'poc-a-raw-terrain.png')).removeAlpha().raw().toBuffer(),
    fs.promises.readFile(path.join(MASTERS_DIR, 'mask-infra-overlay.png')),
  ]);

  const outRgb = new Uint8Array(MW * MH * 3);

  console.log('[POC B] Blending strips (cosine feathering) & locking deterministic geography...');
  for (let y = 0; y < MH; y++) {
    const rowOff = y * MW;
    const stripRowOff = y * STRIP_W;

    for (let mx = 0; mx < MW; mx++) {
      let r = 0;
      let g = 0;
      let b = 0;

      if (mx < CENTER_X) {
        const si = (stripRowOff + mx) * 3;
        r = west[si];
        g = west[si + 1];
        b = west[si + 2];
      } else if (mx < STRIP_W) {
        const t = (mx - CENTER_X) / OVERLAP_W;
        const wCenter = 0.5 - 0.5 * Math.cos(Math.PI * t);
        const wWest = 1 - wCenter;
        const siW = (stripRowOff + mx) * 3;
        const siC = (stripRowOff + (mx - CENTER_X)) * 3;
        r = west[siW] * wWest + center[siC] * wCenter;
        g = west[siW + 1] * wWest + center[siC + 1] * wCenter;
        b = west[siW + 2] * wWest + center[siC + 2] * wCenter;
      } else if (mx < EAST_X) {
        const siC = (stripRowOff + (mx - CENTER_X)) * 3;
        r = center[siC];
        g = center[siC + 1];
        b = center[siC + 2];
      } else if (mx < CENTER_X + STRIP_W) {
        const t = (mx - EAST_X) / OVERLAP_W;
        const wEast = 0.5 - 0.5 * Math.cos(Math.PI * t);
        const wCenter = 1 - wEast;
        const siC = (stripRowOff + (mx - CENTER_X)) * 3;
        const siE = (stripRowOff + (mx - EAST_X)) * 3;
        r = center[siC] * wCenter + east[siE] * wEast;
        g = center[siC + 1] * wCenter + east[siE + 1] * wEast;
        b = center[siC + 2] * wCenter + east[siE + 2] * wEast;
      } else {
        const siE = (stripRowOff + (mx - EAST_X)) * 3;
        r = east[siE];
        g = east[siE + 1];
        b = east[siE + 2];
      }

      const idx = rowOff + mx;
      const p3 = idx * 3;

      // 1. Subtle deterministic hillshade & horizon AO relief lock (blend weight 0.35)
      const hByte = hillAoBuf[idx];
      const reliefGain = clamp(0.86 + (hByte / 255 - 0.5) * 0.28, 0.76, 1.12);
      const modulatedGain = lerp(1.0, reliefGain, 0.35);
      r *= modulatedGain;
      g *= modulatedGain;
      b *= modulatedGain;

      // 2. Soft-knee overcast alpine snow highlight restraint (keep snow within ~185-195 max luminance)
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (lum > 148) {
        const excess = lum - 148;
        const targetLum = 148 + excess * 0.48;
        const scale = targetLum / lum;
        r = r * scale - Math.min(4, excess * 0.08);
        g = g * scale - Math.min(1, excess * 0.02);
        b = b * scale + Math.min(4, excess * 0.08);
      }

      // 3. Austere Black-Vault eastern cold glacial atmospheric grade (wx = 3040..3240 -> mx = 4864..5184)
      if (mx >= 4864) {
        const tVault = smoothstep(4864, 5184, mx);
        r *= lerp(1.0, 0.9, tVault);
        g *= lerp(1.0, 0.92, tVault);
        b *= lerp(1.0, 0.96, tVault);
      }

      // 4. Authoritative water channel & N19 tarn geometry alignment while preserving Nano Banana rapids/rock
      const wm = waterMaskBuf[idx] / 255;
      if (wm > 0.02) {
        const waterAlpha = 0.55 * smoothstep(0.02, 0.35, wm);
        r = lerp(r, pocARawBuf[p3], waterAlpha);
        g = lerp(g, pocARawBuf[p3 + 1], waterAlpha);
        b = lerp(b, pocARawBuf[p3 + 2], waterAlpha);
      }

      outRgb[p3] = clamp(Math.round(r), 0, 255);
      outRgb[p3 + 1] = clamp(Math.round(g), 0, 255);
      outRgb[p3 + 2] = clamp(Math.round(b), 0, 255);
    }
  }

  // Seam & tile boundary verification diagnostics
  const seamBounds = [1439, 1728, 2016, 2303, 2879, 3456, 3744, 4031, 4319];
  console.log('[POC B] Vertical pixel continuity check across overlap & tile seams:');
  for (const xLeft of seamBounds) {
    const s = measureVerticalBoundaryDelta(outRgb, xLeft);
    console.log(
      `  seam x=${xLeft}->${xLeft + 1}: meanAbsDelta=${s.meanAbsDiff.toFixed(2)}, maxAbsDelta=${s.maxAbsDiff.toFixed(1)}`
    );
  }

  const pocBRawPath = path.join(MASTERS_DIR, 'poc-b-raw-terrain.png');
  await sharp(outRgb, { raw: { width: MW, height: MH, channels: 3 } })
    .png({ compressionLevel: 6 })
    .toFile(pocBRawPath);

  const pocBMasterPath = path.join(MASTERS_DIR, 'poc-b-master.png');
  await sharp(pocBRawPath)
    .composite([{ input: infraBuf, blend: 'over' }])
    .png({ compressionLevel: 6 })
    .toFile(pocBMasterPath);

  console.log('[POC B] Generating 35-node calibration plate...');
  const calSvg = Buffer.from(buildCalibrationSvg('POC B', 2400, 1040));
  const calOverlay = await sharp(calSvg).resize(2400, 1040).png().toBuffer();
  const base2400 = await sharp(pocBMasterPath)
    .resize(2400, 1040, { fit: 'fill', kernel: 'lanczos3' })
    .png()
    .toBuffer();
  await sharp(base2400)
    .composite([{ input: calOverlay, blend: 'over' }])
    .png()
    .toFile(path.join(MASTERS_DIR, 'calibration-poc-b-35-nodes.png'));

  console.log('[POC B] Writing production-ready WebP overview, 4x2 tiles, cloud shadow & manifest...');
  await sharp(pocBMasterPath)
    .resize(OVERVIEW_W, OVERVIEW_H, { kernel: 'lanczos3' })
    .webp({ quality: 92, smartSubsample: true })
    .toFile(path.join(POC_B_PUBLIC_DIR, 'overview.webp'));

  for (let row = 0; row < TILE_ROWS; row++) {
    for (let col = 0; col < TILE_COLS; col++) {
      await sharp(pocBMasterPath)
        .extract({
          left: col * TILE_W,
          top: row * TILE_H,
          width: TILE_W,
          height: TILE_H,
        })
        .webp({ quality: 92, smartSubsample: true })
        .toFile(path.join(POC_B_TILES_DIR, `tile-${col}-${row}.webp`));
    }
  }

  await fs.promises.copyFile(
    path.join(POC_A_PUBLIC_DIR, 'cloud-shadow-tile.webp'),
    path.join(POC_B_PUBLIC_DIR, 'cloud-shadow-tile.webp')
  );

  const manifest = {
    version: 1,
    prototype: 'poc-b',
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
    overviewPath: '/assets/warfare/poc-b/overview.webp',
    tilePattern: '/assets/warfare/poc-b/tiles/tile-{col}-{row}.webp',
    cloudShadowPath: '/assets/warfare/poc-b/cloud-shadow-tile.webp',
  };
  await fs.promises.writeFile(
    path.join(POC_B_PUBLIC_DIR, 'manifest.json'),
    JSON.stringify(manifest, null, 2)
  );

  const filesToStat = [
    path.join(MASTERS_DIR, 'poc-b-raw-terrain.png'),
    pocBMasterPath,
    path.join(MASTERS_DIR, 'calibration-poc-b-35-nodes.png'),
    path.join(POC_B_PUBLIC_DIR, 'overview.webp'),
    ...Array.from({ length: TILE_ROWS }, (_, r) =>
      Array.from({ length: TILE_COLS }, (__, c) =>
        path.join(POC_B_TILES_DIR, `tile-${c}-${r}.webp`)
      )
    ).flat(),
  ];

  console.log('[POC B] Asset byte sizes:');
  for (const f of filesToStat) {
    const st = await fs.promises.stat(f);
    console.log(`  ${path.relative(process.cwd(), f)}: ${(st.size / 1024).toFixed(1)} KiB`);
  }

  console.log(`[POC B] Complete in ${((Date.now() - t0) / 1000).toFixed(1)}s.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
