import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  GEOGRAPHIC_FEATURE_LABELS,
  THEATER_MAIN_WIDTH,
  THEATER_NODE_LIST,
  THEATER_WORLD_HEIGHT,
  THEATER_WORLD_WIDTH,
  buildPrerequisiteRoutes,
  type Point2D,
} from './theaterLayout';
import {
  THEATER_INK_PALETTE,
  THEATER_TERRAIN_PALETTE,
  type InstallationArchetype,
} from './theaterPalette';
import {
  MAX_ZOOM,
  TheaterCameraController,
  clampDpr,
  computeCanvasBackingSize,
  formatCssMatrix,
  getCanvasTransformMatrix,
  getSvgTransformMatrix,
  getVisibleWorldBounds,
  resolveLodBand,
  type CameraState,
  type TheaterLodBand,
} from './theaterCamera';
import {
  PREVIEW_FOCUS_TARGETS,
  PREVIEW_WARFARE_SECTORS,
  type PreviewFocusKey,
} from './terrainPreviewData';

type PrototypeId = 'poc-a' | 'poc-b';
type CompareMode = 'split' | 'poc-a' | 'poc-b';
type SplitLayout = 'side' | 'stack';
type ZoomPreset = 'fit' | 'operational' | 'closeup';

interface TileCoord {
  col: number;
  row: number;
  key: string;
}

const TILE_COLS = 4;
const TILE_ROWS = 2;
const TILE_WORLD_W = THEATER_WORLD_WIDTH / TILE_COLS; // 900
const TILE_WORLD_H = THEATER_WORLD_HEIGHT / TILE_ROWS; // 780

const ZOOM_PRESET_VALUES: Record<Exclude<ZoomPreset, 'fit'>, number> = {
  operational: 0.72,
  closeup: 1.25,
};

const SECTOR_BY_ID = new Map(PREVIEW_WARFARE_SECTORS.map((s) => [s.id, s]));
const STATIC_ROUTES = buildPrerequisiteRoutes(PREVIEW_WARFARE_SECTORS);

function parseSearchParams(): {
  mode: CompareMode;
  layout: SplitLayout;
  zoomPreset: ZoomPreset;
  focusKey: PreviewFocusKey;
  includeVault: boolean;
  showRoutes: boolean;
  showLabels: boolean;
} {
  if (typeof window === 'undefined') {
    return {
      mode: 'split',
      layout: 'stack',
      zoomPreset: 'fit',
      focusKey: 'ridge',
      includeVault: true,
      showRoutes: false,
      showLabels: true,
    };
  }
  const sp = new URLSearchParams(window.location.search);
  const rawMode = sp.get('mode');
  const mode: CompareMode =
    rawMode === 'poc-a' || rawMode === 'poc-b' || rawMode === 'split' ? rawMode : 'split';

  const rawZoom = sp.get('zoom');
  const zoomPreset: ZoomPreset =
    rawZoom === 'operational' || rawZoom === 'closeup' || rawZoom === 'fit' ? rawZoom : 'fit';

  const rawLayout = sp.get('layout');
  const layout: SplitLayout =
    rawLayout === 'side' || rawLayout === 'stack'
      ? rawLayout
      : zoomPreset === 'fit'
        ? 'stack'
        : 'side';

  const rawFocus = sp.get('focus');
  const focusKey: PreviewFocusKey =
    rawFocus && rawFocus in PREVIEW_FOCUS_TARGETS ? (rawFocus as PreviewFocusKey) : 'ridge';

  const includeVault = sp.get('vault') !== '0';
  const showRoutes = sp.get('routes') === '1';
  const showLabels = sp.get('labels') !== '0';

  return { mode, layout, zoomPreset, focusKey, includeVault, showRoutes, showLabels };
}

function getVisibleTiles(cam: CameraState): TileCoord[] {
  const b = getVisibleWorldBounds(cam);
  const minCol = Math.max(0, Math.floor(b.x0 / TILE_WORLD_W));
  const maxCol = Math.min(TILE_COLS - 1, Math.floor(Math.max(0, b.x1 - 0.01) / TILE_WORLD_W));
  const minRow = Math.max(0, Math.floor(b.y0 / TILE_WORLD_H));
  const maxRow = Math.min(TILE_ROWS - 1, Math.floor(Math.max(0, b.y1 - 0.01) / TILE_WORLD_H));

  const out: TileCoord[] = [];
  for (let row = minRow; row <= maxRow; row++) {
    for (let col = minCol; col <= maxCol; col++) {
      out.push({ col, row, key: `tile-${col}-${row}` });
    }
  }
  return out;
}

function loadDecodedImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = async () => {
      try {
        if (typeof img.decode === 'function') {
          await img.decode();
        }
      } catch {
        // Image is already loaded; proceed.
      }
      resolve(img);
    };
    img.onerror = () => reject(new Error(`Failed to load terrain asset: ${src}`));
    img.src = src;
  });
}

function getArchetypeShapePath(archetype: InstallationArchetype, r: number): string {
  switch (archetype) {
    case 'finale_citadel':
    case 'fortified_emplacement': {
      const pts: string[] = [];
      for (let i = 0; i < 8; i++) {
        const a = Math.PI / 8 + (i * Math.PI) / 4;
        pts.push(`${(Math.cos(a) * r).toFixed(2)},${(Math.sin(a) * r).toFixed(2)}`);
      }
      return `M ${pts.join(' L ')} Z`;
    }
    case 'proving_range':
    case 'intel_array':
      return `M 0 ${-r} L ${r * 1.12} 0 L 0 ${r} L ${-r * 1.12} 0 Z`;
    case 'vault_seal':
      return `M ${-r * 0.6} ${-r * 0.85} L ${r * 0.6} ${-r * 0.85} L ${r} 0 L ${r * 0.6} ${r * 0.85} L ${-r * 0.6} ${r * 0.85} L ${-r} 0 Z`;
    default:
      return `M ${-r} 0 A ${r} ${r} 0 1 0 ${r} 0 A ${r} ${r} 0 1 0 ${-r} 0 Z`;
  }
}

interface TerrainPaneHandle {
  syncFrame: (cam: CameraState) => void;
  setContainerSizeHandler: (fn: (w: number, h: number) => void) => void;
}

interface TerrainPaneProps {
  prototype: PrototypeId;
  badgeLabel: string;
  cameraRef: React.MutableRefObject<TheaterCameraController | null>;
  lodBand: TheaterLodBand;
  zoom: number;
  showRoutes: boolean;
  showLabels: boolean;
  includeVault: boolean;
  registerPane: (id: PrototypeId, handle: TerrainPaneHandle | null) => void;
  onCameraUserInput: () => void;
  onReadyChange: (id: PrototypeId, ready: boolean, paintedTiles: number, neededTiles: number) => void;
}

