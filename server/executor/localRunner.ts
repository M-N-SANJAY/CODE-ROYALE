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

const MAX_OUTPUT_BYTES = 2 * 1024 * 1024; // 2 MB per stream
const COMPILE_TIMEOUT_MS = 15_000;

interface DetectedBinaries {
  nodeCmd: string | null;
  nodeVersion?: string;
  pythonCmd: string | null;
  pythonVersion?: string;
  javacCmd: string | null;
  javaCmd: string | null;
  javaVersion?: string;
  cppCmd: string | null;
  cppVersion?: string;
}

function probeCommand(cmd: string, args: string[]): string | null {
  try {
    const out = execFileSync(cmd, args, {
      encoding: 'utf8',
      timeout: 3000,
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
    });
    return out.trim().split(/\r?\n/)[0] || 'available';
  } catch (err: unknown) {
    const e = err as { stderr?: string; stdout?: string; status?: number };
    // Some tools like `java -version` print to stderr on exit 0; execFileSync captures stdout only unless failed
    if (e && typeof e.status === 'number' && e.status === 0 && (e.stderr || e.stdout)) {
      return (e.stderr || e.stdout || '').trim().split(/\r?\n/)[0];
    }
    return null;
  }
}

function probeCommandBoth(cmd: string, args: string[]): string | null {
  try {
    const res = execFileSync(cmd, args, {
      encoding: 'utf8',
      timeout: 3000,
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
    });
    return res.trim().split(/\r?\n/)[0] || 'available';
  } catch {
    return null;
  }
}

function probeJava(): { javac: string | null; java: string | null; version?: string } {
  const javacOut = probeCommandBoth('javac', ['-version']);
  if (!javacOut) return { javac: null, java: null };
  // `java -version` writes to stderr; verify binary exists via `java --version` (JDK 11+)
  const javaVer = probeCommandBoth('java', ['--version']) || javacOut;
  if (!javaVer) return { javac: null, java: null };
  return { javac: 'javac', java: 'java', version: javaVer };
}

function detectBinaries(): DetectedBinaries {
  const nodeVersion = probeCommand('node', ['-v']);

  let pythonCmd: string | null = null;
  let pythonVersion: string | undefined;
  for (const candidate of ['python', 'python3', 'py']) {
    const ver = probeCommand(candidate, candidate === 'py' ? ['-3', '--version'] : ['--version']);
    if (ver && ver.toLowerCase().includes('python')) {
      pythonCmd = candidate;
      pythonVersion = ver;
      break;
    }
  }

  const javaProbe = probeJava();

  let cppCmd: string | null = null;
  let cppVersion: string | undefined;
  for (const candidate of ['g++', 'clang++']) {
    const ver = probeCommand(candidate, ['--version']);
    if (ver) {
      cppCmd = candidate;
      cppVersion = ver;
      break;
    }
  }

  return {
    nodeCmd: nodeVersion ? 'node' : null,
    nodeVersion: nodeVersion || undefined,
    pythonCmd,
    pythonVersion,
    javacCmd: javaProbe.javac,
    javaCmd: javaProbe.java,
    javaVersion: javaProbe.version,
    cppCmd,
    cppVersion,
  };
}

let cachedBinaries: DetectedBinaries | null = null;

function getBinaries(): DetectedBinaries {
  if (!cachedBinaries) {
    cachedBinaries = detectBinaries();
  }
  return cachedBinaries;
}

export function refreshLocalRuntimes(): DetectedBinaries {
  cachedBinaries = detectBinaries();
  return cachedBinaries;
}

function getSafeEnv(): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = {};
  const keepKeys = [
    'PATH',
    'Path',
    'SYSTEMROOT',
    'SystemRoot',
    'TEMP',
    'TMP',
    'HOME',
    'USERPROFILE',
    'LANG',
    'LC_ALL',
  ];
  for (const k of keepKeys) {
    if (process.env[k]) env[k] = process.env[k];
  }
  return env;
}

function killProcessTree(pid: number | undefined, fallbackKill: () => void) {
  if (!pid) {
    fallbackKill();
    return;
  }
  if (process.platform === 'win32') {
    try {
      const killer = spawn('taskkill', ['/PID', String(pid), '/T', '/F'], {
        windowsHide: true,
        stdio: 'ignore',
      });
      killer.on('error', () => {
        fallbackKill();
      });
    } catch {
      fallbackKill();
    }
  } else {
    fallbackKill();
  }
}

