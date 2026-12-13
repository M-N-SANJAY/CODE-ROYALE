import { Router } from 'express';
import { getDb } from '../db.ts';
import { AuthenticatedRequest, requireAdmin, requireAuth } from '../middleware/auth.ts';
import { getBattleTier } from '../utils/battleTiers.ts';
import { AgentCaseFile } from '../warfareAgents.ts';

const router = Router();

interface RankBracket {
  title: string;
  minXp: number;
}

const TACTICAL_RANKS: RankBracket[] = [
  { title: 'RECRUIT', minXp: 0 },
  { title: 'PRIVATE FIRST CLASS', minXp: 250 },
  { title: 'CORPORAL', minXp: 600 },
  { title: 'SERGEANT', minXp: 1100 },
  { title: 'STAFF SERGEANT', minXp: 1750 },
  { title: 'LIEUTENANT', minXp: 2600 },
  { title: 'CAPTAIN', minXp: 3700 },
  { title: 'MAJOR', minXp: 5100 },
  { title: 'COLONEL', minXp: 6800 },
  { title: 'COMMANDER', minXp: 8800 },
  { title: 'FIELD MARSHAL', minXp: 11500 },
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

function safeJsonObject<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as T) : fallback;
  } catch {
    return fallback;
  }
}

interface SectorDbRow {
  id: string;
  code: string;
  order_index: number;
  tier: number;
  track: string;
  agent_name: string;
  agent_rank: string;
  title: string;
  subtitle: string;
  codename: string;
  story_brief: string;
  topics_json: string;
  prerequisites_json: string;
  is_skippable: number;
  is_mandatory: number;
  is_standalone: number;
  arsenal_required_count: number;
  map_x: number;
  map_y: number;
  badge_title: string;
  theme_color: string;
  case_file_json: string;
}

interface MissionDbRow {
  id: string;
  sector_id: string;
  problem_id: string | null;
  order_index: number;
  mission_type: 'main' | 'side_quest' | 'boss';
  codename: string;
  story_hook: string;
  xp_reward: number;
  required_sectors_json: string;
  is_boss_hidden: number;
  planned_title: string | null;
  planned_tags_json: string;
  planned_rating: number;
  problem_title: string | null;
  problem_difficulty: string | null;
  problem_rating: number | null;
  battle_tier: string | null;
  complexity_constraint: string | null;
  problem_tags_json: string | null;
}

