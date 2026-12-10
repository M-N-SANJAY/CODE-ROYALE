import { Router } from 'express';
import { getDb } from '../db.ts';
import { executeAgainstTestCases, getRuntimeStatus } from '../executor/index.ts';
import { AuthenticatedRequest, requireAdmin, requireAuth } from '../middleware/auth.ts';
import {
  ExecutionHarnessConfig,
  ExecutionTestCaseInput,
  FunctionSignature,
  Language,
  ProblemType,
} from '../types.ts';
import {
  analyzeCodeComplexity,
  getEffectiveTimeLimitMs,
  resolveHybridVerdict,
} from '../utils/complexityEngine.ts';
import { computeContestStatus } from '../utils/contestStatus.ts';

const router = Router();
const VALID_LANGUAGES: Language[] = ['javascript', 'python', 'cpp', 'java'];

function buildHarnessFromRow(row?: {
  problem_type?: ProblemType;
  function_signature_json?: string | null;
  driver_code_json?: string | null;
}): ExecutionHarnessConfig | undefined {
  if (!row) return undefined;
  const problemType: ProblemType = row.problem_type || 'function';
  if (problemType === 'stdio') return { problemType: 'stdio' };

  let functionSignature: FunctionSignature | null = null;
  let driverCode: Partial<Record<Language, string>> | null = null;
  try {
    if (row.function_signature_json) {
      functionSignature = JSON.parse(row.function_signature_json) as FunctionSignature;
    }
  } catch {
    functionSignature = null;
  }
  try {
    if (row.driver_code_json) {
      driverCode = JSON.parse(row.driver_code_json) as Partial<Record<Language, string>>;
    }
  } catch {
    driverCode = null;
  }

  return { problemType, functionSignature, driverCode };
}

router.get('/execute/runtimes', (_req, res) => {
  res.json(getRuntimeStatus());
});

