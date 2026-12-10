import { getDb } from '../db.ts';
import { computeContestStandings } from './contestStandings.ts';

export interface RatingInput {
  userId: string;
  username: string;
  rank: number;
  score: number;
  maxPossibleScore: number;
  oldRating: number | null;
  contestsParticipated: number;
}

export interface RatingOutput {
  userId: string;
  username: string;
  rank: number;
  oldRating: number | null;
  newRating: number;
  delta: number;
  performanceRating: number;
}

const INITIAL_PRIOR = 1500;
const MIN_RATING = 100;

function winProbability(ri: number, rj: number): number {
  return 1 / (1 + Math.pow(10, (ri - rj) / 400));
}

function expectedSeedForRating(candidateRating: number, fieldRatings: number[], selfIndex: number): number {
  let seed = 1;
  for (let j = 0; j < fieldRatings.length; j++) {
    if (j === selfIndex) continue;
    seed += winProbability(candidateRating, fieldRatings[j]);
  }
  return seed;
}

function solveRatingForTargetSeed(targetSeed: number, fieldRatings: number[], selfIndex: number): number {
  let lo = 100;
  let hi = 4000;
  for (let iter = 0; iter < 50; iter++) {
    const mid = (lo + hi) / 2;
    const seed = expectedSeedForRating(mid, fieldRatings, selfIndex);
    if (seed > targetSeed) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return (lo + hi) / 2;
}

/**
 * Codeforces / Elo-MMR Hybrid Rating Engine:
 * - Unrated players enter with internal prior 1500 (never displayed until they compete).
 * - Pairwise logistic win probability predicts each contestant's expected seed.
 * - Geometric mean m_i = sqrt(actualRank * expectedSeed) dampens noise.
 * - First-time contestants receive a slightly higher K-weight (0.65) to converge quickly,
 *   while established players use K = 0.5, with a zero-sum inflation guard across the field.
 */
export function computeContestRatings(participants: RatingInput[]): RatingOutput[] {
  const n = participants.length;
  if (n === 0) return [];

  // Tie-adjusted average ranks for participants sharing the exact same rank
  const rankGroups = new Map<number, number[]>();
  participants.forEach((p, idx) => {
    const arr = rankGroups.get(p.rank) || [];
    arr.push(idx);
    rankGroups.set(p.rank, arr);
  });

  const effectiveRanks = new Array<number>(n);
  for (const [, indices] of rankGroups.entries()) {
    const sortedPosSum = indices.reduce((acc, _, idxPos) => acc + (participants[indices[0]].rank + idxPos), 0);
    const avgRank = sortedPosSum / indices.length;
    for (const idx of indices) {
      effectiveRanks[idx] = avgRank;
    }
  }

  if (n === 1) {
    const p = participants[0];
    const prior = p.oldRating ?? INITIAL_PRIOR;
    const ratio = p.maxPossibleScore > 0 ? Math.max(0, Math.min(1, p.score / p.maxPossibleScore)) : 0;
    const performanceRating = Math.round(1250 + 550 * ratio);
    const weight = p.oldRating === null ? 0.65 : 0.5;
    const newRating = Math.max(MIN_RATING, Math.round(prior + weight * (performanceRating - prior)));
    const delta = p.oldRating === null ? newRating : newRating - p.oldRating;
    return [
      {
        userId: p.userId,
        username: p.username,
        rank: p.rank,
        oldRating: p.oldRating,
        newRating,
        delta,
        performanceRating,
      },
    ];
  }

  const priors = participants.map((p) => p.oldRating ?? INITIAL_PRIOR);
  const rawDeltas = new Array<number>(n);
  const perfRatings = new Array<number>(n);

  for (let i = 0; i < n; i++) {
    const seed = expectedSeedForRating(priors[i], priors, i);
    const actualRank = effectiveRanks[i];
    const geomMeanRank = Math.sqrt(Math.max(1, actualRank) * Math.max(1, seed));

    const targetRating = solveRatingForTargetSeed(geomMeanRank, priors, i);
    const perfRating = solveRatingForTargetSeed(actualRank, priors, i);

    const kFactor = participants[i].oldRating === null ? 0.6 : 0.5;
    rawDeltas[i] = Math.round((targetRating - priors[i]) * kFactor);
    perfRatings[i] = Math.round(Math.max(MIN_RATING, Math.min(3800, perfRating)));
  }

  // Zero-sum inflation adjustment (only applied when field has >= 3 participants)
  let inflationShift = 0;
  if (n >= 3) {
    const sumDeltas = rawDeltas.reduce((a, b) => a + b, 0);
    inflationShift = Math.trunc(-sumDeltas / n);
  }

  return participants.map((p, i) => {
    const adjustedDelta = rawDeltas[i] + inflationShift;
    const newRating = Math.max(MIN_RATING, priors[i] + adjustedDelta);
    const actualDelta = p.oldRating === null ? newRating - priors[i] : newRating - p.oldRating;
    return {
      userId: p.userId,
      username: p.username,
      rank: p.rank,
      oldRating: p.oldRating,
      newRating,
      delta: actualDelta,
      performanceRating: perfRatings[i],
    };
  });
}

export function finalizeContestRatings(contestId: string): {
  alreadyFinalized: boolean;
  isRated: boolean;
  changes: RatingOutput[];
} {
  const db = getDb();
  const contest = db
    .prepare('SELECT id, title, is_rated, ratings_finalized FROM contests WHERE id = ?')
    .get(contestId) as
    | { id: string; title: string; is_rated: number; ratings_finalized: number }
    | undefined;

  if (!contest) {
    throw new Error('Contest not found.');
  }

  if (!contest.is_rated) {
    return { alreadyFinalized: false, isRated: false, changes: [] };
  }

  if (contest.ratings_finalized) {
    const existing = db
      .prepare(
        `SELECT rh.user_id, u.username, rh.rank, rh.old_rating, rh.new_rating, rh.delta, rh.performance_rating
         FROM rating_history rh
         JOIN users u ON u.id = rh.user_id
         WHERE rh.contest_id = ?
         ORDER BY rh.rank ASC`
      )
      .all(contestId) as unknown as Array<{
      user_id: string;
      username: string;
      rank: number;
      old_rating: number | null;
      new_rating: number;
      delta: number;
      performance_rating: number;
    }>;

    return {
      alreadyFinalized: true,
      isRated: true,
      changes: existing.map((r) => ({
        userId: r.user_id,
        username: r.username,
        rank: r.rank,
        oldRating: r.old_rating,
        newRating: r.new_rating,
        delta: r.delta,
        performanceRating: r.performance_rating,
      })),
    };
  }

  const standings = computeContestStandings(contestId);
  const eligible = standings.filter((s) => !s.isDisqualified && s.hasSubmitted);

  if (eligible.length === 0) {
    db.prepare('UPDATE contests SET ratings_finalized = 1 WHERE id = ?').run(contestId);
    return { alreadyFinalized: false, isRated: true, changes: [] };
  }

  const probTotals = db
    .prepare('SELECT COALESCE(SUM(points), 0) AS total FROM contest_problems WHERE contest_id = ?')
    .get(contestId) as { total: number };
  const maxPossibleScore = probTotals.total || 1;

  const userRows = db
    .prepare('SELECT id, rating, max_rating, contests_participated FROM users')
    .all() as unknown as Array<{
    id: string;
    rating: number | null;
    max_rating: number | null;
    contests_participated: number;
  }>;
  const userMap = new Map(userRows.map((u) => [u.id, u]));

  const inputs: RatingInput[] = eligible.map((s, idx) => {
    const u = userMap.get(s.userId);
    return {
      userId: s.userId,
      username: s.username,
      rank: idx + 1,
      score: s.totalScore,
      maxPossibleScore,
      oldRating: u?.rating ?? null,
      contestsParticipated: u?.contests_participated ?? 0,
    };
  });

  // Preserve tie ranks among eligible submitted contestants
  for (let i = 0; i < eligible.length; i++) {
    if (
      i > 0 &&
      eligible[i].totalScore === eligible[i - 1].totalScore &&
      eligible[i].totalPenaltyTime === eligible[i - 1].totalPenaltyTime
    ) {
      inputs[i].rank = inputs[i - 1].rank;
    }
  }

  const changes = computeContestRatings(inputs);
  const now = new Date().toISOString();

  const updateUser = db.prepare(
    `UPDATE users
     SET rating = ?,
         max_rating = CASE WHEN max_rating IS NULL OR ? > max_rating THEN ? ELSE max_rating END,
         contests_participated = contests_participated + 1
     WHERE id = ?`
  );
  const insertHist = db.prepare(
    `INSERT OR REPLACE INTO rating_history (
      id, user_id, contest_id, contest_title, rank, participants_count,
      old_rating, new_rating, delta, performance_rating, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  for (const ch of changes) {
    updateUser.run(ch.newRating, ch.newRating, ch.newRating, ch.userId);
    insertHist.run(
      `rh-${contestId}-${ch.userId}`,
      ch.userId,
      contestId,
      contest.title,
      ch.rank,
      changes.length,
      ch.oldRating,
      ch.newRating,
      ch.delta,
      ch.performanceRating,
      now
    );
  }

  db.prepare('UPDATE contests SET ratings_finalized = 1 WHERE id = ?').run(contestId);

  return { alreadyFinalized: false, isRated: true, changes };
}