function runCommandWithLimits(params: {
  cmd: string;
  args: string[];
  cwd: string;
  stdinData: string;
  timeoutMs: number;
}): Promise<{
  stdout: string;
  stderr: string;
  exitCode: number | null;
  timedOut: boolean;
  runtimeMs: number;
  spawnError?: string;
}> {
  return new Promise((resolve) => {
    const startNs = process.hrtime.bigint();
    let timedOut = false;
    let settled = false;
    let stdoutBuf = '';
    let stderrBuf = '';

    const child = spawn(params.cmd, params.args, {
      cwd: params.cwd,
      env: getSafeEnv(),
      windowsHide: true,
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    const timer = setTimeout(() => {
      timedOut = true;
      killProcessTree(child.pid, () => {
        try {
          child.kill('SIGKILL');
        } catch {
          // ignore
        }
      });
    }, params.timeoutMs);

    const finish = (exitCode: number | null, spawnError?: string) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      const elapsedMs = Math.max(
        1,
        Math.round(Number(process.hrtime.bigint() - startNs) / 1_000_000)
      );
      resolve({
        stdout: stdoutBuf,
        stderr: stderrBuf,
        exitCode,
        timedOut,
        runtimeMs: elapsedMs,
        spawnError,
      });
    };

    child.on('error', (err) => {
      finish(null, err.message);
    });

    child.stdout?.on('data', (chunk: Buffer) => {
      if (stdoutBuf.length < MAX_OUTPUT_BYTES) {
        stdoutBuf += chunk.toString('utf8').slice(0, MAX_OUTPUT_BYTES - stdoutBuf.length);
      }
    });

    child.stderr?.on('data', (chunk: Buffer) => {
      if (stderrBuf.length < MAX_OUTPUT_BYTES) {
        stderrBuf += chunk.toString('utf8').slice(0, MAX_OUTPUT_BYTES - stderrBuf.length);
      }
    });

    // Prevent unhandled EPIPE if child exits before reading stdin
    child.stdin?.on('error', () => {});
    if (child.stdin) {
      if (params.stdinData) {
        child.stdin.write(params.stdinData);
      }
      child.stdin.end();
    }

    child.on('close', (code) => {
      finish(code);
    });
  });
}

function isOutOfMemory(stderr: string, exitCode: number | null): boolean {
  if (exitCode === 137) return true;
  const lower = stderr.toLowerCase();
  return (
    lower.includes('javascript heap out of memory') ||
    lower.includes('outofmemoryerror') ||
    lower.includes('memoryerror') ||
    lower.includes('std::bad_alloc') ||
    lower.includes('allocation failed')
  );
}

function detectJavaClassName(code: string): string {
  const match = code.match(/public\s+class\s+([A-Za-z_][A-Za-z0-9_]*)/);
  if (match && match[1]) return match[1];
  const anyClass = code.match(/class\s+([A-Za-z_][A-Za-z0-9_]*)/);
  return anyClass?.[1] || 'Main';
}

export class LocalExecutionDriver implements ExecutionDriver {
  getRuntimeStatus(): RuntimeStatus {
    const bins = getBinaries();
    const languages: Record<Language, RuntimeInfo> = {
      javascript: {
        available: !!bins.nodeCmd,
        label: 'JavaScript (Node.js)',
        version: bins.nodeVersion,
        reason: bins.nodeCmd ? undefined : 'Node.js binary not found on PATH',
      },
      python: {
        available: !!bins.pythonCmd,
        label: 'Python 3',
        version: bins.pythonVersion,
        reason: bins.pythonCmd ? undefined : 'Python 3 binary not found on PATH',
      },
      java: {
        available: !!(bins.javacCmd && bins.javaCmd),
        label: 'Java (JDK)',
        version: bins.javaVersion,
        reason: bins.javacCmd && bins.javaCmd ? undefined : 'javac/java not found on PATH',
      },
      cpp: {
        available: !!bins.cppCmd,
        label: 'C++ 17',
        version: bins.cppVersion,
        reason: bins.cppCmd
          ? undefined
          : 'No g++ or clang++ compiler found on PATH. Install MinGW/g++ or switch EXECUTION_MODE to docker/judge0.',
      },
    };
    return { mode: 'local', languages };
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
    const bins = getBinaries();
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'code-royale-'));

    try {
      let runCmd = '';
      let runArgs: string[] = [];

      // 1. Prepare / Compile source code once
      if (language === 'javascript') {
        if (!bins.nodeCmd) {
          return this.buildGlobalError('COMPILE_ERROR', 'Node.js runtime is not available on the server.', testCases);
        }
        const filePath = path.join(tempDir, 'main.js');
        fs.writeFileSync(filePath, wrappedCode, 'utf8');
        runCmd = bins.nodeCmd;
        runArgs = [`--max-old-space-size=${Math.max(64, memoryLimitMb)}`, filePath];
      } else if (language === 'python') {
        if (!bins.pythonCmd) {
          return this.buildGlobalError('COMPILE_ERROR', 'Python 3 runtime is not available on the server.', testCases);
        }
        const filePath = path.join(tempDir, 'main.py');
        fs.writeFileSync(filePath, wrappedCode, 'utf8');
        runCmd = bins.pythonCmd;
        runArgs = bins.pythonCmd === 'py' ? ['-3', '-u', filePath] : ['-u', filePath];
      } else if (language === 'java') {
        if (!bins.javacCmd || !bins.javaCmd) {
          return this.buildGlobalError('COMPILE_ERROR', 'JDK (javac/java) is not available on the server.', testCases);
        }
        const className = detectJavaClassName(wrappedCode);
        const javaFile = path.join(tempDir, `${className}.java`);
        fs.writeFileSync(javaFile, wrappedCode, 'utf8');

        const compileRes = await runCommandWithLimits({
          cmd: bins.javacCmd,
          args: ['-encoding', 'UTF-8', javaFile],
          cwd: tempDir,
          stdinData: '',
          timeoutMs: COMPILE_TIMEOUT_MS,
        });

        if (compileRes.timedOut || compileRes.exitCode !== 0 || compileRes.spawnError) {
          const errMsg = compileRes.timedOut
            ? 'Compilation timed out.'
            : (compileRes.stderr || compileRes.stdout || compileRes.spawnError || 'Java compilation failed.');
          return this.buildGlobalError('COMPILE_ERROR', errMsg.trim(), testCases);
        }

        runCmd = bins.javaCmd;
        runArgs = [`-Xmx${Math.max(64, memoryLimitMb)}m`, '-cp', tempDir, className];
      } else if (language === 'cpp') {
        if (!bins.cppCmd) {
          return this.buildGlobalError(
            'COMPILE_ERROR',
            'C++ compiler (g++ / clang++) is not installed on this machine. Install MinGW g++ or configure EXECUTION_MODE=docker / judge0.',
            testCases
          );
        }
        const cppFile = path.join(tempDir, 'main.cpp');
        const outExe = path.join(tempDir, process.platform === 'win32' ? 'main.exe' : 'main');
        fs.writeFileSync(cppFile, wrappedCode, 'utf8');

        const compileRes = await runCommandWithLimits({
          cmd: bins.cppCmd,
          args: ['-O2', '-std=c++17', cppFile, '-o', outExe],
          cwd: tempDir,
          stdinData: '',
          timeoutMs: COMPILE_TIMEOUT_MS,
        });

        if (compileRes.timedOut || compileRes.exitCode !== 0 || compileRes.spawnError) {
          const errMsg = compileRes.timedOut
            ? 'Compilation timed out.'
            : (compileRes.stderr || compileRes.stdout || compileRes.spawnError || 'C++ compilation failed.');
          return this.buildGlobalError('COMPILE_ERROR', errMsg.trim(), testCases);
        }

        runCmd = outExe;
        runArgs = [];
      }

      // 2. Execute against each test case with real stdin/stdout & time limit
      const results: RawTestCaseResult[] = [];
      let passedCount = 0;
      let maxRuntimeMs = 0;
      let overallVerdict: SubmissionVerdict = 'ACCEPTED';
      let firstErrorMessage: string | undefined;
      let failedCaseIndex: number | undefined;

      for (let i = 0; i < testCases.length; i++) {
        const tc = testCases[i];
        const exec = await runCommandWithLimits({
          cmd: runCmd,
          args: runArgs,
          cwd: tempDir,
          stdinData: tc.input,
          timeoutMs: timeLimitMs,
        });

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
        } else if (exec.spawnError) {
          caseVerdict = 'RUNTIME_ERROR';
          caseError = exec.spawnError;
        } else if (exec.exitCode !== 0) {
          if (isOutOfMemory(exec.stderr, exec.exitCode)) {
            caseVerdict = 'MEMORY_LIMIT_EXCEEDED';
            caseError = exec.stderr.trim() || `Process exceeded memory limit (${memoryLimitMb} MB).`;
          } else {
            caseVerdict = 'RUNTIME_ERROR';
            caseError = exec.stderr.trim() || `Process exited with code ${exec.exitCode}.`;
          }
        } else if (tc.expectedOutput === undefined) {
          caseVerdict = 'EXECUTED';
          passed = true;
        } else if (outputsMatch(extractedOutput, expectedStr, { matchAnyLine: tc.matchAnyLine, returnType })) {
          caseVerdict = 'ACCEPTED';
          passed = true;
        } else {
          caseVerdict = 'WRONG_ANSWER';
        }

        if (passed) {
          passedCount++;
        } else if (overallVerdict === 'ACCEPTED') {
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

        if (!passed && stopOnFirstFail) {
          break;
        }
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
        // ignore cleanup failure
      }
    }
  }

  private buildGlobalError(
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
