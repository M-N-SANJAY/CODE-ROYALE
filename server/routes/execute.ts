import { Router } from 'express';
import { getDb } from '../db.ts';
import { executeAgainstTestCases, getRuntimeStatus } from '../executor/index.ts';
import { AuthenticatedRequest, requireAdmin, requireAuth } from '../middleware/auth.ts';
import { ExecutionTestCaseInput, Language } from '../types.ts';

const router = Router();
const VALID_LANGUAGES: Language[] = ['javascript', 'python', 'cpp', 'java'];

router.get('/execute/runtimes', (_req, res) => {
  res.json(getRuntimeStatus());
});

router.post('/execute/run', requireAuth, async (req: AuthenticatedRequest, res) => {
  const { problemId, language, code, testCases } = req.body as {
    problemId?: string;
    language?: Language;
    code?: string;
    testCases?: Array<{ id?: string; input: string; expectedOutput?: string }>;
  };

  if (!language || !VALID_LANGUAGES.includes(language)) {
    res.status(400).json({ error: 'Unsupported programming language.' });
    return;
  }
  if (typeof code !== 'string' || !code.trim()) {
    res.status(400).json({ error: 'Source code cannot be empty.' });
    return;
  }

  const db = getDb();
  let timeLimitMs = 2000;
  let memoryLimitMb = 256;
  let resolvedCases: ExecutionTestCaseInput[] = [];

  if (problemId) {
    const prob = db
      .prepare('SELECT time_limit_ms, memory_limit_mb FROM problems WHERE id = ?')
      .get(problemId) as { time_limit_ms: number; memory_limit_mb: number } | undefined;
    if (prob) {
      timeLimitMs = prob.time_limit_ms;
      memoryLimitMb = prob.memory_limit_mb;
    }
  }

  if (Array.isArray(testCases) && testCases.length > 0) {
    resolvedCases = testCases.slice(0, 10).map((tc, i) => ({
      id: tc.id || `custom-${i + 1}`,
      input: String(tc.input ?? ''),
      expectedOutput: tc.expectedOutput !== undefined ? String(tc.expectedOutput) : undefined,
      isHidden: false,
    }));
  } else if (problemId) {
    const rows = db
      .prepare('SELECT id, input, expected_output FROM test_cases WHERE problem_id = ? AND is_hidden = 0 ORDER BY order_index ASC')
      .all(problemId) as unknown as Array<{ id: string; input: string; expected_output: string }>;
    resolvedCases = rows.map((r) => ({
      id: r.id,
      input: r.input,
      expectedOutput: r.expected_output,
      isHidden: false,
    }));
  }

  if (resolvedCases.length === 0) {
    res.status(400).json({ error: 'At least one test case is required to run code.' });
    return;
  }

  const summary = await executeAgainstTestCases({
    language,
    code,
    testCases: resolvedCases,
    timeLimitMs,
    memoryLimitMb,
    stopOnFirstFail: false,
  });

  const firstFail = summary.failedCaseIndex !== undefined ? summary.results[summary.failedCaseIndex] : undefined;

  res.json({
    verdict: summary.verdict,
    runtimeMs: summary.runtimeMs,
    memoryMb: summary.memoryMb,
    passedTestCases: summary.passedTestCases,
    totalTestCases: summary.totalTestCases,
    results: summary.results,
    failedTestCase: firstFail
      ? {
          caseNumber: firstFail.index,
          isHidden: false,
          verdict: firstFail.verdict === 'EXECUTED' ? summary.verdict : firstFail.verdict,
          input: firstFail.input,
          expected: firstFail.expectedOutput,
          actual: firstFail.actualOutput,
          stderr: firstFail.stderr,
          errorMessage: firstFail.errorMessage,
        }
      : undefined,
    errorMessage: summary.errorMessage,
  });
});

