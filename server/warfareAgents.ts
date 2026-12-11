export interface AgentCaseFile {
  dossierCode: string;
  callsign: string;
  rank: string;
  division: string;
  roleSummary: string;
  powers: string[];
  scopeTopics: string[];
  complexityProfile: Array<{ operation: string; time: string; space: string }>;
  doctrine: string[];
  stopPointNote?: string;
}

export interface WarfareSectorDef {
  id: string;
  code: string;
  orderIndex: number;
  tier: number;
  track: string;
  agentName: string;
  agentRank: string;
  title: string;
  subtitle: string;
  codename: string;
  storyBrief: string;
  topics: string[];
  prerequisites: string[];
  isSkippable: boolean;
  isMandatory: boolean;
  isStandalone: boolean;
  arsenalRequiredCount: number;
  mapX: number;
  mapY: number;
  badgeTitle: string;
  themeColor: string;
  caseFile: AgentCaseFile;
}

interface RawSectorInput {
  id: string;
  code: string;
  orderIndex: number;
  tier: number;
  track: string;
  agentName: string;
  agentRank: string;
  subtitle: string;
  codename: string;
  storyBrief: string;
  topics: string[];
  prerequisites: string[];
  isSkippable?: boolean;
  isMandatory?: boolean;
  isStandalone?: boolean;
  arsenalRequiredCount?: number;
  mapX: number;
  mapY: number;
  badgeTitle: string;
  themeColor: string;
  roleSummary: string;
  powers: string[];
  complexityProfile: Array<{ operation: string; time: string; space: string }>;
  doctrine: string[];
  stopPointNote?: string;
}

function buildSector(s: RawSectorInput): WarfareSectorDef {
  const divisionLabel =
    s.track === 'ARSENAL'
      ? 'LIVE-FIRE COMBAT RANGE'
      : s.track === 'BOOTCAMP'
      ? 'PROLOGUE TRAINING SECTOR'
      : s.track === 'BLACK_OPS'
      ? 'ACT III // ECLIPSE ENDGAME'
      : s.track === 'BLACK_VAULT'
      ? 'OPTIONAL // BLACK-VAULT ARCHIVE'
      : s.tier === 1
      ? 'ACT I // BORDER BREACH'
      : 'ACT II // IRONCORE ASSAULT';

  return {
    id: s.id,
    code: s.code,
    orderIndex: s.orderIndex,
    tier: s.tier,
    track: s.track,
    agentName: s.agentName,
    agentRank: s.agentRank,
    title: s.agentName,
    subtitle: s.subtitle,
    codename: s.codename,
    storyBrief: s.storyBrief,
    topics: s.topics,
    prerequisites: s.prerequisites,
    isSkippable: Boolean(s.isSkippable),
    isMandatory: s.isMandatory ?? true,
    isStandalone: Boolean(s.isStandalone),
    arsenalRequiredCount: s.arsenalRequiredCount ?? 0,
    mapX: s.mapX,
    mapY: s.mapY,
    badgeTitle: s.badgeTitle,
    themeColor: s.themeColor,
    caseFile: {
      dossierCode: `IRONHORIZON // DOSSIER ${s.code}`,
      callsign: s.agentName.toUpperCase(),
      rank: s.agentRank.toUpperCase(),
      division: divisionLabel,
      roleSummary: s.roleSummary,
      powers: s.powers,
      scopeTopics: s.topics,
      complexityProfile: s.complexityProfile,
      doctrine: s.doctrine,
      stopPointNote: s.stopPointNote,
    },
  };
}

