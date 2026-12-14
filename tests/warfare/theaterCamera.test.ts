import assert from 'node:assert/strict';
import test from 'node:test';
import {
  LOD_STRATEGIC_MAX,
  LOD_TACTICAL_MIN,
  MAX_ZOOM,
  MIN_ZOOM,
  TheaterCameraController,
  applyAffineMatrix,
  applyPinchGesture,
  clampCameraBounds,
  clampDpr,
  computeCanvasBackingSize,
  computeFitView,
  getActiveWorldWidth,
  getCanvasTransformMatrix,
  getSvgTransformMatrix,
  getVisibleWorldBounds,
  formatCssMatrix,
  resolveLodBand,
  screenToWorld,
  worldToScreen,
  zoomAtScreenPoint,
  type CameraState,
} from '../../src/components/warfare/theaterCamera';
import {
  THEATER_MAIN_WIDTH,
  THEATER_NODE_LIST,
  THEATER_WORLD_HEIGHT,
  THEATER_WORLD_WIDTH,
} from '../../src/components/warfare/theaterLayout';

function makeCam(overrides: Partial<CameraState> = {}): CameraState {
  return {
    panX: 320,
    panY: 140,
    zoom: 0.78,
    viewportW: 1280,
    viewportH: 580,
    dpr: 2,
    activeWorldW: THEATER_MAIN_WIDTH,
    worldH: THEATER_WORLD_HEIGHT,
    ...overrides,
  };
}

test('worldToScreen and screenToWorld round-trip cleanly across all 35 divisions', () => {
  const zooms = [0.4, 0.78, 1.15, 1.65];
  for (const zoom of zooms) {
    const cam = clampCameraBounds(
      makeCam({
        zoom,
        panX: 480,
        panY: 210,
        activeWorldW: THEATER_WORLD_WIDTH,
      })
    );
    for (const node of THEATER_NODE_LIST) {
      const screen = worldToScreen(node.x, node.y, cam);
      const back = screenToWorld(screen.x, screen.y, cam);
      assert.ok(
        Math.abs(back.x - node.x) < 1e-9 && Math.abs(back.y - node.y) < 1e-9,
        `Round-trip mismatch for ${node.id} at zoom ${zoom}`
      );
    }
  }
});

test('cursor-anchored zoom preserves world point under pointer', () => {
  const initial = clampCameraBounds(makeCam({ zoom: 0.78, panX: 400, panY: 180 }));
  const cursor = { x: 640, y: 310 };
  const worldBefore = screenToWorld(cursor.x, cursor.y, initial);

  const zoomedIn = zoomAtScreenPoint(initial, 1.32, cursor.x, cursor.y);
  const screenAfterIn = worldToScreen(worldBefore.x, worldBefore.y, zoomedIn);
  assert.ok(Math.abs(screenAfterIn.x - cursor.x) < 1e-9);
  assert.ok(Math.abs(screenAfterIn.y - cursor.y) < 1e-9);

  const zoomedOut = zoomAtScreenPoint(zoomedIn, 0.85, cursor.x, cursor.y);
  const screenAfterOut = worldToScreen(worldBefore.x, worldBefore.y, zoomedOut);
  assert.ok(Math.abs(screenAfterOut.x - cursor.x) < 1e-9);
  assert.ok(Math.abs(screenAfterOut.y - cursor.y) < 1e-9);
});

