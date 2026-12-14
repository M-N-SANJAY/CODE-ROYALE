import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowDown } from 'lucide-react';
import { CampaignSector } from '../../types';
import { BattlefieldCanvas } from '../BattlefieldCanvas';
import {
  WarfareNode,
  WarfareTheater,
  WARFARE_THEATER_PALETTES,
  resolveWarfareTheater,
} from '../WarfareNode';
import { getSectorStatusMeta, isSectorAdvanced } from './warfareUtils';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const NODE_SIZE = 76;

/** Act finale boss citadels. */
const BOSS_CITADEL_IDS = new Set(['N09', 'N22', 'N29']);

const ALL_THEATERS: ReadonlyArray<WarfareTheater> = [
  'ACT1',
  'ACT2',
  'ACT3',
  'VAULT',
  'ARSENAL',
];

export type TrackTab = 'INTERVIEW' | 'ACT1' | 'ACT2' | 'ACT3' | 'BLACK_VAULT' | 'ARSENAL';

interface TacticalMapCanvasProps {
  viewportRef: React.RefObject<HTMLDivElement | null>;
  mapWidth: number;
  mapHeight: number;
  mapZoomPct: number;
  includeVaultOnMap: boolean;
  mapSectors: CampaignSector[];
  sectorMap: Map<string, CampaignSector>;
  selectedSectorId: string | null;
  recommendedSectorId: string | null;
  activeTrack: TrackTab;
  briefedSectors: Set<string>;
  onSelectSector: (sectorId: string) => void;
  onInspectOperations?: (sectorId: string) => void;
  /** Fired when the user scrolls past the bottom pan boundary of the map. */
  onBottomBoundaryScroll?: () => void;
}

type ConduitState = 'energized' | 'frontier' | 'standby' | 'locked';

interface StaticEdge {
  key: string;
  gradId: string;
  preId: string;
  secId: string;
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  pathD: string;
  isLongRange: boolean;
  isPreConquered: boolean;
  isTargetConquered: boolean;
  srcTheater: WarfareTheater;
  dstTheater: WarfareTheater;
  conduitState: ConduitState;
  matchesTrackPair: (track: TrackTab) => boolean;
}

interface EdgeGeometry extends StaticEdge {
  isIncoming: boolean;
  isOutgoing: boolean;
  dimByTrack: boolean;
}

function resolveSectorTheater(sec: CampaignSector): WarfareTheater {
  return sec.isStandalone ? 'ARSENAL' : resolveWarfareTheater(sec.id);
}

function buildPortDockedEdge(
  pre: CampaignSector,
  sec: CampaignSector,
  srcOffset: number,
  dstOffset: number,
  laneIdx = 0
): { sx: number; sy: number; tx: number; ty: number; pathD: string } {
  const x1 = pre.mapX;
  const y1 = pre.mapY;
  const x2 = sec.mapX;
  const y2 = sec.mapY;
  const dx = x2 - x1;
  const dy = y2 - y1;

  if (Math.abs(dx) < 15) {
    const dir = dy >= 0 ? 1 : -1;
    const sx = x1 + 46;
    const sy = y1 + dir * 10;
    const tx = x2 + 48;
    const ty = y2 - dir * 10;
    const bow = Math.min(58, 46 + Math.round(Math.abs(dy) * 0.02));
    return {
      sx,
      sy,
      tx,
      ty,
      pathD: `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${(sx + bow).toFixed(1)} ${sy.toFixed(1)}, ${(tx + bow).toFixed(1)} ${ty.toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}`,
    };
  }

  if (Math.abs(dy) <= 15 && y1 < 300 && dx > 340) {
    const sx = x1 + 38;
    const sy = y1 - 28;
    const tx = x2 - 42;
    const ty = y2 - 28;
    const clearance = dx > 700 ? 96 : 78;
    const laneY = Math.max(96, Math.min(y1, y2) - clearance + (laneIdx % 3) * 8);
    return {
      sx,
      sy,
      tx,
      ty,
      pathD: `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${(sx + 56).toFixed(1)} ${laneY.toFixed(1)}, ${(tx - 56).toFixed(1)} ${laneY.toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}`,
    };
  }

  const sx = x1 + 46;
  const sy = y1 + srcOffset;
  const tx = x2 - 48;
  const ty = y2 + dstOffset;

  if (dx > 640) {
    const stagger = ((laneIdx % 5) - 2) * 7;
    const useLowerCorridor = (y1 >= 440 && y2 >= 440) || (y1 >= 390 && y2 >= 560);
    const midLaneY = useLowerCorridor ? 664 + stagger : 356 + stagger;
    const pull = Math.min(200, (tx - sx) * 0.28);
    return {
      sx,
      sy,
      tx,
      ty,
      pathD: `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${(sx + pull).toFixed(1)} ${midLaneY.toFixed(1)}, ${(tx - pull).toFixed(1)} ${midLaneY.toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}`,
    };
  }

  const span = Math.max(54, (tx - sx) * 0.45);
  return {
    sx,
    sy,
    tx,
    ty,
    pathD: `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${(sx + span).toFixed(1)} ${sy.toFixed(1)}, ${(tx - span).toFixed(1)} ${ty.toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}`,
  };
}

function splitAgentLabel(name: string): [string, string] {
  const words = name.split(' ');
  if (words.length <= 2) return [words[0] || name, words.slice(1).join(' ')];
  const splitIdx = Math.ceil(words.length / 2);
  return [words.slice(0, splitIdx).join(' '), words.slice(splitIdx).join(' ')];
}

