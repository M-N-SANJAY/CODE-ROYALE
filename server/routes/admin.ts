import { Router } from 'express';
import { getDb } from '../db.ts';
import { AuthenticatedRequest, recordAuditLog, requireAdmin, requireAuth, requireOwner, serializeUser } from '../middleware/auth.ts';
import { Role, UserRecord } from '../types.ts';

const router = Router();

router.get('/submissions', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const problemId = req.query.problemId ? String(req.query.problemId) : null;
  const contestId = req.query.contestId ? String(req.query.contestId) : null;

  let sql = 'SELECT * FROM submissions WHERE user_id = ?';
  const params: (string | number)[] = [req.user!.id];

  if (problemId) {
    sql += ' AND problem_id = ?';
    params.push(problemId);
  }
  if (contestId) {
    sql += ' AND contest_id = ?';
    params.push(contestId);
  }
  sql += ' ORDER BY submitted_at DESC LIMIT 100';

  const rows = db.prepare(sql).all(...params) as unknown as Array<{
    id: string;
    problem_id: string;
    problem_title: string;
    contest_id: string | null;
    user_id: string;
    username: string;
    language: string;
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
    complexity_engine: string | null;
    submitted_at: string;
  }>;

  res.json({
    submissions: rows.map((r) => ({
      id: r.id,
      problemId: r.problem_id,
      problemTitle: r.problem_title,
      contestId: r.contest_id || undefined,
      userId: r.user_id,
      username: r.username,
      language: r.language,
      code: r.code,
      verdict: r.verdict,
      runtimeMs: r.runtime_ms,
      memoryMb: r.memory_mb,
      passedTestCases: r.passed_test_cases,
      totalTestCases: r.total_test_cases,
      errorMessage: r.error_message || undefined,
      failedCaseIndex: r.failed_case_index,
      timeComplexity: r.time_complexity || undefined,
      spaceComplexity: r.space_complexity || undefined,
      complexityExplanation: r.complexity_explanation || undefined,
      hybridOverride: !!r.hybrid_override,
      complexityEngine: r.complexity_engine || undefined,
      submittedAt: r.submitted_at,
    })),
  });
});

router.get('/proctor/events', requireAdmin, (_req, res) => {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM anti_cheat_events ORDER BY timestamp DESC LIMIT 250')
    .all() as unknown as Array<{
    id: string;
    contest_id: string;
    user_id: string;
    username: string;
    problem_id: string | null;
    type: string;
    severity: string;
    details: string;
    timestamp: string;
  }>;

  res.json({
    events: rows.map((e) => ({
      id: e.id,
      contestId: e.contest_id,
      userId: e.user_id,
      username: e.username,
      problemId: e.problem_id || undefined,
      type: e.type,
      severity: e.severity,
      details: e.details,
      timestamp: e.timestamp,
    })),
  });
});

router.post('/proctor/events', requireAuth, (req: AuthenticatedRequest, res) => {
  const { contestId, problemId, type, severity, details } = req.body as {
    contestId?: string;
    problemId?: string;
    type?: string;
    severity?: string;
    details?: string;
  };
  if (!contestId || !type || !details) {
    res.status(400).json({ error: 'contestId, type, and details are required.' });
    return;
  }

  const db = getDb();
  const id = `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const timestamp = new Date().toISOString();
  db.prepare(
    `INSERT INTO anti_cheat_events (id, contest_id, user_id, username, problem_id, type, severity, details, timestamp)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, contestId, req.user!.id, req.user!.username, problemId || null, type, severity || 'medium', details, timestamp);

  res.status(201).json({
    event: {
      id,
      contestId,
      userId: req.user!.id,
      username: req.user!.username,
      problemId,
      type,
      severity: severity || 'medium',
      details,
      timestamp,
    },
  });
});

router.get('/admin/proctor/plagiarism', requireAdmin, (_req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM plagiarism_reports ORDER BY detected_at DESC').all() as unknown as Array<{
    id: string;
    contest_id: string;
    problem_id: string;
    problem_title: string;
    user1_json: string;
    user2_json: string;
    similarity_percentage: number;
    shared_token_count: number;
    detected_at: string;
    status: string;
  }>;

  res.json({
    reports: rows.map((r) => ({
      id: r.id,
      contestId: r.contest_id,
      problemId: r.problem_id,
      problemTitle: r.problem_title,
      user1: JSON.parse(r.user1_json),
      user2: JSON.parse(r.user2_json),
      similarityPercentage: r.similarity_percentage,
      sharedTokenCount: r.shared_token_count,
      detectedAt: r.detected_at,
      status: r.status,
    })),
  });
});

router.patch('/admin/proctor/plagiarism/:id', requireAdmin, (req: AuthenticatedRequest, res) => {
  const id = String(req.params.id);
  const { status } = req.body as { status?: string };
  if (!status || !['PENDING_REVIEW', 'CONFIRMED_COLLUSION', 'CLEARED'].includes(status)) {
    res.status(400).json({ error: 'Invalid plagiarism report status.' });
    return;
  }

  getDb().prepare('UPDATE plagiarism_reports SET status = ? WHERE id = ?').run(status, id);
  recordAuditLog({
    actorId: req.user!.id,
    actorUsername: req.user!.username,
    actorRole: req.user!.role,
    action: 'PLAGIARISM_REVIEWED',
    targetId: id,
    targetType: 'anti_cheat',
    details: `Updated plagiarism report ${id} status to ${status}`,
  });

  res.json({ ok: true });
});