test('two-finger pinch zoom anchors midpoint across scale, pan, and combined motion', () => {
  const cam = clampCameraBounds(makeCam({ zoom: 0.8, panX: 500, panY: 200 }));
  const p1Prev = { x: 420, y: 240 };
  const p2Prev = { x: 620, y: 340 };
  const m0 = { x: 520, y: 290 };
  const worldAtM0 = screenToWorld(m0.x, m0.y, cam);

  // Combined 1.5x pinch scale + translation to new midpoint (600, 320)
  const p1Curr = { x: 450, y: 245 };
  const p2Curr = { x: 750, y: 395 };
  const m1 = { x: 600, y: 320 };

  const afterPinch = applyPinchGesture(cam, p1Prev, p2Prev, p1Curr, p2Curr);
  assert.ok(Math.abs(afterPinch.zoom - 1.2) < 1e-9);
  const screenAfter = worldToScreen(worldAtM0.x, worldAtM0.y, afterPinch);
  assert.ok(Math.abs(screenAfter.x - m1.x) < 1e-9);
  assert.ok(Math.abs(screenAfter.y - m1.y) < 1e-9);

  // Zero-distance pinch safety (pure pan fallback, no NaN)
  const panFallback = applyPinchGesture(cam, { x: 500, y: 300 }, { x: 500, y: 300 }, { x: 525, y: 315 }, { x: 525, y: 315 });
  assert.ok(Number.isFinite(panFallback.panX) && Number.isFinite(panFallback.panY));
  assert.equal(panFallback.panX, cam.panX - 25);
  assert.equal(panFallback.panY, cam.panY - 15);
});

test('Canvas2D and SVG affine transforms stay bit-synchronized across DPR 1, 1.5, and 2', () => {
  for (const dpr of [1, 1.5, 2]) {
    const cam = clampCameraBounds(makeCam({ dpr, zoom: 1.05, panX: 620, panY: 240, activeWorldW: THEATER_WORLD_WIDTH }));
    const canvasM = getCanvasTransformMatrix(cam);
    const svgM = getSvgTransformMatrix(cam);
    assert.ok(formatCssMatrix(svgM).startsWith('matrix('));

    const backing = computeCanvasBackingSize(cam.viewportW, cam.viewportH, dpr);
    assert.equal(backing.width, Math.round(cam.viewportW * dpr));
    assert.equal(backing.height, Math.round(cam.viewportH * dpr));

    for (const node of THEATER_NODE_LIST) {
      const canvasBackingPt = applyAffineMatrix(canvasM, node.x, node.y);
      const svgCssPt = applyAffineMatrix(svgM, node.x, node.y);
      const canonicalScreen = worldToScreen(node.x, node.y, cam);

      assert.ok(Math.abs(canvasBackingPt.x / dpr - svgCssPt.x) < 1e-9);
      assert.ok(Math.abs(canvasBackingPt.y / dpr - svgCssPt.y) < 1e-9);
      assert.ok(Math.abs(svgCssPt.x - canonicalScreen.x) < 1e-9);
      assert.ok(Math.abs(svgCssPt.y - canonicalScreen.y) < 1e-9);
    }
  }
});

test('clampDpr caps desktop at 2 and coarse-pointer mobile at 1.5', () => {
  assert.equal(clampDpr(1, false), 1);
  assert.equal(clampDpr(1.5, false), 1.5);
  assert.equal(clampDpr(3, false), 2);
  assert.equal(clampDpr(2, true), 1.5);
  assert.equal(clampDpr(1.25, true), 1.25);
});

test('camera bounds clamp pans and center undersized fit views cleanly across viewports', () => {
  for (const [vw, vh] of [
    [1440, 580],
    [1920, 640],
    [390, 380],
  ]) {
    const fitMain = computeFitView(vw, vh, 2, false, 24);
    const visible = getVisibleWorldBounds(fitMain);
    assert.ok(visible.x0 <= 0 && visible.x1 >= THEATER_MAIN_WIDTH);
    assert.ok(visible.y0 <= 0 && visible.y1 >= THEATER_WORLD_HEIGHT);

    const overPan = clampCameraBounds(
      makeCam({ viewportW: vw, viewportH: vh, zoom: 1.2, panX: 99999, panY: 99999 })
    );
    assert.ok(overPan.panX <= THEATER_MAIN_WIDTH * 1.2 - vw + 1e-6);
    assert.ok(overPan.panY <= THEATER_WORLD_HEIGHT * 1.2 - vh + 1e-6);

    const underPan = clampCameraBounds(
      makeCam({ viewportW: vw, viewportH: vh, zoom: 1.2, panX: -500, panY: -500 })
    );
    assert.equal(underPan.panX, 0);
    assert.equal(underPan.panY, 0);
  }

  assert.equal(getActiveWorldWidth(false), THEATER_MAIN_WIDTH);
  assert.equal(getActiveWorldWidth(true), THEATER_WORLD_WIDTH);
  assert.equal(MIN_ZOOM, 0.25);
  assert.equal(MAX_ZOOM, 1.75);
});

