import {
  ExecutionDriver,
  ExecutionHarnessConfig,
  ExecutionSummary,
  ExecutionTestCaseInput,
  Language,
  RawTestCaseResult,
  RuntimeStatus,
  SubmissionVerdict,
} from '../types.ts';
import { extractHarnessOutput, wrapUserCode } from './codeHarness.ts';
import { normalizeOutput, outputsMatch } from './outputCompare.ts';

// Standard Judge0 CE language IDs
const JUDGE0_LANG_IDS: Record<Language, number> = {
  javascript: 93, // Node.js 18.15.0
  python: 71,     // Python 3.8.1
  cpp: 54,        // C++ (GCC 9.2.0)
  java: 91,       // Java (JDK 17.0.6)
};

function encodeB64(text: string): string {
  return Buffer.from(text, 'utf8').toString('base64');
}

function decodeB64(text: string | null | undefined): string {
  if (!text) return '';
  return Buffer.from(text, 'base64').toString('utf8');
}

function mapJudge0Status(statusId: number): SubmissionVerdict {
  switch (statusId) {
    case 3:
      return 'ACCEPTED';
    case 4:
      return 'WRONG_ANSWER';
    case 5:
      return 'TIME_LIMIT_EXCEEDED';
    case 6:
      return 'COMPILE_ERROR';
    default:
      return 'RUNTIME_ERROR';
  }
}

export class Judge0ExecutionDriver implements ExecutionDriver {
  private readonly baseUrl: string;
  private readonly apiKey: string;

  constructor() {
    this.baseUrl = (process.env.JUDGE0_API_URL || 'https://ce.judge0.com').replace(/\/$/, '');
    this.apiKey = process.env.JUDGE0_API_KEY || '';
  }

  getRuntimeStatus(): RuntimeStatus {
    const configured = !!this.baseUrl;
    const reason = configured ? undefined : 'JUDGE0_API_URL is not configured.';
    return {
      mode: 'judge0',
      languages: {
        javascript: { available: configured, label: 'JavaScript (Judge0 CE)', reason },
        python: { available: configured, label: 'Python 3 (Judge0 CE)', reason },
        java: { available: configured, label: 'Java (Judge0 CE)', reason },
        cpp: { available: configured, label: 'C++ (Judge0 CE)', reason },
      },
    };
  }

  async execute(params: {
    language: Language;
    code: string;
    testCases: ExecutionTestCaseInput[];
    timeLimitMs: number;
    memoryLimitMb: number;
    stopOnFirstFail?: boolean;
    harness?: ExecutionHarnessConfig;
  }): Promise<ExecutionSummary> {
    const { language, code, testCases, timeLimitMs, memoryLimitMb, stopOnFirstFail = false, harness } = params;
    const { wrappedCode, usesSentinel } = wrapUserCode({ language, code, harness });
    const returnType = harness?.functionSignature?.returnType;
    const results: RawTestCaseResult[] = [];
    let passedCount = 0;
    let maxRuntimeMs = 0;
    let maxMemoryMb = 0;
    let overallVerdict: SubmissionVerdict = 'ACCEPTED';
    let firstErrorMessage: string | undefined;
    let failedCaseIndex: number | undefined;

    for (let i = 0; i < testCases.length; i++) {
      const tc = testCases[i];
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (this.apiKey) {
        headers['X-RapidAPI-Key'] = this.apiKey;
      }

      const resp = await fetch(`${this.baseUrl}/submissions?base64_encoded=true&wait=true`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          source_code: encodeB64(wrappedCode),
          language_id: JUDGE0_LANG_IDS[language],
          stdin: encodeB64(tc.input),
          cpu_time_limit: Math.max(0.5, timeLimitMs / 1000),
          memory_limit: Math.max(64, memoryLimitMb) * 1024,
        }),
      });

      if (!resp.ok) {
        const msg = `Judge0 API error (${resp.status}): ${await resp.text()}`;
        return {
          verdict: 'RUNTIME_ERROR',
          runtimeMs: 0,
          memoryMb: 0,
          passedTestCases: 0,
          totalTestCases: testCases.length,
          results,
          errorMessage: msg,
          failedCaseIndex: i,
        };
      }

      const data = (await resp.json()) as {
        stdout?: string | null;
        stderr?: string | null;
        compile_output?: string | null;
        time?: string | null;
        memory?: number | null;
        status?: { id: number; description: string };
      };

      const stdout = decodeB64(data.stdout);
      const stderr = decodeB64(data.stderr);
      const compileErr = decodeB64(data.compile_output);
      const runtimeMs = Math.max(1, Math.round((Number(data.time) || 0.001) * 1000));
      const memoryMb = data.memory ? +(data.memory / 1024).toFixed(1) : 0;

      maxRuntimeMs = Math.max(maxRuntimeMs, runtimeMs);
      maxMemoryMb = Math.max(maxMemoryMb, memoryMb);

      const statusId = data.status?.id ?? 13;
      const { actualOutput: extractedOutput, userStdout } = extractHarnessOutput(stdout, usesSentinel);
      let caseVerdict: SubmissionVerdict | 'EXECUTED' = mapJudge0Status(statusId);
      let passed = false;
      let caseError: string | undefined;

      if (statusId === 6) {
        caseVerdict = 'COMPILE_ERROR';
        caseError = compileErr || data.status?.description || 'Compilation error';
      } else if (statusId === 5) {
        caseVerdict = 'TIME_LIMIT_EXCEEDED';
        caseError = `Execution exceeded time limit of ${timeLimitMs} ms.`;
      } else if (statusId !== 3 && statusId !== 4) {
        caseVerdict = 'RUNTIME_ERROR';
        caseError = stderr || data.status?.description || 'Runtime error';
      } else if (tc.expectedOutput === undefined) {
        caseVerdict = 'EXECUTED';
        passed = true;
      } else if (outputsMatch(extractedOutput, tc.expectedOutput, { matchAnyLine: tc.matchAnyLine, returnType })) {
        caseVerdict = 'ACCEPTED';
        passed = true;
      } else {
        caseVerdict = 'WRONG_ANSWER';
      }

      if (passed) passedCount++;
      else if (overallVerdict === 'ACCEPTED') {
        overallVerdict = caseVerdict === 'EXECUTED' ? 'ACCEPTED' : caseVerdict;
        firstErrorMessage = caseError;
        failedCaseIndex = i;
      }

      results.push({
        id: tc.id,
        index: i + 1,
        input: tc.input,
        expectedOutput: tc.expectedOutput ?? '',
        actualOutput: normalizeOutput(extractedOutput),
        userStdout: normalizeOutput(userStdout),
        matchAnyLine: !!tc.matchAnyLine,
        passed,
        verdict: caseVerdict,
        runtimeMs,
        memoryMb,
        stdout,
        stderr: compileErr || stderr,
        errorMessage: caseError,
        isHidden: !!tc.isHidden,
      });

      if (statusId === 6 || (!passed && stopOnFirstFail)) {
        break;
      }
    }

    return {
      verdict: overallVerdict,
      runtimeMs: Math.max(1, maxRuntimeMs),
      memoryMb: maxMemoryMb,
      passedTestCases: passedCount,
      totalTestCases: testCases.length,
      results,
      errorMessage: firstErrorMessage,
      failedCaseIndex,
    };
  }
}
