import {
  THEATER_MAIN_WIDTH,
  THEATER_WORLD_HEIGHT,
  THEATER_WORLD_WIDTH,
  type Point2D,
  type Rect2D,
} from './theaterLayout';

export const MIN_ZOOM = 0.25;
export const MAX_ZOOM = 1.75;
export const LOD_STRATEGIC_MAX = 0.55;
export const LOD_TACTICAL_MIN = 0.95;

export type TheaterLodBand = 'strategic' | 'operational' | 'tactical';

export interface CameraState {
  panX: number;
  panY: number;
  zoom: number;
  viewportW: number;
  viewportH: number;
  dpr: number;
  activeWorldW: number;
  worldH: number;
}

export interface CameraViewSnapshot {
  panX: number;
  panY: number;
  zoom: number;
}

export interface AffineMatrix2D {
  a: number;
  b: number;
  c: number;
  d: number;
  e: number;
  f: number;
}

export interface VisibleWorldBounds {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

const clamp = (v: number, lo: number, hi: number): number =>
  v < lo ? lo : v > hi ? hi : v;

export function getActiveWorldWidth(includeVault: boolean): number {
  return includeVault ? THEATER_WORLD_WIDTH : THEATER_MAIN_WIDTH;
}

export function resolveLodBand(zoom: number): TheaterLodBand {
  if (zoom < LOD_STRATEGIC_MAX) return 'strategic';
  if (zoom >= LOD_TACTICAL_MIN) return 'tactical';
  return 'operational';
}

export function clampDpr(rawDpr: number, isCoarsePointer = false): number {
  const safe = Number.isFinite(rawDpr) && rawDpr > 0 ? rawDpr : 1;
  return clamp(safe, 1, isCoarsePointer ? 1.5 : 2);
}

export function computeCanvasBackingSize(
  viewportW: number,
  viewportH: number,
  dpr: number
): { width: number; height: number } {
  const safeW = Math.max(1, viewportW);
  const safeH = Math.max(1, viewportH);
  const safeDpr = clamp(Number.isFinite(dpr) ? dpr : 1, 1, 2);
  return {
    width: Math.max(1, Math.round(safeW * safeDpr)),
    height: Math.max(1, Math.round(safeH * safeDpr)),
  };
}

/**
 * Projects world coordinates (wx, wy) to viewport CSS pixels (sx, sy).
 * Authoritative law shared by Canvas, SVG, pointer hit-testing, and minimap.
 */
export function worldToScreen(wx: number, wy: number, cam: CameraState): Point2D {
  return {
    x: wx * cam.zoom - cam.panX,
    y: wy * cam.zoom - cam.panY,
  };
}

/**
 * Unprojects viewport CSS pixels (sx, sy) back to world coordinates (wx, wy).
 */
export function screenToWorld(sx: number, sy: number, cam: CameraState): Point2D {
  const z = Math.max(0.05, cam.zoom);
  return {
    x: (sx + cam.panX) / z,
    y: (sy + cam.panY) / z,
  };
}

/**
 * Canvas2D backing-store affine transform:
 * screenBacking = world * (zoom * dpr) - pan * dpr.
 */
export function getCanvasTransformMatrix(cam: CameraState): AffineMatrix2D {
  const k = cam.zoom * cam.dpr;
  return {
    a: k,
    b: 0,
    c: 0,
    d: k,
    e: -cam.panX * cam.dpr,
    f: -cam.panY * cam.dpr,
  };
}

/**
 * SVG wrapper CSS transform matrix (CSS pixel space, transform-origin: 0 0):
 * screenCss = world * zoom - pan.
 */
export function getSvgTransformMatrix(cam: CameraState): AffineMatrix2D {
  return {
    a: cam.zoom,
    b: 0,
    c: 0,
    d: cam.zoom,
    e: -cam.panX,
    f: -cam.panY,
  };
}

export function formatCssMatrix(m: AffineMatrix2D): string {
  return `matrix(${m.a}, ${m.b}, ${m.c}, ${m.d}, ${m.e}, ${m.f})`;
}

export function applyAffineMatrix(m: AffineMatrix2D, x: number, y: number): Point2D {
  return {
    x: m.a * x + m.c * y + m.e,
    y: m.b * x + m.d * y + m.f,
  };
}

export function computeFitZoom(
  viewportW: number,
  viewportH: number,
  activeWorldW: number,
  worldH: number,
  paddingPx = 24
): number {
  const availW = Math.max(40, viewportW - paddingPx * 2);
  const availH = Math.max(40, viewportH - paddingPx * 2);
  const zx = availW / Math.max(1, activeWorldW);
  const zy = availH / Math.max(1, worldH);
  return clamp(Math.min(zx, zy), 0.1, MAX_ZOOM);
}

export function getEffectiveMinZoom(cam: Pick<CameraState, 'viewportW' | 'viewportH' | 'activeWorldW' | 'worldH'>): number {
  const fit = computeFitZoom(cam.viewportW, cam.viewportH, cam.activeWorldW, cam.worldH, 16);
  return Math.min(MIN_ZOOM, fit);
}

export function clampCameraBounds(cam: CameraState): CameraState {
  const minZoom = getEffectiveMinZoom(cam);
  const zoom = clamp(cam.zoom, minZoom, MAX_ZOOM);
  const scaledW = cam.activeWorldW * zoom;
  const scaledH = cam.worldH * zoom;

  const panX =
    scaledW <= cam.viewportW
      ? -(cam.viewportW - scaledW) / 2
      : clamp(cam.panX, 0, scaledW - cam.viewportW);

  const panY =
    scaledH <= cam.viewportH
      ? -(cam.viewportH - scaledH) / 2
      : clamp(cam.panY, 0, scaledH - cam.viewportH);

  return {
    ...cam,
    zoom,
    panX,
    panY,
  };
}

export function computeFitView(
  viewportW: number,
  viewportH: number,
  dpr: number,
  includeVault: boolean,
  paddingPx = 24
): CameraState {
  const activeWorldW = getActiveWorldWidth(includeVault);
  const zoom = computeFitZoom(viewportW, viewportH, activeWorldW, THEATER_WORLD_HEIGHT, paddingPx);
  return clampCameraBounds({
    panX: 0,
    panY: 0,
    zoom,
    viewportW: Math.max(1, viewportW),
    viewportH: Math.max(1, viewportH),
    dpr,
    activeWorldW,
    worldH: THEATER_WORLD_HEIGHT,
  });
}

export function computeFocusPointView(
  cam: CameraState,
  wx: number,
  wy: number,
  nextZoom = cam.zoom
): CameraState {
  const minZoom = getEffectiveMinZoom(cam);
  const z = clamp(nextZoom, minZoom, MAX_ZOOM);
  return clampCameraBounds({
    ...cam,
    zoom: z,
    panX: wx * z - cam.viewportW * 0.5,
    panY: wy * z - cam.viewportH * 0.5,
  });
}

export function computeBoundsView(
  cam: CameraState,
  bounds: Rect2D,
  paddingPx = 36
): CameraState {
  const availW = Math.max(40, cam.viewportW - paddingPx * 2);
  const availH = Math.max(40, cam.viewportH - paddingPx * 2);
  const fitZ = Math.min(availW / Math.max(1, bounds.width), availH / Math.max(1, bounds.height));
  const minZoom = getEffectiveMinZoom(cam);
  const zoom = clamp(fitZ, minZoom, MAX_ZOOM);
  const cx = bounds.x + bounds.width * 0.5;
  const cy = bounds.y + bounds.height * 0.5;
  return computeFocusPointView(cam, cx, cy, zoom);
}

/**
 * Zooms cleanly around viewport CSS point (sx, sy) so screenToWorld(sx, sy) stays fixed.
 */
export function zoomAtScreenPoint(
  cam: CameraState,
  nextZoom: number,
  sx: number,
  sy: number
): CameraState {
  const minZoom = getEffectiveMinZoom(cam);
  const z = clamp(nextZoom, minZoom, MAX_ZOOM);
  const anchorWorld = screenToWorld(sx, sy, cam);
  return clampCameraBounds({
    ...cam,
    zoom: z,
    panX: anchorWorld.x * z - sx,
    panY: anchorWorld.y * z - sy,
  });
}

/**
 * Computes new camera state for a two-finger pinch gesture:
 * world point under previous touch midpoint moves to current touch midpoint at scaled zoom.
 */
export function applyPinchGesture(
  cam: CameraState,
  p1Prev: Point2D,
  p2Prev: Point2D,
  p1Curr: Point2D,
  p2Curr: Point2D
): CameraState {
  const prevDist = Math.hypot(p2Prev.x - p1Prev.x, p2Prev.y - p1Prev.y);
  const currDist = Math.hypot(p2Curr.x - p1Curr.x, p2Curr.y - p1Curr.y);
  const m0x = (p1Prev.x + p2Prev.x) * 0.5;
  const m0y = (p1Prev.y + p2Prev.y) * 0.5;
  const m1x = (p1Curr.x + p2Curr.x) * 0.5;
  const m1y = (p1Curr.y + p2Curr.y) * 0.5;

  if (prevDist < 1 || currDist < 1) {
    return clampCameraBounds({
      ...cam,
      panX: cam.panX - (m1x - m0x),
      panY: cam.panY - (m1y - m0y),
    });
  }

  const ratio = currDist / prevDist;
  const minZoom = getEffectiveMinZoom(cam);
  const nextZoom = clamp(cam.zoom * ratio, minZoom, MAX_ZOOM);
  const anchorWorld = screenToWorld(m0x, m0y, cam);
  return clampCameraBounds({
    ...cam,
    zoom: nextZoom,
    panX: anchorWorld.x * nextZoom - m1x,
    panY: anchorWorld.y * nextZoom - m1y,
  });
}

export function getVisibleWorldBounds(cam: CameraState): VisibleWorldBounds {
  const tl = screenToWorld(0, 0, cam);
  const br = screenToWorld(cam.viewportW, cam.viewportH, cam);
  return {
    x0: tl.x,
    y0: tl.y,
    x1: br.x,
    y1: br.y,
  };
}

export function isWorldPointVisibleInActiveBounds(wx: number, includeVault: boolean): boolean {
  return wx >= 0 && wx <= getActiveWorldWidth(includeVault);
}

/* -------------------------------------------------------------------------- */
/* Imperative Camera Controller                                               */
/* -------------------------------------------------------------------------- */

export interface TheaterCameraOptions {
  viewportW?: number;
  viewportH?: number;
  dpr?: number;
  includeVault?: boolean;
  initialZoom?: number;
}

export class TheaterCameraController {
  private current: CameraState;
  private target: CameraState;
  private savedVaultView: CameraViewSnapshot | null = null;
  private savedExpandedBaseView: CameraViewSnapshot | null = null;

