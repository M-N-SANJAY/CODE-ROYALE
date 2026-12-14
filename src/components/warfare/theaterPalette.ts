import type { CampaignSectorStatus } from '../../types';

export type TheaterBiomeKey =
  | 'boreal_valley'
  | 'border_canyon'
  | 'ironcore_massif'
  | 'citadel_alpine'
  | 'black_vault';

export type InstallationArchetype =
  | 'proving_range'
  | 'forward_outpost'
  | 'intel_array'
  | 'fortified_emplacement'
  | 'systems_core'
  | 'finale_citadel'
  | 'vault_seal';

export type LandmarkTier = 'standard' | 'citadel' | 'vault_apex';

export const THEATER_TERRAIN_PALETTE = {
  wellBg: '#121518',
  basalt: '#1e2328',
  graphite: '#2d3339',
  borealDeep: '#273328',
  borealMid: '#364635',
  scrubOlive: '#495240',
  loamEarth: '#574b3d',
  concreteDark: '#566068',
  concreteLight: '#727c85',
  riverDeep: '#213440',
  riverMid: '#314b5a',
  spillwayFoam: '#7a94a2',
  alpineRock: '#3b434c',
  snowShadow: '#738291',
  snowLit: '#b6c2cd',
  contourMinor: 'rgba(220, 232, 226, 0.06)',
  contourMajor: 'rgba(225, 235, 230, 0.12)',
  reconVeilTint: 'rgba(15, 20, 26, 0.11)',
  reconVeilOpacityDefault: 0.11,
} as const;

export const THEATER_INK_PALETTE = {
  amber: '#e09b32',
  amberBright: '#f2be63',
  amberMuted: 'rgba(224, 155, 50, 0.45)',
  sage: '#6ea078',
  sageBright: '#88b991',
  brass: '#caa654',
  brassBright: '#dec075',
  steel: '#6b97ba',
  steelBright: '#8db7d8',
  crimson: '#c8433c',
  crimsonBright: '#df5c54',
  locked: '#77818b',
  lockedFill: 'rgba(18, 22, 27, 0.72)',
  markerCore: '#14181d',
  markerCoreHover: '#1b2027',
  labelPrimary: '#eceff2',
  labelSecondary: '#b4bcc4',
  labelLocked: '#9aa3ac',
  labelHalo: 'rgba(14, 18, 22, 0.88)',
  geoLabel: 'rgba(218, 226, 234, 0.34)',
  roadbedUnder: 'rgba(12, 15, 18, 0.50)',
} as const;

export interface InstallationStatusStyle {
  stroke: string;
  fill: string;
  text: string;
  dashArray: string | null;
  doubleRim: boolean;
}

export const INSTALLATION_STATUS_STYLES: Record<CampaignSectorStatus, InstallationStatusStyle> = {
  locked: {
    stroke: THEATER_INK_PALETTE.locked,
    fill: THEATER_INK_PALETTE.lockedFill,
    text: THEATER_INK_PALETTE.labelLocked,
    dashArray: '3 3',
    doubleRim: false,
  },
  unlocked: {
    stroke: THEATER_INK_PALETTE.amber,
    fill: THEATER_INK_PALETTE.markerCore,
    text: THEATER_INK_PALETTE.labelPrimary,
    dashArray: null,
    doubleRim: false,
  },
  cleared: {
    stroke: THEATER_INK_PALETTE.sage,
    fill: THEATER_INK_PALETTE.markerCore,
    text: THEATER_INK_PALETTE.labelPrimary,
    dashArray: null,
    doubleRim: false,
  },
  conquered: {
    stroke: THEATER_INK_PALETTE.brass,
    fill: THEATER_INK_PALETTE.markerCore,
    text: THEATER_INK_PALETTE.labelPrimary,
    dashArray: null,
    doubleRim: true,
  },
  skipped: {
    stroke: THEATER_INK_PALETTE.steel,
    fill: THEATER_INK_PALETTE.markerCore,
    text: THEATER_INK_PALETTE.labelSecondary,
    dashArray: '4 3',
    doubleRim: false,
  },
  recon: {
    stroke: THEATER_INK_PALETTE.steelBright,
    fill: THEATER_INK_PALETTE.markerCore,
    text: THEATER_INK_PALETTE.labelSecondary,
    dashArray: '4 3',
    doubleRim: false,
  },
};

export const ROUTE_VISUAL_STYLES = {
  prerequisite: {
    locked: {
      stroke: THEATER_INK_PALETTE.locked,
      opacity: 0.38,
      strokeWidth: 1.2,
      dashArray: '4 4' as string | null,
    },
    frontier: {
      stroke: THEATER_INK_PALETTE.amber,
      opacity: 0.88,
      strokeWidth: 2.0,
      dashArray: null as string | null,
    },
    cleared: {
      stroke: THEATER_INK_PALETTE.sage,
      opacity: 0.78,
      strokeWidth: 1.75,
      dashArray: null as string | null,
    },
    conquered: {
      stroke: THEATER_INK_PALETTE.brass,
      opacity: 0.82,
      strokeWidth: 1.85,
      dashArray: null as string | null,
    },
    incomingFocus: {
      stroke: THEATER_INK_PALETTE.steel,
      opacity: 0.96,
      strokeWidth: 2.4,
      dashArray: null as string | null,
    },
    outgoingFocus: {
      stroke: THEATER_INK_PALETTE.amberBright,
      opacity: 0.98,
      strokeWidth: 2.4,
      dashArray: null as string | null,
    },
  },
  jointOp: {
    stroke: THEATER_INK_PALETTE.brass,
    dashArray: '2 5',
    strokeWidth: 1.5,
    badgeBg: '#161a1f',
    badgeBorder: THEATER_INK_PALETTE.brass,
    badgeText: THEATER_INK_PALETTE.brassBright,
    label: 'JOINT OP · BOSS REQ',
  },
  arsenalGate: {
    lockedStroke: THEATER_INK_PALETTE.amber,
    metStroke: THEATER_INK_PALETTE.sage,
    dashArray: '1.5 4',
    strokeWidth: 1.15,
    opacity: 0.68,
    label: 'ARSENAL GATE',
  },
} as const;

export interface ArchetypeMeta {
  label: string;
  baseRadius: number;
  hitRadius: number;
}

export const ARCHETYPE_META: Record<InstallationArchetype, ArchetypeMeta> = {
  proving_range: { label: 'Live-Fire / Airfield Facility', baseRadius: 27, hitRadius: 34 },
  forward_outpost: { label: 'Forward Staging Outpost', baseRadius: 25, hitRadius: 32 },
  intel_array: { label: 'Recon & Surveillance Array', baseRadius: 25, hitRadius: 32 },
  fortified_emplacement: { label: 'Fortified Defense Casemate', baseRadius: 26, hitRadius: 33 },
  systems_core: { label: 'Hardened Systems Core', baseRadius: 25, hitRadius: 32 },
  finale_citadel: { label: 'Campaign Finale Citadel', baseRadius: 32, hitRadius: 38 },
  vault_seal: { label: 'Black-Vault Archive Seal', baseRadius: 25, hitRadius: 32 },
};
