import type { BattleTierName } from '../utils/battleTiers';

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

export interface User {
  id: string;
  username: string;
  name: string;
  email: string;
  password?: string;
  role: Role;
  avatar: string;
  rating: number | null;
  maxRating?: number | null;
  contestsParticipated?: number;
  solvedCount: {
    easy: number;
    medium: number;
    hard: number;
  };
  country?: string;
  isBanned?: boolean;
  registeredAt: string;
}

export interface RankedUser extends User {
  rank: number | null;
  recentDelta: number | null;
}

export interface RatingHistoryEntry {
  id: string;
  userId: string;
  contestId: string;
  contestTitle: string;
  rank: number;
  participantsCount: number;
  oldRating: number | null;
  newRating: number;
  delta: number;
  performanceRating: number;
  createdAt: string;
}

export interface RatingChangeItem {
  userId: string;
  username: string;
  rank: number;
  oldRating: number | null;
  newRating: number;
  delta: number;
  performanceRating: number;
}

export interface TestCase {
  id: string;
  input: string;
  expectedOutput: string;
  explanation?: string;
  isHidden?: boolean;
  matchAnyLine?: boolean;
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
  problemType: ProblemType;
  functionSignature?: FunctionSignature | null;
  driverCode?: Partial<Record<Language, string>> | null;
  complexityConstraint?: string;
  problemRating?: number;
  battleTier?: BattleTierName;
  sampleTestCases: TestCase[];
  hiddenTestCases: TestCase[];
  hiddenTestCasesCount?: number;
  campaignSectorCode?: string | null;
  campaignOrderRank?: number | null;
  createdBy?: string;
  createdAt: string;
}

export interface TestCaseResult {
  id: string;
  index: number;
  input?: string;
  expectedOutput?: string;
  actualOutput?: string;
  userStdout?: string;
  matchAnyLine?: boolean;
  passed: boolean;
  verdict: SubmissionVerdict | 'EXECUTED';
  runtimeMs: number;
  memoryMb?: number;
  stdout?: string;
  stderr?: string;
  errorMessage?: string;
  isHidden?: boolean;
}

export interface ComplexityAnalysis {
  timeComplexity: string;
  spaceComplexity: string;
  timeRank: number;
  explanation: string;
  meetsConstraint: boolean;
  thresholdLabel?: string;
  hybridOverride?: boolean;
  engine: 'llm' | 'static-analyzer';
}

export interface ExecutionResult {
  verdict: SubmissionVerdict;
  runtimeMs: number;
  effectiveTimeLimitMs?: number;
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
    userStdout?: string;
    matchAnyLine?: boolean;
    stderr?: string;
    errorMessage?: string;
  };
  stdout?: string;
  errorMessage?: string;
  submissionId?: string;
  complexityAnalysis?: ComplexityAnalysis;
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
  timeComplexity?: string;
  spaceComplexity?: string;
  complexityExplanation?: string;
  hybridOverride?: boolean;
  complexityEngine?: string;
  submittedAt: string;
  contestId?: string;
}

export interface ContestSubmissionItem {
  id: string;
  problemId: string;
  problemTitle: string;
  contestId: string;
  userId: string;
  username: string;
  language: Language;
  code?: string;
  codeHidden?: boolean;
  verdict: SubmissionVerdict;
  runtimeMs: number;
  memoryMb: number;
  passedTestCases: number;
  totalTestCases: number;
  failedTestCases: number;
  earnedPoints: number;
  maxPoints: number;
  elapsedMinutes: number;
  errorMessage?: string;
  failedCaseIndex?: number | null;
  timeComplexity?: string;
  spaceComplexity?: string;
  complexityExplanation?: string;
  hybridOverride?: boolean;
  submittedAt: string;
}

export type AntiCheatStrictness = 'standard' | 'strict' | 'extreme';

export interface ContestProblemRef {
  problemId: string;
  points: number;
  title: string;
  difficulty: Difficulty;
  problemType?: ProblemType;
  orderIndex?: number;
}

export interface Contest {
  id: string;
  title: string;
  description: string;
  accessCode: string;
  isPrivate: boolean;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  status: 'UPCOMING' | 'LIVE' | 'ENDED';
  statusOverride?: 'UPCOMING' | 'LIVE' | 'ENDED' | null;
  problems: ContestProblemRef[];
  antiCheatStrictness: AntiCheatStrictness;
  allowPaste: boolean;
  maxTabSwitchesAllowed: number;
  penaltyMinutes: number;
  allowPartialScoring: boolean;
  isRated: boolean;
  ratingsFinalized: boolean;
  allowedLanguages: Language[];
  createdBy: string;
  registeredUserIds: string[];
  participantCount?: number;
  createdAt: string;
}

export interface ContestProblemScore {
  problemId: string;
  isSolved: boolean;
  isPartial?: boolean;
  earnedPoints?: number;
  maxPoints?: number;
  bestPassedCases?: number;
  totalCases?: number;
  solvedTimeMinutes: number;
  attempts: number;
  points: number;
  lastSubmittedAt?: string;
}