  constructor(opts: TheaterCameraOptions = {}) {
    const viewportW = Math.max(1, opts.viewportW ?? 1280);
    const viewportH = Math.max(1, opts.viewportH ?? 580);
    const dpr = clampDpr(opts.dpr ?? 1);
    const activeWorldW = getActiveWorldWidth(Boolean(opts.includeVault));
    const zoom = opts.initialZoom ?? 0.78;

    const initial = clampCameraBounds({
      panX: 0,
      panY: 0,
      zoom,
      viewportW,
      viewportH,
      dpr,
      activeWorldW,
      worldH: THEATER_WORLD_HEIGHT,
    });
    this.current = initial;
    this.target = { ...initial };
  }

  getState(): CameraState {
    return this.current;
  }

  getTarget(): CameraState {
    return this.target;
  }

  getSavedVaultView(): CameraViewSnapshot | null {
    return this.savedVaultView ? { ...this.savedVaultView } : null;
  }

  isAnimating(): boolean {
    return (
      Math.abs(this.target.panX - this.current.panX) > 0.25 ||
      Math.abs(this.target.panY - this.current.panY) > 0.25 ||
      Math.abs(this.target.zoom - this.current.zoom) > 0.0005
    );
  }

  setViewport(viewportW: number, viewportH: number, dpr = this.current.dpr): void {
    const safeW = Math.max(1, viewportW);
    const safeH = Math.max(1, viewportH);
    const safeDpr = clamp(Number.isFinite(dpr) ? dpr : 1, 1, 2);

    this.target = clampCameraBounds({
      ...this.target,
      viewportW: safeW,
      viewportH: safeH,
      dpr: safeDpr,
    });
    this.current = clampCameraBounds({
      ...this.current,
      viewportW: safeW,
      viewportH: safeH,
      dpr: safeDpr,
    });
  }

