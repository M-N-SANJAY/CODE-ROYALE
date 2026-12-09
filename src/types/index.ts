export type Role = 'owner' | 'admin' | 'consumer';

export type Language = 'javascript' | 'python' | 'cpp' | 'java';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type SubmissionVerdict =
  | 'ACCEPTED'
  | 'WRONG_ANSWER'
  | 'TIME_LIMIT_EXCEEDED'
  | 'RUNTIME_ERROR'
  | 'MEMORY_LIMIT_EXCEEDED'
  | 'COMPILE_ERROR';

export interface User {
  id: string;
  username: string;
  name: string;
  email: string;
  password?: string;
  role: Role;
  avatar: string;
  rating: number;
  solvedCount: {
    easy: number;
    medium: number;
    hard: number;
  };
  country?: string;
  isBanned?: boolean;
  registeredAt: string;
}

export interface TestCase {
  id: string;
  input: string;
  expectedOutput: string;
  explanation?: string;
  isHidden?: boolean;
}

export interface BoilerplateCode {
  javascript: string;
  python: string;
  cpp: string;
  java: string;
}

export interface Problem {
  id: string;
  title: string;
  slug: string;
  difficulty: Difficulty;
  category: string;
  tags: string[];
  timeLimitMs: number;
  memoryLimitMb: number;
  acceptanceRate: number;
  likes: number;
  dislikes: number;
  description: string;
  inputFormat: string;
  outputFormat: string;
  examples: {
    input: string;
    output: string;
    explanation?: string;
  }[];
  constraints: string[];
  hints: string[];
  boilerplate: BoilerplateCode;
  sampleTestCases: TestCase[];
  hiddenTestCases: TestCase[];
  hiddenTestCasesCount?: number;
  createdBy?: string;
  createdAt: string;
}

export interface TestCaseResult {
  id: string;
  index: number;
  input?: string;
  expectedOutput?: string;
  actualOutput?: string;
  passed: boolean;
  verdict: SubmissionVerdict | 'EXECUTED';
  runtimeMs: number;
  memoryMb?: number;
  stdout?: string;
  stderr?: string;
  errorMessage?: string;
  isHidden?: boolean;
}

export interface ExecutionResult {
  verdict: SubmissionVerdict;
  runtimeMs: number;
  memoryMb: number;
  passedTestCases: number;
  totalTestCases: number;
  results: TestCaseResult[];
  failedTestCase?: {
    caseNumber?: number;
    isHidden?: boolean;
    verdict?: SubmissionVerdict;
    input?: string;
    expected?: string;
    actual?: string;
    stderr?: string;
    errorMessage?: string;
  };
  stdout?: string;
  errorMessage?: string;
  submissionId?: string;
}

export interface RuntimeInfo {
  available: boolean;
  label: string;
  version?: string;
  reason?: string;
}

export interface RuntimeStatusResponse {
  mode: 'local' | 'docker' | 'judge0';
  languages: Record<Language, RuntimeInfo>;
}

export interface Submission {
  id: string;
  problemId: string;
  problemTitle: string;
  userId: string;
  username: string;
  language: Language;
  code: string;
  verdict: SubmissionVerdict;
  runtimeMs: number;
  memoryMb: number;
  passedTestCases: number;
  totalTestCases: number;
  errorMessage?: string;
  failedCaseIndex?: number | null;
  submittedAt: string;
  contestId?: string;
}

export type AntiCheatStrictness = 'standard' | 'strict' | 'extreme';

export interface ContestProblemRef {
  problemId: string;
  points: number;
  title: string;
  difficulty: Difficulty;
  orderIndex?: number;
}

export interface Contest {
  id: string;
  title: string;
  description: string;
  accessCode: string; // e.g. "ROYALE-2026"
  isPrivate: boolean;
  startTime: string; // ISO string
  endTime: string; // ISO string
  durationMinutes: number; // e.g. 90
  status: 'UPCOMING' | 'LIVE' | 'ENDED';
  statusOverride?: 'UPCOMING' | 'LIVE' | 'ENDED' | null;
  problems: ContestProblemRef[];
  antiCheatStrictness: AntiCheatStrictness;
  allowPaste: boolean;
  maxTabSwitchesAllowed: number;
  createdBy: string;
  registeredUserIds: string[];
  participantCount?: number;
  createdAt: string;
}

export interface ContestProblemScore {
  problemId: string;
  isSolved: boolean;
  solvedTimeMinutes: number;
  attempts: number;
  points: number;
}

export interface ContestStanding {
  rank: number;
  userId: string;
  username: string;
  country: string;
  avatar: string;
  totalScore: number;
  totalPenaltyTime: number; // minutes including wrong attempt penalty
  problemScores: Record<string, ContestProblemScore>;
  isDisqualified?: boolean;
  dqReason?: string;
  cheatRiskScore: number; // 0 - 100
  violationsCount: number;
}

export type ViolationType =
  | 'TAB_SWITCH'
  | 'FULLSCREEN_EXIT'
  | 'PASTE_DROP'
  | 'DEVTOOLS_OPEN'
  | 'RAPID_KEYSTROKES'
  | 'SUSPICIOUS_TOKEN_MATCH'
  | 'WINDOW_BLUR';

export interface AntiCheatEvent {
  id: string;
  contestId: string;
  userId: string;
  username: string;
  problemId?: string;
  type: ViolationType;
  severity: 'low' | 'medium' | 'high' | 'critical';
  details: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export interface PlagiarismReport {
  id: string;
  contestId: string;
  problemId: string;
  problemTitle: string;
  user1: {
    userId: string;
    username: string;
    code: string;
  };
  user2: {
    userId: string;
    username: string;
    code: string;
  };
  similarityPercentage: number;
  sharedTokenCount: number;
  detectedAt: string;
  status: 'PENDING_REVIEW' | 'CONFIRMED_COLLUSION' | 'CLEARED';
}

export interface SystemAuditLog {
  id: string;
  actorId: string;
  actorUsername: string;
  actorRole: Role;
  action: string;
  targetId?: string;
  targetType?: 'user' | 'problem' | 'contest' | 'anti_cheat';
  details: string;
  timestamp: string;
}
