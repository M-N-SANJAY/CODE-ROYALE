import { SubmissionVerdict } from '../types';

export interface MilitaryDispatch {
  callsign: string;
  headline: string;
  body: string;
}

const ACCEPTED_DISPATCHES: MilitaryDispatch[] = [
  {
    callsign: 'OVERWATCH',
    headline: 'TARGET CLEARED — ZONE SECURED',
    body: 'Every test passed cleanly. Enemy defenses are down—stand by for your next mission.',
  },
  {
    callsign: 'VIPER-01',
    headline: 'DIRECT HIT — CLEAN RUN',
    body: 'Your solution ran fast and stayed well within the limits. Claim your XP and push forward.',
  },
  {
    callsign: 'PHANTOM LEAD',
    headline: 'WALL BREACHED — CLEAN ESCAPE',
    body: 'Every hidden test passed without a hitch. Radar shows the zone is completely clear.',
  },
  {
    callsign: 'IRON COMMAND',
    headline: 'LOCK CRACKED — SIGNAL VERIFIED',
    body: 'Your code handled every tricky case smoothly. Uploading your clearance to Command.',
  },
  {
    callsign: 'TALON SIX',
    headline: 'ALL CLEAR — SIGNALS GREEN',
    body: 'Not a single error even on the toughest tests. Great work out there, Ghost-7.',
  },
  {
    callsign: 'REAPER ONE',
    headline: 'ENEMY OUTPOST CLEARED',
    body: 'Every check matched right on target. The squad is moving up to the next checkpoint.',
  },
  {
    callsign: 'SPECTRE HQ',
    headline: 'CODE BROKEN — FULL SYNC',
    body: 'Every hidden test folded without a scratch. The path ahead is open for extraction.',
  },
  {
    callsign: 'DELTA LEAD',
    headline: 'SKIES CLEAR — MISSION PASSED',
    body: 'Your solution beat the clock with plenty of time to spare. Keep that momentum going.',
  },
  {
    callsign: 'ANVIL SIX',
    headline: 'CONVOY SAFE — MISSION COMPLETE',
    body: 'Every trap along the route was disarmed cleanly. Command logged a top score for this run.',
  },
  {
    callsign: 'WRAITH TWO',
    headline: 'SILENT ENTRY COMPLETE',
    body: 'Low memory, fast run time, and zero alarms triggered. Clean work under pressure.',
  },
  {
    callsign: 'CITADEL OPS',
    headline: 'BEACON LIT — ROUTE OPEN',
    body: 'All tests came back 100% green. Gear up and head toward the next objective.',
  },
  {
    callsign: 'STRIKE FOUR',
    headline: 'RIGHT ON TARGET',
    body: 'Fast, reliable, and battle-ready. Command approves moving forward to the next mission.',
  },
  {
    callsign: 'NOMAD LEAD',
    headline: 'OUTPOST CAPTURED — RADIO ONLINE',
    body: 'Your code passed every edge case from smallest to largest. Ready for your next drop.',
  },
  {
    callsign: 'FALCON LEAD',
    headline: 'VICTORY CONFIRMED — NEXT TARGET READY',
    body: 'Heavy stress tests passed with room to spare. Keep pushing forward down the line.',
  },
  {
    callsign: 'SENTINEL PRIME',
    headline: 'MISSION VERIFIED — SECTOR SECURED',
    body: 'Clean logic and strong speed from start to finish. Command marks this mission cleared.',
  },
];

const BOSS_ACCEPTED_DISPATCHES: MilitaryDispatch[] = [
  {
    callsign: 'HIGH COMMAND',
    headline: 'BOSS DEFEATED — DIVISION RECRUITED',
    body: 'The sector boss is down! New routes ahead are unlocked and joint missions are now open.',
  },
  {
    callsign: 'COMMANDER VANCE',
    headline: 'STRONGHOLD CAPTURED — SECTOR YOURS',
    body: 'You broke through the boss defenses under full load. New squad routes and joint ops are ready.',
  },
  {
    callsign: 'OMEGA LEAD',
    headline: 'DECISIVE WIN — BOSS CLEARED',
    body: 'You took down the sector guardian cleanly. Collect your bonus XP and claim your division badge.',
  },
];

