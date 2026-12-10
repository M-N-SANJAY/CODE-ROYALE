import { getDb } from '../db.ts';

export interface ContestProblemScoreEntry {
  problemId: string;
  isSolved: boolean;
  isPartial: boolean;
  earnedPoints: number;
  maxPoints: number;
  bestPassedCases: number;
  totalCases: number;
  solvedTimeMinutes: number;
  attempts: number;
  points: number;
  lastSubmittedAt?: string;
}

export interface ContestStandingEntry {
  rank: number;
  userId: string;
  username: string;
  country: string;
  avatar: string;
  userRating: number | null;
  ratingDelta?: number | null;
  totalScore: number;
  totalPenaltyTime: number;
  problemScores: Record<string, ContestProblemScoreEntry>;
  isDisqualified: boolean;
  dqReason?: string;
  cheatRiskScore: number;
  violationsCount: number;
  hasSubmitted: boolean;
}

export function computeCheatRisk(events: Array<{ type: string }>): number {
  let score = 0;
  const tabSwitches = events.filter((e) => e.type === 'TAB_SWITCH').length;
  const fsExits = events.filter((e) => e.type === 'FULLSCREEN_EXIT').length;
  const pasteDrops = events.filter((e) => e.type === 'PASTE_DROP').length;
  const devtools = events.filter((e) => e.type === 'DEVTOOLS_OPEN').length;
  if (tabSwitches > 0) score += Math.min(45, tabSwitches * 15);
  if (fsExits > 0) score += Math.min(30, fsExits * 15);
  if (pasteDrops > 0) score += Math.min(50, pasteDrops * 25);
  if (devtools > 0) score += 40;
  return Math.min(100, score);
}

