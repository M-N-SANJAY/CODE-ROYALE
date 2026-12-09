import { Router } from 'express';
import { getDb } from '../db.ts';
import { AuthenticatedRequest, recordAuditLog, requireAdmin, requireAuth } from '../middleware/auth.ts';
import { computeContestStatus } from '../utils/contestStatus.ts';

const router = Router();

interface ContestRow {
  id: string;
  title: string;
  description: string;
  access_code: string;
  is_private: number;
  start_time: string;
  end_time: string;
  duration_minutes: number;
  status_override: string | null;
  anti_cheat_strictness: 'standard' | 'strict' | 'extreme';
  allow_paste: number;
  max_tab_switches_allowed: number;
  created_by: string;
  created_at: string;
}

function hydrateContest(row: ContestRow, includeAccessCode: boolean) {
  const db = getDb();
  const problems = db
    .prepare(
      `SELECT cp.problem_id, cp.points, cp.order_index, p.title, p.difficulty
       FROM contest_problems cp
       JOIN problems p ON p.id = cp.problem_id
       WHERE cp.contest_id = ?
       ORDER BY cp.order_index ASC`
    )
    .all(row.id) as unknown as Array<{
    problem_id: string;
    points: number;
    order_index: number;
    title: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
  }>;

  const regs = db
    .prepare('SELECT user_id FROM contest_registrations WHERE contest_id = ?')
    .all(row.id) as unknown as Array<{ user_id: string }>;

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    accessCode: includeAccessCode ? row.access_code : '',
    isPrivate: !!row.is_private,
    startTime: row.start_time,
    endTime: row.end_time,
    durationMinutes: row.duration_minutes,
    status: computeContestStatus({
      startTime: row.start_time,
      endTime: row.end_time,
      statusOverride: row.status_override,
    }),
    statusOverride: (row.status_override as 'UPCOMING' | 'LIVE' | 'ENDED' | null) || null,
    problems: problems.map((p) => ({
      problemId: p.problem_id,
      points: p.points,
      title: p.title,
      difficulty: p.difficulty,
      orderIndex: p.order_index,
    })),
    antiCheatStrictness: row.anti_cheat_strictness,
    allowPaste: !!row.allow_paste,
    maxTabSwitchesAllowed: row.max_tab_switches_allowed,
    createdBy: row.created_by,
    registeredUserIds: regs.map((r) => r.user_id),
    participantCount: regs.length,
    createdAt: row.created_at,
  };
}

function computeCheatRisk(events: Array<{ type: string }>): number {
  let score = 0;
  const tabSwitches = events.filter((e) => e.type === 'TAB_SWITCH').length;
  const fsExits = events.filter((e) => e.type === 'FULLSCREEN_EXIT').length;
  const pasteDrops = events.filter((e) => e.type === 'PASTE_DROP').length;
  const devtools = events.filter((e) => e.type === 'DEVTOOLS_OPEN').length;
  if (tabSwitches > 0) score += Math.min(45, tabSwitches * 15);
  if (fsExits > 0) score += Math.min(30, fsExits * 15);
  if (pasteDrops > 0) score += Math.min(50, pasteDrops * 25);
  if (devtools > 0) score += 40;
  return Math.min(100, score);
}

router.get('/contests', (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const isAdmin = req.user?.role === 'admin' || req.user?.role === 'owner';
  const rows = db.prepare('SELECT * FROM contests ORDER BY start_time DESC').all() as unknown as ContestRow[];
  res.json({ contests: rows.map((r) => hydrateContest(r, isAdmin)) });
});

router.get('/contests/:id', (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const isAdmin = req.user?.role === 'admin' || req.user?.role === 'owner';
  const row = db.prepare('SELECT * FROM contests WHERE id = ?').get(String(req.params.id)) as ContestRow | undefined;
  if (!row) {
    res.status(404).json({ error: 'Contest not found.' });
    return;
  }
  res.json({ contest: hydrateContest(row, isAdmin) });
});

