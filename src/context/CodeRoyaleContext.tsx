import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AntiCheatEvent,
  Contest,
  ContestStanding,
  PlagiarismReport,
  Problem,
  ProblemListCollection,
  RatingChangeItem,
  Role,
  Submission,
  SystemAuditLog,
  User,
} from '../types';
import { api, getAuthToken, setAuthToken } from '../services/api';

const FALLBACK_GUEST: User = {
  id: 'guest',
  username: 'guest',
  name: 'Guest',
  email: 'guest@coderoyale.dev',
  role: 'consumer',
  avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=guest',
  rating: null,
  maxRating: null,
  contestsParticipated: 0,
  solvedCount: { easy: 0, medium: 0, hard: 0 },
  country: 'US',
  registeredAt: new Date().toISOString(),
};

interface CodeRoyaleContextType {
  currentUser: User;
  users: User[];
  isAuthenticated: boolean;
  isLoading: boolean;
  problems: Problem[];
  contests: Contest[];
  submissions: Submission[];
  antiCheatEvents: AntiCheatEvent[];
  plagiarismReports: PlagiarismReport[];
  auditLogs: SystemAuditLog[];
  standingsMap: Record<string, ContestStanding[]>;
  problemLists: ProblemListCollection[];
  activeContestId: string | null;
  setActiveContestId: (id: string | null) => void;

  // Refresh helpers
  refreshAll: () => Promise<void>;
  refreshProblems: () => Promise<void>;
  refreshContests: () => Promise<void>;
  refreshSubmissions: () => Promise<void>;
  refreshProblemLists: () => Promise<void>;
  refreshProctoring: () => Promise<void>;
  refreshGovernance: () => Promise<void>;
  fetchStandings: (contestId: string) => Promise<ContestStanding[]>;

  // Personal Lists
  createProblemList: (name: string, description?: string) => Promise<ProblemListCollection>;
  deleteProblemList: (id: string) => Promise<void>;
  toggleProblemInList: (listId: string, problemId: string) => Promise<void>;

  // Auth actions
  login: (identifier: string, password: string) => Promise<{ success: boolean; message: string; user?: User }>;
  register: (userData: {
    name: string;
    username: string;
    email: string;
    password: string;
    country?: string;
  }) => Promise<{ success: boolean; message: string; user?: User }>;
  logout: () => Promise<void>;
  switchUser: (userId: string) => Promise<void>;
  switchRole: (role: Role) => Promise<void>;

  // Governance actions (Owner)
  promoteToAdmin: (userId: string) => Promise<void>;
  demoteAdmin: (userId: string) => Promise<void>;
  banUser: (userId: string, reason: string) => Promise<void>;
  unbanUser: (userId: string) => Promise<void>;

  // Problem actions (Admin / Owner)
  addProblem: (problem: Partial<Problem>) => Promise<Problem>;
  updateProblem: (id: string, updates: Partial<Problem>) => Promise<Problem>;
  deleteProblem: (id: string) => Promise<void>;

  // Contest actions
  createContest: (contest: Partial<Contest>) => Promise<Contest>;
  updateContest: (id: string, updates: Partial<Contest>) => Promise<Contest>;
  deleteContest: (id: string) => Promise<void>;
  addProblemToContest: (contestId: string, problemData: Partial<Problem>, points: number) => Promise<Problem>;
  joinContestWithCode: (contestId: string, code: string) => Promise<{ success: boolean; message: string }>;

  // Telemetry & Proctoring
  logAntiCheatEvent: (event: Omit<AntiCheatEvent, 'id' | 'timestamp'>) => Promise<void>;
  disqualifyParticipant: (contestId: string, userId: string, reason: string) => Promise<void>;
  pardonParticipant: (contestId: string, userId: string) => Promise<void>;
  updatePlagiarismStatus: (reportId: string, status: PlagiarismReport['status']) => Promise<void>;
  getContestStandings: (contestId: string) => ContestStanding[];
  finalizeContestRatings: (contestId: string) => Promise<{
    alreadyFinalized: boolean;
    isRated: boolean;
    changes: RatingChangeItem[];
  }>;
}

const CodeRoyaleContext = createContext<CodeRoyaleContextType | undefined>(undefined);

