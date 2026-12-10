import { Difficulty, ExecutionSummary, Language, ProblemType } from '../types.ts';
import { BattleTierName, difficultyFromRating, getBattleTier } from './battleTiers.ts';

export interface ComplexityAnalysisResult {
  timeComplexity: string;
  spaceComplexity: string;
  timeRank: number;
  explanation: string;
  meetsConstraint: boolean;
  thresholdLabel?: string;
  engine: 'llm' | 'static-analyzer';
}

export interface ParsedComplexityConstraint {
  operator: '<' | '<=';
  targetRank: number;
  targetLabel: string;
  raw: string;
}

export interface AutoProblemRatingResult {
  rating: number;
  battleTier: BattleTierName;
  difficulty: Difficulty;
  reasoning: string;
  engine: 'llm' | 'rating-model';
}

const RANK_LABELS: Record<number, string> = {
  0: 'O(1)',
  1: 'O(log n)',
  2: 'O(sqrt(n))',
  3: 'O(n)',
  4: 'O(n log n)',
  5: 'O(n sqrt(n))',
  6: 'O(n^2)',
  7: 'O(n^2 log n)',
  8: 'O(n^3)',
  9: 'O(2^n)',
  10: 'O(n!)',
  99: 'O(∞)',
};

/**
 * Language-proportional execution time limits so slower interpreted runtimes
 * (Python / Node.js) are never unfairly penalized relative to C++.
 */
export function getEffectiveTimeLimitMs(baseTimeLimitMs: number, language: Language): number {
  const base = Math.max(250, baseTimeLimitMs || 2000);
  switch (language) {
    case 'cpp':
      return base;
    case 'java':
      return Math.round(base * 1.5) + 350;
    case 'javascript':
      return Math.round(base * 2.0);
    case 'python':
      return Math.round(base * 3.0);
  }
}

export function bigOToRank(expr: string): number {
  const norm = expr
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/\*\*/g, '^')
    .replace(/√/g, 'sqrt');

  if (norm.includes('∞') || norm.includes('inf')) return 99;
  if (norm.includes('n!') || norm.includes('factorial')) return 10;
  if (norm.includes('2^n') || norm.includes('2^')) return 9;
  if (norm.includes('n^3') || norm.includes('n*n*n') || norm.includes('n3')) return 8;
  if (norm.includes('n^2log') || norm.includes('n2log')) return 7;
  if (norm.includes('n^2') || norm.includes('n*n') || norm.includes('n2') || norm.includes('v^2')) return 6;
  if (norm.includes('nsqrt') || norm.includes('n*sqrt')) return 5;
  if (norm.includes('nlogn') || norm.includes('n*log') || norm.includes('klogn') || norm.includes('mlogn')) return 4;
  if (norm.includes('sqrt')) return 2;
  if (norm.includes('log')) return 1;
  if (
    norm.includes('(n)') ||
    norm.includes('(v+e)') ||
    norm.includes('(m+n)') ||
    norm.includes('(n+m)') ||
    norm.includes('linear')
  ) {
    return 3;
  }
  if (norm.includes('(1)') || norm.includes('constant')) return 0;
  return 3;
}

export function parseComplexityConstraint(raw?: string | null): ParsedComplexityConstraint | null {
  if (!raw || !raw.trim()) return null;
  const text = raw.trim();
  const lower = text.toLowerCase();

  let operator: '<' | '<=' = '<=';
  if (
    /\b(lesser\s+than|less\s+than|strictly\s+less|strictly\s+below|faster\s+than|better\s+than|under)\b/.test(
      lower
    ) ||
    /(^|[^<>])<([^=]|$)/.test(lower)
  ) {
    operator = '<';
  }
  if (/(<=|or\s+better|at\s+most|not\s+exceed|max)/.test(lower)) {
    operator = '<=';
  }

  const bigOMatch = text.match(/O\s*\([^)]+\)/i);
  let targetRank = 6; // default O(n^2) if user typed e.g. "less than quadratic"
  let targetLabel = 'O(n^2)';

  if (bigOMatch) {
    targetLabel = bigOMatch[0].replace(/\s+/g, '');
    targetRank = bigOToRank(targetLabel);
  } else if (lower.includes('cubic')) {
    targetRank = 8;
    targetLabel = 'O(n^3)';
  } else if (lower.includes('quadratic')) {
    targetRank = 6;
    targetLabel = 'O(n^2)';
  } else if (lower.includes('linearithmic') || lower.includes('n log n') || lower.includes('nlogn')) {
    targetRank = 4;
    targetLabel = 'O(n log n)';
  } else if (lower.includes('linear')) {
    targetRank = 3;
    targetLabel = 'O(n)';
  } else if (lower.includes('logarithmic') || lower.includes('log n')) {
    targetRank = 1;
    targetLabel = 'O(log n)';
  }

  return {
    operator,
    targetRank,
    targetLabel,
    raw: text,
  };
}

