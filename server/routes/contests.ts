import { Router } from 'express';
import { getDb } from '../db.ts';
import { AuthenticatedRequest, recordAuditLog, requireAdmin, requireAuth } from '../middleware/auth.ts';
import { Language } from '../types.ts';
import { computeContestStandings } from '../utils/contestStandings.ts';
import { computeContestStatus } from '../utils/contestStatus.ts';
import { finalizeContestRatings } from '../utils/ratingEngine.ts';

const router = Router();
const DEFAULT_LANGUAGES: Language[] = ['javascript', 'python', 'java', 'cpp'];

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
  penalty_minutes: number;
  allow_partial_scoring: number;
  is_rated: number;
  ratings_finalized: number;
  allowed_languages_json: string;
  created_by: string;
  created_at: string;
}

function hydrateContest(row: ContestRow, includeAccessCode: boolean) {
  const db = getDb();
  const problems = db
    .prepare(
      `SELECT cp.problem_id, cp.points, cp.order_index, p.title, p.difficulty, p.problem_type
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
    problem_type: string;
  }>;

  const regs = db
    .prepare('SELECT user_id FROM contest_registrations WHERE contest_id = ?')
    .all(row.id) as unknown as Array<{ user_id: string }>;

  let allowedLanguages: Language[] = DEFAULT_LANGUAGES;
  try {
    const parsed = JSON.parse(row.allowed_languages_json || '[]') as Language[];
    if (Array.isArray(parsed) && parsed.length > 0) allowedLanguages = parsed;
  } catch {
    allowedLanguages = DEFAULT_LANGUAGES;
  }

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
      problemType: p.problem_type,
      orderIndex: p.order_index,
    })),
    antiCheatStrictness: row.anti_cheat_strictness,
    allowPaste: !!row.allow_paste,
    maxTabSwitchesAllowed: row.max_tab_switches_allowed,
    penaltyMinutes: row.penalty_minutes ?? 5,
    allowPartialScoring: !!row.allow_partial_scoring,
    isRated: row.is_rated !== 0,
    ratingsFinalized: !!row.ratings_finalized,
    allowedLanguages,
    createdBy: row.created_by,
    registeredUserIds: regs.map((r) => r.user_id),
    participantCount: regs.length,
    createdAt: row.created_at,
  };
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
    penaltyMinutes?: number;
    allowPartialScoring?: boolean;
    isRated?: boolean;
    allowedLanguages?: Language[];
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
  const penaltyMinutes =
    body.penaltyMinutes !== undefined ? Math.max(0, Math.min(120, Number(body.penaltyMinutes) || 0)) : 5;
  const allowPartialScoring = body.allowPartialScoring ? 1 : 0;
  const isRated = body.isRated !== undefined ? (body.isRated ? 1 : 0) : 1;
  const allowedLangs =
    Array.isArray(body.allowedLanguages) && body.allowedLanguages.length > 0
      ? body.allowedLanguages
      : DEFAULT_LANGUAGES;

  db.prepare(
    `INSERT INTO contests (
      id, title, description, access_code, is_private, start_time, end_time,
      duration_minutes, status_override, anti_cheat_strictness, allow_paste,
      max_tab_switches_allowed, penalty_minutes, allow_partial_scoring, is_rated,
      ratings_finalized, allowed_languages_json, created_by, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?)`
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
    penaltyMinutes,
    allowPartialScoring,
    isRated,
    JSON.stringify(allowedLangs),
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
    details: `Created contest: ${body.title.trim()} (${durationMinutes}m, penalty ${penaltyMinutes}m, partial ${allowPartialScoring ? 'ON' : 'OFF'})`,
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
    penaltyMinutes: number;
    allowPartialScoring: boolean;
    isRated: boolean;
    allowedLanguages: Language[];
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
  const penaltyMinutes =
    body.penaltyMinutes !== undefined
      ? Math.max(0, Math.min(120, Number(body.penaltyMinutes) || 0))
      : existing.penalty_minutes;
  const allowPartialScoring =
    body.allowPartialScoring !== undefined ? (body.allowPartialScoring ? 1 : 0) : existing.allow_partial_scoring;
  const isRated = body.isRated !== undefined ? (body.isRated ? 1 : 0) : existing.is_rated;
  const allowedLangsJson =
    Array.isArray(body.allowedLanguages) && body.allowedLanguages.length > 0
      ? JSON.stringify(body.allowedLanguages)
      : existing.allowed_languages_json;

  db.prepare(
    `UPDATE contests SET
      title = ?, description = ?, access_code = ?, is_private = ?,
      start_time = ?, end_time = ?, duration_minutes = ?, status_override = ?,
      anti_cheat_strictness = ?, allow_paste = ?, max_tab_switches_allowed = ?,
      penalty_minutes = ?, allow_partial_scoring = ?, is_rated = ?, allowed_languages_json = ?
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
    penaltyMinutes,
    allowPartialScoring,
    isRated,
    allowedLangsJson,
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
  const contest = db.prepare('SELECT id FROM contests WHERE id = ?').get(contestId);
  if (!contest) {
    res.status(404).json({ error: 'Contest not found.' });
    return;
  }

  const standings = computeContestStandings(contestId);
  res.json({ standings });
});

