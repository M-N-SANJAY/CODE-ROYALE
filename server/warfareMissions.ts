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
  m('ARSENAL', 1, 'MAIN', 'LIVE-FIRE: TARGET PAIR', 'First Pairing Drill', 'SGT. KNOX: "Welcome to Hangar Delta, Ghost-7—smoke\'s up and safety nets are off. Find the two spots in this readout that add up to our target before the buzzer blows."', {
    problemId: 'ars-1', xpReward: 55, estimatedDifficulty: 'Easy', recommendedTags: ['Live-Fire'],
  }),
  m('ARSENAL', 2, 'MAIN', 'LIVE-FIRE: HEAT SURGE', 'Peak Surge Window', 'SGT. KNOX: "Good warm-up, now track this live engine burn before it redlines. Pick one earlier low reading and one later high reading to catch the biggest upward surge."', {
    problemId: 'ars-2', xpReward: 55, estimatedDifficulty: 'Easy', recommendedTags: ['Live-Fire'],
  }),
  m('ARSENAL', 3, 'MAIN', 'LIVE-FIRE: BEACON CHAIN', 'Unbroken Beacon Streak', 'LT. ARIA: "Knox rigged the range with scrambled enemy beacons straight off the border net. Find the longest chain of consecutive numbers rising by one before the board wipes clean."', {
    problemId: 'ars-3', xpReward: 65, estimatedDifficulty: 'Medium', recommendedTags: ['Live-Fire'],
  }),
  m('ARSENAL', 4, 'MAIN', 'LIVE-FIRE: BROKEN ROAD', 'Cratered Road Crossing', 'CPT. VANCE: "Next range lane, Ghost-7—live mortars just chewed craters straight across our supply road. Reach the far armored ramp in the fewest jumps possible before the ridge collapses."', {
    problemId: 'ars-4', xpReward: 70, estimatedDifficulty: 'Hard', recommendedTags: ['Live-Fire'],
  }),
  m('ARSENAL', 5, 'MAIN', 'LIVE-FIRE: TWIN CHOPPERS', 'Equal Cargo Split', 'SGT. KNOX: "Twin rescue choppers are idling on Pad Delta, and uneven cargo will tip them sideways. Check if these stacked supply crates can split evenly into two matching weights."', {
    problemId: 'ars-5', xpReward: 75, estimatedDifficulty: 'Hard', recommendedTags: ['Live-Fire'],
  }),
  m('ARSENAL', 6, 'MAIN', 'LIVE-FIRE: RING SURGE', 'Looping Radar Spike', 'LT. ARIA: "Final range drill—this perimeter radar sweeps in a closed ring around the hangar. Catch the strongest unbroken energy surge, even if it loops from the tail back to the start."', {
    problemId: 'ars-6', xpReward: 65, estimatedDifficulty: 'Medium', recommendedTags: ['Live-Fire'],
  }),

  // ==================== N00: RECRUIT BOOTCAMP ====================
  m('N00', 1, 'MAIN', 'DRILL: RADIO CHECK', 'Field Radio Handshake', 'LT. ARIA: "Outpost Zero just lost grid power in pitch darkness, Ghost-7! Wake Field Radio Alpha and transmit the exact handshake greeting back to Command before our backup battery dies."', {
    problemId: 'camp-boot-1', xpReward: 85, estimatedDifficulty: 'Easy', recommendedTags: ['Standard I/O'],
  }),
  m('N00', 2, 'MAIN', 'DRILL: CRATE TALLY', 'Supply Drop Total', 'SGT. KNOX: "Radio\'s alive—nice work! Command just dropped two emergency supply crates onto our foggy pad, so add both counts together fast before we haul gear into the storm."', {
    problemId: 'camp-boot-2', xpReward: 85, estimatedDifficulty: 'Easy', recommendedTags: ['Arithmetic'],
  }),
  m('N00', 3, 'MAIN', 'DRILL: TOP THREAT', 'Fastest Radar Contact', 'CPT. VANCE: "Hold the crates—three dark blips just tore onto the northern radar! Scan all three incoming scout speeds and call out the single fastest threat heading our way."', {
    problemId: 'camp-boot-3', xpReward: 95, estimatedDifficulty: 'Easy', recommendedTags: ['Conditionals'],
  }),
  m('N00', 4, 'MAIN', 'DRILL: GUARD COUNT', 'Outpost Roll Call', 'SGT. KNOX: "Drones are circling the wire, so we need every boot accounted for! Sweep guard posts 1 through N and total them up to verify our full perimeter headcount."', {
    problemId: 'camp-boot-4', xpReward: 95, estimatedDifficulty: 'Easy', recommendedTags: ['Loops'],
  }),
  m('N00', 5, 'SIDE', 'RECON: SIGNAL PEAK', 'Highest Signal Spike', 'LT. ARIA: "Quick side check—Kane\'s blackout blast flooded the dish with harsh negative static. Dig through the whole log and pull out the single highest signal spike hiding inside."', {
    problemId: 'wf-boot-max-signal', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Array', 'Loops'],
  }),
  m('N00', 6, 'SIDE', 'RECON: SOS SIGNAL', 'Distress Letter Count', 'LT. ARIA: "Wait—I\'m catching faint taps beneath the static! Bravo Squad survivors are sending a distress line, so count how many times our target letter appears in their SOS message."', {
    problemId: 'wf-boot-char-freq', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['String', 'Loops'],
  }),
  m('N00', 7, 'BOSS', 'BOSS: BACKWARD CODE', 'Flipped Radio Code', 'CPT. VANCE: "Viktor Kane just hijacked our open channel with a mocking backward message. Reverse his text to read his threat clean, then grab your rifle—we march for the border!"', {
    problemId: 'camp-boot-5', isBossHidden: true, xpReward: 165, estimatedDifficulty: 'Easy', recommendedTags: ['Strings'],
  }),

  // ==================== N01: VANGUARD MATH & PRIMES ====================
  m('N01', 1, 'MAIN', 'OP: EVEN OR ODD', 'Border Signal Split', 'LT. ARIA: "We\'ve reached the frost-crusted Northern Border Wall, Ghost-7. Kane\'s outer fence splits radar signals down two alarm wires—tag each number EVEN or ODD before the floodlights snap on."', {
    problemId: 'camp-nt-1', xpReward: 95, estimatedDifficulty: 'Easy', recommendedTags: ['Math'],
  }),
  m('N01', 2, 'MAIN', 'OP: TAIL DIGIT', 'Last Digit Lock', 'LT. ARIA: "Good, the fence stayed silent—now we\'re at the ID scanner. Ignore the long border serial numbers and strip off only the very last digit before the gate cycles."', {
    problemId: 'camp-nt-2', xpReward: 95, estimatedDifficulty: 'Easy', recommendedTags: ['Math'],
  }),
  m('N01', 3, 'MAIN', 'OP: CODE TOTAL', 'Bomb Code Digit Check', 'SGT. KNOX: "Easy there—I\'ve got wire cutters on a rigged gate charge. Fake arming codes fail a quick digit check, so add up every digit in this number before I snip."', {
    problemId: 'camp-nt-3', xpReward: 100, estimatedDifficulty: 'Easy', recommendedTags: ['Math'],
  }),
  m('N01', 4, 'MAIN', 'OP: MIRROR DIAL', 'Mirror Vault Passcode', 'LT. ARIA: "Charge disarmed, and the outer blast door is right ahead! Kane locked it with mirror passcodes—check whether this number reads the exact same forward and backward."', {
    problemId: 'wf-palindrome-num', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Math'],
  }),
  m('N01', 5, 'MAIN', 'OP: SIGNAL SYNC', 'Border Frequency Sync', 'CPT. VANCE: "Blast door\'s cracking open, but the border wire hums out of sync. Grab the smallest and largest signals on the line and find the biggest number dividing both evenly."', {
    problemId: 'wf-array-gcd', xpReward: 115, estimatedDifficulty: 'Easy', recommendedTags: ['Number Theory'],
  }),
  m('N01', 6, 'SIDE', 'RECON: TWIN CLOCKS', 'Satellite Clock Sync', 'SGT. KNOX: "Side problem overhead—two scout satellites are drifting out of step in the clouds. Find the largest number that divides both cycle counts evenly before our overhead link drops."', {
    problemId: 'camp-nt-5', xpReward: 120, estimatedDifficulty: 'Easy', recommendedTags: ['Number Theory'],
  }),
  m('N01', 7, 'SIDE', 'RECON: HIDDEN FACTOR', 'Vault Key Factor Hunt', 'LT. ARIA: "Snagged a hidden turret panel on the wall! The override key is the Kth smallest factor dividing N evenly, and checking slowly one by one will wake the guns."', {
    problemId: 'wf-kth-factor', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Number Theory'],
  }),
  m('N01', 8, 'SIDE', 'RECON: ZERO TRAIL', 'Giant Product Zeros', 'VIKTOR KANE [INTERCEPT]: "Multiply every number from 1 up to N on that field laptop and watch it melt, Ghost-7. Spare yourself the smoke—just count how many zeros sit at the end."', {
    problemId: 'wf-trailing-zeros', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Math'],
  }),
  m('N01', 9, 'SIDE', 'RECON: CLEAN KEY', 'Fake Key Check', 'LT. ARIA: "Watch this key pouch we lifted off a sentry—Kane planted fakes inside. Real allied keys break down only into factors of 2, 3, and 5, so flag the genuine ones."', {
    problemId: 'wf-ugly-number', xpReward: 130, estimatedDifficulty: 'Easy', recommendedTags: ['Math'],
  }),
  m('N01', 10, 'SIDE', 'RECON: GHOST SIGNAL', 'Hidden Prime Decoy', 'CPT. VANCE: "The breach team is crouched beneath the searchlights waiting on cover. Beam back any prime number inside our safe range to jam Kane\'s listening posts while we slip across."', {
    problemId: 'camp-nt-6', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Number Theory'],
  }),
  m('N01', 11, 'BOSS', 'BOSS: OBSIDIAN SEAL', 'Obsidian Border Seal', 'VIKTOR KANE [INTERCEPT]: "Every turret on my northern wall is spinning up, Ghost-7! One giant prime seal guards the gate—prove whether this number is truly prime before my guns open fire."', {
    problemId: 'camp-nt-4', isBossHidden: true, xpReward: 260, estimatedDifficulty: 'Medium', recommendedTags: ['Number Theory'],
  }),

  // ==================== N02: VANGUARD ARRAYS & CADENCE ====================
  m('N02', 1, 'MAIN', 'OP: PEAK SURGE', 'Peak Radiation Surge', 'SGT. KNOX: "We blasted past the border seal straight into Bunker One, and Geiger counters are screaming! Readings swing wild below and above zero—find the unbroken stretch with the highest total."', {
    problemId: 'wf-max-subarray', xpReward: 120, estimatedDifficulty: 'Medium', recommendedTags: ['Arrays'],
  }),
  m('N02', 2, 'MAIN', 'OP: SILENT RELAY', 'Silent Turret Line', 'LT. ARIA: "Bunker turrets are locking onto our footsteps down the hall! Each station needs the product of every OTHER reading on the line—and using division anywhere trips a total lockdown."', {
    problemId: 'wf-prod-except-self', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Arrays', 'Prefix'],
  }),
  m('N02', 3, 'MAIN', 'OP: MAJORITY VOTE', 'Main Control Channel', 'CPT. VANCE: "Turrets are quiet, now take the comms room! One hidden command channel owns more than half of Bunker One\'s receivers—identify it using almost no extra memory."', {
    problemId: 'wf-majority-elem', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Arrays'],
  }),
  m('N02', 4, 'SIDE', 'RECON: ROGUE BANDS', 'Rogue Channel Sweep', 'LT. ARIA: "Wait—rogue enemy drones are piggybacking onto our secondary bands! Sweep the bunker grid and catch every channel showing up more than a third of the time."', {
    problemId: 'wf-majority-n3', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Arrays'],
  }),
  m('N02', 5, 'BOSS', 'BOSS: VAULT SPIRAL', 'Bunker Vault Spiral', 'CPT. VANCE: "Bunker One\'s steel core vault is sealing behind us! Read every room code off the memory grid by spiraling clockwise from the outer wall straight to the center."', {
    problemId: 'wf-spiral-matrix', isBossHidden: true, xpReward: 320, estimatedDifficulty: 'Medium', recommendedTags: ['Matrices', 'Simulation'],
  }),

  // ==================== N03: SCOUT HASHING & PREFIX ====================
  m('N03', 1, 'MAIN', 'OP: CALLSIGN CHECK', 'Scrambled Callsign Check', 'LT. ARIA: "We pulled shredded supply logs out of Bunker One\'s vault, but Kane scrambled every squad callsign! Check if these two tangled strings hide the exact same letters in any order."', {
    problemId: 'wf-valid-anagram', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Hash Table', 'String'],
  }),
  m('N03', 2, 'MAIN', 'OP: DROP-ZONE PAIR', 'Landing Zone Pair', 'CPT. VANCE: "Callsigns verified—now find Bravo Squad\'s rescue clearing before fog rolls in. Pick the two beacon positions on this map whose values add up to our target drop code."', {
    problemId: 'prob-1', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Hash Table'],
  }),
  m('N03', 3, 'MAIN', 'OP: ENERGY COUNT', 'Target Energy Count', 'LT. ARIA: "The supply grid flickers with sudden negative drops along the power log. Count how many unbroken stretches add up to our exact target K so we can trace Kane\'s tap."', {
    problemId: 'wf-subarray-sum-k', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Prefix Sum', 'Hash Table'],
  }),
  m('N03', 4, 'MAIN', 'OP: RADAR CHAIN', 'Radar Timestamp Chain', 'LT. ARIA: "We traced Kane\'s power tap straight to an encrypted intercept log—every radar timestamp is scrambled out of order. Reconstruct the longest unbroken consecutive streak before Red Dam seals!"', {
    problemId: 'wf-longest-consec-seq', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Hash Table', 'Array'],
  }),
  m('N03', 5, 'SIDE', 'RECON: FIRST CLEAN', 'First Real Letter', 'SGT. KNOX: "Side intercept from the shredder tray—Kane\'s decoy bots repeat every fake symbol twice or more. Find the spot of the very first character that never shows up again."', {
    problemId: 'wf-first-unique-char', xpReward: 120, estimatedDifficulty: 'Easy', recommendedTags: ['Hash Table'],
  }),
  m('N03', 6, 'BOSS', 'BOSS: EVEN SIGNAL', 'Balanced Binary Lock', 'VIKTOR KANE [INTERCEPT]: "Let\'s see your precious scouts read through my wall of zeros and ones, Ghost-7! Find the longest unbroken slice holding equal zeros and ones, or Red Dam stays sealed."', {
    problemId: 'wf-contiguous-binary-subarray', isBossHidden: true, xpReward: 330, estimatedDifficulty: 'Medium', recommendedTags: ['Prefix Sum', 'Hash Table'],
  }),

  // ==================== N04: STRIKER TWO POINTERS ====================
  m('N04', 1, 'MAIN', 'OP: CLEAN MIRROR', 'Static-Free Mirror Check', 'LT. ARIA: "We\'ve reached Red Dam in pouring rain, and Kane\'s static wrecked the gate header! Strip out spaces, punctuation, and letter case, then check if the rest reads the same backward."', {
    problemId: 'wf-valid-palindrome', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Two Pointers'],
  }),
  m('N04', 2, 'MAIN', 'OP: FLOOD WALLS', 'Floodgate Wall Hold', 'SGT. KNOX: "Spillway alarms just blew—freezing water is roaring down the lower tunnel! Pick the two flood walls that trap the most water between them before our gear washes away."', {
    problemId: 'wf-container-water', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Two Pointers', 'Greedy'],
  }),
  m('N04', 3, 'MAIN', 'OP: ALERT SORT', 'Three-Level Alert Sort', 'CPT. VANCE: "The dam control board is flashing wild—green, yellow, and red alerts (0, 1, and 2) are scrambled everywhere. Group them in order from low to high inside the same list."', {
    problemId: 'wf-sort-colors', xpReward: 125, estimatedDifficulty: 'Medium', recommendedTags: ['Two Pointers'],
  }),
  m('N04', 4, 'SIDE', 'RECON: JAMMER TRIO', 'Anti-Jammer Trio', 'LT. ARIA: "Side contact—hovering jammer drones are circling the dam crest! Combine three anti-jammer signals whose total lands as close to our target frequency as possible to knock them out."', {
    problemId: 'wf-three-sum-closest', xpReward: 150, estimatedDifficulty: 'Medium', recommendedTags: ['Two Pointers', 'Sorting'],
  }),
  m('N04', 5, 'BOSS', 'BOSS: TRENCH FLOOD', 'Flooded Trench Basin', 'SGT. KNOX: "The storm just broke over Red Dam\'s concrete trench! Measure the exact total water trapped in every dip between the ridges so I can blow the right drain hatch."', {
    problemId: 'prob-6', isBossHidden: true, xpReward: 380, estimatedDifficulty: 'Hard', recommendedTags: ['Two Pointers'],
  }),

  // ==================== N05: TRACKER SLIDING WINDOW ====================
  m('N05', 1, 'MAIN', 'OP: CLEAN STRETCH', 'Repeat-Free Signal Burst', 'LT. ARIA: "Above Red Dam, Watchtower Ridge is drowning in nonstop jamming chatter. Find the length of the longest unbroken stretch of letters with zero repeated characters to clear our headset."', {
    problemId: 'prob-3', xpReward: 125, estimatedDifficulty: 'Medium', recommendedTags: ['Sliding Window'],
  }),
  m('N05', 2, 'MAIN', 'OP: SIGNAL SWAP', 'Channel Override Stretch', 'CPT. VANCE: "Our handheld jammer only has enough battery to overwrite at most K letters on the fly. Build the longest possible unbroken run of one matching letter before Kane traces us."', {
    problemId: 'wf-char-replacement', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Sliding Window'],
  }),
  m('N05', 3, 'MAIN', 'OP: CIPHER SCAN', 'Kill-Switch Cipher Window', 'LT. ARIA: "Our carrier is back up, but Kane just started blasting a hidden kill-switch down the ridge radio stream! Scan the feed for any unbroken slice carrying the scrambled letters of his signature."', {
    problemId: 'wf-permutation-in-string', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Sliding Window', 'String'],
  }),
  m('N05', 4, 'GATED', 'JOINT: RIDGE SWEEP', 'Moving Ridge Peak', 'CPT. VANCE: "Joint op—Sentinel\'s ridge deck is locked onto your feed! As our K-wide radar frame shifts across the ridge step by step, log the highest threat number inside every view."', {
    problemId: 'wf-sliding-window-max', requiredSectors: ['N06'], xpReward: 255, estimatedDifficulty: 'Hard', recommendedTags: ['Sliding Window', 'Monotonic Deque'],
  }),
  m('N05', 5, 'BOSS', 'BOSS: SHORTEST CATCH', 'Tightest Code Catch', 'VIKTOR KANE [INTERCEPT]: "Every letter of your ridge override key is buried inside my broadcast, Ghost-7. Carve out the shortest unbroken slice holding them all, or Watchtower Ridge fries your comms!"', {
    problemId: 'wf-min-window-sub', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Hard', recommendedTags: ['Sliding Window', 'Hash Map'],
  }),

  // ==================== N06: SENTINEL STACKS & MONOTONIC ====================
  m('N06', 1, 'MAIN', 'OP: AIRLOCK SEALS', 'Blast-Door Lock Check', 'SGT. KNOX: "Watchtower\'s weapon deck is locked down tight and pressure gauges are plunging! Verify every nested airlock latch in this code—one door closed out of order vents the whole room."', {
    problemId: 'prob-2', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Stack'],
  }),
  m('N06', 2, 'MAIN', 'OP: REVERSE CALC', 'Reverse Math Fire Control', 'LT. ARIA: "Airlocks held, now unjam the defense cannons! Kane scrambled the firing math so each sign trails right after its two numbers—compute the final whole-number answer before the barrel locks."', {
    problemId: 'wf-eval-rpn', xpReward: 125, estimatedDifficulty: 'Medium', recommendedTags: ['Stack'],
  }),
  m('N06', 3, 'MAIN', 'OP: HEAT SPIKE', 'Reactor Heat Forecast', 'SGT. KNOX: "Reactor cooling pipes are glowing orange right behind the weapon rack! For each day\'s heat reading, calculate how many days we wait until a hotter spike hits the deck."', {
    problemId: 'wf-daily-temps', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Monotonic Stack'],
  }),
  m('N06', 4, 'SIDE', 'RECON: DRONE CRASH', 'Midair Drone Collision', 'LT. ARIA: "Incoming side threat down the launch shaft—two waves of armored drones are screaming straight at each other! Predict which drones survive the midair crashes before we cross."', {
    problemId: 'wf-asteroid-collision', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Stack'],
  }),
  m('N06', 5, 'BOSS', 'BOSS: ARMOR WALL', 'Citadel Wall Breach', 'VIKTOR KANE [INTERCEPT]: "Jagged steel armor panels seal my entire weapon bay at uneven heights, Ghost-7. Find the biggest solid rectangular hole you can cut straight through them—if you can!"', {
    problemId: 'wf-largest-histogram', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Hard', recommendedTags: ['Monotonic Stack'],
  }),

  // ==================== N07: COURIER LINKED LISTS ====================
  m('N07', 1, 'MAIN', 'OP: FLIP THE LINE', 'Broken Relay Reversal', 'LT. ARIA: "We cut through the armor wall into pitch-black fiber tunnels, but Kane\'s blast snapped our main line! Flip this one-way relay chain backward without dropping a single link."', {
    problemId: 'prob-7', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Linked List'],
  }),
  m('N07', 2, 'MAIN', 'OP: CONVOY MERGE', 'Twin Convoy Merge', 'SGT. KNOX: "Two sorted tunnel supply lines just bumped noses at a collapsed rail fork in the dark. Weave both ordered chains together cleanly into one nonstop line before patrols pass."', {
    problemId: 'wf-merge-two-lists', xpReward: 115, estimatedDifficulty: 'Easy', recommendedTags: ['Linked List'],
  }),
  m('N07', 3, 'MAIN', 'OP: CUT THE TAP', 'Wiretapped Relay Cut', 'CPT. VANCE: "Hold up—Kane hid a silent wiretap exactly N steps back from the tail of our fiber line. Cut out that single relay and keep the rest of the cable linked."', {
    problemId: 'wf-remove-nth-end', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Linked List', 'Two Pointers'],
  }),
  m('N07', 4, 'MAIN', 'OP: LOOP TRAP', 'Endless Relay Loop', 'SGT. KNOX: "Hold the line—several of these cut tunnel cables twist right back onto an earlier junction! Scan from the start node and flag whether this relay chain loops forever or ends cleanly."', {
    problemId: 'wf-linked-list-cycle', xpReward: 120, estimatedDifficulty: 'Easy', recommendedTags: ['Linked List', 'Two Pointers'],
  }),
  m('N07', 5, 'GATED', 'JOINT: MULTI-LINE MERGE', 'Multi-Line Relay Merge', 'CPT. VANCE: "Joint op—Gunner\'s heavy hub just dumped K separate sorted scout lines onto our switchboard at once! Merge every relay together into one cleanly ordered chain before signals collide."', {
    problemId: 'wf-merge-k-lists', requiredSectors: ['N17'], xpReward: 265, estimatedDifficulty: 'Hard', recommendedTags: ['Linked List', 'Heap'],
  }),
  m('N07', 6, 'BOSS', 'BOSS: SQUAD FLIP', 'Squad Group Reversal', 'VIKTOR KANE [INTERCEPT]: "I twisted your dark-tunnel feed into scrambled bursts, Ghost-7! Reverse every full group of K relay links down the chain, and leave any smaller leftover group at the tail alone."', {
    problemId: 'wf-reverse-k-group', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Hard', recommendedTags: ['Linked List'],
  }),

  // ==================== N08: MARSHAL SORTING & INTERVALS ====================
  m('N08', 1, 'MAIN', 'OP: FLIGHT LANES', 'Airspace Lane Cleanup', 'SGT. KNOX: "We climbed out of the dark tunnels onto Sector Airspace Control, and the sky is pure chaos! Merge every overlapping scout flight window into clean, separate air lanes fast."', {
    problemId: 'wf-merge-intervals', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Sorting', 'Intervals'],
  }),
  m('N08', 2, 'MAIN', 'OP: RESCUE SLOT', 'Rescue Chopper Slot', 'CPT. VANCE: "Mayday on channel two—a rescue chopper is diving through heavy flak! Slot its flight window straight into our sorted airspace schedule and merge any overlapping times immediately."', {
    problemId: 'wf-insert-interval', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Sorting', 'Intervals'],
  }),
  m('N08', 3, 'GATED', 'JOINT: HEAVY THREAT', 'Top Missile Weight', 'SGT. KNOX: "Joint op with Gunner\'s artillery radar—missiles are streaking across the screen! Pick out the Kth heaviest incoming warhead from all this clutter before it slams the control tower."', {
    problemId: 'wf-kth-largest', requiredSectors: ['N17'], xpReward: 230, estimatedDifficulty: 'Medium', recommendedTags: ['Heap', 'Order Stats'],
  }),
  m('N08', 4, 'BOSS', 'BOSS: CLEAR SKIES', 'Crowded Sky Cutoff', 'CPT. VANCE: "Radar\'s packed solid and our assault choppers need a clear corridor to IronCore! Cancel the fewest flights possible so zero remaining windows overlap across the entire sky."', {
    problemId: 'wf-non-overlap-intervals', isBossHidden: true, xpReward: 340, estimatedDifficulty: 'Medium', recommendedTags: ['Intervals', 'Greedy'],
  }),

  // ==================== N09: TACTICIAN RECURSION & D&C ====================
  m('N09', 1, 'MAIN', 'OP: GATE PULSE', 'Outer-Gate Pulse Sync', 'LT. ARIA: "We\'ve reached the towering Outer Firewall of Fortress IronCore! Each gate power pulse equals the sum of the two pulses before it—find pulse N so Knox can time our charge."', {
    problemId: 'wf-fibonacci', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Recursion'],
  }),
  m('N09', 2, 'MAIN', 'OP: POWER BOOST', 'Firewall Power Boost', 'SGT. KNOX: "Outer breakers are roaring like jet engines—IronCore\'s firewall throws massive powers into the billions! Compute x raised to the Nth power fast before the whole grid trips reset."', {
    problemId: 'wf-pow-xn', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Divide & Conquer', 'Math'],
  }),
  m('N09', 3, 'MAIN', 'OP: SAFE REMAINDER', 'Relay Lock Remainder', 'LT. ARIA: "One lock left before the breach gate—raise Kane\'s signal base to a massive power and return only the remainder after dividing by his lock key without overflowing the deck."', {
    problemId: 'wf-modular-power', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Exponentiation'],
  }),
  m('N09', 4, 'BOSS', 'BOSS: RADAR SCRAMBLE', 'Scrambled Radar Check', 'GHOST-7: "Act I ends at this blast door—every out-of-order radar pair is jamming our lock. Count them all, wipe the static clean, and blow Fortress IronCore wide open!"', {
    problemId: 'wf-count-inversions', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Hard', recommendedTags: ['Divide & Conquer'],
  }),

  // ==================== N10: SNIPER BINARY SEARCH I ====================
  m('N10', 1, 'MAIN', 'OP: TARGET LOCK', 'Missile Rack Target Lock', 'CPT. VANCE: "Act II starts underground—we\'re inside Fortress IronCore\'s missile decks, Ghost-7. Pinpoint the exact spot of our target code in this sorted rack before bay sirens wake the garrison."', {
    problemId: 'camp-bs-1', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Binary Search'],
  }),
  m('N10', 2, 'MAIN', 'OP: SIGNAL SPAN', 'Repeated Signal Span', 'LT. ARIA: "Nice lock, but the next rack repeats the same code several times in a row! Find both the very first and very last positions where our target shows up."', {
    problemId: 'wf-search-range', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Search'],
  }),
  m('N10', 3, 'MAIN', 'OP: SPINNING DIAL', 'Shifted Missile Dial', 'SGT. KNOX: "Dirty move—Kane\'s tech crew grabbed our sorted missile dial and spun it off zero! Hunt down our target code fast before the heavy silo hatch slams shut on us."', {
    problemId: 'wf-rotated-bs', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Search'],
  }),
  m('N10', 4, 'BOSS', 'BOSS: RIDGE PEAK', 'Iron Ridge High Point', 'CPT. VANCE: "Thick smoke just swallowed IronCore\'s inner iron ridge! Spot any high point taller than the ground on both sides of it—without marching every single step down the ledge."', {
    problemId: 'wf-find-peak-elem', isBossHidden: true, xpReward: 320, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Search'],
  }),

  // ==================== N11: BALLISTIC BINARY SEARCH II ====================
  m('N11', 1, 'MAIN', 'OP: BATTERY DRAIN', 'Backup Battery Drain', 'LT. ARIA: "We made it into IronCore\'s battery bay, and Kane\'s clock is ticking! With H hours left, find the slowest steady hourly drain rate that still empties every backup pack on time."', {
    problemId: 'wf-koko-bananas', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Search on Answer'],
  }),
  m('N11', 2, 'MAIN', 'OP: TRUCK LOAD', 'Armored Truck Capacity', 'SGT. KNOX: "Batteries are dry, now move the armored convoy! Crates must roll out in exact order over D days—find the smallest truck weight limit that hauls every load on schedule."', {
    problemId: 'wf-ship-capacity', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Search on Answer'],
  }),
  m('N11', 3, 'MAIN', 'OP: BEACON GAP', 'Ridge Beacon Spacing', 'CPT. VANCE: "Convoy trucks are loaded, Ghost-7—now deploy our M signal beacons along the ridge line above the bay! Space them out to make the closest gap between any two beacons as wide as possible."', {
    problemId: 'wf-ridge-beacon-spacing', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Search on Answer', 'Sorting'],
  }),
  m('N11', 4, 'SIDE', 'RECON: FIRING TABLE', 'Giant Firing Table', 'LT. ARIA: "Side intel off an artillery console—this giant m-by-n firing multiplication grid is far too massive to build in memory. Pull out its Kth smallest number fast before logs purge."', {
    problemId: 'wf-kth-mult-table', xpReward: 175, estimatedDifficulty: 'Hard', recommendedTags: ['Parametric Search'],
  }),
  m('N11', 5, 'BOSS', 'BOSS: CONVOY SPLIT', 'Heaviest Squad Cap', 'VIKTOR KANE [INTERCEPT]: "My blast gates just trapped your convoy inside IronCore, Ghost-7! Split your supply line into K side-by-side groups—how low can you hold the heaviest group\'s total weight?"', {
    problemId: 'wf-split-array-largest', isBossHidden: true, xpReward: 400, estimatedDifficulty: 'Hard', recommendedTags: ['Parametric Search'],
  }),

  // ==================== N12: CIPHER BITWISE OPS I ====================
  m('N12', 1, 'MAIN', 'OP: SWITCH COUNT', 'Active Switch Counter', 'LT. ARIA: "Past the blast gates, we\'ve hit IronCore\'s humming hardware switch room. Scan this 32-bit board code and count how many binary switches are flipped on to 1 right now."', {
    problemId: 'wf-hamming-weight', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Bit Manipulation'],
  }),
  m('N12', 2, 'MAIN', 'OP: LONE SPY', 'Hidden Lone Beacon', 'CPT. VANCE: "Watch your backs—somebody slipped into our comms line! Every friendly soldier\'s badge appears in an exact pair, so expose the one lone spy ID showing up only once."', {
    problemId: 'wf-single-number', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Bit Manipulation'],
  }),
  m('N12', 3, 'SIDE', 'RECON: BIT TABLE', 'Switch Count Table', 'LT. ARIA: "Quick diagnostic while Knox checks the panels—build a list counting how many 1-bits sit in every number from 0 up to N, fast enough to skip starting from scratch."', {
    problemId: 'wf-counting-bits', xpReward: 125, estimatedDifficulty: 'Easy', recommendedTags: ['Bit Manipulation', 'DP'],
  }),
  m('N12', 4, 'BOSS', 'BOSS: TRIPLE DECOY', 'Triple Signal Intruder', 'VIKTOR KANE [INTERCEPT]: "Cute trick spotting pairs, Ghost-7—so now every friendly decoy echoes its ID three times over! Unmask the one rogue signal appearing just once before the vault seals."', {
    problemId: 'wf-single-number-two', isBossHidden: true, xpReward: 340, estimatedDifficulty: 'Medium', recommendedTags: ['Bit Manipulation'],
  }),

  // ==================== N13: ENIGMA BITMASKS & RANGES II ====================
  m('N13', 1, 'MAIN', 'OP: WIDE BIT LOCK', 'Wide Range Bit Lock', 'LT. ARIA: "Crimson laser grids block the corridor ahead, wired to up to two billion consecutive beacon IDs! Compute the combined bitwise AND across the whole range without looping through every number."', {
    problemId: 'wf-range-bit-and', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Bitmasks', 'Prefix Bits'],
  }),
  m('N13', 2, 'MAIN', 'OP: SHUTDOWN RING', 'Last Relay Standing', 'SGT. KNOX: "Careful—Kane\'s automated security ring kills every Kth relay around the circle until only one stays powered! Predict which final relay survives so I can clip my bypass wire."', {
    problemId: 'wf-josephus-ring', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Bitmasks', 'Recurrence'],
  }),
  m('N13', 3, 'BOSS', 'BOSS: TWIN SPIES', 'Twin Rogue Beacons', 'LT. ARIA: "Laser lockdown tripped—two hidden enemy beacons just snuck into our paired radio traffic! Every friendly ID shows up twice, so expose both lone intruders and kill these beams."', {
    problemId: 'wf-single-number-three', isBossHidden: true, xpReward: 360, estimatedDifficulty: 'Medium', recommendedTags: ['Bitmasks', 'XOR'],
  }),

  // ==================== N14: RAIDER BACKTRACKING ====================
  m('N14', 1, 'MAIN', 'OP: CHARGE MIX', 'Breach Charge Mix', 'SGT. KNOX: "Lasers are dead, and IronCore\'s inner vault door stands wide in front of us! Each breach charge can only be used once—count how many pack combinations hit our exact blast weight."', {
    problemId: 'wf-count-subsets-target', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Backtracking'],
  }),
  m('N14', 2, 'MAIN', 'OP: SQUAD ORDER', 'Squad Extraction Orders', 'CPT. VANCE: "Blast door is down, but the laser corridor beyond only accepts one operative callsign at a time! Map out every valid extraction order for our squad so every soldier deploys exactly once."', {
    problemId: 'wf-squad-permutations', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Backtracking', 'Permutations'],
  }),
  m('N14', 3, 'MAIN', 'OP: OPEN ARMORY', 'Reusable Pack Combos', 'CPT. VANCE: "Found an unlocked ammo locker on this deck where we can reuse pack sizes freely! Count every unique load combination that sums up to our exact demolition target."', {
    problemId: 'wf-combination-sum-ways', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Backtracking'],
  }),
  m('N14', 4, 'SIDE', 'RECON: FLOOR CODE', 'Bunker Floor Password', 'LT. ARIA: "Side trap under our boots—the bunker floor tiles hide our bypass code! Trace a path across neighboring tiles spelling the full password, without ever stepping on the same tile twice."', {
    problemId: 'wf-word-search-grid', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Backtracking', 'Grid DFS'],
  }),
  m('N14', 5, 'BOSS', 'BOSS: TURRET GRID', 'Crossfire Turret Board', 'VIKTOR KANE [INTERCEPT]: "Step onto my N-by-N turret deck and pray, Ghost-7! Place N sentry guns so none share a row, column, or diagonal line of fire—how many safe layouts exist?"', {
    problemId: 'wf-n-queens-count', isBossHidden: true, xpReward: 410, estimatedDifficulty: 'Hard', recommendedTags: ['Backtracking', 'Pruning'],
  }),

  // ==================== N15: RECON BINARY TREES ====================
  m('N15', 1, 'MAIN', 'OP: DRONE SWEEP', 'Command Tree Drone Sweep', 'LT. ARIA: "We cleared the turret bay and hit IronCore\'s humming server forest! Fly our micro-drone through this branching relay network and log every station in left, center, then right order."', {
    problemId: 'prob-8', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Binary Tree', 'DFS'],
  }),
  m('N15', 2, 'MAIN', 'OP: SHAFT DEPTH', 'Deepest Command Branch', 'CPT. VANCE: "Before we clip our harnesses and drop down the dark command shaft, measure the longest route from the top hub straight down to the deepest bottom relay station."', {
    problemId: 'wf-max-depth-tree', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Binary Tree', 'DFS'],
  }),
  m('N15', 3, 'MAIN', 'OP: FARTHEST LINK', 'Widest Relay Span', 'LT. ARIA: "Our radio lag is spiking hard between the two farthest rooms down here! Find the longest number of connecting links stretching between any two stations inside this relay web."', {
    problemId: 'wf-tree-diameter', xpReward: 125, estimatedDifficulty: 'Easy', recommendedTags: ['Binary Tree'],
  }),
  m('N15', 4, 'MAIN', 'OP: FLOOR SWEEP', 'Level-by-Level Shaft Scan', 'SGT. KNOX: "Before we drop ropes down the shaft, give me a clean floor-by-floor readout! Group every relay station value tier by tier from top to bottom, left to right."', {
    problemId: 'wf-tree-level-order', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Tree', 'BFS'],
  }),
  m('N15', 5, 'SIDE', 'RECON: SHARED RELAY', 'Common Relay Junction', 'CPT. VANCE: "Side intercept on two active enemy relays p and q—unlike the ordered vaults, this shaft follows no numeric sort rule. Pinpoint the deepest shared station sitting above both targets."', {
    problemId: 'wf-binary-tree-lca', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Tree', 'DFS', 'LCA'],
  }),
  m('N15', 6, 'BOSS', 'BOSS: POWER SURGE', 'Hottest Relay Power Path', 'VIKTOR KANE [INTERCEPT]: "Overload triggered—live voltage is surging wild between my connected stations, Ghost-7! Find the single unbroken power path with the highest total juice before your squad fries down there."', {
    problemId: 'wf-tree-max-path-sum', isBossHidden: true, xpReward: 410, estimatedDifficulty: 'Hard', recommendedTags: ['Binary Tree', 'DFS'],
  }),

  // ==================== N16: ARBITER SEARCH TREES ====================
  m('N16', 1, 'MAIN', 'OP: VAULT CHECK', 'Ordered Vault Check', 'LT. ARIA: "Power surge contained—now we\'re inside the ordered key-routing hub, and Kane hid tampered locks deep inside! Verify every single branch strictly follows the left-smaller, right-bigger rule."', {
    problemId: 'wf-validate-bst', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['BST'],
  }),
  m('N16', 2, 'MAIN', 'OP: VAULT KEY', 'Ranked Launch Key', 'CPT. VANCE: "Good, the routing table is clean. Reach straight into IronCore\'s sorted vault hierarchy and extract the exact Kth smallest launch key while Aria keeps the cameras looped."', {
    problemId: 'wf-kth-smallest-bst', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['BST', 'Inorder'],
  }),
  m('N16', 3, 'BOSS', 'BOSS: SHARED HUB', 'Shared Vault Commander', 'LT. ARIA: "Two matching launch keys sit split across different branches of this sorted security vault! Pinpoint the lowest shared hub sitting above both keys so we can seize total router control."', {
    problemId: 'wf-bst-lca', isBossHidden: true, xpReward: 340, estimatedDifficulty: 'Medium', recommendedTags: ['BST', 'LCA'],
  }),

  // ==================== N17: GUNNER HEAPS & TOP-K ====================
  m('N17', 1, 'MAIN', 'OP: SHELL CLASH', 'Heavy Shell Clash', 'SGT. KNOX: "Emergency sirens just lit up IronCore\'s artillery bay! Keep smashing the two heaviest live shells together—equal weights vanish, leftovers stay in play—and tell us what weight remains."', {
    problemId: 'wf-last-stone-weight', xpReward: 115, estimatedDifficulty: 'Easy', recommendedTags: ['Heap'],
  }),
  m('N17', 2, 'MAIN', 'OP: TOP THREATS', 'Most Common Threat IDs', 'LT. ARIA: "Shell racks are clear, but repeating threat alerts are burying our radar monitor! Pull out the K threat IDs flashing most frequently right now before the gun screen locks."', {
    problemId: 'wf-top-k-frequent', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Heap', 'Top-K'],
  }),
  m('N17', 3, 'SIDE', 'RECON: NEAR TARGETS', 'Closest Enemy Radar', 'SGT. KNOX: "Side warning—enemy scout drones are swarming in from every corner of the cavern! Give me the squared distance from our deck to the Kth closest incoming contact."', {
    problemId: 'wf-k-closest-dist', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Heap'],
  }),
  m('N17', 4, 'SIDE', 'RECON: LIVE MEDIAN', 'Live Threat Median Stream', 'LT. ARIA: "Side telemetry alert—artillery threat scores are streaming live into fire control! Track the exact middle threat reading on demand before Kane\'s heavy wave slams our bridge."', {
    problemId: 'wf-stream-median', xpReward: 185, estimatedDifficulty: 'Hard', recommendedTags: ['Two Heaps', 'Streaming'],
  }),
  m('N17', 5, 'BOSS', 'BOSS: TURRET COOL', 'Turret Cooldown Schedule', 'CPT. VANCE: "Heavy waves incoming, and every turret type needs N turns of cooldown before firing again! Plan the firing order that clears every target in the fewest total turns."', {
    problemId: 'wf-task-scheduler', isBossHidden: true, xpReward: 360, estimatedDifficulty: 'Medium', recommendedTags: ['Heap', 'Greedy'],
  }),

  // ==================== N18: QUARTERMASTER GREEDY ====================
  m('N18', 1, 'MAIN', 'OP: BROKEN BRIDGE', 'Desert Bridge Crossing', 'SGT. KNOX: "Mortars are tearing up IronCore\'s canyon exit bridge while our trucks gun the engines! Each spot gives our farthest forward leap—check whether the convoy can reach the far end."', {
    problemId: 'wf-jump-game', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Greedy'],
  }),
  m('N18', 2, 'MAIN', 'OP: RING HIGHWAY', 'Ring Highway Fuel Loop', 'CPT. VANCE: "Bridge cleared, now pick our fuel depot on IronCore\'s circular supply highway! Find the one station where our trucks can start and complete a full loop without running dry."', {
    problemId: 'wf-gas-station', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Greedy'],
  }),
  m('N18', 3, 'SIDE', 'RECON: FIELD RATIONS', 'Fair Squad Rations', 'SGT. KNOX: "Side stop at the supply tent—every squad needs at least one ration pack, and higher-scoring squads must beat their immediate neighbors. What\'s the smallest total pack count we need?"', {
    problemId: 'wf-candy-rations', xpReward: 165, estimatedDifficulty: 'Hard', recommendedTags: ['Greedy'],
  }),
  m('N18', 4, 'BOSS', 'BOSS: DESERT RUN', 'Desert Fuel Run', 'VIKTOR KANE [INTERCEPT]: "Miles of scorching wasteland stretch between your convoy and my inner bunker gates, Ghost-7. Cross the entire desert run in the fewest fuel stops possible—or burn out trying!"', {
    problemId: 'wf-min-refuel-stops', isBossHidden: true, xpReward: 410, estimatedDifficulty: 'Hard', recommendedTags: ['Greedy', 'Heap'],
  }),

  // ==================== N19: CARTOGRAPHER GRAPHS I ====================
  m('N19', 1, 'MAIN', 'OP: HIDDEN POCKETS', 'Flooded Bunker Pockets', 'LT. ARIA: "We\'re inside the flooded lower bunkers where Bravo Squad is pinned down! Rising water carved the cavern into separate hideouts—count how many connected bunker pockets appear on this grid."', {
    problemId: 'wf-num-islands', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Graphs', 'DFS/BFS'],
  }),
  m('N19', 2, 'MAIN', 'OP: VIRUS SPREAD', 'Relay Virus Spread', 'LT. ARIA: "Trouble—Kane\'s worm is jumping from infected relays to clean ones every minute while we search for Bravo! Find how many minutes until every relay falls, or if some survive."', {
    problemId: 'wf-rotting-oranges', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Multi-Source BFS'],
  }),
  m('N19', 3, 'SIDE', 'RECON: TWO CHANNELS', 'Two-Channel Radio Split', 'CPT. VANCE: "Side comms check before our push—test whether every bunker radio dish can split across two clean channels so no two directly wired dishes ever share the same frequency."', {
    problemId: 'wf-is-bipartite', xpReward: 150, estimatedDifficulty: 'Medium', recommendedTags: ['Graphs', 'Bipartite'],
  }),
  m('N19', 4, 'SIDE', 'RECON: DECOY TOPOLOGY', 'Decoy Relay Mirror', 'LT. ARIA: "Wait—before we run the minefield, Kane\'s scanners will lock onto any live traffic! Mirror the bunker\'s cyclic relay topology node by node into an isolated decoy web."', {
    problemId: 'wf-clone-graph', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Graphs', 'DFS/BFS', 'Hash Map'],
  }),
  m('N19', 5, 'BOSS', 'BOSS: MINEFIELD RUN', 'Flooded Minefield Escape', 'SGT. KNOX: "We found Bravo Squad, now get them out alive! Moving straight or diagonally across safe tiles through this half-mined tunnel grid, find the shortest route from top-left to bottom-right."', {
    problemId: 'wf-shortest-binary-matrix', isBossHidden: true, xpReward: 360, estimatedDifficulty: 'Medium', recommendedTags: ['BFS', 'Matrix'],
  }),

  // ==================== N20: PATHFINDER GRAPHS II ====================
  m('N20', 1, 'MAIN', 'OP: LAUNCH CHECKLIST', 'Hangar Checklist Lock', 'SGT. KNOX: "Bravo Squad is aboard our choppers in the launch tunnels, but takeoff is frozen! Check whether Kane slipped an impossible loop into the prep checklist that blocks every engine start."', {
    problemId: 'wf-course-schedule', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Topological Sort'],
  }),
  m('N20', 2, 'MAIN', 'OP: ALERT WAVE', 'Outpost Alert Travel', 'LT. ARIA: "Rotors are spinning—now blast our warning across the tunnel network! Every radio cable carries a different travel delay, so find how long our alert takes to reach every outpost."', {
    problemId: 'wf-network-delay', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Dijkstra'],
  }),
  m('N20', 3, 'GATED', 'JOINT: MOUNTAIN PASS', 'Steep Mountain Crossing', 'CPT. VANCE: "Joint op with Ballistic\'s spotters—our tunnel exit climbs a jagged rocky pass! Cross the elevation grid from start to finish while keeping your single biggest height jump as small as possible."', {
    problemId: 'wf-min-effort-path', requiredSectors: ['N11'], xpReward: 250, estimatedDifficulty: 'Medium', recommendedTags: ['Dijkstra', 'Parametric Search'],
  }),
  m('N20', 4, 'BOSS', 'BOSS: MISSILE BLOCKADE', 'Blockade Flight Path', 'VIKTOR KANE [INTERCEPT]: "My air-defense ring seals IronCore\'s launch sky, allowing your rescue bird at most K stops, Ghost-7. Find the cheapest flight path through my blockade before my missiles lock on!"', {
    problemId: 'wf-cheapest-k-stops', isBossHidden: true, xpReward: 380, estimatedDifficulty: 'Medium', recommendedTags: ['Shortest Paths'],
  }),

  // ==================== N21: STRATEGIST 1D DP & LIS ====================
  m('N21', 1, 'MAIN', 'OP: LADDER CLIMB', 'Watchtower Shaft Climb', 'CPT. VANCE: "We punched past Kane\'s blockade straight into IronCore\'s composite warhead shafts! Climbing either one rung or two rungs per step, count every distinct way up this N-rung service ladder."', {
    problemId: 'wf-climb-stairs', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['1D DP'],
  }),
  m('N21', 2, 'MAIN', 'OP: SILENT RAID', 'Alarmed Depot Raid', 'SGT. KNOX: "Quiet footsteps down here—side-by-side power depots share one linked tripwire alarm! Loot the largest total stash of power cores without hitting two neighboring bunkers in a row."', {
    problemId: 'wf-house-robber', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['1D DP'],
  }),
  m('N21', 3, 'GATED', 'JOINT: RISING SIGNAL', 'Rising Frequency Trail', 'LT. ARIA: "Joint op with Ballistic—Kane\'s telemetry log is racing past! Pull out the longest forward chain of readings where every chosen number stands strictly higher than the one before it."', {
    problemId: 'wf-lis-length', requiredSectors: ['N11'], xpReward: 250, estimatedDifficulty: 'Medium', recommendedTags: ['DP', 'Binary Search'],
  }),
  m('N21', 4, 'SIDE', 'RECON: CODE SPLIT', 'Callsign Stream Split', 'LT. ARIA: "Side intercept off the war-game console—Eclipse glued approved callsigns together with zero spaces! Verify whether the entire stream splits cleanly into words from our roster."', {
    problemId: 'wf-word-break', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['1D DP', 'Hash Table', 'String'],
  }),
  m('N21', 5, 'SIDE', 'RECON: REACTOR COOLDOWN', 'Reactor Cooldown Yield', 'SGT. KNOX: "Side surge on the orbital power grid—every cell discharge forces a mandatory reactor cooldown cycle! Time our loads and cooldowns to squeeze out the highest total power yield."', {
    problemId: 'wf-reactor-cooldown-dp', xpReward: 160, estimatedDifficulty: 'Medium', recommendedTags: ['1D DP', 'State Machine'],
  }),
  m('N21', 6, 'BOSS', 'BOSS: LAUNCH ORDER', 'Secret Launch Digits', 'LT. ARIA: "Wait—we captured IronCore\'s live launch digits, translating to letters 1 through 26 with nasty zeros mixed in! Count every valid decoding of this string before the warhead deck locks."', {
    problemId: 'wf-decode-ways', isBossHidden: true, xpReward: 360, estimatedDifficulty: 'Medium', recommendedTags: ['1D DP'],
  }),

  // ==================== N22: LOGISTICIAN KNAPSACK DP II ====================
  m('N22', 1, 'MAIN', 'OP: BREACH WEIGHT', 'Fewest Breach Packs', 'SGT. KNOX: "We\'re kneeling at IronCore\'s final inner vault with stealth charges in hand. Match the exact breach weight using the fewest explosive packs possible—or call it out if it\'s impossible."', {
    problemId: 'wf-coin-change', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Knapsack DP'],
  }),
  m('N22', 2, 'MAIN', 'OP: CHARGE KITS', 'Unique Charge Loadouts', 'LT. ARIA: "Wait—arranging the same explosive packs in a different order doesn\'t make a fresh kit. Count how many truly unique charge combinations add up to our exact target weight."', {
    problemId: 'wf-coin-change-ways', xpReward: 150, estimatedDifficulty: 'Medium', recommendedTags: ['Unbounded Knapsack'],
  }),
  m('N22', 3, 'MAIN', 'OP: CARGO BALANCE', 'Twin Chopper Cargo Split', 'SGT. KNOX: "Twin transport choppers are idling outside the breached bay! Split every salvaged supply crate into two identically weighted cargo drops before we tackle Kane\'s final vault lock."', {
    problemId: 'wf-partition-equal-subset', xpReward: 150, estimatedDifficulty: 'Medium', recommendedTags: ['0/1 Knapsack', 'Subset Sum'],
  }),
  m('N22', 4, 'BOSS', 'BOSS: VAULT DETONATOR', 'Vault Plus-Minus Lock', 'GHOST-7: "Wire a plus or minus sign onto every vault battery cell and count all paths hitting our target total. Crack IronCore\'s core, end Act II, and chase Kane to Citadel Zero!"', {
    problemId: 'wf-target-sum-ways', isBossHidden: true, xpReward: 370, estimatedDifficulty: 'Medium', recommendedTags: ['0/1 Knapsack'],
  }),

  // ==================== N23: SIEGE 2D GRID & STRING DP ====================
  m('N23', 1, 'MAIN', 'OP: CRATER MARCH', 'Citadel Crater Routes', 'CPT. VANCE: "Act III begins in the howling blizzard outside Citadel Zero! Moving only right or down across this m-by-n cratered slope, count every distinct route reaching the main gate."', {
    problemId: 'wf-unique-paths', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['2D Grid DP'],
  }),
  m('N23', 2, 'MAIN', 'OP: SAFE CROSSING', 'Lowest-Burn Path', 'SGT. KNOX: "Molten exhaust vents glow through the snow—every tile scorches our armor a different amount! Moving only right or down, plot the path to the blast door with the lowest burn."', {
    problemId: 'wf-min-path-sum', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['2D Grid DP'],
  }),
  m('N23', 3, 'MAIN', 'OP: BURNED LOGS', 'Burned Transcript Match', 'LT. ARIA: "Blast door\'s right ahead, and two half-burned launch transcripts just hit our receiver! Recover the longest matching letter chain across both logs so we can patch Kane\'s hijacked missile file."', {
    problemId: 'wf-lcs-length', xpReward: 150, estimatedDifficulty: 'Medium', recommendedTags: ['2D String DP'],
  }),
  m('N23', 4, 'BOSS', 'BOSS: CODE PATCH', 'Hijacked Missile Patch', 'VIKTOR KANE [INTERCEPT]: "The mountain countdown is roaring, Ghost-7! Patch my hijacked missile code back into your clean file using the fewest letter inserts, deletes, or swaps—if your fingers don\'t freeze first."', {
    problemId: 'wf-edit-distance', isBossHidden: true, xpReward: 410, estimatedDifficulty: 'Hard', recommendedTags: ['Edit Distance'],
  }),

  // ==================== N24: OVERLORD TREE & MASK DP ====================
  m('N24', 1, 'MAIN', 'OP: MINE CHAIN', 'Sea Mine Chain Blast', 'SGT. KNOX: "Kane mined the icy moat guarding the Citadel\'s outer towers! Blasting any mine scores its value times its two live neighbors—pick the detonation order creating the biggest total shockwave."', {
    problemId: 'wf-burst-balloons', xpReward: 185, estimatedDifficulty: 'Hard', recommendedTags: ['Interval DP'],
  }),
  m('N24', 2, 'GATED', 'JOINT: VAULT TREE', 'Linked Relay Raid', 'CPT. VANCE: "Joint op with Recon\'s spire team—drain maximum power cores off Citadel Zero\'s branching relay network without touching both a hub and any station directly wired right beneath it."', {
    problemId: 'wf-house-robber-tree', requiredSectors: ['N15'], xpReward: 260, estimatedDifficulty: 'Medium', recommendedTags: ['Tree DP'],
  }),
  m('N24', 3, 'BOSS', 'BOSS: NEXUS TOUR', 'Full-Nexus Server Sweep', 'VIKTOR KANE [INTERCEPT]: "Welcome to my Command Nexus, Ghost-7—every locked server room must be tapped! Find the shortest route touching all of them, backtracking allowed, while my blast walls close in."', {
    problemId: 'wf-shortest-visit-all', isBossHidden: true, xpReward: 440, estimatedDifficulty: 'Hard', recommendedTags: ['Bitmask DP', 'BFS'],
  }),

  // ==================== N25: ARCHITECT CACHE & DESIGN ====================
  m('N25', 1, 'MAIN', 'OP: LOWEST TRACKER', 'Instant Low-Point Tracker', 'LT. ARIA: "We\'re inside Citadel Zero\'s roaring server core, and alerts are flooding in! Build a fast tracker supporting push, pop, top peek, and instant lookup of the current lowest reading."', {
    problemId: 'wf-min-stack-sim', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['System Design', 'Stack'],
  }),
  m('N25', 2, 'MAIN', 'OP: BEACON POOL', 'Frequency-Hopping Beacon Pool', 'CPT. VANCE: "Kane\'s wide-band radar sweep is locking onto static channels! Build an instant beacon pool supporting rapid registration, revocation, and uniform random frequency selection."', {
    problemId: 'wf-randomized-set-sim', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['System Design', 'Hash+Array'],
  }),
  m('N25', 3, 'MAIN', 'OP: FRESH MEMORY', 'Freshness Memory Vault', 'CPT. VANCE: "Core memory is maxed out as Kane hammers our override! Keep every lookup instant, and whenever space runs dry, evict whichever stored key has sat untouched the longest."', {
    problemId: 'wf-lru-cache-sim', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['System Design', 'Hash+DLL'],
  }),
  m('N25', 4, 'BOSS', 'BOSS: BUSY MEMORY', 'Busy-Key Memory Vault', 'VIKTOR KANE [INTERCEPT]: "Not fast enough, Ghost-7—now my vault kicks out whichever key saw the fewest uses, dropping the oldest unused one on ties! Keep every step instant or lose the deck."', {
    problemId: 'wf-lfu-cache-sim', isBossHidden: true, xpReward: 420, estimatedDifficulty: 'Hard', recommendedTags: ['System Design'],
  }),

  // ==================== N26: CRYPTOGRAPHER TRIES ====================
  m('N26', 1, 'MAIN', 'OP: CALLSIGN BOOK', 'Live Callsign Lookup', 'LT. ARIA: "We broke into Obsidian Eclipse\'s codename spire! Store live enemy callsigns on the fly so we can instantly test whether a full callsign exists or any stored word starts with a given pattern."', {
    problemId: 'wf-trie-prefix-sim', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Trie'],
  }),
  m('N26', 2, 'GATED', 'JOINT: KEY CLASH', 'Strongest Key Clash', 'LT. ARIA: "Joint op with Enigma\'s decryption desk—two 32-bit launch keys are locked inside this spire vault! Pair the two keys whose bitwise XOR produces the single highest reading."', {
    problemId: 'wf-max-xor-pair', requiredSectors: ['N13'], xpReward: 270, estimatedDifficulty: 'Medium', recommendedTags: ['Bitwise Trie'],
  }),
  m('N26', 3, 'BOSS', 'BOSS: STEP CODEWORD', 'Step-by-Step Codeword', 'CPT. VANCE: "The codename lock is wide open! Pull out the longest codeword built one letter at a time with every shorter starting piece also listed—taking the earliest alphabetical match on ties."', {
    problemId: 'wf-longest-word-trie', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Medium', recommendedTags: ['Trie', 'DFS'],
  }),

  // ==================== N27: WARDEN UNION-FIND & MST ====================
  m('N27', 1, 'MAIN', 'OP: TOWER GROUPS', 'Citadel Relay Groups', 'CPT. VANCE: "Gale winds tore half the mountain radar net apart outside the launch spire! Read this link table and count how many separate, unconnected clusters of Citadel relay towers stay live."', {
    problemId: 'wf-num-provinces', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Union-Find'],
  }),
  m('N27', 2, 'MAIN', 'OP: LOOP WIRE', 'Extra Sabotage Wire', 'SGT. KNOX: "Watch out—Kane spliced one extra sabotage cable into our mountain towers to form a sneaky backup loop! Point out the exact redundant wire so I can snip it clean."', {
    problemId: 'wf-redundant-connection', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Union-Find'],
  }),
  m('N27', 3, 'BOSS', 'BOSS: FIBER WEB', 'Citadel Cable Network', 'LT. ARIA: "Sabotage wire\'s cut, now bring our full summit grid back online! Link every friendly Citadel tower into one connected web using the shortest possible total straight grid cable length."', {
    problemId: 'wf-min-cost-connect', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Medium', recommendedTags: ['MST', 'Union-Find'],
  }),

  // ==================== N28: INTERCEPTOR STRING MATCH ====================
  m('N28', 1, 'MAIN', 'OP: WORM HUNT', 'Hidden Worm Finder', 'LT. ARIA: "Kane is flooding the snowy airwaves with counterfeit broadcasts! Pinpoint the very first spot where his virus pattern hides inside this massive feed without stalling on repeating decoy chunks."', {
    problemId: 'wf-kmp-first-match', xpReward: 125, estimatedDifficulty: 'Easy', recommendedTags: ['KMP', 'Strings'],
  }),
  m('N28', 2, 'MAIN', 'OP: MATCHING EDGES', 'Matching Header Edges', 'LT. ARIA: "His counterfeit lock headers carry a hidden mirror seal—find the longest piece, shorter than the full string, that matches both the very start and the very end of the header."', {
    problemId: 'wf-longest-happy-prefix', xpReward: 165, estimatedDifficulty: 'Hard', recommendedTags: ['KMP', 'Rolling Hash'],
  }),
  m('N28', 3, 'BOSS', 'BOSS: FRAME REPAIR', 'Broken Mirror Code', 'VIKTOR KANE [INTERCEPT]: "I sheared the front clean off your override code right outside my launch bay, Ghost-7! Add the fewest front letters needed to make the whole code read identically backward."', {
    problemId: 'wf-shortest-palindrome', isBossHidden: true, xpReward: 420, estimatedDifficulty: 'Hard', recommendedTags: ['KMP'],
  }),

  // ==================== N29: RADAR SWEEP & SPEC OPS (CITADEL ZERO FINALE) ====================
  m('N29', 1, 'MAIN', 'OP: PRIME SHIELD', 'Citadel Prime Shield', 'LT. ARIA: "Full circle from the Northern Border Wall—Kane scaled his prime shield up to five million on the summit! Count every prime smaller than N before his blast shield locks shut."', {
    problemId: 'wf-count-primes', xpReward: 165, estimatedDifficulty: 'Medium', recommendedTags: ['Sieve', 'Number Theory'],
  }),
  m('N29', 2, 'MAIN', 'OP: BUSY SKIES', 'Peak Radar Channels', 'SGT. KNOX: "The shield\'s down and every allied jet just roared over Citadel Zero! Find the peak number of flight windows overlapping in the sky at the exact same moment before birds collide."', {
    problemId: 'wf-meeting-rooms-min', xpReward: 165, estimatedDifficulty: 'Medium', recommendedTags: ['Sweep Line', 'Heap'],
  }),
  m('N29', 3, 'MAIN', 'OP: EMP BALANCE', 'EMP Core Balance', 'LT. ARIA: "Final EMP capacitor is smoking—forty cells are far too many to test one group at a time! Pick any group whose combined charge lands closest to our exact kill-pulse target."', {
    problemId: 'wf-closest-subseq-sum', xpReward: 195, estimatedDifficulty: 'Hard', recommendedTags: ['Meet in the Middle'],
  }),
  m('N29', 4, 'BOSS', 'BOSS: CITADEL ZERO', 'Operation IronHorizon: Core Shutdown', 'GHOST-7: "This is it—Citadel Zero\'s launch array is in our sights! Each strike window lasts a few days and we get one hit per day—nail the most targets and end Obsidian Eclipse!"', {
    problemId: 'wf-max-events-attend', isBossHidden: true, xpReward: 500, estimatedDifficulty: 'Hard', recommendedTags: ['Sweep Line', 'Heap', 'Greedy'],
  }),

  // ==================== V01 - V04: OPTIONAL BLACK-VAULT ARCHIVE ====================
  m('V01', 1, 'MAIN', 'VAULT: FIXED RADAR', 'Fast Sector Low-Point', 'LT. ARIA: "Operation IronHorizon succeeded, Ghost-7, and we salvaged four encrypted Black-Vault drives from Kane\'s shattered deck! Drive One holds a fixed radar log—answer tens of thousands of lowest-reading slice queries right away."', {
    problemId: 'wf-sparse-table-rmq', xpReward: 175, estimatedDifficulty: 'Hard', recommendedTags: ['Sparse Table', 'Range Query'],
  }),
  m('V01', 2, 'MAIN', 'VAULT: RANK JUMP', 'Deep Chain-of-Command Jump', 'CPT. VANCE: "Deeper inside Drive One sits Kane\'s hidden fifty-thousand-rank command hierarchy. Jump straight to any operative\'s Kth superior up the chain without climbing slowly one rank at a time."', {
    problemId: 'wf-kth-tree-ancestor', xpReward: 185, estimatedDifficulty: 'Hard', recommendedTags: ['Binary Lifting', 'Tree'],
  }),
  m('V01', 3, 'BOSS', 'BOSS: WEAK LINKS', 'Weak-Link Tunnel Check', 'SGT. KNOX: "Drive One\'s final vault seal maps Kane\'s remaining escape tunnels—and we only get one shot per link! Expose every critical cable whose removal breaks the bunker network into disconnected halves."', {
    problemId: 'wf-tarjan-bridges', isBossHidden: true, xpReward: 410, estimatedDifficulty: 'Hard', recommendedTags: ['Tarjan Bridges', 'Graph'],
  }),
  m('V02', 1, 'MAIN', 'VAULT: LIVE TOTALS', 'Live Sector Power Totals', 'SGT. KNOX: "Cracking Black-Vault Drive Two now—unlike Drive One, these archived sensor values keep shifting live! Apply single-entry updates fast and total up any left-to-right slice without recounting from scratch."', {
    problemId: 'wf-fenwick-range-sum', xpReward: 175, estimatedDifficulty: 'Hard', recommendedTags: ['Fenwick BIT'],
  }),
  m('V02', 2, 'MAIN', 'VAULT: SUBTREE TOTALS', 'Command Subtree Power Grid', 'LT. ARIA: "Deeper in Drive Two sits Kane\'s rooted hub hierarchy! Flatten the tree into continuous slices so we can apply live power updates and total entire subtrees instantly before the vault guard trips."', {
    problemId: 'wf-euler-subtree-sum', xpReward: 195, estimatedDifficulty: 'Hard', recommendedTags: ['Euler Tour', 'Fenwick BIT', 'Segment Tree'],
  }),
  m('V02', 3, 'BOSS', 'BOSS: RIGHT-SIDE DROPS', 'Right-Side Drop Counter', 'LT. ARIA: "Drive Two\'s lockdown guard caught our tap! For every single sensor reading recorded across Kane\'s log, count how many smaller readings show up anywhere to its right before the drive self-wipes."', {
    problemId: 'wf-count-smaller-after', isBossHidden: true, xpReward: 420, estimatedDifficulty: 'Hard', recommendedTags: ['Fenwick BIT', 'Divide & Conquer'],
  }),
  m('V03', 1, 'MAIN', 'VAULT: BUNKER RINGS', 'Connected Bunker Groups', 'LT. ARIA: "Loading Black-Vault Drive Three from the wreckage—it reveals Kane\'s secret one-way bunker tunnels! Count how many tight bunker groups can all reach each other and circle right back again."', {
    problemId: 'wf-tarjan-scc-count', xpReward: 175, estimatedDifficulty: 'Hard', recommendedTags: ['Tarjan SCC'],
  }),
  m('V03', 2, 'BOSS', 'BOSS: FLEET PAIRING', 'Pilot-to-Jet Matchup', 'CPT. VANCE: "Drive Three\'s boss ledger lists Kane\'s captured stealth fleet. Pair as many allied pilots to compatible fighter jets as possible so no pilot flies twice and no jet gets double-booked."', {
    problemId: 'wf-max-bipartite-match', isBossHidden: true, xpReward: 440, estimatedDifficulty: 'Hard', recommendedTags: ['Max-Flow', 'Bipartite Matching'],
  }),
  m('V04', 1, 'MAIN', 'VAULT: BILLION STEP', 'Billion-Step Signal Pulse', 'LT. ARIA: "Last salvaged disk—Black-Vault Drive Four throws our old outer-gate pulse count straight into the billions! Compute the Nth pulse remainder after dividing by 10^9 + 7 without stepping one count at a time."', {
    problemId: 'wf-matrix-fib-mod', xpReward: 185, estimatedDifficulty: 'Hard', recommendedTags: ['Matrix Exp'],
  }),
  m('V04', 2, 'MAIN', 'VAULT: UNIQUE PIECES', 'Unique Code Fragments', 'VIKTOR KANE [INTERCEPT]: "A recorded ghost from my final archive, Ghost-7—count every unique non-empty slice hiding inside this message in one blazing pass, because slow nested loops will crash your console cold."', {
    problemId: 'wf-distinct-substrings', xpReward: 210, estimatedDifficulty: 'Hard', recommendedTags: ['Suffix Automaton'],
  }),
  m('V04', 3, 'BOSS', 'BOSS: FINAL SPLIT', 'Final Power Split', 'CPT. VANCE: "Final Black-Vault seal on Citadel Zero\'s wreckage—split this signal list into K side-by-side blocks so the sum of each block\'s squared total is as small as possible, and close Kane\'s book forever."', {
    problemId: 'wf-min-subarray-partition-cost', isBossHidden: true, xpReward: 500, estimatedDifficulty: 'Hard', recommendedTags: ['Divide & Conquer DP', 'CHT'],
  }),
];