function sectorMatchesTrack(s: CampaignSector, activeTrack: TrackTab): boolean {
  if (activeTrack === 'INTERVIEW') return s.track !== 'BLACK_VAULT';
  if (activeTrack === 'ACT1') return s.tier === 1;
  if (activeTrack === 'ACT2') return s.tier === 2;
  if (activeTrack === 'ACT3') return s.tier === 3;
  if (activeTrack === 'BLACK_VAULT') return s.track === 'BLACK_VAULT';
  if (activeTrack === 'ARSENAL') return s.isStandalone;
  return true;
}

interface StaticActZonesProps {
  includeVaultOnMap: boolean;
}

const THEATER_HEADERS: ReadonlyArray<{
  x: number;
  width: number;
  label: string;
  accent: string;
  centered?: boolean;
  vaultOnly?: boolean;
}> = [
  { x: 40, width: 204, label: 'PROLOGUE & RANGE', accent: '#f59e0b', centered: true },
  { x: 274, width: 1000, label: 'ACT I — BORDER BREACH (N01–N09)', accent: '#10b981' },
  { x: 1304, width: 1020, label: 'ACT II — IRONCORE ASSAULT (N10–N22)', accent: '#06b6d4' },
  { x: 2354, width: 590, label: 'ACT III — CITADEL ZERO (N23–N29)', accent: '#ef4444' },
  { x: 2978, width: 244, label: 'BLACK-VAULT (OPT)', accent: '#8b5cf6', centered: true, vaultOnly: true },
];

const THEATER_DIVIDERS: ReadonlyArray<{ x: number; vaultOnly?: boolean }> = [
  { x: 258 },
  { x: 1288 },
  { x: 2338 },
  { x: 2962, vaultOnly: true },
];

/** Minimal theater headers & fading frontier hairlines over BattlefieldCanvas. */
const StaticActZones = memo<StaticActZonesProps>(({ includeVaultOnMap }) => (
  <g pointerEvents="none" aria-hidden="true">
    <defs>
      <linearGradient id="crTheaterDividerFade" x1="0" y1="24" x2="0" y2="700" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#ffffff" stopOpacity={0} />
        <stop offset="10%" stopColor="#ffffff" stopOpacity={0.14} />
        <stop offset="75%" stopColor="#ffffff" stopOpacity={0.07} />
        <stop offset="100%" stopColor="#ffffff" stopOpacity={0} />
      </linearGradient>
    </defs>

    {THEATER_DIVIDERS.filter((d) => includeVaultOnMap || !d.vaultOnly).map((div) => (
      <line
        key={`div-${div.x}`}
        x1={div.x}
        y1={24}
        x2={div.x}
        y2={700}
        stroke="url(#crTheaterDividerFade)"
        strokeWidth={1}
        strokeDasharray="3 6"
      />
    ))}

    {THEATER_HEADERS.filter((h) => includeVaultOnMap || !h.vaultOnly).map((hdr) => {
      const labelX = hdr.centered ? hdr.x + hdr.width / 2 : hdr.x + 14;
      const dotX = hdr.centered ? hdr.x + 10 : hdr.x + 4;
      return (
        <g key={hdr.label}>
          <line
            x1={hdr.x}
            y1={50}
            x2={hdr.x + hdr.width}
            y2={50}
            stroke={hdr.accent}
            strokeOpacity={0.28}
            strokeWidth={1}
          />
          {!hdr.centered && (
            <circle cx={dotX} cy={36} r={3} fill={hdr.accent} fillOpacity={0.9} />
          )}
          <text
            x={labelX}
            y={40}
            textAnchor={hdr.centered ? 'middle' : 'start'}
            fill="#e4e4e7"
            fillOpacity={0.78}
            stroke="#04070a"
            strokeWidth={3}
            strokeLinejoin="round"
            fontSize={10.5}
            fontWeight={600}
            fontFamily="var(--font-mono)"
            letterSpacing="0.08em"
            style={{ paintOrder: 'stroke' }}
          >
            {hdr.label}
          </text>
        </g>
      );
    })}
  </g>
));
StaticActZones.displayName = 'StaticActZones';

interface TacticalConduitsLayerProps {
  mapSectors: CampaignSector[];
  sectorMap: Map<string, CampaignSector>;
  includeVaultOnMap: boolean;
  focusSectorId: string | null;
  activeTrack: TrackTab;
  shouldReduceMotion: boolean;
}