const WRONG_ANSWER_DISPATCHES: MilitaryDispatch[] = [
  {
    callsign: 'FIRE CONTROL',
    headline: 'SHOT MISSED — CHECK YOUR LOGIC',
    body: 'Your output did not match on one of the tests. Double-check starting values, signs, and edge indices.',
  },
  {
    callsign: 'OVERWATCH',
    headline: 'TARGET SLIPPED AWAY — RECHECK OUTPUT',
    body: 'The result was slightly off from what we expected. Look closely for off-by-one bugs or empty inputs.',
  },
  {
    callsign: 'RECON SIX',
    headline: 'HIT A DECOY — ADJUST YOUR PLAN',
    body: 'Your code passed simple checks but missed a trickier case. Walk through a small test case step by step.',
  },
  {
    callsign: 'VANGUARD OPS',
    headline: 'MISSED ON A HIDDEN TEST — HOLD POSITION',
    body: 'Something tripped up on a harder case—watch out for large numbers, negative values, or tie-breaking order.',
  },
  {
    callsign: 'DELTA CONTROL',
    headline: 'WRONG SIGNAL — REVIEW & RETRY',
    body: 'Your answer did not match the expected output. Check your loop end conditions and return format.',
  },
  {
    callsign: 'ANCHOR TWO',
    headline: 'DEFENSES HELD — TRY ANOTHER ANGLE',
    body: 'That attempt bounced off enemy armor. Test your rule on a tricky example to see where it breaks.',
  },
  {
    callsign: 'VIPER-04',
    headline: 'OFF TARGET — CHECK EDGE CASES',
    body: 'Small or unusual inputs (like 0, 1, negatives, or duplicates) may have tripped your code. Tighten your checks and retry.',
  },
  {
    callsign: 'WATCHTOWER',
    headline: 'OUTPUT MISMATCH — MISSION ON HOLD',
    body: 'The returned value did not match. Trace the failing example by hand before running again.',
  },
  {
    callsign: 'SENTRY LEAD',
    headline: 'FALSE LEAD — RECHECK YOUR STEPS',
    body: 'Sample cases can look easy, but a hidden test caught a bug in your logic. Check every branch carefully.',
  },
  {
    callsign: 'NOMAD CONTROL',
    headline: 'PUSHED BACK — RETHINK YOUR APPROACH',
    body: 'Your output did not match the correct answer. Check your base cases and make sure values are not overwritten by mistake.',
  },
  {
    callsign: 'TACTICAL DESK',
    headline: 'NOT QUITE THERE — TRY AGAIN',
    body: 'Passing part of the tests is not enough yet. Review your if/else checks and tie rules.',
  },
  {
    callsign: 'IRON COMMS',
    headline: 'INCOMPLETE SWEEP — VALUE MISMATCH',
    body: 'One or more answers came back wrong. Double-check sorting order, boundaries, and negative numbers.',
  },
  {
    callsign: 'PHANTOM CONTROL',
    headline: 'PASSCODE REJECTED',
    body: 'Your code returned the wrong result on a tough test. Try making a tiny custom test to spot the bug fast.',
  },
  {
    callsign: 'HAWKEYE SIX',
    headline: 'MATH OFF BY A HAIR — RECHECK',
    body: 'Check integer division, rounding, and whether a comparison should use <= instead of <.',
  },
  {
    callsign: 'SECTOR HQ',
    headline: 'MISSION FAILED — REGROUP & RETRY',
    body: 'Nobody clears every mission on the first try. Look at the output diff, adjust your code, and run it again.',
  },
];

