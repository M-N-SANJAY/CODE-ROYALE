import assert from 'node:assert/strict';
import test from 'node:test';
import { WARFARE_MISSIONS } from '../../server/warfareMissions.ts';
import { WARFARE_SECTORS } from '../../server/warfareAgents.ts';
import {
  THEATER_MAIN_WIDTH,
  THEATER_NODE_LAYOUTS,
  THEATER_NODE_LIST,
  THEATER_WORLD_HEIGHT,
  THEATER_WORLD_WIDTH,
  buildArsenalGateArc,
  buildJointOpArc,
  buildPrerequisiteRoutes,
  getProjectedNodeBox,
  sampleCubicPath,
  type AABB2D,
  type Point2D,
} from '../../src/components/warfare/theaterLayout';
import { ARCHETYPE_META } from '../../src/components/warfare/theaterPalette';
import {
  extractArsenalReadinessLinks,
  extractJointOpLinks,
  extractPrerequisiteLinks,
  getDivisionBossState,
  isSectorInHiddenVault,
} from '../../src/components/warfare/warfareUtils';
import type { CampaignSector } from '../../src/types';

function orient(ax: number, ay: number, bx: number, by: number, cx: number, cy: number): number {
  return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
}

function onSegment(ax: number, ay: number, bx: number, by: number, px: number, py: number): boolean {
  return (
    px >= Math.min(ax, bx) - 1e-9 &&
    px <= Math.max(ax, bx) + 1e-9 &&
    py >= Math.min(ay, by) - 1e-9 &&
    py <= Math.max(ay, by) + 1e-9
  );
}

function classifyIntersect(
  a0: Point2D,
  a1: Point2D,
  b0: Point2D,
  b1: Point2D
): 'none' | 'proper' | 'collinear_overlap' | 'tangential_endpoint' {
  if (
    Math.max(a0.x, a1.x) < Math.min(b0.x, b1.x) - 1e-9 ||
    Math.max(b0.x, b1.x) < Math.min(a0.x, a1.x) - 1e-9 ||
    Math.max(a0.y, a1.y) < Math.min(b0.y, b1.y) - 1e-9 ||
    Math.max(b0.y, b1.y) < Math.min(a0.y, a1.y) - 1e-9
  ) {
    return 'none';
  }
  const o1 = orient(a0.x, a0.y, a1.x, a1.y, b0.x, b0.y);
  const o2 = orient(a0.x, a0.y, a1.x, a1.y, b1.x, b1.y);
  const o3 = orient(b0.x, b0.y, b1.x, b1.y, a0.x, a0.y);
  const o4 = orient(b0.x, b0.y, b1.x, b1.y, a1.x, a1.y);

  if (((o1 > 0 && o2 < 0) || (o1 < 0 && o2 > 0)) && ((o3 > 0 && o4 < 0) || (o3 < 0 && o4 > 0))) {
    return 'proper';
  }
  const hit1 = Math.abs(o1) < 1e-9 && onSegment(a0.x, a0.y, a1.x, a1.y, b0.x, b0.y);
  const hit2 = Math.abs(o2) < 1e-9 && onSegment(a0.x, a0.y, a1.x, a1.y, b1.x, b1.y);
  const hit3 = Math.abs(o3) < 1e-9 && onSegment(b0.x, b0.y, b1.x, b1.y, a0.x, a0.y);
  const hit4 = Math.abs(o4) < 1e-9 && onSegment(b0.x, b0.y, b1.x, b1.y, a1.x, a1.y);
  if (Math.abs(o1) < 1e-9 && Math.abs(o2) < 1e-9 && (hit1 || hit2 || hit3 || hit4)) {
    return 'collinear_overlap';
  }
  if (hit1 || hit2 || hit3 || hit4) return 'tangential_endpoint';
  return 'none';
}

function segmentsIntersect(a0: Point2D, a1: Point2D, b0: Point2D, b1: Point2D): boolean {
  return classifyIntersect(a0, a1, b0, b1) !== 'none';
}

function naiveStrictCcw(a: Point2D, b: Point2D, c: Point2D): boolean {
  return (c.y - a.y) * (b.x - a.x) > (b.y - a.y) * (c.x - a.x);
}

function naiveIntersect(a0: Point2D, a1: Point2D, b0: Point2D, b1: Point2D): boolean {
  return (
    naiveStrictCcw(a0, b0, b1) !== naiveStrictCcw(a1, b0, b1) &&
    naiveStrictCcw(a0, a1, b0) !== naiveStrictCcw(a0, a1, b1)
  );
}