router.get('/rankings', (_req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT u.*,
              (SELECT delta FROM rating_history rh WHERE rh.user_id = u.id ORDER BY rh.created_at DESC LIMIT 1) AS recent_delta
       FROM users u
       WHERE u.is_banned = 0
       ORDER BY
         CASE WHEN u.rating IS NULL THEN 1 ELSE 0 END ASC,
         u.rating DESC,
         (u.solved_easy + u.solved_medium + u.solved_hard) DESC,
         u.username ASC`
    )
    .all() as unknown as Array<UserRecord & { recent_delta: number | null }>;

  let ratedRank = 0;
  const rankings = rows.map((u) => {
    const isRated = u.rating !== null && u.rating !== undefined;
    if (isRated) ratedRank++;
    return {
      ...serializeUser(u),
      rank: isRated ? ratedRank : null,
      recentDelta: u.recent_delta ?? null,
    };
  });

  res.json({ rankings });
});

router.get('/users/:id/rating-history', (req, res) => {
  const userId = String(req.params.id);
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, user_id, contest_id, contest_title, rank, participants_count,
              old_rating, new_rating, delta, performance_rating, created_at
       FROM rating_history
       WHERE user_id = ?
       ORDER BY created_at ASC`
    )
    .all(userId) as unknown as Array<{
    id: string;
    user_id: string;
    contest_id: string;
    contest_title: string;
    rank: number;
    participants_count: number;
    old_rating: number | null;
    new_rating: number;
    delta: number;
    performance_rating: number;
    created_at: string;
  }>;

  res.json({
    history: rows.map((r) => ({
      id: r.id,
      userId: r.user_id,
      contestId: r.contest_id,
      contestTitle: r.contest_title,
      rank: r.rank,
      participantsCount: r.participants_count,
      oldRating: r.old_rating,
      newRating: r.new_rating,
      delta: r.delta,
      performanceRating: r.performance_rating,
      createdAt: r.created_at,
    })),
  });
});

router.get('/users/demo', (_req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM users ORDER BY registered_at ASC').all() as unknown as UserRecord[];
  res.json({ users: rows.map(serializeUser) });
});

router.get('/admin/users', requireAdmin, (_req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM users ORDER BY registered_at ASC').all() as unknown as UserRecord[];
  res.json({ users: rows.map(serializeUser) });
});

router.patch('/owner/users/:id/role', requireOwner, (req: AuthenticatedRequest, res) => {
  const id = String(req.params.id);
  const { role } = req.body as { role?: Role };
  if (!role || !['admin', 'consumer'].includes(role)) {
    res.status(400).json({ error: 'Role must be admin or consumer.' });
    return;
  }

  const db = getDb();
  const target = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRecord | undefined;
  if (!target) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }

  db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, id);
  recordAuditLog({
    actorId: req.user!.id,
    actorUsername: req.user!.username,
    actorRole: 'owner',
    action: role === 'admin' ? 'PROMOTED_ADMIN' : 'DEMOTED_ADMIN',
    targetId: id,
    targetType: 'user',
    details: `${role === 'admin' ? 'Promoted' : 'Demoted'} ${target.name} (@${target.username}) to ${role}`,
  });

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as unknown as UserRecord;
  res.json({ user: serializeUser(updated) });
});

router.patch('/owner/users/:id/ban', requireOwner, (req: AuthenticatedRequest, res) => {
  const id = String(req.params.id);
  const { isBanned, reason } = req.body as { isBanned?: boolean; reason?: string };
  const db = getDb();
  const target = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRecord | undefined;
  if (!target) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }

  db.prepare('UPDATE users SET is_banned = ? WHERE id = ?').run(isBanned ? 1 : 0, id);
  recordAuditLog({
    actorId: req.user!.id,
    actorUsername: req.user!.username,
    actorRole: 'owner',
    action: isBanned ? 'BANNED_USER' : 'UNBANNED_USER',
    targetId: id,
    targetType: 'user',
    details: isBanned
      ? `Banned user @${target.username}. Reason: ${reason || 'Violation'}`
      : `Unbanned user @${target.username}`,
  });

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as unknown as UserRecord;
  res.json({ user: serializeUser(updated) });
});

router.get('/owner/audit-logs', requireOwner, (_req, res) => {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 200')
    .all() as unknown as Array<{
    id: string;
    actor_id: string;
    actor_username: string;
    actor_role: Role;
    action: string;
    target_id: string | null;
    target_type: string | null;
    details: string;
    timestamp: string;
  }>;

  res.json({
    auditLogs: rows.map((l) => ({
      id: l.id,
      actorId: l.actor_id,
      actorUsername: l.actor_username,
      actorRole: l.actor_role,
      action: l.action,
      targetId: l.target_id || undefined,
      targetType: l.target_type || undefined,
      details: l.details,
      timestamp: l.timestamp,
    })),
  });
});

export default router;
