import {
  ExecutionDriver,
  ExecutionHarnessConfig,
  ExecutionSummary,
  ExecutionTestCaseInput,
  Language,
  RuntimeStatus,
} from '../types.ts';
import { DockerExecutionDriver } from './dockerRunner.ts';
import { Judge0ExecutionDriver } from './judge0Runner.ts';
import { LocalExecutionDriver, refreshLocalRuntimes } from './localRunner.ts';

function getActiveDriver(): ExecutionDriver {
  const mode = (process.env.EXECUTION_MODE || 'local').toLowerCase();
  if (mode === 'docker') return new DockerExecutionDriver();
  if (mode === 'judge0') return new Judge0ExecutionDriver();
  return new LocalExecutionDriver();
}

export function getRuntimeStatus(): RuntimeStatus {
  const driver = getActiveDriver();
  if ((process.env.EXECUTION_MODE || 'local').toLowerCase() === 'local') {
    refreshLocalRuntimes();
  }
  return driver.getRuntimeStatus();
}

export async function executeAgainstTestCases(params: {
  language: Language;
  code: string;
  testCases: ExecutionTestCaseInput[];
  timeLimitMs: number;
  memoryLimitMb: number;
  stopOnFirstFail?: boolean;
  harness?: ExecutionHarnessConfig;
}): Promise<ExecutionSummary> {
  const driver = getActiveDriver();
  return driver.execute(params);
}