export function checkMeetsConstraint(
  timeRank: number,
  constraint: ParsedComplexityConstraint | null
): boolean {
  if (!constraint) return true;
  if (timeRank >= 99) return false;
  return constraint.operator === '<'
    ? timeRank < constraint.targetRank
    : timeRank <= constraint.targetRank;
}

function stripCommentsAndStrings(code: string, language: Language): string {
  if (language === 'python') {
    return code
      .replace(/"""[\s\S]*?"""|'''[\s\S]*?'''/g, '""')
      .replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '""')
      .replace(/#.*$/gm, '');
  }
  return code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '')
    .replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`/g, '""');
}

function classifyLoopKind(header: string, bodySnippet: string): 'infinite' | 'log' | 'sqrt' | 'linear' {
  const h = header.replace(/\s+/g, ' ').trim();
  const isUnconditional =
    /\bwhile\s*\(\s*(true|1)\s*\)/i.test(h) ||
    /\bwhile\s+True\s*:/i.test(h) ||
    /\bfor\s*\(\s*;\s*;\s*\)/.test(h);

  if (isUnconditional) {
    if (!/\b(break|return)\b/.test(bodySnippet)) {
      return 'infinite';
    }
  }

  if (
    /(\*=|\/=|\/\/=|>>=|<<=|>>\s*1|\/\s*2|\/\/\s*2)/.test(h) ||
    /\bmid\b/.test(bodySnippet) && /\b(left|low|lo|l)\b/.test(h) && /\b(right|high|hi|r)\b/.test(h)
  ) {
    return 'log';
  }

  if (/(\*\s*[a-zA-Z_]\w*\s*<=|Math\.sqrt|math\.isqrt|math\.sqrt|sqrt\s*\()/i.test(h)) {
    return 'sqrt';
  }

  // Also inspect body for binary halving when while condition is pointer-based
  if (/^\s*while\b/.test(h) && /(>>=\s*1|\/\/=\s*2|\/=\s*2|\*=\s*2)/.test(bodySnippet)) {
    return 'log';
  }

  return 'linear';
}

function isTwoPointerInnerWhile(header: string, outerHeader: string, bodySnippet: string): boolean {
  if (!/^\s*while\b/.test(header)) return false;
  // Two-pointer inner while advances an outer-scoped pointer without resetting it inside outer loop
  const pointerVars = ['left', 'l', 'i', 'start', 'slow', 'p1'];
  for (const pv of pointerVars) {
    const usedInWhile = new RegExp(`\\b${pv}\\b`).test(header) &&
      new RegExp(`\\b${pv}\\s*(\\+\\+|\\+=\\s*1|=\\s*${pv}\\s*\\+)`).test(bodySnippet);
    const resetInOuter = new RegExp(`\\b${pv}\\s*=`).test(outerHeader);
    if (usedInWhile && !resetInOuter) return true;
  }
  return false;
}

function expandBraceCodeToLines(cleaned: string): string[] {
  let out = '';
  let parenDepth = 0;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (ch === '(') {
      parenDepth++;
      out += ch;
    } else if (ch === ')') {
      parenDepth = Math.max(0, parenDepth - 1);
      out += ch;
      if (parenDepth === 0) {
        // Check if this closes a `for (...)` or `while (...)` header followed by a braceless body
        const recent = out.slice(Math.max(0, out.length - 180));
        if (/\b(?:for|while)\s*\([^()]*\)$/.test(recent)) {
          let j = i + 1;
          while (j < cleaned.length && (cleaned[j] === ' ' || cleaned[j] === '\t')) j++;
          if (cleaned[j] && cleaned[j] !== '{' && cleaned[j] !== '\n') {
            out += '\n';
          }
        }
      }
    } else if (parenDepth === 0 && ch === '{') {
      out += '{\n';
    } else if (parenDepth === 0 && ch === '}') {
      out += '\n}\n';
    } else if (parenDepth === 0 && ch === ';') {
      out += ';\n';
    } else {
      out += ch;
    }
  }

  return out
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
}

function extractBraceLoopBody(lines: string[], startLineIdx: number): string {
  let braceDepth = 0;
  let seenOpen = false;
  const collected: string[] = [];

  for (let i = startLineIdx; i < lines.length && collected.length < 40; i++) {
    const line = lines[i];
    collected.push(line);
    for (const ch of line) {
      if (ch === '{') {
        braceDepth++;
        seenOpen = true;
      } else if (ch === '}') {
        braceDepth--;
      }
    }
    if (seenOpen && braceDepth <= 0) break;
    if (!seenOpen && i > startLineIdx) break;
  }

  return collected.join('\n');
}

function analyzeBraceLanguages(cleaned: string): {
  maxLinearDepth: number;
  hasLogInLinear: boolean;
  hasSqrt: boolean;
  hasInfiniteLoop: boolean;
} {
  const lines = expandBraceCodeToLines(cleaned);
  const stack: Array<{ braceDepth: number; kind: 'infinite' | 'log' | 'sqrt' | 'linear'; header: string }> = [];
  let braceDepth = 0;
  let pendingLoop: { kind: 'infinite' | 'log' | 'sqrt' | 'linear'; header: string; lineIdx: number } | null = null;

  let maxLinearDepth = 0;
  let hasLogInLinear = false;
  let hasSqrt = false;
  let hasInfiniteLoop =
    /\bwhile\s*\(\s*(true|1)\s*\)\s*\{\s*\}/i.test(cleaned) ||
    /\bfor\s*\(\s*;\s*;\s*\)\s*\{\s*\}/.test(cleaned);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (/^(for|while)\b/.test(trimmed)) {
      const bodySnippet = extractBraceLoopBody(lines, i);
      let kind = classifyLoopKind(trimmed, bodySnippet);
      if (kind === 'linear' && stack.length > 0) {
        const outer = stack[stack.length - 1];
        if (isTwoPointerInnerWhile(trimmed, outer.header, bodySnippet)) {
          kind = 'log'; // treat monotonic sliding window pointer as amortized O(1) per outer step
        }
      }
      if (kind === 'infinite') hasInfiniteLoop = true;
      if (kind === 'sqrt') hasSqrt = true;

      if (trimmed.includes('{')) {
        stack.push({ braceDepth: braceDepth + 1, kind, header: trimmed });
      } else {
        pendingLoop = { kind, header: trimmed, lineIdx: i };
      }
    } else if (pendingLoop && trimmed.startsWith('{')) {
      stack.push({ braceDepth: braceDepth + 1, kind: pendingLoop.kind, header: pendingLoop.header });
      pendingLoop = null;
    } else if (pendingLoop && i > pendingLoop.lineIdx && trimmed.length > 0 && !trimmed.startsWith('{')) {
      // Single-line body without braces
      const linearCount =
        stack.filter((s) => s.kind === 'linear').length + (pendingLoop.kind === 'linear' ? 1 : 0);
      maxLinearDepth = Math.max(maxLinearDepth, linearCount);
      if (pendingLoop.kind === 'log' && stack.some((s) => s.kind === 'linear')) hasLogInLinear = true;
      pendingLoop = null;
    }

    for (const ch of line) {
      if (ch === '{') braceDepth++;
      else if (ch === '}') {
        while (stack.length > 0 && stack[stack.length - 1].braceDepth >= braceDepth) {
          stack.pop();
        }
        braceDepth = Math.max(0, braceDepth - 1);
      }
    }

    const linearCount = stack.filter((s) => s.kind === 'linear').length;
    if (linearCount > maxLinearDepth) maxLinearDepth = linearCount;
    if (stack.some((s) => s.kind === 'linear') && stack.some((s) => s.kind === 'log')) {
      hasLogInLinear = true;
    }
  }

  return { maxLinearDepth, hasLogInLinear, hasSqrt, hasInfiniteLoop };
}

function analyzePythonLoops(cleaned: string): {
  maxLinearDepth: number;
  hasLogInLinear: boolean;
  hasSqrt: boolean;
  hasInfiniteLoop: boolean;
} {
  const lines = cleaned.split('\n');
  const stack: Array<{ indent: number; kind: 'infinite' | 'log' | 'sqrt' | 'linear'; header: string }> = [];
  let maxLinearDepth = 0;
  let hasLogInLinear = false;
  let hasSqrt = false;
  let hasInfiniteLoop = false;

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const indent = raw.search(/\S/);

    while (stack.length > 0 && stack[stack.length - 1].indent >= indent) {
      stack.pop();
    }

    if (/^(for|while)\b/.test(trimmed)) {
      const lookahead = lines.slice(i, Math.min(lines.length, i + 15)).join('\n');
      let kind = classifyLoopKind(trimmed, lookahead);
      if (kind === 'linear' && stack.length > 0) {
        const outer = stack[stack.length - 1];
        if (isTwoPointerInnerWhile(trimmed, outer.header, lookahead)) {
          kind = 'log';
        }
      }
      if (kind === 'infinite') hasInfiniteLoop = true;
      if (kind === 'sqrt') hasSqrt = true;
      stack.push({ indent, kind, header: trimmed });

      const linearCount = stack.filter((s) => s.kind === 'linear').length;
      if (linearCount > maxLinearDepth) maxLinearDepth = linearCount;
      if (stack.some((s) => s.kind === 'linear') && stack.some((s) => s.kind === 'log')) {
        hasLogInLinear = true;
      }
    }
  }

  return { maxLinearDepth, hasLogInLinear, hasSqrt, hasInfiniteLoop };
}

function staticAnalyzeComplexity(
  code: string,
  language: Language,
  constraint: ParsedComplexityConstraint | null
): ComplexityAnalysisResult {
  const cleaned = stripCommentsAndStrings(code, language);

  const loopInfo =
    language === 'python' ? analyzePythonLoops(cleaned) : analyzeBraceLanguages(cleaned);

  const hasSort = /(\.sort\s*\(|\bsorted\s*\(|Arrays\.sort\s*\(|Collections\.sort\s*\(|\bsort\s*\(\s*[a-zA-Z_]\w*\.begin)/i.test(
    cleaned
  );

  // Detect binary-search-only loop (1 log loop, 0 linear loops)
  const hasAnyLogLoop =
    /(\bwhile\s*\([^)]*(<=|<)[^)]*\)|while\s+[a-zA-Z_]\w*\s*<=?\s*[a-zA-Z_]\w*:)/.test(cleaned) &&
    /(\bmid\b|>>=\s*1|\/\/=\s*2|\/=\s*2)/.test(cleaned);

  // Recursion inspection
  const fnNames = Array.from(
    cleaned.matchAll(/(?:function|def)\s+([a-zA-Z_]\w*)\s*\(/g)
  ).map((m) => m[1]);
  let maxSelfCalls = 0;
  for (const fn of fnNames) {
    if (['main', 'solve'].includes(fn)) continue;
    const matches = cleaned.match(new RegExp(`\\b${fn}\\s*\\(`, 'g')) || [];
    maxSelfCalls = Math.max(maxSelfCalls, Math.max(0, matches.length - 1));
  }
  const hasMemo = /\b(memo|cache|dp|lru_cache|@cache)\b/i.test(cleaned);

  let timeRank = 0;
  const reasons: string[] = [];

  if (loopInfo.hasInfiniteLoop) {
    timeRank = 99;
    reasons.push('Detected an unbounded loop without a reachable exit condition.');
  } else {
    if (loopInfo.maxLinearDepth >= 3) {
      timeRank = 8;
      reasons.push(`Detected ${loopInfo.maxLinearDepth} nested linear loops.`);
    } else if (loopInfo.maxLinearDepth === 2) {
      timeRank = loopInfo.hasLogInLinear ? 7 : 6;
      reasons.push('Detected 2 nested linear loops.');
    } else if (loopInfo.maxLinearDepth === 1) {
      if (loopInfo.hasSqrt) {
        timeRank = 5;
        reasons.push('Detected linear traversal combined with sqrt bound.');
      } else if (hasSort || loopInfo.hasLogInLinear) {
        timeRank = 4;
        reasons.push(hasSort ? 'Detected sorting O(n log n) with linear pass.' : 'Detected linear loop with logarithmic inner step.');
      } else {
        timeRank = 3;
        reasons.push('Detected single-level linear iteration.');
      }
    } else if (hasSort) {
      timeRank = 4;
      reasons.push('Detected comparison sort O(n log n).');
    } else if (loopInfo.hasSqrt) {
      timeRank = 2;
      reasons.push('Detected sqrt-bounded loop.');
    } else if (hasAnyLogLoop) {
      timeRank = 1;
      reasons.push('Detected binary-halving logarithmic loop.');
    } else if (maxSelfCalls >= 2 && !hasMemo) {
      timeRank = 9;
      reasons.push('Detected unmemoized multi-branch recursion.');
    } else if (maxSelfCalls >= 1) {
      timeRank = hasAnyLogLoop ? 1 : 3;
      reasons.push('Detected linear recursive traversal.');
    } else {
      timeRank = 0;
      reasons.push('Constant-time operations with no loops or recursion.');
    }
  }

  // Space complexity estimation
  let spaceComplexity = 'O(1)';
  if (
    /new\s+\w+\s*\[[^\]]+\]\s*\[|vector\s*<\s*vector|\[\s*\[[^\]]*\]\s*for\b|\bArray\.from\([^)]*Array\.from/i.test(
      cleaned
    )
  ) {
    spaceComplexity = 'O(n^2)';
  } else if (
    /\b(new\s+Map|new\s+Set|new\s+Array|HashMap|HashSet|ArrayList|LinkedList|Stack|Queue|PriorityQueue|deque|defaultdict|Counter|unordered_map|unordered_set|vector<|dp\s*=|memo\s*=|seen\s*=|res\s*=\s*\[\])/i.test(
      cleaned
    ) ||
    /\.push\s*\(|\.append\s*\(/.test(cleaned)
  ) {
    spaceComplexity = 'O(n)';
  } else if (maxSelfCalls >= 1) {
    spaceComplexity = timeRank === 1 ? 'O(log n)' : 'O(n)';
  }

  const timeComplexity = RANK_LABELS[timeRank] || 'O(n)';
  const meetsConstraint = checkMeetsConstraint(timeRank, constraint);

  return {
    timeComplexity,
    spaceComplexity,
    timeRank,
    explanation: reasons.join(' '),
    meetsConstraint,
    thresholdLabel: constraint ? `${constraint.operator} ${constraint.targetLabel}` : undefined,
    engine: 'static-analyzer',
  };
}

async function callLlmJson(prompt: string): Promise<Record<string, unknown> | null> {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();

  if (geminiKey) {
    try {
      const model = process.env.LLM_MODEL?.trim() || 'gemini-2.5-flash';
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 7000);
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: ctrl.signal,
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json', temperature: 0.1 },
          }),
        }
      );
      clearTimeout(timer);
      if (!resp.ok) return null;
      const json = (await resp.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return JSON.parse(text) as Record<string, unknown>;
    } catch {
      return null;
    }
  }

  if (openaiKey) {
    try {
      const base = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
      const model = process.env.LLM_MODEL?.trim() || 'gpt-4o-mini';
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 7000);
      const resp = await fetch(`${base}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`,
        },
        signal: ctrl.signal,
        body: JSON.stringify({
          model,
          temperature: 0.1,
          response_format: { type: 'json_object' },
          messages: [{ role: 'user', content: prompt }],
        }),
      });
      clearTimeout(timer);
      if (!resp.ok) return null;
      const json = (await resp.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const text = json.choices?.[0]?.message?.content;
      if (text) return JSON.parse(text) as Record<string, unknown>;
    } catch {
      return null;
    }
  }

  return null;
}

export async function analyzeCodeComplexity(params: {
  code: string;
  language: Language;
  problemTitle?: string;
  problemDescription?: string;
  constraints?: string[];
  complexityConstraint?: string | null;
}): Promise<ComplexityAnalysisResult> {
  const parsedConstraint = parseComplexityConstraint(params.complexityConstraint);

  const llmJson = await callLlmJson(
    `Analyze the worst-case Big-O time complexity and auxiliary space complexity of this ${params.language} solution for "${params.problemTitle || 'Algorithm Problem'}".
Return JSON ONLY with keys:
- "timeComplexity": string (one of "O(1)", "O(log n)", "O(sqrt(n))", "O(n)", "O(n log n)", "O(n sqrt(n))", "O(n^2)", "O(n^2 log n)", "O(n^3)", "O(2^n)", "O(n!)", "O(∞)")
- "spaceComplexity": string (e.g. "O(1)", "O(log n)", "O(n)", "O(n^2)")
- "explanation": concise 1-sentence justification.

Code:
\`\`\`${params.language}
${params.code}
\`\`\``
  );

  if (llmJson && typeof llmJson.timeComplexity === 'string') {
    const timeComplexity = llmJson.timeComplexity.trim();
    const spaceComplexity =
      typeof llmJson.spaceComplexity === 'string' ? llmJson.spaceComplexity.trim() : 'O(n)';
    const explanation =
      typeof llmJson.explanation === 'string'
        ? llmJson.explanation.trim()
        : 'Analyzed by intelligent complexity model.';
    const timeRank = bigOToRank(timeComplexity);
    return {
      timeComplexity,
      spaceComplexity,
      timeRank,
      explanation,
      meetsConstraint: checkMeetsConstraint(timeRank, parsedConstraint),
      thresholdLabel: parsedConstraint
        ? `${parsedConstraint.operator} ${parsedConstraint.targetLabel}`
        : undefined,
      engine: 'llm',
    };
  }

  return staticAnalyzeComplexity(params.code, params.language, parsedConstraint);
}

