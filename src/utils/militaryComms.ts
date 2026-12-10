import { SubmissionVerdict } from '../types';

export interface MilitaryDispatch {
  callsign: string;
  headline: string;
  body: string;
}

const ACCEPTED_DISPATCHES: MilitaryDispatch[] = [
  {
    callsign: 'OVERWATCH ACTUAL',
    headline: 'TARGET NEUTRALIZED — SECTOR SECURED',
    body: 'All telemetry gates passed clean. Enemy defenses collapsed on first volley. Stand ready for follow-up coordinates.',
  },
  {
    callsign: 'VIPER-01',
    headline: 'DIRECT HIT — ZERO MARGIN DRIFT',
    body: 'Precision algorithm landed dead-center inside asymptotic limits. Requisitioning XP and advancing front lines.',
  },
  {
    callsign: 'PHANTOM ACTUAL',
    headline: 'PERIMETER BREACHED — CLEAN EXTRACTION',
    body: 'Silent execution across every hidden test vector. Radar sweeps confirm hostiles completely offline.',
  },
  {
    callsign: 'IRON COMMAND',
    headline: 'FIREWALL SHATTERED — TRANSMISSION VERIFIED',
    body: 'Optimal state transitions confirmed across all edge conditions. Uploading dossier clearance to HQ.',
  },
  {
    callsign: 'TALON SIX',
    headline: 'LOCK CONFIRMED — ALL SIGNALS GREEN',
    body: 'Not a single packet dropped across stress bounds. Outstanding combat engineering, Operative.',
  },
  {
    callsign: 'REAPER ONE',
    headline: 'HOSTILE STRONGHOLD CLEARED',
    body: 'Payload detonated squarely on target invariants. Squad advancing to next staging beacon.',
  },
  {
    callsign: 'SPECTRE COMMAND',
    headline: 'CIPHER CRACKED — FULL TELEMETRY SYNC',
    body: 'Every hidden verification case folded without a scratch. Forward recon units have green-lit extraction.',
  },
  {
    callsign: 'DELTA-ACTUAL',
    headline: 'AIRSPACE SUPERIORITY ESTABLISHED',
    body: 'Solution runtime crushed enemy latency thresholds cleanly. Keep that trigger discipline sharp.',
  },
  {
    callsign: 'ANVIL SIX',
    headline: 'CONVOY SECURED — MISSION ACCOMPLISHED',
    body: 'All edge traps disarmed before impact. Command logs your efficiency rating at combat peak.',
  },
  {
    callsign: 'WRAITH TWO',
    headline: 'STEALTH INFILTRATION COMPLETE',
    body: 'Memory overhead stayed razor-thin and complexity held fast under fire. Zero alarms triggered.',
  },
  {
    callsign: 'CITADEL OPS',
    headline: 'BEACON LIT — CORRIDOR OPEN',
    body: 'Test harness reports 100% tactical compliance. Synchronize gear and push toward the next objective.',
  },
  {
    callsign: 'STRIKE FOUR',
    headline: 'ORDNANCE ON TARGET — ZERO COLLATERAL',
    body: 'Fast, deterministic, and battle-hardened. Command approves immediate deployment forward.',
  },
  {
    callsign: 'NOMAD ACTUAL',
    headline: 'OUTPOST CAPTURED — COMMS RESTORED',
    body: 'Clean algorithmic strike verified across boundary extremes. Standing by for your next drop order.',
  },
  {
    callsign: 'FALCON LEAD',
    headline: 'VICTORY CONFIRMED — NEXT TARGET HOT',
    body: 'Hidden stress vectors cleared with room to spare. Maintain momentum along the supply line.',
  },
  {
    callsign: 'SENTINEL PRIME',
    headline: 'CODE ROYALTY VERIFIED — SECTOR OWNED',
    body: 'Exemplary complexity discipline and invariant control. HQ marks this sector conquered.',
  },
];

const BOSS_ACCEPTED_DISPATCHES: MilitaryDispatch[] = [
  {
    callsign: 'HIGH COMMAND // ALPHA',
    headline: 'BOSS NEUTRALIZED — AGENT RECRUITED TO SQUAD',
    body: 'Sector Commander has fallen! All supply routes forward are unlocked and joint-operation credentials are now live.',
  },
  {
    callsign: 'GENERAL OVERLORD',
    headline: 'STRONGHOLD TOPPLED — THEATER CAPTURED',
    body: 'Classified Boss defenses obliterated under maximum load. Cross-sector tactical alliances are now unlocked.',
  },
  {
    callsign: 'OMEGA ACTUAL',
    headline: 'DECISIVE STRIKE — SECTOR BOSS ELIMINATED',
    body: 'You dismantled the division guardian cleanly. Reap bonus XP and claim your sector combat commendation.',
  },
];