function distPointToSegment(p: Point2D, a: Point2D, b: Point2D): number {
  const vx = b.x - a.x;
  const vy = b.y - a.y;
  const lenSq = vx * vx + vy * vy;
  if (lenSq < 1e-9) return Math.hypot(p.x - a.x, p.y - a.y);
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * vx + (p.y - a.y) * vy) / lenSq));
  return Math.hypot(p.x - (a.x + vx * t), p.y - (a.y + vy * t));
}

function segmentIntersectsBox(a: Point2D, b: Point2D, box: AABB2D): boolean {
  if (Math.max(a.x, b.x) < box.x0 || Math.min(a.x, b.x) > box.x1) return false;
  if (Math.max(a.y, b.y) < box.y0 || Math.min(a.y, b.y) > box.y1) return false;
  if (
    (a.x >= box.x0 && a.x <= box.x1 && a.y >= box.y0 && a.y <= box.y1) ||
    (b.x >= box.x0 && b.x <= box.x1 && b.y >= box.y0 && b.y <= box.y1)
  ) {
    return true;
  }
  const tl = { x: box.x0, y: box.y0 };
  const tr = { x: box.x1, y: box.y0 };
  const br = { x: box.x1, y: box.y1 };
  const bl = { x: box.x0, y: box.y1 };
  return (
    segmentsIntersect(a, b, tl, tr) ||
    segmentsIntersect(a, b, tr, br) ||
    segmentsIntersect(a, b, br, bl) ||
    segmentsIntersect(a, b, bl, tl)
  );
}

function boxesOverlap(a: AABB2D, b: AABB2D): boolean {
  return a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
}

test('layout covers all 35 canonical division IDs and valid region bounds', () => {
  assert.equal(WARFARE_SECTORS.length, 35);
  assert.equal(THEATER_NODE_LIST.length, 35);

  const serverIds = new Set(WARFARE_SECTORS.map((s) => s.id));
  const layoutIds = new Set(THEATER_NODE_LIST.map((n) => n.id));
  assert.deepEqual(layoutIds, serverIds);

  for (const s of WARFARE_SECTORS) {
    const layout = THEATER_NODE_LAYOUTS[s.id];
    assert.ok(layout, `Missing layout for ${s.id}`);
    assert.equal(layout.isVault, s.track === 'BLACK_VAULT');
    if (layout.isVault) {
      assert.ok(layout.x > THEATER_MAIN_WIDTH && layout.x < THEATER_WORLD_WIDTH);
    } else {
      assert.ok(layout.x > 0 && layout.x < THEATER_MAIN_WIDTH);
    }
    assert.ok(layout.y >= 140 && layout.y <= THEATER_WORLD_HEIGHT - 140);
  }
});

test('repository parity: 157 missions, 57 prerequisites, 7 Joint-Ops, 6 Arsenal gates', () => {
  assert.equal(WARFARE_MISSIONS.length, 157);
  const prereqCount = WARFARE_SECTORS.reduce((acc, s) => acc + s.prerequisites.length, 0);
  assert.equal(prereqCount, 57);

  const jointCount = WARFARE_MISSIONS.filter((m) => m.requiredSectors.length > 0).length;
  assert.equal(jointCount, 7);

  const arsenalCount = WARFARE_SECTORS.filter((s) => s.arsenalRequiredCount > 0).length;
  assert.equal(arsenalCount, 6);

  const bossSectors = new Set(
    WARFARE_MISSIONS.filter((m) => m.missionType === 'boss' || m.isBossHidden).map((m) => m.sectorId)
  );
  assert.equal(bossSectors.size, 34);
});

test('minimum node-to-node spacing is at least 190 world units across all 595 pairs', () => {
  let minDist = Infinity;
  for (let i = 0; i < THEATER_NODE_LIST.length; i++) {
    for (let j = i + 1; j < THEATER_NODE_LIST.length; j++) {
      const a = THEATER_NODE_LIST[i];
      const b = THEATER_NODE_LIST[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < minDist) minDist = d;
    }
  }
  assert.ok(minDist >= 190, `Expected min spacing >= 190, got ${minDist.toFixed(1)}`);
});

