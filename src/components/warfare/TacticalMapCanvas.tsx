import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowDown } from 'lucide-react';
import { CampaignSector } from '../../types';
import { TacticalNodeEmblem } from './TacticalNodeEmblem';
import { hexPoints } from './hexGeometry';
import { getSectorStatusMeta, isSectorAdvanced } from './warfareUtils';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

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
}

type EdgeState = 'completed' | 'frontier' | 'locked';

interface StaticEdge {
  key: string;
  preId: string;
  secId: string;
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  pathD: string;
  isLongRange: boolean;
  isPreConquered: boolean;
  edgeState: EdgeState;
  matchesTrackPair: (track: TrackTab) => boolean;
}

interface EdgeGeometry extends StaticEdge {
  isIncoming: boolean;
  isOutgoing: boolean;
  dimByTrack: boolean;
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
    const sx = x1 + 48;
    const sy = y1 + dir * 10;
    const tx = x2 + 52;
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
    const sx = x1 + 40;
    const sy = y1 - 26;
    const tx = x2 - 44;
    const ty = y2 - 26;
    const clearance = dx > 700 ? 96 : 78;
    const laneY = Math.max(102, Math.min(y1, y2) - clearance + (laneIdx % 3) * 8);
    return {
      sx,
      sy,
      tx,
      ty,
      pathD: `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${(sx + 56).toFixed(1)} ${laneY.toFixed(1)}, ${(tx - 56).toFixed(1)} ${laneY.toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}`,
    };
  }

  const sx = x1 + 48;
  const sy = y1 + srcOffset;
  const tx = x2 - 52;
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

function getNodeStateStroke(sec: CampaignSector): string {
  switch (sec.status) {
    case 'conquered':
      return 'var(--verdict-ac)';
    case 'cleared':
    case 'skipped':
    case 'recon':
      return 'var(--accent-blue)';
    case 'unlocked':
      return 'var(--accent-amber)';
    default:
      return 'var(--map-node-stroke-locked)';
  }
}

interface StaticActZonesProps {
  includeVaultOnMap: boolean;
}

const StaticActZones = memo<StaticActZonesProps>(({ includeVaultOnMap }) => (
  <g pointerEvents="none" aria-hidden="true">
    <rect
      x={35}
      y={50}
      width={215}
      height={875}
      rx={12}
      fill="var(--map-zone-bg)"
      stroke="var(--map-zone-border)"
    />
    <text
      x={142}
      y={76}
      textAnchor="middle"
      fill="var(--map-zone-label)"
      fontSize={11}
      fontWeight={600}
      fontFamily="var(--font-mono)"
      letterSpacing="0.06em"
    >
      PROLOGUE &amp; RANGE
    </text>

    <rect
      x={265}
      y={50}
      width={1015}
      height={875}
      rx={12}
      fill="var(--map-zone-bg)"
      stroke="var(--map-zone-border)"
    />
    <text
      x={292}
      y={76}
      fill="var(--map-zone-label)"
      fontSize={11}
      fontWeight={600}
      fontFamily="var(--font-mono)"
      letterSpacing="0.06em"
    >
      ACT I — BORDER BREACH (N01–N09)
    </text>

    <rect
      x={1295}
      y={50}
      width={1035}
      height={875}
      rx={12}
      fill="var(--map-zone-bg)"
      stroke="var(--map-zone-border)"
    />
    <text
      x={1322}
      y={76}
      fill="var(--map-zone-label)"
      fontSize={11}
      fontWeight={600}
      fontFamily="var(--font-mono)"
      letterSpacing="0.06em"
    >
      ACT II — IRONCORE ASSAULT (N10–N22)
    </text>

    <rect
      x={2345}
      y={50}
      width={605}
      height={875}
      rx={12}
      fill="var(--map-zone-bg)"
      stroke="var(--map-zone-border)"
    />
    <text
      x={2372}
      y={76}
      fill="var(--map-zone-label)"
      fontSize={11}
      fontWeight={600}
      fontFamily="var(--font-mono)"
      letterSpacing="0.06em"
    >
      ACT III — CITADEL ZERO (N23–N29)
    </text>

    {includeVaultOnMap && (
      <>
        <rect
          x={2970}
          y={50}
          width={255}
          height={875}
          rx={12}
          fill="var(--map-zone-bg)"
          stroke="var(--map-zone-border)"
          strokeDasharray="6 4"
        />
        <text
          x={3097}
          y={76}
          textAnchor="middle"
          fill="var(--map-zone-label)"
          fontSize={11}
          fontWeight={600}
          fontFamily="var(--font-mono)"
          letterSpacing="0.06em"
        >
          BLACK-VAULT (OPT)
        </text>
      </>
    )}
  </g>
));
StaticActZones.displayName = 'StaticActZones';

