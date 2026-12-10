import type {
  AntiCheatEvent,
  BoilerplateCode,
  CampaignResponse,
  Contest,
  ContestStanding,
  ContestSubmissionItem,
  ExecutionResult,
  FunctionSignature,
  Language,
  PlagiarismReport,
  Problem,
  ProblemListCollection,
  ProblemNote,
  ProblemNoteSummary,
  ProblemType,
  RankedUser,
  RatingChangeItem,
  RatingHistoryEntry,
  Role,
  RuntimeStatusResponse,
  Submission,
  SystemAuditLog,
  TestCase,
  User,
} from '../types/index.ts';

const TOKEN_KEY = 'code_royale_token';

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers = new Headers(init.headers);
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (!(init.body instanceof FormData) && init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(`/api${path}`, {
    ...init,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  // Auth
  login: (identifier: string, password: string) =>
    apiFetch<{ token: string; user: User; message: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    }),

  register: (payload: { name: string; username: string; email: string; password: string; country?: string }) =>
    apiFetch<{ token: string; user: User; message: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  demoSwitch: (payload: { userId?: string; role?: Role }) =>
    apiFetch<{ token: string; user: User }>('/auth/demo-switch', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  logout: () => apiFetch<{ ok: boolean }>('/auth/logout', { method: 'POST' }),

  me: () => apiFetch<{ user: User }>('/auth/me'),

  // Users & Rankings
  getDemoUsers: () => apiFetch<{ users: User[] }>('/users/demo'),
  getAdminUsers: () => apiFetch<{ users: User[] }>('/admin/users'),
  getGlobalRankings: () => apiFetch<{ rankings: RankedUser[] }>('/rankings'),
  getUserRatingHistory: (userId: string) =>
    apiFetch<{ history: RatingHistoryEntry[] }>(`/users/${userId}/rating-history`),
  updateUserRole: (userId: string, role: Role) =>
    apiFetch<{ user: User }>(`/owner/users/${userId}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    }),
  updateUserBan: (userId: string, isBanned: boolean, reason?: string) =>
    apiFetch<{ user: User }>(`/owner/users/${userId}/ban`, {
      method: 'PATCH',
      body: JSON.stringify({ isBanned, reason }),
    }),
  getAuditLogs: () => apiFetch<{ auditLogs: SystemAuditLog[] }>('/owner/audit-logs'),

  // Problems
  getProblems: () => apiFetch<{ problems: Problem[] }>('/problems'),
  getProblem: (id: string) => apiFetch<{ problem: Problem }>(`/problems/${id}`),
  createProblem: (payload: Partial<Problem>) =>
    apiFetch<{ problem: Problem }>('/admin/problems', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateProblem: (id: string, payload: Partial<Problem>) =>
    apiFetch<{ problem: Problem }>(`/admin/problems/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteProblem: (id: string) =>
    apiFetch<{ ok: boolean }>(`/admin/problems/${id}`, { method: 'DELETE' }),
  generateProblemTemplates: (payload: {
    problemType: ProblemType;
    functionSignature?: FunctionSignature | null;
  }) =>
    apiFetch<{ boilerplate: BoilerplateCode }>('/admin/problems/generate-templates', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  autoRateProblem: (payload: {
    title: string;
    description: string;
    tags?: string[];
    constraints?: string[];
    problemType?: ProblemType;
    complexityConstraint?: string;
  }) =>
    apiFetch<{
      rating: number;
      battleTier: string;
      difficulty: 'Easy' | 'Medium' | 'Hard';
      reasoning: string;
      engine: 'llm' | 'rating-model';
    }>('/admin/problems/auto-rate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  parseTestCaseFiles: (files: File[]) => {
    const form = new FormData();
    files.forEach((f) => form.append('files', f));
    return apiFetch<{
      testCases: Array<{ input: string; expectedOutput: string; sourceName: string }>;
      warnings: string[];
    }>('/admin/problems/parse-testcases', {
      method: 'POST',
      body: form,
    });
  },

  // Execution
  getRuntimes: () => apiFetch<RuntimeStatusResponse>('/execute/runtimes'),
  runCode: (payload: {
    problemId?: string;
    language: Language;
    code: string;
    testCases: Array<{ id?: string; input: string; expectedOutput?: string; matchAnyLine?: boolean }>;
  }) =>
    apiFetch<ExecutionResult>('/execute/run', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  submitCode: (payload: {
    problemId: string;
    language: Language;
    code: string;
    contestId?: string;
  }) =>
    apiFetch<ExecutionResult>('/execute/submit', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  verifyAdminSolution: (payload: {
    language: Language;
    code: string;
    testCases: TestCase[];
    timeLimitMs: number;
    memoryLimitMb: number;
    problemType?: ProblemType;
    functionSignature?: FunctionSignature | null;
    driverCode?: Partial<Record<Language, string>> | null;
  }) =>
    apiFetch<ExecutionResult>('/admin/execute/verify', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Contests
  getContests: () => apiFetch<{ contests: Contest[] }>('/contests'),
  createContest: (payload: Partial<Contest>) =>
    apiFetch<{ contest: Contest }>('/admin/contests', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateContest: (id: string, payload: Partial<Contest>) =>
    apiFetch<{ contest: Contest }>(`/admin/contests/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteContest: (id: string) =>
    apiFetch<{ ok: boolean }>(`/admin/contests/${id}`, { method: 'DELETE' }),
  joinContest: (contestId: string, accessCode: string) =>
    apiFetch<{ success: boolean; message: string }>(`/contests/${contestId}/join`, {
      method: 'POST',
      body: JSON.stringify({ accessCode }),
    }),
  getContestStandings: (contestId: string) =>
    apiFetch<{ standings: ContestStanding[] }>(`/contests/${contestId}/standings`),
  getContestSubmissions: (contestId: string) =>
    apiFetch<{ submissions: ContestSubmissionItem[] }>(`/contests/${contestId}/submissions`),
  finalizeContestRatings: (contestId: string) =>
    apiFetch<{ ok: boolean; alreadyFinalized: boolean; isRated: boolean; changes: RatingChangeItem[] }>(
      `/admin/contests/${contestId}/finalize-ratings`,
      { method: 'POST' }
    ),
  disqualifyParticipant: (contestId: string, userId: string, reason: string) =>
    apiFetch<{ ok: boolean }>(`/admin/contests/${contestId}/disqualify`, {
      method: 'POST',
      body: JSON.stringify({ userId, reason }),
    }),
  pardonParticipant: (contestId: string, userId: string) =>
    apiFetch<{ ok: boolean }>(`/admin/contests/${contestId}/pardon`, {
      method: 'POST',
      body: JSON.stringify({ userId }),
    }),

  // Submissions & Proctoring
  getSubmissions: (problemId?: string, contestId?: string) => {
    const qs = new URLSearchParams();
    if (problemId) qs.set('problemId', problemId);
    if (contestId) qs.set('contestId', contestId);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiFetch<{ submissions: Submission[] }>(`/submissions${suffix}`);
  },
  getProctorEvents: () => apiFetch<{ events: AntiCheatEvent[] }>('/proctor/events'),
  logProctorEvent: (payload: {
    contestId: string;
    problemId?: string;
    type: string;
    severity: string;
    details: string;
  }) =>
    apiFetch<{ event: AntiCheatEvent }>('/proctor/events', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getPlagiarismReports: () => apiFetch<{ reports: PlagiarismReport[] }>('/admin/proctor/plagiarism'),
  updatePlagiarismStatus: (id: string, status: PlagiarismReport['status']) =>
    apiFetch<{ ok: boolean }>(`/admin/proctor/plagiarism/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  // Personal Notes & Custom Lists
  getProblemNote: (problemId: string) =>
    apiFetch<{ note: ProblemNote }>(`/problems/${problemId}/note`),
  saveProblemNote: (problemId: string, content: string) =>
    apiFetch<{ note: ProblemNote }>(`/problems/${problemId}/note`, {
      method: 'PUT',
      body: JSON.stringify({ content }),
    }),
  getAllNotes: () => apiFetch<{ notes: ProblemNoteSummary[] }>('/notes'),

  getProblemLists: () => apiFetch<{ lists: ProblemListCollection[] }>('/lists'),
  createProblemList: (payload: { name: string; description?: string }) =>
    apiFetch<{ list: ProblemListCollection }>('/lists', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateProblemList: (id: string, payload: { name?: string; description?: string }) =>
    apiFetch<{ list: ProblemListCollection }>(`/lists/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteProblemList: (id: string) =>
    apiFetch<{ ok: boolean }>(`/lists/${id}`, { method: 'DELETE' }),
  addProblemToList: (listId: string, problemId: string) =>
    apiFetch<{ list: ProblemListCollection }>(`/lists/${listId}/problems`, {
      method: 'POST',
      body: JSON.stringify({ problemId }),
    }),
  removeProblemFromList: (listId: string, problemId: string) =>
    apiFetch<{ list: ProblemListCollection }>(`/lists/${listId}/problems/${problemId}`, {
      method: 'DELETE',
    }),

  // Warfare Campaign
  getCampaign: () => apiFetch<CampaignResponse>('/campaign'),
  toggleSectorSkip: (sectorId: string, skip?: boolean) =>
    apiFetch<{ ok: boolean; skipped: boolean }>(`/campaign/sectors/${sectorId}/skip`, {
      method: 'POST',
      body: JSON.stringify(typeof skip === 'boolean' ? { skip } : {}),
    }),
  addCampaignMission: (
    sectorId: string,
    payload: {
      missionId?: string;
      problemId: string;
      missionType?: 'main' | 'side_quest' | 'boss';
      codename?: string;
      storyHook?: string;
      xpReward?: number;
      requiredSectors?: string[];
      isBossHidden?: boolean;
    }
  ) =>
    apiFetch<{ mission: unknown }>(`/admin/campaign/sectors/${sectorId}/missions`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  removeCampaignMission: (sectorId: string, missionOrProblemId: string) =>
    apiFetch<{ ok: boolean }>(`/admin/campaign/sectors/${sectorId}/missions/${missionOrProblemId}`, {
      method: 'DELETE',
    }),
};