test('straight-line chord crossings reconcile naive 194 vs authoritative 215 (DB) and 42 (new)', () => {
  const edges: Array<{ from: string; to: string }> = [];
  for (const s of WARFARE_SECTORS) {
    for (const p of s.prerequisites) edges.push({ from: p, to: s.id });
  }
  assert.equal(edges.length, 57);

  const countChords = (coords: Record<string, Point2D>, maxLocalDx: number) => {
    let naiveTotal = 0;
    let proper = 0;
    let collinear = 0;
    let tangential = 0;
    let localTotal = 0;
    for (let i = 0; i < edges.length; i++) {
      for (let j = i + 1; j < edges.length; j++) {
        const e1 = edges[i];
        const e2 = edges[j];
        if (e1.from === e2.from || e1.from === e2.to || e1.to === e2.from || e1.to === e2.to) {
          continue;
        }
        const a0 = coords[e1.from];
        const a1 = coords[e1.to];
        const b0 = coords[e2.from];
        const b1 = coords[e2.to];
        if (naiveIntersect(a0, a1, b0, b1)) naiveTotal++;
        const cls = classifyIntersect(a0, a1, b0, b1);
        if (cls === 'proper') proper++;
        else if (cls === 'collinear_overlap') collinear++;
        else if (cls === 'tangential_endpoint') tangential++;
        if (cls !== 'none' && Math.abs(a1.x - a0.x) <= maxLocalDx && Math.abs(b1.x - b0.x) <= maxLocalDx) {
          localTotal++;
        }
      }
    }
    return {
      naiveTotal,
      authTotal: proper + collinear + tangential,
      proper,
      collinear,
      tangential,
      localTotal,
    };
  };

  const dbCoords: Record<string, Point2D> = {};
  for (const s of WARFARE_SECTORS) dbCoords[s.id] = { x: s.mapX, y: s.mapY };
  const dbMetrics = countChords(dbCoords, 640);
  assert.equal(dbMetrics.naiveTotal, 194);
  assert.equal(dbMetrics.authTotal, 215);
  assert.equal(dbMetrics.proper, 167);
  assert.equal(dbMetrics.collinear, 3);
  assert.equal(dbMetrics.tangential, 45);
  assert.equal(dbMetrics.localTotal, 23);

  const newCoords: Record<string, Point2D> = {};
  for (const n of THEATER_NODE_LIST) newCoords[n.id] = { x: n.x, y: n.y };
  const newMetrics = countChords(newCoords, 850);
  assert.equal(newMetrics.naiveTotal, 42);
  assert.equal(newMetrics.authTotal, 42);
  assert.equal(newMetrics.proper, 40);
  assert.equal(newMetrics.collinear, 0);
  assert.equal(newMetrics.tangential, 2);
  assert.equal(newMetrics.localTotal, 3);
});