test('Black-Vault collapse saves eastern Vault view, glides smoothly to main bounds, and restores cleanly', () => {
  const ctrl = new TheaterCameraController({
    viewportW: 1280,
    viewportH: 580,
    dpr: 2,
    includeVault: true,
    initialZoom: 0.9,
  });

  // Focus V04 in eastern Black-Vault
  ctrl.focusWorldPoint(3460, 700, { zoom: 0.9, immediate: true });
  const vaultViewBeforeCollapse = ctrl.getState();
  const vaultBounds = getVisibleWorldBounds(vaultViewBeforeCollapse);
  assert.ok(vaultBounds.x1 > THEATER_MAIN_WIDTH);

  // Collapse Black-Vault smoothly (not immediate)
  ctrl.setIncludeVault(false, { immediate: false });
  const saved = ctrl.getSavedVaultView();
  assert.ok(saved !== null);
  assert.equal(saved.zoom, 0.9);
  assert.ok(Math.abs(saved.panX - vaultViewBeforeCollapse.panX) < 1e-6);

  // First step does not teleport immediately to final panX
  assert.ok(ctrl.isAnimating());
  ctrl.step(0.016);
  const midPan = ctrl.getState().panX;
  assert.ok(midPan < vaultViewBeforeCollapse.panX && midPan > ctrl.getTarget().panX);

  // Step to settlement -> lands inside valid main theater bounds while preserving zoom
  for (let i = 0; i < 60; i++) ctrl.step(0.03);
  const settled = ctrl.getState();
  assert.equal(settled.zoom, 0.9);
  assert.equal(settled.activeWorldW, THEATER_MAIN_WIDTH);
  assert.ok(getVisibleWorldBounds(settled).x1 <= THEATER_MAIN_WIDTH + 1e-4);

  // Re-expand Black-Vault -> smoothly restores saved Vault camera position
  ctrl.setIncludeVault(true, { immediate: false, restoreVaultView: true });
  for (let i = 0; i < 60; i++) ctrl.step(0.03);
  const restored = ctrl.getState();
  assert.equal(restored.activeWorldW, THEATER_WORLD_WIDTH);
  assert.ok(Math.abs(restored.panX - vaultViewBeforeCollapse.panX) < 0.5);
  assert.ok(Math.abs(restored.panY - vaultViewBeforeCollapse.panY) < 0.5);
});

test('Expanded-mode base camera save/restore returns user to previous view', () => {
  const ctrl = new TheaterCameraController({ viewportW: 1280, viewportH: 580, initialZoom: 0.85 });
  ctrl.focusWorldPoint(960, 740, { zoom: 0.85, immediate: true });
  const base = ctrl.getState();

  ctrl.saveExpandedBaseView();
  ctrl.setViewport(1880, 920, 2);
  ctrl.focusWorldPoint(2960, 520, { zoom: 1.25, immediate: true });

  ctrl.setViewport(1280, 580, 2);
  const ok = ctrl.restoreExpandedBaseView({ immediate: true });
  assert.equal(ok, true);
  assert.ok(Math.abs(ctrl.getState().panX - base.panX) < 1e-6);
  assert.ok(Math.abs(ctrl.getState().panY - base.panY) < 1e-6);
  assert.equal(ctrl.getState().zoom, 0.85);
});

test('resolveLodBand maps strategic, operational, and tactical zoom thresholds cleanly', () => {
  assert.equal(resolveLodBand(LOD_STRATEGIC_MAX - 0.01), 'strategic');
  assert.equal(resolveLodBand(LOD_STRATEGIC_MAX), 'operational');
  assert.equal(resolveLodBand(LOD_TACTICAL_MIN - 0.01), 'operational');
  assert.equal(resolveLodBand(LOD_TACTICAL_MIN), 'tactical');
});