router.get('/campaign', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const isPrivileged = req.user!.role === 'admin' || req.user!.role === 'owner';
  const db = getDb();

  const sectorRows = db
    .prepare('SELECT * FROM campaign_sectors ORDER BY order_index ASC')
    .all() as unknown as SectorDbRow[];

  const missionRows = db
    .prepare(
      `SELECT m.*,
              p.title AS problem_title,
              p.difficulty AS problem_difficulty,
              p.problem_rating AS problem_rating,
              p.battle_tier AS battle_tier,
              p.complexity_constraint AS complexity_constraint,
              p.tags_json AS problem_tags_json
       FROM campaign_missions m
       LEFT JOIN problems p ON p.id = m.problem_id
       ORDER BY m.order_index ASC`
    )
    .all() as unknown as MissionDbRow[];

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

  const missionsBySector = new Map<string, MissionDbRow[]>();
  for (const m of missionRows) {
    const arr = missionsBySector.get(m.sector_id) || [];
    arr.push(m);
    missionsBySector.set(m.sector_id, arr);
  }

  // Compute user's solved count in standalone ARSENAL proving grounds
  const arsenalMissions = missionsBySector.get('ARSENAL') || [];
  const arsenalSolvedProblemIds = new Set<string>();
  for (const am of arsenalMissions) {
    if (am.problem_id && solvedSet.has(am.problem_id)) {
      arsenalSolvedProblemIds.add(am.problem_id);
    }
  }
  const userArsenalSolved = arsenalSolvedProblemIds.size;

  const sectorById = new Map<string, SectorDbRow>();
  for (const s of sectorRows) {
    sectorById.set(s.id, s);
  }

  // Pass 1: evaluate sector unlock, cleared, conquest, skip, recon, and Arsenal gates
  type SectorStatus = 'locked' | 'unlocked' | 'cleared' | 'conquered' | 'skipped' | 'recon';
  const sectorStatusMap = new Map<string, SectorStatus>();
  const sectorLockMeta = new Map<
    string,
    {
      prereqsMet: boolean;
      arsenalLocked: boolean;
      arsenalMissing: number;
      lockReason: 'prerequisites' | 'arsenal' | 'both' | null;
      isSkipped: boolean;
      mainTotal: number;
      mainSolved: number;
      playableMainTotal: number;
      playableMainSolved: number;
      coreMainTotal: number;
      coreMainSolved: number;
      bossTotal: number;
      bossSolved: number;
      bossXpReward: number;
      allCoreMainsSolved: boolean;
    }
  >();

  // Evaluate campaign nodes in topological prerequisite order (order_index tie-breaker), then standalone ARSENAL last
  const nonStandalone = sectorRows.filter((s) => !s.is_standalone).sort((a, b) => a.order_index - b.order_index);
  const standaloneSectors = sectorRows.filter((s) => Boolean(s.is_standalone)).sort((a, b) => a.order_index - b.order_index);
  const nonStandaloneMap = new Map(nonStandalone.map((s) => [s.id, s]));
  const inDegree = new Map<string, number>();
  const dependents = new Map<string, string[]>();

  for (const s of nonStandalone) {
    const prereqs = safeJsonArray<string>(s.prerequisites_json).filter((id) => nonStandaloneMap.has(id));
    inDegree.set(s.id, prereqs.length);
    for (const p of prereqs) {
      const list = dependents.get(p) || [];
      list.push(s.id);
      dependents.set(p, list);
    }
  }

  const topoQueue = nonStandalone
    .filter((s) => (inDegree.get(s.id) || 0) === 0)
    .sort((a, b) => a.order_index - b.order_index);
  const orderedCampaign: SectorDbRow[] = [];
  const visitedTopo = new Set<string>();

  while (topoQueue.length > 0) {
    const cur = topoQueue.shift()!;
    if (visitedTopo.has(cur.id)) continue;
    visitedTopo.add(cur.id);
    orderedCampaign.push(cur);
    for (const depId of dependents.get(cur.id) || []) {
      const nextDeg = (inDegree.get(depId) || 0) - 1;
      inDegree.set(depId, nextDeg);
      if (nextDeg === 0) {
        const depRow = nonStandaloneMap.get(depId);
        if (depRow) {
          topoQueue.push(depRow);
          topoQueue.sort((a, b) => a.order_index - b.order_index);
        }
      }
    }
  }
  for (const s of nonStandalone) {
    if (!visitedTopo.has(s.id)) orderedCampaign.push(s);
  }
  const orderedForEval = [...orderedCampaign, ...standaloneSectors];

  for (const s of orderedForEval) {
    const rawMissions = missionsBySector.get(s.id) || [];
    const prerequisites = safeJsonArray<string>(s.prerequisites_json);

    const playableMainAndBoss = rawMissions.filter(
      (m) => m.problem_id && (m.mission_type === 'main' || m.mission_type === 'boss')
    );
    const allMainAndBoss = rawMissions.filter(
      (m) => m.mission_type === 'main' || m.mission_type === 'boss'
    );
    const playableCoreMains = rawMissions.filter(
      (m) =>
        m.problem_id &&
        m.mission_type === 'main' &&
        !m.is_boss_hidden &&
        safeJsonArray<string>(m.required_sectors_json).length === 0
    );
    const playableBosses = rawMissions.filter(
      (m) => m.problem_id && (m.mission_type === 'boss' || Boolean(m.is_boss_hidden))
    );

    const playableMainSolved = playableMainAndBoss.filter(
      (m) => m.problem_id && solvedSet.has(m.problem_id)
    ).length;
    const playableCoreMainSolved = playableCoreMains.filter(
      (m) => m.problem_id && solvedSet.has(m.problem_id)
    ).length;
    const playableBossSolved = playableBosses.filter(
      (m) => m.problem_id && solvedSet.has(m.problem_id)
    ).length;
    const bossXpReward = playableBosses.reduce((sum, m) => sum + (m.xp_reward || 0), 0);

    const allCoreMainsSolved = playableCoreMains.every(
      (m) => Boolean(m.problem_id && solvedSet.has(m.problem_id))
    );
    const allBossesSolved = playableBosses.every(
      (m) => Boolean(m.problem_id && solvedSet.has(m.problem_id))
    );
    const coreCleared =
      playableCoreMains.length > 0 && playableCoreMainSolved === playableCoreMains.length;
    const fullyConquered =
      (playableCoreMains.length > 0 || playableBosses.length > 0) &&
      allCoreMainsSolved &&
      allBossesSolved;

    const prereqsMet =
      Boolean(s.is_standalone) ||
      prerequisites.every((preId) => {
        const st = sectorStatusMap.get(preId);
        return st === 'cleared' || st === 'conquered' || st === 'skipped' || st === 'recon';
      });

    const arsenalMissing = s.is_standalone
      ? 0
      : Math.max(0, (s.arsenal_required_count || 0) - userArsenalSolved);
    const arsenalLocked = !s.is_standalone && (s.arsenal_required_count || 0) > 0 && arsenalMissing > 0;

    const lockReason: 'prerequisites' | 'arsenal' | 'both' | null =
      !prereqsMet && arsenalLocked
        ? 'both'
        : arsenalLocked
          ? 'arsenal'
          : !prereqsMet
            ? 'prerequisites'
            : null;

    const isSkipped = Boolean(s.is_skippable) && skippedSet.has(s.id);

    let status: SectorStatus = 'locked';
    if (s.is_standalone) {
      status = fullyConquered ? 'conquered' : 'unlocked';
    } else if (prereqsMet && !arsenalLocked) {
      if (fullyConquered) {
        status = 'conquered';
      } else if (coreCleared) {
        status = 'cleared';
      } else if (isSkipped) {
        status = 'skipped';
      } else if (rawMissions.every((m) => !m.problem_id)) {
        status = 'recon';
      } else {
        status = 'unlocked';
      }
    }

    sectorStatusMap.set(s.id, status);
    sectorLockMeta.set(s.id, {
      prereqsMet,
      arsenalLocked,
      arsenalMissing,
      lockReason,
      isSkipped,
      mainTotal: allMainAndBoss.length,
      mainSolved: playableMainSolved,
      playableMainTotal: playableMainAndBoss.length,
      playableMainSolved,
      coreMainTotal: playableCoreMains.length,
      coreMainSolved: playableCoreMainSolved,
      bossTotal: playableBosses.length,
      bossSolved: playableBossSolved,
      bossXpReward,
      allCoreMainsSolved,
    });
  }

  // Collect cross-agent reverse map: which missions in OTHER sectors each Agent unlocks
  const crossUnlocksByAgent = new Map<
    string,
    Array<{ sectorId: string; sectorCode: string; agentName: string; missionTitle: string; codename: string }>
  >();

  for (const m of missionRows) {
    const reqSectors = safeJsonArray<string>(m.required_sectors_json);
    if (reqSectors.length === 0) continue;
    const targetSector = sectorById.get(m.sector_id);
    if (!targetSector) continue;
    const isBoss = m.mission_type === 'boss' || !!m.is_boss_hidden;
    const displayTitle =
      isBoss && !isPrivileged
        ? 'Classified Final Operation'
        : m.planned_title || m.problem_title || m.codename;
    for (const reqId of reqSectors) {
      const list = crossUnlocksByAgent.get(reqId) || [];
      list.push({
        sectorId: targetSector.id,
        sectorCode: targetSector.code,
        agentName: targetSector.agent_name || targetSector.title,
        missionTitle: displayTitle,
        codename: m.codename,
      });
      crossUnlocksByAgent.set(reqId, list);
    }
  }

  // Pass 2: assemble response with strict boss redaction & cross-agent gates
  let totalXp = 0;
  let clearedSectors = 0;
  let conqueredSectors = 0;
  let totalCampaignSectors = 0;
  let solvedMissions = 0;
  let totalMissions = 0;
  let totalPlayableMissions = 0;

  // Deduplicate XP across distinct solved problems so shared problems count cleanly once
  const awardedXpProblems = new Set<string>();

  const sectors = sectorRows.map((s) => {
    const prerequisites = safeJsonArray<string>(s.prerequisites_json);
    const topics = safeJsonArray<string>(s.topics_json);
    const rawMissions = missionsBySector.get(s.id) || [];
    const status = sectorStatusMap.get(s.id) || 'locked';
    const meta = sectorLockMeta.get(s.id)!;

    if (!s.is_standalone && s.track !== 'BLACK_VAULT') {
      totalCampaignSectors++;
      if (status === 'conquered') conqueredSectors++;
      if (status === 'cleared' || status === 'conquered' || status === 'skipped') clearedSectors++;
    }

    const sectorLocked = status === 'locked';

    const missions = rawMissions.map((m) => {
      const isPlayable = Boolean(m.problem_id);
      const isSolved = Boolean(m.problem_id && solvedSet.has(m.problem_id));
      const isAttempted = Boolean(m.problem_id && !isSolved && attemptedSet.has(m.problem_id));
      const missionStatus: 'solved' | 'attempted' | 'unsolved' = isSolved
        ? 'solved'
        : isAttempted
          ? 'attempted'
          : 'unsolved';

      totalMissions++;
      if (isPlayable) totalPlayableMissions++;
      if (isSolved) {
        solvedMissions++;
        if (m.problem_id && !awardedXpProblems.has(m.problem_id)) {
          awardedXpProblems.add(m.problem_id);
          totalXp += s.is_standalone ? Math.min(55, Math.max(20, m.xp_reward)) : m.xp_reward;
        }
      }

      const requiredSectors = safeJsonArray<string>(m.required_sectors_json);
      const missingAgents = requiredSectors
        .filter((reqId) => sectorStatusMap.get(reqId) !== 'conquered')
        .map((reqId) => {
          const reqSec = sectorById.get(reqId);
          return {
            sectorId: reqId,
            code: reqSec?.code || reqId,
            agentName: reqSec?.agent_name || reqSec?.title || reqId,
          };
        });

      const isBoss = m.mission_type === 'boss' || Boolean(m.is_boss_hidden);
      const bossReady = meta.allCoreMainsSolved || isSolved;
      const isHiddenForPlayers = isBoss && (sectorLocked || !bossReady);
      const isRedacted = isHiddenForPlayers && !isPrivileged;

      if (isRedacted) {
        return {
          id: m.id,
          sectorId: m.sector_id,
          problemId: null,
          problemTitle: 'CLASSIFIED FINAL OPERATION',
          problemDifficulty: null,
          problemRating: null,
          battleTier: null,
          complexityConstraint: null,
          tags: [] as string[],
          orderIndex: m.order_index,
          missionType: m.mission_type,
          codename: '████████ [REDACTED]',
          storyHook:
            sectorLocked
              ? 'Breach sector prerequisites to initiate decryption of this classified Boss operation.'
              : 'Clear every primary sector operation to decrypt final Boss intelligence.',
          xpReward: 0,
          status: 'unsolved' as const,
          requiredSectors: [] as string[],
          missingAgents: [] as Array<{ sectorId: string; code: string; agentName: string }>,
          isBossHidden: true,
          isBossHiddenForPlayers: true,
          isRedacted: true,
          isPlayable: false,
          missionLocked: true,
        };
      }

      const rating = m.problem_rating ?? m.planned_rating ?? 1200;
      const tier = m.battle_tier || getBattleTier(rating).name;
      const tags = safeJsonArray<string>(m.problem_tags_json || m.planned_tags_json);
      const effectiveXp = s.is_standalone ? Math.min(55, Math.max(20, m.xp_reward)) : m.xp_reward;

      return {
        id: m.id,
        sectorId: m.sector_id,
        problemId: m.problem_id,
        problemTitle: m.planned_title || m.problem_title || m.codename,
        problemDifficulty: (m.problem_difficulty as 'Easy' | 'Medium' | 'Hard') || 'Medium',
        problemRating: rating,
        battleTier: tier,
        complexityConstraint: m.complexity_constraint || null,
        tags,
        orderIndex: m.order_index,
        missionType: m.mission_type,
        codename: m.codename,
        storyHook: m.story_hook,
        xpReward: effectiveXp,
        status: missionStatus,
        requiredSectors,
        missingAgents,
        isBossHidden: isBoss,
        isBossHiddenForPlayers: isHiddenForPlayers,
        isRedacted: false,
        isPlayable,
        missionLocked: isPrivileged ? false : sectorLocked || missingAgents.length > 0,
      };
    });

    const fallbackCaseFile: AgentCaseFile = {
      dossierCode: `DOSSIER // ${s.code}`,
      callsign: (s.agent_name || s.codename).toUpperCase(),
      rank: s.agent_rank || 'AGENT',
      division: s.track,
      roleSummary: s.story_brief,
      powers: topics,
      scopeTopics: topics,
      complexityProfile: [],
      doctrine: [],
    };
    const caseFile = safeJsonObject<AgentCaseFile>(s.case_file_json, fallbackCaseFile);

    return {
      id: s.id,
      code: s.code,
      orderIndex: s.order_index,
      tier: s.tier ?? 1,
      track: s.track || 'FOUNDATION',
      agentName: s.agent_name || s.codename,
      agentRank: s.agent_rank || 'OPERATIVE',
      title: s.title,
      subtitle: s.subtitle,
      codename: s.codename,
      storyBrief: s.story_brief,
      topics,
      prerequisites,
      isSkippable: Boolean(s.is_skippable),
      isMandatory: Boolean(s.is_mandatory),
      isStandalone: Boolean(s.is_standalone),
      isSkipped: meta.isSkipped,
      arsenalRequiredCount: s.arsenal_required_count || 0,
      userArsenalSolved,
      arsenalMissing: meta.arsenalMissing,
      arsenalLocked: meta.arsenalLocked,
      lockReason: meta.lockReason,
      mapX: s.map_x,
      mapY: s.map_y,
      badgeTitle: s.badge_title,
      themeColor: s.theme_color,
      status,
      mainTotal: meta.mainTotal,
      mainSolved: meta.mainSolved,
      playableMainTotal: meta.playableMainTotal,
      playableMainSolved: meta.playableMainSolved,
      coreMainTotal: meta.coreMainTotal,
      coreMainSolved: meta.coreMainSolved,
      bossTotal: meta.bossTotal,
      bossSolved: meta.bossSolved,
      bossXpReward: meta.bossXpReward,
      caseFile,
      unlocksCrossMissions: crossUnlocksByAgent.get(s.id) || [],
      missions,
    };
  });

  // Find next upcoming Arsenal Stay-Sharp checkpoint
  const nextArsenalGate = sectors
    .filter((s) => !s.isStandalone && s.arsenalRequiredCount > userArsenalSolved)
    .sort((a, b) => a.arsenalRequiredCount - b.arsenalRequiredCount)[0];

  const rankMeta = computeTacticalRank(totalXp);

  return res.json({
    sectors,
    summary: {
      totalXp,
      rankTitle: rankMeta.rankTitle,
      nextRankTitle: rankMeta.nextRankTitle,
      nextRankXp: rankMeta.nextRankXp,
      conqueredSectors,
      clearedSectors,
      totalSectors: totalCampaignSectors,
      solvedMissions,
      totalMissions,
      totalPlayableMissions,
      arsenalSolved: userArsenalSolved,
      nextArsenalThreshold: nextArsenalGate?.arsenalRequiredCount ?? null,
      nextArsenalSectorCode: nextArsenalGate?.code ?? null,
      nextArsenalAgentName: nextArsenalGate?.agentName ?? null,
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
    return res.status(400).json({ error: 'This sector cannot be bypassed.' });
  }

  const existing = db
    .prepare('SELECT 1 FROM user_campaign_skips WHERE user_id = ? AND sector_id = ?')
    .get(userId, sectorId);

  const requestedSkip =
    typeof req.body?.skip === 'boolean' ? Boolean(req.body.skip) : !existing;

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
  const missionId = String(req.body?.missionId || '').trim();
  const problemId = String(req.body?.problemId || '').trim();
  const missionTypeRaw = String(req.body?.missionType || 'main');
  const missionType: 'main' | 'side_quest' | 'boss' =
    missionTypeRaw === 'side_quest' || missionTypeRaw === 'boss' ? missionTypeRaw : 'main';
  const codename = String(req.body?.codename || '').trim();
  const storyHook =
    String(req.body?.storyHook || '').trim() || 'Tactical engagement assigned by Command HQ.';
  const rawXp = Math.max(20, Math.min(2000, Number(req.body?.xpReward) || 150));
  const xpReward = sectorId === 'ARSENAL' ? Math.min(55, Math.max(20, rawXp)) : rawXp;
  const requiredSectors = Array.isArray(req.body?.requiredSectors)
    ? req.body.requiredSectors.map(String)
    : [];
  const isBossHidden = missionType === 'boss' || Boolean(req.body?.isBossHidden);

  if (!problemId) {
    return res.status(400).json({ error: 'problemId is required' });
  }

  const db = getDb();
  const sector = db.prepare('SELECT id FROM campaign_sectors WHERE id = ?').get(sectorId);
  if (!sector) {
    return res.status(404).json({ error: 'Campaign sector not found' });
  }

  const problem = db
    .prepare('SELECT id, title, problem_rating, tags_json FROM problems WHERE id = ?')
    .get(problemId) as
    | { id: string; title: string; problem_rating: number | null; tags_json: string | null }
    | undefined;
  if (!problem) {
    return res.status(404).json({ error: 'Problem not found' });
  }

  // Bind an existing planned mission slot if missionId is specified
  if (missionId) {
    const slot = db
      .prepare('SELECT id FROM campaign_missions WHERE id = ? AND sector_id = ?')
      .get(missionId, sectorId) as { id: string } | undefined;
    if (!slot) {
      return res.status(404).json({ error: 'Target cataloged mission slot not found in sector' });
    }
    db.prepare('UPDATE campaign_missions SET problem_id = ? WHERE id = ?').run(problemId, slot.id);
    const updated = db.prepare('SELECT * FROM campaign_missions WHERE id = ?').get(slot.id);
    return res.status(201).json({ mission: updated });
  }

  const existing = db
    .prepare('SELECT id FROM campaign_missions WHERE sector_id = ? AND problem_id = ?')
    .get(sectorId, problemId) as { id: string } | undefined;

  const finalCodename = codename || problem.title;
  if (existing) {
    db.prepare(
      `UPDATE campaign_missions
       SET mission_type = ?, codename = ?, story_hook = ?, xp_reward = ?,
           required_sectors_json = ?, is_boss_hidden = ?
       WHERE id = ?`
    ).run(
      missionType,
      finalCodename,
      storyHook,
      xpReward,
      JSON.stringify(requiredSectors),
      isBossHidden ? 1 : 0,
      existing.id
    );

    const updated = db.prepare('SELECT * FROM campaign_missions WHERE id = ?').get(existing.id);
    return res.status(201).json({ mission: updated });
  }

  const countRow = db
    .prepare('SELECT COALESCE(MAX(order_index), -1) + 1 AS next_idx FROM campaign_missions WHERE sector_id = ?')
    .get(sectorId) as { next_idx: number };

  const id = `mis-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  db.prepare(
    `INSERT INTO campaign_missions (
      id, sector_id, problem_id, order_index, mission_type, codename, story_hook,
      xp_reward, required_sectors_json, is_boss_hidden, planned_title, planned_tags_json, planned_rating
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    sectorId,
    problemId,
    countRow.next_idx,
    missionType,
    finalCodename,
    storyHook,
    xpReward,
    JSON.stringify(requiredSectors),
    isBossHidden ? 1 : 0,
    problem.title,
    problem.tags_json || '[]',
    problem.problem_rating ?? 1200
  );

  const inserted = db.prepare('SELECT * FROM campaign_missions WHERE id = ?').get(id);
  return res.status(201).json({ mission: inserted });
});

router.delete(
  '/admin/campaign/sectors/:id/missions/:missionOrProblemId',
  requireAdmin,
  (req: AuthenticatedRequest, res) => {
    const sectorId = String(req.params.id);
    const key = String(req.params.missionOrProblemId);
    const db = getDb();

    db.prepare(
      'DELETE FROM campaign_missions WHERE sector_id = ? AND (id = ? OR problem_id = ?)'
    ).run(sectorId, key, key);
    return res.json({ ok: true });
  }
);

export default router;