test('routed cubic Bezier corridors stay clear of non-endpoint markers and operational labels', () => {
  const routes = buildPrerequisiteRoutes(WARFARE_SECTORS);
  assert.equal(routes.length, 57);

  const operationalRoutes = routes.filter((r) => r.tier === 'operational');
  const strategicRoutes = routes.filter((r) => r.tier === 'strategic');
  assert.equal(operationalRoutes.length, 42);
  assert.equal(strategicRoutes.length, 15);

  const arsMap = new Map(WARFARE_SECTORS.map((s) => [s.id, s.arsenalRequiredCount]));

  // Operational label boxes converted from screen space at z = 0.78 into world space
  const opWorldBoxes = new Map<string, AABB2D>();
  for (const node of THEATER_NODE_LIST) {
    const sb = getProjectedNodeBox(node, 0.78, (arsMap.get(node.id) ?? 0) > 0);
    opWorldBoxes.set(node.id, {
      x0: sb.x0 / 0.78,
      y0: sb.y0 / 0.78,
      x1: sb.x1 / 0.78,
      y1: sb.y1 / 0.78,
    });
  }

  for (const r of routes) {
    const from = THEATER_NODE_LAYOUTS[r.fromId];
    const to = THEATER_NODE_LAYOUTS[r.toId];
    const expectedSrcR = ARCHETYPE_META[from.archetype].baseRadius + 5;
    const expectedDstR = ARCHETYPE_META[to.archetype].baseRadius + 6;
    assert.ok(Math.abs(Math.hypot(r.startPort.x - from.x, r.startPort.y - from.y) - expectedSrcR) < 0.5);
    assert.ok(Math.abs(Math.hypot(r.endPort.x - to.x, r.endPort.y - to.y) - expectedDstR) < 0.5);
    assert.ok(r.pathD.startsWith('M '));

    const pts = sampleCubicPath(r.segments, 32);
    assert.ok(pts.length >= 33);

    const clearanceR = r.tier === 'strategic' ? 38 : 36;
    for (const node of THEATER_NODE_LIST) {
      if (node.id === r.fromId || node.id === r.toId) continue;

      for (let i = 1; i < pts.length; i++) {
        const d = distPointToSegment(node, pts[i - 1], pts[i]);
        assert.ok(
          d >= clearanceR,
          `Route ${r.key} (${r.tier}) clipped non-endpoint node ${node.id} (dist=${d.toFixed(1)} < ${clearanceR})`
        );
        if (r.tier === 'strategic') {
          const box = opWorldBoxes.get(node.id)!;
          assert.equal(
            segmentIntersectsBox(pts[i - 1], pts[i], box),
            false,
            `Strategic route ${r.key} crossed operational label box of ${node.id}`
          );
        }
      }
    }
  }

  // Verify sampled polyline crossings across Tier-1 operational corridors <= 3
  let tier1PolyCross = 0;
  const sampledOp = operationalRoutes.map((r) => ({ r, pts: sampleCubicPath(r.segments, 24) }));
  for (let i = 0; i < sampledOp.length; i++) {
    for (let j = i + 1; j < sampledOp.length; j++) {
      const a = sampledOp[i];
      const b = sampledOp[j];
      if (
        a.r.fromId === b.r.fromId ||
        a.r.fromId === b.r.toId ||
        a.r.toId === b.r.fromId ||
        a.r.toId === b.r.toId
      ) {
        continue;
      }
      let crossed = false;
      for (let pa = 1; pa < a.pts.length && !crossed; pa++) {
        for (let pb = 1; pb < b.pts.length; pb++) {
          if (segmentsIntersect(a.pts[pa - 1], a.pts[pa], b.pts[pb - 1], b.pts[pb])) {
            crossed = true;
            break;
          }
        }
      }
      if (crossed) tier1PolyCross++;
    }
  }
  assert.ok(
    tier1PolyCross <= 3,
    `Expected Tier-1 sampled Bezier crossings <= 3, got ${tier1PolyCross}`
  );

  // Verify Joint-Op and Arsenal arc builders cover all 7 and 6 links
  const jointMissions = WARFARE_MISSIONS.filter((m) => m.requiredSectors.length > 0);
  for (const jm of jointMissions) {
    for (const reqId of jm.requiredSectors) {
      const arc = buildJointOpArc(reqId, jm.sectorId);
      assert.ok(arc && arc.pathD.startsWith('M '), `Missing Joint-Op arc ${reqId}->${jm.sectorId}`);
    }
  }
  for (const sec of WARFARE_SECTORS.filter((s) => s.arsenalRequiredCount > 0)) {
    const arc = buildArsenalGateArc(sec.id);
    assert.ok(arc && arc.pathD.startsWith('M '), `Missing Arsenal gate arc for ${sec.id}`);
  }
});

test('zero label and badge bounding-box collisions across Strategic, Operational, and Tactical LODs', () => {
  const arsMap = new Map(WARFARE_SECTORS.map((s) => [s.id, s.arsenalRequiredCount]));

  for (const [lodName, zoom] of [
    ['Strategic Fit', 0.4],
    ['Operational', 0.78],
    ['Tactical Close-Up', 1.15],
  ] as const) {
    const boxes = THEATER_NODE_LIST.map((node) => ({
      id: node.id,
      box: getProjectedNodeBox(node, zoom, (arsMap.get(node.id) ?? 0) > 0),
    }));

    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        assert.equal(
          boxesOverlap(boxes[i].box, boxes[j].box),
          false,
          `${lodName} collision between ${boxes[i].id} and ${boxes[j].id}`
        );
      }
    }
  }
});