const TerrainPane: React.FC<TerrainPaneProps> = ({
  prototype,
  badgeLabel,
  cameraRef,
  lodBand,
  zoom,
  showRoutes,
  showLabels,
  includeVault,
  registerPane,
  onCameraUserInput,
  onReadyChange,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const svgWrapperRef = useRef<HTMLDivElement | null>(null);
  const imageCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const loadingSetRef = useRef<Set<string>>(new Set());
  const failedSetRef = useRef<Set<string>>(new Set());
  const latestCamRef = useRef<CameraState | null>(null);
  const drawFrameRef = useRef<(cam: CameraState) => void>(() => {});
  const pointersRef = useRef<Map<number, Point2D>>(new Map());
  const lastPinchDistRef = useRef<number | null>(null);
  const lastReadySignatureRef = useRef<string>('');
  const sizeCallbackRef = useRef<((w: number, h: number) => void) | null>(null);

  const drawFrame = useCallback(
    (cam: CameraState) => {
      latestCamRef.current = cam;
      const canvas = canvasRef.current;
      const svgWrapper = svgWrapperRef.current;
      if (!canvas) return;

      const backing = computeCanvasBackingSize(cam.viewportW, cam.viewportH, cam.dpr);
      if (canvas.width !== backing.width || canvas.height !== backing.height) {
        canvas.width = backing.width;
        canvas.height = backing.height;
      }

      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = THEATER_TERRAIN_PALETTE.wellBg;
      ctx.fillRect(0, 0, backing.width, backing.height);

      const cm = getCanvasTransformMatrix(cam);
      ctx.setTransform(cm.a, cm.b, cm.c, cm.d, cm.e, cm.f);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      const cache = imageCacheRef.current;
      const loading = loadingSetRef.current;
      const failed = failedSetRef.current;

      const ensureLoaded = (key: string, url: string) => {
        if (cache.has(key) || loading.has(key) || failed.has(key)) return;
        loading.add(key);
        loadDecodedImage(url)
          .then((img) => {
            loading.delete(key);
            cache.set(key, img);
            if (latestCamRef.current) {
              drawFrameRef.current(latestCamRef.current);
            }
          })
          .catch(() => {
            loading.delete(key);
            failed.add(key);
            if (latestCamRef.current) {
              drawFrameRef.current(latestCamRef.current);
            }
          });
      };

      const overviewKey = 'overview';
      ensureLoaded(overviewKey, `/assets/warfare/${prototype}/overview.webp`);

      const visibleTiles = getVisibleTiles(cam);
      for (const tile of visibleTiles) {
        ensureLoaded(tile.key, `/assets/warfare/${prototype}/tiles/${tile.key}.webp`);
      }

      const overviewImg = cache.get(overviewKey);
      if (overviewImg) {
        ctx.drawImage(overviewImg, 0, 0, THEATER_WORLD_WIDTH, THEATER_WORLD_HEIGHT);
      }

      let paintedTileCount = 0;
      for (const tile of visibleTiles) {
        const tileImg = cache.get(tile.key);
        if (tileImg) {
          ctx.drawImage(
            tileImg,
            tile.col * TILE_WORLD_W,
            tile.row * TILE_WORLD_H,
            TILE_WORLD_W,
            TILE_WORLD_H
          );
          paintedTileCount++;
        }
      }

      if (!includeVault) {
        ctx.fillStyle = 'rgba(13, 16, 20, 0.72)';
        ctx.fillRect(
          THEATER_MAIN_WIDTH,
          0,
          THEATER_WORLD_WIDTH - THEATER_MAIN_WIDTH,
          THEATER_WORLD_HEIGHT
        );
      }

      if (svgWrapper) {
        svgWrapper.style.transform = formatCssMatrix(getSvgTransformMatrix(cam));
      }

      const isReady =
        Boolean(overviewImg) && paintedTileCount === visibleTiles.length && visibleTiles.length > 0;
      const sig = `${isReady ? 1 : 0}:${paintedTileCount}/${visibleTiles.length}`;
      if (sig !== lastReadySignatureRef.current) {
        lastReadySignatureRef.current = sig;
        onReadyChange(prototype, isReady, paintedTileCount, visibleTiles.length);
      }
    },
    [includeVault, onReadyChange, prototype]
  );

  useEffect(() => {
    drawFrameRef.current = drawFrame;
  }, [drawFrame]);

  useEffect(() => {
    registerPane(prototype, {
      syncFrame: drawFrame,
      setContainerSizeHandler: (fn) => {
        sizeCallbackRef.current = fn;
      },
    });
    return () => registerPane(prototype, null);
  }, [drawFrame, prototype, registerPane]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const notifySize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 16 && rect.height > 16 && sizeCallbackRef.current) {
        sizeCallbackRef.current(Math.round(rect.width), Math.round(rect.height));
      }
    };

    notifySize();
    const ro = new ResizeObserver(notifySize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const camCtrl = cameraRef.current;
      if (!camCtrl) return;
      const rect = el.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const curZoom = camCtrl.getState().zoom;
      const factor = Math.exp(-e.deltaY * 0.0014);
      const nextZoom = Math.min(MAX_ZOOM, Math.max(0.15, curZoom * factor));
      camCtrl.zoomAtPoint(nextZoom, sx, sy, false);
      onCameraUserInput();
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [cameraRef, onCameraUserInput]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    lastPinchDistRef.current = null;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const camCtrl = cameraRef.current;
    const el = containerRef.current;
    if (!camCtrl || !el || !pointersRef.current.has(e.pointerId)) return;

    const prev = pointersRef.current.get(e.pointerId)!;
    const next = { x: e.clientX, y: e.clientY };
    pointersRef.current.set(e.pointerId, next);

    if (pointersRef.current.size === 1) {
      const dx = next.x - prev.x;
      const dy = next.y - prev.y;
      if (Math.abs(dx) > 0 || Math.abs(dy) > 0) {
        camCtrl.panByScreenDelta(dx, dy);
        onCameraUserInput();
      }
      return;
    }

    if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midX = (pts[0].x + pts[1].x) * 0.5;
      const midY = (pts[0].y + pts[1].y) * 0.5;
      const rect = el.getBoundingClientRect();
      if (lastPinchDistRef.current && dist > 10) {
        const ratio = dist / lastPinchDistRef.current;
        const curZoom = camCtrl.getState().zoom;
        camCtrl.zoomAtPoint(curZoom * ratio, midX - rect.left, midY - rect.top, false);
        onCameraUserInput();
      }
      lastPinchDistRef.current = dist;
    }
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      lastPinchDistRef.current = null;
    }
  };

  const safeZoom = Math.max(0.24, zoom);
  const uiScale = Math.min(2.85, Math.max(0.68, 0.76 / safeZoom));
  const labelScale = Math.min(2.6, Math.max(0.75, 0.72 / safeZoom));

  return (
    <div
      ref={containerRef}
      data-poc-pane={prototype}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUpOrCancel}
      onPointerCancel={handlePointerUpOrCancel}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minWidth: 0,
        minHeight: 0,
        overflow: 'clip',
        backgroundColor: THEATER_TERRAIN_PALETTE.wellBg,
        cursor: 'grab',
        touchAction: 'none',
        userSelect: 'none',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          display: 'block',
        }}
      />

      <div
        ref={svgWrapperRef}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: THEATER_WORLD_WIDTH,
          height: THEATER_WORLD_HEIGHT,
          transformOrigin: '0 0',
          pointerEvents: 'none',
          willChange: 'transform',
        }}
      >
        <svg
          width={THEATER_WORLD_WIDTH}
          height={THEATER_WORLD_HEIGHT}
          viewBox={`0 0 ${THEATER_WORLD_WIDTH} ${THEATER_WORLD_HEIGHT}`}
          style={{ display: 'block', overflow: 'visible' }}
        >
          {showRoutes && (
            <g fill="none" strokeLinecap="round">
              {STATIC_ROUTES.map((route) => {
                const isVaultRoute =
                  route.fromId.startsWith('V') || route.toId.startsWith('V');
                if (!includeVault && (isVaultRoute || route.tier === 'strategic')) return null;
                const isStrategic = route.tier === 'strategic';
                return (
                  <path
                    key={route.key}
                    d={route.pathD}
                    stroke={isStrategic ? 'rgba(130, 149, 168, 0.34)' : 'rgba(201, 146, 58, 0.56)'}
                    strokeWidth={isStrategic ? 1.3 * uiScale : 1.75 * uiScale}
                    strokeDasharray={isStrategic ? `${5 * uiScale} ${5 * uiScale}` : undefined}
                  />
                );
              })}
            </g>
          )}

          {showLabels && (
            <g pointerEvents="none">
              {GEOGRAPHIC_FEATURE_LABELS.map((lbl) => {
                if (lbl.isVault && !includeVault) return null;
                return (
                  <text
                    key={lbl.id}
                    x={lbl.x}
                    y={lbl.y}
                    textAnchor="middle"
                    fill="rgba(202, 214, 222, 0.64)"
                    stroke={THEATER_INK_PALETTE.labelHalo}
                    strokeWidth={3.2 * labelScale}
                    paintOrder="stroke"
                    fontFamily="'IBM Plex Sans', 'Inter', system-ui, sans-serif"
                    fontSize={10.5 * labelScale}
                    fontWeight={600}
                    letterSpacing={1.3 * labelScale}
                    fontStyle="italic"
                    transform={
                      lbl.rotationDeg ? `rotate(${lbl.rotationDeg} ${lbl.x} ${lbl.y})` : undefined
                    }
                  >
                    {lbl.text.toUpperCase()}
                  </text>
                );
              })}
            </g>
          )}

          <g>
            {THEATER_NODE_LIST.map((node) => {
              if (node.isVault && !includeVault) return null;
              const sector = SECTOR_BY_ID.get(node.id);
              const isLandmarkMajor =
                node.landmarkTier === 'citadel' || node.landmarkTier === 'vault_apex';
              const r = (isLandmarkMajor ? 13 : 10) * uiScale;
              const cross = 4.6 * uiScale;
              const isHighPriority =
                node.id === 'N04' ||
                node.id === 'N08' ||
                node.id === 'N19' ||
                node.id === 'N29' ||
                node.id === 'V04' ||
                node.id === 'ARSENAL';
              const strokeAccent =
                node.archetype === 'vault_seal'
                  ? THEATER_INK_PALETTE.steel
                  : isHighPriority
                    ? THEATER_INK_PALETTE.amber
                    : THEATER_INK_PALETTE.labelSecondary;

              return (
                <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                  {lodBand === 'tactical' && (
                    <circle
                      r={node.padRadius}
                      fill="none"
                      stroke="rgba(224, 180, 102, 0.36)"
                      strokeWidth={1.1}
                      strokeDasharray="4 3"
                    />
                  )}

                  <path
                    d={getArchetypeShapePath(node.archetype, r)}
                    fill="rgba(17, 22, 26, 0.74)"
                    stroke={strokeAccent}
                    strokeWidth={1.35 * uiScale}
                  />

                  <line
                    x1={-cross}
                    y1={0}
                    x2={cross}
                    y2={0}
                    stroke={THEATER_INK_PALETTE.amberMuted}
                    strokeWidth={1.1 * uiScale}
                  />
                  <line
                    x1={0}
                    y1={-cross}
                    x2={0}
                    y2={cross}
                    stroke={THEATER_INK_PALETTE.amberMuted}
                    strokeWidth={1.1 * uiScale}
                  />

                  <circle r={1.8 * uiScale} fill={THEATER_INK_PALETTE.labelPrimary} />

                  <text
                    x={0}
                    y={r + 12 * uiScale}
                    textAnchor="middle"
                    fill={THEATER_INK_PALETTE.labelPrimary}
                    stroke={THEATER_INK_PALETTE.labelHalo}
                    strokeWidth={3.4 * uiScale}
                    paintOrder="stroke"
                    fontFamily="'JetBrains Mono', 'Cascadia Mono', monospace"
                    fontSize={11.5 * uiScale}
                    fontWeight={700}
                    letterSpacing={0.45 * uiScale}
                  >
                    {sector?.code ?? node.id}
                  </text>

                  {lodBand !== 'strategic' && (
                    <text
                      x={0}
                      y={r + 23 * uiScale}
                      textAnchor="middle"
                      fill={THEATER_INK_PALETTE.labelSecondary}
                      stroke={THEATER_INK_PALETTE.labelHalo}
                      strokeWidth={3 * uiScale}
                      paintOrder="stroke"
                      fontFamily="'IBM Plex Sans', system-ui, sans-serif"
                      fontSize={9.8 * uiScale}
                      fontWeight={500}
                    >
                      {lodBand === 'tactical' ? node.canonicalSite : sector?.agentName ?? node.id}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 10,
          left: 12,
          zIndex: 4,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          padding: '4px 10px',
          borderRadius: 4,
          backgroundColor: 'rgba(13, 16, 20, 0.84)',
          border: '1px solid rgba(154, 166, 178, 0.28)',
          color: THEATER_INK_PALETTE.labelPrimary,
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 11,
          fontWeight: 600,
          letterSpacing: '0.06em',
          pointerEvents: 'none',
        }}
      >
        <span
          style={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            backgroundColor:
              prototype === 'poc-a' ? THEATER_INK_PALETTE.steel : THEATER_INK_PALETTE.amber,
          }}
        />
        <span>{badgeLabel}</span>
      </div>
    </div>
  );
};

const TerrainPrototypeCompare: React.FC = () => {
  const initialParams = useMemo(() => parseSearchParams(), []);

  const [mode, setMode] = useState<CompareMode>(initialParams.mode);
  const [layout, setLayout] = useState<SplitLayout>(initialParams.layout);
  const [zoomPreset, setZoomPreset] = useState<ZoomPreset>(initialParams.zoomPreset);
  const [focusKey, setFocusKey] = useState<PreviewFocusKey>(initialParams.focusKey);
  const [includeVault, setIncludeVault] = useState<boolean>(initialParams.includeVault);
  const [showRoutes, setShowRoutes] = useState<boolean>(initialParams.showRoutes);
  const [showLabels, setShowLabels] = useState<boolean>(initialParams.showLabels);

  const cameraRef = useRef<TheaterCameraController | null>(null);
  const paneHandlesRef = useRef<Partial<Record<PrototypeId, TerrainPaneHandle | null>>>({});
  const paneSizesRef = useRef<Partial<Record<PrototypeId, { w: number; h: number }>>>({});
  const initialViewAppliedRef = useRef<boolean>(false);
  const hudSyncTimerRef = useRef<number | null>(null);

  const [hudState, setHudState] = useState<{
    zoom: number;
    lod: TheaterLodBand;
    panX: number;
    panY: number;
  }>({
    zoom: 0.45,
    lod: resolveLodBand(0.45),
    panX: 0,
    panY: 0,
  });

  const readyStateRef = useRef<
    Record<PrototypeId, { ready: boolean; painted: number; needed: number }>
  >({
    'poc-a': { ready: false, painted: 0, needed: 0 },
    'poc-b': { ready: false, painted: 0, needed: 0 },
  });
  const [readySnapshot, setReadySnapshot] = useState<{
    allReady: boolean;
    pocA: string;
    pocB: string;
  }>({
    allReady: false,
    pocA: '0/0',
    pocB: '0/0',
  });

  const syncAllPanes = useCallback(() => {
    const camCtrl = cameraRef.current;
    if (!camCtrl) return;
    const cam = camCtrl.getState();
    paneHandlesRef.current['poc-a']?.syncFrame(cam);
    paneHandlesRef.current['poc-b']?.syncFrame(cam);
  }, []);

  const syncHudFromCamera = useCallback(() => {
    const camCtrl = cameraRef.current;
    if (!camCtrl) return;
    const s = camCtrl.getState();
    const nextLod = resolveLodBand(s.zoom);
    setHudState((prev) => {
      if (
        Math.abs(prev.zoom - s.zoom) < 0.004 &&
        Math.abs(prev.panX - s.panX) < 1 &&
        Math.abs(prev.panY - s.panY) < 1 &&
        prev.lod === nextLod
      ) {
        return prev;
      }
      return {
        zoom: s.zoom,
        lod: nextLod,
        panX: s.panX,
        panY: s.panY,
      };
    });
  }, []);

  const applyPresetToCamera = useCallback(
    (preset: ZoomPreset, targetKey: PreviewFocusKey, vaultOn: boolean, immediate = false) => {
      const camCtrl = cameraRef.current;
      if (!camCtrl) return;
      camCtrl.setIncludeVault(vaultOn, { immediate: true });
      if (preset === 'fit') {
        camCtrl.fitTheater({ paddingPx: 14, immediate });
      } else {
        const pt = PREVIEW_FOCUS_TARGETS[targetKey];
        camCtrl.focusWorldPoint(pt.x, pt.y, {
          zoom: ZOOM_PRESET_VALUES[preset],
          immediate,
        });
      }
      syncAllPanes();
      syncHudFromCamera();
    },
    [syncAllPanes, syncHudFromCamera]
  );

  // Initialize shared authoritative camera controller outside render
  useEffect(() => {
    if (!cameraRef.current) {
      cameraRef.current = new TheaterCameraController({
        viewportW: 1280,
        viewportH: 720,
        dpr: clampDpr(typeof window !== 'undefined' ? window.devicePixelRatio : 1),
        includeVault: initialParams.includeVault,
        initialZoom: 0.45,
      });
    }

    const firstSize =
      paneSizesRef.current[mode === 'poc-b' ? 'poc-b' : 'poc-a'] ??
      paneSizesRef.current['poc-a'] ??
      paneSizesRef.current['poc-b'];
    if (firstSize && !initialViewAppliedRef.current) {
      initialViewAppliedRef.current = true;
      cameraRef.current.setViewport(
        firstSize.w,
        firstSize.h,
        clampDpr(window.devicePixelRatio || 1)
      );
      applyPresetToCamera(
        initialParams.zoomPreset,
        initialParams.focusKey,
        initialParams.includeVault,
        true
      );
    }

    let rafId = 0;
    let lastTs = performance.now();
    const loop = (ts: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;
      const camCtrl = cameraRef.current;
      if (camCtrl && camCtrl.step(dt)) {
        syncAllPanes();
        syncHudFromCamera();
      }
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [applyPresetToCamera, initialParams, mode, syncAllPanes, syncHudFromCamera]);

  const handlePaneReadyChange = useCallback(
    (id: PrototypeId, ready: boolean, painted: number, needed: number) => {
      readyStateRef.current[id] = { ready, painted, needed };
      const needA = mode !== 'poc-b';
      const needB = mode !== 'poc-a';
      const okA = !needA || readyStateRef.current['poc-a'].ready;
      const okB = !needB || readyStateRef.current['poc-b'].ready;
      setReadySnapshot({
        allReady: okA && okB,
        pocA: `${readyStateRef.current['poc-a'].painted}/${readyStateRef.current['poc-a'].needed}`,
        pocB: `${readyStateRef.current['poc-b'].painted}/${readyStateRef.current['poc-b'].needed}`,
      });
    },
    [mode]
  );

  const registerPane = useCallback(
    (id: PrototypeId, handle: TerrainPaneHandle | null) => {
      paneHandlesRef.current[id] = handle;
      if (!handle) return;
      handle.setContainerSizeHandler((w, h) => {
        paneSizesRef.current[id] = { w, h };
        const camCtrl = cameraRef.current;
        if (!camCtrl) return;
        const primary =
          mode === 'poc-b' ? paneSizesRef.current['poc-b'] : paneSizesRef.current['poc-a'];
        const activeSize = primary ?? { w, h };
        const dpr = clampDpr(window.devicePixelRatio || 1);
        camCtrl.setViewport(activeSize.w, activeSize.h, dpr);

        if (!initialViewAppliedRef.current && activeSize.w > 40 && activeSize.h > 40) {
          initialViewAppliedRef.current = true;
          applyPresetToCamera(zoomPreset, focusKey, includeVault, true);
        } else {
          if (zoomPreset === 'fit') {
            camCtrl.fitTheater({ paddingPx: 14, immediate: true });
          }
          syncAllPanes();
          syncHudFromCamera();
        }
      });
    },
    [applyPresetToCamera, focusKey, includeVault, mode, syncAllPanes, syncHudFromCamera, zoomPreset]
  );

  const handleCameraUserInput = useCallback(() => {
    syncAllPanes();
    if (hudSyncTimerRef.current !== null) {
      window.clearTimeout(hudSyncTimerRef.current);
    }
    hudSyncTimerRef.current = window.setTimeout(() => {
      syncHudFromCamera();
      hudSyncTimerRef.current = null;
    }, 60);
  }, [syncAllPanes, syncHudFromCamera]);

  useEffect(() => {
    syncAllPanes();
  }, [showRoutes, showLabels, includeVault, mode, layout, syncAllPanes]);

  const showPocA = mode === 'split' || mode === 'poc-a';
  const showPocB = mode === 'split' || mode === 'poc-b';

  const btnStyle = (active: boolean): React.CSSProperties => ({
    padding: '4px 9px',
    borderRadius: 4,
    border: active
      ? `1px solid ${THEATER_INK_PALETTE.amber}`
      : '1px solid rgba(154,166,178,0.24)',
    backgroundColor: active ? 'rgba(224, 155, 50, 0.16)' : 'rgba(20, 25, 31, 0.9)',
    color: active ? THEATER_INK_PALETTE.labelPrimary : THEATER_INK_PALETTE.labelSecondary,
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 11,
    fontWeight: active ? 700 : 500,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  });

  return (
    <div
      data-terrain-compare="true"
      data-tiles-ready={readySnapshot.allReady ? 'true' : 'false'}
      data-lod={hudState.lod}
      data-zoom={hudState.zoom.toFixed(3)}
      data-poc-a-tiles={readySnapshot.pocA}
      data-poc-b-tiles={readySnapshot.pocB}
      style={{
        width: '100vw',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#0b0e12',
        color: THEATER_INK_PALETTE.labelPrimary,
        overflow: 'hidden',
      }}
    >
      <header
        style={{
          height: 44,
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          padding: '0 12px',
          backgroundColor: '#12161c',
          borderBottom: '1px solid rgba(154, 166, 178, 0.18)',
          overflowX: 'auto',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 11.5,
              fontWeight: 700,
              letterSpacing: '0.08em',
              color: THEATER_INK_PALETTE.amber,
              whiteSpace: 'nowrap',
            }}
          >
            IRONHORIZON · GATE 1 TERRAIN A/B
          </span>

          <div style={{ display: 'flex', gap: 4 }}>
            <button
              type="button"
              style={btnStyle(mode === 'split' && layout === 'side')}
              onClick={() => {
                setMode('split');
                setLayout('side');
              }}
            >
              Side-by-Side
            </button>
            <button
              type="button"
              style={btnStyle(mode === 'split' && layout === 'stack')}
              onClick={() => {
                setMode('split');
                setLayout('stack');
              }}
            >
              Stacked
            </button>
            <button
              type="button"
              style={btnStyle(mode === 'poc-a')}
              onClick={() => setMode('poc-a')}
            >
              POC A Only
            </button>
            <button
              type="button"
              style={btnStyle(mode === 'poc-b')}
              onClick={() => setMode('poc-b')}
            >
              POC B Only
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {(['fit', 'operational', 'closeup'] as const).map((preset) => (
            <button
              key={preset}
              type="button"
              style={btnStyle(zoomPreset === preset)}
              onClick={() => {
                setZoomPreset(preset);
                if (preset === 'fit') setLayout('stack');
                else setLayout('side');
                applyPresetToCamera(preset, focusKey, includeVault, false);
              }}
            >
              {preset === 'fit' ? 'Fit' : preset === 'operational' ? 'Operational' : 'Close-Up'}
            </button>
          ))}

          <span style={{ width: 1, height: 18, backgroundColor: 'rgba(154,166,178,0.22)' }} />

          {(Object.keys(PREVIEW_FOCUS_TARGETS) as PreviewFocusKey[]).map((key) => (
            <button
              key={key}
              type="button"
              style={btnStyle(focusKey === key && zoomPreset !== 'fit')}
              onClick={() => {
                setFocusKey(key);
                const nextPreset = zoomPreset === 'fit' ? 'operational' : zoomPreset;
                setZoomPreset(nextPreset);
                if (layout === 'stack') setLayout('side');
                applyPresetToCamera(nextPreset, key, includeVault, false);
              }}
            >
              {key === 'reddam'
                ? 'Red Dam'
                : key === 'ridge'
                  ? 'Ridge'
                  : key === 'ironcore'
                    ? 'IronCore'
                    : key === 'citadel'
                      ? 'Citadel'
                      : 'Vault'}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            type="button"
            style={btnStyle(showRoutes)}
            onClick={() => setShowRoutes((v) => !v)}
          >
            Routes
          </button>
          <button
            type="button"
            style={btnStyle(showLabels)}
            onClick={() => setShowLabels((v) => !v)}
          >
            Labels
          </button>
          <button
            type="button"
            style={btnStyle(includeVault)}
            onClick={() => {
              const nextVault = !includeVault;
              setIncludeVault(nextVault);
              cameraRef.current?.setIncludeVault(nextVault, {
                immediate: false,
                restoreVaultView: true,
              });
              syncAllPanes();
              syncHudFromCamera();
            }}
          >
            {includeVault ? 'Vault: Open' : 'Vault: Hidden'}
          </button>

          <span
            style={{
              padding: '3px 8px',
              borderRadius: 4,
              backgroundColor: 'rgba(10, 13, 17, 0.9)',
              border: '1px solid rgba(154, 166, 178, 0.2)',
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 10.5,
              color: THEATER_INK_PALETTE.labelSecondary,
              whiteSpace: 'nowrap',
            }}
          >
            z={hudState.zoom.toFixed(2)} · {hudState.lod} · {Math.round(hudState.panX)},
            {Math.round(hudState.panY)}
          </span>
        </div>
      </header>

      <main
        style={{
          flex: 1,
          minHeight: 0,
          display: 'grid',
          gridTemplateColumns:
            mode === 'split' && layout === 'side' ? 'minmax(0, 1fr) minmax(0, 1fr)' : 'minmax(0, 1fr)',
          gridTemplateRows:
            mode === 'split' && layout === 'stack' ? 'minmax(0, 1fr) minmax(0, 1fr)' : 'minmax(0, 1fr)',
          gap: 2,
          backgroundColor: 'rgba(224, 155, 50, 0.35)',
        }}
      >
        {showPocA && (
          <TerrainPane
            prototype="poc-a"
            badgeLabel="POC A — DETERMINISTIC PROCEDURAL TERRAIN"
            cameraRef={cameraRef}
            lodBand={hudState.lod}
            zoom={hudState.zoom}
            showRoutes={showRoutes}
            showLabels={showLabels}
            includeVault={includeVault}
            registerPane={registerPane}
            onCameraUserInput={handleCameraUserInput}
            onReadyChange={handlePaneReadyChange}
          />
        )}

        {showPocB && (
          <TerrainPane
            prototype="poc-b"
            badgeLabel="POC B — NANO BANANA HYBRID SATELLITE TERRAIN"
            cameraRef={cameraRef}
            lodBand={hudState.lod}
            zoom={hudState.zoom}
            showRoutes={showRoutes}
            showLabels={showLabels}
            includeVault={includeVault}
            registerPane={registerPane}
            onCameraUserInput={handleCameraUserInput}
            onReadyChange={handlePaneReadyChange}
          />
        )}
      </main>
    </div>
  );
};

export default TerrainPrototypeCompare;