const TacticalConduitsLayer = memo<TacticalConduitsLayerProps>(
  ({ mapSectors, sectorMap, includeVaultOnMap, focusSectorId, activeTrack, shouldReduceMotion }) => {
    const staticEdges = useMemo(() => {
      const visibleIds = new Set(mapSectors.map((s) => s.id));
      const outgoingBySrc = new Map<string, CampaignSector[]>();
      const incomingByDst = new Map<string, CampaignSector[]>();

      for (const sec of mapSectors) {
        if (!includeVaultOnMap && sec.track === 'BLACK_VAULT') continue;
        for (const preId of sec.prerequisites) {
          const pre = sectorMap.get(preId);
          if (!pre || !visibleIds.has(pre.id)) continue;
          if (!includeVaultOnMap && pre.track === 'BLACK_VAULT') continue;
          const dx = sec.mapX - pre.mapX;
          const dy = sec.mapY - pre.mapY;
          if (Math.abs(dx) < 15 || (Math.abs(dy) <= 15 && dx > 340)) continue;

          if (!outgoingBySrc.has(pre.id)) outgoingBySrc.set(pre.id, []);
          outgoingBySrc.get(pre.id)!.push(sec);

          if (!incomingByDst.has(sec.id)) incomingByDst.set(sec.id, []);
          incomingByDst.get(sec.id)!.push(pre);
        }
      }

      for (const list of outgoingBySrc.values()) list.sort((a, b) => a.mapY - b.mapY);
      for (const list of incomingByDst.values()) list.sort((a, b) => a.mapY - b.mapY);

      const getOffset = (list: CampaignSector[] | undefined, targetId: string): number => {
        if (!list || list.length <= 1) return 0;
        const idx = list.findIndex((item) => item.id === targetId);
        if (idx < 0) return 0;
        const raw = (idx - (list.length - 1) / 2) * 11;
        return Math.max(-15, Math.min(15, raw));
      };

      const computed: StaticEdge[] = [];
      let longRangeSeq = 0;
      for (const sec of mapSectors) {
        if (!includeVaultOnMap && sec.track === 'BLACK_VAULT') continue;
        for (const preId of sec.prerequisites) {
          const pre = sectorMap.get(preId);
          if (!pre || !visibleIds.has(pre.id)) continue;
          if (!includeVaultOnMap && pre.track === 'BLACK_VAULT') continue;

          const srcOffset = getOffset(outgoingBySrc.get(pre.id), sec.id);
          const dstOffset = getOffset(incomingByDst.get(sec.id), pre.id);
          const isLongRange = Math.abs(sec.mapX - pre.mapX) > 640;
          const geom = buildPortDockedEdge(pre, sec, srcOffset, dstOffset, isLongRange ? longRangeSeq++ : 0);
          const isSourcePowered = isSectorAdvanced(pre.status);
          const isTargetAdvanced = isSectorAdvanced(sec.status);
          const isTargetUnlocked = sec.status === 'unlocked';
          const conduitState: ConduitState = isSourcePowered
            ? isTargetAdvanced
              ? 'energized'
              : isTargetUnlocked
              ? 'frontier'
              : 'standby'
            : 'locked';

          computed.push({
            key: `${pre.id}->${sec.id}`,
            gradId: `crConduit-${pre.id}-${sec.id}`,
            preId: pre.id,
            secId: sec.id,
            ...geom,
            isLongRange,
            isPreConquered: pre.status === 'conquered',
            isTargetConquered: sec.status === 'conquered',
            srcTheater: resolveSectorTheater(pre),
            dstTheater: resolveSectorTheater(sec),
            conduitState,
            matchesTrackPair: (track) =>
              sectorMatchesTrack(sec, track) || sectorMatchesTrack(pre, track),
          });
        }
      }
      return computed;
    }, [mapSectors, sectorMap, includeVaultOnMap]);

    const { passiveEdges, focusedEdges } = useMemo(() => {
      const passive: EdgeGeometry[] = [];
      const focused: EdgeGeometry[] = [];
      for (const edge of staticEdges) {
        const isIncoming = focusSectorId === edge.secId;
        const isOutgoing = focusSectorId === edge.preId;
        const item: EdgeGeometry = {
          ...edge,
          isIncoming,
          isOutgoing,
          dimByTrack: !edge.matchesTrackPair(activeTrack),
        };
        if (isIncoming || isOutgoing) {
          focused.push(item);
        } else {
          passive.push(item);
        }
      }
      return { passiveEdges: passive, focusedEdges: focused };
    }, [staticEdges, focusSectorId, activeTrack]);

    return (
      <g pointerEvents="none" aria-hidden="true">
        <defs>
          {passiveEdges
            .filter((e) => e.conduitState !== 'locked')
            .map((edge) => {
              const srcPal = WARFARE_THEATER_PALETTES[edge.srcTheater];
              const dstPal = WARFARE_THEATER_PALETTES[edge.dstTheater];
              const midColor = edge.isPreConquered ? '#fbbf24' : srcPal.rim;
              const endColor = edge.isTargetConquered ? '#fbbf24' : dstPal.rim;
              return (
                <linearGradient
                  key={edge.gradId}
                  id={edge.gradId}
                  gradientUnits="userSpaceOnUse"
                  x1={edge.sx}
                  y1={edge.sy}
                  x2={edge.tx}
                  y2={edge.ty}
                >
                  <stop offset="0%" stopColor={srcPal.core} />
                  <stop offset="52%" stopColor={midColor} />
                  <stop offset="100%" stopColor={endColor} />
                </linearGradient>
              );
            })}

          {focusedEdges.map((edge) => (
            <linearGradient
              key={`${edge.gradId}-focus`}
              id={`${edge.gradId}-focus`}
              gradientUnits="userSpaceOnUse"
              x1={edge.sx}
              y1={edge.sy}
              x2={edge.tx}
              y2={edge.ty}
            >
              {edge.isIncoming ? (
                <>
                  <stop offset="0%" stopColor="#0284c7" />
                  <stop offset="55%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#e0f2fe" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="#d97706" />
                  <stop offset="55%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#fef3c7" />
                </>
              )}
            </linearGradient>
          ))}
        </defs>

        {/* Passive conduits: recessed fiber channels (locked) & luminous theater conduits (powered) */}
        {passiveEdges.map((edge, idx) => {
          const isPowered = edge.conduitState !== 'locked';
          const isStrong = edge.conduitState === 'energized' || edge.conduitState === 'frontier';
          const srcPal = WARFARE_THEATER_PALETTES[edge.srcTheater];
          const dstPal = WARFARE_THEATER_PALETTES[edge.dstTheater];

          const baseOpacity = edge.dimByTrack
            ? 0.18
            : edge.isLongRange
            ? isPowered
              ? 0.5
              : 0.34
            : isPowered
            ? isStrong
              ? 0.96
              : 0.72
            : 0.78;

          if (!isPowered) {
            return (
              <g key={edge.key} opacity={baseOpacity}>
                {/* Recessed dark fiber trench */}
                <path
                  d={edge.pathD}
                  fill="none"
                  stroke="#02050a"
                  strokeWidth={edge.isLongRange ? 2.6 : 3.6}
                  strokeOpacity={0.75}
                  strokeLinecap="round"
                />
                {/* Subtle metallic fiber cladding */}
                <path
                  d={edge.pathD}
                  fill="none"
                  stroke="#64748b"
                  strokeWidth={edge.isLongRange ? 0.9 : 1.2}
                  strokeOpacity={edge.isLongRange ? 0.24 : 0.36}
                  strokeLinecap="round"
                  markerEnd="url(#crConduitArrow-locked)"
                />
                {/* Faint optical glass core */}
                <path
                  d={edge.pathD}
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth={0.45}
                  strokeOpacity={edge.isLongRange ? 0.08 : 0.16}
                  strokeLinecap="round"
                />
                {!edge.isLongRange && (
                  <circle
                    cx={edge.sx}
                    cy={edge.sy}
                    r={2.2}
                    fill="#070b12"
                    stroke="#64748b"
                    strokeOpacity={0.5}
                    strokeWidth={1}
                  />
                )}
              </g>
            );
          }

          const durSec = edge.isLongRange ? 3.8 : edge.conduitState === 'frontier' ? 2.1 : 2.8;
          const delaySec = -((idx * 0.43) % durSec);
          const headLeadRatio = edge.isLongRange ? 6 / 118 : 11 / 118;
          const headDelaySec = delaySec - headLeadRatio * durSec;
          const tailDash = edge.isLongRange ? '8 110' : '14 104';
          const headDash = edge.isLongRange ? '2 116' : '3 115';
          const tailStyle = {
            '--conduit-dur': `${durSec.toFixed(2)}s`,
            '--conduit-delay': `${delaySec.toFixed(2)}s`,
          } as React.CSSProperties;
          const headStyle = {
            '--conduit-dur': `${durSec.toFixed(2)}s`,
            '--conduit-delay': `${headDelaySec.toFixed(2)}s`,
          } as React.CSSProperties;

          return (
            <g key={edge.key} opacity={baseOpacity}>
              {/* Recessed dark conduit bed */}
              <path
                d={edge.pathD}
                fill="none"
                stroke="#02050a"
                strokeWidth={edge.isLongRange ? 4.2 : 5.4}
                strokeOpacity={0.76}
                strokeLinecap="round"
              />
              {/* Luminous outer theater bloom */}
              <path
                d={edge.pathD}
                fill="none"
                stroke={`url(#${edge.gradId})`}
                strokeWidth={edge.isLongRange ? 3.8 : 5.2}
                strokeOpacity={isStrong ? 0.22 : 0.13}
                strokeLinecap="round"
              />
              {/* Main theater-gradient energy conduit */}
              <motion.path
                key={`${edge.key}-${edge.conduitState}`}
                d={edge.pathD}
                fill="none"
                stroke={`url(#${edge.gradId})`}
                strokeWidth={edge.isLongRange ? 1.5 : 2.1}
                strokeOpacity={isStrong ? 0.94 : 0.68}
                strokeLinecap="round"
                markerEnd={`url(#crConduitArrow-${edge.dstTheater})`}
                initial={shouldReduceMotion ? false : { pathLength: 0, opacity: 0.4 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.55,
                  delay: shouldReduceMotion ? 0 : Math.min(idx * 0.018, 0.3),
                  ease: EASE_OUT_EXPO,
                }}
              />
              {/* Inner plasma filament */}
              <path
                d={edge.pathD}
                fill="none"
                stroke={srcPal.coreHi}
                strokeWidth={0.65}
                strokeOpacity={isStrong ? 0.5 : 0.28}
                strokeLinecap="round"
              />
              {/* Animated light pulse traveling downstream */}
              {!shouldReduceMotion && (
                <>
                  <path
                    className="cr-wf-conduit-pulse"
                    d={edge.pathD}
                    pathLength={100}
                    fill="none"
                    stroke={dstPal.rim}
                    strokeWidth={edge.isLongRange ? 2.2 : 2.9}
                    strokeOpacity={isStrong ? 0.72 : 0.45}
                    strokeLinecap="round"
                    strokeDasharray={tailDash}
                    style={tailStyle}
                  />
                  <path
                    className="cr-wf-conduit-pulse"
                    d={edge.pathD}
                    pathLength={100}
                    fill="none"
                    stroke={srcPal.coreHi}
                    strokeWidth={edge.isLongRange ? 1.3 : 1.75}
                    strokeOpacity={isStrong ? 0.96 : 0.68}
                    strokeLinecap="round"
                    strokeDasharray={headDash}
                    style={headStyle}
                  />
                </>
              )}
              {!edge.isLongRange && (
                <circle
                  cx={edge.sx}
                  cy={edge.sy}
                  r={2.7}
                  fill={srcPal.coreHi}
                  stroke={srcPal.core}
                  strokeWidth={1.2}
                />
              )}
            </g>
          );
        })}

        {/* Focused conduits for hovered/selected division */}
        {focusedEdges.map((edge, idx) => {
          const isIncoming = edge.isIncoming;
          const glowStroke = isIncoming ? '#38bdf8' : '#f59e0b';
          const pulseCore = isIncoming ? '#e0f2fe' : '#fef3c7';
          const markerEnd = isIncoming ? 'url(#crConduitArrow-in)' : 'url(#crConduitArrow-out)';
          const durSec = isIncoming ? 1.9 : 1.65;
          const delaySec = -((idx * 0.35) % durSec);
          const headDelaySec = delaySec - (11 / 118) * durSec;
          const tailStyle = {
            '--conduit-dur': `${durSec.toFixed(2)}s`,
            '--conduit-delay': `${delaySec.toFixed(2)}s`,
          } as React.CSSProperties;
          const headStyle = {
            '--conduit-dur': `${durSec.toFixed(2)}s`,
            '--conduit-delay': `${headDelaySec.toFixed(2)}s`,
          } as React.CSSProperties;

          return (
            <g key={`${edge.key}-focus`}>
              <path
                d={edge.pathD}
                fill="none"
                stroke="#02050a"
                strokeWidth={5.8}
                strokeOpacity={0.82}
                strokeLinecap="round"
              />
              <path
                d={edge.pathD}
                fill="none"
                stroke={glowStroke}
                strokeWidth={5.6}
                strokeOpacity={0.26}
                strokeLinecap="round"
              />
              <motion.path
                key={`${edge.key}-${focusSectorId || 'focus'}`}
                d={edge.pathD}
                fill="none"
                stroke={`url(#${edge.gradId}-focus)`}
                strokeWidth={2.2}
                strokeLinecap="round"
                markerEnd={markerEnd}
                initial={shouldReduceMotion ? false : { pathLength: 0, opacity: 0.45 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.26,
                  ease: EASE_OUT_EXPO,
                }}
              />
              {!shouldReduceMotion && (
                <>
                  <path
                    className="cr-wf-conduit-pulse"
                    d={edge.pathD}
                    pathLength={100}
                    fill="none"
                    stroke={glowStroke}
                    strokeWidth={3.1}
                    strokeOpacity={0.82}
                    strokeLinecap="round"
                    strokeDasharray="14 104"
                    style={tailStyle}
                  />
                  <path
                    className="cr-wf-conduit-pulse"
                    d={edge.pathD}
                    pathLength={100}
                    fill="none"
                    stroke={pulseCore}
                    strokeWidth={1.85}
                    strokeOpacity={0.98}
                    strokeLinecap="round"
                    strokeDasharray="3 115"
                    style={headStyle}
                  />
                </>
              )}
              <circle cx={edge.sx} cy={edge.sy} r={3} fill={pulseCore} stroke={glowStroke} strokeWidth={1.3} />
            </g>
          );
        })}
      </g>
    );
  }
);
TacticalConduitsLayer.displayName = 'TacticalConduitsLayer';

