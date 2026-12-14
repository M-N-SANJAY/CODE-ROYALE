import {
  ARCHETYPE_META,
  type InstallationArchetype,
  type LandmarkTier,
  type TheaterBiomeKey,
} from './theaterPalette';

export const THEATER_WORLD_WIDTH = 3600;
export const THEATER_MAIN_WIDTH = 3140;
export const THEATER_WORLD_HEIGHT = 1560;
export const STRATEGIC_EDGE_DX_THRESHOLD = 850;

export interface Point2D {
  x: number;
  y: number;
}

export interface Rect2D {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface AABB2D {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export interface CubicSegment {
  p0: Point2D;
  c1: Point2D;
  c2: Point2D;
  p1: Point2D;
}

export type RouteTier = 'operational' | 'strategic';
export type SpineChannel = 'none' | 'north_ridge' | 'south_valley';

export interface TheaterNodeLayout {
  id: string;
  x: number;
  y: number;
  biome: TheaterBiomeKey;
  archetype: InstallationArchetype;
  landmarkTier: LandmarkTier;
  canonicalSite: string;
  padRadius: number;
  isVault: boolean;
}

export interface TheaterActBounds {
  track: 'INTERVIEW' | 'ACT1' | 'ACT2' | 'ACT3' | 'BLACK_VAULT' | 'ARSENAL';
  label: string;
  bounds: Rect2D;
}

export interface GeographicFeatureLabel {
  id: string;
  text: string;
  subtext?: string;
  x: number;
  y: number;
  rotationDeg?: number;
  isVault?: boolean;
  isPresentationOnly: true;
}

export interface RoutedPrerequisiteEdge {
  key: string;
  fromId: string;
  toId: string;
  tier: RouteTier;
  spine: SpineChannel;
  startPort: Point2D;
  endPort: Point2D;
  midpoint: Point2D;
  midAngleDeg: number;
  segments: CubicSegment[];
  pathD: string;
}

export interface ArcLinkGeometry {
  key: string;
  fromId: string;
  toId: string;
  startPort: Point2D;
  endPort: Point2D;
  midpoint: Point2D;
  segment: CubicSegment;
  pathD: string;
}

export const THEATER_NODE_LAYOUTS: Record<string, TheaterNodeLayout> = {
  ARSENAL: {
    id: 'ARSENAL',
    x: 210,
    y: 1260,
    biome: 'boreal_valley',
    archetype: 'proving_range',
    landmarkTier: 'standard',
    canonicalSite: 'Hangar Delta Live-Fire Range',
    padRadius: 36,
    isVault: false,
  },
  N00: {
    id: 'N00',
    x: 180,
    y: 760,
    biome: 'boreal_valley',
    archetype: 'forward_outpost',
    landmarkTier: 'standard',
    canonicalSite: 'Outpost Zero',
    padRadius: 32,
    isVault: false,
  },
  N01: {
    id: 'N01',
    x: 440,
    y: 760,
    biome: 'border_canyon',
    archetype: 'forward_outpost',
    landmarkTier: 'standard',
    canonicalSite: 'Northern Border Wall',
    padRadius: 32,
    isVault: false,
  },
  N02: {
    id: 'N02',
    x: 690,
    y: 500,
    biome: 'border_canyon',
    archetype: 'intel_array',
    landmarkTier: 'standard',
    canonicalSite: 'Bunker One — Sensor Room',
    padRadius: 30,
    isVault: false,
  },
  N03: {
    id: 'N03',
    x: 690,
    y: 1060,
    biome: 'border_canyon',
    archetype: 'intel_array',
    landmarkTier: 'standard',
    canonicalSite: 'Bunker One — Archive Desk',
    padRadius: 30,
    isVault: false,
  },
  N04: {
    id: 'N04',
    x: 940,
    y: 310,
    biome: 'border_canyon',
    archetype: 'fortified_emplacement',
    landmarkTier: 'standard',
    canonicalSite: 'Red Dam Spillway',
    padRadius: 32,
    isVault: false,
  },
  N05: {
    id: 'N05',
    x: 950,
    y: 1210,
    biome: 'border_canyon',
    archetype: 'intel_array',
    landmarkTier: 'standard',
    canonicalSite: 'Watchtower Ridge Jammers',
    padRadius: 30,
    isVault: false,
  },
  N06: {
    id: 'N06',
    x: 960,
    y: 740,
    biome: 'border_canyon',
    archetype: 'fortified_emplacement',
    landmarkTier: 'standard',
    canonicalSite: 'Ridge Weapons Console Deck',
    padRadius: 32,
    isVault: false,
  },
  N07: {
    id: 'N07',
    x: 1190,
    y: 210,
    biome: 'border_canyon',
    archetype: 'fortified_emplacement',
    landmarkTier: 'standard',
    canonicalSite: 'Dark Fiber Service Tunnel',
    padRadius: 30,
    isVault: false,
  },
  N08: {
    id: 'N08',
    x: 1220,
    y: 490,
    biome: 'border_canyon',
    archetype: 'proving_range',
    landmarkTier: 'standard',
    canonicalSite: 'Sector Airspace Control',
    padRadius: 34,
    isVault: false,
  },
  N09: {
    id: 'N09',
    x: 1240,
    y: 860,
    biome: 'border_canyon',
    archetype: 'finale_citadel',
    landmarkTier: 'citadel',
    canonicalSite: 'IronCore Outer Firewall',
    padRadius: 38,
    isVault: false,
  },
  N10: {
    id: 'N10',
    x: 1490,
    y: 350,
    biome: 'ironcore_massif',
    archetype: 'systems_core',
    landmarkTier: 'standard',
    canonicalSite: 'IronCore Missile Ring',
    padRadius: 30,
    isVault: false,
  },
  N11: {
    id: 'N11',
    x: 1710,
    y: 220,
    biome: 'ironcore_massif',
    archetype: 'systems_core',
    landmarkTier: 'standard',
    canonicalSite: 'IronCore Convoy Bay',
    padRadius: 32,
    isVault: false,
  },
  N12: {
    id: 'N12',
    x: 1440,
    y: 1340,
    biome: 'ironcore_massif',
    archetype: 'systems_core',
    landmarkTier: 'standard',
    canonicalSite: 'IronCore Hardware Switch Room',
    padRadius: 30,
    isVault: false,
  },
  N13: {
    id: 'N13',
    x: 1740,
    y: 1340,
    biome: 'ironcore_massif',
    archetype: 'systems_core',
    landmarkTier: 'standard',
    canonicalSite: 'IronCore Basement Code Lab',
    padRadius: 30,
    isVault: false,
  },
  N14: {
    id: 'N14',
    x: 1530,
    y: 1080,
    biome: 'ironcore_massif',
    archetype: 'fortified_emplacement',
    landmarkTier: 'standard',
    canonicalSite: 'IronCore Laser Vault',
    padRadius: 30,
    isVault: false,
  },
  N15: {
    id: 'N15',
    x: 1550,
    y: 740,
    biome: 'ironcore_massif',
    archetype: 'intel_array',
    landmarkTier: 'standard',
    canonicalSite: 'Underground Server Shaft',
    padRadius: 32,
    isVault: false,
  },
  N16: {
    id: 'N16',
    x: 1740,
    y: 910,
    biome: 'ironcore_massif',
    archetype: 'systems_core',
    landmarkTier: 'standard',
    canonicalSite: 'IronCore Routing Vault',
    padRadius: 30,
    isVault: false,
  },
  N17: {
    id: 'N17',
    x: 1800,
    y: 620,
    biome: 'ironcore_massif',
    archetype: 'fortified_emplacement',
    landmarkTier: 'standard',
    canonicalSite: 'IronCore Emergency Alarm Deck',
    padRadius: 30,
    isVault: false,
  },
  N18: {
    id: 'N18',
    x: 2000,
    y: 460,
    biome: 'ironcore_massif',
    archetype: 'systems_core',
    landmarkTier: 'standard',
    canonicalSite: 'Cratered Supply Tunnel',
    padRadius: 30,
    isVault: false,
  },
  N19: {
    id: 'N19',
    x: 2030,
    y: 760,
    biome: 'ironcore_massif',
    archetype: 'intel_array',
    landmarkTier: 'standard',
    canonicalSite: 'Flooded Bravo Bunker Maze',
    padRadius: 32,
    isVault: false,
  },
  N20: {
    id: 'N20',
    x: 2250,
    y: 650,
    biome: 'ironcore_massif',
    archetype: 'fortified_emplacement',
    landmarkTier: 'standard',
    canonicalSite: 'Missile Launch Tunnels',
    padRadius: 32,
    isVault: false,
  },
  N21: {
    id: 'N21',
    x: 1960,
    y: 1060,
    biome: 'ironcore_massif',
    archetype: 'systems_core',
    landmarkTier: 'standard',
    canonicalSite: 'IronCore Strategy Bunker',
    padRadius: 32,
    isVault: false,
  },
  N22: {
    id: 'N22',
    x: 2250,
    y: 1080,
    biome: 'ironcore_massif',
    archetype: 'finale_citadel',
    landmarkTier: 'citadel',
    canonicalSite: 'IronCore Munitions Vault',
    padRadius: 38,
    isVault: false,
  },
  N23: {
    id: 'N23',
    x: 2550,
    y: 1060,
    biome: 'citadel_alpine',
    archetype: 'forward_outpost',
    landmarkTier: 'standard',
    canonicalSite: 'Citadel Zero Blizzard Slope',
    padRadius: 32,
    isVault: false,
  },
  N24: {
    id: 'N24',
    x: 2800,
    y: 1140,
    biome: 'citadel_alpine',
    archetype: 'fortified_emplacement',
    landmarkTier: 'standard',
    canonicalSite: 'Citadel Outer Towers',
    padRadius: 32,
    isVault: false,
  },
  N25: {
    id: 'N25',
    x: 2520,
    y: 310,
    biome: 'citadel_alpine',
    archetype: 'systems_core',
    landmarkTier: 'standard',
    canonicalSite: 'Citadel Zero Server Deck',
    padRadius: 30,
    isVault: false,
  },
  N26: {
    id: 'N26',
    x: 2770,
    y: 840,
    biome: 'citadel_alpine',
    archetype: 'systems_core',
    landmarkTier: 'standard',
    canonicalSite: 'Obsidian Eclipse Codename Vault',
    padRadius: 32,
    isVault: false,
  },
  N27: {
    id: 'N27',
    x: 2600,
    y: 580,
    biome: 'citadel_alpine',
    archetype: 'intel_array',
    landmarkTier: 'standard',
    canonicalSite: 'Severed Mountain Radar Net',
    padRadius: 32,
    isVault: false,
  },
  N28: {
    id: 'N28',
    x: 2780,
    y: 1350,
    biome: 'citadel_alpine',
    archetype: 'intel_array',
    landmarkTier: 'standard',
    canonicalSite: 'Citadel Broadcast Core',
    padRadius: 30,
    isVault: false,
  },
  N29: {
    id: 'N29',
    x: 2960,
    y: 520,
    biome: 'citadel_alpine',
    archetype: 'finale_citadel',
    landmarkTier: 'citadel',
    canonicalSite: 'Citadel Zero Summit',
    padRadius: 42,
    isVault: false,
  },
  V01: {
    id: 'V01',
    x: 3250,
    y: 420,
    biome: 'black_vault',
    archetype: 'vault_seal',
    landmarkTier: 'standard',
    canonicalSite: 'Shattered Command Deck — Drive 01',
    padRadius: 30,
    isVault: true,
  },
  V02: {
    id: 'V02',
    x: 3270,
    y: 700,
    biome: 'black_vault',
    archetype: 'vault_seal',
    landmarkTier: 'standard',
    canonicalSite: 'Live Archive Vault — Drive 02',
    padRadius: 30,
    isVault: true,
  },
  V03: {
    id: 'V03',
    x: 3250,
    y: 980,
    biome: 'black_vault',
    archetype: 'vault_seal',
    landmarkTier: 'standard',
    canonicalSite: 'Conduit Blueprint Vault — Drive 03',
    padRadius: 30,
    isVault: true,
  },
  V04: {
    id: 'V04',
    x: 3460,
    y: 700,
    biome: 'black_vault',
    archetype: 'vault_seal',
    landmarkTier: 'vault_apex',
    canonicalSite: 'The Oracle Archive — Drive 04',
    padRadius: 36,
    isVault: true,
  },
};

export const THEATER_NODE_LIST: TheaterNodeLayout[] = Object.values(THEATER_NODE_LAYOUTS);

export function getTheaterNodeLayout(sectorId: string): TheaterNodeLayout | undefined {
  return THEATER_NODE_LAYOUTS[sectorId];
}

export const THEATER_ACT_BOUNDS: Record<TheaterActBounds['track'], TheaterActBounds> = {
  INTERVIEW: {
    track: 'INTERVIEW',
    label: 'Main Theater (Prologue – Act III)',
    bounds: { x: 40, y: 120, width: 3060, height: 1320 },
  },
  ACT1: {
    track: 'ACT1',
    label: 'Act I — Border Breach (N01–N09)',
    bounds: { x: 320, y: 140, width: 1040, height: 1180 },
  },
  ACT2: {
    track: 'ACT2',
    label: 'Act II — Operation IronCore (N10–N22)',
    bounds: { x: 1340, y: 140, width: 1030, height: 1290 },
  },
  ACT3: {
    track: 'ACT3',
    label: 'Act III — Citadel Zero (N23–N29)',
    bounds: { x: 2410, y: 200, width: 690, height: 1240 },
  },
  BLACK_VAULT: {
    track: 'BLACK_VAULT',
    label: 'Black-Vault Archive (V01–V04)',
    bounds: { x: 3110, y: 280, width: 450, height: 840 },
  },
  ARSENAL: {
    track: 'ARSENAL',
    label: 'Hangar Delta — Live-Fire Range',
    bounds: { x: 60, y: 660, width: 420, height: 740 },
  },
};

export const GEOGRAPHIC_FEATURE_LABELS: readonly GeographicFeatureLabel[] = [
  {
    id: 'geo-outpost-valley',
    text: 'OUTPOST ZERO STAGING',
    x: 185,
    y: 635,
    isPresentationOnly: true,
  },
  {
    id: 'geo-hangar-delta',
    text: 'HANGAR DELTA · PAD DELTA',
    x: 215,
    y: 1390,
    isPresentationOnly: true,
  },
  {
    id: 'geo-border-wall',
    text: 'NORTHERN BORDER WALL',
    x: 440,
    y: 190,
    rotationDeg: -90,
    isPresentationOnly: true,
  },
  {
    id: 'geo-red-dam',
    text: 'RED DAM VALLEY',
    x: 825,
    y: 445,
    rotationDeg: -42,
    isPresentationOnly: true,
  },
  {
    id: 'geo-watchtower-ridge',
    text: 'WATCHTOWER RIDGE',
    x: 960,
    y: 1335,
    isPresentationOnly: true,
  },
  {
    id: 'geo-ironcore-massif',
    text: 'IRONCORE UNDERGROUND COMPLEX',
    x: 1860,
    y: 175,
    isPresentationOnly: true,
  },
  {
    id: 'geo-citadel-zero',
    text: 'CITADEL ZERO MASSIF',
    x: 2780,
    y: 205,
    isPresentationOnly: true,
  },
  {
    id: 'geo-black-vault',
    text: 'EAST-FACE BLACK-VAULT',
    x: 3355,
    y: 230,
    isVault: true,
    isPresentationOnly: true,
  },
] as const;

/** Shared canonical terrain anchor splines used by both terrain generator and map layers. */
export const RED_DAM_RIVER_SPLINE: readonly Point2D[] = [
  { x: 1085, y: 0 },
  { x: 1030, y: 155 },
  { x: 940, y: 310 },
  { x: 875, y: 495 },
  { x: 815, y: 760 },
  { x: 750, y: 1120 },
  { x: 640, y: 1560 },
];

export const BORDER_WALL_SPLINE: readonly Point2D[] = [
  { x: 440, y: 60 },
  { x: 442, y: 420 },
  { x: 440, y: 760 },
  { x: 448, y: 1140 },
  { x: 458, y: 1490 },
];

export const HANGAR_DELTA_RUNWAY: readonly [Point2D, Point2D] = [
  { x: 115, y: 1295 },
  { x: 305, y: 1225 },
];

export const SECTOR_AIRFIELD_RUNWAY: readonly [Point2D, Point2D] = [
  { x: 1140, y: 525 },
  { x: 1300, y: 455 },
];

/* -------------------------------------------------------------------------- */
/* Cubic Bezier Math & Sampling                                               */
/* -------------------------------------------------------------------------- */

const r1 = (n: number) => Math.round(n * 10) / 10;

export function evalCubicPoint(seg: CubicSegment, t: number): Point2D {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  const a = mt2 * mt;
  const b = 3 * mt2 * t;
  const c = 3 * mt * t2;
  const d = t2 * t;
  return {
    x: a * seg.p0.x + b * seg.c1.x + c * seg.c2.x + d * seg.p1.x,
    y: a * seg.p0.y + b * seg.c1.y + c * seg.c2.y + d * seg.p1.y,
  };
}

export function evalCubicTangent(seg: CubicSegment, t: number): Point2D {
  const mt = 1 - t;
  return {
    x:
      3 * mt * mt * (seg.c1.x - seg.p0.x) +
      6 * mt * t * (seg.c2.x - seg.c1.x) +
      3 * t * t * (seg.p1.x - seg.c2.x),
    y:
      3 * mt * mt * (seg.c1.y - seg.p0.y) +
      6 * mt * t * (seg.c2.y - seg.c1.y) +
      3 * t * t * (seg.p1.y - seg.c2.y),
  };
}

export function sampleCubicPath(segments: readonly CubicSegment[], stepsPerSegment = 24): Point2D[] {
  if (segments.length === 0) return [];
  const pts: Point2D[] = [];
  for (let s = 0; s < segments.length; s++) {
    const seg = segments[s];
    const startI = s === 0 ? 0 : 1;
    for (let i = startI; i <= stepsPerSegment; i++) {
      pts.push(evalCubicPoint(seg, i / stepsPerSegment));
    }
  }
  return pts;
}

function segmentsToSvgPath(segments: readonly CubicSegment[]): string {
  if (segments.length === 0) return '';
  const parts = [`M ${r1(segments[0].p0.x)} ${r1(segments[0].p0.y)}`];
  for (const s of segments) {
    parts.push(
      `C ${r1(s.c1.x)} ${r1(s.c1.y)}, ${r1(s.c2.x)} ${r1(s.c2.y)}, ${r1(s.p1.x)} ${r1(s.p1.y)}`
    );
  }
  return parts.join(' ');
}

function polylineToSmoothCubics(points: readonly Point2D[], tension = 0.25): CubicSegment[] {
  if (points.length < 2) return [];
  const segs: CubicSegment[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const pPrev = points[Math.max(0, i - 1)];
    const p0 = points[i];
    const p1 = points[i + 1];
    const pNext = points[Math.min(points.length - 1, i + 2)];
    const c1: Point2D = {
      x: p0.x + (p1.x - pPrev.x) * tension,
      y: p0.y + (p1.y - pPrev.y) * tension,
    };
    const c2: Point2D = {
      x: p1.x - (pNext.x - p0.x) * tension,
      y: p1.y - (pNext.y - p0.y) * tension,
    };
    segs.push({ p0, c1, c2, p1 });
  }
  return segs;
}

function pointOnPerimeter(center: Point2D, toward: Point2D, radius: number): Point2D {
  const dx = toward.x - center.x;
  const dy = toward.y - center.y;
  const len = Math.hypot(dx, dy) || 1;
  return {
    x: center.x + (dx / len) * radius,
    y: center.y + (dy / len) * radius,
  };
}

function getMarkerRadius(layout: TheaterNodeLayout): number {
  return ARCHETYPE_META[layout.archetype].baseRadius;
}

function getMidpointAndAngle(segments: readonly CubicSegment[]): { point: Point2D; angleDeg: number } {
  if (segments.length === 0) return { point: { x: 0, y: 0 }, angleDeg: 0 };
  const pts = sampleCubicPath(segments, 16);
  let totalLen = 0;
  const cumLen = [0];
  for (let i = 1; i < pts.length; i++) {
    totalLen += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    cumLen.push(totalLen);
  }
  const half = totalLen * 0.54;
  let idx = 1;
  while (idx < cumLen.length - 1 && cumLen[idx] < half) idx++;
  const a = pts[idx - 1];
  const b = pts[idx];
  const segLen = cumLen[idx] - cumLen[idx - 1] || 1;
  const u = Math.max(0, Math.min(1, (half - cumLen[idx - 1]) / segLen));
  return {
    point: { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u },
    angleDeg: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI,
  };
}

/* -------------------------------------------------------------------------- */
/* Authored Valley Clearances for Tier-1 & Tier-2 Prerequisite Routes         */
/* -------------------------------------------------------------------------- */

/**
 * Explicit intermediate valley waypoints for local operational corridors whose naive
 * straight chord passes close to another installation or its operational label box.
 */
const TIER1_CORRIDOR_WAYPOINTS: Record<string, readonly Point2D[]> = {
  'N01->N09': [{ x: 825, y: 905 }, { x: 1080, y: 905 }],
  'N02->N09': [{ x: 1095, y: 605 }],
  'N06->N15': [{ x: 1265, y: 685 }],
  'N08->N18': [{ x: 1625, y: 495 }],
  'N09->N21': [{ x: 1635, y: 985 }],
  'N15->N19': [{ x: 1795, y: 770 }],
  'N17->N25': [{ x: 2040, y: 585 }, { x: 2370, y: 480 }],
  'N19->N27': [{ x: 2295, y: 805 }],
  'N21->N23': [{ x: 2255, y: 905 }],
};

interface StrategicRouteGuide {
  spine: Exclude<SpineChannel, 'none'>;
  spineY: number;
  exitX: number;
  enterX: number;
}

/**
 * Dedicated topographic margin routing for all 15 long-range cross-act prerequisites
 * (dx > 850). Each riser traverses clear inter-column valleys and merges smoothly
 * onto either the North Ridge spine (y in [58..118]) or South Valley spine (y in [1438..1504]).
 */
const TIER2_STRATEGIC_GUIDES: Record<string, StrategicRouteGuide> = {
  // North Ridge Signal Spine
  'N07->N25': { spine: 'north_ridge', spineY: 62, exitX: 1320, enterX: 2390 },
  'N11->N29': { spine: 'north_ridge', spineY: 74, exitX: 1865, enterX: 2875 },
  'N15->V01': { spine: 'north_ridge', spineY: 86, exitX: 1602, enterX: 3110 },
  'N19->V01': { spine: 'north_ridge', spineY: 98, exitX: 2140, enterX: 3122 },
  'N15->V02': { spine: 'north_ridge', spineY: 110, exitX: 1612, enterX: 3134 },
  'N06->N19': { spine: 'north_ridge', spineY: 122, exitX: 1082, enterX: 1892 },

  // South Valley Signal Spine
  'N20->V03': { spine: 'south_valley', spineY: 1438, exitX: 2392, enterX: 3115 },
  'N15->N26': { spine: 'south_valley', spineY: 1448, exitX: 1640, enterX: 2648 },
  'N15->N24': { spine: 'south_valley', spineY: 1458, exitX: 1628, enterX: 2660 },
  'N13->N24': { spine: 'south_valley', spineY: 1468, exitX: 1860, enterX: 2672 },
  'N05->N28': { spine: 'south_valley', spineY: 1478, exitX: 1075, enterX: 2654 },
  'N03->N28': { spine: 'south_valley', spineY: 1488, exitX: 818, enterX: 2642 },
  'N03->N26': { spine: 'south_valley', spineY: 1498, exitX: 806, enterX: 2634 },
  'N03->N25': { spine: 'south_valley', spineY: 1508, exitX: 794, enterX: 2374 },
  'N01->N12': { spine: 'south_valley', spineY: 1446, exitX: 558, enterX: 1338 },
};

function buildOperationalSegments(
  from: TheaterNodeLayout,
  to: TheaterNodeLayout,
  srcOffset: number,
  dstOffset: number
): { startPort: Point2D; endPort: Point2D; segments: CubicSegment[] } {
  const key = `${from.id}->${to.id}`;
  const customWaypoints = TIER1_CORRIDOR_WAYPOINTS[key];
  const srcR = getMarkerRadius(from) + 5;
  const dstR = getMarkerRadius(to) + 6;

  if (customWaypoints && customWaypoints.length > 0) {
    const startPort = pointOnPerimeter(from, customWaypoints[0], srcR);
    const endPort = pointOnPerimeter(to, customWaypoints[customWaypoints.length - 1], dstR);
    const segments = polylineToSmoothCubics([startPort, ...customWaypoints, endPort], 0.28);
    return { startPort, endPort, segments };
  }

  const dx = to.x - from.x;
  const dy = to.y - from.y;

  // Same-column vertical connectors bow cleanly out into the inter-column gap
  if (Math.abs(dx) < 35) {
    const dir = dy >= 0 ? 1 : -1;
    const bowDir = from.x >= 3200 ? -1 : 1;
    const startPort = { x: from.x + bowDir * srcR * 0.72, y: from.y + dir * srcR * 0.69 };
    const endPort = { x: to.x + bowDir * dstR * 0.72, y: to.y - dir * dstR * 0.69 };
    const bow = Math.min(72, 48 + Math.round(Math.abs(dy) * 0.04)) * bowDir;
    const mid: Point2D = {
      x: (from.x + to.x) / 2 + bow,
      y: (from.y + to.y) / 2,
    };
    const segments = polylineToSmoothCubics([startPort, mid, endPort], 0.34);
    return { startPort, endPort, segments };
  }

  const startAnchor: Point2D = { x: from.x + dx * 0.35, y: from.y + srcOffset };
  const endAnchor: Point2D = { x: to.x - dx * 0.35, y: to.y + dstOffset };
  const startPort = pointOnPerimeter(from, startAnchor, srcR);
  const endPort = pointOnPerimeter(to, endAnchor, dstR);
  const span = Math.max(46, Math.abs(endPort.x - startPort.x) * 0.44);

  const seg: CubicSegment = {
    p0: startPort,
    c1: { x: startPort.x + Math.sign(dx || 1) * span, y: startPort.y + srcOffset * 0.35 },
    c2: { x: endPort.x - Math.sign(dx || 1) * span, y: endPort.y + dstOffset * 0.35 },
    p1: endPort,
  };
  return { startPort, endPort, segments: [seg] };
}

function buildStrategicSegments(
  from: TheaterNodeLayout,
  to: TheaterNodeLayout,
  guide: StrategicRouteGuide
): { startPort: Point2D; endPort: Point2D; segments: CubicSegment[] } {
  const srcR = getMarkerRadius(from) + 5;
  const dstR = getMarkerRadius(to) + 6;
  const isNorth = guide.spine === 'north_ridge';
  const dir = isNorth ? -1 : 1;

  // Build orthogonal-with-smooth-bends path through clear inter-column valleys
  const exitApproach: Point2D = {
    x: guide.exitX,
    y: from.y + dir * Math.min(110, Math.abs(guide.spineY - from.y) * 0.35),
  };
  const exitShoulder: Point2D = {
    x: guide.exitX,
    y: guide.spineY - dir * 56,
  };
  const spineStart: Point2D = {
    x: guide.exitX + 68,
    y: guide.spineY,
  };
  const spineEnd: Point2D = {
    x: guide.enterX - 68,
    y: guide.spineY,
  };
  const enterShoulder: Point2D = {
    x: guide.enterX,
    y: guide.spineY - dir * 56,
  };
  const enterApproach: Point2D = {
    x: guide.enterX,
    y: to.y + dir * Math.min(110, Math.abs(guide.spineY - to.y) * 0.35),
  };

  const startPort = pointOnPerimeter(from, exitApproach, srcR);
  const endPort = pointOnPerimeter(to, enterApproach, dstR);

  const segments: CubicSegment[] = [
    // 1. Source perimeter -> vertical valley riser
    {
      p0: startPort,
      c1: { x: (startPort.x + guide.exitX) * 0.5, y: startPort.y },
      c2: { x: guide.exitX, y: startPort.y + dir * 32 },
      p1: exitShoulder,
    },
    // 2. Smooth 90-deg curve onto dedicated horizontal spine
    {
      p0: exitShoulder,
      c1: { x: guide.exitX, y: guide.spineY },
      c2: { x: guide.exitX + 26, y: guide.spineY },
      p1: spineStart,
    },
    // 3. Straight spine trunk along topographic margin
    {
      p0: spineStart,
      c1: { x: spineStart.x + (spineEnd.x - spineStart.x) * 0.33, y: guide.spineY },
      c2: { x: spineStart.x + (spineEnd.x - spineStart.x) * 0.67, y: guide.spineY },
      p1: spineEnd,
    },
    // 4. Smooth 90-deg curve off spine down/up clear entry valley
    {
      p0: spineEnd,
      c1: { x: guide.enterX - 26, y: guide.spineY },
      c2: { x: guide.enterX, y: guide.spineY },
      p1: enterShoulder,
    },
    // 5. Entry valley -> target installation perimeter
    {
      p0: enterShoulder,
      c1: { x: guide.enterX, y: endPort.y + dir * 32 },
      c2: { x: (guide.enterX + endPort.x) * 0.5, y: endPort.y },
      p1: endPort,
    },
  ];

  return { startPort, endPort, segments };
}

export function buildPrerequisiteRoutes(
  sectors: ReadonlyArray<{ id: string; prerequisites: readonly string[] }>
): RoutedPrerequisiteEdge[] {
  const sectorIds = new Set(sectors.map((s) => s.id));
  const outgoing = new Map<string, TheaterNodeLayout[]>();
  const incoming = new Map<string, TheaterNodeLayout[]>();

  for (const s of sectors) {
    const dst = THEATER_NODE_LAYOUTS[s.id];
    if (!dst) continue;
    for (const preId of s.prerequisites) {
      if (!sectorIds.has(preId)) continue;
      const src = THEATER_NODE_LAYOUTS[preId];
      if (!src) continue;
      const dx = dst.x - src.x;
      if (Math.abs(dx) > STRATEGIC_EDGE_DX_THRESHOLD || Math.abs(dx) < 35) continue;

      if (!outgoing.has(preId)) outgoing.set(preId, []);
      outgoing.get(preId)!.push(dst);
      if (!incoming.has(s.id)) incoming.set(s.id, []);
      incoming.get(s.id)!.push(src);
    }
  }

  for (const list of outgoing.values()) list.sort((a, b) => a.y - b.y);
  for (const list of incoming.values()) list.sort((a, b) => a.y - b.y);

  const portOffset = (list: TheaterNodeLayout[] | undefined, targetId: string): number => {
    if (!list || list.length <= 1) return 0;
    const idx = list.findIndex((item) => item.id === targetId);
    if (idx < 0) return 0;
    return Math.max(-10, Math.min(10, (idx - (list.length - 1) / 2) * 8));
  };

  const routes: RoutedPrerequisiteEdge[] = [];
  for (const s of sectors) {
    const to = THEATER_NODE_LAYOUTS[s.id];
    if (!to) continue;
    for (const preId of s.prerequisites) {
      if (!sectorIds.has(preId)) continue;
      const from = THEATER_NODE_LAYOUTS[preId];
      if (!from) continue;

      const key = `${preId}->${s.id}`;
      const dx = to.x - from.x;
      const isStrategic = Math.abs(dx) > STRATEGIC_EDGE_DX_THRESHOLD;
      const guide = TIER2_STRATEGIC_GUIDES[key];

      if (isStrategic && guide) {
        const { startPort, endPort, segments } = buildStrategicSegments(from, to, guide);
        const { point, angleDeg } = getMidpointAndAngle(segments);
        routes.push({
          key,
          fromId: preId,
          toId: s.id,
          tier: 'strategic',
          spine: guide.spine,
          startPort,
          endPort,
          midpoint: point,
          midAngleDeg: angleDeg,
          segments,
          pathD: segmentsToSvgPath(segments),
        });
      } else {
        const srcOffset = portOffset(outgoing.get(preId), s.id);
        const dstOffset = portOffset(incoming.get(s.id), preId);
        const { startPort, endPort, segments } = buildOperationalSegments(from, to, srcOffset, dstOffset);
        const { point, angleDeg } = getMidpointAndAngle(segments);
        routes.push({
          key,
          fromId: preId,
          toId: s.id,
          tier: isStrategic ? 'strategic' : 'operational',
          spine: 'none',
          startPort,
          endPort,
          midpoint: point,
          midAngleDeg: angleDeg,
          segments,
          pathD: segmentsToSvgPath(segments),
        });
      }
    }
  }

  return routes;
}

export function buildJointOpArc(fromId: string, toId: string): ArcLinkGeometry | null {
  const from = THEATER_NODE_LAYOUTS[fromId];
  const to = THEATER_NODE_LAYOUTS[toId];
  if (!from || !to) return null;

  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy) || 1;
  const archLift = Math.min(240, Math.max(75, dist * 0.24));
  // Arch cleanly away from center corridor
  const nx = -dy / dist;
  const ny = dx / dist;
  const sign = ny < 0 ? 1 : -1;
  const midTarget: Point2D = {
    x: (from.x + to.x) / 2 + nx * archLift * sign,
    y: (from.y + to.y) / 2 + ny * archLift * sign,
  };

