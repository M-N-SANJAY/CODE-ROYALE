export type CampaignMissionType = 'main' | 'side_quest' | 'boss';
type AuthoringMissionType = 'MAIN' | 'SIDE' | 'GATED' | 'BOSS';

export interface WarfareMissionDef {
  id: string;
  sectorId: string;
  orderIndex: number;
  missionType: CampaignMissionType;
  codename: string;
  plannedTitle: string;
  storyHook: string;
  problemId: string;
  requiredSectors: string[];
  isBossHidden: boolean;
  xpReward: number;
  plannedTags: string[];
  plannedRating: number;
}

function m(
  sectorId: string,
  idx: number,
  rawType: AuthoringMissionType,
  codename: string,
  plannedTitle: string,
  storyHook: string,
  opts: {
    problemId: string;
    requiredSectors?: string[];
    isBossHidden?: boolean;
    xpReward?: number;
    estimatedDifficulty?: string;
    recommendedTags?: string[];
  }
): WarfareMissionDef {
  const diff = opts.estimatedDifficulty ?? 'Medium';
  const plannedRating = diff === 'Easy' ? 1150 : diff === 'Hard' ? 1780 : 1450;
  const missionType: CampaignMissionType =
    rawType === 'BOSS' ? 'boss' : rawType === 'MAIN' ? 'main' : 'side_quest';
  return {
    id: `wfm-${sectorId.toLowerCase()}-${String(idx).padStart(2, '0')}`,
    sectorId,
    orderIndex: idx,
    missionType,
    codename,
    plannedTitle,
    storyHook,
    problemId: opts.problemId,
    requiredSectors: opts.requiredSectors ?? [],
    isBossHidden: opts.isBossHidden ?? rawType === 'BOSS',
    xpReward:
      opts.xpReward ??
      (rawType === 'BOSS'
        ? 360
        : rawType === 'GATED'
        ? 230
        : rawType === 'SIDE'
        ? 145
        : sectorId === 'ARSENAL'
        ? 60
        : 115),
    plannedTags: opts.recommendedTags ?? [],
    plannedRating,
  };
}