interface MapSectorNodeProps {
  sec: CampaignSector;
  isSelected: boolean;
  isUnbriefed: boolean;
  trackDimmed: boolean;
  onSelect: (sectorId: string) => void;
  onHoverChange: (sectorId: string, hovered: boolean) => void;
}

const MapSectorNode = memo<MapSectorNodeProps>(
  ({ sec, isSelected, isUnbriefed, trackDimmed, onSelect, onHoverChange }) => {
    const [line1, line2] = useMemo(() => splitAgentLabel(sec.agentName), [sec.agentName]);
    const isBoss = BOSS_CITADEL_IDS.has(sec.id);
    const isJointOp = useMemo(
      () => sec.missions.some((m) => m.requiredSectors.length > 0),
      [sec.missions]
    );
    const isLocked = sec.status === 'locked';
    const nameOffsetY = isSelected ? 77 : 72;

    return (
      <g
        onFocusCapture={() => onHoverChange(sec.id, true)}
        onBlurCapture={() => onHoverChange(sec.id, false)}
      >
        <WarfareNode
          id={sec.id}
          code={sec.code}
          label={sec.agentName}
          status={sec.status}
          selected={isSelected}
          isBoss={isBoss}
          isJointOp={isJointOp}
          x={sec.mapX}
          y={sec.mapY}
          size={NODE_SIZE}
          theater={sec.isStandalone ? 'ARSENAL' : undefined}
          showLabel
          dimmed={trackDimmed}
          onSelect={onSelect}
          onHoverChange={onHoverChange}
        />

        {/* Satellite division name & campaign gate badges */}
        <g
          transform={`translate(${sec.mapX}, ${sec.mapY})`}
          opacity={trackDimmed ? 0.38 : 1}
          style={{ transition: 'opacity 150ms cubic-bezier(0.2, 0, 0, 1)' }}
        >
          {/* Unread Field Dossier alert pip (top-left, clear of WarfareNode corner badges) */}
          {isUnbriefed && (
            <g transform="translate(-28, -28)" pointerEvents="none">
              <circle cx={0} cy={0} r={7.5} fill="#f59e0b" stroke="#04070a" strokeWidth={2} />
              <text
                x={0}
                y={3.5}
                textAnchor="middle"
                fill="#09090b"
                fontSize={10.5}
                fontWeight={700}
                fontFamily="var(--font-mono)"
              >
                !
              </text>
            </g>
          )}

          {/* Arsenal Readiness Gate pill (perched cleanly above installation) */}
          {sec.arsenalRequiredCount > 0 && (
            <g
              transform="translate(0, -50)"
              onClick={() => onSelect(sec.id)}
              style={{ cursor: 'pointer' }}
            >
              <title>
                Arsenal Gate: {Math.min(sec.userArsenalSolved, sec.arsenalRequiredCount)} of{' '}
                {sec.arsenalRequiredCount} drills cleared
              </title>
              <rect
                x={-30}
                y={-8}
                width={60}
                height={16}
                rx={6}
                fill="rgba(7, 10, 16, 0.92)"
                stroke={sec.arsenalLocked ? '#f59e0b' : '#22c55e'}
                strokeWidth={1}
              />
              <text
                x={0}
                y={3.5}
                textAnchor="middle"
                pointerEvents="none"
                fill="#f4f4f5"
                fontSize={10.5}
                fontWeight={600}
                fontFamily="var(--font-mono)"
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {Math.min(sec.userArsenalSolved, sec.arsenalRequiredCount)}/{sec.arsenalRequiredCount} ARS
              </text>
            </g>
          )}

          {/* Two-line division title cleanly below WarfareNode's code label */}
          <g transform={`translate(0, ${nameOffsetY})`} pointerEvents="none" aria-hidden="true">
            <text
              x={0}
              y={0}
              textAnchor="middle"
              fill={isLocked ? '#a1a1aa' : '#f4f4f5'}
              stroke="#04070a"
              strokeWidth={3.2}
              strokeLinejoin="round"
              fontSize={11.5}
              fontWeight={isSelected ? 700 : 600}
              fontFamily="var(--font-sans)"
              style={{ paintOrder: 'stroke' }}
            >
              {line1}
            </text>
            {line2 && (
              <text
                x={0}
                y={13.5}
                textAnchor="middle"
                fill="#a1a1aa"
                stroke="#04070a"
                strokeWidth={3}
                strokeLinejoin="round"
                fontSize={10.5}
                fontWeight={500}
                fontFamily="var(--font-sans)"
                style={{ paintOrder: 'stroke' }}
              >
                {line2}
              </text>
            )}
          </g>
        </g>
      </g>
    );
  }
);
MapSectorNode.displayName = 'MapSectorNode';

