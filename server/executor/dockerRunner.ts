import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  ExecutionDriver,
  ExecutionHarnessConfig,
  ExecutionSummary,
  ExecutionTestCaseInput,
  Language,
  RawTestCaseResult,
  RuntimeInfo,
  RuntimeStatus,
  SubmissionVerdict,
} from '../types.ts';
import { extractHarnessOutput, wrapUserCode } from './codeHarness.ts';
import { normalizeOutput, outputsMatch } from './outputCompare.ts';

const MAX_OUTPUT_BYTES = 2 * 1024 * 1024;

function isDockerDaemonRunning(): boolean {
  try {
    execFileSync('docker', ['info', '--format', '{{.ServerVersion}}'], {
      timeout: 3000,
      stdio: 'ignore',
      windowsHide: true,
    });
    return true;
  } catch {
    return false;
  }
}

const DOCKER_IMAGES: Record<Language, string> = {
  javascript: 'node:20-alpine',
  python: 'python:3.12-alpine',
  java: 'eclipse-temurin:21-jdk-alpine',
  cpp: 'gcc:13',
};

function detectJavaClassName(code: string): string {
  const match = code.match(/public\s+class\s+([A-Za-z_][A-Za-z0-9_]*)/);
  if (match && match[1]) return match[1];
  const anyClass = code.match(/class\s+([A-Za-z_][A-Za-z0-9_]*)/);
  return anyClass?.[1] || 'Main';
}

