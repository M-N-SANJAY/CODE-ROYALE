import { Router } from 'express';
import { getDb } from '../db.ts';
import { AuthenticatedRequest, recordAuditLog, requireAuth, serializeUser } from '../middleware/auth.ts';
import { Role, UserRecord } from '../types.ts';
import { generateSessionToken, hashPassword, verifyPassword } from '../utils/auth.ts';

const router = Router();

function createSession(userId: string): string {
  const db = getDb();
  const token = generateSessionToken();
  db.prepare('INSERT INTO sessions (token, user_id, created_at) VALUES (?, ?, ?)').run(
    token,
    userId,
    new Date().toISOString()
  );
  return token;
}

router.post('/login', (req, res) => {
  const { identifier, password } = req.body as { identifier?: string; password?: string };
  if (!identifier || !password) {
    res.status(400).json({ error: 'Identifier and password are required.' });
    return;
  }

  const db = getDb();
  const cleanId = identifier.trim().toLowerCase();
  const user = db
    .prepare('SELECT * FROM users WHERE LOWER(email) = ? OR LOWER(username) = ?')
    .get(cleanId, cleanId) as UserRecord | undefined;

  if (!user) {
    res.status(401).json({ error: 'Invalid credentials. User does not exist.' });
    return;
  }
  if (user.is_banned) {
    res.status(403).json({ error: 'Your account has been banned for integrity violations.' });
    return;
  }
  if (!verifyPassword(password, user.password_hash)) {
    res.status(401).json({ error: 'Invalid password. Please check your credentials.' });
    return;
  }

  const token = createSession(user.id);
  recordAuditLog({
    actorId: user.id,
    actorUsername: user.username,
    actorRole: user.role,
    action: 'USER_LOGIN',
    targetId: user.id,
    targetType: 'user',
    details: `User @${user.username} logged into CODE ROYALE`,
  });

  res.json({ token, user: serializeUser(user), message: `Welcome back, ${user.name}!` });
});

router.post('/register', (req, res) => {
  const { name, username, email, password, country } = req.body as {
    name?: string;
    username?: string;
    email?: string;
    password?: string;
    country?: string;
  };

  if (!name?.trim() || !username?.trim() || !email?.trim() || !password) {
    res.status(400).json({ error: 'All required fields must be provided.' });
    return;
  }

  const db = getDb();
  const cleanEmail = email.trim().toLowerCase();
  const cleanUsername = username.trim().toLowerCase();

  const existing = db
    .prepare('SELECT id FROM users WHERE LOWER(email) = ? OR LOWER(username) = ?')
    .get(cleanEmail, cleanUsername);

  if (existing) {
    res.status(409).json({ error: 'An account with that email or username already exists.' });
    return;
  }

  const id = `user-${Date.now()}`;
  const now = new Date().toISOString();
  const avatar = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(cleanUsername)}`;

  db.prepare(
    `INSERT INTO users (id, username, name, email, password_hash, role, avatar, rating, max_rating, contests_participated, solved_easy, solved_medium, solved_hard, country, is_banned, registered_at)
     VALUES (?, ?, ?, ?, ?, 'consumer', ?, NULL, NULL, 0, 0, 0, 0, ?, 0, ?)`
  ).run(id, cleanUsername, name.trim(), cleanEmail, hashPassword(password), avatar, country || 'US', now);

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as unknown as UserRecord;
  const token = createSession(user.id);

  recordAuditLog({
    actorId: user.id,
    actorUsername: user.username,
    actorRole: 'consumer',
    action: 'USER_REGISTER',
    targetId: user.id,
    targetType: 'user',
    details: `New user @${user.username} registered on CODE ROYALE`,
  });

  res.status(201).json({ token, user: serializeUser(user), message: 'Account successfully registered!' });
});

router.post('/demo-switch', (req, res) => {
  const { userId, role } = req.body as { userId?: string; role?: Role };
  const db = getDb();
  let user: UserRecord | undefined;

  if (userId) {
    user = db.prepare('SELECT * FROM users WHERE id = ? AND is_banned = 0').get(userId) as UserRecord | undefined;
  } else if (role) {
    user = db.prepare('SELECT * FROM users WHERE role = ? AND is_banned = 0 LIMIT 1').get(role) as UserRecord | undefined;
  }

  if (!user) {
    res.status(404).json({ error: 'Target account not found.' });
    return;
  }

  const token = createSession(user.id);
  res.json({ token, user: serializeUser(user) });
});

router.post('/logout', (req: AuthenticatedRequest, res) => {
  if (req.token) {
    getDb().prepare('DELETE FROM sessions WHERE token = ?').run(req.token);
  }
  if (req.user) {
    recordAuditLog({
      actorId: req.user.id,
      actorUsername: req.user.username,
      actorRole: req.user.role,
      action: 'USER_LOGOUT',
      targetId: req.user.id,
      targetType: 'user',
      details: `User @${req.user.username} logged out`,
    });
  }
  res.json({ ok: true });
});

router.get('/me', requireAuth, (req: AuthenticatedRequest, res) => {
  res.json({ user: serializeUser(req.user!) });
});

export default router;