const WRONG_ANSWER_DISPATCHES: MilitaryDispatch[] = [
  {
    callsign: 'FIRE CONTROL',
    headline: 'SHELLS LANDED OFF-TARGET — RECALIBRATE',
    body: 'Telemetry mismatch detected on hostile edge vectors. Check boundary indices, signs, and initialization state.',
  },
  {
    callsign: 'OVERWATCH ACTUAL',
    headline: 'TARGET EVADED — RE-ACQUIRE COORDINATES',
    body: 'Output diverged from expected strike pattern. Inspect off-by-one boundaries and empty/duplicate cases.',
  },
  {
    callsign: 'RECON SIX',
    headline: 'DECOY HIT — ADJUST TRAJECTORY',
    body: 'Your logic passed shallow probes but tripped on a hidden invariant. Trace small counterexamples line by line.',
  },
  {
    callsign: 'VANGUARD OPS',
    headline: 'MISFIRE ON HIDDEN VECTOR — HOLD POSITION',
    body: 'Something subtle shifted under stress inputs—watch integer overflow, modulo negatives, or tie-break order.',
  },
  {
    callsign: 'DELTA CONTROL',
    headline: 'SIGNAL DRIFT DETECTED — ABORT & AUDIT',
    body: 'Actual output missed expected signature. Double-check loop termination conditions and return formatting.',
  },
  {
    callsign: 'ANCHOR TWO',
    headline: 'ARMOR HELD — REWORK ASSAULT ANGLE',
    body: 'Hostile defenses absorbed that volley intact. Re-examine your state transition or greedy counterexample.',
  },
  {
    callsign: 'VIPER-04',
    headline: 'SHOT WIDE OF PERIMETER — CHECK EDGE CASES',
    body: 'Corner inputs (`0`, `1`, negatives, or already-sorted data) broke assumptions. Tighten guards and re-engage.',
  },
  {
    callsign: 'WATCHTOWER',
    headline: 'RADAR MISMATCH — MISSION ON HOLD',
    body: 'Returned payload failed validation. Step through the failing case manually before firing another round.',
  },
  {
    callsign: 'SENTRY ACTUAL',
    headline: 'AMMO WASTED ON FALSE LEAD',
    body: 'Sample cases might look friendly, but battlefield edge vectors caught a flaw in your invariant.',
  },
  {
    callsign: 'NOMAD CONTROL',
    headline: 'BREACH REPELLED — RETHINK STRATEGY',
    body: 'Your output disagreed with ground truth. Verify base cases and mutability side-effects carefully.',
  },
  {
    callsign: 'TACTICAL DESK',
    headline: 'NEGATIVE EFFECT ON TARGET — RETRY',
    body: 'Partial hits aren’t enough for extraction. Audit every branch condition and comparator tie-break.',
  },
  {
    callsign: 'IRON COMMS',
    headline: 'INCOMPLETE SWEEP — OUTPUT DIVERGENCE',
    body: 'Telemetry shows discrepancy on critical values. Confirm data ordering and signed type ranges.',
  },
  {
    callsign: 'PHANTOM CONTROL',
    headline: 'ENEMY COUNTER-JAMMED PASSCODE',
    body: 'Your logic returned an invalid sequence on contested inputs. Isolate minimal failing case and re-test.',
  },
  {
    callsign: 'HAWKEYE SIX',
    headline: 'TRAJECTORY ERROR — RECHECK MATH',
    body: 'Check rounding, truncation toward zero vs floor division, and equality (`<=` vs `<`) thresholds.',
  },
  {
    callsign: 'SECTOR HQ',
    headline: 'MISSION FAILED — REGROUP & REDEPLOY',
    body: 'No operator clears every siege on round one. Inspect the diff, refine the invariant, and fire again.',
  },
];

const TLE_DISPATCHES: MilitaryDispatch[] = [
  {
    callsign: 'CLOCKWORK ACTUAL',
    headline: 'EXTRACTION WINDOW EXPIRED — TIME LIMIT EXCEEDED',
    body: 'Asymptotic bottleneck stalled your unit inside enemy fire. Drop nested complexity class and strike faster.',
  },
  {
    callsign: 'REACTOR CONTROL',
    headline: 'THERMAL REDLINE — TIMEOUT UNDER LOAD',
    body: 'Current algorithmic scaling exceeds target complexity ceiling on large inputs. Prune or cache repeated states.',
  },
];

const HYBRID_OVERRIDE_DISPATCHES: MilitaryDispatch[] = [
  {
    callsign: 'INTELLIGENCE COMMAND',
    headline: 'HYBRID COMPLEXITY OVERRIDE — VERIFIED OPTIMAL',
    body: 'Runtime ticked tight, but static/intelligence analysis confirmed superior asymptotic scaling below the threshold. Extraction approved!',
  },
];

const RE_DISPATCHES: MilitaryDispatch[] = [
  {
    callsign: 'MEDIC ACTUAL',
    headline: 'CRITICAL SYSTEM FAULT — RUNTIME CRASH',
    body: 'Execution threw an unhandled exception under fire. Guard null pointers, out-of-bounds indices, and zero division.',
  },
];

const CE_DISPATCHES: MilitaryDispatch[] = [
  {
    callsign: 'ARMORY TECH',
    headline: 'WEAPON JAMMED ON LAUNCH — COMPILE ERROR',
    body: 'Syntax or type mismatch blocked compilation cleanly. Check imports, signatures, and braces before deploying.',
  },
];

const MLE_DISPATCHES: MilitaryDispatch[] = [
  {
    callsign: 'SUPPLY COMMAND',
    headline: 'CARGO BAY OVERFLOW — MEMORY LIMIT EXCEEDED',
    body: 'Auxiliary allocation blew past chassis capacity. Reuse buffers, trim recursion, or apply rolling state arrays.',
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