export const WARFARE_SECTORS: WarfareSectorDef[] = [
  buildSector({
    id: 'ARSENAL',
    code: 'ARS',
    orderIndex: 0,
    tier: 0,
    track: 'ARSENAL',
    agentName: 'Armorer Live-Fire Range',
    agentRank: 'Field Garrison',
    subtitle: 'Cold-Start Tactical Drills',
    codename: 'OPERATION IRONHORIZON // LIVE-FIRE RANGE',
    storyBrief:
      '[LIVE-FIRE RANGE // HANGAR DELTA, ANYTIME]\nKNOX: "Campaign scripts spoil you, Ghost-7. Step into the Range cold—no chapter hints, no hand-holding, just raw constraints and tight XP."\nVANCE: "Clear the drills between acts. If Eclipse changes playbook mid-fight, cold instincts keep you alive."',
    topics: ['Arrays', 'Dynamic Programming', 'Greedy', 'Hashing', 'Sliding Window'],
    prerequisites: [],
    isSkippable: false,
    isMandatory: false,
    isStandalone: true,
    mapX: 140,
    mapY: 770,
    badgeTitle: 'Live-Fire Range',
    themeColor: '#f59e0b',
    roleSummary:
      'Detached cold-start combat range designed to strip chapter hints away so your intuition spots patterns on raw constraints alone.',
    powers: [
      'Trains blind problem classification without revealing division spoilers',
      'Fulfills Live-Fire clearance gates needed across Acts I, II, and III',
      'Bounds XP output (+55 to +75) to discourage exploit farming while enforcing sharpness',
    ],
    complexityProfile: [
      { operation: 'Array / Hash Drill', time: 'O(n)', space: 'O(n)' },
      { operation: 'Greedy / Circular Sweep', time: 'O(n)', space: 'O(1)' },
      { operation: 'Bounded DP Drill', time: 'O(n * sum)', space: 'O(sum)' },
    ],
    doctrine: [
      'Inspect constraints before coding: n <= 200 permits DP/O(n^2), while n <= 10^5 enforces O(n) or O(n log n).',
      'Return cleanly for empty inputs, singletons, and all-negative payloads.',
    ],
  }),
  buildSector({
    id: 'N00',
    code: 'N00',
    orderIndex: 1,
    tier: 0,
    track: 'BOOTCAMP',
    agentName: 'Recruit Bootcamp',
    agentRank: 'Proving Ground',
    subtitle: 'I/O & Control Fundamentals',
    codename: 'PROLOGUE // SIGNAL BOOTCAMP',
    storyBrief:
      '[PROLOGUE // SECTOR ZERO RELAY, 00:04]\nARIA: "Obsidian Eclipse just killed the eastern grid. Field Radio Alpha is dark—we need a clean handshake before deployment."\nVANCE: "Run the baseline drills to warm your triggers, or hit Fast-Forward straight to the border if you\'re already battle-hardened."',
    topics: ['Standard I/O', 'Loops', 'Conditionals', 'Digit Ops', 'Strings'],
    prerequisites: [],
    isSkippable: true,
    isMandatory: false,
    isStandalone: false,
    mapX: 140,
    mapY: 390,
    badgeTitle: 'Bootcamp Graduate',
    themeColor: '#38bdf8',
    roleSummary:
      'Prologue firing calibration covering clean I/O framing, conditionals, loops, and string scans. Fast-Forward eligible anytime.',
    powers: [
      'Eliminates syntax, input-parsing, and formatting friction before timed ops',
      'Verifies clean loop boundaries and integer comparisons',
    ],
    complexityProfile: [
      { operation: 'I/O & Branch Check', time: 'O(1)', space: 'O(1)' },
      { operation: 'String & Loop Scan', time: 'O(n)', space: 'O(1)' },
    ],
    doctrine: [
      'Verify loop stop bounds (< vs <=) carefully before running tests.',
      'Veterans may hit Fast-Forward Bypass to breach Chapter 01 immediately.',
    ],
  }),
  // ==================== ACT I: THE BORDER BREACH (N01 - N09) ====================
  buildSector({
    id: 'N01',
    code: 'N01',
    orderIndex: 2,
    tier: 1,
    track: 'INTERVIEW_CORE',
    agentName: 'Vanguard Math & Primes',
    agentRank: 'Mandatory Lead',
    subtitle: 'Big-O, GCD & Primality',
    codename: 'CHAPTER 01 // RADAR PRIME BREACH',
    storyBrief:
      '[ACT I, CH 01 // BORDER PERIMETER GATE, 00:19]\nARIA: "Every outer gate is locked behind rotating prime seals and digit parity checks. Brute force trips the perimeter alarms."\nECLIPSE [INTERCEPT]: "Welcome to the wire, Ghost-7. Let\'s see if your math outruns my clock."',
    topics: ['Complexity Analysis', 'Modular Arithmetic', 'Euclidean GCD', 'Factors & Primes'],
    prerequisites: ['N00'],
    mapX: 345,
    mapY: 390,
    badgeTitle: 'Vanguard Breacher',
    themeColor: '#60a5fa',
    roleSummary:
      'Frontline numerical specialist collapsing brute-force checks into logarithmic GCD reductions and sqrt(n) divisor sweeps.',
    powers: [
      'Verify digit symmetries in O(log10 n) without string heap allocations',
      'Compute Euclidean GCD(a, b) in O(log(min(a,b))) cycles',
      'Audit all symmetric factors (d, n/d) cleanly up to floor(sqrt(n))',
    ],
    complexityProfile: [
      { operation: 'Digit Reversal / Parity', time: 'O(log10 n)', space: 'O(1)' },
      { operation: 'Euclidean GCD', time: 'O(log min(a,b))', space: 'O(1)' },
      { operation: 'Divisor / Primality Scan', time: 'O(sqrt(n))', space: 'O(1)' },
    ],
    doctrine: [
      'Avoid squaring sqrt(n) inside float traps: write `d * d <= n` strictly in integer arithmetic.',
      'Guard negative signs cleanly before extracting base-10 digits.',
    ],
  }),
  buildSector({
    id: 'N02',
    code: 'N02',
    orderIndex: 3,
    tier: 1,
    track: 'INTERVIEW_CORE',
    agentName: 'Vanguard Arrays & Cadence',
    agentRank: 'Frontline Assault',
    subtitle: 'Kadane, Running State & Matrices',
    codename: 'CHAPTER 02 // SENSOR BUFFER SWEEP',
    storyBrief:
      '[ACT I, CH 02 // OUTER BUNKER SENSOR BAY, 00:42]\nKNOX: "We\'re inside the first bunker, and raw telemetry buffers are flooding the screens—thousands of spikes per second."\nVANCE: "Don\'t rescan what already passed. Lock onto peak bursts and silent relays in one clean sweep."',
    topics: ['Dynamic Arrays', 'Kadane Algorithm', 'Prefix/Suffix Products', 'Matrix Traversal'],
    prerequisites: ['N01'],
    mapX: 545,
    mapY: 220,
    badgeTitle: 'Cadence Striker',
    themeColor: '#38bdf8',
    roleSummary:
      'Contiguous array assault unit holding tight single-pass running states to crush O(n^2) loops.',
    powers: [
      'Track peak subarray bursts via single-pass Kadane cadence',
      'Build directional prefix + suffix passes without dividing by zero',
      'Execute Boyer-Moore consensus cancellation in strictly O(1) RAM',
    ],
    complexityProfile: [
      { operation: 'Kadane Running Sum', time: 'O(n)', space: 'O(1)' },
      { operation: 'Prefix/Suffix Exclusion', time: 'O(n)', space: 'O(1) extra' },
      { operation: 'Boyer-Moore Majority', time: 'O(n)', space: 'O(1)' },
    ],
    doctrine: [
      'Never initialize Kadane maxSum to 0 when all readings can be negative—seed with `nums[0]`.',
      'Directional two-pass sweeps often solve array-wide exclusion constraints safely.',
    ],
  }),
  buildSector({
    id: 'N03',
    code: 'N03',
    orderIndex: 4,
    tier: 1,
    track: 'INTERVIEW_CORE',
    agentName: 'Scout Hashing & Prefix',
    agentRank: 'Recon Intel',
    subtitle: 'Hash Maps & Prefix Sums',
    codename: 'CHAPTER 03 // TELEMETRY DELTA LEDGER',
    storyBrief:
      '[ACT I, CH 03 // SIGNAL INTERCEPT DESK, 01:05]\nARIA: "Eclipse shredded the launch coordinates into scattered packets—even negative interference readings mixed right in."\nVANCE: "Keep a live ledger of every reading you pass. When the missing complement pings, strike on contact."',
    topics: ['Hash Maps', 'Hash Sets', 'Prefix Sums', 'Complement Lookup'],
    prerequisites: ['N01'],
    mapX: 545,
    mapY: 560,
    badgeTitle: 'Prefix Tracer',
    themeColor: '#22d3ee',
    roleSummary:
      'Trades O(n) lookup tables for instant O(1) complement retrieval, neutralizing nested O(n^2) search scans.',
    powers: [
      'Resolve Two Sum complements and frequency buckets in O(1) average time',
      'Count exact subarray sums across negative dips using cumulative prefix maps',
      'Recognize canonical streak heads cleanly without sorting',
    ],
    complexityProfile: [
      { operation: 'Hash Complement Lookup', time: 'O(n)', space: 'O(n)' },
      { operation: 'Prefix Sum Ledger', time: 'O(n)', space: 'O(n)' },
    ],
    doctrine: [
      'Seed `prefixCounts[0] = 1` before iterating so subarrays anchored at index 0 count properly.',
      'Reach for Prefix + HashMap (not Sliding Window) whenever inputs contain negatives or zeros.',
    ],
  }),
  buildSector({
    id: 'N04',
    code: 'N04',
    orderIndex: 5,
    tier: 1,
    track: 'INTERVIEW_CORE',
    agentName: 'Striker Two Pointers',
    agentRank: 'Pinch Assault',
    subtitle: 'Converging & 3-Way Pointers',
    codename: 'CHAPTER 04 // DUAL-EDGE CONTAINMENT',
    storyBrief:
      '[ACT I, CH 04 // HYDRAULIC FLOODGATE CORRIDOR, 01:28]\nKNOX: "Bulkheads are closing from both ends of the tunnel, Ghost-7—and the trench drains are backed up to the ceiling."\nVANCE: "Work both flanks inward at once. Drop the weaker barrier, hold the high wall, and move."',
    topics: ['Opposite-End Pointers', 'Fast & Slow Cursors', '3-Way Partitioning', 'Sorted Pairs'],
    prerequisites: ['N02'],
    mapX: 755,
    mapY: 220,
    badgeTitle: 'Flank Striker',
    themeColor: '#38bdf8',
    roleSummary:
      'Dual-cursor vanguard closing flanks inward or pacing fast/slow links in strictly O(1) auxiliary registers.',
    powers: [
      'Advance the limiting wall in Floodgate Containment cleanly without losing optimal width',
      'Partition 3-tier flags via low/mid/high in a single linear pass',
      'Isolate rain trapped between flanking height barriers',
    ],
    complexityProfile: [
      { operation: 'Opposite-End Pinch', time: 'O(n)', space: 'O(1)' },
      { operation: '3-Way Partition', time: 'O(n)', space: 'O(1)' },
    ],
    doctrine: [
      'Wait before stepping `mid` onward after swapping `mid` down from `high`.',
      'Sort before opposite-end pointers whenever relative ordering is flexible.',
    ],
  }),
  buildSector({
    id: 'N05',
    code: 'N05',
    orderIndex: 6,
    tier: 1,
    track: 'INTERVIEW_CORE',
    agentName: 'Tracker Sliding Window',
    agentRank: 'Radar Recon',
    subtitle: 'Variable & Fixed Windows',
    codename: 'CHAPTER 05 // ROLLING RADAR APERTURE',
    storyBrief:
      '[ACT I, CH 05 // RADAR LISTENING POST, 01:51]\nARIA: "Their encrypted carrier never pauses—it\'s one endless transmission stream. We need the cleanest burst hidden inside it."\nVANCE: "Keep a live aperture rolling over the feed. Expand till it cracks, tighten till it holds."',
    topics: ['Variable Sliding Window', 'Frequency Maps', 'Monotonic Deque', 'Subarray Invariants'],
    prerequisites: ['N03'],
    mapX: 755,
    mapY: 560,
    badgeTitle: 'Window Tracker',
    themeColor: '#06b6d4',
    roleSummary:
      'Maintains monotonic contiguous slices dynamically in amortized O(n) by updating only entering and exiting endpoints.',
    powers: [
      'Adjust variable apertures dynamically to sustain uniqueness or match budgets',
      'Track O(1) validity flags (`have === need`) instead of rescanning character maps',
      'Coordinate with Sentinel Monotonic Deque (N06) for Sliding Window Maximum',
    ],
    complexityProfile: [
      { operation: 'Variable Window', time: 'O(n) amortized', space: 'O(k) charset/map' },
      { operation: 'Fixed Max Deque Window', time: 'O(n)', space: 'O(k)' },
    ],
    doctrine: [
      'Each boundary element enters and exits at most once, guaranteeing O(n) total pointer steps.',
      'Validate non-negativity/monotonicity before committing to Sliding Window.',
    ],
  }),
  buildSector({
    id: 'N06',
    code: 'N06',
    orderIndex: 7,
    tier: 1,
    track: 'INTERVIEW_CORE',
    agentName: 'Sentinel Stacks & Monotonic',
    agentRank: 'Deck Shield',
    subtitle: 'LIFO, Traps & Monotonic Queues',
    codename: 'CHAPTER 06 // COMMAND DECK LIFO',
    storyBrief:
      '[ACT I, CH 06 // COMMAND DECK AIRLOCKS, 02:14]\nKNOX: "Nested blast doors ahead—one mismatched seal vents the whole deck, and reactor heat spikes are climbing fast."\nVANCE: "Last seal opened, first seal closed. Watch the horizon for the next thermal surge and clear the monolith."',
    topics: ['Stacks', 'Monotonic Stack', 'Monotonic Deque', 'Expression Parsing'],
    prerequisites: ['N02', 'N03'],
    arsenalRequiredCount: 1,
    mapX: 965,
    mapY: 220,
    badgeTitle: 'Monotonic Sentinel',
    themeColor: '#818cf8',
    roleSummary:
      'LIFO & Horizon specialist using monotonic order invariants to match nested seals and next-greater spikes linearly.',
    powers: [
      'Validate balanced airlocks and unwind postfix RPN artillery equations',
      'Discard strictly dominated elements on a monotonic stack in O(n) total pops',
      'Back up Tracker Sliding Window (N05) via double-ended decreasing queues',
    ],
    complexityProfile: [
      { operation: 'LIFO Stack Parse', time: 'O(n)', space: 'O(n)' },
      { operation: 'Monotonic Next-Greater', time: 'O(n) amortized', space: 'O(n)' },
    ],
    doctrine: [
      'Push indices rather than raw values onto monotonic stacks so index gaps compute directly.',
      'Arsenal Gate 1: Clear 1 Live-Fire drill inside Arsenal Range to unlock.',
    ],
  }),
  buildSector({
    id: 'N07',
    code: 'N07',
    orderIndex: 8,
    tier: 1,
    track: 'INTERVIEW_CORE',
    agentName: 'Courier Linked Lists',
    agentRank: 'Pointer Specialist',
    subtitle: 'Reversal, Cycles & K-Merge',
    codename: 'CHAPTER 07 // RELAY CHAIN COURIERS',
    storyBrief:
      '[ACT I, CH 07 // OPTICAL RELAY CONDUIT, 02:39]\nARIA: "Eclipse severed the main trunk. All that\'s left are fragile single-hop courier nodes dangling in the dark."\nVANCE: "Rewire the chain in place without dropping a single link. When K streams collide, call Gunner for backup."',
    topics: ['Singly/Doubly Linked Lists', 'Dummy Head Pattern', 'In-Place Reversal', 'Cycle Detection'],
    prerequisites: ['N04'],
    mapX: 965,
    mapY: 560,
    badgeTitle: 'Relay Courier',
    themeColor: '#c084fc',
    roleSummary:
      'Non-contiguous node pointer engineer mastering dummy sentinels, O(1) reversals, cycle hunts, and k-way merges.',
    powers: [
      'Rewire head and tail pointers cleanly without losing dangling downstream nodes',
      'Anchor edge mutations behind dummy sentinels for unified branchless code',
      'Jointly unleash Merge K Lists alongside Gunner Heaps (N17)',
    ],
    complexityProfile: [
      { operation: 'In-Place Reverse / Merge 2', time: 'O(n)', space: 'O(1)' },
      { operation: 'Heap Merge K Lists', time: 'O(N log k)', space: 'O(k)' },
    ],
    doctrine: [
      'Cache `nextNode = curr.next` strictly BEFORE reassigning `curr.next = prev`.',
      'Always advance slow/fast safely with `fast && fast.next` checks.',
    ],
  }),
  buildSector({
    id: 'N08',
    code: 'N08',
    orderIndex: 9,
    tier: 1,
    track: 'INTERVIEW_CORE',
    agentName: 'Marshal Sorting & Intervals',
    agentRank: 'Sector Order',
    subtitle: 'Intervals, Comparators & Select',
    codename: 'CHAPTER 08 // AIRSPACE SLOT ORDERING',
    storyBrief:
      '[ACT I, CH 08 // AIRSPACE CONTROL TOWER, 03:02]\nKNOX: "Recon flight windows are overlapping all over radar—half our drones are about to clip wings mid-air."\nVANCE: "Bring order to the sky first. Merge colliding corridors, slot emergency sorties, and prune what blocks the lane."',
    topics: ['Interval Merging', 'Custom Comparators', 'Partitioning / QuickSelect', 'Order Statistics'],
    prerequisites: ['N04', 'N06'],
    mapX: 1175,
    mapY: 220,
    badgeTitle: 'Order Marshal',
    themeColor: '#60a5fa',
    roleSummary:
      'Canonical comparator architect consolidating overlapping flight corridors and seeding ordered searches.',
    powers: [
      'Collapse fragmented intervals deterministically after start-time sorting',
      'Formulate transitive multi-field comparator rules',
      'Feed Kth Largest threat selection alongside Gunner Heaps (N17)',
    ],
    complexityProfile: [
      { operation: 'Interval Sort & Merge', time: 'O(n log n)', space: 'O(n)' },
      { operation: 'QuickSelect / Heap Kth', time: 'O(n avg) / O(n log k)', space: 'O(1) / O(k)' },
    ],
    doctrine: [
      'Sort by start time to merge overlapping windows; sort by end time to pack maximum disjoint sorties.',
    ],
  }),
  buildSector({
    id: 'N09',
    code: 'N09',
    orderIndex: 10,
    tier: 1,
    track: 'INTERVIEW_CORE',
    agentName: 'Tactician Recursion & D&C',
    agentRank: 'Split Command',
    subtitle: 'Halving, Recurrences & Stack',
    codename: 'CHAPTER 09 // BIFURCATED FIRE-CONTROL',
    storyBrief:
      '[ACT I FINALE // IRONCORE OUTER THRESHOLD, 03:27]\nVANCE: "One last firewall separates the border from IronCore itself—powered by exponential cipher cascades."\nGHOST-7: "Too big to march step by step. Split the problem in half, cut the noise, and crack Act I wide open."',
    topics: ['Recursion Trees', 'Binary Exponentiation', 'Divide & Conquer', 'Call-Stack Framing'],
    prerequisites: ['N01', 'N08'],
    mapX: 1175,
    mapY: 560,
    badgeTitle: 'Act I Tactician',
    themeColor: '#a78bfa',
    roleSummary:
      'Act I capstone calibrating recursive problem reduction and logarithmic binary squaring prior to Act II infiltration.',
    powers: [
      'Compute Pow(x, n) across arbitrary bounds in strict O(log n) multiplications',
      'Decompose symmetric structures into clean base cases + inductive merges',
    ],
    complexityProfile: [
      { operation: 'Binary Exponentiation', time: 'O(log n)', space: 'O(1) iter / O(log n) rec' },
      { operation: 'Divide & Conquer Merge', time: 'O(n log n)', space: 'O(n)' },
    ],
    doctrine: [
      'Widen exponent n to 64-bit integer before negating -2^31.',
      'Never evaluate the same recursive branch twice without saving or halving cleanly.',
    ],
    stopPointNote: 'ACT I COMPLETE (N01–N09): Solid coding interview baseline unlocked. Advance into Act II: IronCore Assault!',
  }),
  // ==================== ACT II: IRONCORE ASSAULT (N10 - N22) ====================
  buildSector({
    id: 'N10',
    code: 'N10',
    orderIndex: 11,
    tier: 2,
    track: 'INTERVIEW_CORE',
    agentName: 'Sniper Binary Search I',
    agentRank: 'Precision Recon',
    subtitle: 'Sorted Index & Rotated Halves',
    codename: 'CHAPTER 10 // HALVING LOCK-ON',
    storyBrief:
      '[ACT II, CH 10 // IRONCORE MISSILE RING, 04:01]\nARIA: "We\'re inside IronCore. Eclipse sabotaged the sorted battery rings—shifted every dial off zero to blind our targeting."\nVANCE: "Half the ring is still ordered on every shot. Cut the search space in two and lock on before they spin again."',
    topics: ['Classic Binary Search', 'Lower/Upper Bounds', 'Rotated Arrays', 'Peak Finding'],
    prerequisites: ['N08'],
    mapX: 1385,
    mapY: 210,
    badgeTitle: 'Precision Sniper',
    themeColor: '#34d399',
    roleSummary:
      'Dedicated index-space Binary Search specialist (cleanly split from answer-space Parametric Search in N11).',
    powers: [
      'Identify the cleanly sorted half around mid in cyclically rotated arrays',
      'Extract exact lower/upper boundary indices without off-by-one loops',
    ],
    complexityProfile: [
      { operation: 'Sorted / Rotated Search', time: 'O(log n)', space: 'O(1)' },
      { operation: 'Twin Bound Probe', time: 'O(log n)', space: 'O(1)' },
    ],
    doctrine: [
      'Check `nums[lo] <= nums[mid]` cleanly to distinguish left-sorted from right-sorted halves.',
      'Ensure pointer updates strictly shrink `[lo, hi]` every iteration to prevent infinite loops.',
    ],
  }),
  buildSector({
    id: 'N11',
    code: 'N11',
    orderIndex: 12,
    tier: 2,
    track: 'INTERVIEW_CORE',
    agentName: 'Ballistic Binary Search II',
    agentRank: 'Parametric Strike',
    subtitle: 'Binary Search on Answer',
    codename: 'CHAPTER 11 // MONOTONIC RANGE CALIBRATION',
    storyBrief:
      '[ACT II, CH 11 // ARMORED CONVOY DEPOT, 04:26]\nKNOX: "No sorted arrays this time, Ghost-7. Command wants the smallest hull and tightest pace that survives a D-day siege."\nVANCE: "Then test the answer itself. If a load holds, squeeze lower; if it snaps, dial higher."',
    topics: ['Parametric Search', 'Monotonic Feasibility', 'Minimax / Maximin', 'Implicit Grids'],
    prerequisites: ['N10'],
    arsenalRequiredCount: 2,
    mapX: 1385,
    mapY: 490,
    badgeTitle: 'Parametric Ace',
    themeColor: '#10b981',
    roleSummary:
      'Searches monotonic answer spaces directly using deterministic feasibility verifiers without explicit arrays.',
    powers: [
      'Solve Minimax / Maximin problems over billion-scale ranges in ~32 predicate checks',
      'Compute Kth elements across implicit m * n grids in O(m log(m*n))',
    ],
    complexityProfile: [
      { operation: 'Parametric Search Loop', time: 'O(verify * log Range)', space: 'O(1)' },
    ],
    doctrine: [
      'Prove monotonicity FIRST: if answer X succeeds, must X+1 (or X-1) also succeed?',
      'Arsenal Gate 2: Clear 2 Live-Fire drills inside Arsenal Range to unlock.',
    ],
  }),
  buildSector({
    id: 'N12',
    code: 'N12',
    orderIndex: 13,
    tier: 2,
    track: 'INTERVIEW_CORE',
    agentName: 'Cipher Bitwise Ops I',
    agentRank: 'Crypto Signal',
    subtitle: 'XOR Pairs, Parity & Bits',
    codename: 'CHAPTER 12 // XOR SIGNAL MASKS',
    storyBrief:
      '[ACT II, CH 12 // SILICON TRANSPONDER VAULT, 04:50]\nARIA: "A rogue transponder is hiding inside paired friendly beacons—buried down at the raw bit register level."\nVANCE: "Strip away the pairs at hardware speed. No extra memory, no wasted cycles—leave the intruder exposed."',
    topics: ['XOR Cancellation', 'Bit Count (Brian Kernighan)', 'Power of Two', 'Parity Registers'],
    prerequisites: ['N01'],
    mapX: 1385,
    mapY: 760,
    badgeTitle: 'Bit Signalist',
    themeColor: '#14b8a6',
    roleSummary:
      'Hardware-level register specialist isolating lone signals via XOR cancellation and Kernighan bit tricks.',
    powers: [
      'Cancel duplicate pairings cleanly in O(n) time and O(1) space via cumulative XOR',
      'Clear rightmost active bits via `n & (n - 1)` in set-bit steps',
    ],
    complexityProfile: [
      { operation: 'Cumulative XOR Scan', time: 'O(n)', space: 'O(1)' },
      { operation: 'Kernighan Popcount', time: 'O(popcount)', space: 'O(1)' },
    ],
    doctrine: [
      'Parenthesize bitwise `&`, `|`, `^` expressions explicitly—comparison `==` binds tighter in most languages!',
    ],
  }),
  buildSector({
    id: 'N13',
    code: 'N13',
    orderIndex: 14,
    tier: 2,
    track: 'INTERVIEW_CORE',
    agentName: 'Enigma Bitmasks & Ranges II',
    agentRank: 'Mask Warfare',
    subtitle: 'Range AND, Josephus & Masks',
    codename: 'CHAPTER 13 // SUBSET REGISTER SWEEP',
    storyBrief:
      '[ACT II, CH 13 // SUB-LEVEL CRYPTO LAB, 05:14]\nARIA: "Eclipse escalated—two billion consecutive beacon IDs are jamming the mask bus, and two rogue units just split ranks."\nECLIPSE [INTERCEPT]: "Linear scans won\'t finish before dawn, Ghost-7. Let\'s see you read the binary bones."',
    topics: ['Common Prefix Range AND', 'Josephus Bit Rotation', 'Bitmask Enumeration', 'Signed Shift Guards'],
    prerequisites: ['N12'],
    mapX: 1595,
    mapY: 760,
    badgeTitle: 'Enigma Cryptanalyst',
    themeColor: '#0d9488',
    roleSummary:
      'Advances Bitwise Ops into interval common-prefix stabilization and compact bitmask subset encodings.',
    powers: [
      'Reduce huge `[left, right]` Bitwise AND ranges in O(1) (~32 shift iterations)',
      'Solve cyclic survivor eliminations cleanly without building literal circular queues',
    ],
    complexityProfile: [
      { operation: 'Range Bitwise Prefix', time: 'O(1) <= 32 shifts', space: 'O(1)' },
      { operation: 'Mask Subset Enum', time: 'O(2^n)', space: 'O(1)' },
    ],
    doctrine: [
      'Never brute-force `[left..right]` bitwise intervals linearly when bounds hit 2^31.',
      'Prepares full bitmask intuition before Overlord DP (N24) & Cryptographer Tries (N26).',
    ],
  }),
  buildSector({
    id: 'N14',
    code: 'N14',
    orderIndex: 15,
    tier: 2,
    track: 'INTERVIEW_CORE',
    agentName: 'Raider Backtracking',
    agentRank: 'Maze Breacher',
    subtitle: 'Subsets, Permutations & Pruning',
    codename: 'CHAPTER 14 // MINEFIELD PATH PRUNING',
    storyBrief:
      '[ACT II, CH 14 // LASER MINEFIELD DECK, 05:39]\nKNOX: "Every tile ahead branches into ten traps. One bad turret placement lights up the whole crossfire grid."\nVANCE: "Step forward, test the line, and roll clean back the instant a branch fails. Leave zero footprints behind."',
    topics: ['Choose-Explore-Unchoose', 'Combinatorial Search', 'Constraint Pruning', 'State Rollback'],
    prerequisites: ['N09'],
    mapX: 1595,
    mapY: 490,
    badgeTitle: 'Shadow Raider',
    themeColor: '#f472b6',
    roleSummary:
      'Systematic state-space explorer exercising choose -> recurse -> unchoose pruning before DP memoization.',
    powers: [
      'Generate duplicate-free subsets, combinations, and permutations reliably',
      'Eliminate illegal search subtrees early with diagonal/column/budget pruning',
    ],
    complexityProfile: [
      { operation: 'Subsets / Combinations', time: 'O(2^n)', space: 'O(n) depth' },
      { operation: 'Permutations / Constraints', time: 'O(n! pruned)', space: 'O(n)' },
    ],
    doctrine: [
      'Clone mutable accumulator lists when recording terminal base-case answers.',
      'Sort first whenever avoiding duplicate sibling permutations or sums.',
    ],
  }),
  buildSector({
    id: 'N15',
    code: 'N15',
    orderIndex: 16,
    tier: 2,
    track: 'INTERVIEW_CORE',
    agentName: 'Recon Binary Trees',
    agentRank: 'Aerial Drone',
    subtitle: 'DFS, BFS & Subtree Depth',
    codename: 'CHAPTER 15 // COMMAND TREE RELAY',
    storyBrief:
      '[ACT II, CH 15 // AERIAL COMMAND HIERARCHY, 06:03]\nARIA: "IronCore splits its power down a towering binary relay tree. We need its deepest span and hottest surge line."\nVANCE: "Launch Recon drones top to bottom—gather every branch report cleanly before calling the strike."',
    topics: ['Preorder / Inorder / Postorder', 'Level-Order BFS', 'Max Depth & Diameter', 'LCA Logic'],
    prerequisites: ['N06', 'N09'],
    mapX: 1595,
    mapY: 210,
    badgeTitle: 'Aerial Recon',
    themeColor: '#38bdf8',
    roleSummary:
      'Core binary tree DFS/BFS operator passing bottom-up subtree heights cleanly while updating global metrics.',
    powers: [
      'Master Preorder, Inorder, Postorder, and queue-buffered Level-Order traversals',
      'Compute tree depth, diameter, and Lowest Common Ancestors in single O(n) passes',
    ],
    complexityProfile: [
      { operation: 'Tree DFS / BFS', time: 'O(n)', space: 'O(h) stack / O(w) queue' },
    ],
    doctrine: [
      'Separate what each subtree computes globally (diameter) from what it returns upward (max single arm height).',
    ],
  }),
  buildSector({
    id: 'N16',
    code: 'N16',
    orderIndex: 17,
    tier: 2,
    track: 'INTERVIEW_CORE',
    agentName: 'Arbiter Search Trees',
    agentRank: 'Vault Warden',
    subtitle: 'BST Bounds, Kth & LCA',
    codename: 'CHAPTER 16 // ORDERED VAULT LOOKUP',
    storyBrief:
      '[ACT II, CH 16 // ORDERED SECURITY VAULT, 06:28]\nARIA: "This vault looks like an ordered registry, but Eclipse planted decoy keys deep in the subtrees to fool naive checks."\nVANCE: "Trust no local neighbor—enforce global bounds from the root down, then pull our clearance key."',
    topics: ['BST Invariants', 'Range Validation', 'Kth Smallest Inorder', 'BST LCA'],
    prerequisites: ['N15'],
    mapX: 1805,
    mapY: 210,
    badgeTitle: 'Vault Arbiter',
    themeColor: '#6366f1',
    roleSummary:
      'Ordered tree specialist enforcing strict (min, max) global invariants and O(h) BST traversal lookups.',
    powers: [
      'Validate strict global BST intervals rather than shallow local child tests',
      'Halve search routes via `root.val` ordering during LCA & Kth smallest lookups',
    ],
    complexityProfile: [
      { operation: 'Balanced BST Search/LCA', time: 'O(h)', space: 'O(h)' },
      { operation: 'BST Validation', time: 'O(n)', space: 'O(h)' },
    ],
    doctrine: [
      'Use strict `<` bounds rather than `<=` and verify full ancestor intervals downward.',
    ],
  }),
  buildSector({
    id: 'N17',
    code: 'N17',
    orderIndex: 18,
    tier: 2,
    track: 'INTERVIEW_CORE',
    agentName: 'Gunner Heaps & Top-K',
    agentRank: 'Heavy Support',
    subtitle: 'Priority Queues & K-Merge',
    codename: 'CHAPTER 17 // PRIORITY THREAT QUEUE',
    storyBrief:
      '[ACT II, CH 17 // ARTILLERY INTERCEPT BATTERY, 06:52]\nKNOX: "Incoming barrage from every compass bearing! We don\'t have time to sort every shell—only the deadliest K matter right now."\nVANCE: "Keep the priority queue hot, Gunner. Neutralize peak threats first and respect the cooldown clock."',
    topics: ['Min/Max Binary Heaps', 'Top-K Pattern', 'K-Way Merge', 'Two-Heap Median'],
    prerequisites: ['N08', 'N15'],
    mapX: 1805,
    mapY: 490,
    badgeTitle: 'Heavy Gunner',
    themeColor: '#f59e0b',
    roleSummary:
      'Real-time priority triage unit unlocking bounded Top-K extraction, Merge K Streams, and Dijkstra scheduling.',
    powers: [
      'Isolate Kth Largest threats using a bounded size-k Min-Heap',
      'Balance twin Max/Min heaps for live O(log n) streaming medians',
    ],
    complexityProfile: [
      { operation: 'Top-K Priority Queue', time: 'O(n log k)', space: 'O(k)' },
      { operation: 'Stream Median Push', time: 'O(log n)', space: 'O(n)' },
    ],
    doctrine: [
      'Keep a Min-Heap of size K for Kth Largest (evicting smallest losers!), and Max-Heap for Kth Smallest.',
    ],
  }),
  buildSector({
    id: 'N18',
    code: 'N18',
    orderIndex: 19,
    tier: 2,
    track: 'INTERVIEW_CORE',
    agentName: 'Quartermaster Greedy',
    agentRank: 'Supply Command',
    subtitle: 'Reachability, Fuel & Scheduling',
    codename: 'CHAPTER 18 // SCARCE SUPPLY RATIONING',
    storyBrief:
      '[ACT II, CH 18 // IRONCORE DESERT CAUSEWAY, 07:19]\nKNOX: "Bridges are blown, fuel depots are half-dry, and rations are thin. One greedy mistake strands the convoy in the dunes."\nVANCE: "Push the reach frontier as far as it goes—and when fuel runs short, remember the richest depot you passed."',
    topics: ['Greedy Invariants', 'Reachability Frontier', 'Circular Fuel Balance', 'Exchange Arguments'],
    prerequisites: ['N08', 'N17'],
    arsenalRequiredCount: 3,
    mapX: 1805,
    mapY: 760,
    badgeTitle: 'Chief Quartermaster',
    themeColor: '#eab308',
    roleSummary:
      'Locks provably optimal local choices in O(n) time while recognizing exact edge cases requiring DP fallback.',
    powers: [
      'Track monotonic `maxReach` frontiers across broken bridge arrays in O(n)',
      'Solve circular net-tank resets cleanly without nested O(n^2) simulations',
    ],
    complexityProfile: [
      { operation: 'Jump / Gas Station Scan', time: 'O(n)', space: 'O(1)' },
      { operation: 'Regret Heap Schedule', time: 'O(n log n)', space: 'O(n)' },
    ],
    doctrine: [
      'Stress-test Greedy with small counterexamples (like odd coin packs) to verify when DP is mandatory.',
      'Arsenal Gate 3: Clear 3 Live-Fire drills inside Arsenal Range to unlock.',
    ],
  }),
  buildSector({
    id: 'N19',
    code: 'N19',
    orderIndex: 20,
    tier: 2,
    track: 'INTERVIEW_CORE',
    agentName: 'Cartographer Graphs I',
    agentRank: 'Theater Mapping',
    subtitle: 'DFS/BFS Grids & Components',
    codename: 'CHAPTER 19 // UNDERGROUND BUNKER GRID',
    storyBrief:
      '[ACT II, CH 19 // FLOODED SUBTERRANEAN LABYRINTH, 07:45]\nARIA: "Below the fortress sits a drowned bunker grid—and Eclipse just released a corrosive signal spreading from multiple hubs at once."\nVANCE: "Map every pocket, clock the contamination wavefront, and carve the shortest exit through the minefield."',
    topics: ['Adjacency Lists', 'Grid DFS / BFS', 'Multi-Source BFS', 'Bipartite & Cycles'],
    prerequisites: ['N06', 'N15'],
    mapX: 2015,
    mapY: 220,
    badgeTitle: 'Grid Cartographer',
    themeColor: '#22d3ee',
    roleSummary:
      'Unweighted graph & grid explorer mastering flood-fill DFS, shortest-hop BFS, multi-source waves, and cycle guards.',
    powers: [
      'Compute minimum hop counts cleanly with level-by-level BFS frontiers',
      'Tag visited states ON ENQUEUE to eliminate duplicate queue bursts',
    ],
    complexityProfile: [
      { operation: 'Graph DFS / BFS', time: 'O(V + E)', space: 'O(V)' },
      { operation: 'Grid Flood-Fill', time: 'O(R * C)', space: 'O(R * C)' },
    ],
    doctrine: [
      'Mark visited immediately when queuing a neighbor, NEVER after dequeuing it.',
    ],
  }),
  buildSector({
    id: 'N20',
    code: 'N20',
    orderIndex: 21,
    tier: 2,
    track: 'INTERVIEW_CORE',
    agentName: 'Pathfinder Graphs II',
    agentRank: 'Route Command',
    subtitle: 'Topo Sort, Dijkstra & Bellman',
    codename: 'CHAPTER 20 // SHORTEST EXTRACTION ROUTE',
    storyBrief:
      '[ACT II, CH 20 // WEIGHTED EXTRACTION TUNNELS, 08:11]\nKNOX: "Ordnance assembly orders are tangled in dependencies, and every escape tunnel carries a different latency or elevation toll."\nVANCE: "Break the deadlock first, then relax the weighted lanes—every millisecond counts on extraction."',
    topics: ['Topological Sort (Kahn)', 'Dijkstra Shortest Path', 'Bellman-Ford', 'DAG Scheduling'],
    prerequisites: ['N17', 'N19'],
    mapX: 2015,
    mapY: 560,
    badgeTitle: 'Route Pathfinder',
    themeColor: '#0ea5e9',
    roleSummary:
      'Weighted graph commander routing minimum-latency paths and dependency build orders across DAGs.',
    powers: [
      'Detect directed deadlock cycles cleanly via Kahn in-degree queues',
      'Deploy Min-Heap Dijkstra relaxation in O(E log V) across non-negative weights',
    ],
    complexityProfile: [
      { operation: 'Kahn Topo Sort', time: 'O(V + E)', space: 'O(V + E)' },
      { operation: 'Dijkstra Min-Heap', time: 'O(E log V)', space: 'O(V + E)' },
    ],
    doctrine: [
      'Skip outdated heap entries via `if (d > dist[u]) continue;` before relaxing neighbors.',
    ],
  }),
  buildSector({
    id: 'N21',
    code: 'N21',
    orderIndex: 22,
    tier: 2,
    track: 'INTERVIEW_CORE',
    agentName: 'Strategist 1D DP & LIS',
    agentRank: 'DP Vanguard',
    subtitle: 'Linear States & Recurrences',
    codename: 'CHAPTER 21 // FIRST WAR-GAME CACHE',
    storyBrief:
      '[ACT II, CH 21 // WAR-GAME TACTICAL ROOM, 08:38]\nARIA: "Raw recursion just hit a brick wall—the same sector sub-problems keep repeating millions of times over."\nVANCE: "Then stop solving yesterday twice. Cache every rung along the line and ride the rising signal straight up."',
    topics: ['1D Tabulation', 'State Space Compression', 'Non-Adjacent Choice', 'LIS Optimization'],
    prerequisites: ['N09', 'N14'],
    arsenalRequiredCount: 4,
    mapX: 2225,
    mapY: 210,
    badgeTitle: '1D DP Strategist',
    themeColor: '#a855f7',
    roleSummary:
      'First dedicated DP unit (1D Linear & LIS)—isolates recurrence formulation before multi-dimensional states.',
    powers: [
      'Translate overlapping recursion branches into crystal-clear O(n) 1D loops',
      'Compress rolling adjacent states down to O(1) auxiliary variables',
    ],
    complexityProfile: [
      { operation: '1D Linear Recurrence', time: 'O(n)', space: 'O(1) rolling' },
      { operation: 'Patience LIS + BS', time: 'O(n log n)', space: 'O(n)' },
    ],
    doctrine: [
      'Define exact meaning of `dp[i]` in plain prose BEFORE writing a single transition.',
      'Arsenal Gate 4: Clear 4 Live-Fire drills inside Arsenal Range to unlock.',
    ],
  }),
  buildSector({
    id: 'N22',
    code: 'N22',
    orderIndex: 23,
    tier: 2,
    track: 'INTERVIEW_CORE',
    agentName: 'Logistician Knapsack DP II',
    agentRank: 'Payload Planner',
    subtitle: 'Coin Change & 0/1 Subset Sum',
    codename: 'CHAPTER 22 // MUNITIONS PAYLOAD SPLIT',
    storyBrief:
      '[ACT II FINALE // MUNITIONS ARMORY, 09:04]\nKNOX: "Greedy charges won\'t match the Citadel breach weight—we need exact payloads and balanced polarity splits."\nGHOST-7: "Lock the capacity table and watch the sweep direction. Clear this armory and IronCore is ours."',
    topics: ['Unbounded Knapsack', '0/1 Knapsack', 'Subset Partition', 'Loop Direction Control'],
    prerequisites: ['N21'],
    mapX: 2225,
    mapY: 560,
    badgeTitle: 'Knapsack Logistician',
    themeColor: '#c084fc',
    roleSummary:
      'Second DP division dedicated solely to target-capacity budgets, contrasting 0/1 backward sweeps vs unbounded coins.',
    powers: [
      'Solve Coin Change & Subset Partition reliably when Greedy fails',
      'Compress 2D capacity grids down to fast 1D rolling sweeps cleanly',
    ],
    complexityProfile: [
      { operation: '0/1 or Unbounded Knapsack', time: 'O(n * W)', space: 'O(W)' },
    ],
    doctrine: [
      '0/1 Knapsack sweeps weight DOWNWARD (`W..w`); Unbounded Knapsack sweeps UPWARD (`w..W`).',
    ],
    stopPointNote: 'ACT II COMPLETE (N10–N22): Ready for ~85% of top-tier SDE interviews! Proceed to Act III for high-bar Endgame mastery.',
  }),
  // ==================== ACT III: ECLIPSE ENDGAME (N23 - N29) ====================
  buildSector({
    id: 'N23',
    code: 'N23',
    orderIndex: 24,
    tier: 3,
    track: 'BLACK_OPS',
    agentName: 'Siege 2D Grid & String DP',
    agentRank: 'Matrix Spec-Ops',
    subtitle: '2D Paths, LCS & Edit Distance',
    codename: 'CHAPTER 23 // TERRAIN & TRANSCRIPT MATRIX',
    storyBrief:
      '[ACT III, CH 23 // OBSIDIAN CITADEL CRATER RING, 10:12]\nARIA: "Welcome to Endgame. Two-dimensional kill zones surround the Citadel, and Eclipse\'s firmware transcripts are drifting apart."\nVANCE: "Chart the safest grid crossing and patch the cipher delta cell by cell—no shortcut survives here."',
    topics: ['2D Grid DP', 'Longest Common Subsequence', 'Edit Distance', 'Stock State Machines'],
    prerequisites: ['N21', 'N22'],
    mapX: 2435,
    mapY: 210,
    badgeTitle: 'Siege Breacher',
    themeColor: '#f43f5e',
    roleSummary:
      'Third DP unit mastering 2D coordinate matrices, dual-string alignment (LCS / Edit Distance), and row-rolling.',
    powers: [
      'Traverse matrix counts safely and optimize 2D DP memory to O(n) rows',
      'Solve string transformation & alignment distances cleanly',
    ],
    complexityProfile: [
      { operation: '2D Grid / LCS / Edit DP', time: 'O(m * n)', space: 'O(min(m, n))' },
    ],
    doctrine: [
      'Always pad tables to `(m+1) x (n+1)` so index 0 represents empty-string base conditions cleanly.',
    ],
  }),
  buildSector({
    id: 'N24',
    code: 'N24',
    orderIndex: 25,
    tier: 3,
    track: 'BLACK_OPS',
    agentName: 'Overlord Tree & Mask DP',
    agentRank: 'Endgame Tactical',
    subtitle: 'Interval, Tree & Bitmask DP',
    codename: 'CHAPTER 24 // BITMASK SQUADRON SYNC',
    storyBrief:
      '[ACT III, CH 24 // CITADEL COMMAND NEXUS, 10:44]\nECLIPSE [INTERCEPT]: "Impressive, Ghost-7. Now coordinate every relay subtree, mine sequence, and squadron mask simultaneously."\nVANCE: "Compress the whole squad into bits and sweep bottom-up. Show this machine what endgame tactics look like."',
    topics: ['Tree DP (Take/Skip)', 'Bitmask DP (N <= 20)', 'Interval DP', 'State Compression'],
    prerequisites: ['N13', 'N15', 'N23'],
    mapX: 2435,
    mapY: 560,
    badgeTitle: 'DP Overlord',
    themeColor: '#e11d48',
    roleSummary:
      'Fourth & apex interview DP unit uniting Tree state tuples, Interval subarrays, and Bitmask TSP compression.',
    powers: [
      'Bubble `[withRoot, withoutRoot]` tuples bottom-up across binary hierarchies',
      'Compress subset-permutation searches for N <= 20 via `[mask]` bitmasks',
    ],
    complexityProfile: [
      { operation: 'Tree DP', time: 'O(n)', space: 'O(h)' },
      { operation: 'Bitmask / Interval DP', time: 'O(n * 2^n) / O(n^3)', space: 'O(2^n) / O(n^2)' },
    ],
    doctrine: [
      'In Interval DP, always expand length `len = 2..n` outside start `l` so smaller blocks resolve first.',
    ],
  }),
  buildSector({
    id: 'N25',
    code: 'N25',
    orderIndex: 26,
    tier: 3,
    track: 'BLACK_OPS',
    agentName: 'Architect Cache & Design',
    agentRank: 'Systems Core',
    subtitle: 'LRU Cache, O(1) Stores & Queues',
    codename: 'CHAPTER 25 // CORE BUNKER HARDWARE',
    storyBrief:
      '[ACT III, CH 25 // CORE HARDWARE RACKS, 11:15]\nARIA: "Eclipse is hammering our command servers with millions of live queries. Anything slower than constant time melts the rack."\nVANCE: "Fuse hash speed with linked precision. Hold every eviction contract under fire—zero latency spikes."',
    topics: ['LRU / LFU Design', 'O(1) Hash + Array', 'Time-Keyed Search', 'Composite APIs'],
    prerequisites: ['N03', 'N07', 'N17'],
    mapX: 2645,
    mapY: 210,
    badgeTitle: 'Core Architect',
    themeColor: '#fb923c',
    roleSummary:
      'Composite data structure designer guaranteeing O(1) / O(log n) SLAs by fusing Maps, DLLs, and Arrays.',
    powers: [
      'Architect full O(1) LRU & LFU caches behind dummy doubly-linked sentinels',
      'Perform O(1) Randomized Set deletions via swap-with-last map updates',
    ],
    complexityProfile: [
      { operation: 'LRU get / put', time: 'O(1)', space: 'O(capacity)' },
      { operation: 'Insert / Delete / Rand', time: 'O(1)', space: 'O(n)' },
    ],
    doctrine: [
      'Keep dummy head & tail pointers so DLL unlinks never special-case empty or 1-element states.',
    ],
  }),
  buildSector({
    id: 'N26',
    code: 'N26',
    orderIndex: 27,
    tier: 3,
    track: 'BLACK_OPS',
    agentName: 'Cryptographer Tries',
    agentRank: 'Cipher Tree',
    subtitle: 'Prefix Trees & XOR Tries',
    codename: 'CHAPTER 26 // PREFIX CALLSIGN TREE',
    storyBrief:
      '[ACT III, CH 26 // ENCRYPTED CALLSIGN TOWER, 11:46]\nARIA: "Millions of enemy callsigns and 32-bit frequency keys are saturating comms—shared prefixes everywhere."\nVANCE: "Build the prefix tree right down to the individual bits. Strip the callsigns and isolate the loudest XOR pair."',
    topics: ['Prefix Tries', 'Wildcard Trie DFS', 'Bitwise XOR Trie', 'Word Pruning'],
    prerequisites: ['N13', 'N25'],
    arsenalRequiredCount: 5,
    mapX: 2645,
    mapY: 560,
    badgeTitle: 'Trie Cryptographer',
    themeColor: '#f97316',
    roleSummary:
      'Hierarchical prefix and MSB-to-LSB Bitwise Trie architect powering O(L) prefix autocomplete & max-XOR.',
    powers: [
      'Evaluate prefix matching and wildcard queries cleanly in O(word_length)',
      'Maximize bitwise XOR across large arrays in O(32n) via binary Tries',
    ],
    complexityProfile: [
      { operation: 'Prefix Insert/Lookup', time: 'O(L)', space: 'O(sum L)' },
      { operation: 'Bitwise 32-Bit XOR Trie', time: 'O(32n)', space: 'O(32n)' },
    ],
    doctrine: [
      'Prune matched leaf words inside Grid Word Search Tries to collapse backtracking complexity.',
      'Arsenal Gate 5: Clear 5 Live-Fire drills inside Arsenal Range to unlock.',
    ],
  }),
  buildSector({
    id: 'N27',
    code: 'N27',
    orderIndex: 28,
    tier: 3,
    track: 'BLACK_OPS',
    agentName: 'Warden Union-Find & MST',
    agentRank: 'Grid Bastion',
    subtitle: 'DSU Connectivity & Spanning',
    codename: 'CHAPTER 27 // DYNAMIC LINK GRID',
    storyBrief:
      '[ACT III, CH 27 // CITADEL FIBER JUNCTION, 12:18]\nKNOX: "Sabotage teams are splicing and cutting fiber trunks live—somewhere in that mesh is a cyclic loop masking Eclipse\'s backup."\nVANCE: "Merge live alliances in near-constant time, snip the redundant wire, and span every tower on minimal cable."',
    topics: ['Disjoint Set Union', 'Path Compression', 'Union by Rank/Size', 'Kruskal MST'],
    prerequisites: ['N19', 'N20'],
    mapX: 2845,
    mapY: 210,
    badgeTitle: 'Bastion Warden',
    themeColor: '#fb7185',
    roleSummary:
      'Near-constant-time Disjoint Set connectivity & Kruskal Minimum Spanning Tree engineer.',
    powers: [
      'Unite disjoint networks and pinpoint cycle edges in amortized O(alpha(N))',
      'Construct minimum-weight spanning topologies via edge sort + DSU',
    ],
    complexityProfile: [
      { operation: 'Find / Union', time: 'O(alpha(N)) ~ O(1)', space: 'O(N)' },
      { operation: 'Kruskal MST', time: 'O(E log E)', space: 'O(V + E)' },
    ],
    doctrine: [
      'Join root representatives `parent[find(u)] = find(v)` rather than mutating raw child pointers.',
    ],
  }),
  buildSector({
    id: 'N28',
    code: 'N28',
    orderIndex: 29,
    tier: 3,
    track: 'BLACK_OPS',
    agentName: 'Interceptor String Match',
    agentRank: 'Signal Decryption',
    subtitle: 'KMP Prefix & Rolling Hash',
    codename: 'CHAPTER 28 // ROLLING HASH INTERCEPT',
    storyBrief:
      '[ACT III, CH 28 // POLYMORPHIC CIPHER CORE, 12:49]\nARIA: "Eclipse\'s self-mutating worm repeats hidden prefixes to stall naive scanners—classic trap."\nVANCE: "Never backtrack over text we already read. Ride the prefix border table and double-check every rolling window."',
    topics: ['KMP Prefix Function', 'Rabin-Karp Rolling Hash', 'Longest Happy Prefix', 'Anti-Collision Mod'],
    prerequisites: ['N05', 'N26'],
    mapX: 2845,
    mapY: 490,
    badgeTitle: 'Cipher Interceptor',
    themeColor: '#f43f5e',
    roleSummary:
      'Linear pattern matcher combining deterministic KMP prefix borders with collision-guarded rolling hashes.',
    powers: [
      'Avoid text backtracking using Longest Prefix-Suffix (`lps[]`) automaton shifts',
      'Binary search duplicate substrings cleanly via double-modulo Rolling Hash',
    ],
    complexityProfile: [
      { operation: 'KMP Pattern Match', time: 'O(n + m)', space: 'O(m)' },
      { operation: 'Rolling Hash Window', time: 'O(n)', space: 'O(n)' },
    ],
    doctrine: [
      'Always wrap modular subtractions with `+ MOD) % MOD` to avoid negative hash states.',
    ],
  }),
  buildSector({
    id: 'N29',
    code: 'N29',
    orderIndex: 30,
    tier: 3,
    track: 'BLACK_OPS',
    agentName: 'Radar Sweep & Spec Ops',
    agentRank: 'Apex Finale',
    subtitle: 'Sweep Line, Meet-Mid & IronHorizon',
    codename: 'CHAPTER 29 // OPERATION IRONHORIZON FINALE',
    storyBrief:
      '[ACT III FINALE // OBSIDIAN CITADEL SUMMIT, 13:30]\nECLIPSE [INTERCEPT]: "All twenty-eight sectors breached... Impossible. Unleash every timeline, every split payload, every radar wave!"\nGHOST-7: "Sweep the skyline, split the storm down the middle, and pull the plug. Operation IronHorizon ends tonight."',
    topics: ['Sweep Line Events', 'Active Heap Tracking', 'Meet in the Middle', 'Reservoir & Random'],
    prerequisites: ['N11', 'N24', 'N27'],
    arsenalRequiredCount: 6,
    mapX: 2845,
    mapY: 760,
    badgeTitle: 'IronHorizon Victor',
    themeColor: '#f59e0b',
    roleSummary:
      'Operation IronHorizon Endgame Finale uniting Sweep Line timelines, active heaps, and Meet-in-the-Middle.',
    powers: [
      'Transform intersecting timelines into O(n log n) event streams',
      'Split intractable N=40 searches cleanly into twin 2^20 Meet-in-the-Middle arrays',
    ],
    complexityProfile: [
      { operation: 'Sweep Line + Heap', time: 'O(n log n)', space: 'O(n)' },
      { operation: 'Meet in the Middle', time: 'O(n * 2^(n/2))', space: 'O(2^(n/2))' },
    ],
    doctrine: [
      'Process end events before start events on identical timestamps when half-open intervals hand off slots.',
      'Arsenal Gate 6: Clear all 6 Arsenal Live-Fire drills to trigger final citadel assault.',
    ],
    stopPointNote: 'OPERATION IRONHORIZON INTERVIEW FRONT CONQUERED (N00–N29)! Optional Black-Vault Archive (V01–V04) unlocked for tournament enthusiasts.',
  }),
  // ==================== OPTIONAL BLACK-VAULT ARCHIVE (V01 - V04) ====================
  buildSector({
    id: 'V01',
    code: 'V01',
    orderIndex: 31,
    tier: 4,
    track: 'BLACK_VAULT',
    agentName: 'Phantom Modular Sieves',
    agentRank: 'Vault Archive',
    subtitle: 'Sieves, Fermat & Combinatorics',
    codename: 'BLACK-VAULT 01 // PRIME MATRIX SIEVES',
    storyBrief:
      '[BLACK-VAULT 01 // SEALED ARCHIVE WING, POST-OP]\nARIA: "The Citadel is dark, Ghost-7—but we uncovered four sealed Black-Vault drives reserved for tournament-grade cryptographers."\nVANCE: "Optional clearance only. Prime sieves, Fermat inverses, and matrix jumps await if you want to push past interview mastery."',
    topics: ['Sieve of Eratosthenes', 'Modular Inverse', 'Extended GCD', 'Matrix Exponentiation'],
    prerequisites: ['N01', 'N09'],
    isMandatory: false,
    mapX: 3095,
    mapY: 210,
    badgeTitle: 'Vault Phantom',
    themeColor: '#64748b',
    roleSummary:
      'Optional Competitive Archive: prime sieves, Fermat inverses, combinatorics, and matrix recurrences.',
    powers: [
      'Precompute primes up to N in O(N log log N) via Eratosthenes sweeps',
      'Evaluate high-step linear recurrences in O(k^3 log N) matrix exponentiation',
    ],
    complexityProfile: [
      { operation: 'Eratosthenes Sieve', time: 'O(n log log n)', space: 'O(n)' },
      { operation: 'Matrix Power', time: 'O(k^3 log n)', space: 'O(k^2)' },
    ],
    doctrine: [
      'Isolate outer composite sweeps starting strictly at `j = i * i` inside prime loops.',
    ],
  }),
  buildSector({
    id: 'V02',
    code: 'V02',
    orderIndex: 32,
    tier: 4,
    track: 'BLACK_VAULT',
    agentName: 'Spectre Range Trees',
    agentRank: 'Vault Archive',
    subtitle: 'BIT, Segment Trees & HLD',
    codename: 'BLACK-VAULT 02 // SEGMENT RANGE ARCHIVE',
    storyBrief:
      '[BLACK-VAULT 02 // DYNAMIC TELEMETRY ARCHIVE, POST-OP]\nKNOX: "Static arrays are child\'s play down here. These drives mutate live segments and query ranges in logarithmic blinks."\nARIA: "Fenwick trees, Lazy Segment Trees, and flattened subtrees—pure high-speed precision."',
    topics: ['Fenwick BIT', 'Segment Trees', 'Lazy Propagation', 'Euler Tour & Lifting'],
    prerequisites: ['N15', 'N29'],
    isMandatory: false,
    mapX: 3095,
    mapY: 430,
    badgeTitle: 'Vault Spectre',
    themeColor: '#64748b',
    roleSummary:
      'Optional Competitive Archive: logarithmic dynamic range structures and tree-interval decompositions.',
    powers: [
      'Update prefixes & ranges cleanly in O(log n) with Fenwick BIT or Lazy Segment Trees',
      'Flatten subtrees into 1D array intervals via Euler Tour entry/exit stamps',
    ],
    complexityProfile: [
      { operation: 'BIT / Lazy SegTree', time: 'O(log n)', space: 'O(n) / O(4n)' },
    ],
    doctrine: [
      'Always push pending lazy propagation markers downward before branching into Segment children.',
    ],
  }),
  buildSector({
    id: 'V03',
    code: 'V03',
    orderIndex: 33,
    tier: 4,
    track: 'BLACK_VAULT',
    agentName: 'Paladin Network Flows',
    agentRank: 'Vault Archive',
    subtitle: 'SCC, Max-Flow & Matching',
    codename: 'BLACK-VAULT 03 // CONDUIT FLOW ARCHIVE',
    storyBrief:
      '[BLACK-VAULT 03 // CONDUIT FLOW ARCHIVE, POST-OP]\nARIA: "Deep network theory from Eclipse\'s earliest blueprints—strongly connected cores, capacity cuts, and convex perimeters."\nVANCE: "Crack the bottlenecks and watch the whole directed mesh collapse into clarity."',
    topics: ['Tarjan SCC & Bridges', 'Dinic Max-Flow', 'Bipartite Matching', 'Convex Hull'],
    prerequisites: ['N20', 'N27'],
    isMandatory: false,
    mapX: 3095,
    mapY: 650,
    badgeTitle: 'Vault Paladin',
    themeColor: '#64748b',
    roleSummary:
      'Optional Competitive Archive: directed Tarjan SCC condensation, Dinic blocking flows, and Bipartite Matching.',
    powers: [
      'Collapse cyclic directed networks into crisp DAGs via Tarjan SCC',
      'Model supply-capacity cuts via Dinic level-graph Max-Flow',
    ],
    complexityProfile: [
      { operation: 'Tarjan SCC / Bridges', time: 'O(V + E)', space: 'O(V + E)' },
      { operation: 'Dinic Max-Flow', time: 'O(V^2 E) / O(E sqrt(V))', space: 'O(V + E)' },
    ],
    doctrine: [
      'Update low-link across back-edges strictly when targets remain on the active Tarjan recursion stack.',
    ],
  }),
  buildSector({
    id: 'V04',
    code: 'V04',
    orderIndex: 34,
    tier: 4,
    track: 'BLACK_VAULT',
    agentName: 'Oracle Meta-Algorithms',
    agentRank: 'Vault Apex',
    subtitle: 'Persistent Trees, Offline & DP Opt',
    codename: 'BLACK-VAULT 04 // ORACLE ARCHIVE APEX',
    storyBrief:
      '[BLACK-VAULT APEX // THE ORACLE CORE, POST-OP]\nECLIPSE [ARCHIVED ECHO]: "If you reached Vault Four, Ghost-7, you aren\'t just an operative anymore—you\'re an architect of time itself."\nVANCE: "Rollback timelines, Suffix Automata, and DP acceleration. Seal the final vault and leave nothing unconquered."',
    topics: ['Rollback DSU', 'Persistent SegTrees', 'DP Opt (CHT/D&C)', 'Suffix Automaton'],
    prerequisites: ['V01', 'V02', 'V03'],
    isMandatory: false,
    mapX: 3095,
    mapY: 855,
    badgeTitle: 'Black-Vault Oracle',
    themeColor: '#94a3b8',
    roleSummary:
      'Optional Tournament Apex: Segment Tree over Time, Rollback DSU, CHT/D&C DP Acceleration, and Suffix Automata.',
    powers: [
      'Replay dynamic edge insertions/deletions offline via Segment Tree over Time + Undo DSU',
      'Index all substrings linearly inside compressed Suffix Automaton state DAGs',
    ],
    complexityProfile: [
      { operation: 'Time-Tree + Undo DSU', time: 'O(q log^2 n)', space: 'O(q log n)' },
      { operation: 'Suffix Automaton', time: 'O(n)', space: 'O(n * sigma)' },
    ],
    doctrine: [
      'Avoid path compression inside Rollback DSU—pair Union-by-Size strictly with an explicit undo history stack.',
    ],
    stopPointNote: 'BLACK-VAULT ARCHIVE SEALED: Full theoretical mastery complete.',
  }),
];
