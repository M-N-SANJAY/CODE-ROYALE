export interface WarfareMissionDef {
  id: string;
  sectorId: string;
  problemId: string | null;
  orderIndex: number;
  missionType: 'main' | 'side_quest' | 'boss';
  codename: string;
  storyHook: string;
  xpReward: number;
  requiredSectors: string[];
  isBossHidden: boolean;
  plannedTitle: string;
  plannedTags: string[];
  plannedRating: number;
}

function m(
  sectorId: string,
  idx: number,
  missionType: 'main' | 'side_quest' | 'boss',
  codename: string,
  plannedTitle: string,
  storyHook: string,
  opts: {
    problemId?: string | null;
    xpReward?: number;
    requiredSectors?: string[];
    isBossHidden?: boolean;
    tags?: string[];
    rating?: number;
  } = {}
): WarfareMissionDef {
  const isBoss = missionType === 'boss' || !!opts.isBossHidden;
  return {
    id: `wfm-${sectorId.toLowerCase()}-${idx}`,
    sectorId,
    problemId: opts.problemId ?? null,
    orderIndex: idx,
    missionType,
    codename,
    storyHook,
    xpReward:
      sectorId === 'ARSENAL'
        ? Math.min(55, Math.max(20, opts.xpReward ?? 35))
        : opts.xpReward ?? (isBoss ? 250 : missionType === 'side_quest' ? 140 : 120),
    requiredSectors: opts.requiredSectors ?? [],
    isBossHidden: isBoss,
    plannedTitle,
    plannedTags: opts.tags ?? [],
    plannedRating: opts.rating ?? (isBoss ? 1600 : 1200),
  };
}