export function computeContestStandings(contestId: string): ContestStandingEntry[] {
  const db = getDb();
  const contest = db
    .prepare('SELECT id, start_time, penalty_minutes, allow_partial_scoring, ratings_finalized FROM contests WHERE id = ?')
    .get(contestId) as
    | {
        id: string;
        start_time: string;
        penalty_minutes: number;
        allow_partial_scoring: number;
        ratings_finalized: number;
      }
    | undefined;

  if (!contest) return [];

  const contestProbs = db
    .prepare('SELECT problem_id, points FROM contest_problems WHERE contest_id = ? ORDER BY order_index ASC')
    .all(contestId) as unknown as Array<{ problem_id: string; points: number }>;

  const regs = db
    .prepare(
      `SELECT cr.user_id, cr.is_disqualified, cr.dq_reason, u.username, u.country, u.avatar, u.rating
       FROM contest_registrations cr
       JOIN users u ON u.id = cr.user_id
       WHERE cr.contest_id = ?`
    )
    .all(contestId) as unknown as Array<{
    user_id: string;
    is_disqualified: number;
    dq_reason: string | null;
    username: string;
    country: string;
    avatar: string;
    rating: number | null;
  }>;

  const subs = db
    .prepare(
      `SELECT user_id, problem_id, verdict, passed_test_cases, total_test_cases, submitted_at
       FROM submissions
       WHERE contest_id = ?
       ORDER BY submitted_at ASC`
    )
    .all(contestId) as unknown as Array<{
    user_id: string;
    problem_id: string;
    verdict: string;
    passed_test_cases: number;
    total_test_cases: number;
    submitted_at: string;
  }>;

  const events = db
    .prepare('SELECT user_id, type FROM anti_cheat_events WHERE contest_id = ?')
    .all(contestId) as unknown as Array<{ user_id: string; type: string }>;

  const ratingRows = contest.ratings_finalized
    ? (db
        .prepare('SELECT user_id, delta FROM rating_history WHERE contest_id = ?')
        .all(contestId) as unknown as Array<{ user_id: string; delta: number }>)
    : [];
  const deltaMap = new Map(ratingRows.map((r) => [r.user_id, r.delta]));

  const startMs = new Date(contest.start_time).getTime();
  const penaltyPerWrong = Math.max(0, contest.penalty_minutes ?? 5);
  const allowPartial = !!contest.allow_partial_scoring;

  const standings: ContestStandingEntry[] = regs.map((r) => {
    const userSubs = subs.filter((s) => s.user_id === r.user_id);
    const userEvents = events.filter((e) => e.user_id === r.user_id);
    const problemScores: Record<string, ContestProblemScoreEntry> = {};

    let totalScore = 0;
    let totalPenaltyTime = 0;

    for (const cp of contestProbs) {
      const pSubs = userSubs.filter((s) => s.problem_id === cp.problem_id);
      const maxPoints = cp.points;

      let isSolved = false;
      let bestEarned = 0;
      let bestPassed = 0;
      let totalCases = 0;
      let bestTimeMinutes = 0;
      let attemptsBeforeBest = 0;
      let totalAttempts = 0;
      let lastSubmittedAt: string | undefined;

      for (const s of pSubs) {
        lastSubmittedAt = s.submitted_at;
        totalCases = Math.max(totalCases, s.total_test_cases);

        if (isSolved) continue;
        totalAttempts++;

        const elapsedMins = Math.max(0, Math.round((new Date(s.submitted_at).getTime() - startMs) / 60000));
        const isAC = s.verdict === 'ACCEPTED';

        if (allowPartial) {
          const ratio = s.total_test_cases > 0 ? s.passed_test_cases / s.total_test_cases : 0;
          const pts = isAC ? maxPoints : +(maxPoints * ratio).toFixed(2);

          if (pts > bestEarned || (isAC && !isSolved)) {
            bestEarned = pts;
            bestPassed = s.passed_test_cases;
            bestTimeMinutes = elapsedMins;
            attemptsBeforeBest = totalAttempts - 1;
          }
          if (isAC) {
            isSolved = true;
          }
        } else {
          if (s.passed_test_cases > bestPassed) {
            bestPassed = s.passed_test_cases;
          }
          if (isAC) {
            isSolved = true;
            bestEarned = maxPoints;
            bestPassed = s.total_test_cases;
            bestTimeMinutes = elapsedMins;
            attemptsBeforeBest = totalAttempts - 1;
          }
        }
      }

      const isPartial = allowPartial && !isSolved && bestEarned > 0;
      if (!r.is_disqualified && bestEarned > 0) {
        totalScore = +(totalScore + bestEarned).toFixed(2);
        totalPenaltyTime += bestTimeMinutes + attemptsBeforeBest * penaltyPerWrong;
      }

      problemScores[cp.problem_id] = {
        problemId: cp.problem_id,
        isSolved,
        isPartial,
        earnedPoints: r.is_disqualified ? 0 : bestEarned,
        maxPoints,
        bestPassedCases: bestPassed,
        totalCases,
        solvedTimeMinutes: bestTimeMinutes,
        attempts: totalAttempts,
        points: maxPoints,
        lastSubmittedAt,
      };
    }

    const isDq = !!r.is_disqualified;
    return {
      rank: 0,
      userId: r.user_id,
      username: r.username,
      country: r.country,
      avatar: r.avatar,
      userRating: r.rating ?? null,
      ratingDelta: deltaMap.has(r.user_id) ? deltaMap.get(r.user_id)! : null,
      totalScore: isDq ? 0 : totalScore,
      totalPenaltyTime: isDq ? 999999 : totalPenaltyTime,
      problemScores,
      isDisqualified: isDq,
      dqReason: r.dq_reason || undefined,
      cheatRiskScore: isDq ? 100 : computeCheatRisk(userEvents),
      violationsCount: userEvents.length,
      hasSubmitted: userSubs.length > 0,
    };
  });

  standings.sort((a, b) => {
    if (a.isDisqualified && !b.isDisqualified) return 1;
    if (!a.isDisqualified && b.isDisqualified) return -1;
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    if (a.totalPenaltyTime !== b.totalPenaltyTime) return a.totalPenaltyTime - b.totalPenaltyTime;
    if (a.hasSubmitted !== b.hasSubmitted) return a.hasSubmitted ? -1 : 1;
    return a.username.localeCompare(b.username);
  });

  // Assign competitive tie ranks (1, 1, 3...) for equal (score, penalty) among non-DQ participants
  let currentRank = 1;
  for (let i = 0; i < standings.length; i++) {
    if (i > 0) {
      const prev = standings[i - 1];
      const cur = standings[i];
      const tied =
        !cur.isDisqualified &&
        !prev.isDisqualified &&
        cur.totalScore === prev.totalScore &&
        cur.totalPenaltyTime === prev.totalPenaltyTime &&
        cur.hasSubmitted === prev.hasSubmitted;
      if (!tied) {
        currentRank = i + 1;
      }
    }
    standings[i].rank = currentRank;
  }

  return standings;
}