interface SupplyEdgesLayerProps {
  mapSectors: CampaignSector[];
  sectorMap: Map<string, CampaignSector>;
  includeVaultOnMap: boolean;
  focusSectorId: string | null;
  activeTrack: TrackTab;
  shouldReduceMotion: boolean;
}

const SupplyEdgesLayer = memo<SupplyEdgesLayerProps>(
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
          const isPreConquered = isSectorAdvanced(pre.status);
          const isTargetCleared = isSectorAdvanced(sec.status);
          const isTargetActive = sec.status === 'unlocked';
          const edgeState: EdgeState =
            isPreConquered && isTargetCleared
              ? 'completed'
              : isPreConquered && isTargetActive
              ? 'frontier'
              : 'locked';

          computed.push({
            key: `${pre.id}->${sec.id}`,
            preId: pre.id,
            secId: sec.id,
            ...geom,
            isLongRange,
            isPreConquered,
            edgeState,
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
        {passiveEdges.map((edge, idx) => {
          const isAnimatedRoute = !edge.isLongRange && edge.edgeState !== 'locked';
          const stroke =
            edge.edgeState === 'completed'
              ? 'var(--map-edge-cleared)'
              : edge.edgeState === 'frontier'
              ? 'var(--accent-amber)'
              : 'var(--map-edge-locked)';
          const markerEnd =
            edge.edgeState === 'completed'
              ? 'url(#crArrowEmerald)'
              : edge.edgeState === 'frontier'
              ? 'url(#crArrowAmber)'
              : 'url(#crArrowMuted)';
          const baseOpacity = edge.dimByTrack
            ? 0.14
            : edge.isLongRange
            ? 0.25
            : edge.edgeState === 'completed'
            ? 0.88
            : edge.edgeState === 'frontier'
            ? 0.86
            : 0.6;

          return (
            <g key={edge.key} opacity={baseOpacity}>
              {isAnimatedRoute ? (
                <motion.path
                  key={`${edge.key}-${edge.edgeState}`}
                  d={edge.pathD}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={edge.edgeState === 'completed' ? 2 : 1.85}
                  markerEnd={markerEnd}
                  initial={shouldReduceMotion ? false : { pathLength: 0, opacity: 0.35 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.55,
                    delay: shouldReduceMotion ? 0 : Math.min(idx * 0.018, 0.32),
                    ease: EASE_OUT_EXPO,
                  }}
                />
              ) : (
                <path
                  d={edge.pathD}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={edge.isLongRange ? 1.15 : 1.4}
                  strokeDasharray={edge.isLongRange ? '4 6' : '5 5'}
                  markerEnd={markerEnd}
                />
              )}
              {!edge.isLongRange && (
                <circle
                  cx={edge.sx}
                  cy={edge.sy}
                  r={2.4}
                  fill={
                    edge.edgeState === 'completed'
                      ? 'var(--verdict-ac)'
                      : edge.edgeState === 'frontier'
                      ? 'var(--accent-amber)'
                      : 'var(--map-node-stroke-locked)'
                  }
                />
              )}
            </g>
          );
        })}

        {focusedEdges.map((edge) => {
          const stroke = edge.isIncoming ? 'var(--accent-blue)' : 'var(--accent-amber)';
          const markerEnd = edge.isIncoming ? 'url(#crArrowInfo)' : 'url(#crArrowAmber)';
          return (
            <g key={`${edge.key}-focus`}>
              {edge.isIncoming ? (
                <path
                  d={edge.pathD}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={2.2}
                  strokeDasharray="6 4"
                  markerEnd={markerEnd}
                />
              ) : (
                <motion.path
                  key={`${edge.key}-${focusSectorId || 'focus'}`}
                  d={edge.pathD}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={2.2}
                  markerEnd={markerEnd}
                  initial={shouldReduceMotion ? false : { pathLength: 0, opacity: 0.45 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.28,
                    ease: EASE_OUT_EXPO,
                  }}
                />
              )}
              <circle cx={edge.sx} cy={edge.sy} r={3} fill={stroke} />
            </g>
          );
        })}
      </g>
    );
  }
);
SupplyEdgesLayer.displayName = 'SupplyEdgesLayer';

