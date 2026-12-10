import type { ExecutionResult, Language, Problem, RuntimeStatusResponse, TestCase } from '../types/index.ts';
import { api } from './api.ts';

export type { ExecutionResult };

export async function runSampleCode(
  problem: Problem,
  language: Language,
  code: string,
  customCases: TestCase[]
): Promise<ExecutionResult> {
  return api.runCode({
    problemId: problem.id,
    language,
    code,
    testCases: customCases.map((tc) => ({
      id: tc.id,
      input: tc.input,
      expectedOutput: tc.expectedOutput || undefined,
      matchAnyLine: !!tc.matchAnyLine,
    })),
  });
}

export async function submitSolutionCode(
  problem: Problem,
  language: Language,
  code: string,
  contestId?: string
): Promise<ExecutionResult> {
  return api.submitCode({
    problemId: problem.id,
    language,
    code,
    contestId,
  });
}

export async function getAvailableRuntimes(): Promise<RuntimeStatusResponse> {
  return api.getRuntimes();
}