const TLE_DISPATCHES: MilitaryDispatch[] = [
  {
    callsign: 'CLOCKWORK',
    headline: 'TIME RAN OUT — TOO SLOW ON LARGE INPUTS',
    body: 'Your code took too long on the biggest tests. Look for nested loops or repeated work you can speed up.',
  },
  {
    callsign: 'REACTOR CONTROL',
    headline: 'TIMED OUT UNDER HEAVY LOAD',
    body: 'Your approach works for small inputs, but slows down too much when the input grows large. Try saving work or scanning smarter.',
  },
];

const HYBRID_OVERRIDE_DISPATCHES: MilitaryDispatch[] = [
  {
    callsign: 'INTELLIGENCE COMMAND',
    headline: 'SMART JUDGE OVERRIDE — OPTIMAL SPEED CONFIRMED',
    body: 'The clock ran close, but our complexity analyzer confirmed your code has optimal speed for this mission. Mission passed!',
  },
];

const RE_DISPATCHES: MilitaryDispatch[] = [
  {
    callsign: 'MEDIC LEAD',
    headline: 'SYSTEM CRASH — RUNTIME ERROR',
    body: 'Your code crashed while running. Check for null values, out-of-bounds array indexes, or dividing by zero.',
  },
];

const CE_DISPATCHES: MilitaryDispatch[] = [
  {
    callsign: 'ARMORY TECH',
    headline: 'LAUNCH BLOCKED — COMPILE ERROR',
    body: 'A syntax or type error stopped your code from building. Check typos, brackets, imports, and function types.',
  },
];

const MLE_DISPATCHES: MilitaryDispatch[] = [
  {
    callsign: 'SUPPLY COMMAND',
    headline: 'OUT OF MEMORY — MEMORY LIMIT EXCEEDED',
    body: 'Your code used more memory than allowed. Try keeping fewer copies of large arrays or trimming deep recursion.',
  },
];