/**
 * Interactive tactical battlefield campaign map for Operation IronHorizon.
 * Layers BattlefieldCanvas (Web2D atmospheric terrain/ocean/particles) behind
 * the synchronized SVG DAG of Tactical Energy Conduits and WarfareNodes.
 */
export const TacticalMapCanvas = memo<TacticalMapCanvasProps>(
  ({
    viewportRef,
    mapWidth,
    mapHeight,
    mapZoomPct,
    includeVaultOnMap,
    mapSectors,
    sectorMap,
    selectedSectorId,
    recommendedSectorId,
    activeTrack,
    briefedSectors,
    onSelectSector,
    onInspectOperations,
    onBottomBoundaryScroll,
  }) => {
    const shouldReduceMotion = Boolean(useReducedMotion());
    const [hoveredSectorId, setHoveredSectorId] = useState<string | null>(null);
    const [isPanning, setIsPanning] = useState(false);
    const [isMapVisible, setIsMapVisible] = useState(true);
    const isAnimated = isMapVisible && !shouldReduceMotion;
    const onHandoffRef = useRef(onBottomBoundaryScroll);

    useEffect(() => {
      onHandoffRef.current = onBottomBoundaryScroll;
    }, [onBottomBoundaryScroll]);

    // Bottom-boundary scroll handoff: wheel / touch past the map's bottom pan edge glides
    // the page smoothly to the active division's Mission Dossier.
    useEffect(() => {
      const el = viewportRef.current;
      if (!el) return;
      let bottomSince = 0;
      let cooldownUntil = 0;
      let wheelAccum = 0;
      let wheelLast = 0;
      let touchStartY: number | null = null;
      let touchStartedAtBottom = false;

      const isAtBottom = () =>
        el.scrollHeight - el.clientHeight > 2 &&
        el.scrollTop + el.clientHeight >= el.scrollHeight - 2;

      const measure = () => {
        const atBottom = isAtBottom();
        if (atBottom && bottomSince === 0) bottomSince = performance.now();
        if (!atBottom) bottomSince = 0;
      };

      const trigger = () => {
        const now = performance.now();
        if (now < cooldownUntil) return;
        cooldownUntil = now + 1000;
        wheelAccum = 0;
        onHandoffRef.current?.();
      };

      const onWheel = (e: WheelEvent) => {
        const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
        if (e.ctrlKey || dy <= 0 || Math.abs(e.deltaX) > Math.abs(dy)) {
          wheelAccum = 0;
          return;
        }
        const now = performance.now();
        if (now < cooldownUntil) {
          e.preventDefault();
          return;
        }
        if (!onHandoffRef.current || !isAtBottom()) {
          wheelAccum = 0;
          return;
        }
        if (bottomSince === 0) bottomSince = now;
        if (now - wheelLast > 350) wheelAccum = 0;
        wheelLast = now;
        e.preventDefault();
        // Let inertial momentum from reaching the edge settle before handing off.
        if (now - bottomSince < 180) return;
        wheelAccum += dy;
        if (wheelAccum >= 90) trigger();
      };

      const onTouchStart = (e: TouchEvent) => {
        touchStartY = e.touches.length === 1 ? e.touches[0].clientY : null;
        touchStartedAtBottom = isAtBottom();
      };
      const onTouchMove = (e: TouchEvent) => {
        if (touchStartY === null || !touchStartedAtBottom || e.touches.length !== 1) return;
        if (touchStartY - e.touches[0].clientY > 60 && isAtBottom()) {
          touchStartY = null;
          trigger();
        }
      };

      el.addEventListener('wheel', onWheel, { passive: false });
      el.addEventListener('scroll', measure, { passive: true });
      el.addEventListener('touchstart', onTouchStart, { passive: true });
      el.addEventListener('touchmove', onTouchMove, { passive: true });
      window.addEventListener('resize', measure);
      const raf = window.requestAnimationFrame(measure);
      return () => {
        window.cancelAnimationFrame(raf);
        el.removeEventListener('wheel', onWheel);
        el.removeEventListener('scroll', measure);
        el.removeEventListener('touchstart', onTouchStart);
        el.removeEventListener('touchmove', onTouchMove);
        window.removeEventListener('resize', measure);
      };
    }, [viewportRef, mapZoomPct, mapWidth, mapHeight]);

    useEffect(() => {
      const el = viewportRef.current;
      let isIntersecting = true;
      let isDocVisible = typeof document === 'undefined' ? true : !document.hidden;

      const sync = () => setIsMapVisible(isIntersecting && isDocVisible);

      let observer: IntersectionObserver | null = null;
      if (el && typeof IntersectionObserver !== 'undefined') {
        observer = new IntersectionObserver(
          (entries) => {
            isIntersecting = entries[0]?.isIntersecting ?? true;
            sync();
          },
          { threshold: 0.05 }
        );
        observer.observe(el);
      }

      const handleVisibility = () => {
        isDocVisible = !document.hidden;
        sync();
      };
      document.addEventListener('visibilitychange', handleVisibility);

      return () => {
        observer?.disconnect();
        document.removeEventListener('visibilitychange', handleVisibility);
      };
    }, [viewportRef]);

    const dragStateRef = useRef({
      active: false,
      pointerId: null as number | null,
      startX: 0,
      startY: 0,
      scrollLeft: 0,
      scrollTop: 0,
      moved: false,
    });
    const suppressNodeClickRef = useRef(false);
    const suppressTimerRef = useRef<number | null>(null);

    const clearDragState = useCallback(() => {
      const d = dragStateRef.current;
      if (!d.active) return;
      if (d.moved) {
        suppressNodeClickRef.current = true;
        if (suppressTimerRef.current !== null) {
          window.clearTimeout(suppressTimerRef.current);
        }
        suppressTimerRef.current = window.setTimeout(() => {
          suppressNodeClickRef.current = false;
          suppressTimerRef.current = null;
        }, 60);
      }
      d.active = false;
      d.pointerId = null;
      setIsPanning(false);
    }, []);

    useEffect(() => {
      const handleWindowBlur = () => clearDragState();
      window.addEventListener('blur', handleWindowBlur);
      return () => {
        window.removeEventListener('blur', handleWindowBlur);
        if (suppressTimerRef.current !== null) {
          window.clearTimeout(suppressTimerRef.current);
        }
      };
    }, [clearDragState]);

    const handleNodeHoverChange = useCallback((sectorId: string, hovered: boolean) => {
      setHoveredSectorId((prev) => (hovered ? sectorId : prev === sectorId ? null : prev));
    }, []);

    const handleNodeClick = useCallback(
      (sectorId: string) => {
        if (suppressNodeClickRef.current) return;
        onSelectSector(sectorId);
      },
      [onSelectSector]
    );

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || !viewportRef.current) return;
      dragStateRef.current = {
        active: true,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        scrollLeft: viewportRef.current.scrollLeft,
        scrollTop: viewportRef.current.scrollTop,
        moved: false,
      };
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      const d = dragStateRef.current;
      if (!d.active || d.pointerId !== e.pointerId || !viewportRef.current) return;
      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      if (!d.moved && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) {
        d.moved = true;
        setIsPanning(true);
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore if pointer capture is unavailable
        }
      }
      if (d.moved) {
        viewportRef.current.scrollLeft = d.scrollLeft - dx;
        viewportRef.current.scrollTop = d.scrollTop - dy;
      }
    };

    const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
      const d = dragStateRef.current;
      if (!d.active || d.pointerId !== e.pointerId) return;
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // ignore
      }
      clearDragState();
    };

    const inspectedSector =
      (hoveredSectorId ? sectorMap.get(hoveredSectorId) : null) ||
      (selectedSectorId ? sectorMap.get(selectedSectorId) : null) ||
      null;
    const focusSectorId = hoveredSectorId || selectedSectorId;
    const zoom = mapZoomPct / 100;
    const scaledWidth = mapWidth * zoom;
    const scaledHeight = mapHeight * zoom;
    const inspectedMeta = inspectedSector ? getSectorStatusMeta(inspectedSector) : null;
    const recommendedSector = recommendedSectorId ? sectorMap.get(recommendedSectorId) ?? null : null;

    return (
      <div className="cr-wf-map-card">
        <div className="cr-wf-map-stage">
          <BattlefieldCanvas
            worldWidth={mapWidth}
            worldHeight={mapHeight}
            panX={0}
            panY={0}
            zoom={zoom}
            scrollSourceRef={viewportRef}
            paused={!isMapVisible}
          />

          <div
            ref={viewportRef}
            role="region"
            aria-label="Operation IronHorizon tactical campaign map"
            className="cr-wf-map-viewport"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onLostPointerCapture={clearDragState}
            style={{ cursor: isPanning ? 'grabbing' : 'grab' }}
          >
            <svg
              className={isAnimated ? 'cr-wf-anim' : undefined}
              width={scaledWidth}
              height={scaledHeight}
              viewBox={`0 0 ${mapWidth} ${mapHeight}`}
              style={{ display: 'block' }}
            >
              <defs>
                <marker
                  id="crConduitArrow-locked"
                  viewBox="0 0 10 10"
                  markerWidth="7"
                  markerHeight="7"
                  refX="8.2"
                  refY="5"
                  orient="auto"
                >
                  <path d="M 1.5,2 L 8.5,5 L 1.5,8 L 3.3,5 Z" fill="#64748b" fillOpacity={0.65} />
                </marker>
                {ALL_THEATERS.map((th) => (
                  <marker
                    key={th}
                    id={`crConduitArrow-${th}`}
                    viewBox="0 0 10 10"
                    markerWidth="8"
                    markerHeight="8"
                    refX="8.4"
                    refY="5"
                    orient="auto"
                  >
                    <path d="M 1.2,1.8 L 8.8,5 L 1.2,8.2 L 3.2,5 Z" fill={WARFARE_THEATER_PALETTES[th].rim} />
                  </marker>
                ))}
                <marker
                  id="crConduitArrow-in"
                  viewBox="0 0 10 10"
                  markerWidth="8"
                  markerHeight="8"
                  refX="8.4"
                  refY="5"
                  orient="auto"
                >
                  <path d="M 1.2,1.8 L 8.8,5 L 1.2,8.2 L 3.2,5 Z" fill="#38bdf8" />
                </marker>
                <marker
                  id="crConduitArrow-out"
                  viewBox="0 0 10 10"
                  markerWidth="8"
                  markerHeight="8"
                  refX="8.4"
                  refY="5"
                  orient="auto"
                >
                  <path d="M 1.2,1.8 L 8.8,5 L 1.2,8.2 L 3.2,5 Z" fill="#fbbf24" />
                </marker>
              </defs>

              <StaticActZones includeVaultOnMap={includeVaultOnMap} />

              <TacticalConduitsLayer
                mapSectors={mapSectors}
                sectorMap={sectorMap}
                includeVaultOnMap={includeVaultOnMap}
                focusSectorId={focusSectorId}
                activeTrack={activeTrack}
                shouldReduceMotion={shouldReduceMotion}
              />

              {/* Subtle ambient beacon behind the active frontier recommendation */}
              {recommendedSector && (
                <g
                  pointerEvents="none"
                  aria-hidden="true"
                  transform={`translate(${recommendedSector.mapX}, ${recommendedSector.mapY})`}
                >
                  {isAnimated ? (
                    <>
                      <motion.circle
                        cx={0}
                        cy={0}
                        r={42}
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth={1.3}
                        style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
                        animate={{ scale: [1, 1.48], opacity: [0.48, 0] }}
                        transition={{
                          duration: 2.5,
                          repeat: Infinity,
                          ease: EASE_OUT_EXPO,
                          delay: 0,
                        }}
                      />
                      <motion.circle
                        cx={0}
                        cy={0}
                        r={42}
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth={1.1}
                        style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
                        animate={{ scale: [1, 1.48], opacity: [0.38, 0] }}
                        transition={{
                          duration: 2.5,
                          repeat: Infinity,
                          ease: EASE_OUT_EXPO,
                          delay: 1.25,
                        }}
                      />
                    </>
                  ) : (
                    <circle
                      cx={0}
                      cy={0}
                      r={48}
                      fill="none"
                      stroke="#f59e0b"
                      strokeOpacity={0.5}
                      strokeWidth={1.2}
                      strokeDasharray="4 4"
                    />
                  )}
                </g>
              )}

              {mapSectors.map((sec) => {
                const isSelected = selectedSectorId === sec.id;
                const isHovered = hoveredSectorId === sec.id;
                const isUnbriefed =
                  (sec.status === 'unlocked' || sec.status === 'recon') && !briefedSectors.has(sec.id);
                const trackDimmed =
                  !sectorMatchesTrack(sec, activeTrack) && !isSelected && !isHovered;

                return (
                  <MapSectorNode
                    key={sec.id}
                    sec={sec}
                    isSelected={isSelected}
                    isUnbriefed={isUnbriefed}
                    trackDimmed={trackDimmed}
                    onSelect={handleNodeClick}
                    onHoverChange={handleNodeHoverChange}
                  />
                );
              })}
            </svg>
          </div>
        </div>

        {/* Non-Overlapping Docked Telemetry & Map Legend */}
        <div className="cr-wf-map-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', minWidth: 0 }}>
            {inspectedSector && inspectedMeta ? (
              <>
                <span
                  className="cr-mono cr-tabular"
                  style={{
                    fontSize: '11.5px',
                    fontWeight: 700,
                    padding: '2px 7px',
                    borderRadius: '6px',
                    background: 'var(--bg-tertiary)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {inspectedSector.code}
                </span>
                <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {inspectedSector.agentName}
                </span>
                <span className={`cr-wf-badge cr-wf-tone-${inspectedMeta.tone}`}>
                  {inspectedMeta.shortLabel}
                </span>
                <span className="cr-mono cr-tabular" style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  {inspectedSector.playableMainSolved}/{inspectedSector.playableMainTotal} Core
                </span>
                {inspectedSector.prerequisites.length > 0 && (
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                    Prereqs:{' '}
                    <span className="cr-mono" style={{ color: 'var(--text-primary)' }}>
                      {inspectedSector.prerequisites.join(', ')}
                    </span>
                  </span>
                )}
                {onInspectOperations && (
                  <button
                    type="button"
                    onClick={() => onInspectOperations(inspectedSector.id)}
                    className="btn-secondary cr-btn-compact"
                  >
                    Inspect Missions <ArrowDown size={13} strokeWidth={1.5} aria-hidden="true" />
                  </button>
                )}
              </>
            ) : (
              <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                Select or focus any division node to inspect prerequisites and missions.
              </span>
            )}
          </div>

          <div className="cr-wf-map-legend" aria-label="Tactical map legend">
            <span className="cr-wf-legend-item">
              <span
                aria-hidden="true"
                style={{ width: '8px', height: '8px', borderRadius: '999px', background: 'var(--accent-amber)' }}
              />
              Active Frontier
            </span>
            <span className="cr-wf-legend-item">
              <span
                aria-hidden="true"
                style={{ width: '8px', height: '8px', borderRadius: '999px', background: 'var(--map-cleared)' }}
              />
              Cleared
            </span>
            <span className="cr-wf-legend-item">
              <span
                aria-hidden="true"
                style={{ width: '8px', height: '8px', borderRadius: '999px', background: 'var(--map-gold)' }}
              />
              Conquered
            </span>
            <span className="cr-wf-legend-item">
              <span
                aria-hidden="true"
                style={{
                  width: '16px',
                  height: '3px',
                  borderRadius: '999px',
                  background: 'rgba(100, 116, 139, 0.5)',
                  boxShadow: 'inset 0 0 0 1px rgba(2, 5, 10, 0.7)',
                }}
              />
              Locked Conduit
            </span>
            <span className="cr-wf-legend-item">
              <span
                aria-hidden="true"
                style={{
                  width: '16px',
                  height: '3px',
                  borderRadius: '999px',
                  background: 'linear-gradient(90deg, #0284c7, #38bdf8, #bae6fd)',
                }}
              />
              Prereq
            </span>
            <span className="cr-wf-legend-item">
              <span
                aria-hidden="true"
                style={{
                  width: '16px',
                  height: '3px',
                  borderRadius: '999px',
                  background: 'linear-gradient(90deg, #d97706, #f59e0b, #fef3c7)',
                }}
              />
              Unlocks
            </span>
          </div>
        </div>
      </div>
    );
  }
);
TacticalMapCanvas.displayName = 'TacticalMapCanvas';