router.post('/admin/contests', requireAdmin, (req: AuthenticatedRequest, res) => {
  const body = req.body as {
    title?: string;
    description?: string;
    accessCode?: string;
    isPrivate?: boolean;
    startTime?: string;
    endTime?: string;
    durationMinutes?: number;
    statusOverride?: 'UPCOMING' | 'LIVE' | 'ENDED' | null;
    antiCheatStrictness?: 'standard' | 'strict' | 'extreme';
    allowPaste?: boolean;
    maxTabSwitchesAllowed?: number;
    problems?: Array<{ problemId: string; points: number }>;
  };

  if (!body.title?.trim()) {
    res.status(400).json({ error: 'Contest title is required.' });
    return;
  }

  const db = getDb();
  const id = `contest-${Date.now()}`;
  const now = new Date();
  const startIso = body.startTime ? new Date(body.startTime).toISOString() : now.toISOString();
  const durationMinutes = Math.max(5, Number(body.durationMinutes) || 90);
  const endIso = body.endTime
    ? new Date(body.endTime).toISOString()
    : new Date(new Date(startIso).getTime() + durationMinutes * 60 * 1000).toISOString();

  const strictness = body.antiCheatStrictness || 'strict';
  const allowPaste = body.allowPaste !== undefined ? (body.allowPaste ? 1 : 0) : strictness === 'standard' ? 1 : 0;
  const maxTabs =
    body.maxTabSwitchesAllowed ?? (strictness === 'extreme' ? 1 : strictness === 'strict' ? 3 : 5);

  db.prepare(
    `INSERT INTO contests (
      id, title, description, access_code, is_private, start_time, end_time,
      duration_minutes, status_override, anti_cheat_strictness, allow_paste,
      max_tab_switches_allowed, created_by, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    body.title.trim(),
    body.description || '',
    (body.accessCode || '').trim().toUpperCase(),
    body.isPrivate ? 1 : 0,
    startIso,
    endIso,
    durationMinutes,
    body.statusOverride || null,
    strictness,
    allowPaste,
    maxTabs,
    req.user!.id,
    now.toISOString()
  );

  const insertCp = db.prepare(
    'INSERT INTO contest_problems (contest_id, problem_id, points, order_index) VALUES (?, ?, ?, ?)'
  );
  (body.problems || []).forEach((cp, idx) => {
    insertCp.run(id, cp.problemId, Math.max(1, Number(cp.points) || 5), idx);
  });

  db.prepare(
    'INSERT OR IGNORE INTO contest_registrations (contest_id, user_id, joined_at, is_disqualified) VALUES (?, ?, ?, 0)'
  ).run(id, req.user!.id, now.toISOString());

  recordAuditLog({
    actorId: req.user!.id,
    actorUsername: req.user!.username,
    actorRole: req.user!.role,
    action: 'CREATED_CONTEST',
    targetId: id,
    targetType: 'contest',
    details: `Created contest: ${body.title.trim()} (${durationMinutes} mins)`,
  });

  const created = db.prepare('SELECT * FROM contests WHERE id = ?').get(id) as unknown as ContestRow;
  res.status(201).json({ contest: hydrateContest(created, true) });
});

router.put('/admin/contests/:id', requireAdmin, (req: AuthenticatedRequest, res) => {
  const id = String(req.params.id);
  const db = getDb();
  const existing = db.prepare('SELECT * FROM contests WHERE id = ?').get(id) as ContestRow | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Contest not found.' });
    return;
  }

  const body = req.body as Partial<{
    title: string;
    description: string;
    accessCode: string;
    isPrivate: boolean;
    startTime: string;
    endTime: string;
    durationMinutes: number;
    statusOverride: 'UPCOMING' | 'LIVE' | 'ENDED' | null;
    antiCheatStrictness: 'standard' | 'strict' | 'extreme';
    allowPaste: boolean;
    maxTabSwitchesAllowed: number;
    problems: Array<{ problemId: string; points: number }>;
  }>;

  const startIso = body.startTime ? new Date(body.startTime).toISOString() : existing.start_time;
  const durationMinutes =
    body.durationMinutes !== undefined ? Math.max(5, Number(body.durationMinutes)) : existing.duration_minutes;
  const endIso = body.endTime
    ? new Date(body.endTime).toISOString()
    : body.startTime || body.durationMinutes !== undefined
    ? new Date(new Date(startIso).getTime() + durationMinutes * 60 * 1000).toISOString()
    : existing.end_time;

  const strictness = body.antiCheatStrictness ?? existing.anti_cheat_strictness;

  db.prepare(
    `UPDATE contests SET
      title = ?, description = ?, access_code = ?, is_private = ?,
      start_time = ?, end_time = ?, duration_minutes = ?, status_override = ?,
      anti_cheat_strictness = ?, allow_paste = ?, max_tab_switches_allowed = ?
     WHERE id = ?`
  ).run(
    body.title?.trim() ?? existing.title,
    body.description ?? existing.description,
    body.accessCode !== undefined ? body.accessCode.trim().toUpperCase() : existing.access_code,
    body.isPrivate !== undefined ? (body.isPrivate ? 1 : 0) : existing.is_private,
    startIso,
    endIso,
    durationMinutes,
    body.statusOverride !== undefined ? body.statusOverride : existing.status_override,
    strictness,
    body.allowPaste !== undefined ? (body.allowPaste ? 1 : 0) : existing.allow_paste,
    body.maxTabSwitchesAllowed ?? existing.max_tab_switches_allowed,
    id
  );

  if (Array.isArray(body.problems)) {
    db.prepare('DELETE FROM contest_problems WHERE contest_id = ?').run(id);
    const ins = db.prepare(
      'INSERT INTO contest_problems (contest_id, problem_id, points, order_index) VALUES (?, ?, ?, ?)'
    );
    body.problems.forEach((cp, idx) => {
      ins.run(id, cp.problemId, Math.max(1, Number(cp.points) || 5), idx);
    });
  }

  recordAuditLog({
    actorId: req.user!.id,
    actorUsername: req.user!.username,
    actorRole: req.user!.role,
    action: 'UPDATED_CONTEST',
    targetId: id,
    targetType: 'contest',
    details: `Updated contest: ${body.title?.trim() ?? existing.title}`,
  });

  const updated = db.prepare('SELECT * FROM contests WHERE id = ?').get(id) as unknown as ContestRow;
  res.json({ contest: hydrateContest(updated, true) });
});

router.delete('/admin/contests/:id', requireAdmin, (req: AuthenticatedRequest, res) => {
  const id = String(req.params.id);
  const db = getDb();
  const existing = db.prepare('SELECT title FROM contests WHERE id = ?').get(id) as { title: string } | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Contest not found.' });
    return;
  }

  db.prepare('DELETE FROM contests WHERE id = ?').run(id);
  recordAuditLog({
    actorId: req.user!.id,
    actorUsername: req.user!.username,
    actorRole: req.user!.role,
    action: 'DELETED_CONTEST',
    targetId: id,
    targetType: 'contest',
    details: `Deleted contest: ${existing.title}`,
  });
  res.json({ ok: true });
});

router.post('/contests/:id/join', requireAuth, (req: AuthenticatedRequest, res) => {
  const contestId = String(req.params.id);
  const { accessCode } = req.body as { accessCode?: string };
  const db = getDb();
  const contest = db.prepare('SELECT * FROM contests WHERE id = ?').get(contestId) as ContestRow | undefined;

  if (!contest) {
    res.status(404).json({ error: 'Contest not found.' });
    return;
  }

  const user = req.user!;
  const isAdmin = user.role === 'admin' || user.role === 'owner';

  if (contest.is_private && !isAdmin) {
    const already = db
      .prepare('SELECT user_id FROM contest_registrations WHERE contest_id = ? AND user_id = ?')
      .get(contestId, user.id);
    if (!already && contest.access_code.trim().toUpperCase() !== (accessCode || '').trim().toUpperCase()) {
      res.status(403).json({ error: 'Invalid Contest Access PIN / Code. Please check with your Admin.' });
      return;
    }
  }

  db.prepare(
    'INSERT OR IGNORE INTO contest_registrations (contest_id, user_id, joined_at, is_disqualified) VALUES (?, ?, ?, 0)'
  ).run(contestId, user.id, new Date().toISOString());

  res.json({ success: true, message: 'Access granted! Welcome to the contest arena.' });
});

router.get('/contests/:id/standings', (req, res) => {
  const contestId = String(req.params.id);
  const db = getDb();
  const contest = db.prepare('SELECT * FROM contests WHERE id = ?').get(contestId) as ContestRow | undefined;
  if (!contest) {
    res.status(404).json({ error: 'Contest not found.' });
    return;
  }

  const contestProbs = db
    .prepare('SELECT problem_id, points FROM contest_problems WHERE contest_id = ? ORDER BY order_index ASC')
    .all(contestId) as unknown as Array<{ problem_id: string; points: number }>;

  const regs = db
    .prepare(
      `SELECT cr.user_id, cr.is_disqualified, cr.dq_reason, u.username, u.country, u.avatar
       FROM contest_registrations cr
       JOIN users u ON u.id = cr.user_id
       WHERE cr.contest_id = ?`
    )
    .all(contestId) as unknown as Array<{
    user_id: string;
    is_disqualified: number;
    dq_reason: string | null;
    username: string;
    country: string;
    avatar: string;
  }>;

  const subs = db
    .prepare(
      `SELECT user_id, problem_id, verdict, submitted_at
       FROM submissions
       WHERE contest_id = ?
       ORDER BY submitted_at ASC`
    )
    .all(contestId) as unknown as Array<{
    user_id: string;
    problem_id: string;
    verdict: string;
    submitted_at: string;
  }>;

  const events = db
    .prepare('SELECT user_id, type FROM anti_cheat_events WHERE contest_id = ?')
    .all(contestId) as unknown as Array<{ user_id: string; type: string }>;

  const startMs = new Date(contest.start_time).getTime();
  const pointsMap = new Map(contestProbs.map((p) => [p.problem_id, p.points]));

  const standings = regs.map((r) => {
    const userSubs = subs.filter((s) => s.user_id === r.user_id);
    const userEvents = events.filter((e) => e.user_id === r.user_id);
    const problemScores: Record<
      string,
      { problemId: string; isSolved: boolean; solvedTimeMinutes: number; attempts: number; points: number }
    > = {};

    let totalScore = 0;
    let totalPenaltyTime = 0;

    for (const cp of contestProbs) {
      const pSubs = userSubs.filter((s) => s.problem_id === cp.problem_id);
      let attempts = 0;
      let isSolved = false;
      let solvedTimeMinutes = 0;

      for (const s of pSubs) {
        if (isSolved) break;
        attempts++;
        if (s.verdict === 'ACCEPTED') {
          isSolved = true;
          const diffMins = Math.max(1, Math.round((new Date(s.submitted_at).getTime() - startMs) / 60000));
          solvedTimeMinutes = diffMins;
        }
      }

      const pts = isSolved ? pointsMap.get(cp.problem_id) || cp.points : 0;
      if (isSolved && !r.is_disqualified) {
        totalScore += pts;
        totalPenaltyTime += solvedTimeMinutes + Math.max(0, attempts - 1) * 5;
      }

      problemScores[cp.problem_id] = {
        problemId: cp.problem_id,
        isSolved,
        solvedTimeMinutes,
        attempts,
        points: cp.points,
      };
    }

    const isDq = !!r.is_disqualified;
    return {
      rank: 0,
      userId: r.user_id,
      username: r.username,
      country: r.country,
      avatar: r.avatar,
      totalScore: isDq ? 0 : totalScore,
      totalPenaltyTime: isDq ? 9999 : totalPenaltyTime,
      problemScores,
      isDisqualified: isDq,
      dqReason: r.dq_reason || undefined,
      cheatRiskScore: isDq ? 100 : computeCheatRisk(userEvents),
      violationsCount: userEvents.length,
    };
  });

  standings.sort((a, b) => {
    if (a.isDisqualified && !b.isDisqualified) return 1;
    if (!a.isDisqualified && b.isDisqualified) return -1;
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    return a.totalPenaltyTime - b.totalPenaltyTime;
  });

  standings.forEach((s, idx) => {
    s.rank = idx + 1;
  });

  res.json({ standings });
});

router.post('/admin/contests/:id/disqualify', requireAdmin, (req: AuthenticatedRequest, res) => {
  const contestId = String(req.params.id);
  const { userId, reason } = req.body as { userId?: string; reason?: string };
  if (!userId) {
    res.status(400).json({ error: 'userId is required.' });
    return;
  }

  const db = getDb();
  db.prepare(
    `INSERT INTO contest_registrations (contest_id, user_id, joined_at, is_disqualified, dq_reason)
     VALUES (?, ?, ?, 1, ?)
     ON CONFLICT(contest_id, user_id) DO UPDATE SET is_disqualified = 1, dq_reason = excluded.dq_reason`
  ).run(contestId, userId, new Date().toISOString(), reason || 'Disqualified by administrator');

  recordAuditLog({
    actorId: req.user!.id,
    actorUsername: req.user!.username,
    actorRole: req.user!.role,
    action: 'DISQUALIFIED_PARTICIPANT',
    targetId: userId,
    targetType: 'anti_cheat',
    details: `Disqualified ${userId} from contest ${contestId}. Reason: ${reason || 'Violation'}`,
  });

  res.json({ ok: true });
});

router.post('/admin/contests/:id/pardon', requireAdmin, (req: AuthenticatedRequest, res) => {
  const contestId = String(req.params.id);
  const { userId } = req.body as { userId?: string };
  if (!userId) {
    res.status(400).json({ error: 'userId is required.' });
    return;
  }

  const db = getDb();
  db.prepare(
    'UPDATE contest_registrations SET is_disqualified = 0, dq_reason = NULL WHERE contest_id = ? AND user_id = ?'
  ).run(contestId, userId);
  db.prepare('DELETE FROM anti_cheat_events WHERE contest_id = ? AND user_id = ?').run(contestId, userId);

  recordAuditLog({
    actorId: req.user!.id,
    actorUsername: req.user!.username,
    actorRole: req.user!.role,
    action: 'PARDONED_PARTICIPANT',
    targetId: userId,
    targetType: 'anti_cheat',
    details: `Cleared violations and pardoned ${userId} in contest ${contestId}`,
  });

  res.json({ ok: true });
});

export default router;