router.get('/contests/:id/submissions', requireAuth, (req: AuthenticatedRequest, res) => {
  const contestId = String(req.params.id);
  const db = getDb();
  const contest = db.prepare('SELECT * FROM contests WHERE id = ?').get(contestId) as ContestRow | undefined;
  if (!contest) {
    res.status(404).json({ error: 'Contest not found.' });
    return;
  }

  const status = computeContestStatus({
    startTime: contest.start_time,
    endTime: contest.end_time,
    statusOverride: contest.status_override,
  });
  const isAdmin = req.user?.role === 'admin' || req.user?.role === 'owner';
  const contestEnded = status === 'ENDED';

  const cpRows = db
    .prepare('SELECT problem_id, points FROM contest_problems WHERE contest_id = ?')
    .all(contestId) as unknown as Array<{ problem_id: string; points: number }>;
  const pointsMap = new Map(cpRows.map((p) => [p.problem_id, p.points]));

  const rows = db
    .prepare(
      `SELECT id, problem_id, problem_title, contest_id, user_id, username, language, code,
              verdict, runtime_ms, memory_mb, passed_test_cases, total_test_cases,
              error_message, failed_case_index, time_complexity, space_complexity,
              complexity_explanation, hybrid_override, submitted_at
       FROM submissions
       WHERE contest_id = ?
       ORDER BY submitted_at DESC
       LIMIT 300`
    )
    .all(contestId) as unknown as Array<{
    id: string;
    problem_id: string;
    problem_title: string;
    contest_id: string;
    user_id: string;
    username: string;
    language: Language;
    code: string;
    verdict: string;
    runtime_ms: number;
    memory_mb: number;
    passed_test_cases: number;
    total_test_cases: number;
    error_message: string | null;
    failed_case_index: number | null;
    time_complexity: string | null;
    space_complexity: string | null;
    complexity_explanation: string | null;
    hybrid_override: number;
    submitted_at: string;
  }>;

  const startMs = new Date(contest.start_time).getTime();
  const allowPartial = !!contest.allow_partial_scoring;

  const submissions = rows.map((r) => {
    const canViewCode = isAdmin || r.user_id === req.user!.id || contestEnded;
    const maxPoints = pointsMap.get(r.problem_id) ?? 5;
    const isAC = r.verdict === 'ACCEPTED';
    const earnedPoints = isAC
      ? maxPoints
      : allowPartial && r.total_test_cases > 0
      ? +((maxPoints * r.passed_test_cases) / r.total_test_cases).toFixed(2)
      : 0;
    const elapsedMinutes = Math.max(0, Math.round((new Date(r.submitted_at).getTime() - startMs) / 60000));

    return {
      id: r.id,
      problemId: r.problem_id,
      problemTitle: r.problem_title,
      contestId: r.contest_id,
      userId: r.user_id,
      username: r.username,
      language: r.language,
      code: canViewCode ? r.code : undefined,
      codeHidden: !canViewCode,
      verdict: r.verdict,
      runtimeMs: r.runtime_ms,
      memoryMb: r.memory_mb,
      passedTestCases: r.passed_test_cases,
      totalTestCases: r.total_test_cases,
      failedTestCases: Math.max(0, r.total_test_cases - r.passed_test_cases),
      earnedPoints,
      maxPoints,
      elapsedMinutes,
      errorMessage: canViewCode ? r.error_message || undefined : undefined,
      failedCaseIndex: r.failed_case_index,
      timeComplexity: r.time_complexity || undefined,
      spaceComplexity: r.space_complexity || undefined,
      complexityExplanation: r.complexity_explanation || undefined,
      hybridOverride: !!r.hybrid_override,
      submittedAt: r.submitted_at,
    };
  });

  res.json({ submissions });
});

router.post('/admin/contests/:id/finalize-ratings', requireAdmin, (req: AuthenticatedRequest, res) => {
  const contestId = String(req.params.id);
  const db = getDb();
  const contest = db.prepare('SELECT id, title, status_override, end_time FROM contests WHERE id = ?').get(contestId) as
    | { id: string; title: string; status_override: string | null; end_time: string }
    | undefined;

  if (!contest) {
    res.status(404).json({ error: 'Contest not found.' });
    return;
  }

  // Ensure contest is marked ENDED when ratings are finalized
  db.prepare("UPDATE contests SET status_override = 'ENDED' WHERE id = ?").run(contestId);

  const result = finalizeContestRatings(contestId);

  recordAuditLog({
    actorId: req.user!.id,
    actorUsername: req.user!.username,
    actorRole: req.user!.role,
    action: 'FINALIZED_CONTEST_RATINGS',
    targetId: contestId,
    targetType: 'contest',
    details: `Finalized Elo-MMR ratings for "${contest.title}" (${result.changes.length} participants rated)`,
  });

  res.json({ ok: true, ...result });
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
