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
  // ==================== ARSENAL: LIVE-FIRE KILLHOUSE ====================
  m('ARSENAL', 1, 'MAIN', 'LIVE-FIRE 01 // COMPLEMENT PING', 'Arsenal Live-Fire 01: Subarray Boundary Pair', 'SGT. KNOX: "Killhouse Run One, blind intel—pull the two indices hitting our target sum before the clock cuts power."', {
    problemId: 'ars-1', xpReward: 55, estimatedDifficulty: 'Easy', recommendedTags: ['Live-Fire'],
  }),
  m('ARSENAL', 2, 'MAIN', 'LIVE-FIRE 02 // THERMAL REBOUND', 'Arsenal Live-Fire 02: Best Tactical Strike Window', 'SGT. KNOX: "One entry, one exfil—lock onto the widest upward surge across this erratic thermal readout."', {
    problemId: 'ars-2', xpReward: 55, estimatedDifficulty: 'Easy', recommendedTags: ['Live-Fire'],
  }),
  m('ARSENAL', 3, 'MAIN', 'LIVE-FIRE 03 // CONSECUTIVE CHAIN', 'Arsenal Live-Fire 03: Consecutive Beacon Cluster', 'LT. ARIA: "Hostile beacon timestamps arrived out of order—measure the longest consecutive streak before Kane rotates keys."', {
    problemId: 'ars-3', xpReward: 65, estimatedDifficulty: 'Medium', recommendedTags: ['Live-Fire'],
  }),
  m('ARSENAL', 4, 'MAIN', 'LIVE-FIRE 04 // JAMMED CORRIDOR', 'Arsenal Live-Fire 04: Minimum Jammed Corridor Jumps', 'CPT. VANCE: "Mortars tore holes down the causeway—clear the crossing to the far ramp in the fewest leaps."', {
    problemId: 'ars-4', xpReward: 70, estimatedDifficulty: 'Hard', recommendedTags: ['Live-Fire'],
  }),
  m('ARSENAL', 5, 'MAIN', 'LIVE-FIRE 05 // PAYLOAD SPLIT', 'Arsenal Live-Fire 05: Equal Payload Split Check', 'SGT. KNOX: "Two extraction birds on the pad, zero imbalance tolerance—check if these crates split into two equal loads."', {
    problemId: 'ars-5', xpReward: 75, estimatedDifficulty: 'Hard', recommendedTags: ['Live-Fire'],
  }),
  m('ARSENAL', 6, 'MAIN', 'LIVE-FIRE 06 // CIRCULAR SURGE', 'Black-Site Live-Fire 06: Circular Subarray Surge', 'LT. ARIA: "This perimeter radar loops 360 degrees—catch the peak energy spike even when it wraps past midnight."', {
    problemId: 'ars-6', xpReward: 65, estimatedDifficulty: 'Medium', recommendedTags: ['Live-Fire'],
  }),

  // ==================== N00: RECRUIT BOOTCAMP (OUTPOST ZERO — 00:04 HRS) ====================
  m('N00', 1, 'MAIN', 'PROLOGUE 01 // BASELINE HANDSHAKE', 'Signal Initialization Check', 'LT. ARIA: "Outpost Zero is blacked out, Ghost-7. Fire up Radio Alpha and transmit the exact clearance phrase to Command."', {
    problemId: 'camp-boot-1', xpReward: 85, estimatedDifficulty: 'Easy', recommendedTags: ['Standard I/O'],
  }),
  m('N00', 2, 'MAIN', 'PROLOGUE 02 // DUAL PACKET SUM', 'Relay Supply Tally', 'SGT. KNOX: "Two emergency ammo crates just hit the LZ—total both manifests and confirm receipt before move-out."', {
    problemId: 'camp-boot-2', xpReward: 85, estimatedDifficulty: 'Easy', recommendedTags: ['Arithmetic'],
  }),
  m('N00', 3, 'MAIN', 'PROLOGUE 03 // BOUNDARY TRIAGE', 'Priority Threat Maximum', 'CPT. VANCE: "Three inbound tracks closing from the north—call out the single highest velocity reading immediately."', {
    problemId: 'camp-boot-3', xpReward: 95, estimatedDifficulty: 'Easy', recommendedTags: ['Conditionals'],
  }),
  m('N00', 4, 'MAIN', 'PROLOGUE 04 // CADENCE STEP', 'Patrol Counter Calibration', 'SGT. KNOX: "Sweep every guard post from 1 through N and confirm the cumulative sentry roll call."', {
    problemId: 'camp-boot-4', xpReward: 95, estimatedDifficulty: 'Easy', recommendedTags: ['Loops'],
  }),
  m('N00', 5, 'SIDE', 'PROLOGUE RECON A // TELEMETRY PEAK', 'Peak Telemetry Spike Scanner', 'LT. ARIA: "Kane\'s EMP left negative static across the feed—isolate the true highest signal spike across the full log."', {
    problemId: 'wf-boot-max-signal', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Array', 'Loops'],
  }),
  m('N00', 6, 'SIDE', 'PROLOGUE RECON B // CHAR SCAN', 'Beacon Distress Character Count', 'LT. ARIA: "Survivors from Bravo Squad are tapping SOS bursts through static—count every target distress marker in the stream."', {
    problemId: 'wf-boot-char-freq', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['String', 'Loops'],
  }),
  m('N00', 7, 'BOSS', 'PROLOGUE BOSS // RADIO MIRROR', 'Bootcamp Boss: Radio Mirror Cipher', 'CPT. VANCE: "Kane sent a taunting cipher straight to our frequency—flip the mirrored burst clean and move to the border wire."', {
    problemId: 'camp-boot-5', isBossHidden: true, xpReward: 165, estimatedDifficulty: 'Easy', recommendedTags: ['Strings'],
  }),

  // ==================== N01: VANGUARD MATH & PRIMES (CH 01 — 00:19 HRS) ====================
  m('N01', 1, 'MAIN', 'CH01-OP01 // PARITY GATE', 'Sector Frequency Parity Check', 'LT. ARIA: "Outer wire splits radar pings down twin conduits—flag each incoming frequency as EVEN or ODD before the relay trips."', {
    problemId: 'camp-nt-1', xpReward: 95, estimatedDifficulty: 'Easy', recommendedTags: ['Math'],
  }),
  m('N01', 2, 'MAIN', 'CH01-OP02 // TAIL EXTRACTION', 'Tail Beacon Isolation', 'LT. ARIA: "We only need the terminal digit stamped onto Kane\'s perimeter transponder IDs—strip everything else away."', {
    problemId: 'camp-nt-2', xpReward: 95, estimatedDifficulty: 'Easy', recommendedTags: ['Math'],
  }),
  m('N01', 3, 'MAIN', 'CH01-OP03 // PAYLOAD CHECKSUM', 'Digit Parity Sum', 'SGT. KNOX: "Booby-trapped packets fail checksum—add every base-10 digit inside the code before we wire it to the detonator."', {
    problemId: 'camp-nt-3', xpReward: 100, estimatedDifficulty: 'Easy', recommendedTags: ['Math'],
  }),
  m('N01', 4, 'MAIN', 'CH01-OP04 // SYMMETRY LOCK', 'Mirror Cipher Validation', 'LT. ARIA: "Kane\'s outer blast dial only releases for symmetric numeric passcodes—verify front-to-back symmetry without wasting RAM."', {
    problemId: 'wf-palindrome-num', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Math'],
  }),
  m('N01', 5, 'MAIN', 'CH01-OP05 // HARMONIC SYNC', 'Min-Max Frequency Synchronizer', 'CPT. VANCE: "Pin the lowest and highest frequencies on the perimeter wire and synchronize their greatest common divisor."', {
    problemId: 'wf-array-gcd', xpReward: 115, estimatedDifficulty: 'Easy', recommendedTags: ['Number Theory'],
  }),
  m('N01', 6, 'SIDE', 'CH01-RECON A // EUCLIDEAN STEP', 'Scalar Euclidean GCD Drill', 'SGT. KNOX: "Two encrypted satellite clocks are drifting apart—lock them onto their shared divisor before the window closes."', {
    problemId: 'camp-nt-5', xpReward: 120, estimatedDifficulty: 'Easy', recommendedTags: ['Number Theory'],
  }),
  m('N01', 7, 'SIDE', 'CH01-RECON B // KTH KEY FACTOR', 'The kth Factor Frequency', 'LT. ARIA: "Clever trap from Kane: the override code is the Kth ascending divisor of N, and scanning all the way to N trips the alarm."', {
    problemId: 'wf-kth-factor', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Number Theory'],
  }),
  m('N01', 8, 'SIDE', 'CH01-RECON C // LEGENDRE ZEROS', 'Legendre Factorial Trailing Zeros', 'VIKTOR KANE [INTERCEPT]: "Try multiplying N! out loud and your field terminal melts. Tell me how many trailing zeros hide at the end."', {
    problemId: 'wf-trailing-zeros', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Math'],
  }),
  m('N01', 9, 'SIDE', 'CH01-RECON D // CLEAN FACTORS', 'Prime-Bound Signature Check', 'LT. ARIA: "Allied hardware keys only factor into primes 2, 3, and 5—expose any counterfeit key Kane slipped into the deck."', {
    problemId: 'wf-ugly-number', xpReward: 130, estimatedDifficulty: 'Easy', recommendedTags: ['Math'],
  }),
  m('N01', 10, 'SIDE', 'CH01-RECON E // ANY PRIME PING', 'Rogue Prime Broadcast (Match-Any)', 'CPT. VANCE: "Blind their listening posts—transmit any verified prime inside the target band so our breach team crosses dark."', {
    problemId: 'camp-nt-6', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Number Theory'],
  }),
  m('N01', 11, 'BOSS', 'CH01-BOSS // PRIME KEY VERIFIER', 'Obsidian Prime Perimeter Seal', 'VIKTOR KANE [INTERCEPT]: "One prime lock bars my northern wall, Ghost-7. Prove this integer is prime before the sentry guns spin up."', {
    problemId: 'camp-nt-4', isBossHidden: true, xpReward: 260, estimatedDifficulty: 'Medium', recommendedTags: ['Number Theory'],
  }),

  // ==================== N02: VANGUARD ARRAYS & CADENCE (CH 02 — 00:42 HRS) ====================
  m('N02', 1, 'MAIN', 'CH02-OP01 // PEAK BURST SWEEP', 'Maximum Contiguous Surge (Kadane)', 'SGT. KNOX: "We\'re inside Bunker One—radiation spikes are swinging wildly negative and positive. Lock onto the strongest continuous burst."', {
    problemId: 'wf-max-subarray', xpReward: 120, estimatedDifficulty: 'Medium', recommendedTags: ['Arrays'],
  }),
  m('N02', 2, 'MAIN', 'CH02-OP02 // SILENT EXCLUSION', 'Product of Relay Array Except Self', 'LT. ARIA: "Each turret relay computes the product of every OTHER node on the bus—and firing a division instruction trips lockdown."', {
    problemId: 'wf-prod-except-self', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Arrays', 'Prefix'],
  }),
  m('N02', 3, 'MAIN', 'CH02-OP03 // COMMAND CONSENSUS', 'Dominant Signal Vote (Boyer-Moore)', 'CPT. VANCE: "One override channel owns more than half of Bunker One\'s receivers—identify it in a single pass with zero extra storage."', {
    problemId: 'wf-majority-elem', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Arrays'],
  }),
  m('N02', 4, 'SIDE', 'CH02-RECON A // DUAL FACTION VOTE', 'Tri-Channel Majority Signal', 'LT. ARIA: "Splinter drones are jamming multiple bands—flag every rogue channel holding strictly more than a third of the array."', {
    problemId: 'wf-majority-n3', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Arrays'],
  }),
  m('N02', 5, 'BOSS', 'CH02-BOSS // BUNKER SPIRAL SWEEP', 'Orbital Spiral Matrix Scan', 'CPT. VANCE: "Bunker One\'s vault memory drains from the outer edge inward—peel every sector coordinate in a tight clockwise spiral."', {
    problemId: 'wf-spiral-matrix', isBossHidden: true, xpReward: 320, estimatedDifficulty: 'Medium', recommendedTags: ['Matrices', 'Simulation'],
  }),

  // ==================== N03: SCOUT HASHING & PREFIX (CH 03 — 01:05 HRS) ====================
  m('N03', 1, 'MAIN', 'CH03-OP01 // CALLSIGN ANAGRAM', 'Scrambled Callsign Permutation Check', 'LT. ARIA: "Eclipse shuffled our squad callsigns across intercepted packets—verify if both bursts carry the exact same letters."', {
    problemId: 'wf-valid-anagram', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Hash Table', 'String'],
  }),
  m('N03', 2, 'MAIN', 'CH03-OP02 // PAIR COMPLEMENT', 'Target Coordinate Pair Match', 'CPT. VANCE: "Two coordinate beacons unlock Bravo\'s extraction LZ—return the exact pair of indices matching our target checksum."', {
    problemId: 'prob-1', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Hash Table'],
  }),
  m('N03', 3, 'MAIN', 'CH03-OP03 // DELTA PREFIX LEDGER', 'Subarray Delta Equals K', 'LT. ARIA: "Power drains swing below zero too—tally every contiguous signal slice whose net energy lands right on target K."', {
    problemId: 'wf-subarray-sum-k', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Prefix Sum', 'Hash Table'],
  }),
  m('N03', 4, 'SIDE', 'CH03-RECON A // UNIQUE MARKER', 'First Unrepeated Intercept Signal', 'SGT. KNOX: "Kane\'s repeater bots echo every fake ping—give me the index of the first genuine, unrepeated character in the log."', {
    problemId: 'wf-first-unique-char', xpReward: 120, estimatedDifficulty: 'Easy', recommendedTags: ['Hash Table'],
  }),
  m('N03', 5, 'BOSS', 'CH03-BOSS // BINARY BALANCE', 'Balanced Binary Signal Segment', 'ECLIPSE [INTERCEPT]: "Zeroes and ones saturate your console, Ghost-7. Find the longest continuous slice where both stand dead even."', {
    problemId: 'wf-contiguous-binary-subarray', isBossHidden: true, xpReward: 330, estimatedDifficulty: 'Medium', recommendedTags: ['Prefix Sum', 'Hash Table'],
  }),

  // ==================== N04: STRIKER TWO POINTERS (CH 04 — 01:28 HRS) ====================
  m('N04', 1, 'MAIN', 'CH04-OP01 // DUAL FLANK SCAN', 'Sanitized Signal Palindrome', 'LT. ARIA: "Ignore the punctuation static Kane dumped into the header—check from both ends whether the live alphanumeric core mirrors itself."', {
    problemId: 'wf-valid-palindrome', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Two Pointers'],
  }),
  m('N04', 2, 'MAIN', 'CH04-OP02 // HYDRAULIC BARRIERS', 'Floodgate Containment Capacity', 'SGT. KNOX: "Dam breach in the lower tunnel! Lock two hydraulic bulkheads that trap the maximum flood surge before our gear drowns."', {
    problemId: 'wf-container-water', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Two Pointers', 'Greedy'],
  }),
  m('N04', 3, 'MAIN', 'CH04-OP03 // THREE-WAY TRIAGE', 'Three-Tier Alert Partition', 'CPT. VANCE: "Low, medium, and red-alert threat flags are scrambled across the console—partition all three tiers in place on one sweep."', {
    problemId: 'wf-sort-colors', xpReward: 125, estimatedDifficulty: 'Medium', recommendedTags: ['Two Pointers'],
  }),
  m('N04', 4, 'SIDE', 'CH04-RECON A // CLOSEST TRIAD', 'Tri-Relay Interference Convergence', 'LT. ARIA: "Three counter-jammer frequencies together cancel Kane\'s drone block—find the trio whose sum lands closest to target."', {
    problemId: 'wf-three-sum-closest', xpReward: 150, estimatedDifficulty: 'Medium', recommendedTags: ['Two Pointers', 'Sorting'],
  }),
  m('N04', 5, 'BOSS', 'CH04-BOSS // FLOODED TRENCHES', 'Bunker Rain Basin Containment', 'SGT. KNOX: "Storm runoff is pooling between every blast ridge—compute the exact volume of water trapped across the whole trench line."', {
    problemId: 'prob-6', isBossHidden: true, xpReward: 380, estimatedDifficulty: 'Hard', recommendedTags: ['Two Pointers'],
  }),

  // ==================== N05: TRACKER SLIDING WINDOW (CH 05 — 01:51 HRS) ====================
  m('N05', 1, 'MAIN', 'CH05-OP01 // CLEAN STREAM APERTURE', 'Longest Unique Cipher Burst', 'LT. ARIA: "Eclipse\'s command stream never pauses—measure the longest uninterrupted segment with zero repeating characters."', {
    problemId: 'prob-3', xpReward: 125, estimatedDifficulty: 'Medium', recommendedTags: ['Sliding Window'],
  }),
  m('N05', 2, 'MAIN', 'CH05-OP02 // SIGNAL OVERRIDE', 'Budgeted Carrier Override Window', 'CPT. VANCE: "We have jammer fuel for at most K character overrides—stretch one uniform carrier channel as wide as possible."', {
    problemId: 'wf-char-replacement', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Sliding Window'],
  }),
  m('N05', 3, 'GATED', 'CH05-JOINT // MONOTONIC APERTURE', 'Sliding Window Telemetry Peak', 'CPT. VANCE: "Joint Op with Sentinel—log the peak threat reading inside every width-K radar window as it sweeps across the ridge."', {
    problemId: 'wf-sliding-window-max', requiredSectors: ['N06'], xpReward: 255, estimatedDifficulty: 'Hard', recommendedTags: ['Sliding Window', 'Monotonic Deque'],
  }),
  m('N05', 4, 'BOSS', 'CH05-BOSS // TIGHTEST INTERCEPT', 'Minimum Coverage Intercept Window', 'VIKTOR KANE [INTERCEPT]: "Every override token you need is buried inside that broadcast—slice out the shortest window holding them all."', {
    problemId: 'wf-min-window-sub', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Hard', recommendedTags: ['Sliding Window', 'Hash Map'],
  }),

  // ==================== N06: SENTINEL STACKS & MONOTONIC (CH 06 — 02:14 HRS) ====================
  m('N06', 1, 'MAIN', 'CH06-OP01 // AIRLOCK BRACKETS', 'Blast-Door Nested Validation', 'SGT. KNOX: "Verify every nested airlock bracket latch—one seal out of sequence and the reactor deck depressurizes."', {
    problemId: 'prob-2', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Stack'],
  }),
  m('N06', 2, 'MAIN', 'CH06-OP02 // POSTFIX ARTILLERY', 'Reverse Polish Strike Calculator', 'LT. ARIA: "Fire-support telemetry came in postfix notation—compute the exact integer strike solution before the barrel locks."', {
    problemId: 'wf-eval-rpn', xpReward: 125, estimatedDifficulty: 'Medium', recommendedTags: ['Stack'],
  }),
  m('N06', 3, 'MAIN', 'CH06-OP03 // THERMAL HORIZON', 'Days Until Thermal Spike', 'SGT. KNOX: "Reactor cooling is failing—for each daily temperature reading, report how many days until a strictly hotter spike hits."', {
    problemId: 'wf-daily-temps', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Monotonic Stack'],
  }),
  m('N06', 4, 'SIDE', 'CH06-RECON A // ORBITAL DEBRIS', 'Asteroid Intercept Collision', 'LT. ARIA: "Opposing interceptor drones are colliding along the launch corridor—predict which payloads survive the impact chain."', {
    problemId: 'wf-asteroid-collision', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Stack'],
  }),
  m('N06', 5, 'BOSS', 'CH06-BOSS // SKYLINE BARRAGE', 'Citadel Shield Barrier Histogram', 'ECLIPSE [INTERCEPT]: "My armored barrier towers vary in height across the bay—locate the largest solid rectangular breach area."', {
    problemId: 'wf-largest-histogram', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Hard', recommendedTags: ['Monotonic Stack'],
  }),

  // ==================== N07: COURIER LINKED LISTS (CH 07 — 02:39 HRS) ====================
  m('N07', 1, 'MAIN', 'CH07-OP01 // RELAY REVERSAL', 'Invert Optical Relay Chain', 'LT. ARIA: "Kane\'s blast cut the main uplink—reverse this single-hop optical courier chain in place without losing a node."', {
    problemId: 'prob-7', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Linked List'],
  }),
  m('N07', 2, 'MAIN', 'CH07-OP02 // CONVOY SPLICE', 'Merge Dual Ordered Chains', 'SGT. KNOX: "Two sorted courier convoys hit the dark junction at once—splice them cleanly into one ordered chain."', {
    problemId: 'wf-merge-two-lists', xpReward: 115, estimatedDifficulty: 'Easy', recommendedTags: ['Linked List'],
  }),
  m('N07', 3, 'MAIN', 'CH07-OP03 // EXCISE TRAILING HOP', 'Excise Trailing Courier Relay', 'CPT. VANCE: "A wiretapped relay sits exactly N hops from the tail—excise it cleanly and keep the courier chain intact."', {
    problemId: 'wf-remove-nth-end', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Linked List', 'Two Pointers'],
  }),
  m('N07', 4, 'GATED', 'CH07-JOINT // K-WAY COURIER MERGE', 'Merge K Sorted Relay Streams', 'CPT. VANCE: "Joint Op with Gunner—K separate recon lines just reached the hub simultaneously. Fuse every node in strict order."', {
    problemId: 'wf-merge-k-lists', requiredSectors: ['N17'], xpReward: 265, estimatedDifficulty: 'Hard', recommendedTags: ['Linked List', 'Heap'],
  }),
  m('N07', 5, 'BOSS', 'CH07-BOSS // K-SQUAD FLIP', 'Atomic K-Squad Relay Inversion', 'VIKTOR KANE [INTERCEPT]: "Flip every complete fireteam of K courier nodes atomically—leave any undersized trailing unit untouched."', {
    problemId: 'wf-reverse-k-group', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Hard', recommendedTags: ['Linked List'],
  }),

  // ==================== N08: MARSHAL SORTING & INTERVALS (CH 08 — 03:02 HRS) ====================
  m('N08', 1, 'MAIN', 'CH08-OP01 // CORRIDOR MERGE', 'Airspace Corridor Consolidation', 'SGT. KNOX: "Recon flight windows are stacked across radar—collapse every overlapping sortie into clean non-overlapping corridors."', {
    problemId: 'wf-merge-intervals', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Sorting', 'Intervals'],
  }),
  m('N08', 2, 'MAIN', 'CH08-OP02 // SORTIE INSERTION', 'Priority Sortie Corridor Insertion', 'CPT. VANCE: "Medevac chopper inbound under fire—splice its emergency flight window into the ordered lane and merge any overlap."', {
    problemId: 'wf-insert-interval', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Sorting', 'Intervals'],
  }),
  m('N08', 3, 'GATED', 'CH08-JOINT // ORDER STATISTIC TRIAGE', 'Kth Largest Threat Extraction', 'SGT. KNOX: "Joint Op with Gunner—pull the Kth heaviest inbound warhead out of radar clutter before impact."', {
    problemId: 'wf-kth-largest', requiredSectors: ['N17'], xpReward: 230, estimatedDifficulty: 'Medium', recommendedTags: ['Heap', 'Order Stats'],
  }),
  m('N08', 4, 'BOSS', 'CH08-BOSS // NON-OVERLAP PRUNE', 'Minimum Cancelled Airspace Windows', 'CPT. VANCE: "Airspace is choked—cancel the bare minimum number of sorties so every remaining flight clears safely."', {
    problemId: 'wf-non-overlap-intervals', isBossHidden: true, xpReward: 340, estimatedDifficulty: 'Medium', recommendedTags: ['Intervals', 'Greedy'],
  }),

  // ==================== N09: TACTICIAN RECURSION & D&C (CH 09 — 03:27 HRS) ====================
  m('N09', 1, 'MAIN', 'CH09-OP01 // RECURRENCE PULSE', 'Relay Cascade Sequence', 'LT. ARIA: "Each outer-gate booster fires the sum of its two prior cycles—calculate pulse N cleanly to sync our breach timer."', {
    problemId: 'wf-fibonacci', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Recursion'],
  }),
  m('N09', 2, 'MAIN', 'CH09-OP02 // BINARY EXPONENT', 'Sub-Millisecond Power Scaling', 'SGT. KNOX: "IronCore\'s outer firewall pushes exponents into the billions—compute x to the Nth power before the breaker resets."', {
    problemId: 'wf-pow-xn', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Divide & Conquer', 'Math'],
  }),
  m('N09', 3, 'MAIN', 'CH09-OP03 // CRYPTO MOD POW', 'Modular Signal Amplification', 'LT. ARIA: "Compute Kane\'s amplified cipher power strictly modulo his relay prime—zero overflow errors allowed."', {
    problemId: 'wf-modular-power', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Exponentiation'],
  }),
  m('N09', 4, 'BOSS', 'CH09-BOSS // INVERSION AUDIT', 'Cross-Line Jamming Inversion Audit', 'GHOST-7: "Act I ends at this blast door—tally every out-of-order inversion scrambling the radar feed and breach Fortress IronCore."', {
    problemId: 'wf-count-inversions', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Hard', recommendedTags: ['Divide & Conquer'],
  }),

  // ==================== N10: SNIPER BINARY SEARCH I (CH 10 — 04:01 HRS) ====================
  m('N10', 1, 'MAIN', 'CH10-OP01 // HALVING LOCK', 'Sorted Array Target Lock-On', 'CPT. VANCE: "We\'re inside IronCore. Put a precision lock on the exact target index inside this sorted missile bank."', {
    problemId: 'camp-bs-1', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Binary Search'],
  }),
  m('N10', 2, 'MAIN', 'CH10-OP02 // BOUNDARY SPAN', 'Dual-Bound Beacon Lock Range', 'LT. ARIA: "Duplicate target lock signals are stacked in the registry—bracket both the opening and closing indices cleanly."', {
    problemId: 'wf-search-range', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Search'],
  }),
  m('N10', 3, 'MAIN', 'CH10-OP03 // ROTATED PIVOT LOCK', 'Rotated Ring Target Lock', 'SGT. KNOX: "Kane\'s crew rotated the sorted targeting dial off zero—find the target coordinates before the silo hatch seals."', {
    problemId: 'wf-rotated-bs', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Search'],
  }),
  m('N10', 4, 'BOSS', 'CH10-BOSS // ELEVATION PEAK', 'Ridge Elevation Peak Sniper', 'CPT. VANCE: "Smoke hides the iron ridge—snap onto any local elevation peak faster than a linear patrol."', {
    problemId: 'wf-find-peak-elem', isBossHidden: true, xpReward: 320, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Search'],
  }),

  // ==================== N11: BALLISTIC BINARY SEARCH II (CH 11 — 04:26 HRS) ====================
  m('N11', 1, 'MAIN', 'CH11-OP01 // RATE THROTTLE', 'Battery Discharge Pace Calibration', 'LT. ARIA: "Drain every backup battery cell inside H hours—find the slowest hourly discharge pace that still beats Kane\'s timer."', {
    problemId: 'wf-koko-bananas', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Search on Answer'],
  }),
  m('N11', 2, 'MAIN', 'CH11-OP02 // CONVOY HULL', 'Armored Convoy Cargo Capacity', 'SGT. KNOX: "Munitions ship strictly in convoy order over D days—size the leanest armored hull capable of hauling every crate."', {
    problemId: 'wf-ship-capacity', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Search on Answer'],
  }),
  m('N11', 3, 'SIDE', 'CH11-RECON A // IMPLICIT GRID', 'Kth Smallest Coordinate Grid', 'LT. ARIA: "This m-by-n firing matrix is too massive to store in memory—pinpoint its Kth smallest value cold."', {
    problemId: 'wf-kth-mult-table', xpReward: 175, estimatedDifficulty: 'Hard', recommendedTags: ['Parametric Search'],
  }),
  m('N11', 4, 'BOSS', 'CH11-BOSS // MINIMAX SPLIT', 'Minimize Peak Brigade Artillery Load', 'VIKTOR KANE [INTERCEPT]: "Divide your assault convoy across K contiguous brigades—how low can you cap the heaviest brigade\'s load?"', {
    problemId: 'wf-split-array-largest', isBossHidden: true, xpReward: 400, estimatedDifficulty: 'Hard', recommendedTags: ['Parametric Search'],
  }),

  // ==================== N12: CIPHER BITWISE OPS I (CH 12 — 04:50 HRS) ====================
  m('N12', 1, 'MAIN', 'CH12-OP01 // ACTIVE BITS', 'Active Silicon Bit Tally', 'LT. ARIA: "Audit this 32-bit transponder status register and tally every active hardware flag down at silicon speed."', {
    problemId: 'wf-hamming-weight', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Bit Manipulation'],
  }),
  m('N12', 2, 'MAIN', 'CH12-OP02 // XOR CANCELLATION', 'Isolated Rogue Transponder', 'CPT. VANCE: "Every allied soldier carries paired IFF beacons—strip the pairs out and name the lone sleeper in constant RAM."', {
    problemId: 'wf-single-number', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Bit Manipulation'],
  }),
  m('N12', 3, 'SIDE', 'CH12-RECON A // POPCOUNT DP', 'Register Popcount Prefix Table', 'LT. ARIA: "Generate the full active-bit count table from 0 through N in one linear sweep—no per-register recounting."', {
    problemId: 'wf-counting-bits', xpReward: 125, estimatedDifficulty: 'Easy', recommendedTags: ['Bit Manipulation', 'DP'],
  }),
  m('N12', 4, 'BOSS', 'CH12-BOSS // TRIPLET INTRUDER', 'Triplet Shield Lone Intruder', 'ECLIPSE [INTERCEPT]: "Every friendly decoy now pings in exact triplets—expose the one rogue transponder that fired alone."', {
    problemId: 'wf-single-number-two', isBossHidden: true, xpReward: 340, estimatedDifficulty: 'Medium', recommendedTags: ['Bit Manipulation'],
  }),

  // ==================== N13: ENIGMA BITMASKS & RANGES II (CH 13 — 05:14 HRS) ====================
  m('N13', 1, 'MAIN', 'CH13-OP01 // COMMON PREFIX', 'Bitwise AND Range Collapse', 'LT. ARIA: "Two billion consecutive beacon IDs sit between left and right—collapse the bitwise AND of the entire span instantly."', {
    problemId: 'wf-range-bit-and', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Bitmasks', 'Prefix Bits'],
  }),
  m('N13', 2, 'MAIN', 'CH13-OP02 // ELIMINATION RING', 'Binary Survivor Protocol', 'SGT. KNOX: "Kane\'s purge ring cuts every Kth node until one survives—predict the lone remaining relay without simulating a slow queue."', {
    problemId: 'wf-josephus-ring', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Bitmasks', 'Recurrence'],
  }),
  m('N13', 3, 'BOSS', 'CH13-BOSS // DUAL ROGUE BEACONS', 'Twin Rogue Transponders (Lowbit Split)', 'LT. ARIA: "Two hostile transponders slipped inside paired traffic—separate and recover both IDs in strictly constant memory."', {
    problemId: 'wf-single-number-three', isBossHidden: true, xpReward: 360, estimatedDifficulty: 'Medium', recommendedTags: ['Bitmasks', 'XOR'],
  }),

  // ==================== N14: RAIDER BACKTRACKING (CH 14 — 05:39 HRS) ====================
  m('N14', 1, 'MAIN', 'CH14-OP01 // DECISION TREE', 'Strike Subset Calibration Count', 'SGT. KNOX: "How many distinct C4 charge subsets hit our exact breach yield? Sweep the possibilities cleanly."', {
    problemId: 'wf-count-subsets-target', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Backtracking'],
  }),
  m('N14', 2, 'MAIN', 'CH14-OP02 // COMBINATION YIELD', 'Unlimited Munitions Combination Count', 'CPT. VANCE: "Ammo crates are reusable on this deck—count every unique combination hitting our exact target payload."', {
    problemId: 'wf-combination-sum-ways', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Backtracking'],
  }),
  m('N14', 3, 'SIDE', 'CH14-RECON A // GRID INFILTRATION', 'Cipher Matrix Path Infiltration', 'LT. ARIA: "Step through adjacent bunker floor tiles spelling our bypass key—trigger no pressure plate twice."', {
    problemId: 'wf-word-search-grid', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Backtracking', 'Grid DFS'],
  }),
  m('N14', 4, 'BOSS', 'CH14-BOSS // N-TURRET MATRIX', 'Fortress N-Turret Non-Intersecting Placement', 'VIKTOR KANE [INTERCEPT]: "Deploy N sentry turrets on my N-by-N kill deck so zero lines of fire cross—how many valid layouts exist?"', {
    problemId: 'wf-n-queens-count', isBossHidden: true, xpReward: 410, estimatedDifficulty: 'Hard', recommendedTags: ['Backtracking', 'Pruning'],
  }),

  // ==================== N15: RECON BINARY TREES (CH 15 — 06:03 HRS) ====================
  m('N15', 1, 'MAIN', 'CH15-OP01 // ORDERED TREE SWEEP', 'Command Tree Inorder Sweep', 'LT. ARIA: "Fly our micro-drone through IronCore\'s binary command shaft and report every relay left, root, right."', {
    problemId: 'prob-8', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Binary Tree', 'DFS'],
  }),
  m('N15', 2, 'MAIN', 'CH15-OP02 // VERTICAL DEPTH', 'Command Tower Max Depth', 'CPT. VANCE: "Before we rappel down the command shaft, measure the deepest active branch from root to bunker floor."', {
    problemId: 'wf-max-depth-tree', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Binary Tree', 'DFS'],
  }),
  m('N15', 3, 'MAIN', 'CH15-OP03 // HORIZON DIAMETER', 'Command Relay Longest Span Diameter', 'LT. ARIA: "Comms latency peaks between the two farthest relay hubs—measure the longest edge span anywhere in the tree."', {
    problemId: 'wf-tree-diameter', xpReward: 125, estimatedDifficulty: 'Easy', recommendedTags: ['Binary Tree'],
  }),
  m('N15', 4, 'BOSS', 'CH15-BOSS // MAXIMUM POWER PATH', 'Citadel Tree Maximum Power Path', 'ECLIPSE [INTERCEPT]: "Power surges can arc across any junction—locate the single hottest continuous node path in my command tree."', {
    problemId: 'wf-tree-max-path-sum', isBossHidden: true, xpReward: 410, estimatedDifficulty: 'Hard', recommendedTags: ['Binary Tree', 'DFS'],
  }),

  // ==================== N16: ARBITER SEARCH TREES (CH 16 — 06:28 HRS) ====================
  m('N16', 1, 'MAIN', 'CH16-OP01 // BOUND ENFORCER', 'Verify Strict Ordered Vault BST', 'LT. ARIA: "Kane poisoned deep vault branches to fool shallow checks—audit the full tree against strict global ordering."', {
    problemId: 'wf-validate-bst', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['BST'],
  }),
  m('N16', 2, 'MAIN', 'CH16-OP02 // ORDERED EXTRACTION', 'Ordered Vault Kth Clearance Key', 'CPT. VANCE: "Reach cleanly into IronCore\'s ordered registry and extract the exact Kth smallest launch clearance key."', {
    problemId: 'wf-kth-smallest-bst', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['BST', 'Inorder'],
  }),
  m('N16', 3, 'BOSS', 'CH16-BOSS // VAULT ANCESTOR LOCK', 'Ordered BST Command Ancestor Lock', 'LT. ARIA: "Two launch keys trace back to one commanding junction—pinpoint their lowest common supervisor inside the ordered vault."', {
    problemId: 'wf-bst-lca', isBossHidden: true, xpReward: 340, estimatedDifficulty: 'Medium', recommendedTags: ['BST', 'LCA'],
  }),

  // ==================== N17: GUNNER HEAPS & TOP-K (CH 17 — 06:52 HRS) ====================
  m('N17', 1, 'MAIN', 'CH17-OP01 // WARHEAD DUEL', 'Priority Warhead Neutralization Duel', 'SGT. KNOX: "Smash the two heaviest inbound warheads together until at most one fragment remains—what payload survives?"', {
    problemId: 'wf-last-stone-weight', xpReward: 115, estimatedDifficulty: 'Easy', recommendedTags: ['Heap'],
  }),
  m('N17', 2, 'MAIN', 'CH17-OP02 // FREQUENCY TRIAGE', 'Top-K Dominant Threat Signatures', 'LT. ARIA: "Radar is flooded with hostile signatures—surface the K most frequent threat IDs immediately."', {
    problemId: 'wf-top-k-frequent', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Heap', 'Top-K'],
  }),
  m('N17', 3, 'SIDE', 'CH17-RECON A // CLOSEST RADIUS', 'Kth Closest Radar Threat Radius', 'SGT. KNOX: "Bogeys closing from every compass angle—call out the squared range of the Kth nearest hostile contact."', {
    problemId: 'wf-k-closest-dist', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Heap'],
  }),
  m('N17', 4, 'BOSS', 'CH17-BOSS // TASK COOLER DISPATCH', 'Cool-Down Artillery Battery Scheduler', 'CPT. VANCE: "Identical flak batteries need N ticks to cool between salvos—schedule every fire mission in minimum total ticks."', {
    problemId: 'wf-task-scheduler', isBossHidden: true, xpReward: 360, estimatedDifficulty: 'Medium', recommendedTags: ['Heap', 'Greedy'],
  }),

  // ==================== N18: QUARTERMASTER GREEDY (CH 18 — 07:19 HRS) ====================
  m('N18', 1, 'MAIN', 'CH18-OP01 // BRIDGE REACH', 'Damaged Bridge Jump Reachability', 'SGT. KNOX: "Kane mined every span on the desert causeway—confirm whether our armored convoy can make the far bank."', {
    problemId: 'wf-jump-game', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Greedy'],
  }),
  m('N18', 2, 'MAIN', 'CH18-OP02 // CIRCULAR CONVOY', 'Circular Fuel Depot Circuit', 'CPT. VANCE: "Find the single fuel cache around IronCore\'s ring highway that lets our trucks finish a complete lap dry-tank."', {
    problemId: 'wf-gas-station', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Greedy'],
  }),
  m('N18', 3, 'SIDE', 'CH18-RECON A // RATION PRIORITY', 'Two-Pass Platoon Ration Allocation', 'SGT. KNOX: "Higher-ranked platoons require strictly more rations than adjacent squads—compute the leanest fair supply total."', {
    problemId: 'wf-candy-rations', xpReward: 165, estimatedDifficulty: 'Hard', recommendedTags: ['Greedy'],
  }),
  m('N18', 4, 'BOSS', 'CH18-BOSS // REFUELING STOPS', 'Deep Desert Refuel Depot Stops', 'VIKTOR KANE [INTERCEPT]: "Miles of desert stand between your convoy and my bunkers—reach the gate in the fewest fuel stops possible."', {
    problemId: 'wf-min-refuel-stops', isBossHidden: true, xpReward: 410, estimatedDifficulty: 'Hard', recommendedTags: ['Greedy', 'Heap'],
  }),

  // ==================== N19: CARTOGRAPHER GRAPHS I (CH 19 — 07:45 HRS) ====================
  m('N19', 1, 'MAIN', 'CH19-OP01 // BUNKER CLUSTERS', 'Subterranean Bastion Island Clusters', 'LT. ARIA: "Floodwaters carved the lower tunnels into isolated enemy pockets—count every distinct bastion on our sonar grid."', {
    problemId: 'wf-num-islands', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Graphs', 'DFS/BFS'],
  }),
  m('N19', 2, 'MAIN', 'CH19-OP02 // SPORE PROPAGATION', 'Multi-Source Signal Contamination Wave', 'LT. ARIA: "Kane\'s cyber-virus is bleeding out of multiple relays at once—clock how many minutes until every station goes dark."', {
    problemId: 'wf-rotting-oranges', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Multi-Source BFS'],
  }),
  m('N19', 3, 'SIDE', 'CH19-RECON A // DUAL FACTION CHECK', 'Dual Faction Bipartite Signal Check', 'CPT. VANCE: "Verify whether every linked radar dish splits cleanly across two non-interfering frequencies with zero adjacent clashes."', {
    problemId: 'wf-is-bipartite', xpReward: 150, estimatedDifficulty: 'Medium', recommendedTags: ['Graphs', 'Bipartite'],
  }),
  m('N19', 4, 'BOSS', 'CH19-BOSS // 8-WAY BREACH', 'Clear-Corridor 8-Way Breach Path', 'SGT. KNOX: "Mines block half the drainage grid—cut straight or diagonally through open tiles to chart our shortest escape lane."', {
    problemId: 'wf-shortest-binary-matrix', isBossHidden: true, xpReward: 360, estimatedDifficulty: 'Medium', recommendedTags: ['BFS', 'Matrix'],
  }),

  // ==================== N20: PATHFINDER GRAPHS II (CH 20 — 08:11 HRS) ====================
  m('N20', 1, 'MAIN', 'CH20-OP01 // BUILD TOPOLOGY', 'Ordnance Assembly DAG Deadlock Check', 'SGT. KNOX: "Audit these extraction-bird ordnance prerequisites—if Kane planted a circular dependency, the whole hangar stalls."', {
    problemId: 'wf-course-schedule', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Topological Sort'],
  }),
  m('N20', 2, 'MAIN', 'CH20-OP02 // SHORTEST RELAY', 'Weighted Relay Dijkstra Delay Time', 'LT. ARIA: "Every extraction cable carries a distinct signal delay—clock the exact time until our alert hits every outpost."', {
    problemId: 'wf-network-delay', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Dijkstra'],
  }),
  m('N20', 3, 'GATED', 'CH20-JOINT // MIN EFFORT RIDGE', 'Mountain Ridge Minimum Elevation Effort', 'CPT. VANCE: "Joint Op with Ballistic—cross the jagged alpine pass while keeping our single steepest climb as flat as possible."', {
    problemId: 'wf-min-effort-path', requiredSectors: ['N11'], xpReward: 250, estimatedDifficulty: 'Medium', recommendedTags: ['Dijkstra', 'Parametric Search'],
  }),
  m('N20', 4, 'BOSS', 'CH20-BOSS // SMUGGLER K-STOPS', 'K-Stop Smuggler Air Route Cost', 'VIKTOR KANE [INTERCEPT]: "My SAM batteries cap your chopper at K refueling stops—find the cheapest air corridor through the blockade."', {
    problemId: 'wf-cheapest-k-stops', isBossHidden: true, xpReward: 380, estimatedDifficulty: 'Medium', recommendedTags: ['Shortest Paths'],
  }),

  // ==================== N21: STRATEGIST 1D DP & LIS (CH 21 — 08:38 HRS) ====================
  m('N21', 1, 'MAIN', 'CH21-OP01 // LINEAR ASCENT', 'Watchtower Linear Ascent Combinations', 'CPT. VANCE: "One rung or two at a time—tally every distinct stealth climb up IronCore\'s N-rung service shaft."', {
    problemId: 'wf-climb-stairs', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['1D DP'],
  }),
  m('N21', 2, 'MAIN', 'CH21-OP02 // RIDGE OUTPOSTS', 'Silent Outpost Raiding (Non-Adjacent DP)', 'SGT. KNOX: "Adjacent depots share pressure alarms—maximize our captured power cores without hitting two neighboring bunkers."', {
    problemId: 'wf-house-robber', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['1D DP'],
  }),
  m('N21', 3, 'GATED', 'CH21-JOINT // MONOTONIC ASCENT', 'Longest Increasing Signal Ascent (LIS)', 'LT. ARIA: "Joint Op with Ballistic—measure the longest strictly climbing frequency trail hidden inside Kane\'s war-game log."', {
    problemId: 'wf-lis-length', requiredSectors: ['N11'], xpReward: 250, estimatedDifficulty: 'Medium', recommendedTags: ['DP', 'Binary Search'],
  }),
  m('N21', 4, 'BOSS', 'CH21-BOSS // DECODED TRANSCRIPTS', 'Intercepted Cipher Digit Decoding Ways', 'LT. ARIA: "Captured launch digits map to letters 1–26 with poisoned zeroes mixed in—count every valid way to decode the order."', {
    problemId: 'wf-decode-ways', isBossHidden: true, xpReward: 360, estimatedDifficulty: 'Medium', recommendedTags: ['1D DP'],
  }),

  // ==================== N22: LOGISTICIAN KNAPSACK DP II (CH 22 — 09:04 HRS) ====================
  m('N22', 1, 'MAIN', 'CH22-OP01 // EXACT MUNITIONS', 'Minimum Tactical Payload Coins', 'SGT. KNOX: "Match the Citadel breach weight using the fewest explosive packs possible—or call it impossible."', {
    problemId: 'wf-coin-change', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Knapsack DP'],
  }),
  m('N22', 2, 'MAIN', 'CH22-OP02 // ORDER-FREE PAYLOADS', 'Order-Free Ordnance Combination Tally', 'LT. ARIA: "Reordering identical charges doesn\'t count as a new kit—count every unique munitions loadout hitting exact target."', {
    problemId: 'wf-coin-change-ways', xpReward: 150, estimatedDifficulty: 'Medium', recommendedTags: ['Unbounded Knapsack'],
  }),
  m('N22', 3, 'BOSS', 'CH22-BOSS // POLARITY PARTITION', 'Signed Polarity Payload Balance (0/1 DP)', 'GHOST-7: "Wire positive or negative polarity to every detonator cell—count how many combos unlock IronCore\'s final vault."', {
    problemId: 'wf-target-sum-ways', isBossHidden: true, xpReward: 370, estimatedDifficulty: 'Medium', recommendedTags: ['0/1 Knapsack'],
  }),

  // ==================== N23: SIEGE 2D GRID & STRING DP (CH 23 — 10:15 HRS) ====================
  m('N23', 1, 'MAIN', 'CH23-OP01 // CRATER GRID', 'Unique Citadel Approach Paths', 'CPT. VANCE: "Act III is live—count every down-and-right infiltration path across the Citadel\'s m-by-n crater ring."', {
    problemId: 'wf-unique-paths', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['2D Grid DP'],
  }),
  m('N23', 2, 'MAIN', 'CH23-OP02 // RADIATION COST', 'Minimum Damage Crater Trajectory', 'SGT. KNOX: "Every crater sector scorches mech armor—chart the single lowest-radiation crossing to the blast door."', {
    problemId: 'wf-min-path-sum', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['2D Grid DP'],
  }),
  m('N23', 3, 'SIDE', 'CH23-RECON A // DUAL TRANSCRIPT', 'Dual Cipher Subsequence Alignment (LCS)', 'LT. ARIA: "Two half-burned missile transcripts survived the blast—measure their longest shared in-order subsequence."', {
    problemId: 'wf-lcs-length', xpReward: 150, estimatedDifficulty: 'Medium', recommendedTags: ['2D String DP'],
  }),
  m('N23', 4, 'BOSS', 'CH23-BOSS // FIRMWARE EDIT PATCH', 'Cipher Firmware Patch Distance', 'VIKTOR KANE [INTERCEPT]: "Patch my hijacked missile firmware back to allied spec using the fewest character edits—clock is ticking."', {
    problemId: 'wf-edit-distance', isBossHidden: true, xpReward: 410, estimatedDifficulty: 'Hard', recommendedTags: ['Edit Distance'],
  }),

  // ==================== N24: OVERLORD TREE & MASK DP (CH 24 — 10:44 HRS) ====================
  m('N24', 1, 'MAIN', 'CH24-OP01 // INTERVAL SHATTER', 'Naval Mine Chain Interval Detonation', 'SGT. KNOX: "Each mine detonation multiplies by its live flanking neighbors—choose the blast order yielding peak shockwave."', {
    problemId: 'wf-burst-balloons', xpReward: 185, estimatedDifficulty: 'Hard', recommendedTags: ['Interval DP'],
  }),
  m('N24', 2, 'GATED', 'CH24-JOINT // SUBTREE INFILTRATION', 'Command Relay Subtree Infiltration (Tree DP)', 'CPT. VANCE: "Joint Op with Recon—drain maximum cores from the Citadel relay tree without tripping any linked parent-child pair."', {
    problemId: 'wf-house-robber-tree', requiredSectors: ['N15'], xpReward: 260, estimatedDifficulty: 'Medium', recommendedTags: ['Tree DP'],
  }),
  m('N24', 3, 'BOSS', 'CH24-BOSS // SQUADRON MASK TOUR', 'Squadron Bitmask Full-Relay Cover Tour', 'ECLIPSE [INTERCEPT]: "Every server node inside my Command Nexus must be tapped—find the shortest possible tour touching them all."', {
    problemId: 'wf-shortest-visit-all', isBossHidden: true, xpReward: 440, estimatedDifficulty: 'Hard', recommendedTags: ['Bitmask DP', 'BFS'],
  }),

  // ==================== N25: ARCHITECT CACHE & DESIGN (CH 25 — 11:15 HRS) ====================
  m('N25', 1, 'MAIN', 'CH25-OP01 // MIN STACK CORE', 'Constant-Time Minimum Telemetry Stack', 'LT. ARIA: "Telemetry streams in at full rack speed—support push, pop, and live minimum queries in strict constant time."', {
    problemId: 'wf-min-stack-sim', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['System Design', 'Stack'],
  }),
  m('N25', 2, 'MAIN', 'CH25-OP02 // BUNKER LRU CORE', 'O(1) Citadel LRU Cache Telemetry Engine', 'CPT. VANCE: "Rack memory is hard-capped—evict the stalest entry instantly on overflow while serving every lookup in O(1)."', {
    problemId: 'wf-lru-cache-sim', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['System Design', 'Hash+DLL'],
  }),
  m('N25', 3, 'BOSS', 'CH25-BOSS // LFU FREQUENCY VAULT', 'O(1) Frequency-Ranked LFU Core Vault', 'VIKTOR KANE [INTERCEPT]: "Now evict the least frequently accessed key—breaking ties by recency—without losing strict O(1) throughput."', {
    problemId: 'wf-lfu-cache-sim', isBossHidden: true, xpReward: 420, estimatedDifficulty: 'Hard', recommendedTags: ['System Design'],
  }),

  // ==================== N26: CRYPTOGRAPHER TRIES (CH 26 — 11:46 HRS) ====================
  m('N26', 1, 'MAIN', 'CH26-OP01 // CALLSIGN PREFIX', 'Stealth Callsign Prefix Trie Engine', 'LT. ARIA: "Index hostile callsigns live for instant exact verification and shared-prefix intercepts as comms spike."', {
    problemId: 'wf-trie-prefix-sim', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Trie'],
  }),
  m('N26', 2, 'GATED', 'CH26-JOINT // BITWISE XOR PAIR', 'Bitwise Trie Max-XOR Frequency Pair', 'LT. ARIA: "Joint Op with Enigma—extract the pair of 32-bit launch keys producing the single highest bitwise XOR."', {
    problemId: 'wf-max-xor-pair', requiredSectors: ['N13'], xpReward: 270, estimatedDifficulty: 'Medium', recommendedTags: ['Bitwise Trie'],
  }),
  m('N26', 3, 'BOSS', 'CH26-BOSS // CHAIN WORD VAULT', 'Chain-Validated Dictionary Word', 'CPT. VANCE: "Locate the longest valid codeword built one verified prefix character at a time—smallest alphabetically on ties."', {
    problemId: 'wf-longest-word-trie', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Medium', recommendedTags: ['Trie', 'DFS'],
  }),

  // ==================== N27: WARDEN UNION-FIND & MST (CH 27 — 12:18 HRS) ====================
  m('N27', 1, 'MAIN', 'CH27-OP01 // ALLIANCE CENSUS', 'Relay Alliance Component Census (DSU)', 'CPT. VANCE: "Count how many disconnected Citadel relay clusters are still broadcasting inside this adjacency grid."', {
    problemId: 'wf-num-provinces', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Union-Find'],
  }),
  m('N27', 2, 'MAIN', 'CH27-OP02 // REDUNDANT LINK', 'Sever Cyclic Sabotage Corridor', 'SGT. KNOX: "Kane spliced one extra cable to close a backup power loop—call out the exact redundant link to cut."', {
    problemId: 'wf-redundant-connection', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Union-Find'],
  }),
  m('N27', 3, 'BOSS', 'CH27-BOSS // CITADEL FIBER MST', 'Citadel Fiber Minimum Spanning Grid (MST)', 'LT. ARIA: "Link every friendly Citadel tower into one unified comms grid using the minimum total Manhattan fiber length."', {
    problemId: 'wf-min-cost-connect', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Medium', recommendedTags: ['MST', 'Union-Find'],
  }),

  // ==================== N28: INTERCEPTOR STRING MATCH (CH 28 — 12:49 HRS) ====================
  m('N28', 1, 'MAIN', 'CH28-OP01 // KMP LOCATOR', 'Linear KMP Signature Locator', 'LT. ARIA: "Spot the opening index of Kane\'s worm signature inside this transmission stream without triggering a quadratic stall."', {
    problemId: 'wf-kmp-first-match', xpReward: 125, estimatedDifficulty: 'Easy', recommendedTags: ['KMP', 'Strings'],
  }),
  m('N28', 2, 'MAIN', 'CH28-OP02 // KMP HEADER LPS', 'Longest Border Prefix Match (LPS)', 'LT. ARIA: "Extract the longest strict border acting as both prefix and suffix of Eclipse\'s polymorphic auth header."', {
    problemId: 'wf-longest-happy-prefix', xpReward: 165, estimatedDifficulty: 'Hard', recommendedTags: ['KMP', 'Rolling Hash'],
  }),
  m('N28', 3, 'BOSS', 'CH28-BOSS // PALINDROME PREFIX', 'Mirrored Header Repair (KMP Automaton)', 'ECLIPSE [INTERCEPT]: "I sheared the leading bytes off your override frame—prepend the fewest characters to restore complete symmetry."', {
    problemId: 'wf-shortest-palindrome', isBossHidden: true, xpReward: 420, estimatedDifficulty: 'Hard', recommendedTags: ['KMP'],
  }),

  // ==================== N29: RADAR SWEEP & SPEC OPS (CH 29 — CITADEL ZERO FINALE, 13:30 HRS) ====================
  m('N29', 1, 'MAIN', 'CH29-OP01 // PRIME SHIELD SIEVE', 'Citadel Prime Shield Sweep (Sieve)', 'LT. ARIA: "Full circle from Chapter 01—Kane scaled his border lock to five million frequencies! Count every prime strictly below N fast."', {
    problemId: 'wf-count-primes', xpReward: 165, estimatedDifficulty: 'Medium', recommendedTags: ['Sieve', 'Number Theory'],
  }),
  m('N29', 2, 'MAIN', 'CH29-OP02 // SORTIE SWEEP LINE', 'Peak Concurrent Sortie Channels (Sweep Line)', 'SGT. KNOX: "Every strike bird is airborne over Citadel Zero—calculate the peak number of radar channels overlapping at once."', {
    problemId: 'wf-meeting-rooms-min', xpReward: 165, estimatedDifficulty: 'Medium', recommendedTags: ['Sweep Line', 'Heap'],
  }),
  m('N29', 3, 'MAIN', 'CH29-OP03 // HALF-SPLIT SUM', 'Meet-in-the-Middle Target Balance', 'LT. ARIA: "Forty EMP stabilizer cells—far too many for brute subsets. Land as close as possible to the core counter-weight."', {
    problemId: 'wf-closest-subseq-sum', xpReward: 195, estimatedDifficulty: 'Hard', recommendedTags: ['Meet in the Middle'],
  }),
  m('N29', 4, 'BOSS', 'CH29-FINALE // IRONHORIZON CORE', 'Operation IronHorizon: Citadel Core Shutdown', 'GHOST-7: "Countdown at sixty seconds—lock maximum strike windows before Kane\'s deadlines expire and pull Obsidian Eclipse\'s plug."', {
    problemId: 'wf-max-events-attend', isBossHidden: true, xpReward: 500, estimatedDifficulty: 'Hard', recommendedTags: ['Sweep Line', 'Heap', 'Greedy'],
  }),

  // ==================== V01 - V04: OPTIONAL BLACK-VAULT ARCHIVE (NO SIEVE) ====================
  m('V01', 1, 'MAIN', 'VAULT-01A // SPARSE RMQ RADAR', 'Static Range Minimum Telemetry (Sparse Table)', 'LT. ARIA: "Black-Vault Drive 01—answer tens of thousands of static range minimum radar queries in constant time per query."', {
    problemId: 'wf-sparse-table-rmq', xpReward: 175, estimatedDifficulty: 'Hard', recommendedTags: ['Sparse Table', 'Range Query'],
  }),
  m('V01', 2, 'MAIN', 'VAULT-01B // BINARY LIFTING', 'Kth Command Ancestor (Binary Lifting)', 'CPT. VANCE: "Kane\'s deep command tree spans fifty thousand ranks—jump straight to any node\'s Kth superior in logarithmic hops."', {
    problemId: 'wf-kth-tree-ancestor', xpReward: 185, estimatedDifficulty: 'Hard', recommendedTags: ['Binary Lifting', 'Tree'],
  }),
  m('V01', 3, 'BOSS', 'VAULT-01C // CRITICAL BRIDGES', 'Critical Conduit Bridges (Tarjan Low-Link)', 'SGT. KNOX: "One shot per target—pinpoint every single-point-of-failure bridge edge whose destruction splits Kane\'s bunker network."', {
    problemId: 'wf-tarjan-bridges', isBossHidden: true, xpReward: 410, estimatedDifficulty: 'Hard', recommendedTags: ['Tarjan Bridges', 'Graph'],
  }),
  m('V02', 1, 'MAIN', 'VAULT-02A // FENWICK BIT TREE', 'Fenwick Dynamic Telemetry Range Queries', 'SGT. KNOX: "Black-Vault Drive 02—handle live telemetry point updates and inclusive range sums in logarithmic blinks."', {
    problemId: 'wf-fenwick-range-sum', xpReward: 175, estimatedDifficulty: 'Hard', recommendedTags: ['Fenwick BIT'],
  }),
  m('V02', 2, 'BOSS', 'VAULT-02B // BIT ORDER STATS', 'Order-Statistic BIT Trailing Inversion Count', 'LT. ARIA: "For every live sensor spike, report exactly how many smaller readings trail strictly to its right."', {
    problemId: 'wf-count-smaller-after', isBossHidden: true, xpReward: 420, estimatedDifficulty: 'Hard', recommendedTags: ['Fenwick BIT', 'Divide & Conquer'],
  }),
  m('V03', 1, 'MAIN', 'VAULT-03A // TARJAN CONDENSATION', 'Tarjan Directed Kingdom Condensation (SCC)', 'LT. ARIA: "Black-Vault Drive 03—tally every mutually reachable directed stronghold hidden inside Kane\'s war plans."', {
    problemId: 'wf-tarjan-scc-count', xpReward: 175, estimatedDifficulty: 'Hard', recommendedTags: ['Tarjan SCC'],
  }),
  m('V03', 2, 'BOSS', 'VAULT-03B // BIPARTITE MAX-FLOW', 'Conduit Bipartite Strike Pairing (Max-Flow)', 'CPT. VANCE: "Pair the maximum number of compatible strike pilots and interceptors across opposing fleet conduits."', {
    problemId: 'wf-max-bipartite-match', isBossHidden: true, xpReward: 440, estimatedDifficulty: 'Hard', recommendedTags: ['Max-Flow', 'Bipartite Matching'],
  }),
  m('V04', 1, 'MAIN', 'VAULT-04A // MATRIX EXPONENTIATION', 'Black-Vault Matrix Recurrence Beacon', 'LT. ARIA: "Black-Vault Drive 04—N leaps into the billions here; compute the Nth cadence term modulo 10^9+7 without linear stepping."', {
    problemId: 'wf-matrix-fib-mod', xpReward: 185, estimatedDifficulty: 'Hard', recommendedTags: ['Matrix Exp'],
  }),
  m('V04', 2, 'MAIN', 'VAULT-04B // SUFFIX AUTOMATON', 'Oracle Suffix Automaton Unique Substrings', 'VIKTOR KANE [ARCHIVED ECHO]: "Count every distinct non-empty substring in strictly linear time—quadratic tables die here."', {
    problemId: 'wf-distinct-substrings', xpReward: 210, estimatedDifficulty: 'Hard', recommendedTags: ['Suffix Automaton'],
  }),
  m('V04', 3, 'BOSS', 'VAULT-04C // CONVEX DP OPT', 'Convex Partition Square-Cost Telemetry', 'CPT. VANCE: "Final Black-Vault Seal—split this telemetry stream into K contiguous blocks minimizing total squared segment load."', {
    problemId: 'wf-min-subarray-partition-cost', isBossHidden: true, xpReward: 500, estimatedDifficulty: 'Hard', recommendedTags: ['Divide & Conquer DP', 'CHT'],
  }),
];