  panByScreenDelta(dx: number, dy: number): void {
    const next = clampCameraBounds({
      ...this.target,
      panX: this.target.panX - dx,
      panY: this.target.panY - dy,
    });
    this.current = next;
    this.target = { ...next };
  }

  zoomAtPoint(nextZoom: number, sx: number, sy: number, animate = false): void {
    const next = zoomAtScreenPoint(this.target, nextZoom, sx, sy);
    this.target = next;
    if (!animate) {
      this.current = { ...next };
    }
  }

  pinch(p1Prev: Point2D, p2Prev: Point2D, p1Curr: Point2D, p2Curr: Point2D): void {
    const next = applyPinchGesture(this.current, p1Prev, p2Prev, p1Curr, p2Curr);
    this.current = next;
    this.target = { ...next };
  }

  focusWorldPoint(wx: number, wy: number, opts?: { zoom?: number; immediate?: boolean }): void {
    const next = computeFocusPointView(this.target, wx, wy, opts?.zoom ?? this.target.zoom);
    this.target = next;
    if (opts?.immediate) {
      this.current = { ...next };
    }
  }

  focusWorldBounds(bounds: Rect2D, opts?: { paddingPx?: number; immediate?: boolean }): void {
    const next = computeBoundsView(this.target, bounds, opts?.paddingPx ?? 36);
    this.target = next;
    if (opts?.immediate) {
      this.current = { ...next };
    }
  }