/**
 * Enforces the 4 Hybrid Verdict rules:
 * 1. TLE + complexity < threshold -> ACCEPTED (hybridOverride = true)
 * 2. TLE + complexity >= threshold -> TIME_LIMIT_EXCEEDED
 * 3. Passed + complexity >= threshold -> ACCEPTED
 * 4. Passed + complexity < threshold -> ACCEPTED
 */
export function resolveHybridVerdict(
  summary: ExecutionSummary,
  analysis: ComplexityAnalysisResult,
  complexityConstraint?: string | null
): { summary: ExecutionSummary; hybridOverride: boolean } {
  const parsed = parseComplexityConstraint(complexityConstraint);
  if (!parsed) {
    return { summary, hybridOverride: false };
  }

  const hasNonTleFailure = summary.results.some(
    (r) => !r.passed && r.verdict !== 'TIME_LIMIT_EXCEEDED'
  );

  if (
    summary.verdict === 'TIME_LIMIT_EXCEEDED' &&
    !hasNonTleFailure &&
    analysis.timeRank < 99 &&
    analysis.meetsConstraint
  ) {
    const upgradedResults = summary.results.map((r) =>
      r.verdict === 'TIME_LIMIT_EXCEEDED'
        ? {
            ...r,
            passed: true,
            verdict: 'ACCEPTED' as const,
            errorMessage: undefined,
          }
        : r
    );
    return {
      hybridOverride: true,
      summary: {
        ...summary,
        verdict: 'ACCEPTED',
        passedTestCases: summary.totalTestCases,
        results: upgradedResults,
        errorMessage: undefined,
        failedCaseIndex: undefined,
      },
    };
  }

  return { summary, hybridOverride: false };
}

