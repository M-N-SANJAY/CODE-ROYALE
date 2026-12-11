import React, { memo, useCallback, useMemo, useRef, useState } from 'react';
import { CampaignSector } from '../../types';
import { TacticalNodeEmblem } from './TacticalNodeEmblem';
import { hexPoints } from './hexGeometry';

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
  activeTrack: TrackTab;
  briefedSectors: Set<string>;
  onSelectSector: (sectorId: string) => void;
}

interface EdgeGeometry {
  key: string;
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  pathD: string;
  isIncoming: boolean;
  isOutgoing: boolean;
  isLongRange: boolean;
  isPreConquered: boolean;
  dimByTrack: boolean;
}

function buildPortDockedEdge(
  pre: CampaignSector,
  sec: CampaignSector,
  srcOffset: number,
  dstOffset: number
): { sx: number; sy: number; tx: number; ty: number; pathD: string } {
  const x1 = pre.mapX;
  const y1 = pre.mapY;
  const x2 = sec.mapX;
  const y2 = sec.mapY;
  const dx = x2 - x1;
  const dy = y2 - y1;

  // Case A: Same-column vertical link — dock along right flanks cleanly clear of labels
  if (Math.abs(dx) < 15) {
    const dir = dy >= 0 ? 1 : -1;
    const sx = x1 + 48;
    const sy = y1 + dir * 10;
    const tx = x2 + 52;
    const ty = y2 - dir * 10;
    const bow = 64 + Math.min(48, Math.round(Math.abs(dy) * 0.09));
    return {
      sx,
      sy,
      tx,
      ty,
      pathD: `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${(sx + bow).toFixed(1)} ${sy.toFixed(1)}, ${(tx + bow).toFixed(1)} ${ty.toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}`,
    };
  }

  // Case B: Same-row multi-column skip — route over top corridor clear of [CODE] chips
  if (Math.abs(dy) <= 15 && dx > 340) {
    const sx = x1 + 40;
    const sy = y1 - 26;
    const tx = x2 - 44;
    const ty = y2 - 26;
    const clearance = dx > 700 ? 96 : 78;
    const laneY = Math.max(106, Math.min(y1, y2) - clearance);
    return {
      sx,
      sy,
      tx,
      ty,
      pathD: `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${(sx + 56).toFixed(1)} ${laneY.toFixed(1)}, ${(tx - 56).toFixed(1)} ${laneY.toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}`,
    };
  }

  // Case C: Forward horizontal / diagonal — port-docked right-exit to left-entry
  const sx = x1 + 48;
  const sy = y1 + srcOffset;
  const tx = x2 - 52;
  const ty = y2 + dstOffset;

  if (dx > 640 && Math.abs(dy) >= 120) {
    const midLaneY = (y1 + y2) / 2 < 420 ? 355 : 635;
    const pull = Math.min(180, (tx - sx) * 0.28);
    return {
      sx,
      sy,
      tx,
      ty,
      pathD: `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${(sx + pull).toFixed(1)} ${midLaneY}, ${(tx - pull).toFixed(1)} ${midLaneY}, ${tx.toFixed(1)} ${ty.toFixed(1)}`,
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

function sectorStatusShort(sec: CampaignSector): { label: string; color: string } {
  switch (sec.status) {
    case 'conquered':
      return { label: 'CONQUERED', color: '#22c55e' };
    case 'skipped':
      return { label: 'BYPASSED', color: '#38bdf8' };
    case 'recon':
      return { label: 'RECON CLEAR', color: '#22d3ee' };
    case 'unlocked':
      return { label: sec.isStandalone ? 'LIVE-FIRE' : 'ACTIVE FRONT', color: sec.themeColor };
    default:
      return { label: 'LOCKED', color: '#94a3b8' };
  }
}

interface SupplyEdgesLayerProps {
  mapSectors: CampaignSector[];
  sectorMap: Map<string, CampaignSector>;
  includeVaultOnMap: boolean;
  focusSectorId: string | null;
  activeTrack: TrackTab;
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

const SupplyEdgesLayer = memo<SupplyEdgesLayerProps>(
  ({ mapSectors, sectorMap, includeVaultOnMap, focusSectorId, activeTrack }) => {
    const { passiveEdges, focusedEdges } = useMemo(() => {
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

      const passive: EdgeGeometry[] = [];
      const focused: EdgeGeometry[] = [];

      for (const sec of mapSectors) {
        if (!includeVaultOnMap && sec.track === 'BLACK_VAULT') continue;
        for (const preId of sec.prerequisites) {
          const pre = sectorMap.get(preId);
          if (!pre || !visibleIds.has(pre.id)) continue;
          if (!includeVaultOnMap && pre.track === 'BLACK_VAULT') continue;

          const srcOffset = getOffset(outgoingBySrc.get(pre.id), sec.id);
          const dstOffset = getOffset(incomingByDst.get(sec.id), pre.id);
          const geom = buildPortDockedEdge(pre, sec, srcOffset, dstOffset);
          const isIncoming = focusSectorId === sec.id;
          const isOutgoing = focusSectorId === pre.id;
          const isLongRange = Math.abs(sec.mapX - pre.mapX) > 640;
          const isPreConquered = pre.status === 'conquered' || pre.status === 'skipped';
          const dimByTrack =
            !sectorMatchesTrack(sec, activeTrack) && !sectorMatchesTrack(pre, activeTrack);

          const item: EdgeGeometry = {
            key: `${pre.id}->${sec.id}`,
            ...geom,
            isIncoming,
            isOutgoing,
            isLongRange,
            isPreConquered,
            dimByTrack,
          };

          if (isIncoming || isOutgoing) {
            focused.push(item);
          } else {
            passive.push(item);
          }
        }
      }
      return { passiveEdges: passive, focusedEdges: focused };
    }, [mapSectors, sectorMap, includeVaultOnMap, focusSectorId, activeTrack]);

    return (
      <g pointerEvents="none">
        {passiveEdges.map((edge) => {
          const stroke = edge.isPreConquered
            ? 'rgba(16, 185, 129, 0.62)'
            : 'rgba(100, 116, 139, 0.55)';
          const baseOpacity = edge.dimByTrack
            ? 0.11
            : edge.isLongRange
            ? 0.18
            : edge.isPreConquered
            ? 0.72
            : 0.54;
          return (
            <g key={edge.key} opacity={baseOpacity}>
              <path
                d={edge.pathD}
                fill="none"
                stroke={stroke}
                strokeWidth={edge.isLongRange ? 1.2 : edge.isPreConquered ? 1.85 : 1.5}
                strokeDasharray={edge.isLongRange ? '4 6' : undefined}
                markerEnd={edge.isPreConquered ? 'url(#crArrowEmerald)' : 'url(#crArrowSlate)'}
              />
              {!edge.isLongRange && (
                <circle
                  cx={edge.sx}
                  cy={edge.sy}
                  r={2.3}
                  fill={edge.isPreConquered ? '#10b981' : '#64748b'}
                />
              )}
            </g>
          );
        })}

        {focusedEdges.map((edge) => {
          const stroke = edge.isIncoming ? '#38bdf8' : '#f59e0b';
          return (
            <g key={`${edge.key}-focus`}>
              <path
                d={edge.pathD}
                fill="none"
                stroke={stroke}
                strokeWidth={6.5}
                strokeOpacity={0.2}
                strokeLinecap="round"
              />
              <path
                d={edge.pathD}
                fill="none"
                stroke={stroke}
                strokeWidth={2.4}
                markerEnd={edge.isIncoming ? 'url(#crArrowCyan)' : 'url(#crArrowAmber)'}
              />
              <circle cx={edge.sx} cy={edge.sy} r={3.2} fill={stroke} />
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
const HALO_HEX = hexPoints(0, 0, 44);
const PROGRESS_RADIUS = 44;
const PROGRESS_CIRCUMFERENCE = 2 * Math.PI * PROGRESS_RADIUS;

const TacticalHexNode = memo<TacticalHexNodeProps>(
  ({ sec, isSelected, isHovered, isUnbriefed, trackDimmed, onHoverChange, onNodeClick }) => {
    const isLocked = sec.status === 'locked';
    const isConquered = sec.status === 'conquered';
    const isSkipped = sec.status === 'skipped';

    const ratio =
      sec.playableMainTotal > 0
        ? Math.min(1, sec.playableMainSolved / sec.playableMainTotal)
        : isConquered || isSkipped
        ? 1
        : 0;
    const dashOffset = PROGRESS_CIRCUMFERENCE * (1 - ratio);

    const [line1, line2] = useMemo(() => splitAgentLabel(sec.agentName), [sec.agentName]);
    const strokeTone = isConquered
      ? '#22c55e'
      : isSkipped
      ? '#38bdf8'
      : isLocked
      ? '#475569'
      : sec.themeColor;

    return (
      <g
        className="cr-hex-node"
        transform={`translate(${sec.mapX}, ${sec.mapY})`}
        opacity={trackDimmed ? 0.28 : isLocked && !isSelected && !isHovered ? 0.72 : 1}
        onMouseEnter={() => onHoverChange(sec.id)}
        onMouseLeave={() => onHoverChange(null)}
        onClick={(e) => {
          e.stopPropagation();
          onNodeClick(sec.id);
        }}
      >
        {/* Fast Pure-Vector Outer Halo (replaces heavy SVG GaussianBlur filter) */}
        {(isSelected || isHovered) && (
          <polygon
            points={HALO_HEX}
            fill="none"
            stroke={strokeTone}
            strokeOpacity={isSelected ? 0.34 : 0.24}
            strokeWidth={isSelected ? 6 : 4}
            pointerEvents="none"
          />
        )}

        {/* Static Corner Lock-On Reticle for Selected Node */}
        {isSelected && (
          <circle
            cx={0}
            cy={0}
            r={53}
            fill="none"
            stroke={sec.themeColor}
            strokeWidth={1.5}
            strokeDasharray="8 6"
            pointerEvents="none"
          />
        )}

        {/* Concentric Completion Progress Ring */}
        <circle
          cx={0}
          cy={0}
          r={PROGRESS_RADIUS}
          fill="none"
          stroke="rgba(148, 163, 184, 0.16)"
          strokeWidth={2.4}
        />
        {ratio > 0 && (
          <circle
            cx={0}
            cy={0}
            r={PROGRESS_RADIUS}
            fill="none"
            stroke={strokeTone}
            strokeWidth={2.7}
            strokeLinecap="round"
            strokeDasharray={PROGRESS_CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
            transform="rotate(-90)"
          />
        )}

        {/* Outer Armor Hex Shell */}
        <polygon
          points={OUTER_HEX}
          fill={isSelected ? '#0f172a' : isHovered ? '#0d1424' : '#090e1a'}
          stroke={strokeTone}
          strokeWidth={isSelected ? 2.6 : isHovered ? 2.2 : 1.7}
        />

        {/* Inner Recessed Armor Plate */}
        <polygon
          points={INNER_HEX}
          fill={isConquered ? 'rgba(34, 197, 94, 0.14)' : `${strokeTone}18`}
          stroke={strokeTone}
          strokeOpacity={0.42}
          strokeWidth={1}
        />

        {/* Bespoke Tactical Role Emblem */}
        <TacticalNodeEmblem sectorId={sec.id} color={strokeTone} isLocked={isLocked} />

        {/* Code Callsign Chip */}
        <g transform="translate(0, -52)" pointerEvents="none">
          <rect
            x={-22}
            y={-9}
            width={44}
            height={17}
            rx={5}
            fill="#0f172a"
            stroke={strokeTone}
            strokeWidth={1.1}
          />
          <text
            x={0}
            y={3.2}
            textAnchor="middle"
            fill={isLocked ? '#94a3b8' : '#f8fafc'}
            fontSize={10}
            fontWeight={900}
            fontFamily="monospace"
          >
            {sec.code}
          </text>
        </g>

        {/* Status Corner Badge */}
        {isConquered ? (
          <g transform="translate(27, -26)" pointerEvents="none">
            <circle cx={0} cy={0} r={9} fill="#16a34a" stroke="#090e1a" strokeWidth={2} />
            <path
              d="M-3.5 0 L-1 2.8 L4 -2.8"
              fill="none"
              stroke="#fff"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        ) : isLocked ? (
          <g transform="translate(27, -26)" pointerEvents="none">
            <circle cx={0} cy={0} r={8.5} fill="#334155" stroke="#090e1a" strokeWidth={2} />
            <rect x={-3} y={-0.5} width={6} height={4.5} rx={1} fill="#cbd5e1" />
            <path
              d="M-2 -0.5 V-2.2 A2 2 0 0 1 2 -2.2 V-0.5"
              fill="none"
              stroke="#cbd5e1"
              strokeWidth={1.3}
            />
          </g>
        ) : isUnbriefed ? (
          <circle cx={27} cy={-26} r={6} fill="#f59e0b" stroke="#090e1a" strokeWidth={2} />
        ) : null}

        {/* Arsenal Checkpoint Pill */}
        {sec.arsenalRequiredCount > 0 && (
          <g transform="translate(0, 39)" pointerEvents="none">
            <rect
              x={-25}
              y={-7}
              width={50}
              height={14}
              rx={4}
              fill={sec.arsenalLocked ? '#78350f' : '#064e3b'}
              stroke={sec.arsenalLocked ? '#f59e0b' : '#34d399'}
              strokeWidth={1}
            />
            <text
              x={0}
              y={3}
              textAnchor="middle"
              fill="#fef3c7"
              fontSize={8.5}
              fontWeight={900}
              fontFamily="monospace"
            >
              ARS {Math.min(sec.userArsenalSolved, sec.arsenalRequiredCount)}/{sec.arsenalRequiredCount}
            </text>
          </g>
        )}

        {/* Clear 2-Line Title */}
        <g transform={`translate(0, ${sec.arsenalRequiredCount > 0 ? 59 : 54})`} pointerEvents="none">
          <text
            x={0}
            y={0}
            textAnchor="middle"
            fill={isSelected ? '#ffffff' : isLocked ? '#94a3b8' : '#e2e8f0'}
            fontSize={11.5}
            fontWeight={800}
          >
            {line1}
          </text>
          {line2 && (
            <text
              x={0}
              y={13}
              textAnchor="middle"
              fill={isSelected ? '#cbd5e1' : '#94a3b8'}
              fontSize={10.5}
              fontWeight={600}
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
    activeTrack,
    briefedSectors,
    onSelectSector,
  }) => {
    const [hoveredSectorId, setHoveredSectorId] = useState<string | null>(null);
    const [isPanning, setIsPanning] = useState(false);

    const dragStateRef = useRef({
      active: false,
      startX: 0,
      startY: 0,
      scrollLeft: 0,
      scrollTop: 0,
      moved: false,
    });
    const suppressNodeClickRef = useRef(false);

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

    const handlePointerDown = (e: React.MouseEvent<HTMLDivElement>) => {
      if (e.button !== 0 || !viewportRef.current) return;
      dragStateRef.current = {
        active: true,
        startX: e.clientX,
        startY: e.clientY,
        scrollLeft: viewportRef.current.scrollLeft,
        scrollTop: viewportRef.current.scrollTop,
        moved: false,
      };
      setIsPanning(true);
    };

    const handlePointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
      const d = dragStateRef.current;
      if (!d.active || !viewportRef.current) return;
      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) d.moved = true;
      if (d.moved) {
        viewportRef.current.scrollLeft = d.scrollLeft - dx;
        viewportRef.current.scrollTop = d.scrollTop - dy;
      }
    };

    const handlePointerUp = () => {
      const d = dragStateRef.current;
      if (!d.active) return;
      if (d.moved) {
        suppressNodeClickRef.current = true;
        window.setTimeout(() => {
          suppressNodeClickRef.current = false;
        }, 60);
      }
      d.active = false;
      setIsPanning(false);
    };

    const hoveredSector = hoveredSectorId ? sectorMap.get(hoveredSectorId) || null : null;
    const focusSectorId = hoveredSectorId || selectedSectorId;
    const scaledWidth = Math.round((mapWidth * mapZoomPct) / 100);
    const scaledHeight = Math.round((mapHeight * mapZoomPct) / 100);

    return (
      <div style={{ position: 'relative' }}>
        {/* Isolated 76x76px Corner Radar HUD Badge (zero SVG raster invalidation) */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: '14px',
            right: '14px',
            width: '74px',
            height: '74px',
            borderRadius: '50%',
            background: 'rgba(7, 11, 20, 0.94)',
            border: '1px solid rgba(56, 189, 248, 0.35)',
            boxShadow: '0 8px 20px rgba(0,0,0,0.45)',
            pointerEvents: 'none',
            zIndex: 19,
            overflow: 'hidden',
            contain: 'strict',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: '10px',
              borderRadius: '50%',
              border: '1px dashed rgba(56, 189, 248, 0.25)',
            }}
          />
          <div
            className="cr-mini-radar-sweep"
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '50%',
              background:
                'conic-gradient(from 0deg, rgba(56, 189, 248, 0.38) 0deg, rgba(56, 189, 248, 0) 68deg, transparent 360deg)',
            }}
          />
          <span
            style={{
              position: 'relative',
              fontSize: '8.5px',
              fontWeight: 900,
              letterSpacing: '0.08em',
              color: '#38bdf8',
              fontFamily: 'monospace',
            }}
          >
            SAT-60
          </span>
        </div>

        {/* Fast Opaque Hover Intel HUD */}
        {hoveredSector && (
          <div
            style={{
              position: 'absolute',
              top: '14px',
              left: '14px',
              zIndex: 20,
              pointerEvents: 'none',
              width: '286px',
              padding: '11px 13px',
              borderRadius: '11px',
              background: 'rgba(7, 11, 20, 0.96)',
              border: `1px solid ${hoveredSector.themeColor}66`,
              boxShadow: '0 10px 24px rgba(0, 0, 0, 0.5)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '3px' }}>
              <span className="cr-tabular" style={{ fontSize: '11px', fontWeight: 900, color: hoveredSector.themeColor }}>
                [{hoveredSector.code}] {hoveredSector.agentRank.toUpperCase()}
              </span>
              <span style={{ fontSize: '10px', fontWeight: 800, color: sectorStatusShort(hoveredSector).color }}>
                {sectorStatusShort(hoveredSector).label}
              </span>
            </div>
            <div style={{ fontSize: '14px', fontWeight: 800, color: '#f8fafc', marginBottom: '2px' }}>
              {hoveredSector.agentName}
            </div>
            <div style={{ fontSize: '11.5px', color: '#94a3b8', marginBottom: '6px' }}>
              {hoveredSector.subtitle}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px', color: '#cbd5e1' }}>
              <span className="cr-tabular">
                Core Ops:{' '}
                <strong>
                  {hoveredSector.playableMainSolved}/{hoveredSector.playableMainTotal}
                </strong>
              </span>
              {hoveredSector.prerequisites.length > 0 && (
                <span>Prereqs: {hoveredSector.prerequisites.join(', ')}</span>
              )}
            </div>
          </div>
        )}

        <div
          ref={viewportRef}
          className="cr-holo-canvas"
          onMouseDown={handlePointerDown}
          onMouseMove={handlePointerMove}
          onMouseUp={handlePointerUp}
          onMouseLeave={handlePointerUp}
          style={{
            overflowX: 'auto',
            overflowY: 'auto',
            maxHeight: '590px',
            cursor: isPanning ? 'grabbing' : 'grab',
            userSelect: 'none',
          }}
        >
          <svg
            width={scaledWidth}
            height={scaledHeight}
            viewBox={`0 0 ${mapWidth} ${mapHeight}`}
            style={{ display: 'block' }}
          >
            <defs>
              <marker id="crArrowSlate" viewBox="0 0 12 12" markerWidth="9" markerHeight="9" refX="10.2" refY="6" orient="auto">
                <path d="M 1,1.5 L 10.5,6 L 1,10.5 L 3.4,6 Z" fill="#64748b" />
              </marker>
              <marker id="crArrowEmerald" viewBox="0 0 12 12" markerWidth="9" markerHeight="9" refX="10.2" refY="6" orient="auto">
                <path d="M 1,1.5 L 10.5,6 L 1,10.5 L 3.4,6 Z" fill="#10b981" />
              </marker>
              <marker id="crArrowCyan" viewBox="0 0 12 12" markerWidth="9" markerHeight="9" refX="10.2" refY="6" orient="auto">
                <path d="M 1,1.5 L 10.5,6 L 1,10.5 L 3.4,6 Z" fill="#38bdf8" />
              </marker>
              <marker id="crArrowAmber" viewBox="0 0 12 12" markerWidth="9" markerHeight="9" refX="10.2" refY="6" orient="auto">
                <path d="M 1,1.5 L 10.5,6 L 1,10.5 L 3.4,6 Z" fill="#f59e0b" />
              </marker>
            </defs>

            {/* Coordinate Grid Axis Lines */}
            <g pointerEvents="none">
              {Array.from({ length: includeVaultOnMap ? 15 : 13 }).map((_, idx) => {
                const xPos = 140 + idx * 210;
                return (
                  <g key={`coord-${xPos}`}>
                    <line
                      x1={xPos}
                      y1={18}
                      x2={xPos}
                      y2={mapHeight - 18}
                      stroke="rgba(148,163,184,0.05)"
                      strokeDasharray="3 6"
                    />
                    <text
                      x={xPos}
                      y={28}
                      textAnchor="middle"
                      fill="rgba(148,163,184,0.38)"
                      fontSize={9.5}
                      fontWeight={800}
                      fontFamily="monospace"
                    >
                      GRID-{String(idx).padStart(2, '0')}
                    </text>
                  </g>
                );
              })}
            </g>

            {/* Static Act Zone Glass Backdrop Panels */}
            <g pointerEvents="none">
              <rect x={35} y={50} width={215} height={875} rx={16} fill="rgba(56, 189, 248, 0.03)" stroke="rgba(56, 189, 248, 0.14)" />
              <text x={142} y={76} textAnchor="middle" fill="#38bdf8" fontSize={11} fontWeight={900} letterSpacing="0.12em">
                PROLOGUE & RANGE
              </text>

              <rect x={265} y={50} width={1015} height={875} rx={18} fill="rgba(96, 165, 250, 0.035)" stroke="rgba(96, 165, 250, 0.16)" />
              <text x={292} y={78} fill="#60a5fa" fontSize={11.5} fontWeight={900} letterSpacing="0.12em">
                ACT I // THE BORDER BREACH (FOUNDATIONS N01–N09)
              </text>

              <rect x={1295} y={50} width={1035} height={875} rx={18} fill="rgba(52, 211, 153, 0.035)" stroke="rgba(52, 211, 153, 0.16)" />
              <text x={1322} y={78} fill="#34d399" fontSize={11.5} fontWeight={900} letterSpacing="0.12em">
                ACT II // IRONCORE ASSAULT (INTERVIEW CORE N10–N22)
              </text>

              <rect x={2345} y={50} width={605} height={875} rx={18} fill="rgba(244, 63, 94, 0.04)" stroke="rgba(244, 63, 94, 0.2)" />
              <text x={2372} y={78} fill="#fb7185" fontSize={11.5} fontWeight={900} letterSpacing="0.12em">
                ACT III // ECLIPSE ENDGAME (N23–N29)
              </text>

              {includeVaultOnMap && (
                <>
                  <rect x={2970} y={50} width={255} height={875} rx={18} fill="rgba(148, 163, 184, 0.04)" stroke="rgba(148, 163, 184, 0.22)" strokeDasharray="6 4" />
                  <text x={3097} y={78} textAnchor="middle" fill="#94a3b8" fontSize={11} fontWeight={900} letterSpacing="0.1em">
                    BLACK-VAULT (OPT)
                  </text>
                </>
              )}

              {/* Subtle static concentric range rings in theater center */}
              <circle cx={1490} cy={490} r={340} fill="none" stroke="rgba(56, 189, 248, 0.06)" />
              <circle cx={1490} cy={490} r={190} fill="none" stroke="rgba(56, 189, 248, 0.05)" strokeDasharray="4 8" />
            </g>

            {/* Prerequisite Supply Lines */}
            <SupplyEdgesLayer
              mapSectors={mapSectors}
              sectorMap={sectorMap}
              includeVaultOnMap={includeVaultOnMap}
              focusSectorId={focusSectorId}
              activeTrack={activeTrack}
            />

            {/* Armored Hexagonal Nodes */}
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
      </div>
    );
  }
);
TacticalMapCanvas.displayName = 'TacticalMapCanvas';
