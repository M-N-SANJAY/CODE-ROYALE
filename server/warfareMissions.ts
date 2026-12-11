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
  m('ARSENAL', 1, 'MAIN', 'LIVE-FIRE 01 // COMPLEMENT PING', 'Arsenal Live-Fire 01: Subarray Boundary Pair', 'Cold unlabelled drill from Armorer telemetry: isolate index complements before relay timeouts expire.', {
    problemId: 'ars-1', xpReward: 55, estimatedDifficulty: 'Easy', recommendedTags: ['Live-Fire'],
  }),
  m('ARSENAL', 2, 'MAIN', 'LIVE-FIRE 02 // THERMAL REBOUND', 'Arsenal Live-Fire 02: Best Tactical Strike Window', 'Track rolling floor valuations across chaotic market telemetry to maximize single-window recovery.', {
    problemId: 'ars-2', xpReward: 55, estimatedDifficulty: 'Easy', recommendedTags: ['Live-Fire'],
  }),
  m('ARSENAL', 3, 'MAIN', 'LIVE-FIRE 03 // CONSECUTIVE CHAIN', 'Arsenal Live-Fire 03: Consecutive Beacon Cluster', 'Unpack scattered relay timestamps in linear time to spot longest continuous beacon sequences.', {
    problemId: 'ars-3', xpReward: 65, estimatedDifficulty: 'Medium', recommendedTags: ['Live-Fire'],
  }),
  m('ARSENAL', 4, 'MAIN', 'LIVE-FIRE 04 // JAMMED CORRIDOR', 'Arsenal Live-Fire 04: Minimum Jammed Corridor Jumps', 'Clear minimum corridor leaps across artillery-pitted bridges under greedy horizon guarantees.', {
    problemId: 'ars-4', xpReward: 70, estimatedDifficulty: 'Hard', recommendedTags: ['Live-Fire'],
  }),
  m('ARSENAL', 5, 'MAIN', 'LIVE-FIRE 05 // PAYLOAD SPLIT', 'Arsenal Live-Fire 05: Equal Payload Split Check', 'Balance twin extraction drop-pods to identical weights using bounded capacity DP checks.', {
    problemId: 'ars-5', xpReward: 75, estimatedDifficulty: 'Hard', recommendedTags: ['Live-Fire'],
  }),
  m('ARSENAL', 6, 'MAIN', 'LIVE-FIRE 06 // CIRCULAR SURGE', 'Black-Site Live-Fire 06: Circular Subarray Surge', 'Read circular telemetry wrap-around anomalies cleanly before unlocking Endgame sectors.', {
    problemId: 'ars-6', xpReward: 65, estimatedDifficulty: 'Medium', recommendedTags: ['Live-Fire'],
  }),

  // ==================== N00: RECRUIT BOOTCAMP (SCRATCH TO CORE) ====================
  m('N00', 1, 'MAIN', 'PROLOGUE 01 // BASELINE HANDSHAKE', 'Signal Initialization Check', 'Prologue — Bring Field Radio Alpha online by emitting exact encrypted clearance formatting.', {
    problemId: 'camp-boot-1', xpReward: 85, estimatedDifficulty: 'Easy', recommendedTags: ['Standard I/O'],
  }),
  m('N00', 2, 'MAIN', 'PROLOGUE 02 // DUAL PACKET SUM', 'Relay Supply Tally', 'Sum split supply drops arriving simultaneously at Relay Alpha before dispatch.', {
    problemId: 'camp-boot-2', xpReward: 85, estimatedDifficulty: 'Easy', recommendedTags: ['Arithmetic'],
  }),
  m('N00', 3, 'MAIN', 'PROLOGUE 03 // BOUNDARY TRIAGE', 'Priority Threat Maximum', 'Select the dominant incoming ballistic reading among overlapping sensor channels.', {
    problemId: 'camp-boot-3', xpReward: 95, estimatedDifficulty: 'Easy', recommendedTags: ['Conditionals'],
  }),
  m('N00', 4, 'MAIN', 'PROLOGUE 04 // CADENCE STEP', 'Patrol Counter Calibration', 'Verify clean sequential iteration across guard patrol checkpoints.', {
    problemId: 'camp-boot-4', xpReward: 95, estimatedDifficulty: 'Easy', recommendedTags: ['Loops'],
  }),
  m('N00', 5, 'SIDE', 'PROLOGUE RECON A // TELEMETRY PEAK', 'Peak Telemetry Spike Scanner', 'Bridge from scalar loops to arrays: scan negative and positive readings for the peak signal.', {
    problemId: 'wf-boot-max-signal', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Array', 'Loops'],
  }),
  m('N00', 6, 'SIDE', 'PROLOGUE RECON B // CHAR SCAN', 'Beacon Distress Character Count', 'Bridge into character loops: count target alert characters inside raw radio bursts.', {
    problemId: 'wf-boot-char-freq', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['String', 'Loops'],
  }),
  m('N00', 7, 'BOSS', 'PROLOGUE BOSS // RADIO MIRROR', 'Bootcamp Boss: Radio Mirror Cipher', 'Decrypt the opening border cipher packet using clean character iteration before advancing into Act I.', {
    problemId: 'camp-boot-5', isBossHidden: true, xpReward: 165, estimatedDifficulty: 'Easy', recommendedTags: ['Strings'],
  }),

  // ==================== N01: VANGUARD MATH & PRIMES (CH 01) ====================
  m('N01', 1, 'MAIN', 'CH01-OP01 // PARITY GATE', 'Sector Frequency Parity Check', 'Act I Breach — Route border radar signals to odd or even channels via modulo isolation.', {
    problemId: 'camp-nt-1', xpReward: 95, estimatedDifficulty: 'Easy', recommendedTags: ['Math'],
  }),
  m('N01', 2, 'MAIN', 'CH01-OP02 // TAIL EXTRACTION', 'Tail Beacon Isolation', 'Isolate the terminal telemetry digit of incoming Obsidian Eclipse beacons.', {
    problemId: 'camp-nt-2', xpReward: 95, estimatedDifficulty: 'Easy', recommendedTags: ['Math'],
  }),
  m('N01', 3, 'MAIN', 'CH01-OP03 // PAYLOAD CHECKSUM', 'Digit Parity Sum', 'Accumulate base-10 cipher digits to validate packet transmission integrity.', {
    problemId: 'camp-nt-3', xpReward: 100, estimatedDifficulty: 'Easy', recommendedTags: ['Math'],
  }),
  m('N01', 4, 'MAIN', 'CH01-OP04 // SYMMETRY LOCK', 'Mirror Cipher Validation', 'Verify numeric symmetry across forward and backward readings in O(1) auxiliary memory.', {
    problemId: 'wf-palindrome-num', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Math'],
  }),
  m('N01', 5, 'MAIN', 'CH01-OP05 // HARMONIC SYNC', 'Min-Max Frequency Synchronizer', 'Synchronize array extremity beacons down to their exact Euclidean Greatest Common Divisor.', {
    problemId: 'wf-array-gcd', xpReward: 115, estimatedDifficulty: 'Easy', recommendedTags: ['Number Theory'],
  }),
  m('N01', 6, 'SIDE', 'CH01-RECON A // EUCLIDEAN STEP', 'Scalar Euclidean GCD Drill', 'Verify pure two-number Euclidean remainder synchronization before vector generalizations.', {
    problemId: 'camp-nt-5', xpReward: 120, estimatedDifficulty: 'Easy', recommendedTags: ['Number Theory'],
  }),
  m('N01', 7, 'SIDE', 'CH01-RECON B // KTH KEY FACTOR', 'The kth Factor Frequency', 'Non-typical root-bound audit: pinpoint the kth ascending factor cleanly in O(sqrt(n)).', {
    problemId: 'wf-kth-factor', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Number Theory'],
  }),
  m('N01', 8, 'SIDE', 'CH01-RECON C // LEGENDRE ZEROS', 'Legendre Factorial Trailing Zeros', 'Compute trailing zeros inside astronomical factorial keys using base-5 exponents.', {
    problemId: 'wf-trailing-zeros', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Math'],
  }),
  m('N01', 9, 'SIDE', 'CH01-RECON D // CLEAN FACTORS', 'Prime-Bound Signature Check', 'Verify whether intercepted key signatures contain only sanctioned prime bases {2, 3, 5}.', {
    problemId: 'wf-ugly-number', xpReward: 130, estimatedDifficulty: 'Easy', recommendedTags: ['Math'],
  }),
  m('N01', 10, 'SIDE', 'CH01-RECON E // ANY PRIME PING', 'Rogue Prime Broadcast (Match-Any)', 'Emit any verified prime decoy along secure output channels to misdirect enemy interception.', {
    problemId: 'camp-nt-6', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Number Theory'],
  }),
  m('N01', 11, 'BOSS', 'CH01-BOSS // PRIME KEY VERIFIER', 'Obsidian Prime Perimeter Seal', 'Shatter the border prime lock with deterministic sqrt(n) verification to blow open Act I.', {
    problemId: 'camp-nt-4', isBossHidden: true, xpReward: 260, estimatedDifficulty: 'Medium', recommendedTags: ['Number Theory'],
  }),

  // ==================== N02: VANGUARD ARRAYS & CADENCE (CH 02) ====================
  m('N02', 1, 'MAIN', 'CH02-OP01 // PEAK BURST SWEEP', 'Maximum Contiguous Surge (Kadane)', 'Isolate peak continuous radiation bursts across raw sensor buffers in a single O(n) pass.', {
    problemId: 'wf-max-subarray', xpReward: 120, estimatedDifficulty: 'Medium', recommendedTags: ['Arrays'],
  }),
  m('N02', 2, 'MAIN', 'CH02-OP02 // SILENT EXCLUSION', 'Product of Relay Array Except Self', 'Compute total channel resonance excluding self without triggering division traps on zeros.', {
    problemId: 'wf-prod-except-self', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Arrays', 'Prefix'],
  }),
  m('N02', 3, 'MAIN', 'CH02-OP03 // COMMAND CONSENSUS', 'Dominant Signal Vote (Boyer-Moore)', 'Identify the dominant beacon transmitting across > n/2 channels in strictly O(1) memory.', {
    problemId: 'wf-majority-elem', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Arrays'],
  }),
  m('N02', 4, 'SIDE', 'CH02-RECON A // DUAL FACTION VOTE', 'Tri-Channel Majority Signal', 'Upgrade O(1) candidate cancellation to isolate every faction exceeding floor(n/3) channels.', {
    problemId: 'wf-majority-n3', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Arrays'],
  }),
  m('N02', 5, 'BOSS', 'CH02-BOSS // BUNKER SPIRAL SWEEP', 'Orbital Spiral Matrix Scan', 'Navigate shrinking boundary cursors to siphon the command vault matrix cleanly.', {
    problemId: 'wf-spiral-matrix', isBossHidden: true, xpReward: 320, estimatedDifficulty: 'Medium', recommendedTags: ['Matrices', 'Simulation'],
  }),

  // ==================== N03: SCOUT HASHING & PREFIX (CH 03) ====================
  m('N03', 1, 'MAIN', 'CH03-OP01 // CALLSIGN ANAGRAM', 'Scrambled Callsign Permutation Check', 'Validate scrambled cipher signatures via O(n) character frequency hashes before pairing feeds.', {
    problemId: 'wf-valid-anagram', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Hash Table', 'String'],
  }),
  m('N03', 2, 'MAIN', 'CH03-OP02 // PAIR COMPLEMENT', 'Target Coordinate Pair Match', 'Cross-reference incoming coordinate timestamps instantaneously using O(1) complement hash maps.', {
    problemId: 'prob-1', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Hash Table'],
  }),
  m('N03', 3, 'MAIN', 'CH03-OP03 // DELTA PREFIX LEDGER', 'Subarray Delta Equals K', 'Pinpoint hidden power-surge slices matching target load K even across negative interference dips.', {
    problemId: 'wf-subarray-sum-k', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Prefix Sum', 'Hash Table'],
  }),
  m('N03', 4, 'SIDE', 'CH03-RECON A // UNIQUE MARKER', 'First Unrepeated Intercept Signal', 'Isolate the earliest uncorrupted telemetry character inside jammed frequency logs.', {
    problemId: 'wf-first-unique-char', xpReward: 120, estimatedDifficulty: 'Easy', recommendedTags: ['Hash Table'],
  }),
  m('N03', 5, 'BOSS', 'CH03-BOSS // BINARY BALANCE', 'Balanced Binary Signal Segment', 'Map zero/one interference balance prefixes cleanly in O(n) to capture the relay vault.', {
    problemId: 'wf-contiguous-binary-subarray', isBossHidden: true, xpReward: 330, estimatedDifficulty: 'Medium', recommendedTags: ['Prefix Sum', 'Hash Table'],
  }),

  // ==================== N04: STRIKER TWO POINTERS (CH 04) ====================
  m('N04', 1, 'MAIN', 'CH04-OP01 // DUAL FLANK SCAN', 'Sanitized Signal Palindrome', 'Skip corrupted punctuation inward from both transmission ends in strictly O(1) extra space.', {
    problemId: 'wf-valid-palindrome', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Two Pointers'],
  }),
  m('N04', 2, 'MAIN', 'CH04-OP02 // HYDRAULIC BARRIERS', 'Floodgate Containment Capacity', 'Converge flank walls inward to maximize hydraulic containment between bunker bulkheads.', {
    problemId: 'wf-container-water', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Two Pointers', 'Greedy'],
  }),
  m('N04', 3, 'MAIN', 'CH04-OP03 // THREE-WAY TRIAGE', 'Three-Tier Alert Partition', 'Partition low, medium, and high threat packets in a single zero-allocation tri-cursor sweep.', {
    problemId: 'wf-sort-colors', xpReward: 125, estimatedDifficulty: 'Medium', recommendedTags: ['Two Pointers'],
  }),
  m('N04', 4, 'SIDE', 'CH04-RECON A // CLOSEST TRIAD', 'Tri-Relay Interference Convergence', 'Sort and pinch converging pointer triads cleanly near target enemy jamming harmonic.', {
    problemId: 'wf-three-sum-closest', xpReward: 150, estimatedDifficulty: 'Medium', recommendedTags: ['Two Pointers', 'Sorting'],
  }),
  m('N04', 5, 'BOSS', 'CH04-BOSS // FLOODED TRENCHES', 'Bunker Rain Basin Containment', 'Deploy converging perimeter height bounds to calculate total rain volume trapped inside trench battlements.', {
    problemId: 'prob-6', isBossHidden: true, xpReward: 380, estimatedDifficulty: 'Hard', recommendedTags: ['Two Pointers'],
  }),

  // ==================== N05: TRACKER SLIDING WINDOW (CH 05) ====================
  m('N05', 1, 'MAIN', 'CH05-OP01 // CLEAN STREAM APERTURE', 'Longest Unique Cipher Burst', 'Expand and contract an active frequency aperture over nonstop cipher broadcasts.', {
    problemId: 'prob-3', xpReward: 125, estimatedDifficulty: 'Medium', recommendedTags: ['Sliding Window'],
  }),
  m('N05', 2, 'MAIN', 'CH05-OP02 // SIGNAL OVERRIDE', 'Budgeted Carrier Override Window', 'Sustain maximal homogeneous carrier length using at most K frequency overrides.', {
    problemId: 'wf-char-replacement', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Sliding Window'],
  }),
  m('N05', 3, 'GATED', 'CH05-JOINT // MONOTONIC APERTURE', 'Sliding Window Telemetry Peak', 'Joint Op with Sentinel (N06): combine rolling window tracking with a decreasing deque for O(n) max readings.', {
    problemId: 'wf-sliding-window-max', requiredSectors: ['N06'], xpReward: 255, estimatedDifficulty: 'Hard', recommendedTags: ['Sliding Window', 'Monotonic Deque'],
  }),
  m('N05', 4, 'BOSS', 'CH05-BOSS // TIGHTEST INTERCEPT', 'Minimum Coverage Intercept Window', 'Locate the shortest packet burst containing every required command authentication token.', {
    problemId: 'wf-min-window-sub', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Hard', recommendedTags: ['Sliding Window', 'Hash Map'],
  }),

  // ==================== N06: SENTINEL STACKS & MONOTONIC (CH 06) ====================
  m('N06', 1, 'MAIN', 'CH06-OP01 // AIRLOCK BRACKETS', 'Blast-Door Nested Validation', 'Guarantee strictly matched LIFO airlock seal sequences before opening bunker chambers.', {
    problemId: 'prob-2', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Stack'],
  }),
  m('N06', 2, 'MAIN', 'CH06-OP02 // POSTFIX ARTILLERY', 'Reverse Polish Strike Calculator', 'Decode incoming postfix ballistic equations cleanly on an execution stack.', {
    problemId: 'wf-eval-rpn', xpReward: 125, estimatedDifficulty: 'Medium', recommendedTags: ['Stack'],
  }),
  m('N06', 3, 'MAIN', 'CH06-OP03 // THERMAL HORIZON', 'Days Until Thermal Spike', 'Maintain a decreasing monotonic index stack to predict nearest warmer reactor surges.', {
    problemId: 'wf-daily-temps', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Monotonic Stack'],
  }),
  m('N06', 4, 'SIDE', 'CH06-RECON A // ORBITAL DEBRIS', 'Asteroid Intercept Collision', 'Resolve opposing projectile impacts along orbital trajectories cleanly via signed LIFO stacks.', {
    problemId: 'wf-asteroid-collision', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Stack'],
  }),
  m('N06', 5, 'BOSS', 'CH06-BOSS // SKYLINE BARRAGE', 'Citadel Shield Barrier Histogram', 'Sweep monotonic boundary bars in single O(n) pass to shatter the Citadel shield monolith.', {
    problemId: 'wf-largest-histogram', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Hard', recommendedTags: ['Monotonic Stack'],
  }),

  // ==================== N07: COURIER LINKED LISTS (CH 07) ====================
  m('N07', 1, 'MAIN', 'CH07-OP01 // RELAY REVERSAL', 'Invert Optical Relay Chain', 'Reverse fragile single-hop courier pointers cleanly in O(1) space without dropping links.', {
    problemId: 'prob-7', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Linked List'],
  }),
  m('N07', 2, 'MAIN', 'CH07-OP02 // CONVOY SPLICE', 'Merge Dual Ordered Chains', 'Splice two sorted dispatch chains behind a dummy head without memory churn.', {
    problemId: 'wf-merge-two-lists', xpReward: 115, estimatedDifficulty: 'Easy', recommendedTags: ['Linked List'],
  }),
  m('N07', 3, 'MAIN', 'CH07-OP03 // EXCISE TRAILING HOP', 'Excise Trailing Courier Relay', 'Advance lead and trail cursors N hops apart behind a dummy head to drop tail nodes safely.', {
    problemId: 'wf-remove-nth-end', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Linked List', 'Two Pointers'],
  }),
  m('N07', 4, 'GATED', 'CH07-JOINT // K-WAY COURIER MERGE', 'Merge K Sorted Relay Streams', 'Joint Op with Gunner Heaps (N17): fuse K concurrent courier chains in O(N log k) via Min-Heap.', {
    problemId: 'wf-merge-k-lists', requiredSectors: ['N17'], xpReward: 265, estimatedDifficulty: 'Hard', recommendedTags: ['Linked List', 'Heap'],
  }),
  m('N07', 5, 'BOSS', 'CH07-BOSS // K-SQUAD FLIP', 'Atomic K-Squad Relay Inversion', 'Rewire sub-chains of size K atomically while preserving intact trailing courier links.', {
    problemId: 'wf-reverse-k-group', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Hard', recommendedTags: ['Linked List'],
  }),

  // ==================== N08: MARSHAL SORTING & INTERVALS (CH 08) ====================
  m('N08', 1, 'MAIN', 'CH08-OP01 // CORRIDOR MERGE', 'Airspace Corridor Consolidation', 'Sort fragmented reconnaissance flight windows and collapse every overlapping corridor cleanly.', {
    problemId: 'wf-merge-intervals', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Sorting', 'Intervals'],
  }),
  m('N08', 2, 'MAIN', 'CH08-OP02 // SORTIE INSERTION', 'Priority Sortie Corridor Insertion', 'Splice emergency VIP sortie schedules cleanly into ordered non-overlapping intervals.', {
    problemId: 'wf-insert-interval', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Sorting', 'Intervals'],
  }),
  m('N08', 3, 'GATED', 'CH08-JOINT // ORDER STATISTIC TRIAGE', 'Kth Largest Threat Extraction', 'Joint Op with Gunner Heaps (N17): isolate the Kth strongest incoming missile threat without a full O(n log n) sort.', {
    problemId: 'wf-kth-largest', requiredSectors: ['N17'], xpReward: 230, estimatedDifficulty: 'Medium', recommendedTags: ['Heap', 'Order Stats'],
  }),
  m('N08', 4, 'BOSS', 'CH08-BOSS // NON-OVERLAP PRUNE', 'Minimum Cancelled Airspace Windows', 'Select the greedy end-time schedule requiring minimal mission cancellations.', {
    problemId: 'wf-non-overlap-intervals', isBossHidden: true, xpReward: 340, estimatedDifficulty: 'Medium', recommendedTags: ['Intervals', 'Greedy'],
  }),

  // ==================== N09: TACTICIAN RECURSION & D&C (CH 09) ====================
  m('N09', 1, 'MAIN', 'CH09-OP01 // RECURRENCE PULSE', 'Relay Cascade Sequence', 'Establish recursive and iterative rolling cadence transitions cleanly before tackling deep D&C splits.', {
    problemId: 'wf-fibonacci', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Recursion'],
  }),
  m('N09', 2, 'MAIN', 'CH09-OP02 // BINARY EXPONENT', 'Sub-Millisecond Power Scaling', 'Halve massive positive or negative exponents cleanly via binary squaring in O(log n).', {
    problemId: 'wf-pow-xn', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Divide & Conquer', 'Math'],
  }),
  m('N09', 3, 'MAIN', 'CH09-OP03 // CRYPTO MOD POW', 'Modular Signal Amplification', 'Keep astronomical power amplifications safely bounded modulo enemy relay constants.', {
    problemId: 'wf-modular-power', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Exponentiation'],
  }),
  m('N09', 4, 'BOSS', 'CH09-BOSS // INVERSION AUDIT', 'Cross-Line Jamming Inversion Audit', 'Bridge Act I into Act II by splitting noisy radar arrays during Merge Sort to count scrambled pairs.', {
    problemId: 'wf-count-inversions', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Hard', recommendedTags: ['Divide & Conquer'],
  }),

  // ==================== N10: SNIPER BINARY SEARCH I (CH 10) ====================
  m('N10', 1, 'MAIN', 'CH10-OP01 // HALVING LOCK', 'Sorted Array Target Lock-On', 'Act II IronCore — Narrow sorted targeting vectors from O(n) down to crisp O(log n) probes.', {
    problemId: 'camp-bs-1', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Binary Search'],
  }),
  m('N10', 2, 'MAIN', 'CH10-OP02 // BOUNDARY SPAN', 'Dual-Bound Beacon Lock Range', 'Execute twin lower/upper-bound binary shots to bracket duplicate target entries.', {
    problemId: 'wf-search-range', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Search'],
  }),
  m('N10', 3, 'MAIN', 'CH10-OP03 // ROTATED PIVOT LOCK', 'Rotated Ring Target Lock', 'Identify which half of a cyclically shifted missile ring stays ordered around mid.', {
    problemId: 'wf-rotated-bs', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Search'],
  }),
  m('N10', 4, 'BOSS', 'CH10-BOSS // ELEVATION PEAK', 'Ridge Elevation Peak Sniper', 'Probe local mountain slopes logarithmically without scanning linear ridges.', {
    problemId: 'wf-find-peak-elem', isBossHidden: true, xpReward: 320, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Search'],
  }),

  // ==================== N11: BALLISTIC BINARY SEARCH II (CH 11) ====================
  m('N11', 1, 'MAIN', 'CH11-OP01 // RATE THROTTLE', 'Battery Discharge Pace Calibration', 'Binary search minimum sustained rate guaranteeing full grid recharge inside H hours.', {
    problemId: 'wf-koko-bananas', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Search on Answer'],
  }),
  m('N11', 2, 'MAIN', 'CH11-OP02 // CONVOY HULL', 'Armored Convoy Cargo Capacity', 'Determine smallest daily hull weight clearing every sequential payload within D days.', {
    problemId: 'wf-ship-capacity', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Search on Answer'],
  }),
  m('N11', 3, 'SIDE', 'CH11-RECON A // IMPLICIT GRID', 'Kth Smallest Coordinate Grid', 'Search answer ranges over m * n multiplication grids via monotonic row counting in O(m log(m*n)).', {
    problemId: 'wf-kth-mult-table', xpReward: 175, estimatedDifficulty: 'Hard', recommendedTags: ['Parametric Search'],
  }),
  m('N11', 4, 'BOSS', 'CH11-BOSS // MINIMAX SPLIT', 'Minimize Peak Brigade Artillery Load', 'Binary search the tightest ceiling capacity over K contiguous brigade assignments.', {
    problemId: 'wf-split-array-largest', isBossHidden: true, xpReward: 400, estimatedDifficulty: 'Hard', recommendedTags: ['Parametric Search'],
  }),

  // ==================== N12: CIPHER BITWISE OPS I (CH 12) ====================
  m('N12', 1, 'MAIN', 'CH12-OP01 // ACTIVE BITS', 'Active Silicon Bit Tally', 'Deploy Kernighan bit-clearing loops to tally active silicon flags in O(set_bits).', {
    problemId: 'wf-hamming-weight', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Bit Manipulation'],
  }),
  m('N12', 2, 'MAIN', 'CH12-OP02 // XOR CANCELLATION', 'Isolated Rogue Transponder', 'Cancel all paired friendly transponders instantaneously via commutative bitwise XOR.', {
    problemId: 'wf-single-number', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Bit Manipulation'],
  }),
  m('N12', 3, 'SIDE', 'CH12-RECON A // POPCOUNT DP', 'Register Popcount Prefix Table', 'Reuse `dp[i >> 1] + (i & 1)` registers to fill bit counts for 0..n linearly.', {
    problemId: 'wf-counting-bits', xpReward: 125, estimatedDifficulty: 'Easy', recommendedTags: ['Bit Manipulation', 'DP'],
  }),
  m('N12', 4, 'BOSS', 'CH12-BOSS // TRIPLET INTRUDER', 'Triplet Shield Lone Intruder', 'Track mod-3 active bits cleanly in O(1) space to smoke out lone enemy relays.', {
    problemId: 'wf-single-number-two', isBossHidden: true, xpReward: 340, estimatedDifficulty: 'Medium', recommendedTags: ['Bit Manipulation'],
  }),

  // ==================== N13: ENIGMA BITMASKS & RANGES II (CH 13) ====================
  m('N13', 1, 'MAIN', 'CH13-OP01 // COMMON PREFIX', 'Bitwise AND Range Collapse', 'Collapse 2-billion-wide contiguous intervals to their shared binary prefix in <= 32 shifts.', {
    problemId: 'wf-range-bit-and', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Bitmasks', 'Prefix Bits'],
  }),
  m('N13', 2, 'MAIN', 'CH13-OP02 // ELIMINATION RING', 'Binary Survivor Protocol', 'Track cyclic group elimination indexes in O(n) / O(log n) using modular rotation symmetry.', {
    problemId: 'wf-josephus-ring', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Bitmasks', 'Recurrence'],
  }),
  m('N13', 3, 'BOSS', 'CH13-BOSS // DUAL ROGUE BEACONS', 'Twin Rogue Transponders (Lowbit Split)', 'Separate two distinct unpaired beacons in O(1) space using lowest-set-bit `x & -x` partitioning.', {
    problemId: 'wf-single-number-three', isBossHidden: true, xpReward: 360, estimatedDifficulty: 'Medium', recommendedTags: ['Bitmasks', 'XOR'],
  }),

  // ==================== N14: RAIDER BACKTRACKING (CH 14) ====================
  m('N14', 1, 'MAIN', 'CH14-OP01 // DECISION TREE', 'Strike Subset Calibration Count', 'Count valid ordnance subsets via clean choose-explore-unchoose recursion.', {
    problemId: 'wf-count-subsets-target', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Backtracking'],
  }),
  m('N14', 2, 'MAIN', 'CH14-OP02 // COMBINATION YIELD', 'Unlimited Munitions Combination Count', 'Explore reusable supply yields while strictly pruning branches above target budget.', {
    problemId: 'wf-combination-sum-ways', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Backtracking'],
  }),
  m('N14', 3, 'SIDE', 'CH14-RECON A // GRID INFILTRATION', 'Cipher Matrix Path Infiltration', 'Trace adjacent bunker tiles while restoring cell states cleanly on unwind.', {
    problemId: 'wf-word-search-grid', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Backtracking', 'Grid DFS'],
  }),
  m('N14', 4, 'BOSS', 'CH14-BOSS // N-TURRET MATRIX', 'Fortress N-Turret Non-Intersecting Placement', 'Place N defense turrets across an N x N fortress deck with diagonal conflict pruning.', {
    problemId: 'wf-n-queens-count', isBossHidden: true, xpReward: 410, estimatedDifficulty: 'Hard', recommendedTags: ['Backtracking', 'Pruning'],
  }),

  // ==================== N15: RECON BINARY TREES (CH 15) ====================
  m('N15', 1, 'MAIN', 'CH15-OP01 // ORDERED TREE SWEEP', 'Command Tree Inorder Sweep', 'Sweep left-root-right command links across Obsidian relay nodes.', {
    problemId: 'prob-8', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Binary Tree', 'DFS'],
  }),
  m('N15', 2, 'MAIN', 'CH15-OP02 // VERTICAL DEPTH', 'Command Tower Max Depth', 'Measure deepest active relay branch using clean bottom-up postorder heights.', {
    problemId: 'wf-max-depth-tree', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Binary Tree', 'DFS'],
  }),
  m('N15', 3, 'MAIN', 'CH15-OP03 // HORIZON DIAMETER', 'Command Relay Longest Span Diameter', 'Compute longest edge span between any two bunker relays in single bottom-up pass.', {
    problemId: 'wf-tree-diameter', xpReward: 125, estimatedDifficulty: 'Easy', recommendedTags: ['Binary Tree'],
  }),
  m('N15', 4, 'BOSS', 'CH15-BOSS // MAXIMUM POWER PATH', 'Citadel Tree Maximum Power Path', 'Isolate max non-empty cross-subtree power surge without double-branch upward leaks.', {
    problemId: 'wf-tree-max-path-sum', isBossHidden: true, xpReward: 410, estimatedDifficulty: 'Hard', recommendedTags: ['Binary Tree', 'DFS'],
  }),

  // ==================== N16: ARBITER SEARCH TREES (CH 16) ====================
  m('N16', 1, 'MAIN', 'CH16-OP01 // BOUND ENFORCER', 'Verify Strict Ordered Vault BST', 'Enforce strict ancestor `(min, max)` recursive bounds down every ordered vault branch.', {
    problemId: 'wf-validate-bst', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['BST'],
  }),
  m('N16', 2, 'MAIN', 'CH16-OP02 // ORDERED EXTRACTION', 'Ordered Vault Kth Clearance Key', 'Walk inorder links cleanly to extract the exact Kth smallest key in the ordered vault.', {
    problemId: 'wf-kth-smallest-bst', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['BST', 'Inorder'],
  }),
  m('N16', 3, 'BOSS', 'CH16-BOSS // VAULT ANCESTOR LOCK', 'Ordered BST Command Ancestor Lock', 'Halve search paths in O(h) to identify the Lowest Common Ancestor of two vault keys.', {
    problemId: 'wf-bst-lca', isBossHidden: true, xpReward: 340, estimatedDifficulty: 'Medium', recommendedTags: ['BST', 'LCA'],
  }),

  // ==================== N17: GUNNER HEAPS & TOP-K (CH 17) ====================
  m('N17', 1, 'MAIN', 'CH17-OP01 // WARHEAD DUEL', 'Priority Warhead Neutralization Duel', 'Deploy Max-Heap pops to pit top two warhead payloads cleanly until <= 1 survives.', {
    problemId: 'wf-last-stone-weight', xpReward: 115, estimatedDifficulty: 'Easy', recommendedTags: ['Heap'],
  }),
  m('N17', 2, 'MAIN', 'CH17-OP02 // FREQUENCY TRIAGE', 'Top-K Dominant Threat Signatures', 'Maintain bounded priority queues isolating the K deadliest telemetry threat signatures.', {
    problemId: 'wf-top-k-frequent', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Heap', 'Top-K'],
  }),
  m('N17', 3, 'SIDE', 'CH17-RECON A // CLOSEST RADIUS', 'Kth Closest Radar Threat Radius', 'Bound a size-K Max-Heap to extract exact squared radius of the Kth nearest threat.', {
    problemId: 'wf-k-closest-dist', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Heap'],
  }),
  m('N17', 4, 'BOSS', 'CH17-BOSS // TASK COOLER DISPATCH', 'Cool-Down Artillery Battery Scheduler', 'Coordinate priority frequency pops alongside cooldown queues to finish sorties minimally.', {
    problemId: 'wf-task-scheduler', isBossHidden: true, xpReward: 360, estimatedDifficulty: 'Medium', recommendedTags: ['Heap', 'Greedy'],
  }),

  // ==================== N18: QUARTERMASTER GREEDY (CH 18) ====================
  m('N18', 1, 'MAIN', 'CH18-OP01 // BRIDGE REACH', 'Damaged Bridge Jump Reachability', 'Track furthest reachable terrain horizon across ruined crossings in single-pass O(n).', {
    problemId: 'wf-jump-game', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Greedy'],
  }),
  m('N18', 2, 'MAIN', 'CH18-OP02 // CIRCULAR CONVOY', 'Circular Fuel Depot Circuit', 'Pick the sole viable fuel starting point around a ring blockade using net balance resets.', {
    problemId: 'wf-gas-station', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Greedy'],
  }),
  m('N18', 3, 'SIDE', 'CH18-RECON A // RATION PRIORITY', 'Two-Pass Platoon Ration Allocation', 'Satisfy bidirectional slope constraints when issuing scarce rations across adjacent platoons.', {
    problemId: 'wf-candy-rations', xpReward: 165, estimatedDifficulty: 'Hard', recommendedTags: ['Greedy'],
  }),
  m('N18', 4, 'BOSS', 'CH18-BOSS // REFUELING STOPS', 'Deep Desert Refuel Depot Stops', 'Combine Quartermaster reach with Gunner Max-Heap regret selection to survive desert runs.', {
    problemId: 'wf-min-refuel-stops', isBossHidden: true, xpReward: 410, estimatedDifficulty: 'Hard', recommendedTags: ['Greedy', 'Heap'],
  }),

  // ==================== N19: CARTOGRAPHER GRAPHS I (CH 19) ====================
  m('N19', 1, 'MAIN', 'CH19-OP01 // BUNKER CLUSTERS', 'Subterranean Bastion Island Clusters', 'Flood-fill subterranean terrain matrices to tally isolated enemy defensive pockets.', {
    problemId: 'wf-num-islands', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Graphs', 'DFS/BFS'],
  }),
  m('N19', 2, 'MAIN', 'CH19-OP02 // SPORE PROPAGATION', 'Multi-Source Signal Contamination Wave', 'Launch simultaneous BFS frontiers tracking exact minutes until relays fall.', {
    problemId: 'wf-rotting-oranges', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Multi-Source BFS'],
  }),
  m('N19', 3, 'SIDE', 'CH19-RECON A // DUAL FACTION CHECK', 'Dual Faction Bipartite Signal Check', 'Prove opposing radar cells divide cleanly without same-faction conflicts via BFS 2-coloring.', {
    problemId: 'wf-is-bipartite', xpReward: 150, estimatedDifficulty: 'Medium', recommendedTags: ['Graphs', 'Bipartite'],
  }),
  m('N19', 4, 'BOSS', 'CH19-BOSS // 8-WAY BREACH', 'Clear-Corridor 8-Way Breach Path', 'Advance an 8-directional BFS wavefront across minefields to chart the shortest extraction path.', {
    problemId: 'wf-shortest-binary-matrix', isBossHidden: true, xpReward: 360, estimatedDifficulty: 'Medium', recommendedTags: ['BFS', 'Matrix'],
  }),

  // ==================== N20: PATHFINDER GRAPHS II (CH 20) ====================
  m('N20', 1, 'MAIN', 'CH20-OP01 // BUILD TOPOLOGY', 'Ordnance Assembly DAG Deadlock Check', 'Resolve directed dependency DAGs and detect deadlock cycles via Kahn in-degree queues.', {
    problemId: 'wf-course-schedule', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Topological Sort'],
  }),
  m('N20', 2, 'MAIN', 'CH20-OP02 // SHORTEST RELAY', 'Weighted Relay Dijkstra Delay Time', 'Relax non-negative weighted edges via Min-Heap Dijkstra until every outpost receives pings.', {
    problemId: 'wf-network-delay', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Dijkstra'],
  }),
  m('N20', 3, 'GATED', 'CH20-JOINT // MIN EFFORT RIDGE', 'Mountain Ridge Minimum Elevation Effort', 'Joint Op with Ballistic (N11): cross mountain grids minimizing peak height step via Dijkstra or Parametric BFS.', {
    problemId: 'wf-min-effort-path', requiredSectors: ['N11'], xpReward: 250, estimatedDifficulty: 'Medium', recommendedTags: ['Dijkstra', 'Parametric Search'],
  }),
  m('N20', 4, 'BOSS', 'CH20-BOSS // SMUGGLER K-STOPS', 'K-Stop Smuggler Air Route Cost', 'Enforce hop-bounded Bellman-Ford layered relaxation across treacherous blockade routes.', {
    problemId: 'wf-cheapest-k-stops', isBossHidden: true, xpReward: 380, estimatedDifficulty: 'Medium', recommendedTags: ['Shortest Paths'],
  }),

  // ==================== N21: STRATEGIST 1D DP & LIS (CH 21) ====================
  m('N21', 1, 'MAIN', 'CH21-OP01 // LINEAR ASCENT', 'Watchtower Linear Ascent Combinations', 'Launch pure 1D state compression along linear rungs before multi-branch recurrences.', {
    problemId: 'wf-climb-stairs', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['1D DP'],
  }),
  m('N21', 2, 'MAIN', 'CH21-OP02 // RIDGE OUTPOSTS', 'Silent Outpost Raiding (Non-Adjacent DP)', 'Maximize extracted Obsidian cores along connected depots without triggering adjacent alarm links.', {
    problemId: 'wf-house-robber', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['1D DP'],
  }),
  m('N21', 3, 'GATED', 'CH21-JOINT // MONOTONIC ASCENT', 'Longest Increasing Signal Ascent (LIS)', 'Joint Op with Ballistic (N11): upgrade quadratic LIS DP to O(n log n) tail binary search.', {
    problemId: 'wf-lis-length', requiredSectors: ['N11'], xpReward: 250, estimatedDifficulty: 'Medium', recommendedTags: ['DP', 'Binary Search'],
  }),
  m('N21', 4, 'BOSS', 'CH21-BOSS // DECODED TRANSCRIPTS', 'Intercepted Cipher Digit Decoding Ways', 'Count valid single/double digit splits cleanly across corrupted leading-zero traps.', {
    problemId: 'wf-decode-ways', isBossHidden: true, xpReward: 360, estimatedDifficulty: 'Medium', recommendedTags: ['1D DP'],
  }),

  // ==================== N22: LOGISTICIAN KNAPSACK DP II (CH 22) ====================
  m('N22', 1, 'MAIN', 'CH22-OP01 // EXACT MUNITIONS', 'Minimum Tactical Payload Coins', 'Assemble exact detonation payloads using minimal ordnance charges via unbounded knapsack DP.', {
    problemId: 'wf-coin-change', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Knapsack DP'],
  }),
  m('N22', 2, 'MAIN', 'CH22-OP02 // ORDER-FREE PAYLOADS', 'Order-Free Ordnance Combination Tally', 'Count unique weapon-loadout combinations cleanly without double-counting permutations.', {
    problemId: 'wf-coin-change-ways', xpReward: 150, estimatedDifficulty: 'Medium', recommendedTags: ['Unbounded Knapsack'],
  }),
  m('N22', 3, 'BOSS', 'CH22-BOSS // POLARITY PARTITION', 'Signed Polarity Payload Balance (0/1 DP)', 'Reduce signed `+/-` target assignments cleanly to backward-loop 0/1 subset sum DP.', {
    problemId: 'wf-target-sum-ways', isBossHidden: true, xpReward: 370, estimatedDifficulty: 'Medium', recommendedTags: ['0/1 Knapsack'],
  }),

  // ==================== N23: SIEGE 2D GRID & STRING DP (CH 23) ====================
  m('N23', 1, 'MAIN', 'CH23-OP01 // CRATER GRID', 'Unique Citadel Approach Paths', 'Act III Endgame — Count unobstructed drone trajectories across an m x n fortress sector.', {
    problemId: 'wf-unique-paths', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['2D Grid DP'],
  }),
  m('N23', 2, 'MAIN', 'CH23-OP02 // RADIATION COST', 'Minimum Damage Crater Trajectory', 'Chart the minimum-radiation down/right grid crossing using row-compressed 2D transitions.', {
    problemId: 'wf-min-path-sum', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['2D Grid DP'],
  }),
  m('N23', 3, 'SIDE', 'CH23-RECON A // DUAL TRANSCRIPT', 'Dual Cipher Subsequence Alignment (LCS)', 'Align two partially jammed enemy transcripts using classic 2D prefix transitions.', {
    problemId: 'wf-lcs-length', xpReward: 150, estimatedDifficulty: 'Medium', recommendedTags: ['2D String DP'],
  }),
  m('N23', 4, 'BOSS', 'CH23-BOSS // FIRMWARE EDIT PATCH', 'Cipher Firmware Patch Distance', 'Convert corrupted firmware keys via minimum Insert/Delete/Replace matrix edits.', {
    problemId: 'wf-edit-distance', isBossHidden: true, xpReward: 410, estimatedDifficulty: 'Hard', recommendedTags: ['Edit Distance'],
  }),

  // ==================== N24: OVERLORD TREE & MASK DP (CH 24) ====================
  m('N24', 1, 'MAIN', 'CH24-OP01 // INTERVAL SHATTER', 'Naval Mine Chain Interval Detonation', 'Optimize subarray demolition order by tracking the LAST remaining node in Interval DP.', {
    problemId: 'wf-burst-balloons', xpReward: 185, estimatedDifficulty: 'Hard', recommendedTags: ['Interval DP'],
  }),
  m('N24', 2, 'GATED', 'CH24-JOINT // SUBTREE INFILTRATION', 'Command Relay Subtree Infiltration (Tree DP)', 'Joint Op with Recon Trees (N15): bubble [take, skip] state pairs bottom-up through binary relays.', {
    problemId: 'wf-house-robber-tree', requiredSectors: ['N15'], xpReward: 260, estimatedDifficulty: 'Medium', recommendedTags: ['Tree DP'],
  }),
  m('N24', 3, 'BOSS', 'CH24-BOSS // SQUADRON MASK TOUR', 'Squadron Bitmask Full-Relay Cover Tour', 'Synthesize bitmask DP & BFS to visit every Citadel server minimally.', {
    problemId: 'wf-shortest-visit-all', isBossHidden: true, xpReward: 440, estimatedDifficulty: 'Hard', recommendedTags: ['Bitmask DP', 'BFS'],
  }),

  // ==================== N25: ARCHITECT CACHE & DESIGN (CH 25) ====================
  m('N25', 1, 'MAIN', 'CH25-OP01 // MIN STACK CORE', 'Constant-Time Minimum Telemetry Stack', 'Track monotonic running extremes alongside constant-time pushes and pops.', {
    problemId: 'wf-min-stack-sim', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['System Design', 'Stack'],
  }),
  m('N25', 2, 'MAIN', 'CH25-OP02 // BUNKER LRU CORE', 'O(1) Citadel LRU Cache Telemetry Engine', 'Combine Hash Maps and Doubly Linked sentinels for deterministic O(1) eviction under fire.', {
    problemId: 'wf-lru-cache-sim', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['System Design', 'Hash+DLL'],
  }),
  m('N25', 3, 'BOSS', 'CH25-BOSS // LFU FREQUENCY VAULT', 'O(1) Frequency-Ranked LFU Core Vault', 'Upgrade eviction discipline to track dual frequency buckets + recency ordering strictly in O(1).', {
    problemId: 'wf-lfu-cache-sim', isBossHidden: true, xpReward: 420, estimatedDifficulty: 'Hard', recommendedTags: ['System Design'],
  }),

  // ==================== N26: CRYPTOGRAPHER TRIES (CH 26) ====================
  m('N26', 1, 'MAIN', 'CH26-OP01 // CALLSIGN PREFIX', 'Stealth Callsign Prefix Trie Engine', 'Build fast character-tree dictionaries supporting exact word insertion and shared-prefix queries.', {
    problemId: 'wf-trie-prefix-sim', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Trie'],
  }),
  m('N26', 2, 'GATED', 'CH26-JOINT // BITWISE XOR PAIR', 'Bitwise Trie Max-XOR Frequency Pair', 'Joint Op with Enigma Bits (N13): walk a 31-bit MSB Trie greedily preferring opposite bits.', {
    problemId: 'wf-max-xor-pair', requiredSectors: ['N13'], xpReward: 270, estimatedDifficulty: 'Medium', recommendedTags: ['Bitwise Trie'],
  }),
  m('N26', 3, 'BOSS', 'CH26-BOSS // CHAIN WORD VAULT', 'Chain-Validated Dictionary Word', 'Walk terminal prefix paths cleanly inside your Trie breaking length ties lexicographically.', {
    problemId: 'wf-longest-word-trie', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Medium', recommendedTags: ['Trie', 'DFS'],
  }),

  // ==================== N27: WARDEN UNION-FIND & MST (CH 27) ====================
  m('N27', 1, 'MAIN', 'CH27-OP01 // ALLIANCE CENSUS', 'Relay Alliance Component Census (DSU)', 'Merge adjacent relay matrices via Path Compression & Rank to tally isolated fortress groups.', {
    problemId: 'wf-num-provinces', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Union-Find'],
  }),
  m('N27', 2, 'MAIN', 'CH27-OP02 // REDUNDANT LINK', 'Sever Cyclic Sabotage Corridor', 'Detect the exact sabotaged corridor closing an undirected loop via Union-Find.', {
    problemId: 'wf-redundant-connection', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Union-Find'],
  }),
  m('N27', 3, 'BOSS', 'CH27-BOSS // CITADEL FIBER MST', 'Citadel Fiber Minimum Spanning Grid (MST)', 'Sort Manhattan edge distances and fuse disconnected towers cleanly via Kruskal MST.', {
    problemId: 'wf-min-cost-connect', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Medium', recommendedTags: ['MST', 'Union-Find'],
  }),

  // ==================== N28: INTERCEPTOR STRING MATCH (CH 28) ====================
  m('N28', 1, 'MAIN', 'CH28-OP01 // KMP LOCATOR', 'Linear KMP Signature Locator', 'Construct KMP LPS tables to locate signatures linearly without backtracking.', {
    problemId: 'wf-kmp-first-match', xpReward: 125, estimatedDifficulty: 'Easy', recommendedTags: ['KMP', 'Strings'],
  }),
  m('N28', 2, 'MAIN', 'CH28-OP02 // KMP HEADER LPS', 'Longest Border Prefix Match (LPS)', 'Extract the longest non-empty strict border matching prefix and suffix cleanly.', {
    problemId: 'wf-longest-happy-prefix', xpReward: 165, estimatedDifficulty: 'Hard', recommendedTags: ['KMP', 'Rolling Hash'],
  }),
  m('N28', 3, 'BOSS', 'CH28-BOSS // PALINDROME PREFIX', 'Mirrored Header Repair (KMP Automaton)', 'Compute KMP prefix borders on `s + "#" + reverse(s)` to repair fractured frames linearly.', {
    problemId: 'wf-shortest-palindrome', isBossHidden: true, xpReward: 420, estimatedDifficulty: 'Hard', recommendedTags: ['KMP'],
  }),

  // ==================== N29: RADAR SWEEP & SPEC OPS (CH 29 FINALE) ====================
  m('N29', 1, 'MAIN', 'CH29-OP01 // SORTIE SWEEP LINE', 'Peak Concurrent Sortie Channels (Sweep Line)', 'Track simultaneous +1/-1 flight events to size command radar coverage exactly.', {
    problemId: 'wf-meeting-rooms-min', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Sweep Line', 'Heap'],
  }),
  m('N29', 2, 'MAIN', 'CH29-OP02 // HALF-SPLIT SUM', 'Meet-in-the-Middle Target Balance', 'Split N=40 cargo weights into twin 2^20 halves and reconcile closest sums via binary search.', {
    problemId: 'wf-closest-subseq-sum', xpReward: 195, estimatedDifficulty: 'Hard', recommendedTags: ['Meet in the Middle'],
  }),
  m('N29', 3, 'BOSS', 'CH29-FINALE // IRONHORIZON CORE', 'Operation IronHorizon: Citadel Core Shutdown', 'Command Finale — Synthesize Sweep Line deadlines and Min-Heaps to shut down Obsidian Eclipse permanently.', {
    problemId: 'wf-max-events-attend', isBossHidden: true, xpReward: 500, estimatedDifficulty: 'Hard', recommendedTags: ['Sweep Line', 'Heap', 'Greedy'],
  }),

  // ==================== V01 - V04: OPTIONAL BLACK-VAULT ARCHIVE ====================
  m('V01', 1, 'MAIN', 'VAULT-01A // PRIME SIEVE SWEEP', 'Sieve of Eratosthenes Grid Counter', 'Optional Black-Vault — Mark composite multiples from i*i upward to count every prime < n fast.', {
    problemId: 'wf-count-primes', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Sieve', 'Number Theory'],
  }),
  m('V01', 2, 'BOSS', 'VAULT-01B // MATRIX EXPONENTIATION', 'Black-Vault Matrix Recurrence Beacon', 'Optional Black-Vault — Raise 2x2 transition matrices to the Nth power modulo 10^9+7.', {
    problemId: 'wf-matrix-fib-mod', isBossHidden: true, xpReward: 380, estimatedDifficulty: 'Hard', recommendedTags: ['Matrix Exp'],
  }),
  m('V02', 1, 'MAIN', 'VAULT-02A // FENWICK BIT TREE', 'Fenwick Dynamic Telemetry Range Queries', 'Optional Black-Vault — Support O(log n) point updates and inclusive prefix sums via `i & -i`.', {
    problemId: 'wf-fenwick-range-sum', xpReward: 175, estimatedDifficulty: 'Hard', recommendedTags: ['Fenwick BIT'],
  }),
  m('V02', 2, 'BOSS', 'VAULT-02B // BIT ORDER STATS', 'Order-Statistic BIT Trailing Inversion Count', 'Optional Black-Vault — Sweep right-to-left over coordinate-compressed Fenwick counts.', {
    problemId: 'wf-count-smaller-after', isBossHidden: true, xpReward: 420, estimatedDifficulty: 'Hard', recommendedTags: ['Fenwick BIT', 'Divide & Conquer'],
  }),
  m('V03', 1, 'MAIN', 'VAULT-03A // TARJAN CONDENSATION', 'Tarjan Directed Kingdom Condensation (SCC)', 'Optional Black-Vault — Collapse mutual cyclic strong components into topologically sorted super-nodes.', {
    problemId: 'wf-tarjan-scc-count', xpReward: 175, estimatedDifficulty: 'Hard', recommendedTags: ['Tarjan SCC'],
  }),
  m('V03', 2, 'BOSS', 'VAULT-03B // BIPARTITE MAX-FLOW', 'Conduit Bipartite Strike Pairing (Max-Flow)', 'Optional Black-Vault — Saturate augmenting-path or level-graph matchings between fleets.', {
    problemId: 'wf-max-bipartite-match', isBossHidden: true, xpReward: 440, estimatedDifficulty: 'Hard', recommendedTags: ['Max-Flow', 'Bipartite Matching'],
  }),
  m('V04', 1, 'MAIN', 'VAULT-04A // SUFFIX AUTOMATON', 'Oracle Suffix Automaton Unique Substrings', 'Optional Black-Vault Apex — Tally `len[st] - len[link[st]]` across linear Suffix Automaton states.', {
    problemId: 'wf-distinct-substrings', xpReward: 210, estimatedDifficulty: 'Hard', recommendedTags: ['Suffix Automaton'],
  }),
  m('V04', 2, 'BOSS', 'VAULT-04B // CONVEX DP OPT', 'Convex Partition Square-Cost Telemetry', 'Optional Black-Vault Apex — Optimize K-segment squared partitioning via D&C DP or CHT.', {
    problemId: 'wf-min-subarray-partition-cost', isBossHidden: true, xpReward: 500, estimatedDifficulty: 'Hard', recommendedTags: ['Divide & Conquer DP', 'CHT'],
  }),
];
