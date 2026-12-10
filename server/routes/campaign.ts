import { Router } from 'express';
import { getDb } from '../db.ts';
import { AuthenticatedRequest, requireAdmin, requireAuth } from '../middleware/auth.ts';
import { getBattleTier } from '../utils/battleTiers.ts';

const router = Router();

interface RankBracket {
  title: string;
  minXp: number;
}

const TACTICAL_RANKS: RankBracket[] = [
  { title: 'RECRUIT', minXp: 0 },
  { title: 'CORPORAL', minXp: 250 },
  { title: 'SERGEANT', minXp: 600 },
  { title: 'CAPTAIN', minXp: 1100 },
  { title: 'MAJOR', minXp: 1800 },
  { title: 'COMMANDER', minXp: 2700 },
  { title: 'FIELD MARSHAL', minXp: 4000 },
];

function computeTacticalRank(xp: number): {
  rankTitle: string;
  nextRankTitle: string | null;
  nextRankXp: number | null;
} {
  let current = TACTICAL_RANKS[0];
  let next: RankBracket | null = TACTICAL_RANKS[1];

  for (let i = 0; i < TACTICAL_RANKS.length; i++) {
    if (xp >= TACTICAL_RANKS[i].minXp) {
      current = TACTICAL_RANKS[i];
      next = TACTICAL_RANKS[i + 1] ?? null;
    }
  }

  return {
    rankTitle: current.title,
    nextRankTitle: next ? next.title : null,
    nextRankXp: next ? next.minXp : null,
  };
}