export const WARFARE_MISSIONS: WarfareMissionDef[] = [
  // STANDALONE ARSENAL (Low-XP Competitive Range across all Battle Tiers)
  m('ARSENAL', 0, 'main', 'Equilibrium Balance', 'Equilibrium Balance Point', 'Mixed cold-read drill.', { problemId: 'ars-1', xpReward: 25, tags: ['Array'], rating: 950 }),
  m('ARSENAL', 1, 'main', 'Peak Ridge', 'Signal Peak Ridge', 'No hints supplied—deduce optimal bound.', { problemId: 'ars-2', xpReward: 30, tags: ['Array'], rating: 1180 }),
  m('ARSENAL', 2, 'main', 'Consecutive Streak', 'Consecutive Sequence Chain', 'Unordered telemetry live-fire.', { problemId: 'ars-3', xpReward: 40, tags: ['Hash Table'], rating: 1480 }),
  m('ARSENAL', 3, 'main', 'Jammed Corridor', 'Minimum Jammed Corridor Jumps', 'Precision range optimization.', { problemId: 'ars-4', xpReward: 45, tags: ['Greedy'], rating: 1780 }),
  m('ARSENAL', 4, 'main', 'Payload Split', 'Equal Payload Split Check', 'High-tier live-fire combat check.', { problemId: 'ars-5', xpReward: 55, tags: ['DP'], rating: 2060 }),
  m('ARSENAL', 5, 'main', 'Circular Surge', 'Circular Subarray Surge', 'Wrap-around ring peak without algorithm hints.', { problemId: 'ars-6', xpReward: 42, tags: ['Kadane', 'Ring'], rating: 1620 }),

  // N00: CADET SIGNAL (BOOTCAMP)
  m('N00', 0, 'main', 'Uplink Handshake', 'First Signal (Hello World)', 'Transmit exact calibration beacon phrase.', { problemId: 'camp-boot-1', xpReward: 60, tags: ['I/O'], rating: 800 }),
  m('N00', 1, 'main', 'Crate Tally', 'Supply Drop Calculator', 'Combine incoming air-drop counts.', { problemId: 'camp-boot-2', xpReward: 70, tags: ['Arithmetic'], rating: 820 }),
  m('N00', 2, 'main', 'Watchtower Triage', 'Threat Level Classifier', 'Route sensor threat thresholds cleanly.', { problemId: 'camp-boot-3', xpReward: 75, tags: ['Branches'], rating: 850 }),
  m('N00', 3, 'side_quest', 'Mirror Scramble', 'Radio Mirror Cipher', 'Reverse intercepted callsigns.', { problemId: 'camp-boot-5', xpReward: 85, tags: ['Strings'], rating: 900 }),
  m('N00', 4, 'boss', 'Pulse Cadence', 'Beacon Countdown Sum', 'Clear bootcamp harmonic summation.', { problemId: 'camp-boot-4', xpReward: 110, isBossHidden: true, tags: ['Loops'], rating: 880 }),

  // N01: VANGUARD EUCLID — Prime Arithmetic & Complexity Recon
  m('N01', 0, 'main', 'Modulo Sentinel', 'Parity Radar (Modulo 2)', 'Classify channel ID parity cleanly.', { problemId: 'camp-nt-1', xpReward: 90, tags: ['Modulo'], rating: 860 }),
  m('N01', 1, 'main', 'Units Extraction', 'Last Digit Interceptor', 'Recover routing digit from numeric stamp.', { problemId: 'camp-nt-2', xpReward: 95, tags: ['Digits'], rating: 900 }),
  m('N01', 2, 'main', 'Telemetry Digest', 'Checksum Core (Sum of Digits)', 'Fold all decimal digits of payload ID.', { problemId: 'camp-nt-3', xpReward: 100, tags: ['Digits'], rating: 960 }),
  m('N01', 3, 'main', 'Symmetric Passcode', 'Symmetric Passcode (Palindrome Number)', 'Check numeric forward-backward symmetry.', { problemId: 'wf-palindrome-num', xpReward: 105, tags: ['Math'], rating: 920 }),
  m('N01', 4, 'main', 'Pulse Sequence', 'Pulse Sequence (Fibonacci Number)', 'Compute cadence step value reliably.', { problemId: 'wf-fibonacci', xpReward: 105, tags: ['Math'], rating: 940 }),
  m('N01', 5, 'main', 'Extrema Sync', 'Beacon Extrema Sync (GCD of Array)', 'Find common divisor of min and max signals.', { problemId: 'wf-array-gcd', xpReward: 115, tags: ['Number Theory'], rating: 980 }),
  m('N01', 6, 'main', 'Divisor Vault', 'Divisor Vault: The Kth Factor of N', 'Locate the ordered Kth positive divisor in O(sqrt N).', { problemId: 'wf-kth-factor', xpReward: 135, tags: ['Number Theory'], rating: 1180 }),
  m('N01', 7, 'main', 'Harmonic Resonance', 'Harmonic Purity: 2-3-5 Prime Resonance', 'Verify whether factor bases lie strictly in {2, 3, 5}.', { problemId: 'wf-ugly-number', xpReward: 115, tags: ['Number Theory'], rating: 960 }),
  m('N01', 8, 'main', 'Legendre Shadow', 'Legendre’s Shadow: Factorial Trailing Zeros', 'Count trailing factorial zeros via O(log5 N) prime powers.', { problemId: 'wf-trailing-zeros', xpReward: 135, tags: ['Number Theory'], rating: 1260 }),
  m('N01', 9, 'main', 'Stealth Primes', 'Prime Frequency Scanner', 'Validate stealth prime channel IDs.', { problemId: 'camp-nt-4', xpReward: 140, tags: ['Primes'], rating: 1080 }),
  m('N01', 10, 'side_quest', 'Rogue Beacon', 'Rogue Prime Beacon (Match-Any)', 'Emit any valid prime in safe frequency range.', { problemId: 'camp-nt-6', xpReward: 130, tags: ['Constructive'], rating: 1020 }),
  m('N01', 11, 'side_quest', 'Prime Census Gate', 'Sector Sweep (Count Primes < N)', 'Count primes under massive scale. Requires Commander Sieve (N26).', { problemId: 'wf-count-primes', xpReward: 180, requiredSectors: ['N26'], tags: ['Sieve'], rating: 1420 }),
  m('N01', 12, 'boss', 'Euclid Resonance Warden', 'Frequency Sync (Euclidean GCD)', 'Harmonize twin jammed oscillators cleanly.', { problemId: 'camp-nt-5', xpReward: 220, isBossHidden: true, tags: ['Number Theory'], rating: 1180 }),

  // N02: AGENT TESSERACT — Memory Grids, Prefix Sums & Hash Vaults
  m('N02', 0, 'main', 'Target Pair Lock', 'Two Sum', 'Locate two supply cells reaching target signature.', { problemId: 'prob-1', xpReward: 120, tags: ['Array', 'Hash Table'], rating: 950 }),
  m('N02', 1, 'main', 'Command Consensus', 'Majority Element', 'Identify element dominating array transmissions.', { problemId: 'wf-majority-elem', xpReward: 120, tags: ['Array'], rating: 960 }),
  m('N02', 2, 'main', 'Tri-Faction Voting', 'Tri-Faction Consensus (Elements > N/3)', 'Track up to two super-plurality signals in O(1) extra space.', { problemId: 'wf-majority-n3', xpReward: 155, tags: ['Array', 'Voting'], rating: 1460 }),
  m('N02', 3, 'main', 'Peak Burst Window', 'Maximum Subarray', 'Extract highest contiguous signal burst.', { problemId: 'wf-max-subarray', xpReward: 140, tags: ['Array'], rating: 1180 }),
  m('N02', 4, 'main', 'Supply Exclusion', 'Product of Array Except Self', 'Compute exclusion products without division.', { problemId: 'wf-prod-except-self', xpReward: 150, tags: ['Prefix'], rating: 1320 }),
  m('N02', 5, 'main', 'Anagram Squads', 'Group Anagrams', 'Cluster scrambled callsign telemetry.', { xpReward: 145, tags: ['Hash Table'], rating: 1280 }),
  m('N02', 6, 'main', 'Perimeter Spiral', 'Spiral Matrix', 'Read 2D grid telemetry clockwise inward.', { xpReward: 145, tags: ['Matrix'], rating: 1300 }),
  m('N02', 7, 'side_quest', 'Bounded Rectangle Gate', 'Max Sum of Rectangle No Larger Than K', 'Joint Op requiring Sniper Halcyon (N08) & Warden Obsidian (N12).', { requiredSectors: ['N08', 'N12'], xpReward: 220, tags: ['Matrix', 'Ordered Set'], rating: 1920 }),
  m('N02', 8, 'boss', 'Signal Target Count', 'Subarray Sum Equals K', 'Count exact-sum windows amidst negative noise.', { problemId: 'wf-subarray-sum-k', xpReward: 230, isBossHidden: true, tags: ['Prefix Sum', 'Hash Table'], rating: 1420 }),

  // N03: AGENT CROSSFIRE — Two Pointers & Sliding Horizons
  m('N03', 0, 'main', 'Intercept Cleanse', 'Valid Palindrome', 'Verify cleaned mirrored signal sequence.', { problemId: 'wf-valid-palindrome', xpReward: 115, tags: ['String'], rating: 950 }),
  m('N03', 1, 'main', 'Tri-Code Separation', 'Sort Colors (3-Way Partition)', 'Segregate three alert flags cleanly.', { problemId: 'wf-sort-colors', xpReward: 145, tags: ['Sorting'], rating: 1220 }),
  m('N03', 2, 'main', 'Three-Way Vector', '3Sum Triplet Neutralizer', 'Find all unique zero-sum coordinate triples.', { xpReward: 160, tags: ['Array'], rating: 1420 }),
  m('N03', 3, 'main', 'Reservoir Capacity', 'Container With Most Water', 'Maximize enclosed cross-barricade volume.', { problemId: 'wf-container-water', xpReward: 155, tags: ['Array'], rating: 1350 }),
  m('N03', 4, 'main', 'Unique Burst Scan', 'Longest Substring Without Repeating Characters', 'Track non-repeating beacon frame.', { xpReward: 150, tags: ['String'], rating: 1360 }),
  m('N03', 5, 'main', 'Frequency Patch', 'Longest Repeating Character Replacement', 'Maintain maximum uniform corridor with K overrides.', { xpReward: 170, tags: ['String'], rating: 1500 }),
  m('N03', 6, 'side_quest', 'Horizon Telemetry', 'Sliding Window Maximum', 'Requires Agent Bastion (N04) monotonic structure.', { problemId: 'wf-sliding-window-max', requiredSectors: ['N04'], xpReward: 210, tags: ['Monotonic'], rating: 1740 }),
  m('N03', 7, 'side_quest', 'Window Median', 'Sliding Window Median', 'Joint Op requiring Chief Apex-Heap (N13) dual priority control.', { requiredSectors: ['N13'], xpReward: 230, tags: ['Heap'], rating: 1960 }),
  m('N03', 8, 'boss', 'Stormwall Catchment', 'Trapping Rain Water', 'Secure maximum flooded volume across barricade ridges.', { problemId: 'prob-6', xpReward: 280, isBossHidden: true, tags: ['Two Pointers'], rating: 1850 }),

  // N04: AGENT BASTION — Stacks, Queues & Monotonic Ridges
  m('N04', 0, 'main', 'Detonator Syntax', 'Valid Parentheses', 'Validate nested arming bracket symmetry.', { problemId: 'prob-2', xpReward: 115, tags: ['Stack'], rating: 980 }),
  m('N04', 1, 'main', 'Floor Sentinel', 'Min Stack', 'Design constant-time stack retrieval with minimum readout.', { xpReward: 135, tags: ['Design', 'Stack'], rating: 1240 }),
  m('N04', 2, 'main', 'Postfix Ordnance', 'Evaluate Reverse Polish Notation', 'Resolve postfix telemetry stream calculations.', { problemId: 'wf-eval-rpn', xpReward: 150, tags: ['Stack'], rating: 1340 }),
  m('N04', 3, 'main', 'Thermal Spike', 'Daily Temperatures', 'Determine wait horizon for next warmer spike.', { problemId: 'wf-daily-temps', xpReward: 155, tags: ['Monotonic Stack'], rating: 1380 }),
  m('N04', 4, 'main', 'Orbital Intercept', 'Orbital Debris Intercept (Directional Collisions)', 'Simulate opposing kinetic pod impacts via stack collision.', { problemId: 'wf-asteroid-collision', xpReward: 165, tags: ['Stack', 'Simulation'], rating: 1440 }),
  m('N04', 5, 'main', 'Expression Breacher', 'Basic Calculator', 'Evaluate nested signed arithmetic strings.', { xpReward: 190, tags: ['Stack', 'Parsing'], rating: 1760 }),
  m('N04', 6, 'side_quest', 'Matrix Silhouette', 'Maximal Rectangle', 'Joint Op requiring Strategist Gridlock (N18) histogram matrix DP.', { requiredSectors: ['N18'], xpReward: 240, tags: ['Matrix', 'Stack'], rating: 1980 }),
  m('N04', 7, 'boss', 'Skyline Barrier', 'Largest Rectangle in Histogram', 'Compute maximal rectangular stronghold across bar heights.', { xpReward: 290, isBossHidden: true, tags: ['Monotonic Stack'], rating: 1920 }),

  // N05: AGENT LINKBLADE — Linked Lists & Pointer Convoys
  m('N05', 0, 'main', 'Convoy U-Turn', 'Reverse Linked List', 'Reverse supply convoy chain in-place.', { problemId: 'prob-7', xpReward: 120, tags: ['Linked List'], rating: 960 }),
  m('N05', 1, 'main', 'Convoy Splice', 'Merge Two Sorted Lists', 'Weave two ordered convoys cleanly.', { problemId: 'wf-merge-two-lists', xpReward: 130, tags: ['Linked List'], rating: 1020 }),
  m('N05', 2, 'main', 'Loop Recon I', 'Linked List Cycle', 'Detect circular convoy loops safely.', { xpReward: 125, tags: ['Linked List'], rating: 1050 }),
  m('N05', 3, 'main', 'Loop Recon II', 'Linked List Cycle II', 'Pinpoint exact junction where cycle begins.', { xpReward: 155, tags: ['Linked List'], rating: 1380 }),
  m('N05', 4, 'main', 'Tail Extraction', 'Remove Nth Node From End', 'Detach target wagon in one traversal pass.', { xpReward: 140, tags: ['Linked List'], rating: 1240 }),
  m('N05', 5, 'side_quest', 'Convoy Sort Gate', 'Sort List', 'Requires Agent Quicksort (N06) & Agent Fracture (N07).', { requiredSectors: ['N06', 'N07'], xpReward: 185, tags: ['Linked List', 'D&C'], rating: 1480 }),
  m('N05', 6, 'side_quest', 'Multi-Convoy Synchronizer', 'Merge k Sorted Lists', 'Requires Chief Apex-Heap (N13) priority merge!', { problemId: 'wf-merge-k-lists', requiredSectors: ['N13'], xpReward: 260, tags: ['Linked List', 'Heap'], rating: 1880 }),
  m('N05', 7, 'side_quest', 'Ordered Tree Gate', 'Convert Sorted List to BST', 'Requires Warden Obsidian (N12) BST balance.', { requiredSectors: ['N12'], xpReward: 190, tags: ['BST'], rating: 1500 }),
  m('N05', 8, 'boss', 'Platoon K-Flip', 'Reverse Nodes in k-Group', 'Rewire successive K-unit convoy segments in O(1) extra space.', { xpReward: 280, isBossHidden: true, tags: ['Linked List'], rating: 1860 }),

  // N06: AGENT QUICKSORT — Sorting & Intervals
  m('N06', 0, 'main', 'Rank Extraction', 'Kth Largest Element in Array', 'Isolate Kth highest element below N log N worst bounds.', { problemId: 'wf-kth-largest', xpReward: 150, tags: ['Sorting', 'Heap'], rating: 1380 }),
  m('N06', 1, 'main', 'Custom Callsign Key', 'Largest Number Assembly', 'Arrange numeric tokens to maximize concatenated magnitude.', { xpReward: 150, tags: ['Comparator'], rating: 1420 }),
  m('N06', 2, 'main', 'Convoy Merge', 'Merge Intervals', 'Consolidate overlapping sector schedules.', { problemId: 'prob-4', xpReward: 155, tags: ['Intervals'], rating: 1380 }),
  m('N06', 3, 'side_quest', 'Airbase Allocation', 'Meeting Rooms II', 'Requires Chief Apex-Heap (N13) for concurrent bay allocation.', { requiredSectors: ['N13'], xpReward: 185, tags: ['Intervals', 'Heap'], rating: 1520 }),
  m('N06', 4, 'side_quest', 'Smaller After Gate', 'Count Smaller Numbers After Self', 'Requires Agent Fracture (N07) inversion count.', { requiredSectors: ['N07'], xpReward: 220, tags: ['D&C'], rating: 1860 }),
  m('N06', 5, 'boss', 'Linear Gap Surge', 'Maximum Gap', 'Find largest consecutive sorted delta in linear time.', { xpReward: 260, isBossHidden: true, tags: ['Bucket Sort'], rating: 1780 }),

  // N07: AGENT FRACTURE — Recursion & Divide and Conquer
  m('N07', 0, 'main', 'Orbital Multiplier', 'Pow(x, n)', 'Compute integer powers in logarithmic time.', { problemId: 'wf-pow-xn', xpReward: 150, tags: ['Math', 'D&C'], rating: 1360 }),
  m('N07', 1, 'main', 'Josephus Survival', 'Last Operative Standing (Josephus Ring)', 'Compute exact 1-indexed ring survivor via O(N) shift recurrence.', { problemId: 'wf-josephus-ring', xpReward: 165, tags: ['Recursion', 'Math'], rating: 1380 }),
  m('N07', 2, 'side_quest', 'Parenthesis Split', 'Different Ways to Add Parentheses', 'Requires Tactician Chronos (N17) interval caching.', { requiredSectors: ['N17'], xpReward: 190, tags: ['D&C', 'DP'], rating: 1540 }),
  m('N07', 3, 'boss', 'Skewed Inversion Surge', 'Reverse Pairs', 'Tally cross-half pair inequalities during D&C merge.', { xpReward: 280, isBossHidden: true, tags: ['D&C'], rating: 1940 }),

  // N08: SNIPER HALCYON
  m('N08', 0, 'main', 'Radar Lock', 'Binary Search', 'Pinpoint target coordinate in sorted radar sweep.', { problemId: 'camp-bs-1', xpReward: 120, tags: ['Binary Search'], rating: 1150 }),
  m('N08', 1, 'main', 'Shifted Sector Probe', 'Search in Rotated Sorted Array', 'Search cyclically shifted array log-time.', { problemId: 'wf-rotated-bs', xpReward: 155, tags: ['Binary Search'], rating: 1450 }),
  m('N08', 2, 'main', 'Grid Telemetry Rank', 'Grid Telemetry Rank (Kth in Multiplication Table)', 'Search Kth ordered entry in an M x N table without building it.', { problemId: 'wf-kth-mult-table', xpReward: 195, tags: ['Binary Search', 'Math'], rating: 1840 }),
  m('N08', 3, 'main', 'Logistics Pace', 'Cargo Capacity Parametric BS', 'Search minimum feasible rate across monotone predicate.', { xpReward: 170, tags: ['Parametric BS'], rating: 1520 }),
  m('N08', 4, 'side_quest', 'Matrix Heap Probe', 'Kth Smallest in Sorted Matrix', 'Joint Op requiring Chief Apex-Heap (N13).', { requiredSectors: ['N13'], xpReward: 190, tags: ['Heap', 'BS'], rating: 1620 }),
  m('N08', 5, 'side_quest', 'Rising Water Lock', 'Swim in Rising Water', 'Joint Op requiring Recon Strider (N15) grid traversal.', { requiredSectors: ['N15'], xpReward: 220, tags: ['BS', 'BFS'], rating: 1840 }),
  m('N08', 6, 'boss', 'Dual Stream Partition', 'Median of Two Sorted Arrays', 'Locate joint median cut in log(min(m, n)) time.', { xpReward: 320, isBossHidden: true, tags: ['Binary Search'], rating: 2050 }),

  // N09: PHANTOM BITWISE
  m('N09', 0, 'main', 'Lone Transponder', 'Single Number', 'Locate unpaired transponder ID in O(1) space.', { problemId: 'wf-single-number', xpReward: 115, tags: ['Bitmask'], rating: 950 }),
  m('N09', 1, 'main', 'Zero-Glitch Mask Lock', 'Zero-Glitch Mask Lock (Range Bitwise AND)', 'Collapse huge integer intervals down to common binary prefixes.', { problemId: 'wf-range-bit-and', xpReward: 155, tags: ['Bit Manipulation'], rating: 1420 }),
  m('N09', 2, 'main', 'Gray Code Signal', 'Gray Code Cyclic Sequence', 'Generate adjacent-single-bit cyclic sequences via i ^ (i >> 1).', { xpReward: 145, tags: ['Bit Manipulation'], rating: 1360 }),
  m('N09', 3, 'side_quest', 'Bitwise Max XOR', 'Maximum XOR of Two Numbers', 'Requires Operative Lexicon (N20) binary prefix trie.', { requiredSectors: ['N20'], xpReward: 220, tags: ['Bitwise Trie'], rating: 1760 }),
  m('N09', 4, 'boss', 'Split Singletons', 'Single Number III', 'Recover both unique signals from paired clutter.', { xpReward: 230, isBossHidden: true, tags: ['Bit Manipulation'], rating: 1560 }),

  // N10: PATHFINDER MIRAGE
  m('N10', 0, 'main', 'Power Set Dispatch', 'Subsets', 'Generate all valid deployment subsets.', { xpReward: 140, tags: ['Backtracking'], rating: 1240 }),
  m('N10', 1, 'main', 'Squad Formations', 'Permutations', 'Enumerate unique operator orderings.', { xpReward: 150, tags: ['Backtracking'], rating: 1320 }),
  m('N10', 2, 'side_quest', 'Grid Lexicon Gate', 'Word Search II', 'Requires Operative Lexicon (N20) board prefix pruning.', { requiredSectors: ['N20'], xpReward: 240, tags: ['Trie', 'Grid'], rating: 1920 }),
  m('N10', 3, 'boss', 'Eight-Queen Artillery', 'N-Queens', 'Place non-threatening artillery batteries across N x N.', { xpReward: 280, isBossHidden: true, tags: ['Backtracking'], rating: 1840 }),

  // N11: SENTINEL CANOPY
  m('N11', 0, 'main', 'Command Altitude', 'Maximum Depth of Binary Tree', 'Measure deepest active command relay chain.', { problemId: 'wf-max-depth-tree', xpReward: 115, tags: ['Tree'], rating: 980 }),
  m('N11', 1, 'main', 'Command Mirror', 'Invert Binary Tree', 'Mirror every branch relay symmetrically.', { problemId: 'prob-8', xpReward: 120, tags: ['Tree'], rating: 1050 }),
  m('N11', 2, 'main', 'Binary Relay Ancestor', 'Lowest Common Ancestor', 'Identify shared parent relay for two target units.', { xpReward: 170, tags: ['Tree', 'DFS'], rating: 1520 }),
  m('N11', 3, 'side_quest', 'Vertical Grid Slices', 'Vertical Order Traversal', 'Requires Agent Quicksort (N06) coordinate sort.', { requiredSectors: ['N06'], xpReward: 210, tags: ['Tree'], rating: 1760 }),
  m('N11', 4, 'boss', 'Core Path Apex', 'Binary Tree Maximum Path Sum', 'Maximize cross-relay signal chain across any subtree.', { xpReward: 300, isBossHidden: true, tags: ['Tree'], rating: 1960 }),

  // N12: WARDEN OBSIDIAN
  m('N12', 0, 'main', 'Invariant Check', 'Validate Binary Search Tree', 'Verify global ordering across every subtree.', { xpReward: 150, tags: ['BST'], rating: 1380 }),
  m('N12', 1, 'main', 'Ordered Kth Unit', 'Kth Smallest Element in a BST', 'Extract ordered Kth element lazily.', { xpReward: 155, tags: ['BST'], rating: 1420 }),
  m('N12', 2, 'side_quest', 'Range Sum Tree Gate', 'Count of Range Sum', 'Requires Commander Fenwick (N29).', { requiredSectors: ['N29'], xpReward: 240, tags: ['BIT'], rating: 2040 }),
  m('N12', 3, 'boss', 'Swapped Relays', 'Recover Binary Search Tree', 'Restore two misplaced BST relays cleanly.', { xpReward: 270, isBossHidden: true, tags: ['BST'], rating: 1760 }),

  // N13: CHIEF APEX-HEAP
  m('N13', 0, 'main', 'Frequency Priority', 'Top K Frequent Elements', 'Extract K most recurring unit callsigns.', { xpReward: 145, tags: ['Heap'], rating: 1360 }),
  m('N13', 1, 'main', 'Convoy Priority K', 'Merge k Sorted Lists', 'Orchestrate K sorted streams continuously.', { problemId: 'wf-merge-k-lists', xpReward: 200, tags: ['Heap'], rating: 1880 }),
  m('N13', 2, 'side_quest', 'Skyline Pulse', 'The Skyline Problem', 'Joint Op requiring Operative Horizon (N24) sweep.', { requiredSectors: ['N24'], xpReward: 260, tags: ['Sweep', 'Heap'], rating: 2050 }),
  m('N13', 3, 'boss', 'Dual Heap Median', 'Find Median from Data Stream', 'Balance live median across continuous arrivals.', { xpReward: 300, isBossHidden: true, tags: ['Two Heaps'], rating: 1920 }),

  // N14: STRIKER BLITZ
  m('N14', 0, 'main', 'Perimeter Reach', 'Jump Game', 'Determine reachability to extraction terminal.', { problemId: 'wf-jump-game', xpReward: 145, tags: ['Greedy'], rating: 1380 }),
  m('N14', 1, 'main', 'Circuit Refuel', 'Perimeter Fuel Circuit (Circular Depot Tour)', 'Locate viable clockwise circuit departure outpost.', { problemId: 'wf-gas-station', xpReward: 165, tags: ['Greedy'], rating: 1480 }),
  m('N14', 2, 'side_quest', 'Camera Watchtower', 'Binary Tree Cameras', 'Requires Sentinel Canopy (N11) & Operative Wraith (N23).', { requiredSectors: ['N11', 'N23'], xpReward: 240, tags: ['Tree', 'Greedy'], rating: 1960 }),
  m('N14', 3, 'boss', 'Refuel Priority Drops', 'Minimum Number of Refueling Stops', 'Select optimal stops across scarce fuel checkpoints.', { xpReward: 290, isBossHidden: true, tags: ['Greedy', 'Heap'], rating: 1920 }),

  // N15: RECON STRIDER
  m('N15', 0, 'main', 'Island Mapping', 'Number of Islands', 'Count isolated landmass clusters across radar.', { xpReward: 145, tags: ['Graph'], rating: 1340 }),
  m('N15', 1, 'main', 'Multi-Source Decay', 'Rotting Grid Wave', 'Simulate synchronized wave propagation step-by-step.', { xpReward: 160, tags: ['BFS'], rating: 1460 }),
  m('N15', 2, 'side_quest', 'Dynamic Archipelago', 'Number of Islands II', 'Requires Operative Nexus (N21) dynamic connectivity.', { requiredSectors: ['N21'], xpReward: 230, tags: ['DSU'], rating: 1860 }),
  m('N15', 3, 'boss', 'Zero-One Corridor', 'Minimum Cost to Make One Valid Path', 'Route arrow grid edges via minimal direction overrides.', { xpReward: 290, isBossHidden: true, tags: ['0-1 BFS'], rating: 1940 }),

  // N16: NAVIGATOR DIJKSTRA
  m('N16', 0, 'main', 'Order DAG Lock', 'Course Schedule II', 'Emit valid topological launch order or empty if cyclic.', { xpReward: 165, tags: ['Graph', 'Topo'], rating: 1480 }),
  m('N16', 1, 'main', 'Latency Sweep', 'Network Delay Time', 'Measure worst-case packet delivery across weighted links.', { xpReward: 175, tags: ['Shortest Path'], rating: 1560 }),
  m('N16', 2, 'side_quest', 'Optimal Path Census', 'Number of Ways to Arrive at Destination', 'Requires Tactician Chronos (N17) shortest-path counting.', { requiredSectors: ['N17'], xpReward: 210, tags: ['Dijkstra', 'DP'], rating: 1780 }),
  m('N16', 3, 'boss', 'Hop-Capped Route', 'Cheapest Flights Within K Stops', 'Find minimum cost corridor under strict hop limits.', { xpReward: 280, isBossHidden: true, tags: ['Shortest Path'], rating: 1840 }),

  // N17: TACTICIAN CHRONOS
  m('N17', 0, 'main', 'Exact Supply Dispatch', 'Coin Change (Minimum Coins)', 'Supply exact target payload with fewest canisters.', { problemId: 'wf-coin-change', xpReward: 155, tags: ['DP'], rating: 1480 }),
  m('N17', 1, 'main', 'Warhead Budget', '0/1 Knapsack', 'Maximize destructive yield within strict cargo cap.', { problemId: 'prob-5', xpReward: 185, tags: ['DP'], rating: 1650 }),
  m('N17', 2, 'side_quest', 'Tree Steal Gate', 'House Robber III', 'Requires Sentinel Canopy (N11) tree state pairing.', { requiredSectors: ['N11'], xpReward: 210, tags: ['Tree', 'DP'], rating: 1720 }),
  m('N17', 3, 'boss', 'Escalating Streak', 'Longest Increasing Subsequence', 'Extract longest strictly escalating threat sequence.', { xpReward: 260, isBossHidden: true, tags: ['DP', 'Binary Search'], rating: 1680 }),

  // N18: STRATEGIST GRIDLOCK
  m('N18', 0, 'main', 'Grid Sector Traversal', 'Unique Paths', 'Count distinct rightward/downward trajectories.', { problemId: 'wf-unique-paths', xpReward: 140, tags: ['DP', 'Grid'], rating: 1320 }),
  m('N18', 1, 'main', 'Stream Alignment', 'Edit Distance', 'Compute minimal mutations aligning two intercepted logs.', { xpReward: 190, tags: ['String', 'DP'], rating: 1740 }),
  m('N18', 2, 'side_quest', 'Balloon Burst Gate', 'Burst Balloons', 'Requires Operative Wraith (N23) interval ordering.', { requiredSectors: ['N23'], xpReward: 250, tags: ['Interval DP'], rating: 2040 }),
  m('N18', 3, 'boss', 'Dual Courier Sweep', 'Cherry Pickup II', 'Coordinate two coupled robotic scouts simultaneously.', { xpReward: 300, isBossHidden: true, tags: ['3D DP'], rating: 2020 }),

  // N19: ARCHITECT CITADEL (STOP POINT 1)
  m('N19', 0, 'main', 'Cache Outpost', 'LRU Cache Engine', 'Build O(1) least-recently-used tactical memory store.', { problemId: 'prob-3', xpReward: 190, tags: ['Design', 'Linked List'], rating: 1580 }),
  m('N19', 1, 'main', 'Randomized Ledger', 'Insert Delete GetRandom O(1)', 'Support constant-time insertions, removals, and uniform picks.', { xpReward: 170, tags: ['Design', 'HashMap'], rating: 1520 }),
  m('N19', 2, 'side_quest', 'Autocomplete Gate', 'Search Autocomplete Engine', 'Requires Operative Lexicon (N20) ranker integration.', { requiredSectors: ['N20'], xpReward: 260, tags: ['Trie', 'Heap'], rating: 2060 }),
  m('N19', 3, 'boss', 'LFU Vault Architecture', 'LFU Cache', 'Evict least-frequently-used lines with O(1) tie-breaking.', { xpReward: 320, isBossHidden: true, tags: ['System Design'], rating: 2080 }),

  // TIER 3: SPEC OPS (N20–N25)
  m('N20', 0, 'main', 'Prefix Lexicon', 'Implement Prefix Trie', 'Construct fast insertion and prefix lookup nodes.', { xpReward: 165, tags: ['Trie'], rating: 1500 }),
  m('N20', 1, 'main', 'XOR Max Pair', 'Maximum XOR of Two Numbers', 'Maximize bitwise pair distance across binary prefix tree.', { xpReward: 210, tags: ['Bitwise Trie'], rating: 1760 }),
  m('N20', 2, 'boss', 'Offline XOR Threshold', 'Maximum XOR With Upper-Bounded Element', 'Answer offline queries honoring ceiling thresholds.', { xpReward: 320, isBossHidden: true, tags: ['Trie', 'Sorting'], rating: 2100 }),

  m('N21', 0, 'main', 'Redundant Bridge', 'Redundant Connection', 'Locate edge introducing cycle into spanning network.', { xpReward: 165, tags: ['DSU'], rating: 1480 }),
  m('N21', 1, 'main', 'Minimum Backbone', 'Min Cost to Connect All Points', 'Span all stations at minimum geometric distance.', { xpReward: 190, tags: ['MST'], rating: 1680 }),
  m('N21', 2, 'boss', 'Edge-Limited Queries', 'Edge Length Limited Paths', 'Verify connectivity offline for bounded channel capacities.', { xpReward: 310, isBossHidden: true, tags: ['DSU', 'Offline'], rating: 2080 }),

  m('N22', 0, 'main', 'Happy Border', 'Longest Happy Prefix', 'Extract longest proper prefix matching a suffix.', { xpReward: 185, tags: ['KMP', 'Hashing'], rating: 1720 }),
  m('N22', 1, 'main', 'Palindromic Pad', 'Shortest Palindrome', 'Prepend minimal prefix using KMP mirror trick.', { xpReward: 220, tags: ['KMP'], rating: 1920 }),
  m('N22', 2, 'boss', 'Longest Duplicate Probe', 'Longest Duplicate Substring', 'Combine rolling hashes with monotonic length search.', { xpReward: 320, isBossHidden: true, tags: ['Rolling Hash'], rating: 2120 }),

  m('N23', 0, 'main', 'Timber Cut Plan', 'Minimum Cost to Cut a Stick', 'Order interval cuts to minimize cumulative expenditure.', { xpReward: 210, tags: ['Interval DP'], rating: 1880 }),
  m('N23', 1, 'main', 'All-Roots Distance', 'Sum of Distances in Tree', 'Reroot subtree totals cleanly across entire tree.', { xpReward: 250, tags: ['Tree DP'], rating: 2050 }),
  m('N23', 2, 'boss', 'Full Tour Bitmask', 'Shortest Path Visiting All Nodes', 'Cover every station cleanly using compressed visited masks.', { xpReward: 330, isBossHidden: true, tags: ['Bitmask DP'], rating: 2120 }),

  m('N24', 0, 'main', 'Convoy Pooling', 'Car Pooling / Interval Capacity', 'Validate passenger load never spikes over fleet cap.', { xpReward: 165, tags: ['Sweep Line'], rating: 1480 }),
  m('N24', 1, 'main', 'Bayesian Skyline', 'The Skyline Problem', 'Emit horizon height step contours across silhouettes.', { xpReward: 260, tags: ['Sweep Line'], rating: 2050 }),
  m('N24', 2, 'boss', 'Bays Scheduler III', 'Meeting Rooms III', 'Track earliest vacant bay & total usage counters.', { xpReward: 320, isBossHidden: true, tags: ['Sweep Line', 'Heap'], rating: 2100 }),

  // N25: SPEC OPS CUTOFF (Terminal Spec Ops Node)
  m('N25', 0, 'main', 'Closest Half-Sum', 'Closest Subsequence Sum', 'Split N <= 40 targets across balanced subset halves.', { xpReward: 240, tags: ['Meet in Middle'], rating: 2040 }),
  m('N25', 1, 'main', 'Weighted Radar Pick', 'Random Pick with Weight', 'Select indices proportionally via prefix weights.', { xpReward: 165, tags: ['Randomized'], rating: 1480 }),
  m('N25', 2, 'boss', 'Split Sum Equilizer', 'Partition Two Arrays for Min Sum Diff', 'Pair fixed-size half-sums via sorted lower-bound lookup.', { xpReward: 340, isBossHidden: true, tags: ['Meet in Middle'], rating: 2220 }),

  // TIER 4: STRATEGIC WARFARE (N26–N36)
  m('N26', 0, 'main', 'Sieve Census', 'Count Primes (Sieve of Eratosthenes)', 'Count primes below N at scale.', { problemId: 'wf-count-primes', xpReward: 190, tags: ['Sieve'], rating: 1520 }),
  m('N26', 1, 'main', 'Quantum Key Exchange', 'Quantum Key Exchange (Fast Modular Power)', 'Evaluate modular exponentiations in O(log E) without overflow.', { problemId: 'wf-modular-power', xpReward: 185, tags: ['Number Theory', 'Mod Exp'], rating: 1460 }),
  m('N26', 2, 'main', 'SPF Divisor Engine', 'Smallest Prime Factor Divisor Tally', 'Batch factorize up to 10^6 using SPF table.', { xpReward: 220, tags: ['Number Theory'], rating: 1850 }),
  m('N26', 3, 'main', 'Power Tower Mod', 'Fermat Tower Exponentiation', 'Evaluate a^(b^c) modulo prime cleanly.', { xpReward: 240, tags: ['Mod Exp'], rating: 1960 }),
  m('N26', 4, 'boss', 'Totient Congruence Range', 'Same GCD Range Counter', 'Count congruent shift pairs using Euler Totient.', { xpReward: 340, isBossHidden: true, tags: ['Totient'], rating: 2250 }),

  m('N27', 0, 'main', 'Catalan Brackets', 'Valid Bracket Sequences Modular Count', 'Count valid structures using modular factorials.', { xpReward: 220, tags: ['Combinatorics'], rating: 1920 }),
  m('N27', 1, 'main', 'Derangement Relay', 'Secret Santa / Derangements', 'Count permutations with zero fixed points modulo P.', { xpReward: 230, tags: ['PIE'], rating: 1960 }),
  m('N27', 2, 'boss', 'Matrix Walk K', 'Exact K-Length Graph Walks', 'Raise adjacency matrix cleanly to power K.', { xpReward: 350, isBossHidden: true, tags: ['Matrix Exp'], rating: 2280 }),

  m('N28', 0, 'main', 'Static RMQ Table', 'Static Range Minimum Queries', 'Serve range minima in O(1) per query.', { xpReward: 200, tags: ['Sparse Table'], rating: 1750 }),
  m('N28', 1, 'main', 'Subarray GCD Count', 'Count Subarrays per GCD Value', 'Combine Sparse Table GCD queries with binary jumps.', { xpReward: 260, tags: ['Sparse Table'], rating: 2150 }),
  m('N28', 2, 'boss', 'XOR Pair Mo Sweep', 'Subarrays Matching Target XOR', 'Answer offline range XOR queries in sqrt time.', { xpReward: 350, isBossHidden: true, tags: ['Mo Algorithm'], rating: 2260 }),

  m('N29', 0, 'main', 'Dynamic BIT Sum', 'Dynamic Range Sum Queries', 'Support point edits and interval sum reads.', { xpReward: 190, tags: ['Fenwick Tree'], rating: 1680 }),
  m('N29', 1, 'main', 'Forest 2D Grid', 'Dynamic 2D Region Sums', 'Toggle cells and query rectangular totals in 2D BIT.', { xpReward: 240, tags: ['2D BIT'], rating: 1980 }),
  m('N29', 2, 'boss', 'Distinct Range Offline', 'Distinct Values Queries', 'Resolve offline interval uniqueness via BIT.', { xpReward: 340, isBossHidden: true, tags: ['Fenwick', 'Offline'], rating: 2180 }),

  m('N30', 0, 'main', 'Hotel Capacity Walk', 'First Position Exceeding Threshold', 'Binary walk directly inside Segment Tree nodes.', { xpReward: 230, tags: ['Segment Tree'], rating: 1940 }),
  m('N30', 1, 'main', 'Max Subarray Updates', 'Point Update Max Segment Merge', 'Maintain prefix/suffix/best/total monoids per segment.', { xpReward: 260, tags: ['Segment Tree'], rating: 2120 }),
  m('N30', 2, 'boss', 'Dual Lazy Tags', 'Range Add & Assign Sums', 'Compose affine lazy tags accurately across intervals.', { xpReward: 360, isBossHidden: true, tags: ['Lazy SegTree'], rating: 2350 }),

  m('N31', 0, 'main', 'Binary Lift Ancestor', 'Kth Ancestor of a Tree Node', 'Jump powers of two up ancestor tables.', { xpReward: 220, tags: ['Binary Lifting'], rating: 1860 }),
  m('N31', 1, 'main', 'Euler Subtree Sum', 'Subtree Value Queries', 'Flatten subtrees via entry/exit Euler indices.', { xpReward: 240, tags: ['Euler Tour'], rating: 1980 }),
  m('N31', 2, 'boss', 'Distinct Subtree Colors', 'Small-to-Large Color Count', 'Merge subtree sets cleanly in O(N log N).', { xpReward: 360, isBossHidden: true, tags: ['DSU on Tree'], rating: 2320 }),

  m('N32', 0, 'main', 'Tree Centroid Split', 'Finding & Balancing Tree Centroid', 'Locate center keeping every component <= N/2.', { xpReward: 230, tags: ['Centroid'], rating: 1950 }),
  m('N32', 1, 'main', 'HLD Path Maxima', 'Heavy-Light Path Maximum Queries', 'Query and update dynamic path maxima along heavy chains.', { xpReward: 280, tags: ['HLD'], rating: 2280 }),
  m('N32', 2, 'boss', 'Exact Length Paths II', 'Centroid K-Length Path Count', 'Count paths in bounded length band recursively.', { xpReward: 380, isBossHidden: true, tags: ['Centroid'], rating: 2450 }),

  m('N33', 0, 'main', 'Condensation Kingdom', 'Strongly Connected Kingdoms', 'Group mutually reachable nodes via Tarjan / Kosaraju.', { xpReward: 220, tags: ['SCC'], rating: 1900 }),
  m('N33', 1, 'main', 'Giant Preference 2-SAT', 'Boolean 2-SAT Resolution', 'Construct valid assignment from implication SCCs.', { xpReward: 260, tags: ['2-SAT'], rating: 2180 }),
  m('N33', 2, 'main', 'Eulerian Recon Trail', 'Reconstruct Dispatch Itinerary', 'Thread every edge once via Hierholzer post-order Euler trail.', { xpReward: 250, tags: ['Eulerian Path'], rating: 2140 }),
  m('N33', 3, 'boss', 'Functional Rho Jumps', 'Functional Graph Queries', 'Handle cycle + tail out-degree-1 functional transitions.', { xpReward: 360, isBossHidden: true, tags: ['Functional Graph'], rating: 2380 }),

  m('N34', 0, 'main', 'Digit Boundary Counter', 'Count Special Integers / Digit DP', 'Count constraint-satisfying numbers in `[1..N]`.', { xpReward: 240, tags: ['Digit DP'], rating: 2040 }),
  m('N34', 1, 'main', 'Submask Compatible', 'Sum Over Subsets Pairing', 'Aggregate subset compatibility via SOS bit DP.', { xpReward: 270, tags: ['SOS DP'], rating: 2240 }),
  m('N34', 2, 'boss', 'Li Chao Line Duel', 'Monster Game Convex Hull Trick', 'Minimize cost envelopes with dynamic Li Chao queries.', { xpReward: 380, isBossHidden: true, tags: ['CHT', 'Li Chao'], rating: 2420 }),

  m('N35', 0, 'main', 'Mirror Radius Array', 'Manacher Linear Palindrome', 'Compute longest palindromic span cleanly in O(N).', { xpReward: 250, tags: ['Manacher'], rating: 2100 }),
  m('N35', 1, 'main', 'Multi-Pattern Sweep', 'Aho-Corasick Pattern Counting', 'Count occurrences of K dictionary patterns simultaneously.', { xpReward: 280, tags: ['Aho-Corasick'], rating: 2280 }),
  m('N35', 2, 'boss', 'Suffix Kth Order', 'Lexicographical Kth Substring (SA + LCP)', 'Index ordered distinct substrings cleanly.', { xpReward: 380, isBossHidden: true, tags: ['Suffix Array'], rating: 2460 }),

  // N36: STRATEGIC MASTER CUTOFF
  m('N36', 0, 'main', 'Staircase & Misère Nim', 'Nim, Staircase & Misère Game Algebra', 'Determine impartial game winner via odd-stair & Grundy mex XOR.', { xpReward: 220, tags: ['Game Theory'], rating: 1920 }),
  m('N36', 1, 'main', 'Lattice Area Sweep', 'Polygon Lattice & Pick’s Theorem', 'Count boundary + interior integer lattice points via Shoelace & Pick.', { xpReward: 250, tags: ['Geometry'], rating: 2120 }),
  m('N36', 2, 'boss', 'Monotone Convex Shield', 'Andrew Convex Hull Perimeter', 'Construct outer convex hull with 64-bit integer cross products.', { xpReward: 360, isBossHidden: true, tags: ['Convex Hull'], rating: 2320 }),

  // TIER 5: APEX COMMAND (N37–N43)
  m('N37', 0, 'main', '64-Bit Rho Factoring', 'Miller-Rabin + Pollard Rho Factorization', 'Factor 18-digit composites cleanly.', { xpReward: 320, tags: ['Pollard Rho'], rating: 2450 }),
  m('N37', 1, 'main', 'XOR Linear Basis', 'Gaussian Elimination F2 Basis', 'Maximize subset XOR and check span membership.', { xpReward: 310, tags: ['Linear Algebra'], rating: 2380 }),
  m('N37', 2, 'boss', 'FFT Polynomial Product', 'Fast Convolution Multiplier', 'Convolve coefficient arrays in O(N log N).', { xpReward: 420, isBossHidden: true, tags: ['FFT / NTT'], rating: 2600 }),

  m('N38', 0, 'main', 'Download Speed Dinic', 'Dinic Maximum Flow', 'Push blocking flows across layered networks.', { xpReward: 290, tags: ['Max Flow'], rating: 2250 }),
  m('N38', 1, 'main', 'Bipartite Hopcroft', 'School Pairing Maximum Matching', 'Compute maximum bipartite matchings cleanly.', { xpReward: 300, tags: ['Matching'], rating: 2320 }),
  m('N38', 2, 'boss', 'MCMF Parcel Routing', 'Minimum Cost Max Flow Dispatch', 'Route required flow volume at lowest cumulative tariff.', { xpReward: 430, isBossHidden: true, tags: ['MCMF'], rating: 2650 }),

  m('N39', 0, 'main', 'Chrono Subarray Kth', 'Persistent Segment Tree Kth', 'Query historical Kth order statistics across subarray slices.', { xpReward: 340, tags: ['Persistent'], rating: 2480 }),
  m('N39', 1, 'main', 'Implicit Sequence Split', 'Implicit Treap Cut-Paste-Reverse', 'Splice and reverse arbitrary interval segments in log time.', { xpReward: 350, tags: ['Treap'], rating: 2520 }),
  m('N39', 2, 'boss', 'Beats Chmin Clamping', 'Segment Tree Beats Range Clamp', 'Clamp subarray maxima dynamically with potential tracking.', { xpReward: 460, isBossHidden: true, tags: ['SegTree Beats'], rating: 2780 }),

  m('N40', 0, 'main', 'Partition Monotone Split', 'Subarray Squares D&C DP', 'Optimize quadratic partition costs via split monotonicity.', { xpReward: 330, tags: ['D&C DP'], rating: 2440 }),
  m('N40', 1, 'main', 'Convex Penalty Binary', 'Aliens / WQS Trick Optimization', 'Eliminate transaction count cap via Lagrangian penalty slope.', { xpReward: 360, tags: ['Aliens Trick'], rating: 2620 }),
  m('N40', 2, 'boss', 'Piecewise Slope Heaps', 'Slope Trick Monotonic Flatten', 'Maintain piecewise-linear minimum cost curves cleanly.', { xpReward: 450, isBossHidden: true, tags: ['Slope Trick'], rating: 2720 }),

  m('N41', 0, 'main', 'SAM Distinct Census', 'Suffix Automaton Distinct Substrings', 'Compute distinct substring totals linearly.', { xpReward: 320, tags: ['SAM'], rating: 2420 }),
  m('N41', 1, 'main', 'Lyndon Cyclic Shift', 'Duval / Booth Minimal Rotation', 'Find lexicographically minimal rotation in O(N).', { xpReward: 300, tags: ['Lyndon'], rating: 2340 }),
  m('N41', 2, 'boss', 'Eertree Frequency Sweep', 'Palindromic Tree Substring Occurrences', 'Count palindrome frequencies via fail-link tree.', { xpReward: 440, isBossHidden: true, tags: ['Eertree'], rating: 2680 }),

  m('N42', 0, 'main', 'Randomized Enclosing', 'Welzl Minimum Enclosing Circle', 'Find minimum covering disk in expected linear time.', { xpReward: 340, tags: ['Geometry'], rating: 2500 }),
  m('N42', 1, 'main', 'Convex Minkowski Merge', 'Minkowski Sum Convex Polygons', 'Merge two convex hulls into feasible sum boundary.', { xpReward: 360, tags: ['Minkowski'], rating: 2620 }),
  m('N42', 2, 'boss', 'Online Dynamic Hull', 'Dynamic Convex Hull Queries', 'Support incremental polygon point insertions.', { xpReward: 470, isBossHidden: true, tags: ['Dynamic Hull'], rating: 2820 }),

  // N43: MARSHAL OMEGA — FINAL CITADEL
  m('N43', 0, 'main', 'Time SegTree Connectivity', 'Dynamic Connectivity (SegTree over Time + Rollback DSU)', 'Answer offline edge-add/remove connectivity queries.', { xpReward: 400, tags: ['Rollback DSU'], rating: 2720 }),
  m('N43', 1, 'main', 'Batch Parallel Bisect', 'Parallel Binary Search (Global Stations)', 'Solve Q independent threshold queries concurrently.', { xpReward: 420, tags: ['Parallel BS'], rating: 2780 }),
  m('N43', 2, 'boss', 'Omega Citadel Endboss', 'Dynamic Bipartite Rollback & CDQ Fusion', 'Ultimate Citadel defense synthesis.', { xpReward: 600, isBossHidden: true, tags: ['Grandmaster'], rating: 3050 }),
];
