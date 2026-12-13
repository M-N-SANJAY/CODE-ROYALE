export type Role = 'owner' | 'admin' | 'consumer';
export type Language = 'javascript' | 'python' | 'cpp' | 'java';
export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type ProblemType = 'function' | 'linked_list' | 'binary_tree' | 'stdio';
export type ParamType =
  | 'int'
  | 'long'
  | 'float'
  | 'boolean'
  | 'string'
  | 'int[]'
  | 'float[]'
  | 'string[]'
  | 'int[][]'
  | 'ListNode'
  | 'TreeNode'
  | 'Node';
export type ReturnType = ParamType | 'void';

export interface FunctionParam {
  name: string;
  type: ParamType;
}

export interface FunctionSignature {
  functionName: string;
  params: FunctionParam[];
  returnType: ReturnType;
}

export type SubmissionVerdict =
  | 'ACCEPTED'
  | 'WRONG_ANSWER'
  | 'TIME_LIMIT_EXCEEDED'
  | 'RUNTIME_ERROR'
  | 'MEMORY_LIMIT_EXCEEDED'
  | 'COMPILE_ERROR';

export interface UserRecord {
  id: string;
  username: string;
  name: string;
  email: string;
  password_hash: string;
  role: Role;
  avatar: string;
  rating: number | null;
  max_rating: number | null;
  contests_participated: number;
  solved_easy: number;
  solved_medium: number;
  solved_hard: number;
  country: string;
  is_banned: number;
  registered_at: string;
}

export interface TestCaseItem {
  id: string;
  input: string;
  expectedOutput: string;
  explanation?: string;
  isHidden?: boolean;
  matchAnyLine?: boolean;
}

export interface ExecutionTestCaseInput {
  id: string;
  input: string;
  expectedOutput?: string;
  isHidden?: boolean;
  matchAnyLine?: boolean;
}

export interface RawTestCaseResult {
  id: string;
  index: number;
  input: string;
  expectedOutput: string;
  actualOutput: string;
  userStdout?: string;
  matchAnyLine?: boolean;
  passed: boolean;
  verdict: SubmissionVerdict | 'EXECUTED';
  runtimeMs: number;
  memoryMb: number;
  stdout: string;
  stderr: string;
  errorMessage?: string;
  isHidden: boolean;
}

export interface ExecutionSummary {
  verdict: SubmissionVerdict;
  runtimeMs: number;
  memoryMb: number;
  passedTestCases: number;
  totalTestCases: number;
  results: RawTestCaseResult[];
  errorMessage?: string;
  failedCaseIndex?: number;
}

export interface RuntimeInfo {
  available: boolean;
  label: string;
  version?: string;
  reason?: string;
}

export interface RuntimeStatus {
  mode: 'local' | 'docker' | 'judge0';
  languages: Record<Language, RuntimeInfo>;
}

export interface ExecutionHarnessConfig {
  problemType: ProblemType;
  functionSignature?: FunctionSignature | null;
  driverCode?: Partial<Record<Language, string>> | null;
}

export interface ExecutionDriver {
  execute(params: {
    language: Language;
    code: string;
    testCases: ExecutionTestCaseInput[];
    timeLimitMs: number;
    memoryLimitMb: number;
    stopOnFirstFail?: boolean;
    harness?: ExecutionHarnessConfig;
  }): Promise<ExecutionSummary>;
  getRuntimeStatus(): RuntimeStatus;
}