interface TacticalHexNodeProps {
  sec: CampaignSector;
  isSelected: boolean;
  isHovered: boolean;
  isUnbriefed: boolean;
  trackDimmed: boolean;
  onHoverChange: (sectorId: string | null) => void;
  onNodeClick: (sectorId: string) => void;
}

const OUTER_HEX = hexPoints(0, 0, 38);
const INNER_HEX = hexPoints(0, 0, 30);
const FOCUS_HEX = hexPoints(0, 0, 44);
const PROGRESS_RADIUS = 44;
const PROGRESS_CIRCUMFERENCE = 2 * Math.PI * PROGRESS_RADIUS;

const TacticalHexNode = memo<TacticalHexNodeProps>(
  ({ sec, isSelected, isHovered, isUnbriefed, trackDimmed, onHoverChange, onNodeClick }) => {
    const isLocked = sec.status === 'locked';
    const isConquered = sec.status === 'conquered';
    const isCleared = sec.status === 'cleared';
    const isSkipped = sec.status === 'skipped';

    const ratio =
      sec.playableMainTotal > 0
        ? Math.min(1, sec.playableMainSolved / sec.playableMainTotal)
        : isConquered || isCleared || isSkipped
        ? 1
        : 0;
    const dashOffset = PROGRESS_CIRCUMFERENCE * (1 - ratio);

    const [line1, line2] = useMemo(() => splitAgentLabel(sec.agentName), [sec.agentName]);
    const strokeTone = getNodeStateStroke(sec);
    const statusMeta = getSectorStatusMeta(sec);

    const ariaLabelParts = [
      `${sec.code} ${sec.agentName}`,
      statusMeta.label,
      `${sec.playableMainSolved} of ${sec.playableMainTotal} core operations cleared`,
    ];
    if (sec.arsenalRequiredCount > 0) {
      ariaLabelParts.push(
        `Arsenal gate ${Math.min(sec.userArsenalSolved, sec.arsenalRequiredCount)} of ${sec.arsenalRequiredCount}`
      );
    }
    if (isUnbriefed) {
      ariaLabelParts.push('Dossier unread');
    }

    return (
      <g
        className="cr-wf-hex-node"
        tabIndex={0}
        role="button"
        aria-pressed={isSelected}
        aria-label={ariaLabelParts.join(', ')}
        transform={`translate(${sec.mapX}, ${sec.mapY})`}
        opacity={trackDimmed ? 0.48 : 1}
        onPointerEnter={(e) => {
          if (e.pointerType !== 'touch') onHoverChange(sec.id);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType !== 'touch') onHoverChange(null);
        }}
        onFocus={() => onHoverChange(sec.id)}
        onBlur={() => onHoverChange(null)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onNodeClick(sec.id);
          }
        }}
        onClick={(e) => {
          e.stopPropagation();
          onNodeClick(sec.id);
        }}
      >
        <polygon
          className="cr-wf-hex-focus-ring"
          points={FOCUS_HEX}
          fill="none"
          stroke="var(--border-focus)"
          strokeWidth={2.5}
        />

        <circle
          cx={0}
          cy={0}
          r={PROGRESS_RADIUS}
          fill="none"
          stroke="var(--map-ring-track)"
          strokeWidth={2.2}
        />
        {ratio > 0 && (
          <circle
            cx={0}
            cy={0}
            r={PROGRESS_RADIUS}
            fill="none"
            stroke={strokeTone}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeDasharray={PROGRESS_CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
            transform="rotate(-90)"
          />
        )}

        <polygon
          points={OUTER_HEX}
          fill={
            isSelected
              ? 'var(--map-node-fill-selected)'
              : isHovered
              ? 'var(--map-node-fill-hover)'
              : 'var(--map-node-fill)'
          }
          stroke={strokeTone}
          strokeWidth={isSelected ? 2.2 : isHovered ? 1.8 : 1.5}
        />

        <polygon
          points={INNER_HEX}
          fill={isLocked ? 'var(--map-node-inner-locked)' : 'transparent'}
          stroke={strokeTone}
          strokeOpacity={0.45}
          strokeWidth={1}
        />

        <TacticalNodeEmblem sectorId={sec.id} color={strokeTone} isLocked={isLocked} />

        {/* Code Chip */}
        <g transform="translate(0, -52)" pointerEvents="none">
          <rect
            x={-24}
            y={-10}
            width={48}
            height={18}
            rx={6}
            fill="var(--map-chip-bg)"
            stroke={strokeTone}
            strokeWidth={1}
          />
          <text
            x={0}
            y={3}
            textAnchor="middle"
            fill={isLocked ? 'var(--map-label-secondary)' : 'var(--map-label-primary)'}
            fontSize={11}
            fontWeight={700}
            fontFamily="var(--font-mono)"
          >
            {sec.code}
          </text>
        </g>

        {/* Status Corner Marker */}
        {isConquered ? (
          <g transform="translate(27, -26)" pointerEvents="none">
            <circle
              cx={0}
              cy={0}
              r={10.5}
              fill="none"
              stroke="var(--accent-amber)"
              strokeWidth={1.5}
            />
            <circle cx={0} cy={0} r={8.5} fill="var(--verdict-ac)" stroke="var(--map-badge-stroke)" strokeWidth={1.5} />
            <path
              d="M-3.5 0 L-1 2.8 L4 -2.8"
              fill="none"
              stroke="var(--text-on-accent)"
              strokeWidth={1.7}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        ) : isCleared ? (
          <g transform="translate(27, -26)" pointerEvents="none">
            <circle cx={0} cy={0} r={8.5} fill="var(--accent-blue)" stroke="var(--map-badge-stroke)" strokeWidth={2} />
            <path
              d="M-3.2 0 L-0.8 2.6 L3.6 -2.6"
              fill="none"
              stroke="var(--text-on-accent)"
              strokeWidth={1.7}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        ) : isLocked ? (
          <g transform="translate(27, -26)" pointerEvents="none">
            <circle
              cx={0}
              cy={0}
              r={8.5}
              fill="var(--map-chip-bg)"
              stroke="var(--map-node-stroke-locked)"
              strokeWidth={1.5}
            />
            <rect x={-3} y={-0.5} width={6} height={4.5} rx={1} fill="var(--map-label-secondary)" />
            <path
              d="M-2 -0.5 V-2.2 A2 2 0 0 1 2 -2.2 V-0.5"
              fill="none"
              stroke="var(--map-label-secondary)"
              strokeWidth={1.3}
            />
          </g>
        ) : isUnbriefed ? (
          <g transform="translate(27, -26)" pointerEvents="none">
            <circle cx={0} cy={0} r={7.5} fill="var(--accent-amber)" stroke="var(--map-badge-stroke)" strokeWidth={2} />
            <text
              x={0}
              y={3.5}
              textAnchor="middle"
              fill="var(--text-on-accent)"
              fontSize={11}
              fontWeight={700}
              fontFamily="var(--font-mono)"
            >
              !
            </text>
          </g>
        ) : null}

        {/* Arsenal Gate Badge */}
        {sec.arsenalRequiredCount > 0 && (
          <g transform="translate(0, 39)">
            <title>
              Arsenal Gate: {Math.min(sec.userArsenalSolved, sec.arsenalRequiredCount)} of {sec.arsenalRequiredCount}{' '}
              drills cleared
            </title>
            <rect
              x={-29}
              y={-8}
              width={58}
              height={16}
              rx={6}
              pointerEvents="none"
              fill="var(--map-chip-bg)"
              stroke={sec.arsenalLocked ? 'var(--accent-amber)' : 'var(--verdict-ac)'}
              strokeWidth={1}
            />
            <text
              x={0}
              y={3.5}
              textAnchor="middle"
              pointerEvents="none"
              fill="var(--map-label-primary)"
              fontSize={11}
              fontWeight={600}
              fontFamily="var(--font-mono)"
            >
              {Math.min(sec.userArsenalSolved, sec.arsenalRequiredCount)}/{sec.arsenalRequiredCount} ARS
            </text>
          </g>
        )}

        {/* Clear 2-Line Division Title */}
        <g transform={`translate(0, ${sec.arsenalRequiredCount > 0 ? 62 : 56})`} pointerEvents="none">
          <text
            x={0}
            y={0}
            textAnchor="middle"
            fill={isLocked ? 'var(--map-label-secondary)' : 'var(--map-label-primary)'}
            fontSize={12}
            fontWeight={isSelected ? 700 : 600}
            fontFamily="var(--font-sans)"
          >
            {line1}
          </text>
          {line2 && (
            <text
              x={0}
              y={14}
              textAnchor="middle"
              fill="var(--map-label-secondary)"
              fontSize={11}
              fontWeight={500}
              fontFamily="var(--font-sans)"
            >
              {line2}
            </text>
          )}
        </g>
      </g>
    );
  }
);
TacticalHexNode.displayName = 'TacticalHexNode';

