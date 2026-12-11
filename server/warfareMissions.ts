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
  m('ARSENAL', 1, 'MAIN', 'LIVE-FIRE: COMPLEMENT PING', 'Cold-Start Boundary Pair', 'SGT. KNOX: "Killhouse Run One, blind intel—pull the two indices hitting our target sum before power cuts out."', {
    problemId: 'ars-1', xpReward: 55, estimatedDifficulty: 'Easy', recommendedTags: ['Live-Fire'],
  }),
  m('ARSENAL', 2, 'MAIN', 'LIVE-FIRE: THERMAL REBOUND', 'Tactical Strike Rebound', 'SGT. KNOX: "One entry, one exfil—lock onto the widest upward surge across this erratic thermal readout."', {
    problemId: 'ars-2', xpReward: 55, estimatedDifficulty: 'Easy', recommendedTags: ['Live-Fire'],
  }),
  m('ARSENAL', 3, 'MAIN', 'LIVE-FIRE: BEACON CHAIN', 'Unbroken Beacon Streak', 'LT. ARIA: "Hostile beacon timestamps arrived out of order—measure the longest consecutive streak before Kane rotates keys."', {
    problemId: 'ars-3', xpReward: 65, estimatedDifficulty: 'Medium', recommendedTags: ['Live-Fire'],
  }),
  m('ARSENAL', 4, 'MAIN', 'LIVE-FIRE: JAMMED CAUSEWAY', 'Cratered Causeway Crossing', 'CPT. VANCE: "Mortars tore holes down the causeway—clear the crossing to the far ramp in the fewest leaps."', {
    problemId: 'ars-4', xpReward: 70, estimatedDifficulty: 'Hard', recommendedTags: ['Live-Fire'],
  }),
  m('ARSENAL', 5, 'MAIN', 'LIVE-FIRE: TWIN PODS', 'Extraction Pod Balance', 'SGT. KNOX: "Two extraction birds on the pad, zero imbalance tolerance—check if these crates split into two equal loads."', {
    problemId: 'ars-5', xpReward: 75, estimatedDifficulty: 'Hard', recommendedTags: ['Live-Fire'],
  }),
  m('ARSENAL', 6, 'MAIN', 'LIVE-FIRE: RING SURGE', 'Perimeter Ring Surge', 'LT. ARIA: "This perimeter radar loops full circle—catch the peak energy spike even when it wraps end to end."', {
    problemId: 'ars-6', xpReward: 65, estimatedDifficulty: 'Medium', recommendedTags: ['Live-Fire'],
  }),

  // ==================== N00: RECRUIT BOOTCAMP ====================
  m('N00', 1, 'MAIN', 'DRILL: ALPHA HANDSHAKE', 'Field Radio Handshake', 'LT. ARIA: "Outpost Zero is blacked out, Ghost-7. Fire up Radio Alpha and transmit the exact clearance phrase to Command."', {
    problemId: 'camp-boot-1', xpReward: 85, estimatedDifficulty: 'Easy', recommendedTags: ['Standard I/O'],
  }),
  m('N00', 2, 'MAIN', 'DRILL: DROP MANIFEST', 'Relay Supply Tally', 'SGT. KNOX: "Two emergency ammo crates just hit the LZ—total both manifests and confirm receipt before move-out."', {
    problemId: 'camp-boot-2', xpReward: 85, estimatedDifficulty: 'Easy', recommendedTags: ['Arithmetic'],
  }),
  m('N00', 3, 'MAIN', 'DRILL: THREAT TRIAGE', 'Priority Radar Contact', 'CPT. VANCE: "Three inbound tracks closing from the north—call out the single highest velocity reading immediately."', {
    problemId: 'camp-boot-3', xpReward: 95, estimatedDifficulty: 'Easy', recommendedTags: ['Conditionals'],
  }),
  m('N00', 4, 'MAIN', 'DRILL: SENTRY CADENCE', 'Perimeter Roll Call', 'SGT. KNOX: "Sweep every guard post from 1 through N and confirm the cumulative sentry roll call."', {
    problemId: 'camp-boot-4', xpReward: 95, estimatedDifficulty: 'Easy', recommendedTags: ['Loops'],
  }),
  m('N00', 5, 'SIDE', 'RECON: STATIC SPIKE', 'Telemetry Peak Scanner', 'LT. ARIA: "Kane\'s EMP left negative static across the feed—isolate the true highest signal spike across the full log."', {
    problemId: 'wf-boot-max-signal', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Array', 'Loops'],
  }),
  m('N00', 6, 'SIDE', 'RECON: DISTRESS PING', 'Distress Marker Tally', 'LT. ARIA: "Survivors from Bravo Squad are tapping SOS bursts through static—count every target distress marker in the stream."', {
    problemId: 'wf-boot-char-freq', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['String', 'Loops'],
  }),
  m('N00', 7, 'BOSS', 'BOSS: RADIO MIRROR', 'Mirrored Radio Cipher', 'CPT. VANCE: "Kane sent a taunting cipher straight to our frequency—flip the mirrored burst clean and move to the border wire."', {
    problemId: 'camp-boot-5', isBossHidden: true, xpReward: 165, estimatedDifficulty: 'Easy', recommendedTags: ['Strings'],
  }),

  // ==================== N01: VANGUARD MATH & PRIMES ====================
  m('N01', 1, 'MAIN', 'OP: PARITY GATE', 'Channel Parity Gate', 'LT. ARIA: "Outer wire splits radar pings down twin conduits—flag each incoming frequency as EVEN or ODD before the relay trips."', {
    problemId: 'camp-nt-1', xpReward: 95, estimatedDifficulty: 'Easy', recommendedTags: ['Math'],
  }),
  m('N01', 2, 'MAIN', 'OP: TAIL BEACON', 'Terminal Digit Extractor', 'LT. ARIA: "We only need the trailing digit stamped onto Kane\'s perimeter transponder IDs—strip everything else away."', {
    problemId: 'camp-nt-2', xpReward: 95, estimatedDifficulty: 'Easy', recommendedTags: ['Math'],
  }),
  m('N01', 3, 'MAIN', 'OP: WARHEAD CHECKSUM', 'Warhead Integrity Checksum', 'SGT. KNOX: "Booby-trapped packets fail checksum—total every decimal digit inside the code before we wire the detonator."', {
    problemId: 'camp-nt-3', xpReward: 100, estimatedDifficulty: 'Easy', recommendedTags: ['Math'],
  }),
  m('N01', 4, 'MAIN', 'OP: MIRROR DIAL', 'Symmetric Vault Passcode', 'LT. ARIA: "Kane\'s outer blast dial only releases for symmetric numeric passcodes—verify front-to-back symmetry cleanly."', {
    problemId: 'wf-palindrome-num', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Math'],
  }),
  m('N01', 5, 'MAIN', 'OP: HARMONIC SYNC', 'Perimeter Frequency Sync', 'CPT. VANCE: "Pin the lowest and highest frequencies on the perimeter wire and synchronize their shared divisor."', {
    problemId: 'wf-array-gcd', xpReward: 115, estimatedDifficulty: 'Easy', recommendedTags: ['Number Theory'],
  }),
  m('N01', 6, 'SIDE', 'RECON: CARRIER CLOCKS', 'Twin-Clock Carrier Sync', 'SGT. KNOX: "Two encrypted satellite clocks are drifting apart—lock them onto their greatest shared divisor before the link snaps."', {
    problemId: 'camp-nt-5', xpReward: 120, estimatedDifficulty: 'Easy', recommendedTags: ['Number Theory'],
  }),
  m('N01', 7, 'SIDE', 'RECON: HIDDEN DIVISOR', 'Vault Key Divisor Hunt', 'LT. ARIA: "Clever trap from Kane: the override key hides at the Kth ascending divisor of N, and slow linear scans wake the turrets."', {
    problemId: 'wf-kth-factor', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Number Theory'],
  }),
  m('N01', 8, 'SIDE', 'RECON: ZERO TRAIL', 'Factorial Zero Shadow', 'VIKTOR KANE [INTERCEPT]: "Try computing N! directly and your field terminal melts. Tell me how many trailing zeros sit at the end."', {
    problemId: 'wf-trailing-zeros', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Math'],
  }),
  m('N01', 9, 'SIDE', 'RECON: CLEAN KEY', 'Sanctioned Hardware Signature', 'LT. ARIA: "Allied hardware keys only break down into primes 2, 3, and 5—expose any counterfeit key Kane slipped into the deck."', {
    problemId: 'wf-ugly-number', xpReward: 130, estimatedDifficulty: 'Easy', recommendedTags: ['Math'],
  }),
  m('N01', 10, 'SIDE', 'RECON: PHANTOM PING', 'Phantom Prime Decoy', 'CPT. VANCE: "Blind their listening posts—transmit any verified prime inside the safe band so our breach team crosses dark."', {
    problemId: 'camp-nt-6', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Number Theory'],
  }),
  m('N01', 11, 'BOSS', 'BOSS: OBSIDIAN SEAL', 'Obsidian Perimeter Seal', 'VIKTOR KANE [INTERCEPT]: "One prime lock bars my northern wall, Ghost-7. Prove this integer is prime before the sentry guns spin up."', {
    problemId: 'camp-nt-4', isBossHidden: true, xpReward: 260, estimatedDifficulty: 'Medium', recommendedTags: ['Number Theory'],
  }),

  // ==================== N02: VANGUARD ARRAYS & CADENCE ====================
  m('N02', 1, 'MAIN', 'OP: PEAK SURGE', 'Peak Radiation Surge', 'SGT. KNOX: "We\'re inside Bunker One—radiation spikes are swinging wildly negative and positive. Lock onto the strongest continuous burst."', {
    problemId: 'wf-max-subarray', xpReward: 120, estimatedDifficulty: 'Medium', recommendedTags: ['Arrays'],
  }),
  m('N02', 2, 'MAIN', 'OP: SILENT RELAY', 'Silent Relay Resonance', 'LT. ARIA: "Each turret relay needs the product of every OTHER node on the bus—and firing a division instruction trips lockdown."', {
    problemId: 'wf-prod-except-self', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Arrays', 'Prefix'],
  }),
  m('N02', 3, 'MAIN', 'OP: COMMAND VOTE', 'Dominant Override Channel', 'CPT. VANCE: "One override channel owns more than half of Bunker One\'s receivers—identify it cleanly with minimal memory."', {
    problemId: 'wf-majority-elem', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Arrays'],
  }),
  m('N02', 4, 'SIDE', 'RECON: SPLINTER BANDS', 'Splinter Faction Audit', 'LT. ARIA: "Splinter drones are jamming multiple bands—flag every rogue channel holding strictly more than a third of the grid."', {
    problemId: 'wf-majority-n3', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Arrays'],
  }),
  m('N02', 5, 'BOSS', 'BOSS: VAULT SPIRAL', 'Bunker Vault Spiral', 'CPT. VANCE: "Bunker One\'s vault memory drains from the outer edge inward—peel every sector coordinate in a tight clockwise spiral."', {
    problemId: 'wf-spiral-matrix', isBossHidden: true, xpReward: 320, estimatedDifficulty: 'Medium', recommendedTags: ['Matrices', 'Simulation'],
  }),

  // ==================== N03: SCOUT HASHING & PREFIX ====================
  m('N03', 1, 'MAIN', 'OP: CALLSIGN CHECK', 'Scrambled Callsign Audit', 'LT. ARIA: "Eclipse shuffled our squad callsigns across intercepted packets—verify if both bursts carry the exact same roster."', {
    problemId: 'wf-valid-anagram', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Hash Table', 'String'],
  }),
  m('N03', 2, 'MAIN', 'OP: DROP-ZONE PAIR', 'Drop-Zone Coordinate Pair', 'CPT. VANCE: "Two coordinate beacons unlock Bravo\'s extraction LZ—return the exact pair of indices matching our target checksum."', {
    problemId: 'prob-1', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Hash Table'],
  }),
  m('N03', 3, 'MAIN', 'OP: ENERGY LEDGER', 'Target Energy Window', 'LT. ARIA: "Power drains dip below zero too—tally every contiguous signal slice whose net energy lands right on target K."', {
    problemId: 'wf-subarray-sum-k', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Prefix Sum', 'Hash Table'],
  }),
  m('N03', 4, 'SIDE', 'RECON: CLEAN MARKER', 'First Clean Transmission', 'SGT. KNOX: "Kane\'s repeater bots echo every fake ping—give me the index of the first genuine, unrepeated character in the log."', {
    problemId: 'wf-first-unique-char', xpReward: 120, estimatedDifficulty: 'Easy', recommendedTags: ['Hash Table'],
  }),
  m('N03', 5, 'BOSS', 'BOSS: SIGNAL BALANCE', 'Zero-One Equilibrium Vault', 'ECLIPSE [INTERCEPT]: "Zeroes and ones saturate your console, Ghost-7. Find the longest continuous slice where both stand dead even."', {
    problemId: 'wf-contiguous-binary-subarray', isBossHidden: true, xpReward: 330, estimatedDifficulty: 'Medium', recommendedTags: ['Prefix Sum', 'Hash Table'],
  }),

  // ==================== N04: STRIKER TWO POINTERS ====================
  m('N04', 1, 'MAIN', 'OP: FLANK MIRROR', 'Sanitized Signal Mirror', 'LT. ARIA: "Ignore the punctuation static Kane dumped into the header—check whether the live alphanumeric core mirrors itself."', {
    problemId: 'wf-valid-palindrome', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Two Pointers'],
  }),
  m('N04', 2, 'MAIN', 'OP: FLOODGATE WALLS', 'Hydraulic Bulkhead Surge', 'SGT. KNOX: "Dam breach in the lower tunnel! Lock two hydraulic bulkheads that trap the maximum flood surge before our gear drowns."', {
    problemId: 'wf-container-water', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Two Pointers', 'Greedy'],
  }),
  m('N04', 3, 'MAIN', 'OP: ALERT TRIAGE', 'Tri-Tier Alert Triage', 'CPT. VANCE: "Low, medium, and red-alert threat flags are scrambled across the console—partition all three tiers in place on one sweep."', {
    problemId: 'wf-sort-colors', xpReward: 125, estimatedDifficulty: 'Medium', recommendedTags: ['Two Pointers'],
  }),
  m('N04', 4, 'SIDE', 'RECON: JAMMER TRIAD', 'Counter-Jammer Triad', 'LT. ARIA: "Three counter-jammer frequencies together cancel Kane\'s drone block—find the trio whose sum lands closest to target."', {
    problemId: 'wf-three-sum-closest', xpReward: 150, estimatedDifficulty: 'Medium', recommendedTags: ['Two Pointers', 'Sorting'],
  }),
  m('N04', 5, 'BOSS', 'BOSS: TRENCH BASIN', 'Flooded Trench Basin', 'SGT. KNOX: "Storm runoff is pooling between every blast ridge—compute the exact volume of water trapped across the whole trench line."', {
    problemId: 'prob-6', isBossHidden: true, xpReward: 380, estimatedDifficulty: 'Hard', recommendedTags: ['Two Pointers'],
  }),

  // ==================== N05: TRACKER SLIDING WINDOW ====================
  m('N05', 1, 'MAIN', 'OP: CLEAN BURST', 'Unbroken Cipher Burst', 'LT. ARIA: "Eclipse\'s command stream never pauses—measure the longest uninterrupted segment with zero repeating characters."', {
    problemId: 'prob-3', xpReward: 125, estimatedDifficulty: 'Medium', recommendedTags: ['Sliding Window'],
  }),
  m('N05', 2, 'MAIN', 'OP: CARRIER OVERRIDE', 'Carrier Override Stretch', 'CPT. VANCE: "We have jammer fuel for at most K character overrides—stretch one uniform carrier channel as wide as possible."', {
    problemId: 'wf-char-replacement', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Sliding Window'],
  }),
  m('N05', 3, 'GATED', 'JOINT: RIDGE APERTURE', 'Live Ridge Peak Aperture', 'CPT. VANCE: "Joint Op with Sentinel—log the peak threat reading inside every width-K radar window as it sweeps across the ridge."', {
    problemId: 'wf-sliding-window-max', requiredSectors: ['N06'], xpReward: 255, estimatedDifficulty: 'Hard', recommendedTags: ['Sliding Window', 'Monotonic Deque'],
  }),
  m('N05', 4, 'BOSS', 'BOSS: TIGHT INTERCEPT', 'Tightest Auth Intercept', 'VIKTOR KANE [INTERCEPT]: "Every override token you need is buried inside that broadcast—slice out the shortest window holding them all."', {
    problemId: 'wf-min-window-sub', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Hard', recommendedTags: ['Sliding Window', 'Hash Map'],
  }),

  // ==================== N06: SENTINEL STACKS & MONOTONIC ====================
  m('N06', 1, 'MAIN', 'OP: AIRLOCK SEALS', 'Blast-Door Pressure Seals', 'SGT. KNOX: "Verify every nested airlock latch—one seal out of sequence and the reactor deck depressurizes."', {
    problemId: 'prob-2', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Stack'],
  }),
  m('N06', 2, 'MAIN', 'OP: FIRE CONTROL', 'Postfix Fire-Control Calc', 'LT. ARIA: "Fire-support telemetry arrived in postfix notation—compute the exact integer strike solution before the barrel locks."', {
    problemId: 'wf-eval-rpn', xpReward: 125, estimatedDifficulty: 'Medium', recommendedTags: ['Stack'],
  }),
  m('N06', 3, 'MAIN', 'OP: THERMAL SURGE', 'Reactor Thermal Forecast', 'SGT. KNOX: "Reactor cooling is failing—for each daily temperature reading, report how many days until a strictly hotter spike hits."', {
    problemId: 'wf-daily-temps', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Monotonic Stack'],
  }),
  m('N06', 4, 'SIDE', 'RECON: ORBITAL SWARM', 'Orbital Debris Intercept', 'LT. ARIA: "Opposing interceptor drones are colliding along the launch corridor—predict which payloads survive the impact chain."', {
    problemId: 'wf-asteroid-collision', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Stack'],
  }),
  m('N06', 5, 'BOSS', 'BOSS: SHIELD MONOLITH', 'Citadel Barrier Breach', 'ECLIPSE [INTERCEPT]: "My armored barrier towers vary in height across the bay—locate the largest solid rectangular breach area."', {
    problemId: 'wf-largest-histogram', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Hard', recommendedTags: ['Monotonic Stack'],
  }),

  // ==================== N07: COURIER LINKED LISTS ====================
  m('N07', 1, 'MAIN', 'OP: RELAY INVERSION', 'Severed Optical Chain', 'LT. ARIA: "Kane\'s blast cut the main uplink—reverse this single-hop optical courier chain in place without losing a node."', {
    problemId: 'prob-7', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Linked List'],
  }),
  m('N07', 2, 'MAIN', 'OP: CONVOY SPLICE', 'Dual Convoy Splice', 'SGT. KNOX: "Two sorted courier convoys hit the dark junction at once—splice them cleanly into one ordered chain."', {
    problemId: 'wf-merge-two-lists', xpReward: 115, estimatedDifficulty: 'Easy', recommendedTags: ['Linked List'],
  }),
  m('N07', 3, 'MAIN', 'OP: TRAILING EXCISE', 'Compromised Trailing Relay', 'CPT. VANCE: "A wiretapped relay sits exactly N hops from the tail—excise it cleanly and keep the courier chain intact."', {
    problemId: 'wf-remove-nth-end', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Linked List', 'Two Pointers'],
  }),
  m('N07', 4, 'GATED', 'JOINT: CONVERGING LINES', 'Multi-Stream Relay Fusion', 'CPT. VANCE: "Joint Op with Gunner—K separate recon lines just reached the hub simultaneously. Fuse every node in strict order."', {
    problemId: 'wf-merge-k-lists', requiredSectors: ['N17'], xpReward: 265, estimatedDifficulty: 'Hard', recommendedTags: ['Linked List', 'Heap'],
  }),
  m('N07', 5, 'BOSS', 'BOSS: FIRETEAM FLIP', 'Fireteam Chain Inversion', 'VIKTOR KANE [INTERCEPT]: "Flip every complete fireteam of K courier nodes atomically—leave any undersized trailing unit untouched."', {
    problemId: 'wf-reverse-k-group', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Hard', recommendedTags: ['Linked List'],
  }),

  // ==================== N08: MARSHAL SORTING & INTERVALS ====================
  m('N08', 1, 'MAIN', 'OP: AIRSPACE LANES', 'Airspace Lane Consolidation', 'SGT. KNOX: "Recon flight windows are stacked across radar—collapse every overlapping sortie into clean non-overlapping corridors."', {
    problemId: 'wf-merge-intervals', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Sorting', 'Intervals'],
  }),
  m('N08', 2, 'MAIN', 'OP: MEDEVAC SLOT', 'Emergency Medevac Insertion', 'CPT. VANCE: "Medevac chopper inbound under fire—splice its emergency flight window into the ordered lane and merge any overlap."', {
    problemId: 'wf-insert-interval', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Sorting', 'Intervals'],
  }),
  m('N08', 3, 'GATED', 'JOINT: THREAT RANK', 'Priority Warhead Rank', 'SGT. KNOX: "Joint Op with Gunner—pull the Kth heaviest inbound warhead out of radar clutter before impact."', {
    problemId: 'wf-kth-largest', requiredSectors: ['N17'], xpReward: 230, estimatedDifficulty: 'Medium', recommendedTags: ['Heap', 'Order Stats'],
  }),
  m('N08', 4, 'BOSS', 'BOSS: CLEAR SKIES', 'Overcrowded Sky Prune', 'CPT. VANCE: "Airspace is choked—cancel the bare minimum number of sorties so every remaining flight clears safely."', {
    problemId: 'wf-non-overlap-intervals', isBossHidden: true, xpReward: 340, estimatedDifficulty: 'Medium', recommendedTags: ['Intervals', 'Greedy'],
  }),

  // ==================== N09: TACTICIAN RECURSION & D&C ====================
  m('N09', 1, 'MAIN', 'OP: BOOSTER CASCADE', 'Outer-Gate Cascade Pulse', 'LT. ARIA: "Each outer-gate booster fires the sum of its two prior cycles—calculate pulse N cleanly to sync our breach timer."', {
    problemId: 'wf-fibonacci', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Recursion'],
  }),
  m('N09', 2, 'MAIN', 'OP: POWER SCALER', 'Firewall Power Amplifier', 'SGT. KNOX: "IronCore\'s outer firewall pushes exponents into the billions—compute x to the Nth power before the breaker resets."', {
    problemId: 'wf-pow-xn', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Divide & Conquer', 'Math'],
  }),
  m('N09', 3, 'MAIN', 'OP: CIPHER AMPLIFIER', 'Modular Relay Amplifier', 'LT. ARIA: "Compute Kane\'s amplified cipher power strictly modulo his relay prime—zero overflow errors allowed."', {
    problemId: 'wf-modular-power', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Exponentiation'],
  }),
  m('N09', 4, 'BOSS', 'BOSS: RADAR SCRAMBLE', 'Radar Scramble Audit', 'GHOST-7: "Act I ends at this blast door—tally every out-of-order inversion scrambling the radar feed and breach Fortress IronCore."', {
    problemId: 'wf-count-inversions', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Hard', recommendedTags: ['Divide & Conquer'],
  }),

  // ==================== N10: SNIPER BINARY SEARCH I ====================
  m('N10', 1, 'MAIN', 'OP: TARGET LOCK', 'Missile Bank Target Lock', 'CPT. VANCE: "We\'re inside IronCore. Put a precision lock on the exact target index inside this sorted missile bank."', {
    problemId: 'camp-bs-1', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Binary Search'],
  }),
  m('N10', 2, 'MAIN', 'OP: BEACON SPAN', 'Duplicate Signal Bracket', 'LT. ARIA: "Duplicate target lock signals are stacked in the registry—bracket both the opening and closing indices cleanly."', {
    problemId: 'wf-search-range', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Search'],
  }),
  m('N10', 3, 'MAIN', 'OP: SHIFTED DIAL', 'Sabotaged Missile Ring', 'SGT. KNOX: "Kane\'s crew rotated the sorted targeting dial off zero—find the target coordinates before the silo hatch seals."', {
    problemId: 'wf-rotated-bs', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Search'],
  }),
  m('N10', 4, 'BOSS', 'BOSS: RIDGE SNIPER', 'Iron Ridge Peak Lock', 'CPT. VANCE: "Smoke hides the iron ridge—snap onto any local elevation peak faster than a linear patrol."', {
    problemId: 'wf-find-peak-elem', isBossHidden: true, xpReward: 320, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Search'],
  }),

  // ==================== N11: BALLISTIC BINARY SEARCH II ====================
  m('N11', 1, 'MAIN', 'OP: CELL DRAIN', 'Battery Discharge Throttle', 'LT. ARIA: "Drain every backup battery cell inside H hours—find the slowest hourly discharge pace that still beats Kane\'s timer."', {
    problemId: 'wf-koko-bananas', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Search on Answer'],
  }),
  m('N11', 2, 'MAIN', 'OP: CONVOY HULL', 'Armored Convoy Hull Load', 'SGT. KNOX: "Munitions ship strictly in convoy order over D days—size the leanest armored hull capable of hauling every crate."', {
    problemId: 'wf-ship-capacity', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Binary Search on Answer'],
  }),
  m('N11', 3, 'SIDE', 'RECON: FIRING MATRIX', 'Implicit Firing Grid Rank', 'LT. ARIA: "This m-by-n firing matrix is too massive to store in memory—pinpoint its Kth smallest value cold."', {
    problemId: 'wf-kth-mult-table', xpReward: 175, estimatedDifficulty: 'Hard', recommendedTags: ['Parametric Search'],
  }),
  m('N11', 4, 'BOSS', 'BOSS: BRIGADE CAP', 'Peak Brigade Load Cap', 'VIKTOR KANE [INTERCEPT]: "Divide your assault convoy across K contiguous brigades—how low can you cap the heaviest brigade\'s load?"', {
    problemId: 'wf-split-array-largest', isBossHidden: true, xpReward: 400, estimatedDifficulty: 'Hard', recommendedTags: ['Parametric Search'],
  }),

  // ==================== N12: CIPHER BITWISE OPS I ====================
  m('N12', 1, 'MAIN', 'OP: REGISTER AUDIT', 'Active Hardware Flag Tally', 'LT. ARIA: "Audit this 32-bit transponder status register and tally every active hardware flag down at silicon speed."', {
    problemId: 'wf-hamming-weight', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['Bit Manipulation'],
  }),
  m('N12', 2, 'MAIN', 'OP: SLEEPER SIGNAL', 'Isolated Sleeper Beacon', 'CPT. VANCE: "Every allied soldier carries paired IFF beacons—strip the pairs out and name the lone sleeper."', {
    problemId: 'wf-single-number', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Bit Manipulation'],
  }),
  m('N12', 3, 'SIDE', 'RECON: FLAG LEDGER', 'Silicon Register Ledger', 'LT. ARIA: "Generate the full active-bit count table from 0 through N in one clean sweep—no slow recounting."', {
    problemId: 'wf-counting-bits', xpReward: 125, estimatedDifficulty: 'Easy', recommendedTags: ['Bit Manipulation', 'DP'],
  }),
  m('N12', 4, 'BOSS', 'BOSS: TRIPLET DECOY', 'Triplet Shield Intruder', 'ECLIPSE [INTERCEPT]: "Every friendly decoy now pings in exact triplets—expose the one rogue transponder that fired alone."', {
    problemId: 'wf-single-number-two', isBossHidden: true, xpReward: 340, estimatedDifficulty: 'Medium', recommendedTags: ['Bit Manipulation'],
  }),

  // ==================== N13: ENIGMA BITMASKS & RANGES II ====================
  m('N13', 1, 'MAIN', 'OP: MASK COLLAPSE', 'Span Mask Convergence', 'LT. ARIA: "Two billion consecutive beacon IDs sit between left and right—collapse the bitwise AND of the entire span instantly."', {
    problemId: 'wf-range-bit-and', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Bitmasks', 'Prefix Bits'],
  }),
  m('N13', 2, 'MAIN', 'OP: PURGE RING', 'Cyclic Purge Survivor', 'SGT. KNOX: "Kane\'s purge ring cuts every Kth node until one survives—predict the lone remaining relay fast."', {
    problemId: 'wf-josephus-ring', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Bitmasks', 'Recurrence'],
  }),
  m('N13', 3, 'BOSS', 'BOSS: TWIN ROGUES', 'Twin Rogue Transponders', 'LT. ARIA: "Two hostile transponders slipped inside paired traffic—separate and recover both IDs cleanly."', {
    problemId: 'wf-single-number-three', isBossHidden: true, xpReward: 360, estimatedDifficulty: 'Medium', recommendedTags: ['Bitmasks', 'XOR'],
  }),

  // ==================== N14: RAIDER BACKTRACKING ====================
  m('N14', 1, 'MAIN', 'OP: CHARGE SUBSET', 'Breach Charge Calibration', 'SGT. KNOX: "How many distinct C4 charge subsets hit our exact breach yield? Sweep every valid combination cleanly."', {
    problemId: 'wf-count-subsets-target', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Backtracking'],
  }),
  m('N14', 2, 'MAIN', 'OP: MUNITIONS MIX', 'Reusable Payload Combinations', 'CPT. VANCE: "Ammo crates are reusable on this deck—count every unique combination hitting our exact target payload."', {
    problemId: 'wf-combination-sum-ways', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Backtracking'],
  }),
  m('N14', 3, 'SIDE', 'RECON: PRESSURE FLOOR', 'Bunker Tile Bypass Path', 'LT. ARIA: "Step through adjacent bunker floor tiles spelling our bypass key—trigger no pressure plate twice."', {
    problemId: 'wf-word-search-grid', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Backtracking', 'Grid DFS'],
  }),
  m('N14', 4, 'BOSS', 'BOSS: KILL-GRID DECK', 'Fortress Turret Placement', 'VIKTOR KANE [INTERCEPT]: "Deploy N sentry turrets on my N-by-N kill deck so zero lines of fire cross—how many valid layouts exist?"', {
    problemId: 'wf-n-queens-count', isBossHidden: true, xpReward: 410, estimatedDifficulty: 'Hard', recommendedTags: ['Backtracking', 'Pruning'],
  }),

  // ==================== N15: RECON BINARY TREES ====================
  m('N15', 1, 'MAIN', 'OP: DRONE SWEEP', 'Command Shaft Drone Sweep', 'LT. ARIA: "Fly our micro-drone through IronCore\'s binary command shaft and report every relay left, root, right."', {
    problemId: 'prob-8', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Binary Tree', 'DFS'],
  }),
  m('N15', 2, 'MAIN', 'OP: SHAFT DEPTH', 'Command Shaft Depth', 'CPT. VANCE: "Before we rappel down the command shaft, measure the deepest active branch from root to bunker floor."', {
    problemId: 'wf-max-depth-tree', xpReward: 110, estimatedDifficulty: 'Easy', recommendedTags: ['Binary Tree', 'DFS'],
  }),
  m('N15', 3, 'MAIN', 'OP: RELAY SPAN', 'Farthest Relay Span', 'LT. ARIA: "Comms latency peaks between the two farthest relay hubs—measure the longest edge span anywhere in the network."', {
    problemId: 'wf-tree-diameter', xpReward: 125, estimatedDifficulty: 'Easy', recommendedTags: ['Binary Tree'],
  }),
  m('N15', 4, 'BOSS', 'BOSS: CORE SURGE', 'Hottest Relay Power Arc', 'ECLIPSE [INTERCEPT]: "Power surges can arc across any junction—locate the single hottest continuous node path in my command tree."', {
    problemId: 'wf-tree-max-path-sum', isBossHidden: true, xpReward: 410, estimatedDifficulty: 'Hard', recommendedTags: ['Binary Tree', 'DFS'],
  }),

  // ==================== N16: ARBITER SEARCH TREES ====================
  m('N16', 1, 'MAIN', 'OP: VAULT INTEGRITY', 'Ordered Vault Audit', 'LT. ARIA: "Kane poisoned deep vault branches to fool shallow checks—audit the full registry against strict global ordering."', {
    problemId: 'wf-validate-bst', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['BST'],
  }),
  m('N16', 2, 'MAIN', 'OP: CLEARANCE KEY', 'Ranked Vault Clearance Key', 'CPT. VANCE: "Reach cleanly into IronCore\'s ordered registry and extract the exact Kth smallest launch clearance key."', {
    problemId: 'wf-kth-smallest-bst', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['BST', 'Inorder'],
  }),
  m('N16', 3, 'BOSS', 'BOSS: COMMAND JUNCTION', 'Vault Supervisor Lock', 'LT. ARIA: "Two launch keys trace back to one commanding junction—pinpoint their lowest shared supervisor inside the vault."', {
    problemId: 'wf-bst-lca', isBossHidden: true, xpReward: 340, estimatedDifficulty: 'Medium', recommendedTags: ['BST', 'LCA'],
  }),

  // ==================== N17: GUNNER HEAPS & TOP-K ====================
  m('N17', 1, 'MAIN', 'OP: WARHEAD IMPACT', 'Warhead Neutralization Duel', 'SGT. KNOX: "Smash the two heaviest inbound warheads together until at most one fragment remains—what payload survives?"', {
    problemId: 'wf-last-stone-weight', xpReward: 115, estimatedDifficulty: 'Easy', recommendedTags: ['Heap'],
  }),
  m('N17', 2, 'MAIN', 'OP: RADAR TRIAGE', 'Dominant Threat Signatures', 'LT. ARIA: "Radar is flooded with hostile signatures—surface the K most frequent threat IDs immediately."', {
    problemId: 'wf-top-k-frequent', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['Heap', 'Top-K'],
  }),
  m('N17', 3, 'SIDE', 'RECON: CLOSE BOGEYS', 'Closest Contact Perimeter', 'SGT. KNOX: "Bogeys closing from every compass angle—call out the squared range of the Kth nearest hostile contact."', {
    problemId: 'wf-k-closest-dist', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Heap'],
  }),
  m('N17', 4, 'BOSS', 'BOSS: FLAK BARRAGE', 'Battery Cooldown Schedule', 'CPT. VANCE: "Identical flak batteries need N ticks to cool between salvos—schedule every fire mission in minimum total ticks."', {
    problemId: 'wf-task-scheduler', isBossHidden: true, xpReward: 360, estimatedDifficulty: 'Medium', recommendedTags: ['Heap', 'Greedy'],
  }),

  // ==================== N18: QUARTERMASTER GREEDY ====================
  m('N18', 1, 'MAIN', 'OP: BROKEN BRIDGE', 'Desert Causeway Reach', 'SGT. KNOX: "Kane mined every span on the desert causeway—confirm whether our armored convoy can make the far bank."', {
    problemId: 'wf-jump-game', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Greedy'],
  }),
  m('N18', 2, 'MAIN', 'OP: RING CONVOY', 'Ring Highway Fuel Circuit', 'CPT. VANCE: "Find the single fuel cache around IronCore\'s ring highway that lets our trucks finish a complete lap dry-tank."', {
    problemId: 'wf-gas-station', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Greedy'],
  }),
  m('N18', 3, 'SIDE', 'RECON: FIELD RATIONS', 'Platoon Ration Allocation', 'SGT. KNOX: "Higher-ranked platoons require strictly more rations than adjacent squads—compute the leanest fair supply total."', {
    problemId: 'wf-candy-rations', xpReward: 165, estimatedDifficulty: 'Hard', recommendedTags: ['Greedy'],
  }),
  m('N18', 4, 'BOSS', 'BOSS: DESERT RUN', 'Deep Desert Refuel Run', 'VIKTOR KANE [INTERCEPT]: "Miles of desert stand between your convoy and my bunkers—reach the gate in the fewest fuel stops possible."', {
    problemId: 'wf-min-refuel-stops', isBossHidden: true, xpReward: 410, estimatedDifficulty: 'Hard', recommendedTags: ['Greedy', 'Heap'],
  }),

  // ==================== N19: CARTOGRAPHER GRAPHS I ====================
  m('N19', 1, 'MAIN', 'OP: SONAR POCKETS', 'Subterranean Bastion Count', 'LT. ARIA: "Floodwaters carved the lower tunnels into isolated enemy pockets—count every distinct bastion on our sonar grid."', {
    problemId: 'wf-num-islands', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Graphs', 'DFS/BFS'],
  }),
  m('N19', 2, 'MAIN', 'OP: VIRUS WAVE', 'Signal Contamination Wave', 'LT. ARIA: "Kane\'s cyber-virus is bleeding out of multiple relays at once—clock how many minutes until every station goes dark."', {
    problemId: 'wf-rotting-oranges', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['Multi-Source BFS'],
  }),
  m('N19', 3, 'SIDE', 'RECON: TWIN BANDS', 'Dual-Band Radar Split', 'CPT. VANCE: "Verify whether every linked radar dish splits cleanly across two non-interfering frequencies with zero adjacent clashes."', {
    problemId: 'wf-is-bipartite', xpReward: 150, estimatedDifficulty: 'Medium', recommendedTags: ['Graphs', 'Bipartite'],
  }),
  m('N19', 4, 'BOSS', 'BOSS: MINEFIELD LANE', 'Drainage Minefield Breach', 'SGT. KNOX: "Mines block half the drainage grid—cut straight or diagonally through open tiles to chart our shortest escape lane."', {
    problemId: 'wf-shortest-binary-matrix', isBossHidden: true, xpReward: 360, estimatedDifficulty: 'Medium', recommendedTags: ['BFS', 'Matrix'],
  }),

  // ==================== N20: PATHFINDER GRAPHS II ====================
  m('N20', 1, 'MAIN', 'OP: HANGAR CHECKLIST', 'Ordnance Deadlock Audit', 'SGT. KNOX: "Audit these extraction-bird ordnance prerequisites—if Kane planted a circular dependency, the whole hangar stalls."', {
    problemId: 'wf-course-schedule', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Topological Sort'],
  }),
  m('N20', 2, 'MAIN', 'OP: ALERT PROPAGATION', 'Outpost Signal Latency', 'LT. ARIA: "Every extraction cable carries a distinct signal delay—clock the exact time until our alert hits every outpost."', {
    problemId: 'wf-network-delay', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['Dijkstra'],
  }),
  m('N20', 3, 'GATED', 'JOINT: ALPINE PASS', 'Alpine Elevation Crossing', 'CPT. VANCE: "Joint Op with Ballistic—cross the jagged alpine pass while keeping our single steepest climb as flat as possible."', {
    problemId: 'wf-min-effort-path', requiredSectors: ['N11'], xpReward: 250, estimatedDifficulty: 'Medium', recommendedTags: ['Dijkstra', 'Parametric Search'],
  }),
  m('N20', 4, 'BOSS', 'BOSS: SAM BLOCKADE', 'Blockade Smuggler Corridor', 'VIKTOR KANE [INTERCEPT]: "My SAM batteries cap your chopper at K refueling stops—find the cheapest air corridor through the blockade."', {
    problemId: 'wf-cheapest-k-stops', isBossHidden: true, xpReward: 380, estimatedDifficulty: 'Medium', recommendedTags: ['Shortest Paths'],
  }),

  // ==================== N21: STRATEGIST 1D DP & LIS ====================
  m('N21', 1, 'MAIN', 'OP: SERVICE SHAFT', 'Watchtower Shaft Ascent', 'CPT. VANCE: "One rung or two at a time—tally every distinct stealth climb up IronCore\'s N-rung service shaft."', {
    problemId: 'wf-climb-stairs', xpReward: 105, estimatedDifficulty: 'Easy', recommendedTags: ['1D DP'],
  }),
  m('N21', 2, 'MAIN', 'OP: TRIPWIRE DEPOTS', 'Silent Outpost Raid', 'SGT. KNOX: "Adjacent depots share pressure alarms—maximize our captured power cores without hitting two neighboring bunkers."', {
    problemId: 'wf-house-robber', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['1D DP'],
  }),
  m('N21', 3, 'GATED', 'JOINT: RISING SIGNAL', 'Climbing Signal Streak', 'LT. ARIA: "Joint Op with Ballistic—measure the longest strictly climbing frequency trail hidden inside Kane\'s war-game log."', {
    problemId: 'wf-lis-length', requiredSectors: ['N11'], xpReward: 250, estimatedDifficulty: 'Medium', recommendedTags: ['DP', 'Binary Search'],
  }),
  m('N21', 4, 'BOSS', 'BOSS: LAUNCH ORDER', 'Cipher Digit Decoding', 'LT. ARIA: "Captured launch digits map to letters 1–26 with poisoned zeroes mixed in—count every valid way to decode the order."', {
    problemId: 'wf-decode-ways', isBossHidden: true, xpReward: 360, estimatedDifficulty: 'Medium', recommendedTags: ['1D DP'],
  }),

  // ==================== N22: LOGISTICIAN KNAPSACK DP II ====================
  m('N22', 1, 'MAIN', 'OP: BREACH WEIGHT', 'Minimum Charge Packs', 'SGT. KNOX: "Match the Citadel breach weight using the fewest explosive packs possible—or call it impossible."', {
    problemId: 'wf-coin-change', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Knapsack DP'],
  }),
  m('N22', 2, 'MAIN', 'OP: UNIQUE LOADOUTS', 'Ordnance Loadout Count', 'LT. ARIA: "Reordering identical charges doesn\'t count as a new kit—count every unique munitions loadout hitting exact target."', {
    problemId: 'wf-coin-change-ways', xpReward: 150, estimatedDifficulty: 'Medium', recommendedTags: ['Unbounded Knapsack'],
  }),
  m('N22', 3, 'BOSS', 'BOSS: DETONATOR LOCK', 'Signed Polarity Balance', 'GHOST-7: "Wire positive or negative polarity to every detonator cell—count how many combos unlock IronCore\'s final vault."', {
    problemId: 'wf-target-sum-ways', isBossHidden: true, xpReward: 370, estimatedDifficulty: 'Medium', recommendedTags: ['0/1 Knapsack'],
  }),

  // ==================== N23: SIEGE 2D GRID & STRING DP ====================
  m('N23', 1, 'MAIN', 'OP: CRATER APPROACH', 'Citadel Crater Approaches', 'CPT. VANCE: "Act III is live—count every down-and-right infiltration path across the Citadel\'s m-by-n crater ring."', {
    problemId: 'wf-unique-paths', xpReward: 135, estimatedDifficulty: 'Medium', recommendedTags: ['2D Grid DP'],
  }),
  m('N23', 2, 'MAIN', 'OP: ARMOR BURN', 'Lowest-Radiation Crossing', 'SGT. KNOX: "Every crater sector scorches mech armor—chart the single lowest-radiation crossing to the blast door."', {
    problemId: 'wf-min-path-sum', xpReward: 145, estimatedDifficulty: 'Medium', recommendedTags: ['2D Grid DP'],
  }),
  m('N23', 3, 'SIDE', 'RECON: BURNED LOGS', 'Transcript Alignment Match', 'LT. ARIA: "Two half-burned missile transcripts survived the blast—measure their longest shared in-order subsequence."', {
    problemId: 'wf-lcs-length', xpReward: 150, estimatedDifficulty: 'Medium', recommendedTags: ['2D String DP'],
  }),
  m('N23', 4, 'BOSS', 'BOSS: FIRMWARE PATCH', 'Hijacked Firmware Patch', 'VIKTOR KANE [INTERCEPT]: "Patch my hijacked missile firmware back to allied spec using the fewest character edits—clock is ticking."', {
    problemId: 'wf-edit-distance', isBossHidden: true, xpReward: 410, estimatedDifficulty: 'Hard', recommendedTags: ['Edit Distance'],
  }),

  // ==================== N24: OVERLORD TREE & MASK DP ====================
  m('N24', 1, 'MAIN', 'OP: MINE CHAIN', 'Naval Mine Shockwave', 'SGT. KNOX: "Each mine detonation multiplies by its live flanking neighbors—choose the blast order yielding peak shockwave."', {
    problemId: 'wf-burst-balloons', xpReward: 185, estimatedDifficulty: 'Hard', recommendedTags: ['Interval DP'],
  }),
  m('N24', 2, 'GATED', 'JOINT: VAULT BRANCHES', 'Linked Relay Siphon', 'CPT. VANCE: "Joint Op with Recon—drain maximum cores from the Citadel relay tree without tripping any linked parent-child pair."', {
    problemId: 'wf-house-robber-tree', requiredSectors: ['N15'], xpReward: 260, estimatedDifficulty: 'Medium', recommendedTags: ['Tree DP'],
  }),
  m('N24', 3, 'BOSS', 'BOSS: NEXUS SWEEP', 'Full-Nexus Server Sweep', 'ECLIPSE [INTERCEPT]: "Every server node inside my Command Nexus must be tapped—find the shortest possible tour touching them all."', {
    problemId: 'wf-shortest-visit-all', isBossHidden: true, xpReward: 440, estimatedDifficulty: 'Hard', recommendedTags: ['Bitmask DP', 'BFS'],
  }),

  // ==================== N25: ARCHITECT CACHE & DESIGN ====================
  m('N25', 1, 'MAIN', 'OP: LIVE FLOOR', 'Constant-Time Floor Stack', 'LT. ARIA: "Telemetry streams in at full rack speed—support push, pop, and live minimum queries in strict constant time."', {
    problemId: 'wf-min-stack-sim', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['System Design', 'Stack'],
  }),
  m('N25', 2, 'MAIN', 'OP: RECENCY CACHE', 'Citadel Recency Vault', 'CPT. VANCE: "Rack memory is hard-capped—evict the stalest entry instantly on overflow while serving every lookup at line rate."', {
    problemId: 'wf-lru-cache-sim', xpReward: 155, estimatedDifficulty: 'Medium', recommendedTags: ['System Design', 'Hash+DLL'],
  }),
  m('N25', 3, 'BOSS', 'BOSS: FREQUENCY VAULT', 'Citadel Frequency Vault', 'VIKTOR KANE [INTERCEPT]: "Now evict the least frequently accessed key—breaking ties by recency—without losing strict line-rate speed."', {
    problemId: 'wf-lfu-cache-sim', isBossHidden: true, xpReward: 420, estimatedDifficulty: 'Hard', recommendedTags: ['System Design'],
  }),

  // ==================== N26: CRYPTOGRAPHER TRIES ====================
  m('N26', 1, 'MAIN', 'OP: CALLSIGN INDEX', 'Stealth Callsign Index', 'LT. ARIA: "Index hostile callsigns live for instant exact verification and shared-prefix intercepts as comms spike."', {
    problemId: 'wf-trie-prefix-sim', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Trie'],
  }),
  m('N26', 2, 'GATED', 'JOINT: KEY CLASH', 'Peak Key-Pair Divergence', 'LT. ARIA: "Joint Op with Enigma—extract the pair of 32-bit launch keys producing the single highest bitwise XOR."', {
    problemId: 'wf-max-xor-pair', requiredSectors: ['N13'], xpReward: 270, estimatedDifficulty: 'Medium', recommendedTags: ['Bitwise Trie'],
  }),
  m('N26', 3, 'BOSS', 'BOSS: CHAIN CODEWORD', 'Chain-Verified Codeword', 'CPT. VANCE: "Locate the longest valid codeword built one verified prefix character at a time—smallest alphabetically on ties."', {
    problemId: 'wf-longest-word-trie', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Medium', recommendedTags: ['Trie', 'DFS'],
  }),

  // ==================== N27: WARDEN UNION-FIND & MST ====================
  m('N27', 1, 'MAIN', 'OP: RELAY CLUSTERS', 'Citadel Alliance Census', 'CPT. VANCE: "Count how many disconnected Citadel relay clusters are still broadcasting inside this adjacency grid."', {
    problemId: 'wf-num-provinces', xpReward: 130, estimatedDifficulty: 'Medium', recommendedTags: ['Union-Find'],
  }),
  m('N27', 2, 'MAIN', 'OP: SABOTAGE LOOP', 'Redundant Sabotage Wire', 'SGT. KNOX: "Kane spliced one extra cable to close a backup power loop—call out the exact redundant link to cut."', {
    problemId: 'wf-redundant-connection', xpReward: 140, estimatedDifficulty: 'Medium', recommendedTags: ['Union-Find'],
  }),
  m('N27', 3, 'BOSS', 'BOSS: FIBER BACKBONE', 'Citadel Fiber Backbone', 'LT. ARIA: "Link every friendly Citadel tower into one unified comms grid using the minimum total Manhattan fiber length."', {
    problemId: 'wf-min-cost-connect', isBossHidden: true, xpReward: 390, estimatedDifficulty: 'Medium', recommendedTags: ['MST', 'Union-Find'],
  }),

  // ==================== N28: INTERCEPTOR STRING MATCH ====================
  m('N28', 1, 'MAIN', 'OP: WORM SIGNATURE', 'Polymorphic Worm Locator', 'LT. ARIA: "Spot the opening index of Kane\'s worm signature inside this transmission stream without stalling."', {
    problemId: 'wf-kmp-first-match', xpReward: 125, estimatedDifficulty: 'Easy', recommendedTags: ['KMP', 'Strings'],
  }),
  m('N28', 2, 'MAIN', 'OP: HEADER BORDER', 'Encrypted Header Border', 'LT. ARIA: "Extract the longest strict border acting as both prefix and suffix of Eclipse\'s polymorphic auth header."', {
    problemId: 'wf-longest-happy-prefix', xpReward: 165, estimatedDifficulty: 'Hard', recommendedTags: ['KMP', 'Rolling Hash'],
  }),
  m('N28', 3, 'BOSS', 'BOSS: FRAME REPAIR', 'Mirrored Auth Frame Repair', 'ECLIPSE [INTERCEPT]: "I sheared the leading bytes off your override frame—prepend the fewest characters to restore complete symmetry."', {
    problemId: 'wf-shortest-palindrome', isBossHidden: true, xpReward: 420, estimatedDifficulty: 'Hard', recommendedTags: ['KMP'],
  }),

  // ==================== N29: RADAR SWEEP & SPEC OPS (CITADEL ZERO FINALE) ====================
  m('N29', 1, 'MAIN', 'OP: PRIME SHIELD', 'Citadel Prime Shield Array', 'LT. ARIA: "Full circle from the border wall—Kane scaled his prime lock to five million frequencies! Count every prime strictly below N fast."', {
    problemId: 'wf-count-primes', xpReward: 165, estimatedDifficulty: 'Medium', recommendedTags: ['Sieve', 'Number Theory'],
  }),
  m('N29', 2, 'MAIN', 'OP: SORTIE PEAK', 'Concurrent Sortie Channels', 'SGT. KNOX: "Every strike bird is airborne over Citadel Zero—calculate the peak number of radar channels overlapping at once."', {
    problemId: 'wf-meeting-rooms-min', xpReward: 165, estimatedDifficulty: 'Medium', recommendedTags: ['Sweep Line', 'Heap'],
  }),
  m('N29', 3, 'MAIN', 'OP: EMP BALANCE', 'EMP Counter-Weight Balance', 'LT. ARIA: "Forty EMP stabilizer cells—far too many for brute subsets. Land as close as possible to the core counter-weight."', {
    problemId: 'wf-closest-subseq-sum', xpReward: 195, estimatedDifficulty: 'Hard', recommendedTags: ['Meet in the Middle'],
  }),
  m('N29', 4, 'BOSS', 'BOSS: CITADEL ZERO', 'Operation IronHorizon: Core Shutdown', 'GHOST-7: "Final trigger—lock maximum strike windows before Kane\'s deadlines expire and pull Obsidian Eclipse\'s plug."', {
    problemId: 'wf-max-events-attend', isBossHidden: true, xpReward: 500, estimatedDifficulty: 'Hard', recommendedTags: ['Sweep Line', 'Heap', 'Greedy'],
  }),

  // ==================== V01 - V04: OPTIONAL BLACK-VAULT ARCHIVE ====================
  m('V01', 1, 'MAIN', 'VAULT: STATIC TELEMETRY', 'Static Range Minimum Radar', 'LT. ARIA: "Black-Vault Drive One—answer tens of thousands of static range minimum radar queries at instant speed."', {
    problemId: 'wf-sparse-table-rmq', xpReward: 175, estimatedDifficulty: 'Hard', recommendedTags: ['Sparse Table', 'Range Query'],
  }),
  m('V01', 2, 'MAIN', 'VAULT: ANCESTOR JUMP', 'Deep Hierarchy Ancestor Jump', 'CPT. VANCE: "Kane\'s command hierarchy runs fifty thousand ranks deep—jump straight to any node\'s Kth superior without climbing step by step."', {
    problemId: 'wf-kth-tree-ancestor', xpReward: 185, estimatedDifficulty: 'Hard', recommendedTags: ['Binary Lifting', 'Tree'],
  }),
  m('V01', 3, 'BOSS', 'BOSS: CRITICAL CONDUITS', 'Critical Conduit Bridges', 'SGT. KNOX: "One shot per target—pinpoint every single-point-of-failure bridge link whose destruction splits Kane\'s bunker network."', {
    problemId: 'wf-tarjan-bridges', isBossHidden: true, xpReward: 410, estimatedDifficulty: 'Hard', recommendedTags: ['Tarjan Bridges', 'Graph'],
  }),
  m('V02', 1, 'MAIN', 'VAULT: LIVE TELEMETRY', 'Dynamic Telemetry Range Sum', 'SGT. KNOX: "Black-Vault Drive Two—handle live telemetry point updates and inclusive range sums without rebuilding prefixes."', {
    problemId: 'wf-fenwick-range-sum', xpReward: 175, estimatedDifficulty: 'Hard', recommendedTags: ['Fenwick BIT'],
  }),
  m('V02', 2, 'BOSS', 'BOSS: TRAILING SPIKES', 'Trailing Lower-Spike Audit', 'LT. ARIA: "For every live sensor spike, report exactly how many smaller readings trail strictly to its right."', {
    problemId: 'wf-count-smaller-after', isBossHidden: true, xpReward: 420, estimatedDifficulty: 'Hard', recommendedTags: ['Fenwick BIT', 'Divide & Conquer'],
  }),
  m('V03', 1, 'MAIN', 'VAULT: STRONGHOLD CORES', 'Directed Stronghold Cores', 'LT. ARIA: "Black-Vault Drive Three—tally every mutually reachable directed stronghold hidden inside Kane\'s war plans."', {
    problemId: 'wf-tarjan-scc-count', xpReward: 175, estimatedDifficulty: 'Hard', recommendedTags: ['Tarjan SCC'],
  }),
  m('V03', 2, 'BOSS', 'BOSS: FLEET PAIRING', 'Conduit Strike Fleet Pairing', 'CPT. VANCE: "Pair the maximum number of compatible strike pilots and interceptors across opposing fleet conduits."', {
    problemId: 'wf-max-bipartite-match', isBossHidden: true, xpReward: 440, estimatedDifficulty: 'Hard', recommendedTags: ['Max-Flow', 'Bipartite Matching'],
  }),
  m('V04', 1, 'MAIN', 'VAULT: BILLION HORIZON', 'Billion-Step Cadence Beacon', 'LT. ARIA: "Black-Vault Drive Four—N leaps into the billions here; compute the Nth cadence term modulo 10^9+7 without linear stepping."', {
    problemId: 'wf-matrix-fib-mod', xpReward: 185, estimatedDifficulty: 'Hard', recommendedTags: ['Matrix Exp'],
  }),
  m('V04', 2, 'MAIN', 'VAULT: UNIQUE FRAGMENTS', 'Linear Substring Inventory', 'VIKTOR KANE [ARCHIVED ECHO]: "Count every distinct non-empty substring in strictly linear time—quadratic tables die here."', {
    problemId: 'wf-distinct-substrings', xpReward: 210, estimatedDifficulty: 'Hard', recommendedTags: ['Suffix Automaton'],
  }),
  m('V04', 3, 'BOSS', 'BOSS: CONVEX PARTITION', 'Squared Telemetry Partition', 'CPT. VANCE: "Final Black-Vault Seal—split this telemetry stream into K contiguous blocks minimizing total squared segment load."', {
    problemId: 'wf-min-subarray-partition-cost', isBossHidden: true, xpReward: 500, estimatedDifficulty: 'Hard', recommendedTags: ['Divide & Conquer DP', 'CHT'],
  }),
];
