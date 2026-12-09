import { AntiCheatEvent, PlagiarismReport, ViolationType } from '../types';

/**
 * Tokenizes code by stripping comments, string literals, whitespace,
 * and normalizing variable names to detect algorithmic structure similarity.
 */
export function normalizeCodeForSimilarity(code: string): string[] {
  // Strip single-line comments
  let cleaned = code.replace(/\/\/.*$/gm, '');
  // Strip multi-line comments
  cleaned = cleaned.replace(/\/\*[\s\S]*?\*\//g, '');
  // Strip Python comments
  cleaned = cleaned.replace(/#.*$/gm, '');
  
  // Normalize string literals to $STR$
  cleaned = cleaned.replace(/(["'])(?:(?=(\\?))\2.)*?\1/g, '$STR$');
  // Normalize numbers to $NUM$
  cleaned = cleaned.replace(/\b\d+\b/g, '$NUM$');

  // Tokenize keywords and symbols
  const tokens = cleaned
    .replace(/[{}()\[\],;+\-*\/%=<>!&|^~?:.]/g, ' $& ')
    .split(/\s+/)
    .filter(t => t.length > 0);

  return tokens;
}

/**
 * Computes Jaccard similarity and N-Gram token overlap between two code submissions.
 */
export function calculateCodeSimilarity(code1: string, code2: string, nGramSize: number = 3): {
  similarityPercentage: number;
  sharedTokensCount: number;
} {
  const tokens1 = normalizeCodeForSimilarity(code1);
  const tokens2 = normalizeCodeForSimilarity(code2);

  if (tokens1.length === 0 || tokens2.length === 0) {
    return { similarityPercentage: 0, sharedTokensCount: 0 };
  }

  // Create n-grams
  const getNGrams = (tokens: string[]) => {
    const ngrams = new Set<string>();
    for (let i = 0; i <= tokens.length - nGramSize; i++) {
      ngrams.add(tokens.slice(i, i + nGramSize).join('_'));
    }
    return ngrams;
  };

  const set1 = getNGrams(tokens1);
  const set2 = getNGrams(tokens2);

  if (set1.size === 0 || set2.size === 0) {
    return { similarityPercentage: 0, sharedTokensCount: 0 };
  }

  let intersectionCount = 0;
  set1.forEach(gram => {
    if (set2.has(gram)) intersectionCount++;
  });

  const unionCount = set1.size + set2.size - intersectionCount;
  const similarity = unionCount > 0 ? (intersectionCount / unionCount) * 100 : 0;

  return {
    similarityPercentage: +similarity.toFixed(1),
    sharedTokensCount: intersectionCount
  };
}

/**
 * Compares all submissions for a contest problem and identifies potential collusion.
 */
export function analyzeContestPlagiarism(
  contestId: string,
  problemId: string,
  problemTitle: string,
  submissions: { userId: string; username: string; code: string }[]
): PlagiarismReport[] {
  const reports: PlagiarismReport[] = [];

  for (let i = 0; i < submissions.length; i++) {
    for (let j = i + 1; j < submissions.length; j++) {
      const subA = submissions[i];
      const subB = submissions[j];

      if (subA.userId === subB.userId) continue;

      const { similarityPercentage, sharedTokensCount } = calculateCodeSimilarity(subA.code, subB.code);

      // Flag if similarity is above threshold (> 70%)
      if (similarityPercentage >= 70) {
        reports.push({
          id: `plag-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
          contestId,
          problemId,
          problemTitle,
          user1: subA,
          user2: subB,
          similarityPercentage,
          sharedTokenCount: sharedTokensCount,
          detectedAt: new Date().toISOString(),
          status: similarityPercentage >= 85 ? 'CONFIRMED_COLLUSION' : 'PENDING_REVIEW'
        });
      }
    }
  }

  return reports;
}

/**
 * Computes an aggregated Cheat Risk Score (0-100) from telemetry events.
 */
export function calculateCheatRisk(events: AntiCheatEvent[]): {
  score: number;
  level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  reasons: string[];
} {
  let score = 0;
  const reasons: string[] = [];

  const tabSwitches = events.filter(e => e.type === 'TAB_SWITCH');
  const fullscreenExits = events.filter(e => e.type === 'FULLSCREEN_EXIT');
  const pasteDrops = events.filter(e => e.type === 'PASTE_DROP');
  const devtoolsEvents = events.filter(e => e.type === 'DEVTOOLS_OPEN');

  if (tabSwitches.length > 0) {
    const pts = Math.min(45, tabSwitches.length * 15);
    score += pts;
    reasons.push(`${tabSwitches.length} tab-switch violation(s)`);
  }

  if (fullscreenExits.length > 0) {
    const pts = Math.min(30, fullscreenExits.length * 15);
    score += pts;
    reasons.push(`${fullscreenExits.length} fullscreen exit(s)`);
  }

  if (pasteDrops.length > 0) {
    const pts = Math.min(50, pasteDrops.length * 25);
    score += pts;
    reasons.push(`${pasteDrops.length} suspicious external code paste drop(s)`);
  }

  if (devtoolsEvents.length > 0) {
    score += 40;
    reasons.push(`Developer tools inspection attempt`);
  }

  score = Math.min(100, score);

  let level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';
  if (score >= 80) level = 'CRITICAL';
  else if (score >= 50) level = 'HIGH';
  else if (score >= 25) level = 'MEDIUM';

  return { score, level, reasons };
}

/**
 * Request browser fullscreen for secure contest mode.
 */
export async function requestContestFullscreen(): Promise<boolean> {
  try {
    const elem = document.documentElement;
    if (elem.requestFullscreen) {
      await elem.requestFullscreen();
      return true;
    }
  } catch (err) {
    console.warn('Fullscreen request denied or not supported:', err);
  }
  return false;
}

/**
 * Exit browser fullscreen.
 */
export async function exitContestFullscreen(): Promise<void> {
  try {
    if (document.fullscreenElement && document.exitFullscreen) {
      await document.exitFullscreen();
    }
  } catch (err) {
    console.warn('Exit fullscreen error:', err);
  }
}