export const CodeRoyaleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User>(FALLBACK_GUEST);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [contests, setContests] = useState<Contest[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [antiCheatEvents, setAntiCheatEvents] = useState<AntiCheatEvent[]>([]);
  const [plagiarismReports, setPlagiarismReports] = useState<PlagiarismReport[]>([]);
  const [auditLogs, setAuditLogs] = useState<SystemAuditLog[]>([]);
  const [standingsMap, setStandingsMap] = useState<Record<string, ContestStanding[]>>({});
  const [problemLists, setProblemLists] = useState<ProblemListCollection[]>([]);
  const [activeContestId, setActiveContestId] = useState<string | null>(null);

  const loadRoleScopedData = useCallback(async (user: User) => {
    const [probsRes, contestsRes, subsRes, demoUsersRes, listsRes] = await Promise.all([
      api.getProblems(),
      api.getContests(),
      api.getSubmissions().catch(() => ({ submissions: [] })),
      api.getDemoUsers().catch(() => ({ users: [] })),
      api.getProblemLists().catch(() => ({ lists: [] })),
    ]);

    setProblems(probsRes.problems);
    setContests(contestsRes.contests);
    setSubmissions(subsRes.submissions);
    setUsers(demoUsersRes.users);
    setProblemLists(listsRes.lists);

    if (user.role === 'admin' || user.role === 'owner') {
      const [evtRes, plagRes, usersRes] = await Promise.all([
        api.getProctorEvents().catch(() => ({ events: [] })),
        api.getPlagiarismReports().catch(() => ({ reports: [] })),
        api.getAdminUsers().catch(() => ({ users: demoUsersRes.users })),
      ]);
      setAntiCheatEvents(evtRes.events);
      setPlagiarismReports(plagRes.reports);
      if (usersRes.users.length > 0) setUsers(usersRes.users);
    } else {
      setAntiCheatEvents([]);
      setPlagiarismReports([]);
    }

    if (user.role === 'owner') {
      const logsRes = await api.getAuditLogs().catch(() => ({ auditLogs: [] }));
      setAuditLogs(logsRes.auditLogs);
    } else {
      setAuditLogs([]);
    }
  }, []);

  const refreshAll = useCallback(async () => {
    setIsLoading(true);
    try {
      let user: User | null = null;
      const existingToken = getAuthToken();

      if (existingToken) {
        try {
          const meRes = await api.me();
          user = meRes.user;
        } catch {
          setAuthToken(null);
        }
      }

      if (!user) {
        // Auto-authenticate default owner session on initial load if not explicitly logged out
        const explicitlyLoggedOut = sessionStorage.getItem('code_royale_logged_out') === '1';
        if (!explicitlyLoggedOut) {
          try {
            const demoRes = await api.demoSwitch({ role: 'owner' });
            setAuthToken(demoRes.token);
            user = demoRes.user;
          } catch {
            // Leave unauthenticated
          }
        }
      }

      if (user) {
        setCurrentUser(user);
        setIsAuthenticated(true);
        await loadRoleScopedData(user);
      } else {
        setCurrentUser(FALLBACK_GUEST);
        setIsAuthenticated(false);
        const [probsRes, contestsRes] = await Promise.all([
          api.getProblems().catch(() => ({ problems: [] })),
          api.getContests().catch(() => ({ contests: [] })),
        ]);
        setProblems(probsRes.problems);
        setContests(contestsRes.contests);
      }
    } finally {
      setIsLoading(false);
    }
  }, [loadRoleScopedData]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const refreshProblems = useCallback(async () => {
    const res = await api.getProblems();
    setProblems(res.problems);
  }, []);

  const refreshContests = useCallback(async () => {
    const res = await api.getContests();
    setContests(res.contests);
  }, []);

  const refreshSubmissions = useCallback(async () => {
    if (!isAuthenticated) return;
    const [subsRes, meRes] = await Promise.all([api.getSubmissions(), api.me().catch(() => null)]);
    setSubmissions(subsRes.submissions);
    if (meRes?.user) setCurrentUser(meRes.user);
    await refreshProblems();
  }, [isAuthenticated, refreshProblems]);

  const refreshProblemLists = useCallback(async () => {
    if (!isAuthenticated) return;
    const res = await api.getProblemLists().catch(() => ({ lists: [] }));
    setProblemLists(res.lists);
  }, [isAuthenticated]);

  const refreshProctoring = useCallback(async () => {
    if (currentUser.role !== 'admin' && currentUser.role !== 'owner') {
      return;
    }
    const [evtRes, plagRes] = await Promise.all([
      api.getProctorEvents(),
      api.getPlagiarismReports(),
    ]);
    setAntiCheatEvents(evtRes.events);
    setPlagiarismReports(plagRes.reports);
  }, [currentUser.role]);

  const refreshGovernance = useCallback(async () => {
    if (currentUser.role !== 'owner') {
      return;
    }
    const [usersRes, logsRes] = await Promise.all([api.getAdminUsers(), api.getAuditLogs()]);
    setUsers(usersRes.users);
    setAuditLogs(logsRes.auditLogs);
  }, [currentUser.role]);

  const createProblemList = async (name: string, description?: string) => {
    const res = await api.createProblemList({ name, description });
    await refreshProblemLists();
    return res.list;
  };

  const deleteProblemList = async (id: string) => {
    await api.deleteProblemList(id);
    setProblemLists((prev) => prev.filter((l) => l.id !== id));
  };

  const toggleProblemInList = async (listId: string, problemId: string) => {
    const target = problemLists.find((l) => l.id === listId);
    const exists = target?.problemIds.includes(problemId);
    const res = exists
      ? await api.removeProblemFromList(listId, problemId)
      : await api.addProblemToList(listId, problemId);
    setProblemLists((prev) => prev.map((l) => (l.id === listId ? res.list : l)));
  };

  const fetchStandings = useCallback(async (contestId: string): Promise<ContestStanding[]> => {
    const res = await api.getContestStandings(contestId);
    setStandingsMap((prev) => ({ ...prev, [contestId]: res.standings }));
    return res.standings;
  }, []);

  const login = async (identifier: string, password: string) => {
    try {
      const res = await api.login(identifier, password);
      sessionStorage.removeItem('code_royale_logged_out');
      setAuthToken(res.token);
      setCurrentUser(res.user);
      setIsAuthenticated(true);
      await loadRoleScopedData(res.user);
      return { success: true, message: res.message, user: res.user };
    } catch (err) {
      return { success: false, message: (err as Error).message };
    }
  };

  const register = async (userData: {
    name: string;
    username: string;
    email: string;
    password: string;
    country?: string;
  }) => {
    try {
      const res = await api.register(userData);
      sessionStorage.removeItem('code_royale_logged_out');
      setAuthToken(res.token);
      setCurrentUser(res.user);
      setIsAuthenticated(true);
      await loadRoleScopedData(res.user);
      return { success: true, message: res.message, user: res.user };
    } catch (err) {
      return { success: false, message: (err as Error).message };
    }
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch {
      // ignore
    }
    sessionStorage.setItem('code_royale_logged_out', '1');
    setAuthToken(null);
    setIsAuthenticated(false);
    setCurrentUser(FALLBACK_GUEST);
    setSubmissions([]);
    setAntiCheatEvents([]);
    setPlagiarismReports([]);
    setAuditLogs([]);
  };

  const switchUser = async (userId: string) => {
    const res = await api.demoSwitch({ userId });
    sessionStorage.removeItem('code_royale_logged_out');
    setAuthToken(res.token);
    setCurrentUser(res.user);
    setIsAuthenticated(true);
    await loadRoleScopedData(res.user);
  };

  const switchRole = async (role: Role) => {
    const res = await api.demoSwitch({ role });
    sessionStorage.removeItem('code_royale_logged_out');
    setAuthToken(res.token);
    setCurrentUser(res.user);
    setIsAuthenticated(true);
    await loadRoleScopedData(res.user);
  };

  const promoteToAdmin = async (userId: string) => {
    await api.updateUserRole(userId, 'admin');
    await loadRoleScopedData(currentUser);
  };

  const demoteAdmin = async (userId: string) => {
    await api.updateUserRole(userId, 'consumer');
    await loadRoleScopedData(currentUser);
  };

  const banUser = async (userId: string, reason: string) => {
    await api.updateUserBan(userId, true, reason);
    await loadRoleScopedData(currentUser);
  };

  const unbanUser = async (userId: string) => {
    await api.updateUserBan(userId, false);
    await loadRoleScopedData(currentUser);
  };

  const addProblem = async (problem: Partial<Problem>): Promise<Problem> => {
    const res = await api.createProblem(problem);
    await refreshProblems();
    return res.problem;
  };

  const updateProblem = async (id: string, updates: Partial<Problem>): Promise<Problem> => {
    const res = await api.updateProblem(id, updates);
    await refreshProblems();
    return res.problem;
  };

  const deleteProblem = async (id: string) => {
    await api.deleteProblem(id);
    await Promise.all([refreshProblems(), refreshContests()]);
  };

  const createContest = async (contest: Partial<Contest>): Promise<Contest> => {
    const res = await api.createContest(contest);
    await refreshContests();
    return res.contest;
  };

  const updateContest = async (id: string, updates: Partial<Contest>): Promise<Contest> => {
    const res = await api.updateContest(id, updates);
    await refreshContests();
    return res.contest;
  };

  const deleteContest = async (id: string) => {
    await api.deleteContest(id);
    await refreshContests();
  };

  const addProblemToContest = async (
    contestId: string,
    problemData: Partial<Problem>,
    points: number
  ): Promise<Problem> => {
    const created = await addProblem(problemData);
    const targetContest = contests.find((c) => c.id === contestId);
    const existingRefs = (targetContest?.problems || []).map((p) => ({
      problemId: p.problemId,
      points: p.points,
    }));
    await api.updateContest(contestId, {
      problems: [...existingRefs, { problemId: created.id, points }] as Contest['problems'],
    });
    await refreshContests();
    return created;
  };

  const joinContestWithCode = async (contestId: string, code: string) => {
    try {
      const res = await api.joinContest(contestId, code);
      await refreshContests();
      return { success: res.success, message: res.message };
    } catch (err) {
      return { success: false, message: (err as Error).message };
    }
  };

  const logAntiCheatEvent = async (eventData: Omit<AntiCheatEvent, 'id' | 'timestamp'>) => {
    try {
      const res = await api.logProctorEvent({
        contestId: eventData.contestId,
        problemId: eventData.problemId,
        type: eventData.type,
        severity: eventData.severity,
        details: eventData.details,
      });
      setAntiCheatEvents((prev) => [res.event, ...prev]);
    } catch {
      // ignore if unauthenticated
    }
  };

  const disqualifyParticipant = async (contestId: string, userId: string, reason: string) => {
    await api.disqualifyParticipant(contestId, userId, reason);
    await fetchStandings(contestId);
  };

  const pardonParticipant = async (contestId: string, userId: string) => {
    await api.pardonParticipant(contestId, userId);
    await fetchStandings(contestId);
    await refreshProctoring().catch(() => {});
  };

  const updatePlagiarismStatus = async (reportId: string, status: PlagiarismReport['status']) => {
    await api.updatePlagiarismStatus(reportId, status);
    setPlagiarismReports((prev) => prev.map((r) => (r.id === reportId ? { ...r, status } : r)));
  };

  const getContestStandings = (contestId: string): ContestStanding[] => {
    return standingsMap[contestId] || [];
  };

  const finalizeContestRatings = async (contestId: string) => {
    const res = await api.finalizeContestRatings(contestId);
    await Promise.all([refreshContests(), fetchStandings(contestId), loadRoleScopedData(currentUser)]);
    const meRes = await api.me().catch(() => null);
    if (meRes?.user) setCurrentUser(meRes.user);
    return {
      alreadyFinalized: res.alreadyFinalized,
      isRated: res.isRated,
      changes: res.changes,
    };
  };

  return (
    <CodeRoyaleContext.Provider
      value={{
        currentUser,
        users,
        isAuthenticated,
        isLoading,
        problems,
        contests,
        submissions,
        antiCheatEvents,
        plagiarismReports,
        auditLogs,
        standingsMap,
        problemLists,
        activeContestId,
        setActiveContestId,
        refreshAll,
        refreshProblems,
        refreshContests,
        refreshSubmissions,
        refreshProblemLists,
        refreshProctoring,
        refreshGovernance,
        fetchStandings,
        createProblemList,
        deleteProblemList,
        toggleProblemInList,
        login,
        register,
        logout,
        switchUser,
        switchRole,
        promoteToAdmin,
        demoteAdmin,
        banUser,
        unbanUser,
        addProblem,
        updateProblem,
        deleteProblem,
        createContest,
        updateContest,
        deleteContest,
        addProblemToContest,
        joinContestWithCode,
        logAntiCheatEvent,
        disqualifyParticipant,
        pardonParticipant,
        updatePlagiarismStatus,
        getContestStandings,
        finalizeContestRatings,
      }}
    >
      {children}
    </CodeRoyaleContext.Provider>
  );
};

export const useCodeRoyale = () => {
  const context = useContext(CodeRoyaleContext);
  if (!context) {
    throw new Error('useCodeRoyale must be used within a CodeRoyaleProvider');
  }
  return context;
};