function safeJsonArray<T>(raw: string | null | undefined): T[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

router.get('/campaign', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const db = getDb();

  const sectorRows = db
    .prepare('SELECT * FROM campaign_sectors ORDER BY order_index ASC')
    .all() as unknown as Array<{
    id: string;
    code: string;
    order_index: number;
    title: string;
    subtitle: string;
    codename: string;
    story_brief: string;
    topics_json: string;
    prerequisites_json: string;
    is_skippable: number;
    is_mandatory: number;
    map_x: number;
    map_y: number;
    badge_title: string;
    theme_color: string;
  }>;

  const missionRows = db
    .prepare(
      `SELECT m.*, p.title AS problem_title, p.difficulty AS problem_difficulty,
              p.problem_rating AS problem_rating, p.battle_tier AS battle_tier,
              p.complexity_constraint AS complexity_constraint
       FROM campaign_missions m
       JOIN problems p ON p.id = m.problem_id
       ORDER BY m.order_index ASC`
    )
    .all() as unknown as Array<{
    id: string;
    sector_id: string;
    problem_id: string;
    order_index: number;
    mission_type: 'main' | 'side_quest' | 'boss';
    codename: string;
    story_hook: string;
    xp_reward: number;
    problem_title: string;
    problem_difficulty: string;
    problem_rating: number | null;
    battle_tier: string | null;
    complexity_constraint: string | null;
  }>;

  const solvedRows = db
    .prepare(
      `SELECT DISTINCT problem_id
       FROM submissions
       WHERE user_id = ? AND verdict = 'ACCEPTED'`
    )
    .all(userId) as unknown as Array<{ problem_id: string }>;
  const solvedSet = new Set(solvedRows.map((r) => r.problem_id));

  const attemptedRows = db
    .prepare(
      `SELECT DISTINCT problem_id
       FROM submissions
       WHERE user_id = ? AND verdict != 'ACCEPTED'`
    )
    .all(userId) as unknown as Array<{ problem_id: string }>;
  const attemptedSet = new Set(attemptedRows.map((r) => r.problem_id));

  const skipRows = db
    .prepare('SELECT sector_id FROM user_campaign_skips WHERE user_id = ?')
    .all(userId) as unknown as Array<{ sector_id: string }>;
  const skippedSet = new Set(skipRows.map((r) => r.sector_id));

  const missionsBySector = new Map<string, typeof missionRows>();
  for (const m of missionRows) {
    const arr = missionsBySector.get(m.sector_id) || [];
    arr.push(m);
    missionsBySector.set(m.sector_id, arr);
  }

  const sectorStatusMap = new Map<string, 'locked' | 'unlocked' | 'conquered' | 'skipped' | 'recon'>();
  let totalXp = 0;
  let conqueredSectors = 0;
  let solvedMissions = 0;
  let totalMissions = 0;

  const sectors = sectorRows.map((s) => {
    const prerequisites = safeJsonArray<string>(s.prerequisites_json);
    const topics = safeJsonArray<string>(s.topics_json);
    const rawMissions = missionsBySector.get(s.id) || [];

    const missions = rawMissions.map((m) => {
      const isSolved = solvedSet.has(m.problem_id);
      const isAttempted = !isSolved && attemptedSet.has(m.problem_id);
      const missionStatus: 'solved' | 'attempted' | 'unsolved' = isSolved
        ? 'solved'
        : isAttempted
          ? 'attempted'
          : 'unsolved';

      totalMissions++;
      if (isSolved) {
        solvedMissions++;
        totalXp += m.xp_reward;
      }

      const rating = m.problem_rating ?? 1000;
      const tier = m.battle_tier || getBattleTier(rating).name;

      return {
        id: m.id,
        sectorId: m.sector_id,
        problemId: m.problem_id,
        problemTitle: m.problem_title,
        problemDifficulty: m.problem_difficulty,
        problemRating: rating,
        battleTier: tier,
        complexityConstraint: m.complexity_constraint,
        orderIndex: m.order_index,
        missionType: m.mission_type,
        codename: m.codename,
        storyHook: m.story_hook,
        xpReward: m.xp_reward,
        status: missionStatus,
      };
    });

    const prereqsSatisfied = prerequisites.every((preId) => {
      const preStatus = sectorStatusMap.get(preId);
      return preStatus === 'conquered' || preStatus === 'skipped';
    });

    const mainOps = missions.filter((m) => m.missionType === 'main' || m.missionType === 'boss');
    const mainSolvedCount = mainOps.filter((m) => m.status === 'solved').length;
    const isSkipped = Boolean(s.is_skippable) && skippedSet.has(s.id);

    let status: 'locked' | 'unlocked' | 'conquered' | 'skipped' | 'recon' = 'locked';
    if (prereqsSatisfied) {
      if (mainOps.length > 0 && mainSolvedCount === mainOps.length) {
        status = 'conquered';
        conqueredSectors++;
      } else if (isSkipped) {
        status = 'skipped';
      } else if (missions.length === 0) {
        status = 'recon';
      } else {
        status = 'unlocked';
      }
    }

    sectorStatusMap.set(s.id, status);

    return {
      id: s.id,
      code: s.code,
      orderIndex: s.order_index,
      title: s.title,
      subtitle: s.subtitle,
      codename: s.codename,
      storyBrief: s.story_brief,
      topics,
      prerequisites,
      isSkippable: Boolean(s.is_skippable),
      isMandatory: Boolean(s.is_mandatory),
      isSkipped,
      mapX: s.map_x,
      mapY: s.map_y,
      badgeTitle: s.badge_title,
      themeColor: s.theme_color,
      status,
      mainTotal: mainOps.length,
      mainSolved: mainSolvedCount,
      missions,
    };
  });

  const rankMeta = computeTacticalRank(totalXp);

  return res.json({
    sectors,
    summary: {
      totalXp,
      rankTitle: rankMeta.rankTitle,
      nextRankTitle: rankMeta.nextRankTitle,
      nextRankXp: rankMeta.nextRankXp,
      conqueredSectors,
      totalSectors: sectors.length,
      solvedMissions,
      totalMissions,
    },
  });
});

