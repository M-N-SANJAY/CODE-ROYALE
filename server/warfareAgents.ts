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
      ? 'ACT III : CITADEL ZERO'
      : s.track === 'BLACK_VAULT'
      ? 'OPTIONAL : BLACK-VAULT ARCHIVE'
      : s.tier === 1
      ? 'ACT I : BORDER BREACH'
      : 'ACT II : IRONCORE ASSAULT';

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
      dossierCode: `IRONHORIZON : DOSSIER ${s.code}`,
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
    subtitle: 'Unmarked Practice Drills',
    codename: 'OPERATION IRONHORIZON : LIVE-FIRE RANGE',
    storyBrief:
      '[HANGAR DELTA : LIVE-FIRE TRAINING RANGE]\nSGT. KNOX: "Rehearsed drills make you soft, Ghost-7. Down on this range there are no topic labels and no chapter hints—just raw missions and live targets."\nCPT. VANCE: "Drop by the Range between chapters. When Viktor Kane throws us a surprise mid-mission, sharp instincts are what keep the squad alive."',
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
      'A standalone practice range with no topic hints, built to help you recognize the right coding pattern just by reading the problem and its size limits.',
    powers: [
      'Sharpens your ability to pick the right strategy without knowing the chapter topic ahead of time',
      'Completes the Live-Fire clearance gates needed to unlock later chapters across Acts I, II, and III',
      'Awards balanced XP (+55 to +75) to keep your skills sharp without turning into a grind',
    ],
    complexityProfile: [
      { operation: 'Array / Hash Drill', time: 'O(n)', space: 'O(n)' },
      { operation: 'Greedy / Circular Sweep', time: 'O(n)', space: 'O(1)' },
      { operation: 'Bounded DP Drill', time: 'O(n * sum)', space: 'O(sum)' },
    ],
    doctrine: [
      'Always check the input size before writing code: small inputs like n <= 200 allow O(n^2) solutions, while large inputs like n <= 10^5 need O(n) or O(n log n).',
      'Test tricky edge cases right away, such as empty lists, a single item, or lists filled with negative numbers.',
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
    subtitle: 'Input, Output & Basic Loops',
    codename: 'PROLOGUE : SIGNAL BOOTCAMP',
    storyBrief:
      '[OUTPOST ZERO : EMERGENCY BLACKOUT]\nLT. ARIA: "Eastern Command just went completely dark. Former intelligence chief Viktor Kane hijacked our defense network—his group, Obsidian Eclipse, is taking over."\nCPT. VANCE: "Get your field radio online and warm up in Bootcamp, Ghost-7. If you already know the coding basics, you can skip straight ahead to the border wall."',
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
      'A quick warm-up chapter covering reading input, printing output, if-else checks, loops, and simple text handling. You can skip ahead anytime if you already know the basics.',
    powers: [
      'Gets you comfortable reading inputs and formatting outputs cleanly before timed missions begin',
      'Builds confidence with loops, conditions, basic digit math, and scanning text',
    ],
    complexityProfile: [
      { operation: 'I/O & Branch Check', time: 'O(1)', space: 'O(1)' },
      { operation: 'String & Loop Scan', time: 'O(n)', space: 'O(1)' },
    ],
    doctrine: [
      'Double-check your loop end conditions (using `<` versus `<=`) so you do not stop one step early or run one step too far.',
      'Already comfortable with coding basics? Hit Fast-Forward Bypass to jump straight into Chapter 01.',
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
    subtitle: 'Speed, GCD & Prime Numbers',
    codename: 'CHAPTER 01 : RADAR PRIME BREACH',
    storyBrief:
      '[ACT I : NORTHERN BORDER WALL]\nLT. ARIA: "We reached the outer border wall, but Kane locked every radar gate with rotating prime number codes. Slow guesswork will trigger the guard turrets."\nVIKTOR KANE [INTERCEPT]: "Task Force IronHorizon sent Ghost-7? Let\'s see if your math is fast enough to beat my countdown clock."',
    topics: ['Complexity Analysis', 'Modular Arithmetic', 'Euclidean GCD', 'Factors & Primes'],
    prerequisites: ['N00'],
    mapX: 345,
    mapY: 390,
    badgeTitle: 'Vanguard Breacher',
    themeColor: '#60a5fa',
    roleSummary:
      'Your first frontline math division, teaching you how to measure code speed and replace slow checks with fast shortcuts for primes, divisors, and greatest common divisors.',
    powers: [
      'Reverse or check number digits directly with simple math in O(log10 n) steps without converting to text',
      'Find the greatest common divisor (GCD) of two huge numbers in just a few steps using Euclid\'s method',
      'Find all factors of a number by checking pairs (d and n / d) only up to the square root of n',
    ],
    complexityProfile: [
      { operation: 'Digit Reversal / Parity', time: 'O(log10 n)', space: 'O(1)' },
      { operation: 'Euclidean GCD', time: 'O(log min(a,b))', space: 'O(1)' },
      { operation: 'Divisor / Primality Scan', time: 'O(sqrt(n))', space: 'O(1)' },
    ],
    doctrine: [
      'Check divisor loops with integer math like `d * d <= n` instead of using floating-point square roots that can round awkwardly.',
      'Handle negative numbers carefully before peeling off digits with `% 10`.',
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
    subtitle: 'Single-Pass Arrays & Grids',
    codename: 'CHAPTER 02 : SENSOR BUFFER SWEEP',
    storyBrief:
      '[ACT I : BUNKER ONE SENSOR ROOM]\nSGT. KNOX: "Blast charges blew the bunker door open, and now the radar screens are flooding with ten thousand numbers a second."\nCPT. VANCE: "Stay sharp and don\'t waste time re-reading old noise. Spot the strongest signal streak and scan the grid in one clean pass."',
    topics: ['Dynamic Arrays', 'Kadane Algorithm', 'Prefix/Suffix Products', 'Matrix Traversal'],
    prerequisites: ['N01'],
    mapX: 545,
    mapY: 220,
    badgeTitle: 'Cadence Striker',
    themeColor: '#38bdf8',
    roleSummary:
      'Teaches how to scan lists and 2D grids in a single fast pass, tracking running totals instead of writing slow nested loops.',
    powers: [
      'Find the highest-sum continuous slice of numbers in one pass using Kadane\'s running-total method',
      'Compute products of every item except the current one using left-to-right and right-to-left passes, safely avoiding division by zero',
      'Spot a majority value that appears more than half the time using simple counting with O(1) extra memory',
    ],
    complexityProfile: [
      { operation: 'Kadane Running Sum', time: 'O(n)', space: 'O(1)' },
      { operation: 'Prefix/Suffix Exclusion', time: 'O(n)', space: 'O(1) extra' },
      { operation: 'Boyer-Moore Majority', time: 'O(n)', space: 'O(1)' },
    ],
    doctrine: [
      'Do not start your best subarray sum at 0 when every number might be negative—start it with the first element `nums[0]`.',
      'When each position depends on everything to its left and right, a forward pass followed by a backward pass often solves it cleanly.',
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
    subtitle: 'Hash Maps & Running Sums',
    codename: 'CHAPTER 03 : TELEMETRY DELTA LEDGER',
    storyBrief:
      '[ACT I : BUNKER ONE SIGNAL DESK]\nLT. ARIA: "Kane broke our drop-zone coordinates into scattered pieces and mixed negative interference dips right into the radio feed."\nCPT. VANCE: "Write down every reading as it arrives. The second a matching pair or target sum shows up, lock onto it and move."',
    topics: ['Hash Maps', 'Hash Sets', 'Prefix Sums', 'Complement Lookup'],
    prerequisites: ['N01'],
    mapX: 545,
    mapY: 560,
    badgeTitle: 'Prefix Tracer',
    themeColor: '#22d3ee',
    roleSummary:
      'Shows how to trade a little extra memory for instant lookups using hash maps and running prefix sums, turning slow pair searches into fast single-pass code.',
    powers: [
      'Find matching pairs and count how often items appear in instant O(1) average lookup time',
      'Count how many subarrays hit an exact target sum—even with negative numbers—by storing earlier running totals',
      'Find the longest streak of consecutive numbers cleanly without sorting the whole list first',
    ],
    complexityProfile: [
      { operation: 'Hash Complement Lookup', time: 'O(n)', space: 'O(n)' },
      { operation: 'Prefix Sum Ledger', time: 'O(n)', space: 'O(n)' },
    ],
    doctrine: [
      'Start your map with `prefixCounts[0] = 1` before the loop so subarrays that start right at index 0 get counted properly.',
      'Reach for Prefix Sums plus a Hash Map (not a Sliding Window) whenever the list can include negative numbers or zeros.',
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
    subtitle: 'Inward & 3-Way Pointers',
    codename: 'CHAPTER 04 : DUAL-EDGE CONTAINMENT',
    storyBrief:
      '[ACT I : FLOODED TRENCH]\nSGT. KNOX: "Kane blew the outer dam! Water is pouring between the trench walls, and the heavy blast doors are sliding shut from both ends."\nCPT. VANCE: "Work both sides inward at the same time, Ghost-7. Drop the weaker wall, keep the taller one, and clear a path through."',
    topics: ['Opposite-End Pointers', 'Fast & Slow Cursors', '3-Way Partitioning', 'Sorted Pairs'],
    prerequisites: ['N02'],
    mapX: 755,
    mapY: 220,
    badgeTitle: 'Flank Striker',
    themeColor: '#38bdf8',
    roleSummary:
      'Teaches how to move two or three index markers across a list at once to solve pair, sorting, and area problems using almost zero extra memory.',
    powers: [
      'Narrow down the best pair of walls or numbers from both ends without missing the strongest answer',
      'Sort three groups of values in place in a single sweep using low, mid, and high pointers',
      'Measure trapped water or check sorted pairs cleanly using O(1) extra memory',
    ],
    complexityProfile: [
      { operation: 'Opposite-End Pinch', time: 'O(n)', space: 'O(1)' },
      { operation: '3-Way Partition', time: 'O(n)', space: 'O(1)' },
    ],
    doctrine: [
      'In 3-way sorting, do not advance `mid` right after swapping it with `high`, because the new value swapped in still needs to be checked.',
      'If the original order of items does not matter, sorting the list first often unlocks a clean two-pointer solution.',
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
    subtitle: 'Growing & Fixed Windows',
    codename: 'CHAPTER 05 : ROLLING RADAR APERTURE',
    storyBrief:
      '[ACT I : RIDGE LISTENING POST]\nLT. ARIA: "Eclipse\'s main radio line never stops talking—it\'s one long coded stream hiding our next relay password somewhere inside."\nCPT. VANCE: "Slide a live reading window across the stream. Stretch it forward while it\'s valid, then shrink it from the back the moment it breaks."',
    topics: ['Variable Sliding Window', 'Frequency Maps', 'Monotonic Deque', 'Subarray Invariants'],
    prerequisites: ['N03'],
    mapX: 755,
    mapY: 560,
    badgeTitle: 'Window Tracker',
    themeColor: '#06b6d4',
    roleSummary:
      'Teaches how to slide a moving range across a list or string, updating only the one item entering and the one item leaving so your code finishes in a single fast pass.',
    powers: [
      'Expand and shrink a moving window to find the longest unique streak or shortest matching slice',
      'Track a simple match counter (`have === need`) in O(1) time instead of recounting every letter at each step',
      'Pair up with Stacks and Queues (N06) to track the largest value inside every fixed-size window',
    ],
    complexityProfile: [
      { operation: 'Variable Window', time: 'O(n) amortized', space: 'O(k) charset/map' },
      { operation: 'Fixed Max Deque Window', time: 'O(n)', space: 'O(k)' },
    ],
    doctrine: [
      'Each pointer only moves forward, so every item enters and leaves the window at most once—guaranteeing O(n) total work.',
      'Make sure growing the window always moves your total in one predictable direction (like non-negative numbers) before picking Sliding Window.',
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
    subtitle: 'Stacks, Brackets & Next Greater',
    codename: 'CHAPTER 06 : COMMAND DECK LIFO',
    storyBrief:
      '[ACT I : REACTOR AIRLOCK DECK]\nSGT. KNOX: "We\'ve got nested blast doors ahead—one mismatched lock blows the whole room, and the reactor heat readings are spiking fast."\nCPT. VANCE: "Handle the newest lock first, Ghost-7. Keep your eyes ahead for the next bigger heat spike and clear the airlock."',
    topics: ['Stacks', 'Monotonic Stack', 'Monotonic Deque', 'Expression Parsing'],
    prerequisites: ['N02', 'N03'],
    arsenalRequiredCount: 1,
    mapX: 965,
    mapY: 220,
    badgeTitle: 'Monotonic Sentinel',
    themeColor: '#818cf8',
    roleSummary:
      'Introduces last-in-first-out stacks and ordered queues, essential for matching nested symbols, evaluating math expressions, and spotting the next larger number in one pass.',
    powers: [
      'Check nested brackets and evaluate postfix math expressions cleanly with a stack',
      'Find the next warmer day or taller bar in O(n) total steps by discarding smaller values that can no longer win',
      'Team up with Sliding Window (N05) using a double-ended queue to track window maximums quickly',
    ],
    complexityProfile: [
      { operation: 'LIFO Stack Parse', time: 'O(n)', space: 'O(n)' },
      { operation: 'Monotonic Next-Greater', time: 'O(n) amortized', space: 'O(n)' },
    ],
    doctrine: [
      'Store item indices (not just their values) on the stack so you can calculate exact distances like `i - topIndex` right away.',
      'Arsenal Gate 1: Complete 1 Live-Fire drill in the Arsenal Range to unlock this division.',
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
    subtitle: 'Reversing, Loops & Merging Lists',
    codename: 'CHAPTER 07 : RELAY CHAIN COURIERS',
    storyBrief:
      '[ACT I : BROKEN FIBER TUNNEL]\nLT. ARIA: "Kane\'s charges severed our main cable. All we have left are fragile relay links connected one hop at a time in the dark."\nCPT. VANCE: "Rewire the chain in place without dropping a single link. When multiple lines meet at the junction, bring in our Heap squad to merge them."',
    topics: ['Singly/Doubly Linked Lists', 'Dummy Head Pattern', 'In-Place Reversal', 'Cycle Detection'],
    prerequisites: ['N04'],
    mapX: 965,
    mapY: 560,
    badgeTitle: 'Relay Courier',
    themeColor: '#c084fc',
    roleSummary:
      'Builds hands-on skill with linked lists, where items live in separate nodes linked by pointers—teaching safe in-place reversals, loop detection, and list merging.',
    powers: [
      'Reverse linked lists and rewire node links in place without losing the rest of the chain',
      'Use a fake starter node (dummy head) so adding or removing the very first node never needs messy special cases',
      'Combine with Heaps (N17) to merge K sorted chains smoothly at the same time',
    ],
    complexityProfile: [
      { operation: 'In-Place Reverse / Merge 2', time: 'O(n)', space: 'O(1)' },
      { operation: 'Heap Merge K Lists', time: 'O(N log k)', space: 'O(k)' },
    ],
    doctrine: [
      'Always save `nextNode = curr.next` BEFORE changing `curr.next = prev`, or you will lose the rest of the list.',
      'When using fast and slow pointers, always check `fast && fast.next` before stepping forward two nodes.',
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
    subtitle: 'Sorting, Intervals & Custom Rules',
    codename: 'CHAPTER 08 : AIRSPACE SLOT ORDERING',
    storyBrief:
      '[ACT I : AIRSPACE CONTROL TOWER]\nSGT. KNOX: "Flight schedules are overlapping all over the radar—our rescue choppers and strike drones are about to run right into each other."\nCPT. VANCE: "Put the schedule in order first. Merge overlapping flight blocks, fit in emergency launches, and drop only the flights that truly clash."',
    topics: ['Interval Merging', 'Custom Comparators', 'Partitioning / QuickSelect', 'Order Statistics'],
    prerequisites: ['N04', 'N06'],
    mapX: 1175,
    mapY: 220,
    badgeTitle: 'Order Marshal',
    themeColor: '#60a5fa',
    roleSummary:
      'Shows how sorting turns messy data into clean order—helping you merge overlapping time ranges, write custom sorting rules, and pick the Kth largest item quickly.',
    powers: [
      'Merge overlapping time blocks in one clean sweep after sorting them by start time',
      'Write reliable custom sorting rules when items need to be ranked by multiple fields',
      'Work alongside Heaps (N17) to pull out the Kth largest value without sorting more than needed',
    ],
    complexityProfile: [
      { operation: 'Interval Sort & Merge', time: 'O(n log n)', space: 'O(n)' },
      { operation: 'QuickSelect / Heap Kth', time: 'O(n avg) / O(n log k)', space: 'O(1) / O(k)' },
    ],
    doctrine: [
      'Sort by start time when merging overlapping blocks; sort by end time when trying to fit the most non-overlapping events.',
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
    subtitle: 'Splitting Problems & Fast Powers',
    codename: 'CHAPTER 09 : BIFURCATED FIRE-CONTROL',
    storyBrief:
      '[ACT I FINALE : IRONCORE OUTER BLAST DOOR]\nCPT. VANCE: "One huge armored gate separates the border wall from IronCore Underground Base. Its security locks run billion-step math checks and scrambled logs."\nLT. ARIA: "Marching one step at a time will take forever, Ghost-7. Cut the work cleanly in half at every step and blow Act I wide open."',
    topics: ['Recursion Trees', 'Binary Exponentiation', 'Divide & Conquer', 'Call-Stack Framing'],
    prerequisites: ['N01', 'N08'],
    mapX: 1175,
    mapY: 560,
    badgeTitle: 'Act I Tactician',
    themeColor: '#a78bfa',
    roleSummary:
      'Wraps up Act I by teaching recursion and divide-and-conquer—breaking big problems into smaller identical pieces and computing giant powers in a handful of steps.',
    powers: [
      'Calculate huge powers like x^n in just O(log n) multiplications by squaring and halving the exponent',
      'Break complex problems into clear base cases, smaller subproblems, and clean merge steps',
    ],
    complexityProfile: [
      { operation: 'Binary Exponentiation', time: 'O(log n)', space: 'O(1) iter / O(log n) rec' },
      { operation: 'Divide & Conquer Merge', time: 'O(n log n)', space: 'O(n)' },
    ],
    doctrine: [
      'Convert the exponent `n` to a 64-bit integer before flipping its sign so negating `-2^31` does not overflow.',
      'Never solve the exact same recursive piece twice—either save the result once or split the work cleanly in half.',
    ],
    stopPointNote: 'ACT I COMPLETE (N01–N09): You now have a strong foundation in core coding patterns. Time to push into Act II: IronCore Assault!',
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
    subtitle: 'Searching Sorted & Rotated Lists',
    codename: 'CHAPTER 10 : HALVING LOCK-ON',
    storyBrief:
      '[ACT II : IRONCORE MISSILE RING]\nLT. ARIA: "We\'re inside IronCore Underground Base! Kane\'s crew spun every sorted launch dial off zero so our targeting computers can\'t lock on."\nCPT. VANCE: "Even after a spin, at least half the dial is still in sorted order. Cut the search space in half every step and lock on fast."',
    topics: ['Classic Binary Search', 'Lower/Upper Bounds', 'Rotated Arrays', 'Peak Finding'],
    prerequisites: ['N08'],
    mapX: 1385,
    mapY: 210,
    badgeTitle: 'Precision Sniper',
    themeColor: '#34d399',
    roleSummary:
      'Focuses on classic Binary Search over list positions—finding exact targets, first and last matches, and elements inside shifted sorted lists in O(log n) steps.',
    powers: [
      'Spot which half around the middle is cleanly sorted, even when a sorted list has been rotated',
      'Find the exact first or last occurrence of a value without getting stuck in off-by-one bugs',
    ],
    complexityProfile: [
      { operation: 'Sorted / Rotated Search', time: 'O(log n)', space: 'O(1)' },
      { operation: 'Twin Bound Probe', time: 'O(log n)', space: 'O(1)' },
    ],
    doctrine: [
      'Compare `nums[lo] <= nums[mid]` to tell cleanly whether the left half or the right half is sorted.',
      'Make sure your `lo` and `hi` bounds strictly shrink on every loop turn so your search can never loop forever.',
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
    subtitle: 'Binary Search on the Answer',
    codename: 'CHAPTER 11 : MONOTONIC RANGE CALIBRATION',
    storyBrief:
      '[ACT II : IRONCORE CONVOY BAY]\nSGT. KNOX: "There are no sorted lists down here, Ghost-7. Command wants the smallest truck size and slowest drain rate that can still beat the deadline."\nCPT. VANCE: "Then test the answer directly. If a guess works in time, try going even smaller; if it fails, bump the guess up."',
    topics: ['Parametric Search', 'Monotonic Feasibility', 'Minimax / Maximin', 'Implicit Grids'],
    prerequisites: ['N10'],
    arsenalRequiredCount: 2,
    mapX: 1385,
    mapY: 490,
    badgeTitle: 'Parametric Ace',
    themeColor: '#10b981',
    roleSummary:
      'Takes Binary Search beyond arrays by searching directly across possible answers—using a simple yes-or-no check function to zero in on the best minimum or maximum value.',
    powers: [
      'Find the smallest workable capacity or largest safe gap across billion-sized ranges in around 32 checks',
      'Find the Kth smallest item inside huge sorted grids without listing out every single cell',
    ],
    complexityProfile: [
      { operation: 'Parametric Search Loop', time: 'O(verify * log Range)', space: 'O(1)' },
    ],
    doctrine: [
      'Check one rule first: if answer X works, will every larger answer (or every smaller answer) also work? That yes-to-no boundary is what lets Binary Search work.',
      'Arsenal Gate 2: Complete 2 Live-Fire drills in the Arsenal Range to unlock this division.',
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
    subtitle: 'XOR Pairs, Flags & Bit Counting',
    codename: 'CHAPTER 12 : XOR SIGNAL MASKS',
    storyBrief:
      '[ACT II : IRONCORE RADIO VAULT]\nLT. ARIA: "One of Kane\'s sleeper beacons is hiding inside our paired friendly ID signals—buried right down in the raw 1s and 0s."\nCPT. VANCE: "Cancel out every matching friendly pair at hardware speed. Zero extra memory, zero wasted steps—flush that lone sleeper out."',
    topics: ['XOR Cancellation', 'Bit Count (Brian Kernighan)', 'Power of Two', 'Parity Registers'],
    prerequisites: ['N01'],
    mapX: 1385,
    mapY: 760,
    badgeTitle: 'Bit Signalist',
    themeColor: '#14b8a6',
    roleSummary:
      'Introduces binary bit operations—showing how simple XOR tricks and bit masks can cancel duplicate values and count active bits with O(1) memory.',
    powers: [
      'Cancel out matching pairs instantly using XOR so the lone unmatched number stands out in O(1) memory',
      'Turn off the rightmost 1-bit with `n & (n - 1)` to count active bits or test powers of two cleanly',
    ],
    complexityProfile: [
      { operation: 'Cumulative XOR Scan', time: 'O(n)', space: 'O(1)' },
      { operation: 'Kernighan Popcount', time: 'O(popcount)', space: 'O(1)' },
    ],
    doctrine: [
      'Always wrap bitwise operations like `(a & b)` and `(a ^ b)` in parentheses—comparisons like `==` often run before them and cause sneaky bugs!',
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
    subtitle: 'Bitwise Ranges & Subset Masks',
    codename: 'CHAPTER 13 : SUBSET REGISTER SWEEP',
    storyBrief:
      '[ACT II : IRONCORE BASEMENT CODE LAB]\nLT. ARIA: "Eclipse just flooded the radio channel with two billion back-to-back beacon IDs—and two rogue signals broke out of formation together."\nVIKTOR KANE [INTERCEPT]: "Checking those IDs one by one won\'t finish before my missiles launch, Ghost-7. Let\'s see if you really understand binary."',
    topics: ['Common Prefix Range AND', 'Josephus Bit Rotation', 'Bitmask Enumeration', 'Signed Shift Guards'],
    prerequisites: ['N12'],
    mapX: 1595,
    mapY: 760,
    badgeTitle: 'Enigma Cryptanalyst',
    themeColor: '#0d9488',
    roleSummary:
      'Builds on basic bit tricks to handle huge ranges of binary numbers instantly and pack small groups of yes-or-no choices into a single integer mask.',
    powers: [
      'Compute the bitwise AND across a massive `[left, right]` range in at most 32 shifts by finding their shared left bits',
      'Solve circular elimination puzzles and represent small subsets compactly with bitmasks',
    ],
    complexityProfile: [
      { operation: 'Range Bitwise Prefix', time: 'O(1) <= 32 shifts', space: 'O(1)' },
      { operation: 'Mask Subset Enum', time: 'O(2^n)', space: 'O(1)' },
    ],
    doctrine: [
      'Never loop one number at a time from `left` to `right` when numbers can reach 2 billion—shift both ends until their matching prefix lines up.',
      'Mastering bitmasks here prepares you smoothly for Bitmask DP (N24) and Bitwise Tries (N26).',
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
    subtitle: 'Subsets, Arrangements & Pruning',
    codename: 'CHAPTER 14 : MINEFIELD PATH PRUNING',
    storyBrief:
      '[ACT II : IRONCORE LASER GRID]\nSGT. KNOX: "Every hallway ahead branches into ten trap tiles. Put one piece in the wrong lane and the whole room lights up with crossfire."\nCPT. VANCE: "Step forward, test the move, and pull right back the second a path turns bad. Leave the board clean for the next try."',
    topics: ['Choose-Explore-Unchoose', 'Combinatorial Search', 'Constraint Pruning', 'State Rollback'],
    prerequisites: ['N09'],
    mapX: 1595,
    mapY: 490,
    badgeTitle: 'Shadow Raider',
    themeColor: '#f472b6',
    roleSummary:
      'Teaches backtracking—systematically trying choices, exploring deeper, and undoing each move on the way back while cutting off dead-end paths early.',
    powers: [
      'Build all subsets, combinations, and permutations cleanly without accidentally repeating duplicates',
      'Skip invalid placements early using simple row, column, diagonal, or budget checks',
    ],
    complexityProfile: [
      { operation: 'Subsets / Combinations', time: 'O(2^n)', space: 'O(n) depth' },
      { operation: 'Permutations / Constraints', time: 'O(n! pruned)', space: 'O(n)' },
    ],
    doctrine: [
      'Always save a fresh copy of your current path list when you hit a solution, since backtracking keeps changing that list.',
      'Sort the input first whenever you need to skip duplicate combinations or arrangements cleanly.',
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
    subtitle: 'Tree Traversals, Depth & Paths',
    codename: 'CHAPTER 15 : COMMAND TREE RELAY',
    storyBrief:
      '[ACT II : IRONCORE POWER SHAFT]\nLT. ARIA: "IronCore sends power down a huge branching tree of relay cables. We need to know how deep the shaft goes and where the longest wire path runs."\nCPT. VANCE: "Send recon drones from the top down and level by level. Collect clean reports from every branch before we cut the main line."',
    topics: ['Preorder / Inorder / Postorder', 'Level-Order BFS', 'Max Depth & Diameter', 'LCA Logic'],
    prerequisites: ['N06', 'N09'],
    mapX: 1595,
    mapY: 210,
    badgeTitle: 'Aerial Recon',
    themeColor: '#38bdf8',
    roleSummary:
      'Covers the core ways to explore binary trees—both depth-first and level-by-level—so you can measure height, widest paths, and shared ancestors in one clean pass.',
    powers: [
      'Walk trees cleanly using Preorder, Inorder, Postorder, and queue-based Level-Order traversals',
      'Find tree depth, longest path across branches (diameter), and Lowest Common Ancestors in O(n) time',
    ],
    complexityProfile: [
      { operation: 'Tree DFS / BFS', time: 'O(n)', space: 'O(h) stack / O(w) queue' },
    ],
    doctrine: [
      'Keep two jobs separate in tree recursion: update your best overall answer (like diameter) as you go, while returning only one single-arm height back up to the parent.',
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
    subtitle: 'Ordered Trees, Bounds & Kth Item',
    codename: 'CHAPTER 16 : ORDERED VAULT LOOKUP',
    storyBrief:
      '[ACT II : IRONCORE SECURITY VAULT]\nLT. ARIA: "Kane\'s launch registry looks neatly ordered on the surface, but Eclipse slipped bad codes deep down inside the branches to trick quick checks."\nCPT. VANCE: "Don\'t just check a node against its direct parent—enforce the full min and max limits all the way down, then grab our key."',
    topics: ['BST Invariants', 'Range Validation', 'Kth Smallest Inorder', 'BST LCA'],
    prerequisites: ['N15'],
    mapX: 1805,
    mapY: 210,
    badgeTitle: 'Vault Arbiter',
    themeColor: '#6366f1',
    roleSummary:
      'Focuses on Binary Search Trees, where left values are always smaller and right values are always bigger—unlocking fast lookups, clean sorted walks, and range validation.',
    powers: [
      'Check that every node obeys its full allowed `(min, max)` range from the root, not just its immediate parent',
      'Cut your path in half at every branch to find ancestors or walk inorder to pull out the Kth smallest value',
    ],
    complexityProfile: [
      { operation: 'Balanced BST Search/LCA', time: 'O(h)', space: 'O(h)' },
      { operation: 'BST Validation', time: 'O(n)', space: 'O(h)' },
    ],
    doctrine: [
      'Pass strict `<` lower and upper limits down the tree (not `<=`) so duplicate or misplaced deep nodes never slip past your check.',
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
    subtitle: 'Priority Queues & Top-K Picks',
    codename: 'CHAPTER 17 : PRIORITY THREAT QUEUE',
    storyBrief:
      '[ACT II : IRONCORE AIR-DEFENSE DECK]\nSGT. KNOX: "Incoming rockets from every direction! We don\'t have time to sort every blip on radar—we just need to knock down the deadliest K right now."\nCPT. VANCE: "Keep our priority list ready, Ghost-7. Always grab the biggest threat first and keep the defense barrels moving."',
    topics: ['Min/Max Binary Heaps', 'Top-K Pattern', 'K-Way Merge', 'Two-Heap Median'],
    prerequisites: ['N08', 'N15'],
    mapX: 1805,
    mapY: 490,
    badgeTitle: 'Heavy Gunner',
    themeColor: '#f59e0b',
    roleSummary:
      'Teaches how binary heaps (priority queues) keep the smallest or largest item ready at the top, making Top-K tracking, stream medians, and multi-way merges super fast.',
    powers: [
      'Track the Kth largest or top K values quickly using a small heap of size K',
      'Pair a Max-Heap and a Min-Heap together to read the live median of incoming numbers in O(log n) time',
    ],
    complexityProfile: [
      { operation: 'Top-K Priority Queue', time: 'O(n log k)', space: 'O(k)' },
      { operation: 'Stream Median Push', time: 'O(log n)', space: 'O(n)' },
    ],
    doctrine: [
      'To find the Kth largest value, keep a Min-Heap of size K so the smallest non-winners drop out automatically—and flip it to a Max-Heap for the Kth smallest.',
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
    subtitle: 'Best Local Moves & Fuel Planning',
    codename: 'CHAPTER 18 : SCARCE SUPPLY RATIONING',
    storyBrief:
      '[ACT II : IRONCORE DESERT SUPPLY ROAD]\nSGT. KNOX: "The bridges are full of craters, fuel barrels are half empty, and supplies are tight. One bad call leaves our convoy stranded in the sand."\nCPT. VANCE: "Push our reach as far forward as we can—and if the fuel gauge hits zero, pull from the fullest depot we already passed."',
    topics: ['Greedy Invariants', 'Reachability Frontier', 'Circular Fuel Balance', 'Exchange Arguments'],
    prerequisites: ['N08', 'N17'],
    arsenalRequiredCount: 3,
    mapX: 1805,
    mapY: 760,
    badgeTitle: 'Chief Quartermaster',
    themeColor: '#eab308',
    roleSummary:
      'Explores Greedy thinking—making the smartest immediate choice at each step to get an optimal O(n) answer, and learning when a greedy shortcut is NOT enough.',
    powers: [
      'Track the farthest position you can reach (`maxReach`) across jump and bridge puzzles in a single O(n) pass',
      'Find valid circular fuel routes in one sweep instead of re-testing every starting station',
    ],
    complexityProfile: [
      { operation: 'Jump / Gas Station Scan', time: 'O(n)', space: 'O(1)' },
      { operation: 'Regret Heap Schedule', time: 'O(n log n)', space: 'O(n)' },
    ],
    doctrine: [
      'Always test your greedy idea on a tiny tricky example (like odd coin sizes) first—if a counterexample breaks it, you need Dynamic Programming instead.',
      'Arsenal Gate 3: Complete 3 Live-Fire drills in the Arsenal Range to unlock this division.',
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
    subtitle: 'Grids, Islands & Shortest Hops',
    codename: 'CHAPTER 19 : UNDERGROUND BUNKER GRID',
    storyBrief:
      '[ACT II : FLOODED DRAINAGE TUNNELS]\nLT. ARIA: "Under IronCore sits a maze of flooded bunker rooms—and Eclipse just set off jamming gas spreading out from several vents at the same time."\nCPT. VANCE: "Map every connected room, time how fast the gas spreads step by step, and find the shortest safe route out."',
    topics: ['Adjacency Lists', 'Grid DFS / BFS', 'Multi-Source BFS', 'Bipartite & Cycles'],
    prerequisites: ['N06', 'N15'],
    mapX: 2015,
    mapY: 220,
    badgeTitle: 'Grid Cartographer',
    themeColor: '#22d3ee',
    roleSummary:
      'Your gateway into graphs and 2D grids—teaching DFS flood-fill for counting connected groups and BFS wave expansion for finding shortest unweighted paths.',
    powers: [
      'Find the fewest steps between rooms using level-by-level BFS waves—even starting from multiple sources at once',
      'Mark cells or nodes as visited the moment you add them to the queue so nothing gets queued twice',
    ],
    complexityProfile: [
      { operation: 'Graph DFS / BFS', time: 'O(V + E)', space: 'O(V)' },
      { operation: 'Grid Flood-Fill', time: 'O(R * C)', space: 'O(R * C)' },
    ],
    doctrine: [
      'Always mark a neighbor as visited right when you push it into the BFS queue—NEVER wait until you pop it out, or your queue can explode with duplicates.',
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
    subtitle: 'Task Order & Shortest Weighted Paths',
    codename: 'CHAPTER 20 : SHORTEST EXTRACTION ROUTE',
    storyBrief:
      '[ACT II : MOUNTAIN RESCUE TUNNELS]\nSGT. KNOX: "Our rescue choppers are stuck behind locked prep lists that depend on each other, and every mountain pass carries a different danger cost."\nCPT. VANCE: "Untangle the task order first and check for impossible loops, then chart the lowest-cost flight path past Kane\'s defenses."',
    topics: ['Topological Sort (Kahn)', 'Dijkstra Shortest Path', 'Bellman-Ford', 'DAG Scheduling'],
    prerequisites: ['N17', 'N19'],
    mapX: 2015,
    mapY: 560,
    badgeTitle: 'Route Pathfinder',
    themeColor: '#0ea5e9',
    roleSummary:
      'Moves into weighted and directed graphs—teaching how to sort tasks with dependencies (Topological Sort) and find cheapest routes when every road has a different cost.',
    powers: [
      'Order dependent tasks and catch circular deadlocks cleanly using Kahn\'s in-degree queue',
      'Find the cheapest path across non-negative weighted roads in O(E log V) using Dijkstra\'s algorithm with a Min-Heap',
    ],
    complexityProfile: [
      { operation: 'Kahn Topo Sort', time: 'O(V + E)', space: 'O(V + E)' },
      { operation: 'Dijkstra Min-Heap', time: 'O(E log V)', space: 'O(V + E)' },
    ],
    doctrine: [
      'In Dijkstra\'s algorithm, skip outdated entries right away with `if (d > dist[u]) continue;` before checking a node\'s neighbors.',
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
    subtitle: 'Step-by-Step 1D Dynamic Programming',
    codename: 'CHAPTER 21 : FIRST WAR-GAME CACHE',
    storyBrief:
      '[ACT II : IRONCORE STRATEGY ROOM]\nLT. ARIA: "Plain branching search just froze up—Eclipse\'s war simulator forces slow code to solve the exact same room choices millions of times over."\nCPT. VANCE: "Stop re-fighting yesterday\'s battles, Ghost-7. Save each solved step in memory and build straight up to the final answer."',
    topics: ['1D Tabulation', 'State Space Compression', 'Non-Adjacent Choice', 'LIS Optimization'],
    prerequisites: ['N09', 'N14'],
    arsenalRequiredCount: 4,
    mapX: 2225,
    mapY: 210,
    badgeTitle: '1D DP Strategist',
    themeColor: '#a855f7',
    roleSummary:
      'Your first Dynamic Programming division, focusing on clear 1D state arrays so you can turn slow overlapping recursion into fast step-by-step loops.',
    powers: [
      'Turn slow repeated recursion into clean, fast O(n) loops by saving answers for earlier positions',
      'Shrink a full DP table down to just two or three rolling variables whenever you only look back a step or two',
    ],
    complexityProfile: [
      { operation: '1D Linear Recurrence', time: 'O(n)', space: 'O(1) rolling' },
      { operation: 'Patience LIS + BS', time: 'O(n log n)', space: 'O(n)' },
    ],
    doctrine: [
      'Write down in one plain English sentence what `dp[i]` stands for BEFORE you write a single line of code.',
      'Arsenal Gate 4: Complete 4 Live-Fire drills in the Arsenal Range to unlock this division.',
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
    subtitle: 'Coins, Budgets & 0/1 Packing',
    codename: 'CHAPTER 22 : MUNITIONS PAYLOAD SPLIT',
    storyBrief:
      '[ACT II FINALE : IRONCORE HEAVY WEAPONS VAULT]\nSGT. KNOX: "Simple greedy picks won\'t open the Citadel doors ahead—we need exact breach weights and two perfectly balanced supply loads."\nCPT. VANCE: "Fill the weight table carefully and watch your loop direction, Ghost-7. Clear this vault and IronCore is ours—next stop, Citadel Zero."',
    topics: ['Unbounded Knapsack', '0/1 Knapsack', 'Subset Partition', 'Loop Direction Control'],
    prerequisites: ['N21'],
    mapX: 2225,
    mapY: 560,
    badgeTitle: 'Knapsack Logistician',
    themeColor: '#c084fc',
    roleSummary:
      'Focuses on budget and packing DP problems like Coin Change and 0/1 Knapsack—highlighting the key difference between using an item once versus unlimited times.',
    powers: [
      'Solve Coin Change, target sums, and equal-split packing problems cleanly when Greedy approaches fall short',
      'Compress a 2D weight table down into a single fast 1D array without accidentally double-counting items',
    ],
    complexityProfile: [
      { operation: '0/1 or Unbounded Knapsack', time: 'O(n * W)', space: 'O(W)' },
    ],
    doctrine: [
      'When each item can only be used ONCE (0/1 Knapsack), loop weight DOWNWARD (`W` down to `w`); when items can be reused (Unbounded), loop UPWARD (`w` up to `W`).',
    ],
    stopPointNote: 'ACT II COMPLETE (N10–N22): You now have the tools for the vast majority of technical coding interviews! Push into Act III for endgame mastery.',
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
    subtitle: '2D Grids, Text Matching & Edits',
    codename: 'CHAPTER 23 : TERRAIN & TRANSCRIPT MATRIX',
    storyBrief:
      '[ACT III : CITADEL ZERO OUTER RING]\nLT. ARIA: "We\'ve reached Kane\'s mountain base, Citadel Zero—and the launch countdown is already running. Wide 2D hazard grids block the slopes, and our missile software has been altered."\nCPT. VANCE: "Find the lowest-risk path across the grid cell by cell, then compare and repair the corrupted code before the blast doors shut."',
    topics: ['2D Grid DP', 'Longest Common Subsequence', 'Edit Distance', 'Stock State Machines'],
    prerequisites: ['N21', 'N22'],
    mapX: 2435,
    mapY: 210,
    badgeTitle: 'Siege Breacher',
    themeColor: '#f43f5e',
    roleSummary:
      'Expands Dynamic Programming into 2D tables—helping you count grid paths, find shared patterns between two strings, and measure the fewest edits to turn one word into another.',
    powers: [
      'Solve 2D grid path and cost puzzles cleanly, then cut memory down to a single row when needed',
      'Align two strings to find their Longest Common Subsequence or minimum Edit Distance step by step',
    ],
    complexityProfile: [
      { operation: '2D Grid / LCS / Edit DP', time: 'O(m * n)', space: 'O(min(m, n))' },
    ],
    doctrine: [
      'Size string DP tables to `(m + 1) x (n + 1)` so row 0 and column 0 cleanly represent an empty string without awkward if-checks.',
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
    subtitle: 'Tree DP, Range DP & Bitmask DP',
    codename: 'CHAPTER 24 : BITMASK SQUADRON SYNC',
    storyBrief:
      '[ACT III : CITADEL ZERO COMMAND HUB]\nVIKTOR KANE [INTERCEPT]: "IronCore was just a warm-up, Ghost-7. Now try coordinating branching relay vaults, chain mines, and a full squad sweep all at once."\nCPT. VANCE: "Track the whole squad in compact bit flags and build our plan from the ground up. Show Kane how IronHorizon finishes a fight."',
    topics: ['Tree DP (Take/Skip)', 'Bitmask DP (N <= 20)', 'Interval DP', 'State Compression'],
    prerequisites: ['N13', 'N15', 'N23'],
    mapX: 2435,
    mapY: 560,
    badgeTitle: 'DP Overlord',
    themeColor: '#e11d48',
    roleSummary:
      'Covers advanced DP shapes—carrying choices up through trees, merging adjacent ranges, and tracking small sets of visited items (up to 20) using compact bitmasks.',
    powers: [
      'Pass `[takeNode, skipNode]` result pairs up from child branches to solve Tree DP in a single walk',
      'Track visited groups for small inputs (`N <= 20`) inside a single integer bitmask to avoid slow permutation searches',
    ],
    complexityProfile: [
      { operation: 'Tree DP', time: 'O(n)', space: 'O(h)' },
      { operation: 'Bitmask / Interval DP', time: 'O(n * 2^n) / O(n^3)', space: 'O(2^n) / O(n^2)' },
    ],
    doctrine: [
      'For Interval DP, loop by subarray length `len = 2..n` on the outside so every smaller piece is already solved before you combine it.',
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
    subtitle: 'LRU Cache & Instant Data Stores',
    codename: 'CHAPTER 25 : CORE BUNKER HARDWARE',
    storyBrief:
      '[ACT III : CITADEL ZERO SERVER ROOM]\nLT. ARIA: "Obsidian Eclipse is hammering our command cache at full speed—anything slower than an instant lookup will overheat the whole server rack."\nCPT. VANCE: "Pair instant lookups with fast cleanup so old data clears out in one step. Keep every command fast under fire."',
    topics: ['LRU / LFU Design', 'O(1) Hash + Array', 'Time-Keyed Search', 'Composite APIs'],
    prerequisites: ['N03', 'N07', 'N17'],
    mapX: 2645,
    mapY: 210,
    badgeTitle: 'Core Architect',
    themeColor: '#fb923c',
    roleSummary:
      'Teaches how to combine basic data structures—like hash maps, doubly linked lists, and arrays—to build custom tools like LRU caches that answer every call in O(1) time.',
    powers: [
      'Build full O(1) LRU and LFU caches by pairing a hash map with a doubly linked list',
      'Support O(1) insert, delete, and random pick by swapping removed array items with the last element',
    ],
    complexityProfile: [
      { operation: 'LRU get / put', time: 'O(1)', space: 'O(capacity)' },
      { operation: 'Insert / Delete / Rand', time: 'O(1)', space: 'O(n)' },
    ],
    doctrine: [
      'Add dummy head and tail nodes to your doubly linked list so inserting or removing items never needs special checks for empty or 1-item lists.',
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
    subtitle: 'Word Prefix Trees & XOR Trees',
    codename: 'CHAPTER 26 : PREFIX CALLSIGN TREE',
    storyBrief:
      '[ACT III : CITADEL ZERO RADIO TOWER]\nLT. ARIA: "Millions of fake callsigns and 32-bit launch keys are flooding Citadel comms, all sharing overlapping starting letters."\nCPT. VANCE: "Store the shared prefixes in a tree—even down to single binary bits. Filter out the decoys and lock onto the strongest matching key pair."',
    topics: ['Prefix Tries', 'Wildcard Trie DFS', 'Bitwise XOR Trie', 'Word Pruning'],
    prerequisites: ['N13', 'N25'],
    arsenalRequiredCount: 5,
    mapX: 2645,
    mapY: 560,
    badgeTitle: 'Trie Cryptographer',
    themeColor: '#f97316',
    roleSummary:
      'Introduces Tries (prefix trees), letting you search shared word beginnings, handle wildcard letters, and maximize bitwise XOR pairs in time proportional to word length.',
    powers: [
      'Look up words, prefixes, and wildcard patterns in O(word_length) time no matter how big the dictionary grows',
      'Find the largest possible XOR pair across huge lists in O(32n) time using a binary 0/1 Trie',
    ],
    complexityProfile: [
      { operation: 'Prefix Insert/Lookup', time: 'O(L)', space: 'O(sum L)' },
      { operation: 'Bitwise 32-Bit XOR Trie', time: 'O(32n)', space: 'O(32n)' },
    ],
    doctrine: [
      'When searching a letter grid with a Trie, delete or prune words after you find them so your search avoids walking dead branches again.',
      'Arsenal Gate 5: Complete 5 Live-Fire drills in the Arsenal Range to unlock this division.',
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
    subtitle: 'Fast Group Merging & Min Cables',
    codename: 'CHAPTER 27 : DYNAMIC LINK GRID',
    storyBrief:
      '[ACT III : CITADEL ZERO CABLE JUNCTION]\nSGT. KNOX: "Kane\'s crews are wiring backup cables across the base—somewhere in this mess is an extra loop keeping Eclipse\'s backup power alive."\nCPT. VANCE: "Track which towers are already linked in near-instant time, cut the extra loop wire, and connect our network using the shortest cable possible."',
    topics: ['Disjoint Set Union', 'Path Compression', 'Union by Rank/Size', 'Kruskal MST'],
    prerequisites: ['N19', 'N20'],
    mapX: 2845,
    mapY: 210,
    badgeTitle: 'Bastion Warden',
    themeColor: '#fb7185',
    roleSummary:
      'Teaches Union-Find (Disjoint Set Union) for instantly tracking connected groups, spotting cycle-forming links, and building Minimum Spanning Trees with Kruskal\'s algorithm.',
    powers: [
      'Merge groups and check if two nodes are already connected in nearly O(1) time using path compression',
      'Connect every node at the lowest total cable cost by sorting edges and adding only links that do not form loops',
    ],
    complexityProfile: [
      { operation: 'Find / Union', time: 'O(alpha(N)) ~ O(1)', space: 'O(N)' },
      { operation: 'Kruskal MST', time: 'O(E log E)', space: 'O(V + E)' },
    ],
    doctrine: [
      'Always attach group leaders together with `parent[find(u)] = find(v)` instead of overwriting a node\'s direct parent.',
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
    subtitle: 'Fast Pattern Search & Rolling Hash',
    codename: 'CHAPTER 28 : ROLLING HASH INTERCEPT',
    storyBrief:
      '[ACT III : CITADEL ZERO CODE CORE]\nLT. ARIA: "Eclipse dropped a fast-changing worm packed with repeating fake headers designed to stall simple text scanners until time runs out."\nCPT. VANCE: "Never back up over text we already checked. Use the repeating prefix clues to skip straight past the noise to the Citadel summit."',
    topics: ['KMP Prefix Function', 'Rabin-Karp Rolling Hash', 'Longest Happy Prefix', 'Anti-Collision Mod'],
    prerequisites: ['N05', 'N26'],
    mapX: 2845,
    mapY: 490,
    badgeTitle: 'Cipher Interceptor',
    themeColor: '#f43f5e',
    roleSummary:
      'Covers fast linear-time string searching—combining KMP\'s no-backtracking prefix table with Rolling Hash fingerprints to find exact matches and repeated substrings fast.',
    powers: [
      'Search long text in O(n + m) time without stepping backward using KMP\'s longest prefix-suffix table (`lps[]`)',
      'Compare substrings in O(1) time using a Rolling Hash—and use double modulos to guard against hash collisions',
    ],
    complexityProfile: [
      { operation: 'KMP Pattern Match', time: 'O(n + m)', space: 'O(m)' },
      { operation: 'Rolling Hash Window', time: 'O(n)', space: 'O(n)' },
    ],
    doctrine: [
      'When subtracting inside modular math, always wrap it as `((a - b) % MOD + MOD) % MOD` so your hash value never turns negative.',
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
    subtitle: 'Prime Sieve, Sweep Line & Finale',
    codename: 'CHAPTER 29 : CITADEL ZERO FINALE',
    storyBrief:
      '[ACT III FINALE : CITADEL ZERO SUMMIT]\nVIKTOR KANE [INTERCEPT]: "All twenty-eight sectors broken?! Fine—activate the five-million prime shield wall, scramble every launch schedule, and seal the main power core!"\nCPT. VANCE: "Sweep his prime wall in one fast pass, track the busiest flight moments step by step, and split the final lock in half. End Operation IronHorizon right here, Ghost-7!"',
    topics: ['Sieve of Eratosthenes', 'Sweep Line Events', 'Active Heap Tracking', 'Meet in the Middle'],
    prerequisites: ['N11', 'N24', 'N27'],
    arsenalRequiredCount: 6,
    mapX: 2845,
    mapY: 760,
    badgeTitle: 'IronHorizon Victor',
    themeColor: '#f59e0b',
    roleSummary:
      'The Operation IronHorizon grand finale—bringing together the Sieve of Eratosthenes for millions of primes, Sweep Line timelines, and Meet-in-the-Middle splitting.',
    powers: [
      'Mark every prime number up to millions in one fast sweep using the Sieve of Eratosthenes',
      'Turn overlapping start-and-end schedules into sorted Sweep Line events to track peak overlap cleanly',
      'Split tough `N = 40` subset problems into two `2^20` halves with Meet-in-the-Middle so they run in time',
    ],
    complexityProfile: [
      { operation: 'Sieve of Eratosthenes', time: 'O(n log log n)', space: 'O(n)' },
      { operation: 'Sweep Line + Heap', time: 'O(n log n)', space: 'O(n)' },
      { operation: 'Meet in the Middle', time: 'O(n * 2^(n/2))', space: 'O(2^(n/2))' },
    ],
    doctrine: [
      'Start marking multiples at `j = i * i` in the Prime Sieve; on Sweep Line ties, process end events before start events when intervals do not include their right endpoint.',
      'Arsenal Gate 6: Complete all 6 Live-Fire drills in the Arsenal Range to launch the final Citadel Zero assault.',
    ],
    stopPointNote: 'OPERATION IRONHORIZON MAIN CAMPAIGN COMPLETE (N00–N29)! Optional Black-Vault Archive (V01–V04) is now open for competitive coding champions.',
  }),
  // ==================== OPTIONAL BLACK-VAULT ARCHIVE (V01 - V04) ====================
  buildSector({
    id: 'V01',
    code: 'V01',
    orderIndex: 31,
    tier: 4,
    track: 'BLACK_VAULT',
    agentName: 'Phantom Lifting & Bridges',
    agentRank: 'Vault Archive',
    subtitle: 'Instant Range Min, Tree Jumps & Bridges',
    codename: 'BLACK-VAULT 01 : PHANTOM LIFTING & BRIDGES',
    storyBrief:
      '[BLACK-VAULT 01 : SECRET ARCHIVE WING]\nLT. ARIA: "Citadel Zero is shut down, Ghost-7—great work. While clearing Kane\'s private bunker, we pulled four locked Black-Vault drives. Drive One holds instant range tables, fast tree jumps, and weak-link bridge maps."\nCPT. VANCE: "Optional elite missions only. If you\'re up for tournament-level gear, crack these instant lookup tables, giant tree jumps, and weak bridge links."',
    topics: ['Sparse Table RMQ', 'Binary Lifting LCA', 'Tarjan Critical Bridges', 'Low-Link DFS'],
    prerequisites: ['N15', 'N19', 'N29'],
    isMandatory: false,
    mapX: 3095,
    mapY: 210,
    badgeTitle: 'Vault Phantom',
    themeColor: '#64748b',
    roleSummary:
      'Optional Black-Vault archive covering fast precomputed lookups: O(1) Sparse Table range queries, O(log n) Binary Lifting jumps up huge trees, and Tarjan\'s bridge finder.',
    powers: [
      'Answer static range minimum questions in instant O(1) time using overlapping Sparse Table blocks',
      'Jump K levels up giant trees in O(log n) steps by precomputing `2^j` ancestor jumps',
      'Spot single-point-of-failure bridge connections in O(V + E) time using Tarjan discovery and low-link times',
    ],
    complexityProfile: [
      { operation: 'Sparse Table RMQ', time: 'O(n log n) / O(1) query', space: 'O(n log n)' },
      { operation: 'Binary Lifting Ancestor', time: 'O(n log n) / O(log n) query', space: 'O(n log n)' },
      { operation: 'Tarjan Critical Bridges', time: 'O(V + E)', space: 'O(V + E)' },
    ],
    doctrine: [
      'In Tarjan\'s bridge search, a tree edge `(u, v)` is a critical bridge strictly when `low[v] > disc[u]`—never use `>=`.',
      'Precompute integer `log2` values ahead of time so every Sparse Table query finishes cleanly in O(1).',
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
    subtitle: 'Live Range Updates & Tree Flattening',
    codename: 'BLACK-VAULT 02 : SEGMENT RANGE ARCHIVE',
    storyBrief:
      '[BLACK-VAULT 02 : LIVE DATA ARCHIVE]\nSGT. KNOX: "Fixed lists are old news down here, Ghost-7. Drive Two changes live numbers mid-mission and still asks for range sums in a flash."\nLT. ARIA: "Fast range updates, live totals, and flattened tree paths—pure high-speed precision if you want to push past the main campaign."',
    topics: ['Fenwick BIT', 'Segment Trees', 'Lazy Propagation', 'Euler Tour & Lifting'],
    prerequisites: ['N15', 'N29'],
    isMandatory: false,
    mapX: 3095,
    mapY: 430,
    badgeTitle: 'Vault Spectre',
    themeColor: '#64748b',
    roleSummary:
      'Optional competitive archive teaching Fenwick Trees (BIT) and Segment Trees so you can update values and query range sums or minimums in O(log n) time.',
    powers: [
      'Update single numbers or entire ranges and pull range totals in O(log n) using Fenwick or Lazy Segment Trees',
      'Turn tree subtrees into plain flat array slices using Euler Tour entry and exit times',
    ],
    complexityProfile: [
      { operation: 'BIT / Lazy SegTree', time: 'O(log n)', space: 'O(n) / O(4n)' },
    ],
    doctrine: [
      'In a Lazy Segment Tree, always push any saved lazy updates down to child nodes before walking deeper into the tree.',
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
    subtitle: 'Strongly Linked Groups & Max Flow',
    codename: 'BLACK-VAULT 03 : CONDUIT FLOW ARCHIVE',
    storyBrief:
      '[BLACK-VAULT 03 : NETWORK FLOW ARCHIVE]\nLT. ARIA: "Drive Three holds Kane\'s deepest network blueprints—tightly looped command clusters and supply lines pushed to their absolute limit."\nCPT. VANCE: "Shrink every tangled loop into a clean one-way map, then route the maximum possible flow through the network."',
    topics: ['Tarjan SCC & Bridges', 'Dinic Max-Flow', 'Bipartite Matching', 'Convex Hull'],
    prerequisites: ['N20', 'N27'],
    isMandatory: false,
    mapX: 3095,
    mapY: 650,
    badgeTitle: 'Vault Paladin',
    themeColor: '#64748b',
    roleSummary:
      'Optional competitive archive focused on tough graph structure—grouping tightly connected loops with Tarjan SCC and pushing maximum supply through pipes with Dinic Max-Flow.',
    powers: [
      'Group circular one-way networks into clean loop-free clusters using Tarjan\'s Strongly Connected Components',
      'Solve maximum flow and bipartite matching puzzles cleanly with Dinic\'s level-graph algorithm',
    ],
    complexityProfile: [
      { operation: 'Tarjan SCC / Bridges', time: 'O(V + E)', space: 'O(V + E)' },
      { operation: 'Dinic Max-Flow', time: 'O(V^2 E) / O(E sqrt(V))', space: 'O(V + E)' },
    ],
    doctrine: [
      'In Tarjan\'s SCC search, only update a node\'s low-link value across a back-edge if that neighbor is still sitting on the active stack.',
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
    subtitle: 'Matrix Powers, Substrings & DP Speedups',
    codename: 'BLACK-VAULT 04 : ORACLE ARCHIVE APEX',
    storyBrief:
      '[BLACK-VAULT 04 : THE ORACLE CORE]\nVIKTOR KANE [INTERCEPT]: "Recorded message for whoever opens Drive Four... if you made it this far, Ghost-7, you aren\'t just a field coder anymore. You think like a master."\nCPT. VANCE: "Billion-step matrix jumps, full substring maps, and our fastest shortcut tricks. Lock down the last vault drive and close the books on Obsidian Eclipse for good."',
    topics: ['Matrix Exponentiation', 'Suffix Automaton', 'DP Opt (CHT/D&C)', 'Rollback DSU'],
    prerequisites: ['V01', 'V02', 'V03'],
    isMandatory: false,
    mapX: 3095,
    mapY: 855,
    badgeTitle: 'Black-Vault Oracle',
    themeColor: '#94a3b8',
    roleSummary:
      'Optional tournament apex covering Matrix Exponentiation for billion-step formulas, Suffix Automata for linear substring indexing, DP speedups, and Rollback Union-Find.',
    powers: [
      'Jump billions of steps ahead in linear formulas in O(k^3 log n) time using fast matrix exponentiation',
      'Capture every distinct substring of a word in O(n) time inside a compact Suffix Automaton',
      'Speed up slow quadratic DP transitions using Divide & Conquer DP or Convex Hull Trick',
    ],
    complexityProfile: [
      { operation: 'Matrix Power', time: 'O(k^3 log n)', space: 'O(k^2)' },
      { operation: 'Suffix Automaton', time: 'O(n)', space: 'O(n * sigma)' },
      { operation: 'D&C / CHT DP Opt', time: 'O(k n log n)', space: 'O(n)' },
    ],
    doctrine: [
      'Skip path compression when building a Rollback Union-Find—pair Union-by-Size with a simple history stack so you can cleanly undo merges in reverse order.',
    ],
    stopPointNote: 'BLACK-VAULT ARCHIVE SEALED: You have mastered every division in Operation IronHorizon!',
  }),
];