test('campaign relationship selectors derive accurately from server-shaped data', () => {
  const sectorsFixture: CampaignSector[] = WARFARE_SECTORS.map((s) => {
    const rawMissions = WARFARE_MISSIONS.filter((m) => m.sectorId === s.id);
    const isConquered = s.id === 'N00' || s.id === 'N06' || s.id === 'N17';
    const isCleared = s.id === 'N01';
    const status =
      s.id === 'ARSENAL' || s.id === 'N02' || s.id === 'N03' || s.id === 'N05'
        ? 'unlocked'
        : isConquered
        ? 'conquered'
        : isCleared
        ? 'cleared'
        : 'locked';

    return {
      id: s.id,
      code: s.code,
      orderIndex: s.orderIndex,
      tier: s.tier,
      track: s.track,
      agentName: s.agentName,
      agentRank: s.agentRank,
      title: s.title,
      subtitle: s.subtitle,
      codename: s.codename,
      storyBrief: s.storyBrief,
      topics: s.topics,
      prerequisites: s.prerequisites,
      isSkippable: s.isSkippable,
      isMandatory: s.isMandatory,
      isStandalone: s.isStandalone,
      isSkipped: false,
      arsenalRequiredCount: s.arsenalRequiredCount,
      userArsenalSolved: 2,
      arsenalMissing: Math.max(0, s.arsenalRequiredCount - 2),
      arsenalLocked: s.arsenalRequiredCount > 2,
      lockReason: s.arsenalRequiredCount > 2 ? 'both' : null,
      mapX: s.mapX,
      mapY: s.mapY,
      badgeTitle: s.badgeTitle,
      themeColor: s.themeColor,
      status,
      mainTotal: rawMissions.filter((m) => m.missionType !== 'side_quest').length,
      mainSolved: isConquered ? 5 : 0,
      playableMainTotal: rawMissions.filter((m) => m.missionType !== 'side_quest').length,
      playableMainSolved: isConquered ? 5 : 0,
      bossTotal: rawMissions.filter((m) => m.missionType === 'boss').length,
      bossSolved: isConquered ? 1 : 0,
      bossXpReward: 200,
      caseFile: s.caseFile,
      unlocksCrossMissions: [],
      missions: rawMissions.map((m) => {
        const isBoss = m.missionType === 'boss' || m.isBossHidden;
        const bossReady = isCleared || isConquered;
        const isRedacted = isBoss && !bossReady;
        return {
          id: m.id,
          sectorId: m.sectorId,
          problemId: isRedacted ? null : m.problemId,
          problemTitle: isRedacted ? 'CLASSIFIED FINAL OPERATION' : m.plannedTitle,
          problemDifficulty: isRedacted ? null : 'Medium',
          problemRating: isRedacted ? null : m.plannedRating,
          battleTier: isRedacted ? null : 'ELITE',
          complexityConstraint: null,
          tags: isRedacted ? [] : m.plannedTags,
          orderIndex: m.orderIndex,
          missionType: m.missionType,
          codename: isRedacted ? 'REDACTED' : m.codename,
          storyHook: m.storyHook,
          xpReward: m.xpReward,
          status: isConquered ? 'solved' : 'unsolved',
          requiredSectors: isRedacted ? [] : m.requiredSectors,
          missingAgents: [],
          isBossHidden: isBoss,
          isBossHiddenForPlayers: isRedacted,
          isRedacted,
          isPlayable: !isRedacted,
          missionLocked: status === 'locked',
        };
      }),
    };
  });

  const prereqs = extractPrerequisiteLinks(sectorsFixture);
  assert.equal(prereqs.length, 57);

  const jointOps = extractJointOpLinks(sectorsFixture);
  assert.equal(jointOps.length, 7);
  // N06 and N17 are conquered in fixture; N11, N13, N15 are locked
  const satisfiedJoint = jointOps.filter((j) => j.satisfied);
  assert.equal(satisfiedJoint.length, 3);

  const arsenalLinks = extractArsenalReadinessLinks(sectorsFixture);
  assert.equal(arsenalLinks.length, 6);
  // User solved 2 Arsenal drills -> N06 (1) & N11 (2) satisfied; N18(3), N21(4), N26(5), N29(6) unsatisfied
  assert.equal(arsenalLinks.filter((a) => a.satisfied).length, 2);

  const byId = new Map(sectorsFixture.map((s) => [s.id, s]));
  assert.equal(getDivisionBossState(byId.get('ARSENAL')!), 'none');
  assert.equal(getDivisionBossState(byId.get('N00')!), 'conquered');
  assert.equal(getDivisionBossState(byId.get('N01')!), 'decrypted');
  assert.equal(getDivisionBossState(byId.get('N02')!), 'redacted');
  assert.equal(getDivisionBossState(byId.get('N04')!), 'locked');

  assert.equal(isSectorInHiddenVault(byId.get('V01'), false), true);
  assert.equal(isSectorInHiddenVault(byId.get('V01'), true), false);
  assert.equal(isSectorInHiddenVault(byId.get('N01'), false), false);
});