export const WARFARE_MISSIONS: WarfareMissionDef[] = [
  // ==================== ARSENAL: LIVE-FIRE RANGE ====================
  m('ARSENAL', 1, 'MAIN', 'LIVE-FIRE 01 // COMPLEMENT PING', 'Arsenal Live-Fire 01: Subarray Boundary Pair', 'KNOX: "Cold drill, zero hints—find the two indices summing to the target before the timer cuts comms."', {
    problemId: 'ars-1', xpReward: 55, estimatedDifficulty: 'Easy', recommendedTags: ['Live-Fire'],
  }),
  m('ARSENAL', 2, 'MAIN', 'LIVE-FIRE 02 // THERMAL REBOUND', 'Arsenal Live-Fire 02: Best Tactical Strike Window', 'KNOX: "One buy-in, one exit—pick the cleanest profit spike out of this noisy telemetry feed."', {
    problemId: 'ars-2', xpReward: 55, estimatedDifficulty: 'Easy', recommendedTags: ['Live-Fire'],
  }),
  m('ARSENAL', 3, 'MAIN', 'LIVE-FIRE 03 // CONSECUTIVE CHAIN', 'Arsenal Live-Fire 03: Consecutive Beacon Cluster', 'ARIA: "Timestamps came in completely scrambled—measure the longest unbroken consecutive run without choking the clock."', {
    problemId: 'ars-3', xpReward: 65, estimatedDifficulty: 'Medium', recommendedTags: ['Live-Fire'],
  }),
  m('ARSENAL', 4, 'MAIN', 'LIVE-FIRE 04 // JAMMED CORRIDOR', 'Arsenal Live-Fire 04: Minimum Jammed Corridor Jumps', 'VANCE: "Artillery chewed up the bridge deck—cross to the far end in the fewest possible leaps."', {
    problemId: 'ars-4', xpReward: 70, estimatedDifficulty: 'Hard', recommendedTags: ['Live-Fire'],
  }),
  m('ARSENAL', 5, 'MAIN', 'LIVE-FIRE 05 // PAYLOAD SPLIT', 'Arsenal Live-Fire 05: Equal Payload Split Check', 'KNOX: "Two extraction pods, zero balance margin—verify if this cargo can split into two identical weights."', {
    problemId: 'ars-5', xpReward: 75, estimatedDifficulty: 'Hard', recommendedTags: ['Live-Fire'],
  }),
  m('ARSENAL', 6, 'MAIN', 'LIVE-FIRE 06 // CIRCULAR SURGE', 'Black-Site Live-Fire 06: Circular Subarray Surge', 'ARIA: "This radar ring wraps tail-to-head—catch the peak surge even when it crosses midnight."', {
    problemId: 'ars-6', xpReward: 65, estimatedDifficulty: 'Medium', recommendedTags: ['Live-Fire'],
  }),

  // ==================== N00: RECRUIT BOOTCAMP (SCRATCH TO CORE) ====================
  m('N00', 1, 'MAIN', 'PROLOGUE 01 // BASELINE HANDSHAKE', 'Signal Initialization Check', 'ARIA: "Radio Alpha is dead cold, Ghost-7. Transmit the exact clearance handshake so Command knows you\'re live."', {
    problemId: 'camp-boot-1', xpReward: 85, estimatedDifficulty: 'Easy', recommendedTags: ['Standard I/O'],
  }),
  m('N00', 2, 'MAIN', 'PROLOGUE 02 // DUAL PACKET SUM', 'Relay Supply Tally', 'KNOX: "Two supply crates just hit the drop zone—total their counts and send the manifest up."', {
    problemId: 'camp-boot-2', xpReward: 85, estimatedDifficulty: 'Easy', recommendedTags: ['Arithmetic'],
  }),
  m('N00', 3, 'MAIN', 'PROLOGUE 03 // BOUNDARY TRIAGE', 'Priority Threat Maximum', 'VANCE: "Three radar contacts converging fast—flag the single highest reading on screen."', {
    problemId: 'camp-boot-3', xpReward: 95, estimatedDifficulty: 'Easy', recommendedTags: ['Conditionals'],
  }),
  m('N00', 4, 'MAIN', 'PROLOGUE 04 // CADENCE STEP', 'Patrol Counter Calibration', 'KNOX: "Walk the full perimeter ledger from one to N—don\'t miss a single checkpoint sum."', {
    problemId: 'camp-boot-4', xpReward: 95, estimatedDifficulty: 'Easy', recommendedTags: ['Loops'],
  }),
  m('N00', 5, 'SIDE', 'PROLOGUE RECON A // TELEMETRY PEAK', 'Peak Telemetry Spike Scanner', 'ARIA: "Sensor logs just dropped negative interference—pull the true maximum spike out of the whole array."', {
    problemId: 'wf-boot-max-signal', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Array', 'Loops'],
  }),
  m('N00', 6, 'SIDE', 'PROLOGUE RECON B // CHAR SCAN', 'Beacon Distress Character Count', 'ARIA: "Static is drowning out distress pings—count how many times our target marker appears in the burst."', {
    problemId: 'wf-boot-char-freq', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['String', 'Loops'],
  }),
  m('N00', 7, 'BOSS', 'PROLOGUE BOSS // RADIO MIRROR', 'Bootcamp Boss: Radio Mirror Cipher', 'VANCE: "Border gate ahead—invert Eclipse\'s opening cipher burst cleanly and earn your deployment stripes."', {
    problemId: 'camp-boot-5', isBossHidden: true, xpReward: 165, estimatedDifficulty: 'Easy', recommendedTags: ['Strings'],
  }),

  // ==================== N01: VANGUARD MATH & PRIMES (CH 01) ====================
  m('N01', 1, 'MAIN', 'CH01-OP01 // PARITY GATE', 'Sector Frequency Parity Check', 'ARIA: "Outer gate splits traffic by parity—tag each frequency as EVEN or ODD before the relay drops."', {
    problemId: 'camp-nt-1', xpReward: 95, estimatedDifficulty: 'Easy', recommendedTags: ['Math'],
  }),
  m('N01', 2, 'MAIN', 'CH01-OP02 // TAIL EXTRACTION', 'Tail Beacon Isolation', 'ARIA: "We only need the trailing terminal digit of every incoming beacon ID—strip the rest clean."', {
    problemId: 'camp-nt-2', xpReward: 95, estimatedDifficulty: 'Easy', recommendedTags: ['Math'],
  }),
  m('N01', 3, 'MAIN', 'CH01-OP03 // PAYLOAD CHECKSUM', 'Digit Parity Sum', 'KNOX: "Corrupted packets blow fuses—sum every digit in the payload to confirm integrity."', {
    problemId: 'camp-nt-3', xpReward: 100, estimatedDifficulty: 'Easy', recommendedTags: ['Math'],
  }),
  m('N01', 4, 'MAIN', 'CH01-OP04 // SYMMETRY LOCK', 'Mirror Cipher Validation', 'ARIA: "That vault dial only opens for symmetric passcodes—check if it reads identical front to back."', {
    problemId: 'wf-palindrome-num', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Math'],
  }),
  m('N01', 5, 'MAIN', 'CH01-OP05 // HARMONIC SYNC', 'Min-Max Frequency Synchronizer', 'VANCE: "Lock onto the lowest and highest frequencies in the sweep and sync their greatest common divisor."', {
    problemId: 'wf-array-gcd', xpReward: 115, estimatedDifficulty: 'Easy', recommendedTags: ['Number Theory'],
  }),
  m('N01', 6, 'SIDE', 'CH01-RECON A // EUCLIDEAN STEP', 'Scalar Euclidean GCD Drill', 'KNOX: "Two massive carrier clocks are drifting—reduce them to their shared divisor before the link snaps."', {
    problemId: 'camp-nt-5', xpReward: 120, estimatedDifficulty: 'Easy', recommendedTags: ['Number Theory'],
  }),
  m('N01', 7, 'SIDE', 'CH01-RECON B // KTH KEY FACTOR', 'The kth Factor Frequency', 'ARIA: "Unusual cipher trap: Eclipse hid the key at the Kth ascending divisor of N. Don\'t scan all the way to N."', {
    problemId: 'wf-kth-factor', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Number Theory'],
  }),
  m('N01', 8, 'SIDE', 'CH01-RECON C // LEGENDRE ZEROS', 'Legendre Factorial Trailing Zeros', 'ECLIPSE [INTERCEPT]: "Compute N! directly and your hardware melts. How many trailing zeros hide inside it?"', {
    problemId: 'wf-trailing-zeros', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Math'],
  }),
  m('N01', 9, 'SIDE', 'CH01-RECON D // CLEAN FACTORS', 'Prime-Bound Signature Check', 'ARIA: "Sanctioned hardware keys only build out of primes 2, 3, and 5—flag any contaminated signature."', {
    problemId: 'wf-ugly-number', xpReward: 130, estimatedDifficulty: 'Easy', recommendedTags: ['Math'],
  }),
  m('N01', 10, 'SIDE', 'CH01-RECON E // ANY PRIME PING', 'Rogue Prime Broadcast (Match-Any)', 'VANCE: "Spoof their listening towers—broadcast any verified prime inside the target window to throw off the trace."', {
    problemId: 'camp-nt-6', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Number Theory'],
  }),
  m('N01', 11, 'BOSS', 'CH01-BOSS // PRIME KEY VERIFIER', 'Obsidian Prime Perimeter Seal', 'ECLIPSE [INTERCEPT]: "One prime lock bars the whole border wall. Prove this integer is prime before dawn breaks."', {
    problemId: 'camp-nt-4', isBossHidden: true, xpReward: 260, estimatedDifficulty: 'Medium', recommendedTags: ['Number Theory'],
  }),

  // ==================== N02: VANGUARD ARRAYS & CADENCE (CH 02) ====================
  m('N02', 1, 'MAIN', 'CH02-OP01 // PEAK BURST SWEEP', 'Maximum Contiguous Surge (Kadane)', 'KNOX: "Sensor readings are whipping from negative to positive—lock onto the single highest contiguous burst."', {
    problemId: 'wf-max-subarray', xpReward: 120, estimatedDifficulty: 'Medium', recommendedTags: ['Arrays'],
  }),
  m('N02', 2, 'MAIN', 'CH02-OP02 // SILENT EXCLUSION', 'Product of Relay Array Except Self', 'ARIA: "Each relay needs the product of every OTHER node on the line—and division triggers an instant lockout."', {
    problemId: 'wf-prod-except-self', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Arrays', 'Prefix'],
  }),
  m('N02', 3, 'MAIN', 'CH02-OP03 // COMMAND CONSENSUS', 'Dominant Signal Vote (Boyer-Moore)', 'VANCE: "One beacon owns more than half the channels—identify it on the fly without wasting spare memory."', {
    problemId: 'wf-majority-elem', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Arrays'],
  }),
  m('N02', 4, 'SIDE', 'CH02-RECON A // DUAL FACTION VOTE', 'Tri-Channel Majority Signal', 'ARIA: "Multiple splinter signals are broadcasting—smoke out every faction holding over a third of the grid."', {
    problemId: 'wf-majority-n3', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Arrays'],
  }),
  m('N02', 5, 'BOSS', 'CH02-BOSS // BUNKER SPIRAL SWEEP', 'Orbital Spiral Matrix Scan', 'VANCE: "Vault defenses lock from the outside in—peel the entire cipher grid in a tight clockwise spiral."', {
    problemId: 'wf-spiral-matrix', isBossHidden: true, xpReward: 320, estimatedDifficulty: 'Medium', recommendedTags: ['Matrices', 'Simulation'],
  }),

  // ==================== N03: SCOUT HASHING & PREFIX (CH 03) ====================
  m('N03', 1, 'MAIN', 'CH03-OP01 // CALLSIGN ANAGRAM', 'Scrambled Callsign Permutation Check', 'ARIA: "Eclipse scrambled our callsign letters—confirm whether both transmissions carry the exact same roster."', {
    problemId: 'wf-valid-anagram', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Hash Table', 'String'],
  }),
  m('N03', 2, 'MAIN', 'CH03-OP02 // PAIR COMPLEMENT', 'Target Coordinate Pair Match', 'VANCE: "Two coordinate beacons unlock the drop zone—pinpoint the exact pair hitting our target checksum."', {
    problemId: 'prob-1', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Hash Table'],
  }),
  m('N03', 3, 'MAIN', 'CH03-OP03 // DELTA PREFIX LEDGER', 'Subarray Delta Equals K', 'ARIA: "Power fluctuations dip below zero, too—count every contiguous burst that nets out to exactly K."', {
    problemId: 'wf-subarray-sum-k', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Prefix Sum', 'Hash Table'],
  }),
  m('N03', 4, 'SIDE', 'CH03-RECON A // UNIQUE MARKER', 'First Unrepeated Intercept Signal', 'KNOX: "Decoy echoes repeat nonstop—give me the index of the very first clean, unrepeated signal."', {
    problemId: 'wf-first-unique-char', xpReward: 120, estimatedDifficulty: 'Easy', recommendedTags: ['Hash Table'],
  }),
  m('N03', 5, 'BOSS', 'CH03-BOSS // BINARY BALANCE', 'Balanced Binary Signal Segment', 'ECLIPSE [INTERCEPT]: "Zeros and ones flood your screens—find the longest segment where both sides stand dead even."', {
    problemId: 'wf-contiguous-binary-subarray', isBossHidden: true, xpReward: 330, estimatedDifficulty: 'Medium', recommendedTags: ['Prefix Sum', 'Hash Table'],
  }),

  // ==================== N04: STRIKER TWO POINTERS (CH 04) ====================
  m('N04', 1, 'MAIN', 'CH04-OP01 // DUAL FLANK SCAN', 'Sanitized Signal Palindrome', 'ARIA: "Strip out the static symbols as you scan—confirm if the live alphanumeric core mirrors itself."', {
    problemId: 'wf-valid-palindrome', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Two Pointers'],
  }),
  m('N04', 2, 'MAIN', 'CH04-OP02 // HYDRAULIC BARRIERS', 'Floodgate Containment Capacity', 'KNOX: "Pick two bulkhead walls to trap the maximum surge volume before the lower deck floods."', {
    problemId: 'wf-container-water', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Two Pointers', 'Greedy'],
  }),
  m('N04', 3, 'MAIN', 'CH04-OP03 // THREE-WAY TRIAGE', 'Three-Tier Alert Partition', 'VANCE: "Green, amber, and red alerts are tangled together—sort all three tiers in place on a single pass."', {
    problemId: 'wf-sort-colors', xpReward: 125, estimatedDifficulty: 'Medium', recommendedTags: ['Two Pointers'],
  }),
  m('N04', 4, 'SIDE', 'CH04-RECON A // CLOSEST TRIAD', 'Tri-Relay Interference Convergence', 'ARIA: "Three relay harmonics cancel Eclipse\'s jammer—find the triad whose sum lands closest to target."', {
    problemId: 'wf-three-sum-closest', xpReward: 150, estimatedDifficulty: 'Medium', recommendedTags: ['Two Pointers', 'Sorting'],
  }),
  m('N04', 5, 'BOSS', 'CH04-BOSS // FLOODED TRENCHES', 'Bunker Rain Basin Containment', 'KNOX: "Stormwater is pooling between every bunker ridge—calculate the exact volume trapped across the entire trench."', {
    problemId: 'prob-6', isBossHidden: true, xpReward: 380, estimatedDifficulty: 'Hard', recommendedTags: ['Two Pointers'],
  }),

  // ==================== N05: TRACKER SLIDING WINDOW (CH 05) ====================
  m('N05', 1, 'MAIN', 'CH05-OP01 // CLEAN STREAM APERTURE', 'Longest Unique Cipher Burst', 'ARIA: "Find the longest uninterrupted cipher streak with zero repeated characters before the carrier rotates."', {
    problemId: 'prob-3', xpReward: 125, estimatedDifficulty: 'Medium', recommendedTags: ['Sliding Window'],
  }),
  m('N05', 2, 'MAIN', 'CH05-OP02 // SIGNAL OVERRIDE', 'Budgeted Carrier Override Window', 'VANCE: "We\'ve got budget for at most K signal overrides—stretch a uniform carrier channel as wide as it goes."', {
    problemId: 'wf-char-replacement', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Sliding Window'],
  }),
  m('N05', 3, 'GATED', 'CH05-JOINT // MONOTONIC APERTURE', 'Sliding Window Telemetry Peak', 'VANCE: "Joint Op with Sentinel—report the live peak reading inside every width-K radar window as it sweeps."', {
    problemId: 'wf-sliding-window-max', requiredSectors: ['N06'], xpReward: 255, estimatedDifficulty: 'Hard', recommendedTags: ['Sliding Window', 'Monotonic Deque'],
  }),
  m('N05', 4, 'BOSS', 'CH05-BOSS // TIGHTEST INTERCEPT', 'Minimum Coverage Intercept Window', 'ECLIPSE [INTERCEPT]: "Every auth token you need is buried in this stream—carve out the shortest slice containing them all."', {
    problemId: 'wf-min-window-sub', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Hard', recommendedTags: ['Sliding Window', 'Hash Map'],
  }),

  // ==================== N06: SENTINEL STACKS & MONOTONIC (CH 06) ====================
  m('N06', 1, 'MAIN', 'CH06-OP01 // AIRLOCK BRACKETS', 'Blast-Door Nested Validation', 'KNOX: "Check every nested airlock bracket pair—one misordered latch and the pressure seal blows."', {
    problemId: 'prob-2', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Stack'],
  }),
  m('N06', 2, 'MAIN', 'CH06-OP02 // POSTFIX ARTILLERY', 'Reverse Polish Strike Calculator', 'ARIA: "Artillery coordinates arrived in postfix format—evaluate the exact fire-control result cleanly."', {
    problemId: 'wf-eval-rpn', xpReward: 125, estimatedDifficulty: 'Medium', recommendedTags: ['Stack'],
  }),
  m('N06', 3, 'MAIN', 'CH06-OP03 // THERMAL HORIZON', 'Days Until Thermal Spike', 'KNOX: "Core heat is surging—for every day on log, tell me how long until a hotter thermal reading hits."', {
    problemId: 'wf-daily-temps', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Monotonic Stack'],
  }),
  m('N06', 4, 'SIDE', 'CH06-RECON A // ORBITAL DEBRIS', 'Asteroid Intercept Collision', 'ARIA: "Debris swarms are crossing orbits head-on—predict which kinetic payloads survive the chain of impacts."', {
    problemId: 'wf-asteroid-collision', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Stack'],
  }),
  m('N06', 5, 'BOSS', 'CH06-BOSS // SKYLINE BARRAGE', 'Citadel Shield Barrier Histogram', 'ECLIPSE [INTERCEPT]: "My shield wall stands unevenly tall—find the largest solid rectangular breach window in one pass."', {
    problemId: 'wf-largest-histogram', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Hard', recommendedTags: ['Monotonic Stack'],
  }),

  // ==================== N07: COURIER LINKED LISTS (CH 07) ====================
  m('N07', 1, 'MAIN', 'CH07-OP01 // RELAY REVERSAL', 'Invert Optical Relay Chain', 'ARIA: "Reverse the entire optical relay chain in place—drop one pointer and the whole conduit goes dark."', {
    problemId: 'prob-7', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Linked List'],
  }),
  m('N07', 2, 'MAIN', 'CH07-OP02 // CONVOY SPLICE', 'Merge Dual Ordered Chains', 'KNOX: "Two sorted courier lines just arrived at the junction—splice them into one ordered stream."', {
    problemId: 'wf-merge-two-lists', xpReward: 115, estimatedDifficulty: 'Easy', recommendedTags: ['Linked List'],
  }),
  m('N07', 3, 'MAIN', 'CH07-OP03 // EXCISE TRAILING HOP', 'Excise Trailing Courier Relay', 'VANCE: "A compromised relay sits N hops from the tail—cut it cleanly out of the chain without losing the head."', {
    problemId: 'wf-remove-nth-end', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Linked List', 'Two Pointers'],
  }),
  m('N07', 4, 'GATED', 'CH07-JOINT // K-WAY COURIER MERGE', 'Merge K Sorted Relay Streams', 'VANCE: "Joint Op with Gunner—K separate courier lines just converged. Fuse every node in strict order fast."', {
    problemId: 'wf-merge-k-lists', requiredSectors: ['N17'], xpReward: 265, estimatedDifficulty: 'Hard', recommendedTags: ['Linked List', 'Heap'],
  }),
  m('N07', 5, 'BOSS', 'CH07-BOSS // K-SQUAD FLIP', 'Atomic K-Squad Relay Inversion', 'ECLIPSE [INTERCEPT]: "Flip every full squad of K nodes in lockstep—leave any undersized trailing unit untouched."', {
    problemId: 'wf-reverse-k-group', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Hard', recommendedTags: ['Linked List'],
  }),

  // ==================== N08: MARSHAL SORTING & INTERVALS (CH 08) ====================
  m('N08', 1, 'MAIN', 'CH08-OP01 // CORRIDOR MERGE', 'Airspace Corridor Consolidation', 'KNOX: "Flight corridors are stacked on top of each other—collapse every overlapping window into clean lanes."', {
    problemId: 'wf-merge-intervals', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Sorting', 'Intervals'],
  }),
  m('N08', 2, 'MAIN', 'CH08-OP02 // SORTIE INSERTION', 'Priority Sortie Corridor Insertion', 'VANCE: "Emergency evac sortie inbound—splice its window into the live schedule and resolve any overlap."', {
    problemId: 'wf-insert-interval', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Sorting', 'Intervals'],
  }),
  m('N08', 3, 'GATED', 'CH08-JOINT // ORDER STATISTIC TRIAGE', 'Kth Largest Threat Extraction', 'KNOX: "Joint Op with Gunner—pull the Kth deadliest threat out of the radar scatter without wasting cycles."', {
    problemId: 'wf-kth-largest', requiredSectors: ['N17'], xpReward: 230, estimatedDifficulty: 'Medium', recommendedTags: ['Heap', 'Order Stats'],
  }),
  m('N08', 4, 'BOSS', 'CH08-BOSS // NON-OVERLAP PRUNE', 'Minimum Cancelled Airspace Windows', 'VANCE: "The sky is overcrowded—cancel the fewest possible sorties so zero flight windows ever collide."', {
    problemId: 'wf-non-overlap-intervals', isBossHidden: true, xpReward: 340, estimatedDifficulty: 'Medium', recommendedTags: ['Intervals', 'Greedy'],
  }),

  // ==================== N09: TACTICIAN RECURSION & D&C (CH 09) ====================
  m('N09', 1, 'MAIN', 'CH09-OP01 // RECURRENCE PULSE', 'Relay Cascade Sequence', 'ARIA: "Each booster pulses with the sum of the two cycles before it—compute step N cleanly."', {
    problemId: 'wf-fibonacci', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Recursion'],
  }),
  m('N09', 2, 'MAIN', 'CH09-OP02 // BINARY EXPONENT', 'Sub-Millisecond Power Scaling', 'KNOX: "Amplifier exponents are pushing two billion—raise x to the Nth power before the capacitor cools."', {
    problemId: 'wf-pow-xn', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Divide & Conquer', 'Math'],
  }),
  m('N09', 3, 'MAIN', 'CH09-OP03 // CRYPTO MOD POW', 'Modular Signal Amplification', 'ARIA: "Keep the amplified power locked modulo Eclipse\'s relay prime—no 64-bit overflows allowed."', {
    problemId: 'wf-modular-power', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Exponentiation'],
  }),
  m('N09', 4, 'BOSS', 'CH09-BOSS // INVERSION AUDIT', 'Cross-Line Jamming Inversion Audit', 'GHOST-7: "Act I ends right here—count every out-of-order pair scrambling the radar log and breach IronCore."', {
    problemId: 'wf-count-inversions', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Hard', recommendedTags: ['Divide & Conquer'],
  }),

  // ==================== N10: SNIPER BINARY SEARCH I (CH 10) ====================
  m('N10', 1, 'MAIN', 'CH10-OP01 // HALVING LOCK', 'Sorted Array Target Lock-On', 'VANCE: "Welcome to IronCore. Lock onto the exact target index inside this sorted battery in logarithmic shots."', {
    problemId: 'camp-bs-1', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Binary Search'],
  }),
  m('N10', 2, 'MAIN', 'CH10-OP02 // BOUNDARY SPAN', 'Dual-Bound Beacon Lock Range', 'ARIA: "Duplicate target pings are clustering together—bracket both the first and final index cleanly."', {
    problemId: 'wf-search-range', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Search'],
  }),
  m('N10', 3, 'MAIN', 'CH10-OP03 // ROTATED PIVOT LOCK', 'Rotated Ring Target Lock', 'KNOX: "Eclipse spun our sorted missile dial off its origin—find the target before the ring locks down."', {
    problemId: 'wf-rotated-bs', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Search'],
  }),
  m('N10', 4, 'BOSS', 'CH10-BOSS // ELEVATION PEAK', 'Ridge Elevation Peak Sniper', 'VANCE: "Fog blinds the ridge—zero in on any local elevation peak faster than a linear climb."', {
    problemId: 'wf-find-peak-elem', isBossHidden: true, xpReward: 320, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Search'],
  }),

  // ==================== N11: BALLISTIC BINARY SEARCH II (CH 11) ====================
  m('N11', 1, 'MAIN', 'CH11-OP01 // RATE THROTTLE', 'Battery Discharge Pace Calibration', 'ARIA: "Drain every power cell within H hours—find the slowest hourly discharge rate that still makes deadline."', {
    problemId: 'wf-koko-bananas', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Search on Answer'],
  }),
  m('N11', 2, 'MAIN', 'CH11-OP02 // CONVOY HULL', 'Armored Convoy Cargo Capacity', 'KNOX: "Crates ship strictly in order over D days—size the smallest armored hull that clears every drop."', {
    problemId: 'wf-ship-capacity', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Search on Answer'],
  }),
  m('N11', 3, 'SIDE', 'CH11-RECON A // IMPLICIT GRID', 'Kth Smallest Coordinate Grid', 'ARIA: "The m-by-n multiplication grid is too huge to materialize—pinpoint its Kth smallest value cold."', {
    problemId: 'wf-kth-mult-table', xpReward: 175, estimatedDifficulty: 'Hard', recommendedTags: ['Parametric Search'],
  }),
  m('N11', 4, 'BOSS', 'CH11-BOSS // MINIMAX SPLIT', 'Minimize Peak Brigade Artillery Load', 'ECLIPSE [INTERCEPT]: "Divide this convoy across K contiguous brigades—how low can you force the heaviest load?"', {
    problemId: 'wf-split-array-largest', isBossHidden: true, xpReward: 400, estimatedDifficulty: 'Hard', recommendedTags: ['Parametric Search'],
  }),

  // ==================== N12: CIPHER BITWISE OPS I (CH 12) ====================
  m('N12', 1, 'MAIN', 'CH12-OP01 // ACTIVE BITS', 'Active Silicon Bit Tally', 'ARIA: "Count every lit flag inside this 32-bit status word—keep your loop tight to the silicon."', {
    problemId: 'wf-hamming-weight', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Bit Manipulation'],
  }),
  m('N12', 2, 'MAIN', 'CH12-OP02 // XOR CANCELLATION', 'Isolated Rogue Transponder', 'VANCE: "Every friendly transponder pings twice—strip the pairs away and name the sole intruder in O(1) RAM."', {
    problemId: 'wf-single-number', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Bit Manipulation'],
  }),
  m('N12', 3, 'SIDE', 'CH12-RECON A // POPCOUNT DP', 'Register Popcount Prefix Table', 'ARIA: "Build the full active-bit table from 0 up to N in one linear sweep—no per-number recounting."', {
    problemId: 'wf-counting-bits', xpReward: 125, estimatedDifficulty: 'Easy', recommendedTags: ['Bit Manipulation', 'DP'],
  }),
  m('N12', 4, 'BOSS', 'CH12-BOSS // TRIPLET INTRUDER', 'Triplet Shield Lone Intruder', 'ECLIPSE [INTERCEPT]: "Now every decoy broadcasts in triplets—expose the one signal that only fired once."', {
    problemId: 'wf-single-number-two', isBossHidden: true, xpReward: 340, estimatedDifficulty: 'Medium', recommendedTags: ['Bit Manipulation'],
  }),

  // ==================== N13: ENIGMA BITMASKS & RANGES II (CH 13) ====================
  m('N13', 1, 'MAIN', 'CH13-OP01 // COMMON PREFIX', 'Bitwise AND Range Collapse', 'ARIA: "Two billion consecutive IDs sit between left and right—find the bitwise AND of the entire span instantly."', {
    problemId: 'wf-range-bit-and', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Bitmasks', 'Prefix Bits'],
  }),
  m('N13', 2, 'MAIN', 'CH13-OP02 // ELIMINATION RING', 'Binary Survivor Protocol', 'KNOX: "Every Kth node in the ring gets cut until one remains—predict the sole survivor without spinning a slow queue."', {
    problemId: 'wf-josephus-ring', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Bitmasks', 'Recurrence'],
  }),
  m('N13', 3, 'BOSS', 'CH13-BOSS // DUAL ROGUE BEACONS', 'Twin Rogue Transponders (Lowbit Split)', 'ARIA: "Two separate intruders hid behind paired relays—separate and extract both IDs in constant memory."', {
    problemId: 'wf-single-number-three', isBossHidden: true, xpReward: 360, estimatedDifficulty: 'Medium', recommendedTags: ['Bitmasks', 'XOR'],
  }),

  // ==================== N14: RAIDER BACKTRACKING (CH 14) ====================
  m('N14', 1, 'MAIN', 'CH14-OP01 // DECISION TREE', 'Strike Subset Calibration Count', 'KNOX: "How many distinct ordnance subsets hit our exact target charge? Explore cleanly and leave no duplicates."', {
    problemId: 'wf-count-subsets-target', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Backtracking'],
  }),
  m('N14', 2, 'MAIN', 'CH14-OP02 // COMBINATION YIELD', 'Unlimited Munitions Combination Count', 'VANCE: "Each ammo crate can be drawn repeatedly—tally every valid combination that lands right on budget."', {
    problemId: 'wf-combination-sum-ways', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Backtracking'],
  }),
  m('N14', 3, 'SIDE', 'CH14-RECON A // GRID INFILTRATION', 'Cipher Matrix Path Infiltration', 'ARIA: "Trace our codeword through adjacent floor tiles—step onto no sensor tile twice."', {
    problemId: 'wf-word-search-grid', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Backtracking', 'Grid DFS'],
  }),
  m('N14', 4, 'BOSS', 'CH14-BOSS // N-TURRET MATRIX', 'Fortress N-Turret Non-Intersecting Placement', 'ECLIPSE [INTERCEPT]: "Place N laser turrets across my N-by-N deck with zero overlapping lines of fire."', {
    problemId: 'wf-n-queens-count', isBossHidden: true, xpReward: 410, estimatedDifficulty: 'Hard', recommendedTags: ['Backtracking', 'Pruning'],
  }),

  // ==================== N15: RECON BINARY TREES (CH 15) ====================
  m('N15', 1, 'MAIN', 'CH15-OP01 // ORDERED TREE SWEEP', 'Command Tree Inorder Sweep', 'ARIA: "Pilot the Recon drone down the command hierarchy and log every node left, root, right."', {
    problemId: 'prob-8', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Binary Tree', 'DFS'],
  }),
  m('N15', 2, 'MAIN', 'CH15-OP02 // VERTICAL DEPTH', 'Command Tower Max Depth', 'VANCE: "How deep does IronCore\'s relay bunker reach? Measure the longest branch from root to floor."', {
    problemId: 'wf-max-depth-tree', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Binary Tree', 'DFS'],
  }),
  m('N15', 3, 'MAIN', 'CH15-OP03 // HORIZON DIAMETER', 'Command Relay Longest Span Diameter', 'ARIA: "Signal lag peaks between the two farthest relay hubs—measure the longest edge path across the tree."', {
    problemId: 'wf-tree-diameter', xpReward: 125, estimatedDifficulty: 'Easy', recommendedTags: ['Binary Tree'],
  }),
  m('N15', 4, 'BOSS', 'CH15-BOSS // MAXIMUM POWER PATH', 'Citadel Tree Maximum Power Path', 'ECLIPSE [INTERCEPT]: "Power surges can bend across any subtree—find the single hottest continuous node path."', {
    problemId: 'wf-tree-max-path-sum', isBossHidden: true, xpReward: 410, estimatedDifficulty: 'Hard', recommendedTags: ['Binary Tree', 'DFS'],
  }),

  // ==================== N16: ARBITER SEARCH TREES (CH 16) ====================
  m('N16', 1, 'MAIN', 'CH16-OP01 // BOUND ENFORCER', 'Verify Strict Ordered Vault BST', 'ARIA: "Eclipse spoofed local branches—audit the entire vault tree to verify strict global ordering."', {
    problemId: 'wf-validate-bst', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['BST'],
  }),
  m('N16', 2, 'MAIN', 'CH16-OP02 // ORDERED EXTRACTION', 'Ordered Vault Kth Clearance Key', 'VANCE: "Reach into the ordered registry and extract the exact Kth lowest clearance key."', {
    problemId: 'wf-kth-smallest-bst', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['BST', 'Inorder'],
  }),
  m('N16', 3, 'BOSS', 'CH16-BOSS // VAULT ANCESTOR LOCK', 'Ordered BST Command Ancestor Lock', 'ARIA: "Two vault keys split from one supervisor node—cut straight down the ordered tree to pinpoint their meeting point."', {
    problemId: 'wf-bst-lca', isBossHidden: true, xpReward: 340, estimatedDifficulty: 'Medium', recommendedTags: ['BST', 'LCA'],
  }),

  // ==================== N17: GUNNER HEAPS & TOP-K (CH 17) ====================
  m('N17', 1, 'MAIN', 'CH17-OP01 // WARHEAD DUEL', 'Priority Warhead Neutralization Duel', 'KNOX: "Keep colliding the two heaviest warheads until at most one fragment remains—what weight survives?"', {
    problemId: 'wf-last-stone-weight', xpReward: 115, estimatedDifficulty: 'Easy', recommendedTags: ['Heap'],
  }),
  m('N17', 2, 'MAIN', 'CH17-OP02 // FREQUENCY TRIAGE', 'Top-K Dominant Threat Signatures', 'ARIA: "Hundreds of ping IDs on radar—surface the K most frequent threat signatures without delay."', {
    problemId: 'wf-top-k-frequent', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Heap', 'Top-K'],
  }),
  m('N17', 3, 'SIDE', 'CH17-RECON A // CLOSEST RADIUS', 'Kth Closest Radar Threat Radius', 'KNOX: "Target lock on incoming bogeys—give me the squared distance to the Kth closest contact."', {
    problemId: 'wf-k-closest-dist', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Heap'],
  }),
  m('N17', 4, 'BOSS', 'CH17-BOSS // TASK COOLER DISPATCH', 'Cool-Down Artillery Battery Scheduler', 'VANCE: "Identical artillery tubes need N ticks to cool—schedule every volley for the shortest total barrage."', {
    problemId: 'wf-task-scheduler', isBossHidden: true, xpReward: 360, estimatedDifficulty: 'Medium', recommendedTags: ['Heap', 'Greedy'],
  }),

  // ==================== N18: QUARTERMASTER GREEDY (CH 18) ====================
  m('N18', 1, 'MAIN', 'CH18-OP01 // BRIDGE REACH', 'Damaged Bridge Jump Reachability', 'KNOX: "Each bridge pillar gives us a max leap—can the armored column make it to the far bank?"', {
    problemId: 'wf-jump-game', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Greedy'],
  }),
  m('N18', 2, 'MAIN', 'CH18-OP02 // CIRCULAR CONVOY', 'Circular Fuel Depot Circuit', 'VANCE: "Pick the one fuel depot around this desert ring that lets our convoy complete a full dry-tank lap."', {
    problemId: 'wf-gas-station', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Greedy'],
  }),
  m('N18', 3, 'SIDE', 'CH18-RECON A // RATION PRIORITY', 'Two-Pass Platoon Ration Allocation', 'KNOX: "Higher-rated squads demand more rations than either neighbor—issue the smallest fair total."', {
    problemId: 'wf-candy-rations', xpReward: 165, estimatedDifficulty: 'Hard', recommendedTags: ['Greedy'],
  }),
  m('N18', 4, 'BOSS', 'CH18-BOSS // REFUELING STOPS', 'Deep Desert Refuel Depot Stops', 'ECLIPSE [INTERCEPT]: "Fuel is scarce across the IronCore wastes—reach the target in the fewest possible pit stops."', {
    problemId: 'wf-min-refuel-stops', isBossHidden: true, xpReward: 410, estimatedDifficulty: 'Hard', recommendedTags: ['Greedy', 'Heap'],
  }),

  // ==================== N19: CARTOGRAPHER GRAPHS I (CH 19) ====================
  m('N19', 1, 'MAIN', 'CH19-OP01 // BUNKER CLUSTERS', 'Subterranean Bastion Island Clusters', 'ARIA: "Flooded tunnels split the bunker into separate pockets—count every distinct enemy bastion on the map."', {
    problemId: 'wf-num-islands', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Graphs', 'DFS/BFS'],
  }),
  m('N19', 2, 'MAIN', 'CH19-OP02 // SPORE PROPAGATION', 'Multi-Source Signal Contamination Wave', 'ARIA: "Eclipse\'s jammer spreads from multiple infected hubs at once—clock how many minutes until the whole grid falls."', {
    problemId: 'wf-rotting-oranges', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Multi-Source BFS'],
  }),
  m('N19', 3, 'SIDE', 'CH19-RECON A // DUAL FACTION CHECK', 'Dual Faction Bipartite Signal Check', 'VANCE: "Can we split every connected radar tower into two clean frequencies with zero adjacent collisions?"', {
    problemId: 'wf-is-bipartite', xpReward: 150, estimatedDifficulty: 'Medium', recommendedTags: ['Graphs', 'Bipartite'],
  }),
  m('N19', 4, 'BOSS', 'CH19-BOSS // 8-WAY BREACH', 'Clear-Corridor 8-Way Breach Path', 'KNOX: "Minefield ahead—cut diagonally or straight across open tiles to chart the shortest extraction lane."', {
    problemId: 'wf-shortest-binary-matrix', isBossHidden: true, xpReward: 360, estimatedDifficulty: 'Medium', recommendedTags: ['BFS', 'Matrix'],
  }),

  // ==================== N20: PATHFINDER GRAPHS II (CH 20) ====================
  m('N20', 1, 'MAIN', 'CH20-OP01 // BUILD TOPOLOGY', 'Ordnance Assembly DAG Deadlock Check', 'KNOX: "Check these ordnance build prerequisites—if there\'s a circular deadlock, the whole assembly stalls."', {
    problemId: 'wf-course-schedule', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Topological Sort'],
  }),
  m('N20', 2, 'MAIN', 'CH20-OP02 // SHORTEST RELAY', 'Weighted Relay Dijkstra Delay Time', 'ARIA: "Every cable carries a different signal latency—clock the exact time until our ping hits every outpost."', {
    problemId: 'wf-network-delay', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Dijkstra'],
  }),
  m('N20', 3, 'GATED', 'CH20-JOINT // MIN EFFORT RIDGE', 'Mountain Ridge Minimum Elevation Effort', 'VANCE: "Joint Op with Ballistic—cross the jagged peaks keeping the single steepest climb as low as possible."', {
    problemId: 'wf-min-effort-path', requiredSectors: ['N11'], xpReward: 250, estimatedDifficulty: 'Medium', recommendedTags: ['Dijkstra', 'Parametric Search'],
  }),
  m('N20', 4, 'BOSS', 'CH20-BOSS // SMUGGLER K-STOPS', 'K-Stop Smuggler Air Route Cost', 'ECLIPSE [INTERCEPT]: "Airspace patrols cap you at K layovers—find the cheapest flight path through my blockade."', {
    problemId: 'wf-cheapest-k-stops', isBossHidden: true, xpReward: 380, estimatedDifficulty: 'Medium', recommendedTags: ['Shortest Paths'],
  }),

  // ==================== N21: STRATEGIST 1D DP & LIS (CH 21) ====================
  m('N21', 1, 'MAIN', 'CH21-OP01 // LINEAR ASCENT', 'Watchtower Linear Ascent Combinations', 'VANCE: "One rung or two at a time—count every distinct way up an N-rung watchtower shaft."', {
    problemId: 'wf-climb-stairs', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['1D DP'],
  }),
  m('N21', 2, 'MAIN', 'CH21-OP02 // RIDGE OUTPOSTS', 'Silent Outpost Raiding (Non-Adjacent DP)', 'KNOX: "Adjacent depots share tripwires—maximize our stolen core haul without hitting two neighbors in a row."', {
    problemId: 'wf-house-robber', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['1D DP'],
  }),
  m('N21', 3, 'GATED', 'CH21-JOINT // MONOTONIC ASCENT', 'Longest Increasing Signal Ascent (LIS)', 'ARIA: "Joint Op with Ballistic—measure the longest strictly climbing frequency sequence inside this log."', {
    problemId: 'wf-lis-length', requiredSectors: ['N11'], xpReward: 250, estimatedDifficulty: 'Medium', recommendedTags: ['DP', 'Binary Search'],
  }),
  m('N21', 4, 'BOSS', 'CH21-BOSS // DECODED TRANSCRIPTS', 'Intercepted Cipher Digit Decoding Ways', 'ARIA: "Intercepted digits map to letters 1–26, with dead zeros mixed in—count every valid way to decode the message."', {
    problemId: 'wf-decode-ways', isBossHidden: true, xpReward: 360, estimatedDifficulty: 'Medium', recommendedTags: ['1D DP'],
  }),

  // ==================== N22: LOGISTICIAN KNAPSACK DP II (CH 22) ====================
  m('N22', 1, 'MAIN', 'CH22-OP01 // EXACT MUNITIONS', 'Minimum Tactical Payload Coins', 'KNOX: "Reach the exact breach weight using the fewest possible charge packs—or report if it\'s impossible."', {
    problemId: 'wf-coin-change', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Knapsack DP'],
  }),
  m('N22', 2, 'MAIN', 'CH22-OP02 // ORDER-FREE PAYLOADS', 'Order-Free Ordnance Combination Tally', 'ARIA: "Same charges in a different order don\'t count twice—tally every unique weapon loadout hitting target."', {
    problemId: 'wf-coin-change-ways', xpReward: 150, estimatedDifficulty: 'Medium', recommendedTags: ['Unbounded Knapsack'],
  }),
  m('N22', 3, 'BOSS', 'CH22-BOSS // POLARITY PARTITION', 'Signed Polarity Payload Balance (0/1 DP)', 'GHOST-7: "Assign positive or negative polarity to every charge—count how many combos nail the IronCore lock."', {
    problemId: 'wf-target-sum-ways', isBossHidden: true, xpReward: 370, estimatedDifficulty: 'Medium', recommendedTags: ['0/1 Knapsack'],
  }),

  // ==================== N23: SIEGE 2D GRID & STRING DP (CH 23) ====================
  m('N23', 1, 'MAIN', 'CH23-OP01 // CRATER GRID', 'Unique Citadel Approach Paths', 'VANCE: "Act III begins—count every down-and-right drone approach across the Citadel\'s m-by-n crater field."', {
    problemId: 'wf-unique-paths', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['2D Grid DP'],
  }),
  m('N23', 2, 'MAIN', 'CH23-OP02 // RADIATION COST', 'Minimum Damage Crater Trajectory', 'KNOX: "Every sector tile burns armor—chart the single lowest-damage crossing from entry to vault door."', {
    problemId: 'wf-min-path-sum', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['2D Grid DP'],
  }),
  m('N23', 3, 'SIDE', 'CH23-RECON A // DUAL TRANSCRIPT', 'Dual Cipher Subsequence Alignment (LCS)', 'ARIA: "Two partial enemy transcripts survived the blast—measure their longest shared in-order subsequence."', {
    problemId: 'wf-lcs-length', xpReward: 150, estimatedDifficulty: 'Medium', recommendedTags: ['2D String DP'],
  }),
  m('N23', 4, 'BOSS', 'CH23-BOSS // FIRMWARE EDIT PATCH', 'Cipher Firmware Patch Distance', 'ECLIPSE [INTERCEPT]: "Rewrite my firmware signature using the fewest inserts, deletes, or swaps—if you can."', {
    problemId: 'wf-edit-distance', isBossHidden: true, xpReward: 410, estimatedDifficulty: 'Hard', recommendedTags: ['Edit Distance'],
  }),

  // ==================== N24: OVERLORD TREE & MASK DP (CH 24) ====================
  m('N24', 1, 'MAIN', 'CH24-OP01 // INTERVAL SHATTER', 'Naval Mine Chain Interval Detonation', 'KNOX: "Each mine detonation multiplies by its live neighbors—pick the blast sequence yielding maximum force."', {
    problemId: 'wf-burst-balloons', xpReward: 185, estimatedDifficulty: 'Hard', recommendedTags: ['Interval DP'],
  }),
  m('N24', 2, 'GATED', 'CH24-JOINT // SUBTREE INFILTRATION', 'Command Relay Subtree Infiltration (Tree DP)', 'VANCE: "Joint Op with Recon—siphon max cores from the relay tree without tripping any linked parent and child."', {
    problemId: 'wf-house-robber-tree', requiredSectors: ['N15'], xpReward: 260, estimatedDifficulty: 'Medium', recommendedTags: ['Tree DP'],
  }),
  m('N24', 3, 'BOSS', 'CH24-BOSS // SQUADRON MASK TOUR', 'Squadron Bitmask Full-Relay Cover Tour', 'ECLIPSE [INTERCEPT]: "Every Citadel server must be tapped—what is the shortest path visiting all of them?"', {
    problemId: 'wf-shortest-visit-all', isBossHidden: true, xpReward: 440, estimatedDifficulty: 'Hard', recommendedTags: ['Bitmask DP', 'BFS'],
  }),

  // ==================== N25: ARCHITECT CACHE & DESIGN (CH 25) ====================
  m('N25', 1, 'MAIN', 'CH25-OP01 // MIN STACK CORE', 'Constant-Time Minimum Telemetry Stack', 'ARIA: "Telemetry pushes and pops at line rate—report the current minimum in constant time on every tick."', {
    problemId: 'wf-min-stack-sim', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['System Design', 'Stack'],
  }),
  m('N25', 2, 'MAIN', 'CH25-OP02 // BUNKER LRU CORE', 'O(1) Citadel LRU Cache Telemetry Engine', 'VANCE: "Memory is capped—evict the stalest entry instantly on overflow while serving every hit in O(1)."', {
    problemId: 'wf-lru-cache-sim', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['System Design', 'Hash+DLL'],
  }),
  m('N25', 3, 'BOSS', 'CH25-BOSS // LFU FREQUENCY VAULT', 'O(1) Frequency-Ranked LFU Core Vault', 'ECLIPSE [INTERCEPT]: "Now evict the least frequently used key—breaking ties by staleness—without dropping O(1) speed."', {
    problemId: 'wf-lfu-cache-sim', isBossHidden: true, xpReward: 420, estimatedDifficulty: 'Hard', recommendedTags: ['System Design'],
  }),

  // ==================== N26: CRYPTOGRAPHER TRIES (CH 26) ====================
  m('N26', 1, 'MAIN', 'CH26-OP01 // CALLSIGN PREFIX', 'Stealth Callsign Prefix Trie Engine', 'ARIA: "Index live callsigns for instant exact lookups and shared-prefix checks as transmissions pour in."', {
    problemId: 'wf-trie-prefix-sim', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Trie'],
  }),
  m('N26', 2, 'GATED', 'CH26-JOINT // BITWISE XOR PAIR', 'Bitwise Trie Max-XOR Frequency Pair', 'ARIA: "Joint Op with Enigma—find the pair of 32-bit keys producing the maximum possible bitwise XOR."', {
    problemId: 'wf-max-xor-pair', requiredSectors: ['N13'], xpReward: 270, estimatedDifficulty: 'Medium', recommendedTags: ['Bitwise Trie'],
  }),
  m('N26', 3, 'BOSS', 'CH26-BOSS // CHAIN WORD VAULT', 'Chain-Validated Dictionary Word', 'VANCE: "Find the longest verified codeword built one valid prefix letter at a time—lowest lexicographically on ties."', {
    problemId: 'wf-longest-word-trie', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Medium', recommendedTags: ['Trie', 'DFS'],
  }),

  // ==================== N27: WARDEN UNION-FIND & MST (CH 27) ====================
  m('N27', 1, 'MAIN', 'CH27-OP01 // ALLIANCE CENSUS', 'Relay Alliance Component Census (DSU)', 'VANCE: "Count how many isolated Citadel relay alliances remain active inside this adjacency matrix."', {
    problemId: 'wf-num-provinces', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Union-Find'],
  }),
  m('N27', 2, 'MAIN', 'CH27-OP02 // REDUNDANT LINK', 'Sever Cyclic Sabotage Corridor', 'KNOX: "One sabotaged fiber line turned our tree mesh into a closed loop—identify the last edge to snip."', {
    problemId: 'wf-redundant-connection', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Union-Find'],
  }),
  m('N27', 3, 'BOSS', 'CH27-BOSS // CITADEL FIBER MST', 'Citadel Fiber Minimum Spanning Grid (MST)', 'ARIA: "Wire every Citadel tower into one unified grid using the minimum total Manhattan fiber length."', {
    problemId: 'wf-min-cost-connect', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Medium', recommendedTags: ['MST', 'Union-Find'],
  }),

  // ==================== N28: INTERCEPTOR STRING MATCH (CH 28) ====================
  m('N28', 1, 'MAIN', 'CH28-OP01 // KMP LOCATOR', 'Linear KMP Signature Locator', 'ARIA: "Pinpoint the first occurrence of Eclipse\'s worm signature inside the stream—zero quadratic stalls."', {
    problemId: 'wf-kmp-first-match', xpReward: 125, estimatedDifficulty: 'Easy', recommendedTags: ['KMP', 'Strings'],
  }),
  m('N28', 2, 'MAIN', 'CH28-OP02 // KMP HEADER LPS', 'Longest Border Prefix Match (LPS)', 'ARIA: "Extract the longest strict border that acts as both prefix and suffix of this encrypted header."', {
    problemId: 'wf-longest-happy-prefix', xpReward: 165, estimatedDifficulty: 'Hard', recommendedTags: ['KMP', 'Rolling Hash'],
  }),
  m('N28', 3, 'BOSS', 'CH28-BOSS // PALINDROME PREFIX', 'Mirrored Header Repair (KMP Automaton)', 'ECLIPSE [INTERCEPT]: "I sheared the front off your auth frame—prepend the fewest characters to restore full symmetry."', {
    problemId: 'wf-shortest-palindrome', isBossHidden: true, xpReward: 420, estimatedDifficulty: 'Hard', recommendedTags: ['KMP'],
  }),

  // ==================== N29: RADAR SWEEP & SPEC OPS (CH 29 FINALE) ====================
  m('N29', 1, 'MAIN', 'CH29-OP01 // SORTIE SWEEP LINE', 'Peak Concurrent Sortie Channels (Sweep Line)', 'KNOX: "Every bird is in the air for the final push—how many radar channels peak simultaneously?"', {
    problemId: 'wf-meeting-rooms-min', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Sweep Line', 'Heap'],
  }),
  m('N29', 2, 'MAIN', 'CH29-OP02 // HALF-SPLIT SUM', 'Meet-in-the-Middle Target Balance', 'ARIA: "Forty heavy payload modules—too many for raw subsets. Land as close as possible to the core counter-weight."', {
    problemId: 'wf-closest-subseq-sum', xpReward: 195, estimatedDifficulty: 'Hard', recommendedTags: ['Meet in the Middle'],
  }),
  m('N29', 3, 'BOSS', 'CH29-FINALE // IRONHORIZON CORE', 'Operation IronHorizon: Citadel Core Shutdown', 'GHOST-7: "Final trigger—schedule the maximum strike windows before Eclipse\'s deadlines expire and pull the plug."', {
    problemId: 'wf-max-events-attend', isBossHidden: true, xpReward: 500, estimatedDifficulty: 'Hard', recommendedTags: ['Sweep Line', 'Heap', 'Greedy'],
  }),

  // ==================== V01 - V04: OPTIONAL BLACK-VAULT ARCHIVE ====================
  m('V01', 1, 'MAIN', 'VAULT-01A // PRIME SIEVE SWEEP', 'Sieve of Eratosthenes Grid Counter', 'ARIA: "Black-Vault Drive 01—count every prime strictly below N fast enough to outrun tournament limits."', {
    problemId: 'wf-count-primes', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Sieve', 'Number Theory'],
  }),
  m('V01', 2, 'BOSS', 'VAULT-01B // MATRIX EXPONENTIATION', 'Black-Vault Matrix Recurrence Beacon', 'VANCE: "N jumps into the trillions here—leap straight to the Nth recurrence term modulo 10^9+7."', {
    problemId: 'wf-matrix-fib-mod', isBossHidden: true, xpReward: 380, estimatedDifficulty: 'Hard', recommendedTags: ['Matrix Exp'],
  }),
  m('V02', 1, 'MAIN', 'VAULT-02A // FENWICK BIT TREE', 'Fenwick Dynamic Telemetry Range Queries', 'KNOX: "Black-Vault Drive 02—serve live point mutations and range sums in logarithmic time."', {
    problemId: 'wf-fenwick-range-sum', xpReward: 175, estimatedDifficulty: 'Hard', recommendedTags: ['Fenwick BIT'],
  }),
  m('V02', 2, 'BOSS', 'VAULT-02B // BIT ORDER STATS', 'Order-Statistic BIT Trailing Inversion Count', 'ARIA: "For every sensor reading, report how many smaller spikes trail to its right across the live feed."', {
    problemId: 'wf-count-smaller-after', isBossHidden: true, xpReward: 420, estimatedDifficulty: 'Hard', recommendedTags: ['Fenwick BIT', 'Divide & Conquer'],
  }),
  m('V03', 1, 'MAIN', 'VAULT-03A // TARJAN CONDENSATION', 'Tarjan Directed Kingdom Condensation (SCC)', 'ARIA: "Black-Vault Drive 03—tally every mutually reachable directed core hiding inside Eclipse\'s old blueprints."', {
    problemId: 'wf-tarjan-scc-count', xpReward: 175, estimatedDifficulty: 'Hard', recommendedTags: ['Tarjan SCC'],
  }),
  m('V03', 2, 'BOSS', 'VAULT-03B // BIPARTITE MAX-FLOW', 'Conduit Bipartite Strike Pairing (Max-Flow)', 'VANCE: "Pair the maximum number of compatible strike units across opposing fleet conduits."', {
    problemId: 'wf-max-bipartite-match', isBossHidden: true, xpReward: 440, estimatedDifficulty: 'Hard', recommendedTags: ['Max-Flow', 'Bipartite Matching'],
  }),
  m('V04', 1, 'MAIN', 'VAULT-04A // SUFFIX AUTOMATON', 'Oracle Suffix Automaton Unique Substrings', 'ECLIPSE [ARCHIVED ECHO]: "Count every distinct non-empty substring in linear time—no quadratic table fits."', {
    problemId: 'wf-distinct-substrings', xpReward: 210, estimatedDifficulty: 'Hard', recommendedTags: ['Suffix Automaton'],
  }),
  m('V04', 2, 'BOSS', 'VAULT-04B // CONVEX DP OPT', 'Convex Partition Square-Cost Telemetry', 'VANCE: "Final Vault Seal—partition this stream into K contiguous blocks minimizing the total squared segment load."', {
    problemId: 'wf-min-subarray-partition-cost', isBossHidden: true, xpReward: 500, estimatedDifficulty: 'Hard', recommendedTags: ['Divide & Conquer DP', 'CHT'],
  }),
];