export async function rateProblemAutomatically(params: {
  title: string;
  description: string;
  tags?: string[];
  constraints?: string[];
  problemType?: ProblemType;
  complexityConstraint?: string | null;
}): Promise<AutoProblemRatingResult> {
  const llmJson = await callLlmJson(
    `Rate this competitive programming problem on a 800-3200 scale (800-1099 Recruit/Basic, 1100-1399 Vanguard/Easy-Med, 1400-1699 Elite/Medium, 1700-1999 Warlord/Med-Hard, 2000-2399 Apex/Hard, 2400+ Mythic).
Return JSON ONLY with keys: "rating" (number multiple of 50), "reasoning" (1 short sentence).

Title: ${params.title}
Structure: ${params.problemType || 'function'}
Tags: ${(params.tags || []).join(', ')}
Constraints: ${(params.constraints || []).join('; ')}
Complexity Target: ${params.complexityConstraint || 'none'}
Description: ${params.description.slice(0, 1200)}`
  );

  if (llmJson && typeof llmJson.rating === 'number' && Number.isFinite(llmJson.rating)) {
    const clamped = Math.max(800, Math.min(3200, Math.round(llmJson.rating / 50) * 50));
    const tier = getBattleTier(clamped);
    return {
      rating: clamped,
      battleTier: tier.name,
      difficulty: difficultyFromRating(clamped),
      reasoning:
        typeof llmJson.reasoning === 'string'
          ? llmJson.reasoning.trim()
          : 'Calibrated by intelligent problem rater.',
      engine: 'llm',
    };
  }

  // Deterministic Competitive Programming Rating Model
  const text = `${params.title} ${params.description} ${(params.tags || []).join(' ')}`.toLowerCase();
  let score = 900;
  const factors: string[] = [];

  const topicWeights: Array<[RegExp, number, string]> = [
    [/segment tree|fenwick|bitmask|fft|flow|heavy-light|suffix/, 950, 'Advanced structures/flows'],
    [/dynamic programming|\bdp\b|knapsack|state machine/, 550, 'Dynamic programming'],
    [/graph|dijkstra|topological|union find|dsu|shortest path/, 450, 'Graph algorithms'],
    [/tree|bst|trie|dfs|bfs/, 300, 'Tree/traversal mechanics'],
    [/sliding window|two pointers|monotonic|heap|priority queue/, 250, 'Two-pointer/window/heap techniques'],
    [/binary search|divide and conquer/, 200, 'Binary search reduction'],
    [/linked list/, 150, 'Pointer manipulation'],
    [/hash|map|set|stack|queue/, 120, 'Auxiliary data structures'],
    [/number theory|prime|gcd|modulo/, 100, 'Number theory'],
  ];

  let topicBoost = 0;
  for (const [regex, weight, label] of topicWeights) {
    if (regex.test(text)) {
      if (weight > topicBoost) {
        topicBoost = weight;
        factors.push(label);
      }
    }
  }
  score += topicBoost;

  const constraintBlob = (params.constraints || []).join(' ');
  if (/10\^6|10\^7|10\^9|2\^31/.test(constraintBlob)) {
    score += 150;
    factors.push('Large input scale constraints');
  } else if (/10\^5|5 \* 10\^4/.test(constraintBlob)) {
    score += 100;
    factors.push('Requires sub-quadratic efficiency');
  }

  const parsed = parseComplexityConstraint(params.complexityConstraint);
  if (parsed) {
    if (parsed.targetRank <= 1) {
      score += 200;
      factors.push('Logarithmic complexity bound');
    } else if (parsed.targetRank <= 4) {
      score += 100;
      factors.push('Linear/O(n log n) complexity bound');
    }
  }

  if (params.problemType === 'linked_list' || params.problemType === 'binary_tree') {
    score += 50;
  }

  const finalRating = Math.max(800, Math.min(3200, Math.round(score / 50) * 50));
  const tier = getBattleTier(finalRating);

  return {
    rating: finalRating,
    battleTier: tier.name,
    difficulty: difficultyFromRating(finalRating),
    reasoning: factors.length > 0 ? factors.join(' • ') : 'Foundational implementation & logic.',
    engine: 'rating-model',
  };
}
