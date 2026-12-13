import { Router } from 'express';
import multer from 'multer';
import { getDb } from '../db.ts';
import { generateStarterBoilerplate } from '../executor/codeHarness.ts';
import { AuthenticatedRequest, recordAuditLog, requireAdmin } from '../middleware/auth.ts';
import { FunctionSignature, Language, ProblemType } from '../types.ts';
import { difficultyFromRating, getBattleTier } from '../utils/battleTiers.ts';
import { rateProblemAutomatically } from '../utils/complexityEngine.ts';
import { parseUploadedTestCaseFiles } from '../utils/testcaseParser.ts';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 100 },
});

interface ProblemRow {
  id: string;
  title: string;
  slug: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  category: string;
  tags_json: string;
  time_limit_ms: number;
  memory_limit_mb: number;
  acceptance_rate: number;
  likes: number;
  dislikes: number;
  description: string;
  input_format: string;
  output_format: string;
  examples_json: string;
  constraints_json: string;
  hints_json: string;
  boilerplate_json: string;
  problem_type: ProblemType;
  function_signature_json: string | null;
  driver_code_json: string | null;
  complexity_constraint: string | null;
  problem_rating: number;
  battle_tier: string;
  created_by: string | null;
  created_at: string;
}

interface TestCaseRow {
  id: string;
  problem_id: string;
  input: string;
  expected_output: string;
  explanation: string | null;
  is_hidden: number;
  match_any_line: number;
  order_index: number;
}

function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface CampaignOrderingMeta {
  sectorCode: string;
  orderRank: number;
}