function runDocker(args: string[], stdinData: string, timeoutMs: number): Promise<{
  stdout: string;
  stderr: string;
  exitCode: number | null;
  timedOut: boolean;
  runtimeMs: number;
}> {
  return new Promise((resolve) => {
    const startNs = process.hrtime.bigint();
    let timedOut = false;
    let settled = false;
    let stdout = '';
    let stderr = '';

    const child = spawn('docker', args, {
      windowsHide: true,
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    const timer = setTimeout(() => {
      timedOut = true;
      try {
        child.kill('SIGKILL');
      } catch {
        // ignore
      }
    }, timeoutMs);

    const finish = (exitCode: number | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      const runtimeMs = Math.max(
        1,
        Math.round(Number(process.hrtime.bigint() - startNs) / 1_000_000)
      );
      resolve({ stdout, stderr, exitCode, timedOut, runtimeMs });
    };

    child.on('error', (err) => {
      stderr += err.message;
      finish(1);
    });

    child.stdout?.on('data', (c: Buffer) => {
      if (stdout.length < MAX_OUTPUT_BYTES) stdout += c.toString('utf8');
    });
    child.stderr?.on('data', (c: Buffer) => {
      if (stderr.length < MAX_OUTPUT_BYTES) stderr += c.toString('utf8');
    });

    child.stdin?.on('error', () => {});
    if (child.stdin) {
      if (stdinData) child.stdin.write(stdinData);
      child.stdin.end();
    }

    child.on('close', finish);
  });
}

export class DockerExecutionDriver implements ExecutionDriver {
  getRuntimeStatus(): RuntimeStatus {
    const available = isDockerDaemonRunning();
    const reason = available ? undefined : 'Docker daemon is not running.';
    const languages: Record<Language, RuntimeInfo> = {
      javascript: { available, label: 'JavaScript (Docker node:20-alpine)', reason },
      python: { available, label: 'Python 3 (Docker python:3.12-alpine)', reason },
      java: { available, label: 'Java 21 (Docker temurin:21)', reason },
      cpp: { available, label: 'C++ 17 (Docker gcc:13)', reason },
    };
    return { mode: 'docker', languages };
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
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'code-royale-docker-'));

    try {
      const image = DOCKER_IMAGES[language];
      let innerCmd = '';
      const javaClass = language === 'java' ? detectJavaClassName(wrappedCode) : 'Main';

      if (language === 'javascript') {
        fs.writeFileSync(path.join(tempDir, 'main.js'), wrappedCode, 'utf8');
        innerCmd = `node --max-old-space-size=${Math.max(64, memoryLimitMb)} /work/main.js`;
      } else if (language === 'python') {
        fs.writeFileSync(path.join(tempDir, 'main.py'), wrappedCode, 'utf8');
        innerCmd = 'python3 -u /work/main.py';
      } else if (language === 'java') {
        fs.writeFileSync(path.join(tempDir, `${javaClass}.java`), wrappedCode, 'utf8');
        const comp = await runDocker(
          ['run', '--rm', '--network=none', '-v', `${tempDir}:/work`, '-w', '/work', image, 'javac', `${javaClass}.java`],
          '',
          15_000
        );
        if (comp.exitCode !== 0 || comp.timedOut) {
          return this.failAll('COMPILE_ERROR', comp.stderr || 'Java compilation failed.', testCases);
        }
        innerCmd = `java -Xmx${Math.max(64, memoryLimitMb)}m -cp /work ${javaClass}`;
      } else if (language === 'cpp') {
        fs.writeFileSync(path.join(tempDir, 'main.cpp'), wrappedCode, 'utf8');
        const comp = await runDocker(
          ['run', '--rm', '--network=none', '-v', `${tempDir}:/work`, '-w', '/work', image, 'g++', '-O2', '-std=c++17', 'main.cpp', '-o', '/work/main'],
          '',
          15_000
        );
        if (comp.exitCode !== 0 || comp.timedOut) {
          return this.failAll('COMPILE_ERROR', comp.stderr || 'C++ compilation failed.', testCases);
        }
        innerCmd = '/work/main';
      }

      const results: RawTestCaseResult[] = [];
      let passedCount = 0;
      let maxRuntimeMs = 0;
      let overallVerdict: SubmissionVerdict = 'ACCEPTED';
      let firstErrorMessage: string | undefined;
      let failedCaseIndex: number | undefined;

      for (let i = 0; i < testCases.length; i++) {
        const tc = testCases[i];
        const containerArgs = [
          'run',
          '--rm',
          '-i',
          '--network=none',
          `--memory=${Math.max(64, memoryLimitMb)}m`,
          '--cpus=1',
          '--pids-limit=64',
          '-v',
          `${tempDir}:/work:ro`,
          '-w',
          '/work',
          image,
          'sh',
          '-c',
          innerCmd,
        ];

        const exec = await runDocker(containerArgs, tc.input, timeLimitMs + 1000);
        maxRuntimeMs = Math.max(maxRuntimeMs, exec.runtimeMs);
        const { actualOutput: extractedOutput, userStdout } = extractHarnessOutput(exec.stdout, usesSentinel);
        const normalizedActual = normalizeOutput(extractedOutput);
        const expectedStr = tc.expectedOutput ?? '';

        let caseVerdict: SubmissionVerdict | 'EXECUTED' = 'ACCEPTED';
        let passed = false;
        let caseError: string | undefined;

        if (exec.timedOut) {
          caseVerdict = 'TIME_LIMIT_EXCEEDED';
          caseError = `Execution exceeded time limit of ${timeLimitMs} ms.`;
        } else if (exec.exitCode === 137) {
          caseVerdict = 'MEMORY_LIMIT_EXCEEDED';
          caseError = `Container exceeded memory limit (${memoryLimitMb} MB).`;
        } else if (exec.exitCode !== 0) {
          caseVerdict = 'RUNTIME_ERROR';
          caseError = exec.stderr.trim() || `Exited with code ${exec.exitCode}`;
        } else if (tc.expectedOutput === undefined) {
          caseVerdict = 'EXECUTED';
          passed = true;
        } else if (outputsMatch(extractedOutput, expectedStr, { matchAnyLine: tc.matchAnyLine, returnType })) {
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
          expectedOutput: expectedStr,
          actualOutput: normalizedActual,
          userStdout: normalizeOutput(userStdout),
          matchAnyLine: !!tc.matchAnyLine,
          passed,
          verdict: caseVerdict,
          runtimeMs: exec.runtimeMs,
          memoryMb: 0,
          stdout: exec.stdout,
          stderr: exec.stderr,
          errorMessage: caseError,
          isHidden: !!tc.isHidden,
        });

        if (!passed && stopOnFirstFail) break;
      }

      return {
        verdict: overallVerdict,
        runtimeMs: Math.max(1, maxRuntimeMs),
        memoryMb: 0,
        passedTestCases: passedCount,
        totalTestCases: testCases.length,
        results,
        errorMessage: firstErrorMessage,
        failedCaseIndex,
      };
    } finally {
      try {
        fs.rmSync(tempDir, { recursive: true, force: true });
      } catch {
        // ignore
      }
    }
  }

  private failAll(
    verdict: SubmissionVerdict,
    errorMessage: string,
    testCases: ExecutionTestCaseInput[]
  ): ExecutionSummary {
    return {
      verdict,
      runtimeMs: 0,
      memoryMb: 0,
      passedTestCases: 0,
      totalTestCases: testCases.length,
      results: testCases.map((tc, i) => ({
        id: tc.id,
        index: i + 1,
        input: tc.input,
        expectedOutput: tc.expectedOutput ?? '',
        actualOutput: '',
        passed: false,
        verdict,
        runtimeMs: 0,
        memoryMb: 0,
        stdout: '',
        stderr: errorMessage,
        errorMessage,
        isHidden: !!tc.isHidden,
      })),
      errorMessage,
      failedCaseIndex: 0,
    };
  }
}