router.post('/execute/submit', requireAuth, async (req: AuthenticatedRequest, res) => {
  const { problemId, language, code, contestId } = req.body as {
    problemId?: string;
    language?: Language;
    code?: string;
    contestId?: string;
  };

  if (!problemId) {
    res.status(400).json({ error: 'problemId is required.' });
    return;
  }
  if (!language || !VALID_LANGUAGES.includes(language)) {
    res.status(400).json({ error: 'Unsupported programming language.' });
    return;
  }
  if (typeof code !== 'string' || !code.trim()) {
    res.status(400).json({ error: 'Source code cannot be empty.' });
    return;
  }

  const db = getDb();
  const prob = db
    .prepare('SELECT id, title, difficulty, time_limit_ms, memory_limit_mb FROM problems WHERE id = ?')
    .get(problemId) as
    | { id: string; title: string; difficulty: 'Easy' | 'Medium' | 'Hard'; time_limit_ms: number; memory_limit_mb: number }
    | undefined;

  if (!prob) {
    res.status(404).json({ error: 'Problem not found.' });
    return;
  }

  const tcRows = db
    .prepare(
      'SELECT id, input, expected_output, is_hidden FROM test_cases WHERE problem_id = ? ORDER BY is_hidden ASC, order_index ASC'
    )
    .all(problemId) as unknown as Array<{
    id: string;
    input: string;
    expected_output: string;
    is_hidden: number;
  }>;

  if (tcRows.length === 0) {
    res.status(400).json({ error: 'Problem has no configured test cases.' });
    return;
  }

  const summary = await executeAgainstTestCases({
    language,
    code,
    testCases: tcRows.map((r) => ({
      id: r.id,
      input: r.input,
      expectedOutput: r.expected_output,
      isHidden: r.is_hidden === 1,
    })),
    timeLimitMs: prob.time_limit_ms,
    memoryLimitMb: prob.memory_limit_mb,
    stopOnFirstFail: false,
  });

  const user = req.user!;

  // Check if user already solved this problem before inserting
  const prevAccepted = db
    .prepare("SELECT id FROM submissions WHERE user_id = ? AND problem_id = ? AND verdict = 'ACCEPTED' LIMIT 1")
    .get(user.id, prob.id);

  const subId = `sub-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO submissions (
      id, problem_id, problem_title, contest_id, user_id, username, language, code,
      verdict, runtime_ms, memory_mb, passed_test_cases, total_test_cases,
      error_message, failed_case_index, submitted_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    subId,
    prob.id,
    prob.title,
    contestId || null,
    user.id,
    user.username,
    language,
    code,
    summary.verdict,
    summary.runtimeMs,
    summary.memoryMb,
    summary.passedTestCases,
    summary.totalTestCases,
    summary.errorMessage || null,
    summary.failedCaseIndex ?? null,
    now
  );

  // Update user's solved count if newly solved
  if (summary.verdict === 'ACCEPTED' && !prevAccepted) {
    const col =
      prob.difficulty === 'Easy'
        ? 'solved_easy'
        : prob.difficulty === 'Medium'
        ? 'solved_medium'
        : 'solved_hard';
    db.prepare(`UPDATE users SET ${col} = ${col} + 1 WHERE id = ?`).run(user.id);
  }

  // Update problem acceptance rate from real submissions
  const stats = db
    .prepare(
      `SELECT COUNT(*) AS total,
              SUM(CASE WHEN verdict = 'ACCEPTED' THEN 1 ELSE 0 END) AS accepted
       FROM submissions WHERE problem_id = ?`
    )
    .get(prob.id) as { total: number; accepted: number };
  if (stats.total > 0) {
    const rate = +((stats.accepted / stats.total) * 100).toFixed(1);
    db.prepare('UPDATE problems SET acceptance_rate = ? WHERE id = ?').run(rate, prob.id);
  }

  // Strictly redact hidden test case inputs/outputs from non-admin response
  const sanitizedResults = summary.results.map((r) => {
    if (r.isHidden) {
      return {
        id: r.id,
        index: r.index,
        passed: r.passed,
        verdict: r.verdict,
        runtimeMs: r.runtimeMs,
        isHidden: true,
      };
    }
    return r;
  });

  const firstFail = summary.failedCaseIndex !== undefined ? summary.results[summary.failedCaseIndex] : undefined;
  const failedTestCase = firstFail
    ? firstFail.isHidden
      ? {
          caseNumber: firstFail.index,
          isHidden: true,
          verdict: firstFail.verdict === 'EXECUTED' ? summary.verdict : firstFail.verdict,
        }
      : {
          caseNumber: firstFail.index,
          isHidden: false,
          verdict: firstFail.verdict === 'EXECUTED' ? summary.verdict : firstFail.verdict,
          input: firstFail.input,
          expected: firstFail.expectedOutput,
          actual: firstFail.actualOutput,
          stderr: firstFail.stderr,
          errorMessage: firstFail.errorMessage,
        }
    : undefined;

  res.json({
    submissionId: subId,
    verdict: summary.verdict,
    runtimeMs: summary.runtimeMs,
    memoryMb: summary.memoryMb,
    passedTestCases: summary.passedTestCases,
    totalTestCases: summary.totalTestCases,
    results: sanitizedResults,
    failedTestCase,
    errorMessage: summary.verdict === 'COMPILE_ERROR' || !firstFail?.isHidden ? summary.errorMessage : undefined,
  });
});

router.post('/admin/execute/verify', requireAdmin, async (req: AuthenticatedRequest, res) => {
  const { language, code, testCases, timeLimitMs, memoryLimitMb } = req.body as {
    language?: Language;
    code?: string;
    testCases?: Array<{ id?: string; input: string; expectedOutput: string; isHidden?: boolean }>;
    timeLimitMs?: number;
    memoryLimitMb?: number;
  };

  if (!language || !VALID_LANGUAGES.includes(language)) {
    res.status(400).json({ error: 'Unsupported programming language.' });
    return;
  }
  if (typeof code !== 'string' || !code.trim()) {
    res.status(400).json({ error: 'Reference solution code is empty.' });
    return;
  }
  if (!Array.isArray(testCases) || testCases.length === 0) {
    res.status(400).json({ error: 'At least one test case is required.' });
    return;
  }

  const summary = await executeAgainstTestCases({
    language,
    code,
    testCases: testCases.map((tc, i) => ({
      id: tc.id || `draft-${i + 1}`,
      input: String(tc.input ?? ''),
      expectedOutput: String(tc.expectedOutput ?? ''),
      isHidden: !!tc.isHidden,
    })),
    timeLimitMs: Math.max(250, Math.min(15000, Number(timeLimitMs) || 2000)),
    memoryLimitMb: Math.max(32, Math.min(2048, Number(memoryLimitMb) || 256)),
    stopOnFirstFail: false,
  });

  res.json(summary);
});

export default router;