/**
 * Interactive SVG tactical dependency map for Operation IronHorizon.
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
  }) => {
    const shouldReduceMotion = Boolean(useReducedMotion());
    const [hoveredSectorId, setHoveredSectorId] = useState<string | null>(null);
    const [isPanning, setIsPanning] = useState(false);
    const [isMapVisible, setIsMapVisible] = useState(true);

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

    const handleHoverChange = useCallback((sectorId: string | null) => {
      setHoveredSectorId(sectorId);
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
    const scaledWidth = Math.round((mapWidth * mapZoomPct) / 100);
    const scaledHeight = Math.round((mapHeight * mapZoomPct) / 100);
    const inspectedMeta = inspectedSector ? getSectorStatusMeta(inspectedSector) : null;

    return (
      <div className="cr-wf-map-card">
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
            width={scaledWidth}
            height={scaledHeight}
            viewBox={`0 0 ${mapWidth} ${mapHeight}`}
            style={{ display: 'block' }}
          >
            <defs>
              <marker
                id="crArrowMuted"
                viewBox="0 0 12 12"
                markerWidth="9"
                markerHeight="9"
                refX="10.2"
                refY="6"
                orient="auto"
              >
                <path d="M 1,1.5 L 10.5,6 L 1,10.5 L 3.4,6 Z" fill="var(--map-node-stroke-locked)" />
              </marker>
              <marker
                id="crArrowEmerald"
                viewBox="0 0 12 12"
                markerWidth="9"
                markerHeight="9"
                refX="10.2"
                refY="6"
                orient="auto"
              >
                <path d="M 1,1.5 L 10.5,6 L 1,10.5 L 3.4,6 Z" fill="var(--verdict-ac)" />
              </marker>
              <marker
                id="crArrowInfo"
                viewBox="0 0 12 12"
                markerWidth="9"
                markerHeight="9"
                refX="10.2"
                refY="6"
                orient="auto"
              >
                <path d="M 1,1.5 L 10.5,6 L 1,10.5 L 3.4,6 Z" fill="var(--accent-blue)" />
              </marker>
              <marker
                id="crArrowAmber"
                viewBox="0 0 12 12"
                markerWidth="9"
                markerHeight="9"
                refX="10.2"
                refY="6"
                orient="auto"
              >
                <path d="M 1,1.5 L 10.5,6 L 1,10.5 L 3.4,6 Z" fill="var(--accent-amber)" />
              </marker>
            </defs>

            <StaticActZones includeVaultOnMap={includeVaultOnMap} />

            <SupplyEdgesLayer
              mapSectors={mapSectors}
              sectorMap={sectorMap}
              includeVaultOnMap={includeVaultOnMap}
              focusSectorId={focusSectorId}
              activeTrack={activeTrack}
              shouldReduceMotion={shouldReduceMotion}
            />

            {/* Non-interactive ring overlay layer (keeps interactive hex nodes bounding-box stable) */}
            <g pointerEvents="none" aria-hidden="true">
              {mapSectors.map((sec) => {
                const isSelected = selectedSectorId === sec.id;
                const isFrontierNode = recommendedSectorId === sec.id;
                if (!isSelected && !isFrontierNode) return null;
                const animatePulse = isFrontierNode && isMapVisible && !shouldReduceMotion;
                return (
                  <g key={`rings-${sec.id}`} transform={`translate(${sec.mapX}, ${sec.mapY})`}>
                    {isFrontierNode &&
                      (animatePulse ? (
                        <>
                          <motion.circle
                            cx={0}
                            cy={0}
                            r={44}
                            fill="none"
                            stroke="var(--accent-amber)"
                            strokeWidth={1.4}
                            style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
                            animate={{ scale: [1, 1.48], opacity: [0.5, 0] }}
                            transition={{
                              duration: 2.4,
                              repeat: Infinity,
                              ease: EASE_OUT_EXPO,
                              delay: 0,
                            }}
                          />
                          <motion.circle
                            cx={0}
                            cy={0}
                            r={44}
                            fill="none"
                            stroke="var(--accent-amber)"
                            strokeWidth={1.2}
                            style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
                            animate={{ scale: [1, 1.48], opacity: [0.42, 0] }}
                            transition={{
                              duration: 2.4,
                              repeat: Infinity,
                              ease: EASE_OUT_EXPO,
                              delay: 1.2,
                            }}
                          />
                        </>
                      ) : (
                        <circle
                          cx={0}
                          cy={0}
                          r={50}
                          fill="none"
                          stroke="var(--accent-amber)"
                          strokeOpacity={0.55}
                          strokeWidth={1.3}
                          strokeDasharray="4 4"
                        />
                      ))}

                    <AnimatePresence>
                      {isSelected && (
                        <motion.circle
                          key="selected-ring"
                          cx={0}
                          cy={0}
                          r={52}
                          fill="none"
                          stroke="var(--accent-amber)"
                          strokeWidth={1.5}
                          strokeDasharray="6 5"
                          style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
                          initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.94 }}
                          transition={{ duration: shouldReduceMotion ? 0 : 0.16, ease: EASE_OUT_EXPO }}
                        />
                      )}
                    </AnimatePresence>
                  </g>
                );
              })}
            </g>

            {mapSectors.map((sec) => {
              const isSelected = selectedSectorId === sec.id;
              const isHovered = hoveredSectorId === sec.id;
              const isUnbriefed =
                (sec.status === 'unlocked' || sec.status === 'recon') && !briefedSectors.has(sec.id);
              const trackDimmed =
                !sectorMatchesTrack(sec, activeTrack) && !isSelected && !isHovered;

              return (
                <TacticalHexNode
                  key={sec.id}
                  sec={sec}
                  isSelected={isSelected}
                  isHovered={isHovered}
                  isUnbriefed={isUnbriefed}
                  trackDimmed={trackDimmed}
                  onHoverChange={handleHoverChange}
                  onNodeClick={handleNodeClick}
                />
              );
            })}
          </svg>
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
                style={{ width: '8px', height: '8px', borderRadius: '999px', background: 'var(--accent-blue)' }}
              />
              Cleared
            </span>
            <span className="cr-wf-legend-item">
              <span
                aria-hidden="true"
                style={{ width: '8px', height: '8px', borderRadius: '999px', background: 'var(--verdict-ac)' }}
              />
              Conquered
            </span>
            <span className="cr-wf-legend-item">
              <span
                aria-hidden="true"
                style={{ width: '14px', height: '0', borderTop: '2px dashed var(--map-node-stroke-locked)' }}
              />
              Locked Route
            </span>
            <span className="cr-wf-legend-item">
              <span
                aria-hidden="true"
                style={{ width: '14px', height: '0', borderTop: '2px dashed var(--accent-blue)' }}
              />
              Prereq
            </span>
            <span className="cr-wf-legend-item">
              <span
                aria-hidden="true"
                style={{ width: '14px', height: '0', borderTop: '2px solid var(--accent-amber)' }}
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