  const startPort = pointOnPerimeter(from, midTarget, getMarkerRadius(from) + 7);
  const endPort = pointOnPerimeter(to, midTarget, getMarkerRadius(to) + 7);
  const seg: CubicSegment = {
    p0: startPort,
    c1: {
      x: startPort.x + (midTarget.x - startPort.x) * 0.65,
      y: startPort.y + (midTarget.y - startPort.y) * 0.65,
    },
    c2: {
      x: endPort.x + (midTarget.x - endPort.x) * 0.65,
      y: endPort.y + (midTarget.y - endPort.y) * 0.65,
    },
    p1: endPort,
  };
  const midpoint = evalCubicPoint(seg, 0.5);
  return {
    key: `joint:${fromId}->${toId}`,
    fromId,
    toId,
    startPort,
    endPort,
    midpoint,
    segment: seg,
    pathD: segmentsToSvgPath([seg]),
  };
}

export function buildArsenalGateArc(targetId: string): ArcLinkGeometry | null {
  const from = THEATER_NODE_LAYOUTS.ARSENAL;
  const to = THEATER_NODE_LAYOUTS[targetId];
  if (!from || !to) return null;

  const ctrlX = from.x + (to.x - from.x) * 0.42;
  const ctrlY = Math.max(from.y, to.y) + 150;
  const controlTarget: Point2D = { x: ctrlX, y: ctrlY };

  const startPort = pointOnPerimeter(from, controlTarget, getMarkerRadius(from) + 6);
  const endPort = pointOnPerimeter(to, controlTarget, getMarkerRadius(to) + 6);
  const seg: CubicSegment = {
    p0: startPort,
    c1: { x: startPort.x + (to.x - from.x) * 0.3, y: ctrlY },
    c2: { x: to.x - (to.x - from.x) * 0.25, y: ctrlY },
    p1: endPort,
  };
  const midpoint = evalCubicPoint(seg, 0.5);
  return {
    key: `arsenal:${targetId}`,
    fromId: 'ARSENAL',
    toId: targetId,
    startPort,
    endPort,
    midpoint,
    segment: seg,
    pathD: segmentsToSvgPath([seg]),
  };
}

/**
 * Screen-projected AABB (in CSS pixels) around a node at zoom `z`, matching
 * InstallationMarker's LOD dimensions for automated zero-collision verification.
 */
export function getProjectedNodeBox(
  layout: TheaterNodeLayout,
  zoom: number,
  hasArsenalGate: boolean
): AABB2D {
  const sx = layout.x * zoom;
  const sy = layout.y * zoom;

  if (zoom < 0.55) {
    // Strategic LOD: compact marker + counter-scaled code badge
    return {
      x0: sx - 24,
      y0: sy - 18,
      x1: sx + 24,
      y1: sy + 32,
    };
  }

  if (zoom < 0.95) {
    // Operational LOD: marker + code + 2-line callsign + optional top Arsenal pill
    const arsExtra = hasArsenalGate ? 16 : 0;
    return {
      x0: sx - 62,
      y0: sy - 34 - arsExtra,
      x1: sx + 62,
      y1: sy + 64,
    };
  }

  // Tactical LOD: full marker + code + callsign + core progress counter + Arsenal pill
  const arsExtra = hasArsenalGate ? 18 : 0;
  return {
    x0: sx - 76,
    y0: sy - 44 - arsExtra,
    x1: sx + 76,
    y1: sy + 84,
  };
}