function hashSeed(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function getMilitaryVerdictMessage(
  verdict: SubmissionVerdict | 'EXECUTED',
  opts?: { seed?: string; isBoss?: boolean; hybridOverride?: boolean }
): MilitaryDispatch {
  const idxSeed = hashSeed(opts?.seed || String(Date.now()));

  if (verdict === 'EXECUTED') {
    return {
      callsign: 'RANGE CONTROL',
      headline: 'DRY RUN EXECUTED',
      body: 'Code ran cleanly against your sample or custom input. Review stdout and return values, then submit when ready.',
    };
  }
  if (verdict === 'ACCEPTED') {
    if (opts?.hybridOverride) {
      return HYBRID_OVERRIDE_DISPATCHES[idxSeed % HYBRID_OVERRIDE_DISPATCHES.length];
    }
    if (opts?.isBoss) {
      return BOSS_ACCEPTED_DISPATCHES[idxSeed % BOSS_ACCEPTED_DISPATCHES.length];
    }
    return ACCEPTED_DISPATCHES[idxSeed % ACCEPTED_DISPATCHES.length];
  }
  if (verdict === 'TIME_LIMIT_EXCEEDED') {
    return TLE_DISPATCHES[idxSeed % TLE_DISPATCHES.length];
  }
  if (verdict === 'RUNTIME_ERROR') {
    return RE_DISPATCHES[idxSeed % RE_DISPATCHES.length];
  }
  if (verdict === 'COMPILE_ERROR') {
    return CE_DISPATCHES[idxSeed % CE_DISPATCHES.length];
  }
  if (verdict === 'MEMORY_LIMIT_EXCEEDED') {
    return MLE_DISPATCHES[idxSeed % MLE_DISPATCHES.length];
  }
  return WRONG_ANSWER_DISPATCHES[idxSeed % WRONG_ANSWER_DISPATCHES.length];
}

export interface TacticalAlertLine {
  tag: string;
  message: string;
  callsign: string;
}

const WA_ALERTS: TacticalAlertLine[] = [
  {
    callsign: 'FIRE CONTROL',
    tag: 'COUNTERMEASURE TRIGGERED',
    message: 'Output mismatch on verification probe.',
  },
  {
    callsign: 'OVERWATCH',
    tag: 'COUNTERMEASURE TRIGGERED',
    message: 'Returned signature diverged from target spec.',
  },
  {
    callsign: 'RECON SIX',
    tag: 'COUNTERMEASURE TRIGGERED',
    message: 'Edge probe rejected — inspect diff below.',
  },
];

export function getTacticalAlertLine(
  verdict: SubmissionVerdict | 'EXECUTED',
  opts?: { seed?: string; sectorCode?: string; isBoss?: boolean }
): TacticalAlertLine {
  const idxSeed = hashSeed(opts?.seed || String(Date.now()));
  if (verdict === 'ACCEPTED' || verdict === 'EXECUTED') {
    return {
      callsign: 'OVERWATCH',
      tag: 'BREACH CONFIRMED',
      message: 'All verification checks cleared.',
    };
  }
  if (verdict === 'TIME_LIMIT_EXCEEDED') {
    return {
      callsign: 'CLOCKWORK',
      tag: 'SIGNAL WINDOW EXPIRED',
      message: 'Execution exceeded tactical time ceiling.',
    };
  }
  if (verdict === 'RUNTIME_ERROR') {
    return {
      callsign: 'MEDIC LEAD',
      tag: 'SYSTEM FAULT DETECTED',
      message: 'Unhandled runtime exception terminated probe.',
    };
  }
  if (verdict === 'MEMORY_LIMIT_EXCEEDED') {
    return {
      callsign: 'SUPPLY COMMAND',
      tag: 'BUFFER OVERLOAD',
      message: 'Memory ceiling breached during execution.',
    };
  }
  if (verdict === 'COMPILE_ERROR') {
    return {
      callsign: 'ARMORY TECH',
      tag: 'UPLINK REJECTED',
      message: 'Payload failed pre-flight compilation.',
    };
  }
  return WA_ALERTS[idxSeed % WA_ALERTS.length];
}

export function getCampaignVictoryPayoff(opts: {
  seed: string;
  sectorCode: string;
  agentName: string;
  isBoss?: boolean;
  sectorJustCleared?: boolean;
  sectorJustConquered?: boolean;
  nextMissionTitle?: string | null;
  bossJustDecrypted?: boolean;
}): { speaker: string; title: string; payoff: string } {
  const h = hashSeed(opts.seed);
  if (opts.sectorJustConquered) {
    return {
      speaker: 'CPT. VANCE',
      title: 'DIVISION CONQUERED',
      payoff: `${opts.sectorCode} (${opts.agentName}) is fully mastered. Boss clearance and Joint Ops access are now locked in.`,
    };
  }
  if (opts.sectorJustCleared) {
    return {
      speaker: 'CPT. VANCE',
      title: 'DIVISION CLEARED',
      payoff: `All core operations in ${opts.sectorCode} (${opts.agentName}) passed. Downstream routes are open and the Division Boss is decrypted.`,
    };
  }
  if (opts.isBoss) {
    return {
      speaker: 'CPT. VANCE',
      title: 'SECTOR BREACHED',
      payoff: `Final stronghold target neutralized in ${opts.sectorCode}. Forwarding clearance across the frontline.`,
    };
  }
  if (opts.bossJustDecrypted) {
    return {
      speaker: 'LT. ARIA',
      title: 'MISSION COMPLETE',
      payoff: `All primary checks passed — ${opts.sectorCode} Final Boss telemetry is now decrypted and ready.`,
    };
  }
  const payoffs = [
    {
      speaker: 'LT. ARIA',
      payoff: `${opts.sectorCode} telemetry locked green. Stand by for next objective in ${opts.agentName}.`,
    },
    {
      speaker: 'SGT. KNOX',
      payoff: `Clean sweep, Ghost-7. Forward perimeter stabilized — push to the next objective.`,
    },
    {
      speaker: 'CPT. VANCE',
      payoff: `Signal verified under load. Command logged your clearance for ${opts.sectorCode}.`,
    },
  ];
  const pick = payoffs[h % payoffs.length];
  return {
    speaker: pick.speaker,
    title: 'MISSION COMPLETE',
    payoff: pick.payoff,
  };
}
