import { Router } from 'express';
import { getDb } from '../db.ts';
import { AuthenticatedRequest, requireAuth } from '../middleware/auth.ts';

const router = Router();

router.get('/problems/:id/note', requireAuth, (req: AuthenticatedRequest, res) => {
  const problemId = String(req.params.id);
  const db = getDb();
  const row = db
    .prepare('SELECT content, updated_at FROM problem_notes WHERE user_id = ? AND problem_id = ?')
    .get(req.user!.id, problemId) as { content: string; updated_at: string } | undefined;

  res.json({
    note: row
      ? { problemId, content: row.content, updatedAt: row.updated_at }
      : { problemId, content: '', updatedAt: null },
  });
});

router.put('/problems/:id/note', requireAuth, (req: AuthenticatedRequest, res) => {
  const problemId = String(req.params.id);
  const { content } = req.body as { content?: string };
  const db = getDb();
  const prob = db.prepare('SELECT id FROM problems WHERE id = ?').get(problemId);
  if (!prob) {
    res.status(404).json({ error: 'Problem not found.' });
    return;
  }

  const now = new Date().toISOString();
  const clean = typeof content === 'string' ? content : '';
  db.prepare(
    `INSERT INTO problem_notes (user_id, problem_id, content, updated_at)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(user_id, problem_id) DO UPDATE SET content = excluded.content, updated_at = excluded.updated_at`
  ).run(req.user!.id, problemId, clean, now);

  res.json({ note: { problemId, content: clean, updatedAt: now } });
});

router.get('/notes', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT pn.problem_id, pn.content, pn.updated_at, p.title, p.difficulty, p.problem_rating, p.battle_tier
       FROM problem_notes pn
       JOIN problems p ON p.id = pn.problem_id
       WHERE pn.user_id = ? AND TRIM(pn.content) != ''
       ORDER BY pn.updated_at DESC`
    )
    .all(req.user!.id) as unknown as Array<{
    problem_id: string;
    content: string;
    updated_at: string;
    title: string;
    difficulty: string;
    problem_rating: number;
    battle_tier: string;
  }>;

  res.json({
    notes: rows.map((r) => ({
      problemId: r.problem_id,
      problemTitle: r.title,
      difficulty: r.difficulty,
      problemRating: r.problem_rating,
      battleTier: r.battle_tier,
      content: r.content,
      updatedAt: r.updated_at,
    })),
  });
});

function hydrateLists(userId: string) {
  const db = getDb();
  const listRows = db
    .prepare('SELECT * FROM problem_lists WHERE user_id = ? ORDER BY updated_at DESC')
    .all(userId) as unknown as Array<{
    id: string;
    user_id: string;
    name: string;
    description: string;
    created_at: string;
    updated_at: string;
  }>;

  const itemStmt = db.prepare(
    `SELECT pli.problem_id, pli.added_at, pli.order_index
     FROM problem_list_items pli
     WHERE pli.list_id = ?
     ORDER BY pli.order_index ASC, pli.added_at ASC`
  );

  return listRows.map((l) => {
    const items = itemStmt.all(l.id) as unknown as Array<{
      problem_id: string;
      added_at: string;
      order_index: number;
    }>;
    return {
      id: l.id,
      userId: l.user_id,
      name: l.name,
      description: l.description,
      problemIds: items.map((i) => i.problem_id),
      createdAt: l.created_at,
      updatedAt: l.updated_at,
    };
  });
}

router.get('/lists', requireAuth, (req: AuthenticatedRequest, res) => {
  res.json({ lists: hydrateLists(req.user!.id) });
});

router.post('/lists', requireAuth, (req: AuthenticatedRequest, res) => {
  const { name, description } = req.body as { name?: string; description?: string };
  if (!name?.trim()) {
    res.status(400).json({ error: 'List name is required.' });
    return;
  }

  const db = getDb();
  const id = `list-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const now = new Date().toISOString();
  db.prepare(
    'INSERT INTO problem_lists (id, user_id, name, description, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(id, req.user!.id, name.trim(), (description || '').trim(), now, now);

  const created = hydrateLists(req.user!.id).find((l) => l.id === id);
  res.status(201).json({ list: created });
});

router.put('/lists/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const id = String(req.params.id);
  const { name, description } = req.body as { name?: string; description?: string };
  const db = getDb();
  const existing = db
    .prepare('SELECT * FROM problem_lists WHERE id = ? AND user_id = ?')
    .get(id, req.user!.id) as { id: string; name: string; description: string } | undefined;

  if (!existing) {
    res.status(404).json({ error: 'List not found.' });
    return;
  }

  const now = new Date().toISOString();
  db.prepare('UPDATE problem_lists SET name = ?, description = ?, updated_at = ? WHERE id = ?').run(
    name?.trim() || existing.name,
    description !== undefined ? description.trim() : existing.description,
    now,
    id
  );

  const updated = hydrateLists(req.user!.id).find((l) => l.id === id);
  res.json({ list: updated });
});

router.delete('/lists/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const id = String(req.params.id);
  const db = getDb();
  const resInfo = db.prepare('DELETE FROM problem_lists WHERE id = ? AND user_id = ?').run(id, req.user!.id);
  if (resInfo.changes === 0) {
    res.status(404).json({ error: 'List not found.' });
    return;
  }
  res.json({ ok: true });
});

router.post('/lists/:id/problems', requireAuth, (req: AuthenticatedRequest, res) => {
  const listId = String(req.params.id);
  const { problemId } = req.body as { problemId?: string };
  if (!problemId) {
    res.status(400).json({ error: 'problemId is required.' });
    return;
  }

  const db = getDb();
  const list = db
    .prepare('SELECT id FROM problem_lists WHERE id = ? AND user_id = ?')
    .get(listId, req.user!.id);
  if (!list) {
    res.status(404).json({ error: 'List not found.' });
    return;
  }
  const prob = db.prepare('SELECT id FROM problems WHERE id = ?').get(problemId);
  if (!prob) {
    res.status(404).json({ error: 'Problem not found.' });
    return;
  }

  const countRow = db
    .prepare('SELECT COUNT(*) AS cnt FROM problem_list_items WHERE list_id = ?')
    .get(listId) as { cnt: number };
  const now = new Date().toISOString();
  db.prepare(
    'INSERT OR IGNORE INTO problem_list_items (list_id, problem_id, added_at, order_index) VALUES (?, ?, ?, ?)'
  ).run(listId, problemId, now, countRow.cnt);
  db.prepare('UPDATE problem_lists SET updated_at = ? WHERE id = ?').run(now, listId);

  const updated = hydrateLists(req.user!.id).find((l) => l.id === listId);
  res.json({ list: updated });
});

router.delete('/lists/:id/problems/:problemId', requireAuth, (req: AuthenticatedRequest, res) => {
  const listId = String(req.params.id);
  const problemId = String(req.params.problemId);
  const db = getDb();
  const list = db
    .prepare('SELECT id FROM problem_lists WHERE id = ? AND user_id = ?')
    .get(listId, req.user!.id);
  if (!list) {
    res.status(404).json({ error: 'List not found.' });
    return;
  }

  db.prepare('DELETE FROM problem_list_items WHERE list_id = ? AND problem_id = ?').run(listId, problemId);
  db.prepare('UPDATE problem_lists SET updated_at = ? WHERE id = ?').run(new Date().toISOString(), listId);

  const updated = hydrateLists(req.user!.id).find((l) => l.id === listId);
  res.json({ list: updated });
});

export default router;