router.post('/campaign/sectors/:id/skip', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const sectorId = String(req.params.id);
  const db = getDb();

  const sector = db
    .prepare('SELECT id, is_skippable FROM campaign_sectors WHERE id = ?')
    .get(sectorId) as { id: string; is_skippable: number } | undefined;

  if (!sector) {
    return res.status(404).json({ error: 'Campaign sector not found' });
  }
  if (!sector.is_skippable) {
    return res.status(400).json({ error: 'This sector is mandatory and cannot be skipped.' });
  }

  const existing = db
    .prepare('SELECT 1 FROM user_campaign_skips WHERE user_id = ? AND sector_id = ?')
    .get(userId, sectorId);

  const requestedSkip =
    typeof req.body?.skip === 'boolean' ? Boolean(req.body.skip) : !Boolean(existing);

  if (requestedSkip) {
    db.prepare(
      `INSERT OR IGNORE INTO user_campaign_skips (user_id, sector_id, skipped_at)
       VALUES (?, ?, ?)`
    ).run(userId, sectorId, new Date().toISOString());
  } else {
    db.prepare('DELETE FROM user_campaign_skips WHERE user_id = ? AND sector_id = ?').run(
      userId,
      sectorId
    );
  }

  return res.json({ ok: true, skipped: requestedSkip });
});

router.post('/admin/campaign/sectors/:id/missions', requireAdmin, (req: AuthenticatedRequest, res) => {
  const sectorId = String(req.params.id);
  const problemId = String(req.body?.problemId || '').trim();
  const missionTypeRaw = String(req.body?.missionType || 'main');
  const missionType: 'main' | 'side_quest' | 'boss' =
    missionTypeRaw === 'side_quest' || missionTypeRaw === 'boss' ? missionTypeRaw : 'main';
  const codename = String(req.body?.codename || '').trim();
  const storyHook = String(req.body?.storyHook || '').trim() || 'Squad deployment mission attached by Command.';
  const xpReward = Math.max(25, Math.min(2000, Number(req.body?.xpReward) || 150));

  if (!problemId) {
    return res.status(400).json({ error: 'problemId is required' });
  }

  const db = getDb();
  const sector = db.prepare('SELECT id FROM campaign_sectors WHERE id = ?').get(sectorId);
  if (!sector) {
    return res.status(404).json({ error: 'Campaign sector not found' });
  }

  const problem = db
    .prepare('SELECT id, title FROM problems WHERE id = ?')
    .get(problemId) as { id: string; title: string } | undefined;
  if (!problem) {
    return res.status(404).json({ error: 'Problem not found' });
  }

  const existing = db
    .prepare('SELECT id, order_index FROM campaign_missions WHERE sector_id = ? AND problem_id = ?')
    .get(sectorId, problemId) as { id: string; order_index: number } | undefined;

  const finalCodename = codename || problem.title;
  if (existing) {
    db.prepare(
      `UPDATE campaign_missions
       SET mission_type = ?, codename = ?, story_hook = ?, xp_reward = ?
       WHERE id = ?`
    ).run(missionType, finalCodename, storyHook, xpReward, existing.id);

    const updated = db.prepare('SELECT * FROM campaign_missions WHERE id = ?').get(existing.id);
    return res.status(201).json({ mission: updated });
  }

  const countRow = db
    .prepare('SELECT COALESCE(MAX(order_index), -1) + 1 AS next_idx FROM campaign_missions WHERE sector_id = ?')
    .get(sectorId) as { next_idx: number };

  const id = `mis-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  db.prepare(
    `INSERT INTO campaign_missions (id, sector_id, problem_id, order_index, mission_type, codename, story_hook, xp_reward)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, sectorId, problemId, countRow.next_idx, missionType, finalCodename, storyHook, xpReward);

  const inserted = db.prepare('SELECT * FROM campaign_missions WHERE id = ?').get(id);
  return res.status(201).json({ mission: inserted });
});

router.delete(
  '/admin/campaign/sectors/:id/missions/:problemId',
  requireAdmin,
  (req: AuthenticatedRequest, res) => {
    const sectorId = String(req.params.id);
    const problemId = String(req.params.problemId);
    const db = getDb();

    db.prepare('DELETE FROM campaign_missions WHERE sector_id = ? AND problem_id = ?').run(
      sectorId,
      problemId
    );
    return res.json({ ok: true });
  }
);

export default router;