export interface ContestStanding {
  rank: number;
  userId: string;
  username: string;
  country: string;
  avatar: string;
  userRating?: number | null;
  ratingDelta?: number | null;
  totalScore: number;
  totalPenaltyTime: number;
  problemScores: Record<string, ContestProblemScore>;
  isDisqualified?: boolean;
  dqReason?: string;
  cheatRiskScore: number;
  violationsCount: number;
  hasSubmitted?: boolean;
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

export interface ProblemNote {
  problemId: string;
  content: string;
  updatedAt: string | null;
}

export interface ProblemNoteSummary {
  problemId: string;
  problemTitle: string;
  difficulty: Difficulty;
  problemRating: number;
  battleTier: BattleTierName;
  content: string;
  updatedAt: string;
}

export interface ProblemListCollection {
  id: string;
  userId: string;
  name: string;
  description: string;
  problemIds: string[];
  createdAt: string;
  updatedAt: string;
}

export type CampaignMissionType = 'main' | 'side_quest' | 'boss';

export interface AgentCaseFile {
  dossierCode: string;
  callsign: string;
  rank: string;
  division: string;
  roleSummary: string;
  powers: string[];
  scopeTopics: string[];
  complexityProfile: Array<{ operation: string; time: string; space: string }>;
  doctrine: string[];
  stopPointNote?: string;
}

export interface MissingAgentGate {
  sectorId: string;
  code: string;
  agentName: string;
}

export interface CrossUnlockRef {
  sectorId: string;
  sectorCode: string;
  agentName: string;
  missionTitle: string;
  codename: string;
}

export interface CampaignMission {
  id: string;
  sectorId: string;
  problemId: string | null;
  problemTitle: string;
  problemDifficulty: Difficulty | null;
  problemRating: number | null;
  battleTier: BattleTierName | null;
  complexityConstraint?: string | null;
  tags: string[];
  orderIndex: number;
  missionType: CampaignMissionType;
  codename: string;
  storyHook: string;
  xpReward: number;
  status: 'solved' | 'attempted' | 'unsolved';
  requiredSectors: string[];
  missingAgents: MissingAgentGate[];
  isBossHidden: boolean;
  isBossHiddenForPlayers?: boolean;
  isRedacted: boolean;
  isPlayable: boolean;
  missionLocked: boolean;
}

export type CampaignSectorStatus = 'locked' | 'unlocked' | 'cleared' | 'conquered' | 'skipped' | 'recon';

export interface CampaignSector {
  id: string;
  code: string;
  orderIndex: number;
  tier: number;
  track: string;
  agentName: string;
  agentRank: string;
  title: string;
  subtitle: string;
  codename: string;
  storyBrief: string;
  topics: string[];
  prerequisites: string[];
  isSkippable: boolean;
  isMandatory: boolean;
  isStandalone: boolean;
  isSkipped: boolean;
  arsenalRequiredCount: number;
  userArsenalSolved: number;
  arsenalMissing: number;
  arsenalLocked: boolean;
  lockReason: 'prerequisites' | 'arsenal' | 'both' | null;
  mapX: number;
  mapY: number;
  badgeTitle: string;
  themeColor: string;
  status: CampaignSectorStatus;
  mainTotal: number;
  mainSolved: number;
  playableMainTotal: number;
  playableMainSolved: number;
  coreMainTotal?: number;
  coreMainSolved?: number;
  bossTotal?: number;
  bossSolved?: number;
  bossXpReward?: number;
  caseFile: AgentCaseFile;
  unlocksCrossMissions: CrossUnlockRef[];
  missions: CampaignMission[];
}

export interface CampaignSummary {
  totalXp: number;
  rankTitle: string;
  nextRankTitle: string | null;
  nextRankXp: number | null;
  conqueredSectors: number;
  clearedSectors?: number;
  totalSectors: number;
  solvedMissions: number;
  totalMissions: number;
  totalPlayableMissions: number;
  arsenalSolved: number;
  nextArsenalThreshold: number | null;
  nextArsenalSectorCode: string | null;
  nextArsenalAgentName: string | null;
}

export interface CampaignResponse {
  sectors: CampaignSector[];
  summary: CampaignSummary;
}

export interface CampaignNavContext {
  sectorId: string;
  sectorCode: string;
  agentName: string;
  currentMissionTitle: string;
  isBoss?: boolean;
  prevMission?: { problemId: string; title: string } | null;
  nextMission?: { problemId: string; title: string; isBoss?: boolean } | null;
  sectorJustCleared?: boolean;
  sectorJustConquered?: boolean;
  onGoPrev?: () => void;
  onGoNext?: () => void;
  onReturnToMap?: () => void;
}

export interface CampaignXpSnapshot {
  prevXp: number;
  newXp: number;
  gainedXp: number;
  nextRankXp: number | null;
  rankTitle: string;
  nextRankTitle: string | null;
  prevSectorSolved: number;
  newSectorSolved: number;
  sectorTotal: number;
  bossJustDecrypted: boolean;
  sectorJustCleared?: boolean;
  sectorJustConquered: boolean;
  wasAlreadySolved: boolean;
}