  fitTheater(opts?: { paddingPx?: number; immediate?: boolean }): void {
    const includeVault = this.target.activeWorldW > THEATER_MAIN_WIDTH;
    const next = computeFitView(
      this.target.viewportW,
      this.target.viewportH,
      this.target.dpr,
      includeVault,
      opts?.paddingPx ?? 24
    );
    this.target = next;
    if (opts?.immediate) {
      this.current = { ...next };
    }
  }

  /**
   * Preserves standard-mode camera before entering Expanded Full-Theater Mode.
   */
  saveExpandedBaseView(): void {
    this.savedExpandedBaseView = {
      panX: this.target.panX,
      panY: this.target.panY,
      zoom: this.target.zoom,
    };
  }

  restoreExpandedBaseView(opts?: { immediate?: boolean }): boolean {
    if (!this.savedExpandedBaseView) return false;
    const next = clampCameraBounds({
      ...this.target,
      ...this.savedExpandedBaseView,
    });
    this.savedExpandedBaseView = null;
    this.target = next;
    if (opts?.immediate) {
      this.current = { ...next };
    }
    return true;
  }

  /**
   * Handles Black-Vault expansion/collapse smoothly:
   * - Collapse while viewing eastern Vault region saves the Vault view and smoothly clamps into main bounds.
   * - Re-expand restores the saved Vault view when requested without altering world coordinates.
   */
  setIncludeVault(
    includeVault: boolean,
    opts?: { immediate?: boolean; restoreVaultView?: boolean }
  ): void {
    const nextWorldW = getActiveWorldWidth(includeVault);
    const wasVaultActive = this.target.activeWorldW > THEATER_MAIN_WIDTH;
    if (nextWorldW === this.target.activeWorldW) return;

    if (!includeVault && wasVaultActive) {
      const visible = getVisibleWorldBounds(this.target);
      if (visible.x1 > THEATER_MAIN_WIDTH - 4) {
        this.savedVaultView = {
          panX: this.target.panX,
          panY: this.target.panY,
          zoom: this.target.zoom,
        };
      }
      const nextTarget = clampCameraBounds({
        ...this.target,
        activeWorldW: nextWorldW,
      });
      this.target = nextTarget;
      if (opts?.immediate) {
        this.current = { ...nextTarget };
      } else {
        // Keep current pan during transition so camera glides smoothly into main bounds rather than snapping
        this.current = { ...this.current, activeWorldW: nextWorldW };
      }
      return;
    }

    // Expanding into Black-Vault
    if (includeVault && !wasVaultActive) {
      if (this.savedVaultView && opts?.restoreVaultView !== false) {
        const nextTarget = clampCameraBounds({
          ...this.target,
          ...this.savedVaultView,
          activeWorldW: nextWorldW,
        });
        this.target = nextTarget;
        if (opts?.immediate) {
          this.current = { ...nextTarget };
        } else {
          this.current = { ...this.current, activeWorldW: nextWorldW };
        }
      } else {
        this.target = clampCameraBounds({ ...this.target, activeWorldW: nextWorldW });
        this.current = { ...this.current, activeWorldW: nextWorldW };
        if (opts?.immediate) {
          this.current = clampCameraBounds(this.current);
        }
      }
    }
  }

  /**
   * Advances damped camera interpolation by dtSec. Returns true if state changed.
   */
  step(dtSec: number): boolean {
    if (!this.isAnimating()) {
      if (
        this.current.panX !== this.target.panX ||
        this.current.panY !== this.target.panY ||
        this.current.zoom !== this.target.zoom
      ) {
        this.current = { ...this.target };
        return true;
      }
      return false;
    }

    const alpha = 1 - Math.exp(-12 * Math.max(0.001, Math.min(0.1, dtSec)));
    const nextPanX = this.current.panX + (this.target.panX - this.current.panX) * alpha;
    const nextPanY = this.current.panY + (this.target.panY - this.current.panY) * alpha;
    const nextZoom = this.current.zoom + (this.target.zoom - this.current.zoom) * alpha;

    const settled =
      Math.abs(this.target.panX - nextPanX) <= 0.25 &&
      Math.abs(this.target.panY - nextPanY) <= 0.25 &&
      Math.abs(this.target.zoom - nextZoom) <= 0.0005;

    if (settled) {
      this.current = { ...this.target };
    } else {
      this.current = {
        ...this.current,
        panX: nextPanX,
        panY: nextPanY,
        zoom: nextZoom,
      };
    }
    return true;
  }
}
