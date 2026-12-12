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
  m('ARSENAL', 1, 'MAIN', 'LIVE-FIRE: TARGET PAIR', 'First Pairing Drill', 'SGT. KNOX: "Range Run One, Ghost-7—no hints this time. Find the two positions in the list that add up to our target number before the timer cuts out."', {
    problemId: 'ars-1', xpReward: 55, estimatedDifficulty: 'Easy', recommendedTags: ['Live-Fire'],
  }),
  m('ARSENAL', 2, 'MAIN', 'LIVE-FIRE: HEAT SURGE', 'Peak Surge Window', 'SGT. KNOX: "One move in, one move out—pick an earlier low reading and a later high reading to grab the biggest upward jump on the heat chart."', {
    problemId: 'ars-2', xpReward: 55, estimatedDifficulty: 'Easy', recommendedTags: ['Live-Fire'],
  }),
  m('ARSENAL', 3, 'MAIN', 'LIVE-FIRE: BEACON CHAIN', 'Unbroken Beacon Streak', 'LT. ARIA: "Enemy beacon numbers showed up completely out of order—find the longest streak of numbers that go up by one in a row before Kane swaps the codes."', {
    problemId: 'ars-3', xpReward: 65, estimatedDifficulty: 'Medium', recommendedTags: ['Live-Fire'],
  }),
  m('ARSENAL', 4, 'MAIN', 'LIVE-FIRE: BROKEN ROAD', 'Cratered Road Crossing', 'CPT. VANCE: "Shells blew craters down the supply road—reach the far ramp in the fewest jumps possible."', {
    problemId: 'ars-4', xpReward: 70, estimatedDifficulty: 'Hard', recommendedTags: ['Live-Fire'],
  }),
  m('ARSENAL', 5, 'MAIN', 'LIVE-FIRE: TWIN CHOPPERS', 'Equal Cargo Split', 'SGT. KNOX: "Two rescue choppers are waiting on the pad, and both need the exact same weight—check if these supply crates can split into two equal halves."', {
    problemId: 'ars-5', xpReward: 75, estimatedDifficulty: 'Hard', recommendedTags: ['Live-Fire'],
  }),
  m('ARSENAL', 6, 'MAIN', 'LIVE-FIRE: RING SURGE', 'Looping Radar Spike', 'LT. ARIA: "This outer radar loops in a full circle—find the strongest nonstop energy surge, even if it wraps from the end back to the start."', {
    problemId: 'ars-6', xpReward: 65, estimatedDifficulty: 'Medium', recommendedTags: ['Live-Fire'],
  }),

  // ==================== N00: RECRUIT BOOTCAMP ====================
  m('N00', 1, 'MAIN', 'DRILL: RADIO CHECK', 'Field Radio Handshake', 'LT. ARIA: "Outpost Zero just went dark, Ghost-7. Power up Field Radio Alpha and send the exact greeting message back to Command."', {
    problemId: 'camp-boot-1', xpReward: 85, estimatedDifficulty: 'Easy', recommendedTags: ['Standard I/O'],
  }),
  m('N00', 2, 'MAIN', 'DRILL: CRATE TALLY', 'Supply Drop Total', 'SGT. KNOX: "Two emergency supply crates just hit the landing zone—add both counts together so we know what we have before moving out."', {
    problemId: 'camp-boot-2', xpReward: 85, estimatedDifficulty: 'Easy', recommendedTags: ['Arithmetic'],
  }),
  m('N00', 3, 'MAIN', 'DRILL: TOP THREAT', 'Fastest Radar Contact', 'CPT. VANCE: "Three enemy tracks are rushing in from the north—call out the single highest speed reading right away."', {
    problemId: 'camp-boot-3', xpReward: 95, estimatedDifficulty: 'Easy', recommendedTags: ['Conditionals'],
  }),
  m('N00', 4, 'MAIN', 'DRILL: GUARD COUNT', 'Outpost Roll Call', 'SGT. KNOX: "Check every guard post from 1 up to N and add them all together to confirm our full perimeter headcount."', {
    problemId: 'camp-boot-4', xpReward: 95, estimatedDifficulty: 'Easy', recommendedTags: ['Loops'],
  }),
  m('N00', 5, 'SIDE', 'RECON: SIGNAL PEAK', 'Highest Signal Spike', 'LT. ARIA: "Kane\'s blackout blast filled the feed with negative noise—find the single highest signal reading in the entire log."', {
    problemId: 'wf-boot-max-signal', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Array', 'Loops'],
  }),
  m('N00', 6, 'SIDE', 'RECON: SOS SIGNAL', 'Distress Letter Count', 'LT. ARIA: "Survivors from Bravo Squad are tapping distress letters through the static—count how many times our target letter shows up in the message."', {
    problemId: 'wf-boot-char-freq', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['String', 'Loops'],
  }),
  m('N00', 7, 'BOSS', 'BOSS: BACKWARD CODE', 'Flipped Radio Code', 'CPT. VANCE: "Kane sent a mocking coded message straight to our channel—reverse the text to read it clean, then we march for the northern border."', {
    problemId: 'camp-boot-5', isBossHidden: true, xpReward: 165, estimatedDifficulty: 'Easy', recommendedTags: ['Strings'],
  }),

  // ==================== N01: VANGUARD MATH & PRIMES ====================
  m('N01', 1, 'MAIN', 'OP: EVEN OR ODD', 'Border Signal Split', 'LT. ARIA: "The outer border fence splits incoming radar signals down two wires—mark each number as EVEN or ODD before the gate alarm trips."', {
    problemId: 'camp-nt-1', xpReward: 95, estimatedDifficulty: 'Easy', recommendedTags: ['Math'],
  }),
  m('N01', 2, 'MAIN', 'OP: TAIL DIGIT', 'Last Digit Lock', 'LT. ARIA: "We only need the very last digit stamped on Kane\'s border ID numbers—pull that single digit and ignore the rest."', {
    problemId: 'camp-nt-2', xpReward: 95, estimatedDifficulty: 'Easy', recommendedTags: ['Math'],
  }),
  m('N01', 3, 'MAIN', 'OP: CODE TOTAL', 'Bomb Code Digit Check', 'SGT. KNOX: "Fake arming codes fail a simple digit check—add up every single digit in the number before we touch the wiring."', {
    problemId: 'camp-nt-3', xpReward: 100, estimatedDifficulty: 'Easy', recommendedTags: ['Math'],
  }),
  m('N01', 4, 'MAIN', 'OP: MIRROR DIAL', 'Mirror Vault Passcode', 'LT. ARIA: "Kane\'s outer blast door only opens for mirror passcodes—check if the number reads the exact same forward and backward."', {
    problemId: 'wf-palindrome-num', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Math'],
  }),
  m('N01', 5, 'MAIN', 'OP: SIGNAL SYNC', 'Border Frequency Sync', 'CPT. VANCE: "Find the smallest and largest signal numbers on the border wire, then give us the biggest number that divides both of them evenly."', {
    problemId: 'wf-array-gcd', xpReward: 115, estimatedDifficulty: 'Easy', recommendedTags: ['Number Theory'],
  }),
  m('N01', 6, 'SIDE', 'RECON: TWIN CLOCKS', 'Satellite Clock Sync', 'SGT. KNOX: "Two satellite clocks are drifting apart—find the largest number that divides both of their cycle counts evenly before we lose the link."', {
    problemId: 'camp-nt-5', xpReward: 120, estimatedDifficulty: 'Easy', recommendedTags: ['Number Theory'],
  }),
  m('N01', 7, 'SIDE', 'RECON: HIDDEN FACTOR', 'Vault Key Factor Hunt', 'LT. ARIA: "Clever trap from Kane: the override key is the Kth smallest factor that divides N evenly—and checking slowly one by one will wake the turrets."', {
    problemId: 'wf-kth-factor', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Number Theory'],
  }),
  m('N01', 8, 'SIDE', 'RECON: ZERO TRAIL', 'Giant Product Zeros', 'VIKTOR KANE [INTERCEPT]: "Try multiplying out N factorial directly and your field laptop will fry, Ghost-7. Just tell me how many zeros sit at the very end."', {
    problemId: 'wf-trailing-zeros', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Math'],
  }),
  m('N01', 9, 'SIDE', 'RECON: CLEAN KEY', 'Fake Key Check', 'LT. ARIA: "Real allied keys only break down into factors of 2, 3, and 5—check whether this key is genuine or a fake Kane slipped into our deck."', {
    problemId: 'wf-ugly-number', xpReward: 130, estimatedDifficulty: 'Easy', recommendedTags: ['Math'],
  }),
  m('N01', 10, 'SIDE', 'RECON: GHOST SIGNAL', 'Hidden Prime Decoy', 'CPT. VANCE: "Keep their listening posts busy—send back any prime number inside our safe range so the breach team can slip past unseen."', {
    problemId: 'camp-nt-6', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Number Theory'],
  }),
  m('N01', 11, 'BOSS', 'BOSS: OBSIDIAN SEAL', 'Obsidian Border Seal', 'VIKTOR KANE [INTERCEPT]: "One prime lock guards my northern wall, Ghost-7. Tell me if this number is truly prime before the guard turrets spin up."', {
    problemId: 'camp-nt-4', isBossHidden: true, xpReward: 260, estimatedDifficulty: 'Medium', recommendedTags: ['Number Theory'],
  }),

  // ==================== N02: VANGUARD ARRAYS & CADENCE ====================
  m('N02', 1, 'MAIN', 'OP: PEAK SURGE', 'Peak Radiation Surge', 'SGT. KNOX: "We\'re inside Bunker One, and radiation readings are swinging wildly from negative to positive. Find the nonstop stretch with the highest total."', {
    problemId: 'wf-max-subarray', xpReward: 120, estimatedDifficulty: 'Medium', recommendedTags: ['Arrays'],
  }),
  m('N02', 2, 'MAIN', 'OP: SILENT RELAY', 'Silent Turret Line', 'LT. ARIA: "Each turret station needs the product of every OTHER station\'s reading on the line—and using division anywhere triggers a bunker lockdown."', {
    problemId: 'wf-prod-except-self', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Arrays', 'Prefix'],
  }),
  m('N02', 3, 'MAIN', 'OP: MAJORITY VOTE', 'Main Control Channel', 'CPT. VANCE: "One control channel holds more than half of Bunker One\'s receivers—find which channel it is using almost no extra memory."', {
    problemId: 'wf-majority-elem', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Arrays'],
  }),
  m('N02', 4, 'SIDE', 'RECON: ROGUE BANDS', 'Rogue Channel Sweep', 'LT. ARIA: "Enemy drones are hijacking multiple radio bands—find every channel that appears more than a third of the time across the grid."', {
    problemId: 'wf-majority-n3', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Arrays'],
  }),
  m('N02', 5, 'BOSS', 'BOSS: VAULT SPIRAL', 'Bunker Vault Spiral', 'CPT. VANCE: "Bunker One\'s vault memory reads from the outer border inward—collect every room code in the grid by circling clockwise toward the center."', {
    problemId: 'wf-spiral-matrix', isBossHidden: true, xpReward: 320, estimatedDifficulty: 'Medium', recommendedTags: ['Matrices', 'Simulation'],
  }),

  // ==================== N03: SCOUT HASHING & PREFIX ====================
  m('N03', 1, 'MAIN', 'OP: CALLSIGN CHECK', 'Scrambled Callsign Check', 'LT. ARIA: "Kane\'s team scrambled the letters in our squad callsigns—check if these two messages contain the exact same letters in any order."', {
    problemId: 'wf-valid-anagram', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Hash Table', 'String'],
  }),
  m('N03', 2, 'MAIN', 'OP: DROP-ZONE PAIR', 'Landing Zone Pair', 'CPT. VANCE: "Two beacon positions unlock Bravo Squad\'s rescue landing zone—return the two positions whose values add up to our target number."', {
    problemId: 'prob-1', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Hash Table'],
  }),
  m('N03', 3, 'MAIN', 'OP: ENERGY COUNT', 'Target Energy Count', 'LT. ARIA: "Power readings can drop below zero too—count how many continuous stretches in this log add up to our exact target K."', {
    problemId: 'wf-subarray-sum-k', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Prefix Sum', 'Hash Table'],
  }),
  m('N03', 4, 'SIDE', 'RECON: FIRST CLEAN', 'First Real Letter', 'SGT. KNOX: "Kane\'s decoy bots repeat every fake symbol—find the position of the very first character in the message that never appears again."', {
    problemId: 'wf-first-unique-char', xpReward: 120, estimatedDifficulty: 'Easy', recommendedTags: ['Hash Table'],
  }),
  m('N03', 5, 'BOSS', 'BOSS: EVEN SIGNAL', 'Balanced Binary Lock', 'VIKTOR KANE [INTERCEPT]: "Zeros and ones are flooding your screen, Ghost-7. Find the longest unbroken stretch that has the exact same number of zeros and ones."', {
    problemId: 'wf-contiguous-binary-subarray', isBossHidden: true, xpReward: 330, estimatedDifficulty: 'Medium', recommendedTags: ['Prefix Sum', 'Hash Table'],
  }),

  // ==================== N04: STRIKER TWO POINTERS ====================
  m('N04', 1, 'MAIN', 'OP: CLEAN MIRROR', 'Static-Free Mirror Check', 'LT. ARIA: "Ignore all spaces, punctuation, and letter case that Kane dumped into the header—check if the remaining letters and digits read the same forward and backward."', {
    problemId: 'wf-valid-palindrome', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Two Pointers'],
  }),
  m('N04', 2, 'MAIN', 'OP: FLOOD WALLS', 'Floodgate Wall Hold', 'SGT. KNOX: "Dam breach in the lower tunnel! Pick the two flood walls that can trap the most water between them before our gear gets washed away."', {
    problemId: 'wf-container-water', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Two Pointers', 'Greedy'],
  }),
  m('N04', 3, 'MAIN', 'OP: ALERT SORT', 'Three-Level Alert Sort', 'CPT. VANCE: "Green, yellow, and red alert codes (0, 1, and 2) are all mixed up on the board—group them in order from low to high right inside the same list in one pass."', {
    problemId: 'wf-sort-colors', xpReward: 125, estimatedDifficulty: 'Medium', recommendedTags: ['Two Pointers'],
  }),
  m('N04', 4, 'SIDE', 'RECON: JAMMER TRIO', 'Anti-Jammer Trio', 'LT. ARIA: "Three anti-jammer signals combined can shut down Kane\'s drone block—pick the three numbers whose sum gets as close to our target as possible."', {
    problemId: 'wf-three-sum-closest', xpReward: 150, estimatedDifficulty: 'Medium', recommendedTags: ['Two Pointers', 'Sorting'],
  }),
  m('N04', 5, 'BOSS', 'BOSS: TRENCH FLOOD', 'Flooded Trench Basin', 'SGT. KNOX: "Storm water is pooling in every dip between the concrete ridges—figure out the exact total amount of water trapped across the whole trench."', {
    problemId: 'prob-6', isBossHidden: true, xpReward: 380, estimatedDifficulty: 'Hard', recommendedTags: ['Two Pointers'],
  }),

  // ==================== N05: TRACKER SLIDING WINDOW ====================
  m('N05', 1, 'MAIN', 'OP: CLEAN STRETCH', 'Repeat-Free Signal Burst', 'LT. ARIA: "Kane\'s command stream never stops—find the length of the longest unbroken stretch of letters with no repeated characters."', {
    problemId: 'prob-3', xpReward: 125, estimatedDifficulty: 'Medium', recommendedTags: ['Sliding Window'],
  }),
  m('N05', 2, 'MAIN', 'OP: SIGNAL SWAP', 'Channel Override Stretch', 'CPT. VANCE: "Our jammer only has enough juice to overwrite at most K letters—make the longest possible unbroken run of one matching letter."', {
    problemId: 'wf-char-replacement', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Sliding Window'],
  }),
  m('N05', 3, 'GATED', 'JOINT: RIDGE SWEEP', 'Moving Ridge Peak', 'CPT. VANCE: "Joint mission with Sentinel—as a radar frame of width K slides across the ridge one step at a time, record the highest threat number inside every view."', {
    problemId: 'wf-sliding-window-max', requiredSectors: ['N06'], xpReward: 255, estimatedDifficulty: 'Hard', recommendedTags: ['Sliding Window', 'Monotonic Deque'],
  }),
  m('N05', 4, 'BOSS', 'BOSS: SHORTEST CATCH', 'Tightest Code Catch', 'VIKTOR KANE [INTERCEPT]: "Every letter of your override key is hiding inside that broadcast, Ghost-7—cut out the shortest unbroken slice that contains all of them."', {
    problemId: 'wf-min-window-sub', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Hard', recommendedTags: ['Sliding Window', 'Hash Map'],
  }),

  // ==================== N06: SENTINEL STACKS & MONOTONIC ====================
  m('N06', 1, 'MAIN', 'OP: AIRLOCK SEALS', 'Blast-Door Lock Check', 'SGT. KNOX: "Check every nested airlock latch in this sequence—if even one door closes out of order, the whole reactor deck loses pressure."', {
    problemId: 'prob-2', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Stack'],
  }),
  m('N06', 2, 'MAIN', 'OP: REVERSE CALC', 'Reverse Math Fire Control', 'LT. ARIA: "Our cannon controls arrived with each math operator written right after its two numbers—work out the final whole-number result before the barrel locks."', {
    problemId: 'wf-eval-rpn', xpReward: 125, estimatedDifficulty: 'Medium', recommendedTags: ['Stack'],
  }),
  m('N06', 3, 'MAIN', 'OP: HEAT SPIKE', 'Reactor Heat Forecast', 'SGT. KNOX: "Reactor cooling is failing—for each day\'s heat reading, tell us how many days we have to wait until a hotter reading hits."', {
    problemId: 'wf-daily-temps', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Monotonic Stack'],
  }),
  m('N06', 4, 'SIDE', 'RECON: DRONE CRASH', 'Midair Drone Collision', 'LT. ARIA: "Two waves of armored drones are flying straight toward each other down the launch tunnel—predict which drones survive the crashes."', {
    problemId: 'wf-asteroid-collision', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Stack'],
  }),
  m('N06', 5, 'BOSS', 'BOSS: ARMOR WALL', 'Citadel Wall Breach', 'VIKTOR KANE [INTERCEPT]: "My armored barrier panels stand side by side at different heights across the bay—find the biggest solid rectangular hole you can cut through them."', {
    problemId: 'wf-largest-histogram', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Hard', recommendedTags: ['Monotonic Stack'],
  }),

  // ==================== N07: COURIER LINKED LISTS ====================
  m('N07', 1, 'MAIN', 'OP: FLIP THE LINE', 'Broken Relay Reversal', 'LT. ARIA: "Kane\'s blast snapped our main line—flip this one-way chain of relay nodes backward without dropping a single link."', {
    problemId: 'prob-7', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Linked List'],
  }),
  m('N07', 2, 'MAIN', 'OP: CONVOY MERGE', 'Twin Convoy Merge', 'SGT. KNOX: "Two already-sorted supply lines just met at the dark tunnel fork—weave them together into one cleanly ordered chain."', {
    problemId: 'wf-merge-two-lists', xpReward: 115, estimatedDifficulty: 'Easy', recommendedTags: ['Linked List'],
  }),
  m('N07', 3, 'MAIN', 'OP: CUT THE TAP', 'Wiretapped Relay Cut', 'CPT. VANCE: "Kane planted a wiretap exactly N steps back from the end of our line—cut that single relay out and keep the rest of the chain connected."', {
    problemId: 'wf-remove-nth-end', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Linked List', 'Two Pointers'],
  }),
  m('N07', 4, 'GATED', 'JOINT: MULTI-LINE MERGE', 'Multi-Line Relay Merge', 'CPT. VANCE: "Joint mission with Gunner—K separate sorted scout lines just hit our hub at the same time. Combine every node into one sorted chain."', {
    problemId: 'wf-merge-k-lists', requiredSectors: ['N17'], xpReward: 265, estimatedDifficulty: 'Hard', recommendedTags: ['Linked List', 'Heap'],
  }),
  m('N07', 5, 'BOSS', 'BOSS: SQUAD FLIP', 'Squad Group Reversal', 'VIKTOR KANE [INTERCEPT]: "Reverse every full group of K relay nodes in the chain, Ghost-7—and leave any smaller leftover group at the tail untouched."', {
    problemId: 'wf-reverse-k-group', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Hard', recommendedTags: ['Linked List'],
  }),

  // ==================== N08: MARSHAL SORTING & INTERVALS ====================
  m('N08', 1, 'MAIN', 'OP: FLIGHT LANES', 'Airspace Lane Cleanup', 'SGT. KNOX: "Scout flight times are overlapping all over radar—combine any overlapping time windows into clean, separate air corridors."', {
    problemId: 'wf-merge-intervals', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Sorting', 'Intervals'],
  }),
  m('N08', 2, 'MAIN', 'OP: RESCUE SLOT', 'Rescue Chopper Slot', 'CPT. VANCE: "A rescue chopper is coming in under heavy fire—slot its flight window into our sorted schedule and merge any overlapping times."', {
    problemId: 'wf-insert-interval', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Sorting', 'Intervals'],
  }),
  m('N08', 3, 'GATED', 'JOINT: HEAVY THREAT', 'Top Missile Weight', 'SGT. KNOX: "Joint mission with Gunner—pick out the Kth heaviest incoming missile from all this radar clutter before it hits."', {
    problemId: 'wf-kth-largest', requiredSectors: ['N17'], xpReward: 230, estimatedDifficulty: 'Medium', recommendedTags: ['Heap', 'Order Stats'],
  }),
  m('N08', 4, 'BOSS', 'BOSS: CLEAR SKIES', 'Crowded Sky Cutoff', 'CPT. VANCE: "The sky is way too crowded—cancel the fewest flights possible so none of the remaining ones overlap."', {
    problemId: 'wf-non-overlap-intervals', isBossHidden: true, xpReward: 340, estimatedDifficulty: 'Medium', recommendedTags: ['Intervals', 'Greedy'],
  }),

  // ==================== N09: TACTICIAN RECURSION & D&C ====================
  m('N09', 1, 'MAIN', 'OP: GATE PULSE', 'Outer-Gate Pulse Sync', 'LT. ARIA: "Each outer-gate power pulse equals the sum of the two pulses before it—find pulse number N so we can time our breach charge."', {
    problemId: 'wf-fibonacci', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Recursion'],
  }),
  m('N09', 2, 'MAIN', 'OP: POWER BOOST', 'Firewall Power Boost', 'SGT. KNOX: "IronCore\'s outer firewall throws huge powers into the billions—calculate x raised to the Nth power fast before the breaker resets."', {
    problemId: 'wf-pow-xn', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Divide & Conquer', 'Math'],
  }),
  m('N09', 3, 'MAIN', 'OP: SAFE REMAINDER', 'Relay Lock Remainder', 'LT. ARIA: "Raise Kane\'s signal base to a massive power and give us only the remainder after dividing by his lock number—don\'t let the numbers overflow."', {
    problemId: 'wf-modular-power', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Exponentiation'],
  }),
  m('N09', 4, 'BOSS', 'BOSS: RADAR SCRAMBLE', 'Scrambled Radar Check', 'GHOST-7: "Act I ends at this blast door—count every pair of radar readings that are out of order so we can clear the static and storm Fortress IronCore."', {
    problemId: 'wf-count-inversions', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Hard', recommendedTags: ['Divide & Conquer'],
  }),

  // ==================== N10: SNIPER BINARY SEARCH I ====================
  m('N10', 1, 'MAIN', 'OP: TARGET LOCK', 'Missile Rack Target Lock', 'CPT. VANCE: "We\'re inside Fortress IronCore. Find the exact position of our target code in this sorted missile rack before the alarm sounds."', {
    problemId: 'camp-bs-1', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Binary Search'],
  }),
  m('N10', 2, 'MAIN', 'OP: SIGNAL SPAN', 'Repeated Signal Span', 'LT. ARIA: "The same target code appears several times in a row in this sorted list—find both the very first and very last position where it shows up."', {
    problemId: 'wf-search-range', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Search'],
  }),
  m('N10', 3, 'MAIN', 'OP: SPINNING DIAL', 'Shifted Missile Dial', 'SGT. KNOX: "Kane\'s crew took our sorted targeting dial and spun it off zero—track down our target number before the silo hatch slams shut."', {
    problemId: 'wf-rotated-bs', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Search'],
  }),
  m('N10', 4, 'BOSS', 'BOSS: RIDGE PEAK', 'Iron Ridge High Point', 'CPT. VANCE: "Thick smoke covers the iron ridge—spot any high point taller than the ground on both sides of it, without walking the entire ridge one step at a time."', {
    problemId: 'wf-find-peak-elem', isBossHidden: true, xpReward: 320, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Search'],
  }),

  // ==================== N11: BALLISTIC BINARY SEARCH II ====================
  m('N11', 1, 'MAIN', 'OP: BATTERY DRAIN', 'Backup Battery Drain', 'LT. ARIA: "We have H hours to drain every backup battery pack—find the slowest steady hourly drain speed that still finishes before Kane\'s timer hits zero."', {
    problemId: 'wf-koko-bananas', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Search on Answer'],
  }),
  m('N11', 2, 'MAIN', 'OP: TRUCK LOAD', 'Armored Truck Capacity', 'SGT. KNOX: "Supply crates have to ship in exact order over D days—find the smallest truck weight limit that can still haul every crate on time."', {
    problemId: 'wf-ship-capacity', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Search on Answer'],
  }),
  m('N11', 3, 'SIDE', 'RECON: FIRING TABLE', 'Giant Firing Table', 'LT. ARIA: "This giant m-by-n multiplication grid is way too huge to build in memory—find its Kth smallest number fast."', {
    problemId: 'wf-kth-mult-table', xpReward: 175, estimatedDifficulty: 'Hard', recommendedTags: ['Parametric Search'],
  }),
  m('N11', 4, 'BOSS', 'BOSS: CONVOY SPLIT', 'Heaviest Squad Cap', 'VIKTOR KANE [INTERCEPT]: "Split your supply line into K side-by-side groups, Ghost-7—how low can you keep the heaviest group\'s total weight?"', {
    problemId: 'wf-split-array-largest', isBossHidden: true, xpReward: 400, estimatedDifficulty: 'Hard', recommendedTags: ['Parametric Search'],
  }),

  // ==================== N12: CIPHER BITWISE OPS I ====================
  m('N12', 1, 'MAIN', 'OP: SWITCH COUNT', 'Active Switch Counter', 'LT. ARIA: "Check this 32-bit hardware switch code and count how many of its binary bits are turned on (equal to 1)."', {
    problemId: 'wf-hamming-weight', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Bit Manipulation'],
  }),
  m('N12', 2, 'MAIN', 'OP: LONE SPY', 'Hidden Lone Beacon', 'CPT. VANCE: "Every friendly soldier\'s ID shows up in a matching pair—find the one lone spy ID that only appears once."', {
    problemId: 'wf-single-number', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Bit Manipulation'],
  }),
  m('N12', 3, 'SIDE', 'RECON: BIT TABLE', 'Switch Count Table', 'LT. ARIA: "Build a list showing how many 1-bits appear in every number from 0 up to N—and do it fast without recounting from scratch each time."', {
    problemId: 'wf-counting-bits', xpReward: 125, estimatedDifficulty: 'Easy', recommendedTags: ['Bit Manipulation', 'DP'],
  }),
  m('N12', 4, 'BOSS', 'BOSS: TRIPLE DECOY', 'Triple Signal Intruder', 'VIKTOR KANE [INTERCEPT]: "Every friendly decoy now sends its ID three times, Ghost-7—expose the one rogue signal that only showed up once."', {
    problemId: 'wf-single-number-two', isBossHidden: true, xpReward: 340, estimatedDifficulty: 'Medium', recommendedTags: ['Bit Manipulation'],
  }),

  // ==================== N13: ENIGMA BITMASKS & RANGES II ====================
  m('N13', 1, 'MAIN', 'OP: WIDE BIT LOCK', 'Wide Range Bit Lock', 'LT. ARIA: "Up to two billion beacon IDs sit in a row from left to right—find the combined bitwise AND of every single number in that range without looping through them all."', {
    problemId: 'wf-range-bit-and', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Bitmasks', 'Prefix Bits'],
  }),
  m('N13', 2, 'MAIN', 'OP: SHUTDOWN RING', 'Last Relay Standing', 'SGT. KNOX: "Kane\'s defense ring shuts down every Kth relay in a circle until only one is left—predict which relay survives to the end."', {
    problemId: 'wf-josephus-ring', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Bitmasks', 'Recurrence'],
  }),
  m('N13', 3, 'BOSS', 'BOSS: TWIN SPIES', 'Twin Rogue Beacons', 'LT. ARIA: "Two enemy beacons slipped into our paired radio traffic—every friendly ID appears twice, so find both lone enemy IDs."', {
    problemId: 'wf-single-number-three', isBossHidden: true, xpReward: 360, estimatedDifficulty: 'Medium', recommendedTags: ['Bitmasks', 'XOR'],
  }),

  // ==================== N14: RAIDER BACKTRACKING ====================
  m('N14', 1, 'MAIN', 'OP: CHARGE MIX', 'Breach Charge Mix', 'SGT. KNOX: "Each explosive pack can only be used once—count how many different groups of packs add up to our exact breach target."', {
    problemId: 'wf-count-subsets-target', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Backtracking'],
  }),
  m('N14', 2, 'MAIN', 'OP: OPEN ARMORY', 'Reusable Pack Combos', 'CPT. VANCE: "We can reuse the same ammo pack sizes as many times as we want on this deck—count every unique combination that adds up to our target load."', {
    problemId: 'wf-combination-sum-ways', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Backtracking'],
  }),
  m('N14', 3, 'SIDE', 'RECON: FLOOR CODE', 'Bunker Floor Password', 'LT. ARIA: "Trace a path of neighboring bunker floor tiles that spells out our bypass password—and never step on the same tile twice."', {
    problemId: 'wf-word-search-grid', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Backtracking', 'Grid DFS'],
  }),
  m('N14', 4, 'BOSS', 'BOSS: TURRET GRID', 'Crossfire Turret Board', 'VIKTOR KANE [INTERCEPT]: "Place N sentry turrets on my N-by-N board so no two share a row, column, or diagonal line of fire—how many safe layouts exist?"', {
    problemId: 'wf-n-queens-count', isBossHidden: true, xpReward: 410, estimatedDifficulty: 'Hard', recommendedTags: ['Backtracking', 'Pruning'],
  }),

  // ==================== N15: RECON BINARY TREES ====================
  m('N15', 1, 'MAIN', 'OP: DRONE SWEEP', 'Command Tree Drone Sweep', 'LT. ARIA: "Fly our mini-drone through IronCore\'s branching relay tree and report every station in left, center, then right order."', {
    problemId: 'prob-8', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Binary Tree', 'DFS'],
  }),
  m('N15', 2, 'MAIN', 'OP: SHAFT DEPTH', 'Deepest Command Branch', 'CPT. VANCE: "Before we drop down the command shaft, measure the longest path from the top hub down to the deepest bottom station."', {
    problemId: 'wf-max-depth-tree', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Binary Tree', 'DFS'],
  }),
  m('N15', 3, 'MAIN', 'OP: FARTHEST LINK', 'Widest Relay Span', 'LT. ARIA: "Signal lag is worst between the two farthest hubs in the tree—find the longest number of links connecting any two stations."', {
    problemId: 'wf-tree-diameter', xpReward: 125, estimatedDifficulty: 'Easy', recommendedTags: ['Binary Tree'],
  }),
  m('N15', 4, 'BOSS', 'BOSS: POWER SURGE', 'Hottest Relay Power Path', 'VIKTOR KANE [INTERCEPT]: "Power surges can jump from any station to any other through connected links—find the single continuous path in my command tree with the highest total power."', {
    problemId: 'wf-tree-max-path-sum', isBossHidden: true, xpReward: 410, estimatedDifficulty: 'Hard', recommendedTags: ['Binary Tree', 'DFS'],
  }),

  // ==================== N16: ARBITER SEARCH TREES ====================
  m('N16', 1, 'MAIN', 'OP: VAULT CHECK', 'Ordered Vault Check', 'LT. ARIA: "Kane hid tampered keys deep inside the vault tree to fool quick checks—verify that every single branch obeys the full left-smaller, right-bigger rule."', {
    problemId: 'wf-validate-bst', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['BST'],
  }),
  m('N16', 2, 'MAIN', 'OP: VAULT KEY', 'Ranked Launch Key', 'CPT. VANCE: "Reach into IronCore\'s sorted security tree and pull out the exact Kth smallest launch key."', {
    problemId: 'wf-kth-smallest-bst', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['BST', 'Inorder'],
  }),
  m('N16', 3, 'BOSS', 'BOSS: SHARED HUB', 'Shared Vault Commander', 'LT. ARIA: "Two launch keys sit in different branches of this sorted vault tree—find the lowest shared hub sitting above both of them."', {
    problemId: 'wf-bst-lca', isBossHidden: true, xpReward: 340, estimatedDifficulty: 'Medium', recommendedTags: ['BST', 'LCA'],
  }),

  // ==================== N17: GUNNER HEAPS & TOP-K ====================
  m('N17', 1, 'MAIN', 'OP: SHELL CLASH', 'Heavy Shell Clash', 'SGT. KNOX: "Keep smashing the two heaviest enemy shells together—equal weights destroy each other, otherwise the leftover difference stays in play. What weight is left at the end?"', {
    problemId: 'wf-last-stone-weight', xpReward: 115, estimatedDifficulty: 'Easy', recommendedTags: ['Heap'],
  }),
  m('N17', 2, 'MAIN', 'OP: TOP THREATS', 'Most Common Threat IDs', 'LT. ARIA: "Our radar screen is packed with repeating threat codes—pull out the K threat IDs showing up most often right now."', {
    problemId: 'wf-top-k-frequent', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Heap', 'Top-K'],
  }),
  m('N17', 3, 'SIDE', 'RECON: NEAR TARGETS', 'Closest Enemy Radar', 'SGT. KNOX: "Enemy drones are closing in from every direction—find the squared distance from our base to the Kth closest target."', {
    problemId: 'wf-k-closest-dist', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Heap'],
  }),
  m('N17', 4, 'BOSS', 'BOSS: TURRET COOL', 'Turret Cooldown Schedule', 'CPT. VANCE: "Firing the same turret type needs N turns of cooldown before it can fire again—plan the firing order that finishes every shot in the fewest total turns."', {
    problemId: 'wf-task-scheduler', isBossHidden: true, xpReward: 360, estimatedDifficulty: 'Medium', recommendedTags: ['Heap', 'Greedy'],
  }),

  // ==================== N18: QUARTERMASTER GREEDY ====================
  m('N18', 1, 'MAIN', 'OP: BROKEN BRIDGE', 'Desert Bridge Crossing', 'SGT. KNOX: "Kane rigged mines all along the desert bridge—each spot tells us the farthest forward jump we can make. Check if our convoy can reach the far end."', {
    problemId: 'wf-jump-game', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Greedy'],
  }),
  m('N18', 2, 'MAIN', 'OP: RING HIGHWAY', 'Ring Highway Fuel Loop', 'CPT. VANCE: "Pick the one fuel station on IronCore\'s circular highway where our convoy can start and drive all the way around without running out of gas."', {
    problemId: 'wf-gas-station', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Greedy'],
  }),
  m('N18', 3, 'SIDE', 'RECON: FIELD RATIONS', 'Fair Squad Rations', 'SGT. KNOX: "Every squad gets at least one ration pack, and any squad with a higher score than the squad right next to it must get more packs—what\'s the smallest total number of packs we need?"', {
    problemId: 'wf-candy-rations', xpReward: 165, estimatedDifficulty: 'Hard', recommendedTags: ['Greedy'],
  }),
  m('N18', 4, 'BOSS', 'BOSS: DESERT RUN', 'Desert Fuel Run', 'VIKTOR KANE [INTERCEPT]: "Miles of empty desert lie between your trucks and my bunker gates, Ghost-7—make it all the way across in the fewest fuel stops possible."', {
    problemId: 'wf-min-refuel-stops', isBossHidden: true, xpReward: 410, estimatedDifficulty: 'Hard', recommendedTags: ['Greedy', 'Heap'],
  }),

  // ==================== N19: CARTOGRAPHER GRAPHS I ====================
  m('N19', 1, 'MAIN', 'OP: HIDDEN POCKETS', 'Flooded Bunker Pockets', 'LT. ARIA: "Floodwater split the lower tunnels into separate enemy hideouts—count how many connected bunker pockets show up on our map grid."', {
    problemId: 'wf-num-islands', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Graphs', 'DFS/BFS'],
  }),
  m('N19', 2, 'MAIN', 'OP: VIRUS SPREAD', 'Relay Virus Spread', 'LT. ARIA: "Kane\'s computer virus is spreading outward from multiple infected relays every minute—figure out how many minutes until every clean relay goes down, or if some stay safe."', {
    problemId: 'wf-rotting-oranges', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Multi-Source BFS'],
  }),
  m('N19', 3, 'SIDE', 'RECON: TWO CHANNELS', 'Two-Channel Radio Split', 'CPT. VANCE: "Check if we can assign every radio dish to one of two channels so no two directly connected dishes share the same channel."', {
    problemId: 'wf-is-bipartite', xpReward: 150, estimatedDifficulty: 'Medium', recommendedTags: ['Graphs', 'Bipartite'],
  }),
  m('N19', 4, 'BOSS', 'BOSS: MINEFIELD RUN', 'Flooded Minefield Escape', 'SGT. KNOX: "Mines block half the tunnel grid—moving straight or diagonally across safe tiles, find the shortest path from the top-left corner to the bottom-right exit."', {
    problemId: 'wf-shortest-binary-matrix', isBossHidden: true, xpReward: 360, estimatedDifficulty: 'Medium', recommendedTags: ['BFS', 'Matrix'],
  }),

  // ==================== N20: PATHFINDER GRAPHS II ====================
  m('N20', 1, 'MAIN', 'OP: LAUNCH CHECKLIST', 'Hangar Checklist Lock', 'SGT. KNOX: "Our rescue choppers can\'t lift off until every prep task finishes in order—check if Kane hid an impossible loop in the checklist that freezes the whole hangar."', {
    problemId: 'wf-course-schedule', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Topological Sort'],
  }),
  m('N20', 2, 'MAIN', 'OP: ALERT WAVE', 'Outpost Alert Travel', 'LT. ARIA: "Every radio cable between outposts takes a different amount of time—find how long it takes for our alert from the starting base to reach every outpost."', {
    problemId: 'wf-network-delay', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Dijkstra'],
  }),
  m('N20', 3, 'GATED', 'JOINT: MOUNTAIN PASS', 'Steep Mountain Crossing', 'CPT. VANCE: "Joint mission with Ballistic—cross the jagged mountain grid from start to finish while keeping your single biggest height jump between steps as small as possible."', {
    problemId: 'wf-min-effort-path', requiredSectors: ['N11'], xpReward: 250, estimatedDifficulty: 'Medium', recommendedTags: ['Dijkstra', 'Parametric Search'],
  }),
  m('N20', 4, 'BOSS', 'BOSS: MISSILE BLOCKADE', 'Blockade Flight Path', 'VIKTOR KANE [INTERCEPT]: "My air-defense ring allows your chopper at most K stops along the way—find the lowest-cost flight route through my blockade."', {
    problemId: 'wf-cheapest-k-stops', isBossHidden: true, xpReward: 380, estimatedDifficulty: 'Medium', recommendedTags: ['Shortest Paths'],
  }),

  // ==================== N21: STRATEGIST 1D DP & LIS ====================
  m('N21', 1, 'MAIN', 'OP: LADDER CLIMB', 'Watchtower Shaft Climb', 'CPT. VANCE: "You can climb either one rung or two rungs per step—count how many different ways you can climb all the way up IronCore\'s N-rung service ladder."', {
    problemId: 'wf-climb-stairs', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['1D DP'],
  }),
  m('N21', 2, 'MAIN', 'OP: SILENT RAID', 'Alarmed Depot Raid', 'SGT. KNOX: "Side-by-side supply depots share the same tripwire alarm—grab the largest total stash of power cores without hitting two neighboring bunkers."', {
    problemId: 'wf-house-robber', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['1D DP'],
  }),
  m('N21', 3, 'GATED', 'JOINT: RISING SIGNAL', 'Rising Frequency Trail', 'LT. ARIA: "Joint mission with Ballistic—find the longest trail of readings going forward in Kane\'s log where every picked number is bigger than the one before it."', {
    problemId: 'wf-lis-length', requiredSectors: ['N11'], xpReward: 250, estimatedDifficulty: 'Medium', recommendedTags: ['DP', 'Binary Search'],
  }),
  m('N21', 4, 'BOSS', 'BOSS: LAUNCH ORDER', 'Secret Launch Digits', 'LT. ARIA: "Captured launch digits translate into letters 1 through 26, with tricky zeros mixed in—count how many valid ways we can read this coded string."', {
    problemId: 'wf-decode-ways', isBossHidden: true, xpReward: 360, estimatedDifficulty: 'Medium', recommendedTags: ['1D DP'],
  }),

  // ==================== N22: LOGISTICIAN KNAPSACK DP II ====================
  m('N22', 1, 'MAIN', 'OP: BREACH WEIGHT', 'Fewest Breach Packs', 'SGT. KNOX: "Hit the exact explosive weight needed for the vault door using the fewest charge packs possible—or report if it can\'t be done."', {
    problemId: 'wf-coin-change', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Knapsack DP'],
  }),
  m('N22', 2, 'MAIN', 'OP: CHARGE KITS', 'Unique Charge Loadouts', 'LT. ARIA: "Putting the same charge packs in a different order doesn\'t make a new kit—count how many unique combinations of packs add up to our exact target weight."', {
    problemId: 'wf-coin-change-ways', xpReward: 150, estimatedDifficulty: 'Medium', recommendedTags: ['Unbounded Knapsack'],
  }),
  m('N22', 3, 'BOSS', 'BOSS: VAULT DETONATOR', 'Vault Plus-Minus Lock', 'GHOST-7: "Put either a plus or a minus sign in front of every battery cell—count how many ways hit the target total so we can crack IronCore\'s final vault and end Act II."', {
    problemId: 'wf-target-sum-ways', isBossHidden: true, xpReward: 370, estimatedDifficulty: 'Medium', recommendedTags: ['0/1 Knapsack'],
  }),

  // ==================== N23: SIEGE 2D GRID & STRING DP ====================
  m('N23', 1, 'MAIN', 'OP: CRATER MARCH', 'Citadel Crater Routes', 'CPT. VANCE: "Act III starts now—moving only right or down across the Citadel\'s m-by-n crater map, count how many different routes lead to the main gate."', {
    problemId: 'wf-unique-paths', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['2D Grid DP'],
  }),
  m('N23', 2, 'MAIN', 'OP: SAFE CROSSING', 'Lowest-Burn Path', 'SGT. KNOX: "Every crater tile burns our armor a different amount—moving only right or down, find the route to the blast door with the lowest total heat damage."', {
    problemId: 'wf-min-path-sum', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['2D Grid DP'],
  }),
  m('N23', 3, 'SIDE', 'RECON: BURNED LOGS', 'Burned Transcript Match', 'LT. ARIA: "Two half-burned missile logs survived the blast—find the longest chain of matching letters that appear in the same order in both logs (even with gaps in between)."', {
    problemId: 'wf-lcs-length', xpReward: 150, estimatedDifficulty: 'Medium', recommendedTags: ['2D String DP'],
  }),
  m('N23', 4, 'BOSS', 'BOSS: CODE PATCH', 'Hijacked Missile Patch', 'VIKTOR KANE [INTERCEPT]: "Turn my hijacked missile code back into your clean version using the fewest letter inserts, deletes, or swaps—the countdown is running, Ghost-7."', {
    problemId: 'wf-edit-distance', isBossHidden: true, xpReward: 410, estimatedDifficulty: 'Hard', recommendedTags: ['Edit Distance'],
  }),

  // ==================== N24: OVERLORD TREE & MASK DP ====================
  m('N24', 1, 'MAIN', 'OP: MINE CHAIN', 'Sea Mine Chain Blast', 'SGT. KNOX: "Detonating a sea mine gives a blast score equal to its value times the two live mines next to it—pick the blast order that produces the biggest total shockwave."', {
    problemId: 'wf-burst-balloons', xpReward: 185, estimatedDifficulty: 'Hard', recommendedTags: ['Interval DP'],
  }),
  m('N24', 2, 'GATED', 'JOINT: VAULT TREE', 'Linked Relay Raid', 'CPT. VANCE: "Joint mission with Recon—collect the most power cores from the Citadel\'s relay tree without grabbing both a hub and a station directly wired beneath it."', {
    problemId: 'wf-house-robber-tree', requiredSectors: ['N15'], xpReward: 260, estimatedDifficulty: 'Medium', recommendedTags: ['Tree DP'],
  }),
  m('N24', 3, 'BOSS', 'BOSS: NEXUS TOUR', 'Full-Nexus Server Sweep', 'VIKTOR KANE [INTERCEPT]: "You have to tap every single server room inside my Command Nexus, Ghost-7—find the shortest path that visits them all, even if you backtrack."', {
    problemId: 'wf-shortest-visit-all', isBossHidden: true, xpReward: 440, estimatedDifficulty: 'Hard', recommendedTags: ['Bitmask DP', 'BFS'],
  }),

  // ==================== N25: ARCHITECT CACHE & DESIGN ====================
  m('N25', 1, 'MAIN', 'OP: LOWEST TRACKER', 'Instant Low-Point Tracker', 'LT. ARIA: "Sensor alerts are pouring into the core servers—build a fast tracker that lets us push, pop, peek at the top, and check the current lowest value right away."', {
    problemId: 'wf-min-stack-sim', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['System Design', 'Stack'],
  }),
  m('N25', 2, 'MAIN', 'OP: FRESH MEMORY', 'Freshness Memory Vault', 'CPT. VANCE: "Server memory is full—keep lookups instant, and whenever space runs out, kick out the item that has gone untouched the longest."', {
    problemId: 'wf-lru-cache-sim', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['System Design', 'Hash+DLL'],
  }),
  m('N25', 3, 'BOSS', 'BOSS: BUSY MEMORY', 'Busy-Key Memory Vault', 'VIKTOR KANE [INTERCEPT]: "Now kick out whichever key has been used the fewest times—breaking ties by dropping the oldest unused one—and keep every step instant."', {
    problemId: 'wf-lfu-cache-sim', isBossHidden: true, xpReward: 420, estimatedDifficulty: 'Hard', recommendedTags: ['System Design'],
  }),

  // ==================== N26: CRYPTOGRAPHER TRIES ====================
  m('N26', 1, 'MAIN', 'OP: CALLSIGN BOOK', 'Live Callsign Lookup', 'LT. ARIA: "Enemy callsigns are flooding the spire—store them on the fly so we can instantly check if a full callsign exists or if any stored callsign starts with a given pattern."', {
    problemId: 'wf-trie-prefix-sim', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Trie'],
  }),
  m('N26', 2, 'GATED', 'JOINT: KEY CLASH', 'Strongest Key Clash', 'LT. ARIA: "Joint mission with Enigma—pick the two 32-bit launch keys whose bitwise XOR gives the single biggest result."', {
    problemId: 'wf-max-xor-pair', requiredSectors: ['N13'], xpReward: 270, estimatedDifficulty: 'Medium', recommendedTags: ['Bitwise Trie'],
  }),
  m('N26', 3, 'BOSS', 'BOSS: STEP CODEWORD', 'Step-by-Step Codeword', 'CPT. VANCE: "Find the longest codeword in our list that can be built one letter at a time with every shorter starting piece also in the list—pick the earliest alphabetical one on a tie."', {
    problemId: 'wf-longest-word-trie', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Medium', recommendedTags: ['Trie', 'DFS'],
  }),

  // ==================== N27: WARDEN UNION-FIND & MST ====================
  m('N27', 1, 'MAIN', 'OP: TOWER GROUPS', 'Citadel Relay Groups', 'CPT. VANCE: "Check this connection table and count how many separate, unconnected groups of Citadel relay towers are still on the air."', {
    problemId: 'wf-num-provinces', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Union-Find'],
  }),
  m('N27', 2, 'MAIN', 'OP: LOOP WIRE', 'Extra Sabotage Wire', 'SGT. KNOX: "Kane spliced one extra cable into our tower network to form a hidden backup loop—tell us the exact extra wire to snip so the loop breaks."', {
    problemId: 'wf-redundant-connection', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Union-Find'],
  }),
  m('N27', 3, 'BOSS', 'BOSS: FIBER WEB', 'Citadel Cable Network', 'LT. ARIA: "Link every friendly Citadel tower into one connected network using the shortest possible total straight grid cable length."', {
    problemId: 'wf-min-cost-connect', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Medium', recommendedTags: ['MST', 'Union-Find'],
  }),

  // ==================== N28: INTERCEPTOR STRING MATCH ====================
  m('N28', 1, 'MAIN', 'OP: WORM HUNT', 'Hidden Worm Finder', 'LT. ARIA: "Find the very first position where Kane\'s virus code appears inside this long broadcast—without getting slowed down by repeating decoy patterns."', {
    problemId: 'wf-kmp-first-match', xpReward: 125, estimatedDifficulty: 'Easy', recommendedTags: ['KMP', 'Strings'],
  }),
  m('N28', 2, 'MAIN', 'OP: MATCHING EDGES', 'Matching Header Edges', 'LT. ARIA: "Find the longest piece (shorter than the full text) that appears at both the very start and the very end of Kane\'s lock header."', {
    problemId: 'wf-longest-happy-prefix', xpReward: 165, estimatedDifficulty: 'Hard', recommendedTags: ['KMP', 'Rolling Hash'],
  }),
  m('N28', 3, 'BOSS', 'BOSS: FRAME REPAIR', 'Broken Mirror Code', 'VIKTOR KANE [INTERCEPT]: "I chopped the front off your override code, Ghost-7—add the fewest letters possible to the front to make the whole code read the same forward and backward again."', {
    problemId: 'wf-shortest-palindrome', isBossHidden: true, xpReward: 420, estimatedDifficulty: 'Hard', recommendedTags: ['KMP'],
  }),

  // ==================== N29: RADAR SWEEP & SPEC OPS (CITADEL ZERO FINALE) ====================
  m('N29', 1, 'MAIN', 'OP: PRIME SHIELD', 'Citadel Prime Shield', 'LT. ARIA: "Full circle from the border wall—Kane scaled his prime lock up to five million! Count every prime number smaller than N before his shield seals."', {
    problemId: 'wf-count-primes', xpReward: 165, estimatedDifficulty: 'Medium', recommendedTags: ['Sieve', 'Number Theory'],
  }),
  m('N29', 2, 'MAIN', 'OP: BUSY SKIES', 'Peak Radar Channels', 'SGT. KNOX: "Every allied jet is in the air over Citadel Zero—find the highest number of flights overlapping in the sky at the exact same time."', {
    problemId: 'wf-meeting-rooms-min', xpReward: 165, estimatedDifficulty: 'Medium', recommendedTags: ['Sweep Line', 'Heap'],
  }),
  m('N29', 3, 'MAIN', 'OP: EMP BALANCE', 'EMP Core Balance', 'LT. ARIA: "Forty EMP power cells are way too many to check every group one by one—pick any subset of cells whose sum lands as close as possible to our target balance."', {
    problemId: 'wf-closest-subseq-sum', xpReward: 195, estimatedDifficulty: 'Hard', recommendedTags: ['Meet in the Middle'],
  }),
  m('N29', 4, 'BOSS', 'BOSS: CITADEL ZERO', 'Operation IronHorizon: Core Shutdown', 'GHOST-7: "This is the final push—each strike window lasts only a few days and we can hit at most one per day. Hit as many targets as possible and pull the plug on Obsidian Eclipse."', {
    problemId: 'wf-max-events-attend', isBossHidden: true, xpReward: 500, estimatedDifficulty: 'Hard', recommendedTags: ['Sweep Line', 'Heap', 'Greedy'],
  }),

  // ==================== V01 - V04: OPTIONAL BLACK-VAULT ARCHIVE ====================
  m('V01', 1, 'MAIN', 'VAULT: FIXED RADAR', 'Fast Sector Low-Point', 'LT. ARIA: "Black-Vault Drive One—this radar log never changes, but we need to answer tens of thousands of questions asking for the lowest reading in any slice right away."', {
    problemId: 'wf-sparse-table-rmq', xpReward: 175, estimatedDifficulty: 'Hard', recommendedTags: ['Sparse Table', 'Range Query'],
  }),
  m('V01', 2, 'MAIN', 'VAULT: RANK JUMP', 'Deep Chain-of-Command Jump', 'CPT. VANCE: "Kane\'s command tree runs fifty thousand ranks deep—jump straight to any soldier\'s Kth commander up the chain without climbing one step at a time."', {
    problemId: 'wf-kth-tree-ancestor', xpReward: 185, estimatedDifficulty: 'Hard', recommendedTags: ['Binary Lifting', 'Tree'],
  }),
  m('V01', 3, 'BOSS', 'BOSS: WEAK LINKS', 'Weak-Link Tunnel Check', 'SGT. KNOX: "We only get one shot per link—find every single tunnel cable whose loss breaks Kane\'s bunker network into disconnected pieces."', {
    problemId: 'wf-tarjan-bridges', isBossHidden: true, xpReward: 410, estimatedDifficulty: 'Hard', recommendedTags: ['Tarjan Bridges', 'Graph'],
  }),
  m('V02', 1, 'MAIN', 'VAULT: LIVE TOTALS', 'Live Sector Power Totals', 'SGT. KNOX: "Black-Vault Drive Two—sensor values keep changing on the fly, so update single entries fast and total up any slice from left to right without starting over."', {
    problemId: 'wf-fenwick-range-sum', xpReward: 175, estimatedDifficulty: 'Hard', recommendedTags: ['Fenwick BIT'],
  }),
  m('V02', 2, 'BOSS', 'BOSS: RIGHT-SIDE DROPS', 'Right-Side Drop Counter', 'LT. ARIA: "For every sensor reading in the log, count how many smaller readings show up to its right."', {
    problemId: 'wf-count-smaller-after', isBossHidden: true, xpReward: 420, estimatedDifficulty: 'Hard', recommendedTags: ['Fenwick BIT', 'Divide & Conquer'],
  }),
  m('V03', 1, 'MAIN', 'VAULT: BUNKER RINGS', 'Connected Bunker Groups', 'LT. ARIA: "Black-Vault Drive Three—following Kane\'s one-way tunnel map, count how many tight groups of bunkers can all reach each other and get back again."', {
    problemId: 'wf-tarjan-scc-count', xpReward: 175, estimatedDifficulty: 'Hard', recommendedTags: ['Tarjan SCC'],
  }),
  m('V03', 2, 'BOSS', 'BOSS: FLEET PAIRING', 'Pilot-to-Jet Matchup', 'CPT. VANCE: "Match as many trained pilots to compatible fighter jets as possible so no pilot flies two jets and no jet gets assigned twice."', {
    problemId: 'wf-max-bipartite-match', isBossHidden: true, xpReward: 440, estimatedDifficulty: 'Hard', recommendedTags: ['Max-Flow', 'Bipartite Matching'],
  }),
  m('V04', 1, 'MAIN', 'VAULT: BILLION STEP', 'Billion-Step Signal Pulse', 'LT. ARIA: "Black-Vault Drive Four—here N jumps into the billions, so find the Nth pulse number (remainder after dividing by 10^9 + 7) without stepping forward one count at a time."', {
    problemId: 'wf-matrix-fib-mod', xpReward: 185, estimatedDifficulty: 'Hard', recommendedTags: ['Matrix Exp'],
  }),
  m('V04', 2, 'MAIN', 'VAULT: UNIQUE PIECES', 'Unique Code Fragments', 'VIKTOR KANE [INTERCEPT]: "An archived message from my vault, Ghost-7: count every unique non-empty slice of this message in one fast pass—slow nested loops crash right here."', {
    problemId: 'wf-distinct-substrings', xpReward: 210, estimatedDifficulty: 'Hard', recommendedTags: ['Suffix Automaton'],
  }),
  m('V04', 3, 'BOSS', 'BOSS: FINAL SPLIT', 'Final Power Split', 'CPT. VANCE: "Final Black-Vault seal—divide this signal list into K side-by-side blocks so the sum of each block\'s squared total is as small as possible."', {
    problemId: 'wf-min-subarray-partition-cost', isBossHidden: true, xpReward: 500, estimatedDifficulty: 'Hard', recommendedTags: ['Divide & Conquer DP', 'CHT'],
  }),
];