function getCampaignOrderingMap(): Map<string, CampaignOrderingMeta> {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT m.problem_id, s.code AS sector_code, s.order_index AS sector_order,
              s.is_standalone, m.order_index AS mission_order
       FROM campaign_missions m
       JOIN campaign_sectors s ON s.id = m.sector_id
       WHERE m.problem_id IS NOT NULL`
    )
    .all() as unknown as Array<{
    problem_id: string;
    sector_code: string;
    sector_order: number;
    is_standalone: number;
    mission_order: number;
  }>;

  const map = new Map<string, CampaignOrderingMeta>();
  for (const r of rows) {
    const sectorRank = r.is_standalone ? 100 : r.sector_order;
    const orderRank = sectorRank * 1000 + r.mission_order;
    const existing = map.get(r.problem_id);
    if (!existing || orderRank < existing.orderRank) {
      map.set(r.problem_id, { sectorCode: r.sector_code, orderRank });
    }
  }
  return map;
}

function hydrateProblem(row: ProblemRow, includeHidden: boolean, campaignMeta?: CampaignOrderingMeta | null) {
  const db = getDb();
  const cases = db
    .prepare('SELECT * FROM test_cases WHERE problem_id = ? ORDER BY is_hidden ASC, order_index ASC')
    .all(row.id) as unknown as TestCaseRow[];

  const sampleTestCases = cases
    .filter((c) => c.is_hidden === 0)
    .map((c) => ({
      id: c.id,
      input: c.input,
      expectedOutput: c.expected_output,
      explanation: c.explanation || undefined,
      isHidden: false,
      matchAnyLine: !!c.match_any_line,
    }));

  const hiddenRows = cases.filter((c) => c.is_hidden === 1);
  const hiddenTestCases = includeHidden
    ? hiddenRows.map((c) => ({
        id: c.id,
        input: c.input,
        expectedOutput: c.expected_output,
        isHidden: true,
        matchAnyLine: !!c.match_any_line,
      }))
    : [];

  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    difficulty: row.difficulty,
    category: row.category,
    tags: safeJsonParse<string[]>(row.tags_json, []),
    timeLimitMs: row.time_limit_ms,
    memoryLimitMb: row.memory_limit_mb,
    acceptanceRate: row.acceptance_rate,
    likes: row.likes,
    dislikes: row.dislikes,
    description: row.description,
    inputFormat: row.input_format,
    outputFormat: row.output_format,
    examples: safeJsonParse(row.examples_json, []),
    constraints: safeJsonParse(row.constraints_json, []),
    hints: safeJsonParse(row.hints_json, []),
    boilerplate: safeJsonParse(row.boilerplate_json, { javascript: '', python: '', cpp: '', java: '' }),
    problemType: row.problem_type || 'function',
    functionSignature: safeJsonParse<FunctionSignature | null>(row.function_signature_json, null),
    driverCode: includeHidden ? safeJsonParse<Partial<Record<Language, string>> | null>(row.driver_code_json, null) : null,
    complexityConstraint: row.complexity_constraint || undefined,
    problemRating: row.problem_rating ?? 1000,
    battleTier: (row.battle_tier || getBattleTier(row.problem_rating).name),
    sampleTestCases,
    hiddenTestCases,
    hiddenTestCasesCount: hiddenRows.length,
    campaignSectorCode: campaignMeta?.sectorCode ?? null,
    campaignOrderRank: campaignMeta?.orderRank ?? null,
    createdBy: row.created_by || undefined,
    createdAt: row.created_at,
  };
}

router.get('/problems', (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const includeHidden = req.user?.role === 'admin' || req.user?.role === 'owner';
  const rows = db.prepare('SELECT * FROM problems ORDER BY created_at DESC').all() as unknown as ProblemRow[];
  const campaignOrderMap = getCampaignOrderingMap();
  const problems = rows.map((r) => hydrateProblem(r, includeHidden, campaignOrderMap.get(r.id) ?? null));
  res.json({ problems });
});

router.get('/problems/:id', (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const includeHidden = req.user?.role === 'admin' || req.user?.role === 'owner';
  const row = db.prepare('SELECT * FROM problems WHERE id = ?').get(String(req.params.id)) as ProblemRow | undefined;
  if (!row) {
    res.status(404).json({ error: 'Problem not found.' });
    return;
  }
  const campaignOrderMap = getCampaignOrderingMap();
  res.json({ problem: hydrateProblem(row, includeHidden, campaignOrderMap.get(row.id) ?? null) });
});

router.post('/admin/problems/generate-templates', requireAdmin, (req, res) => {
  const { problemType, functionSignature } = req.body as {
    problemType?: ProblemType;
    functionSignature?: FunctionSignature | null;
  };
  const boilerplate = generateStarterBoilerplate(problemType || 'function', functionSignature || null);
  res.json({ boilerplate });
});

router.post('/admin/problems/auto-rate', requireAdmin, async (req, res) => {
  const { title, description, tags, constraints, problemType, complexityConstraint } = req.body as {
    title?: string;
    description?: string;
    tags?: string[];
    constraints?: string[];
    problemType?: ProblemType;
    complexityConstraint?: string;
  };
  const result = await rateProblemAutomatically({
    title: title || '',
    description: description || '',
    tags: tags || [],
    constraints: constraints || [],
    problemType: problemType || 'function',
    complexityConstraint,
  });
  res.json(result);
});

router.post('/admin/problems/parse-testcases', requireAdmin, upload.array('files', 100), (req, res) => {
  const files = req.files as Express.Multer.File[] | undefined;
  if (!files || files.length === 0) {
    res.status(400).json({ error: 'Please upload at least one .zip, .in/.out, or .txt file.' });
    return;
  }

  const parsed = parseUploadedTestCaseFiles(
    files.map((f) => ({ originalname: f.originalname, buffer: f.buffer }))
  );

  res.json(parsed);
});

router.post('/admin/problems', requireAdmin, async (req: AuthenticatedRequest, res) => {
  const body = req.body as {
    title?: string;
    slug?: string;
    difficulty?: 'Easy' | 'Medium' | 'Hard';
    category?: string;
    tags?: string[];
    timeLimitMs?: number;
    memoryLimitMb?: number;
    description?: string;
    inputFormat?: string;
    outputFormat?: string;
    examples?: Array<{ input: string; output: string; explanation?: string }>;
    constraints?: string[];
    hints?: string[];
    boilerplate?: Record<string, string>;
    problemType?: ProblemType;
    functionSignature?: FunctionSignature | null;
    driverCode?: Partial<Record<Language, string>> | null;
    complexityConstraint?: string;
    problemRating?: number;
    battleTier?: string;
    sampleTestCases?: Array<{
      id?: string;
      input: string;
      expectedOutput: string;
      explanation?: string;
      matchAnyLine?: boolean;
    }>;
    hiddenTestCases?: Array<{
      id?: string;
      input: string;
      expectedOutput: string;
      matchAnyLine?: boolean;
    }>;
  };

  if (!body.title?.trim()) {
    res.status(400).json({ error: 'Problem title is required.' });
    return;
  }

  const db = getDb();
  const id = `prob-${Date.now()}`;
  const baseSlug = (body.slug || body.title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || id;

  const existingSlug = db.prepare('SELECT id FROM problems WHERE slug = ?').get(baseSlug);
  const slug = existingSlug ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;
  const now = new Date().toISOString();

  const problemType: ProblemType = body.problemType || 'function';
  const functionSignature: FunctionSignature | null =
    problemType === 'stdio'
      ? null
      : body.functionSignature || {
          functionName: 'solve',
          params:
            problemType === 'linked_list'
              ? [{ name: 'head', type: 'ListNode' }]
              : problemType === 'binary_tree'
              ? [{ name: 'root', type: 'TreeNode' }]
              : [{ name: 'nums', type: 'int[]' }],
          returnType:
            problemType === 'linked_list'
              ? 'ListNode'
              : problemType === 'binary_tree'
              ? 'int[]'
              : 'int',
        };

  const generatedTemplates = generateStarterBoilerplate(problemType, functionSignature);
  const boilerplate = {
    javascript: body.boilerplate?.javascript?.trim() ? body.boilerplate.javascript : generatedTemplates.javascript,
    python: body.boilerplate?.python?.trim() ? body.boilerplate.python : generatedTemplates.python,
    cpp: body.boilerplate?.cpp?.trim() ? body.boilerplate.cpp : generatedTemplates.cpp,
    java: body.boilerplate?.java?.trim() ? body.boilerplate.java : generatedTemplates.java,
  };

  const autoRated =
    body.problemRating && body.problemRating >= 800
      ? null
      : await rateProblemAutomatically({
          title: body.title.trim(),
          description: body.description || '',
          tags: body.tags || [],
          constraints: body.constraints || [],
          problemType,
          complexityConstraint: body.complexityConstraint,
        });

  const problemRating =
    body.problemRating && body.problemRating >= 800
      ? Math.max(800, Math.min(3500, Math.round(body.problemRating)))
      : autoRated!.rating;
  const battleTier = body.battleTier || getBattleTier(problemRating).name;
  const difficulty = body.difficulty || difficultyFromRating(problemRating);

  const samples = Array.isArray(body.sampleTestCases) ? body.sampleTestCases : [];
  const hiddens = Array.isArray(body.hiddenTestCases) ? body.hiddenTestCases : [];
  const examples =
    Array.isArray(body.examples) && body.examples.length > 0
      ? body.examples
      : samples.map((s) => ({
          input: s.input,
          output: s.expectedOutput,
          explanation: s.explanation,
        }));

  db.prepare(
    `INSERT INTO problems (
      id, title, slug, difficulty, category, tags_json, time_limit_ms, memory_limit_mb,
      acceptance_rate, likes, dislikes, description, input_format, output_format,
      examples_json, constraints_json, hints_json, boilerplate_json,
      problem_type, function_signature_json, driver_code_json,
      complexity_constraint, problem_rating, battle_tier, created_by, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    body.title.trim(),
    slug,
    difficulty,
    body.category || 'Algorithms',
    JSON.stringify(body.tags || []),
    Math.max(250, Math.min(15000, Number(body.timeLimitMs) || 2000)),
    Math.max(32, Math.min(2048, Number(body.memoryLimitMb) || 256)),
    body.description || '',
    body.inputFormat || '',
    body.outputFormat || '',
    JSON.stringify(examples),
    JSON.stringify(body.constraints || []),
    JSON.stringify(body.hints || []),
    JSON.stringify(boilerplate),
    problemType,
    functionSignature ? JSON.stringify(functionSignature) : null,
    body.driverCode ? JSON.stringify(body.driverCode) : null,
    body.complexityConstraint?.trim() || null,
    problemRating,
    battleTier,
    req.user!.id,
    now
  );

  const insertTc = db.prepare(
    `INSERT INTO test_cases (id, problem_id, input, expected_output, explanation, is_hidden, match_any_line, order_index)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );

  samples.forEach((tc, idx) => {
    insertTc.run(
      tc.id || `stc-${Date.now()}-${idx}`,
      id,
      tc.input ?? '',
      tc.expectedOutput ?? '',
      tc.explanation || null,
      0,
      tc.matchAnyLine ? 1 : 0,
      idx
    );
  });

  hiddens.forEach((tc, idx) => {
    insertTc.run(
      tc.id || `htc-${Date.now()}-${idx}`,
      id,
      tc.input ?? '',
      tc.expectedOutput ?? '',
      null,
      1,
      tc.matchAnyLine ? 1 : 0,
      idx
    );
  });

  recordAuditLog({
    actorId: req.user!.id,
    actorUsername: req.user!.username,
    actorRole: req.user!.role,
    action: 'CREATED_PROBLEM',
    targetId: id,
    targetType: 'problem',
    details: `Created problem: ${body.title.trim()} [${body.difficulty || 'Medium'}] (${samples.length} sample, ${hiddens.length} hidden cases)`,
  });

  const createdRow = db.prepare('SELECT * FROM problems WHERE id = ?').get(id) as unknown as ProblemRow;
  res.status(201).json({ problem: hydrateProblem(createdRow, true) });
});

router.put('/admin/problems/:id', requireAdmin, (req: AuthenticatedRequest, res) => {
  const id = String(req.params.id);
  const db = getDb();
  const existing = db.prepare('SELECT * FROM problems WHERE id = ?').get(id) as ProblemRow | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Problem not found.' });
    return;
  }

  const body = req.body as Partial<{
    title: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    category: string;
    tags: string[];
    timeLimitMs: number;
    memoryLimitMb: number;
    description: string;
    inputFormat: string;
    outputFormat: string;
    examples: Array<{ input: string; output: string; explanation?: string }>;
    constraints: string[];
    hints: string[];
    boilerplate: Record<string, string>;
    problemType: ProblemType;
    functionSignature: FunctionSignature | null;
    driverCode: Partial<Record<Language, string>> | null;
    complexityConstraint: string | null;
    problemRating: number;
    battleTier: string;
    sampleTestCases: Array<{
      id?: string;
      input: string;
      expectedOutput: string;
      explanation?: string;
      matchAnyLine?: boolean;
    }>;
    hiddenTestCases: Array<{
      id?: string;
      input: string;
      expectedOutput: string;
      matchAnyLine?: boolean;
    }>;
  }>;

  const samples = body.sampleTestCases;
  const hiddens = body.hiddenTestCases;
  const examples =
    body.examples ??
    (samples
      ? samples.map((s) => ({ input: s.input, output: s.expectedOutput, explanation: s.explanation }))
      : JSON.parse(existing.examples_json));

  const nextType: ProblemType = body.problemType ?? existing.problem_type ?? 'function';
  const nextSigJson =
    nextType === 'stdio'
      ? null
      : body.functionSignature !== undefined
      ? body.functionSignature
        ? JSON.stringify(body.functionSignature)
        : null
      : existing.function_signature_json;
  const nextDriverJson =
    body.driverCode !== undefined
      ? body.driverCode
        ? JSON.stringify(body.driverCode)
        : null
      : existing.driver_code_json;

  const nextRating =
    body.problemRating !== undefined
      ? Math.max(800, Math.min(3500, Math.round(body.problemRating)))
      : existing.problem_rating ?? 1000;
  const nextTier =
    body.battleTier ||
    (body.problemRating !== undefined ? getBattleTier(nextRating).name : existing.battle_tier || getBattleTier(nextRating).name);
  const nextConstraint =
    body.complexityConstraint !== undefined
      ? body.complexityConstraint?.trim() || null
      : existing.complexity_constraint;

  db.prepare(
    `UPDATE problems SET
      title = ?, difficulty = ?, category = ?, tags_json = ?,
      time_limit_ms = ?, memory_limit_mb = ?, description = ?,
      input_format = ?, output_format = ?, examples_json = ?,
      constraints_json = ?, hints_json = ?, boilerplate_json = ?,
      problem_type = ?, function_signature_json = ?, driver_code_json = ?,
      complexity_constraint = ?, problem_rating = ?, battle_tier = ?
     WHERE id = ?`
  ).run(
    body.title?.trim() ?? existing.title,
    body.difficulty ?? existing.difficulty,
    body.category ?? existing.category,
    JSON.stringify(body.tags ?? JSON.parse(existing.tags_json)),
    body.timeLimitMs ? Math.max(250, Math.min(15000, Number(body.timeLimitMs))) : existing.time_limit_ms,
    body.memoryLimitMb ? Math.max(32, Math.min(2048, Number(body.memoryLimitMb))) : existing.memory_limit_mb,
    body.description ?? existing.description,
    body.inputFormat ?? existing.input_format,
    body.outputFormat ?? existing.output_format,
    JSON.stringify(examples),
    JSON.stringify(body.constraints ?? JSON.parse(existing.constraints_json)),
    JSON.stringify(body.hints ?? JSON.parse(existing.hints_json)),
    JSON.stringify(body.boilerplate ?? JSON.parse(existing.boilerplate_json)),
    nextType,
    nextSigJson,
    nextDriverJson,
    nextConstraint,
    nextRating,
    nextTier,
    id
  );

  if (samples !== undefined) {
    db.prepare('DELETE FROM test_cases WHERE problem_id = ? AND is_hidden = 0').run(id);
    const ins = db.prepare(
      'INSERT INTO test_cases (id, problem_id, input, expected_output, explanation, is_hidden, match_any_line, order_index) VALUES (?, ?, ?, ?, ?, 0, ?, ?)'
    );
    samples.forEach((tc, idx) => {
      ins.run(
        tc.id || `stc-${Date.now()}-${idx}`,
        id,
        tc.input ?? '',
        tc.expectedOutput ?? '',
        tc.explanation || null,
        tc.matchAnyLine ? 1 : 0,
        idx
      );
    });
  }

  if (hiddens !== undefined) {
    db.prepare('DELETE FROM test_cases WHERE problem_id = ? AND is_hidden = 1').run(id);
    const ins = db.prepare(
      'INSERT INTO test_cases (id, problem_id, input, expected_output, explanation, is_hidden, match_any_line, order_index) VALUES (?, ?, ?, ?, NULL, 1, ?, ?)'
    );
    hiddens.forEach((tc, idx) => {
      ins.run(
        tc.id || `htc-${Date.now()}-${idx}`,
        id,
        tc.input ?? '',
        tc.expectedOutput ?? '',
        tc.matchAnyLine ? 1 : 0,
        idx
      );
    });
  }

  recordAuditLog({
    actorId: req.user!.id,
    actorUsername: req.user!.username,
    actorRole: req.user!.role,
    action: 'UPDATED_PROBLEM',
    targetId: id,
    targetType: 'problem',
    details: `Updated problem: ${body.title?.trim() ?? existing.title}`,
  });

  const updated = db.prepare('SELECT * FROM problems WHERE id = ?').get(id) as unknown as ProblemRow;
  res.json({ problem: hydrateProblem(updated, true) });
});

router.delete('/admin/problems/:id', requireAdmin, (req: AuthenticatedRequest, res) => {
  const id = String(req.params.id);
  const db = getDb();
  const existing = db.prepare('SELECT title FROM problems WHERE id = ?').get(id) as { title: string } | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Problem not found.' });
    return;
  }

  db.prepare('DELETE FROM problems WHERE id = ?').run(id);
  recordAuditLog({
    actorId: req.user!.id,
    actorUsername: req.user!.username,
    actorRole: req.user!.role,
    action: 'DELETED_PROBLEM',
    targetId: id,
    targetType: 'problem',
    details: `Deleted problem: ${existing.title}`,
  });

  res.json({ ok: true });
});

export default router;