router.post('/execute/run', requireAuth, async (req: AuthenticatedRequest, res) => {
  const { problemId, language, code, testCases } = req.body as {
    problemId?: string;
    language?: Language;
    code?: string;
    testCases?: Array<{ id?: string; input: string; expectedOutput?: string; matchAnyLine?: boolean }>;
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
  let baseTimeLimitMs = 2000;
  let memoryLimitMb = 256;
  let harness: ExecutionHarnessConfig | undefined;
  let resolvedCases: ExecutionTestCaseInput[] = [];

  if (problemId) {
    const prob = db
      .prepare(
        'SELECT time_limit_ms, memory_limit_mb, problem_type, function_signature_json, driver_code_json FROM problems WHERE id = ?'
      )
      .get(problemId) as
      | {
          time_limit_ms: number;
          memory_limit_mb: number;
          problem_type: ProblemType;
          function_signature_json: string | null;
          driver_code_json: string | null;
        }
      | undefined;
    if (prob) {
      baseTimeLimitMs = prob.time_limit_ms;
      memoryLimitMb = prob.memory_limit_mb;
      harness = buildHarnessFromRow(prob);
    }
  }

  const effectiveTimeLimitMs = getEffectiveTimeLimitMs(baseTimeLimitMs, language);

  if (Array.isArray(testCases) && testCases.length > 0) {
    resolvedCases = testCases.slice(0, 10).map((tc, i) => ({
      id: tc.id || `custom-${i + 1}`,
      input: String(tc.input ?? ''),
      expectedOutput: tc.expectedOutput !== undefined ? String(tc.expectedOutput) : undefined,
      isHidden: false,
      matchAnyLine: !!tc.matchAnyLine,
    }));
  } else if (problemId) {
    const rows = db
      .prepare(
        'SELECT id, input, expected_output, match_any_line FROM test_cases WHERE problem_id = ? AND is_hidden = 0 ORDER BY order_index ASC'
      )
      .all(problemId) as unknown as Array<{
      id: string;
      input: string;
      expected_output: string;
      match_any_line: number;
    }>;
    resolvedCases = rows.map((r) => ({
      id: r.id,
      input: r.input,
      expectedOutput: r.expected_output,
      isHidden: false,
      matchAnyLine: !!r.match_any_line,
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
    timeLimitMs: effectiveTimeLimitMs,
    memoryLimitMb,
    stopOnFirstFail: false,
    harness,
  });

  const firstFail = summary.failedCaseIndex !== undefined ? summary.results[summary.failedCaseIndex] : undefined;

  res.json({
    verdict: summary.verdict,
    runtimeMs: summary.runtimeMs,
    effectiveTimeLimitMs,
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
          userStdout: firstFail.userStdout,
          matchAnyLine: firstFail.matchAnyLine,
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
    .prepare(
      `SELECT id, title, difficulty, time_limit_ms, memory_limit_mb,
              description, constraints_json, complexity_constraint,
              problem_type, function_signature_json, driver_code_json
       FROM problems WHERE id = ?`
    )
    .get(problemId) as
    | {
        id: string;
        title: string;
        difficulty: 'Easy' | 'Medium' | 'Hard';
        time_limit_ms: number;
        memory_limit_mb: number;
        description: string;
        constraints_json: string;
        complexity_constraint: string | null;
        problem_type: ProblemType;
        function_signature_json: string | null;
        driver_code_json: string | null;
      }
    | undefined;

  if (!prob) {
    res.status(404).json({ error: 'Problem not found.' });
    return;
  }

  const user = req.user!;
  if (contestId) {
    const contest = db
      .prepare('SELECT id, start_time, end_time, status_override, allowed_languages_json FROM contests WHERE id = ?')
      .get(contestId) as
      | {
          id: string;
          start_time: string;
          end_time: string;
          status_override: string | null;
          allowed_languages_json: string;
        }
      | undefined;
    if (!contest) {
      res.status(404).json({ error: 'Contest not found.' });
      return;
    }
    const status = computeContestStatus({
      startTime: contest.start_time,
      endTime: contest.end_time,
      statusOverride: contest.status_override,
    });
    const isAdmin = user.role === 'admin' || user.role === 'owner';
    if (status === 'ENDED' && !isAdmin) {
      res.status(403).json({ error: 'This contest has ended and is no longer accepting submissions.' });
      return;
    }
    try {
      const allowedLangs = JSON.parse(contest.allowed_languages_json || '[]') as Language[];
      if (allowedLangs.length > 0 && !allowedLangs.includes(language)) {
        res.status(400).json({ error: `${language} is not enabled for this contest.` });
        return;
      }
    } catch {
      // ignore malformed JSON
    }
    db.prepare(
      'INSERT OR IGNORE INTO contest_registrations (contest_id, user_id, joined_at, is_disqualified) VALUES (?, ?, ?, 0)'
    ).run(contestId, user.id, new Date().toISOString());
  }

  const tcRows = db
    .prepare(
      'SELECT id, input, expected_output, is_hidden, match_any_line FROM test_cases WHERE problem_id = ? ORDER BY is_hidden ASC, order_index ASC'
    )
    .all(problemId) as unknown as Array<{
    id: string;
    input: string;
    expected_output: string;
    is_hidden: number;
    match_any_line: number;
  }>;

  if (tcRows.length === 0) {
    res.status(400).json({ error: 'Problem has no configured test cases.' });
    return;
  }

  const effectiveTimeLimitMs = getEffectiveTimeLimitMs(prob.time_limit_ms, language);
  let constraints: string[] = [];
  try {
    constraints = JSON.parse(prob.constraints_json || '[]') as string[];
  } catch {
    constraints = [];
  }

  // Run execution AND complexity analysis in parallel so every submission gets Time & Space analysis
  const [rawSummary, complexityAnalysis] = await Promise.all([
    executeAgainstTestCases({
      language,
      code,
      testCases: tcRows.map((r) => ({
        id: r.id,
        input: r.input,
        expectedOutput: r.expected_output,
        isHidden: r.is_hidden === 1,
        matchAnyLine: !!r.match_any_line,
      })),
      timeLimitMs: effectiveTimeLimitMs,
      memoryLimitMb: prob.memory_limit_mb,
      stopOnFirstFail: false,
      harness: buildHarnessFromRow(prob),
    }),
    analyzeCodeComplexity({
      code,
      language,
      problemTitle: prob.title,
      problemDescription: prob.description,
      constraints,
      complexityConstraint: prob.complexity_constraint,
    }),
  ]);

  const { summary, hybridOverride } = resolveHybridVerdict(
    rawSummary,
    complexityAnalysis,
    prob.complexity_constraint
  );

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
      error_message, failed_case_index, time_complexity, space_complexity,
      complexity_explanation, hybrid_override, complexity_engine, submitted_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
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
    complexityAnalysis.timeComplexity,
    complexityAnalysis.spaceComplexity,
    complexityAnalysis.explanation,
    hybridOverride ? 1 : 0,
    complexityAnalysis.engine,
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

  const sanitizedResults = summary.results.map((r) => {
    if (r.isHidden) {
      return {
        id: r.id,
        index: r.index,
        passed: r.passed,
        verdict: r.verdict,
        runtimeMs: r.runtimeMs,
        matchAnyLine: r.matchAnyLine,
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
          matchAnyLine: firstFail.matchAnyLine,
        }
      : {
          caseNumber: firstFail.index,
          isHidden: false,
          verdict: firstFail.verdict === 'EXECUTED' ? summary.verdict : firstFail.verdict,
          input: firstFail.input,
          expected: firstFail.expectedOutput,
          actual: firstFail.actualOutput,
          userStdout: firstFail.userStdout,
          matchAnyLine: firstFail.matchAnyLine,
          stderr: firstFail.stderr,
          errorMessage: firstFail.errorMessage,
        }
    : undefined;

  res.json({
    submissionId: subId,
    verdict: summary.verdict,
    runtimeMs: summary.runtimeMs,
    effectiveTimeLimitMs,
    memoryMb: summary.memoryMb,
    passedTestCases: summary.passedTestCases,
    totalTestCases: summary.totalTestCases,
    results: sanitizedResults,
    failedTestCase,
    errorMessage: summary.verdict === 'COMPILE_ERROR' || !firstFail?.isHidden ? summary.errorMessage : undefined,
    complexityAnalysis: {
      ...complexityAnalysis,
      hybridOverride,
    },
  });
});

router.post('/admin/execute/verify', requireAdmin, async (req: AuthenticatedRequest, res) => {
  const {
    language,
    code,
    testCases,
    timeLimitMs,
    memoryLimitMb,
    problemType,
    functionSignature,
    driverCode,
  } = req.body as {
    language?: Language;
    code?: string;
    testCases?: Array<{ id?: string; input: string; expectedOutput: string; isHidden?: boolean; matchAnyLine?: boolean }>;
    timeLimitMs?: number;
    memoryLimitMb?: number;
    problemType?: ProblemType;
    functionSignature?: FunctionSignature | null;
    driverCode?: Partial<Record<Language, string>> | null;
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

  const harness: ExecutionHarnessConfig | undefined =
    problemType && problemType !== 'stdio' && functionSignature
      ? { problemType, functionSignature, driverCode }
      : problemType === 'stdio'
      ? { problemType: 'stdio' }
      : undefined;

  const effectiveTimeLimitMs = getEffectiveTimeLimitMs(
    Math.max(250, Math.min(15000, Number(timeLimitMs) || 2000)),
    language
  );

  const summary = await executeAgainstTestCases({
    language,
    code,
    testCases: testCases.map((tc, i) => ({
      id: tc.id || `draft-${i + 1}`,
      input: String(tc.input ?? ''),
      expectedOutput: String(tc.expectedOutput ?? ''),
      isHidden: !!tc.isHidden,
      matchAnyLine: !!tc.matchAnyLine,
    })),
    timeLimitMs: effectiveTimeLimitMs,
    memoryLimitMb: Math.max(32, Math.min(2048, Number(memoryLimitMb) || 256)),
    stopOnFirstFail: false,
    harness,
  });

  res.json(summary);
});

export default router;
