import { NextFunction, Request, Response } from 'express';
import { getDb } from '../db.ts';
import { Role, UserRecord } from '../types.ts';

export interface AuthenticatedRequest extends Request {
  user?: UserRecord;
  token?: string;
}

export function serializeUser(u: UserRecord) {
  return {
    id: u.id,
    username: u.username,
    name: u.name,
    email: u.email,
    role: u.role,
    avatar: u.avatar,
    rating: u.rating ?? null,
    maxRating: u.max_rating ?? null,
    contestsParticipated: u.contests_participated ?? 0,
    solvedCount: {
      easy: u.solved_easy,
      medium: u.solved_medium,
      hard: u.solved_hard,
    },
    country: u.country,
    isBanned: !!u.is_banned,
    registeredAt: u.registered_at,
  };
}

export function attachUser(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }
  const token = authHeader.slice(7).trim();
  if (!token) return next();

  const db = getDb();
  const row = db
    .prepare(
      `SELECT u.* FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ?`
    )
    .get(token) as UserRecord | undefined;

  if (row && !row.is_banned) {
    req.user = row;
    req.token = token;
  }
  next();
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  if (req.user.is_banned) {
    res.status(403).json({ error: 'Account is banned.' });
    return;
  }
  next();
}

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  if (req.user.role !== 'admin' && req.user.role !== 'owner') {
    res.status(403).json({ error: 'Admin or Owner privileges required.' });
    return;
  }
  next();
}

export function requireOwner(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  if (req.user.role !== 'owner') {
    res.status(403).json({ error: 'Platform Owner privileges required.' });
    return;
  }
  next();
}

export function recordAuditLog(params: {
  actorId: string;
  actorUsername: string;
  actorRole: Role;
  action: string;
  details: string;
  targetId?: string;
  targetType?: 'user' | 'problem' | 'contest' | 'anti_cheat';
}) {
  const db = getDb();
  const id = `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  db.prepare(
    `INSERT INTO audit_logs (id, actor_id, actor_username, actor_role, action, target_id, target_type, details, timestamp)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    params.actorId,
    params.actorUsername,
    params.actorRole,
    params.action,
    params.targetId || null,
    params.targetType || null,
    params.details,
    new Date().toISOString()
  );
}
