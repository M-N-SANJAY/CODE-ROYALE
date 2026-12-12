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
      '[HANGAR DELTA : LIVE-FIRE TRAINING RANGE]\nSGT. KNOX: "Rehearsed drills make you soft, Ghost-7. Down in Hangar Delta there are no chapter titles and no warning signs—just live targets and raw trouble."\nLT. ARIA: "I wired the range board to pull real jamming glitches from across the eastern war zone, so you have to read each crisis cold."\nCPT. VANCE: "Drop by Hangar Delta between chapters. When Viktor Kane springs a surprise mid-mission, the instincts you sharpen here keep the whole squad breathing."\nGHOST-7: "Load the next slate, Knox. Let us run it live."',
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
      '[PROLOGUE : OUTPOST ZERO BLACKOUT]\nLT. ARIA: "Eastern Command just went completely dark! Former defense chief Viktor Kane and his rogue faction, Obsidian Eclipse, hijacked our defense grid and started a missile countdown up in the frost mountains."\nSGT. KNOX: "The yard lights are dead, Radio Alpha is stone cold, supply crates are scattered everywhere, and scout drones are already buzzing our fence."\nCPT. VANCE: "Wake the radio, run guard roll call, and trace that faint SOS from Bravo Squad, Ghost-7. Warm up in Bootcamp—or skip straight to the Northern Border Wall if you are already combat-ready."\nGHOST-7: "Radio Alpha is warming up. Give me the first check, Aria."',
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
      '[ACT I : NORTHERN BORDER WALL]\nLT. ARIA: "Outpost Zero is back on the air, and Bravo Squad\'s distress trail pointed straight north to the border wall. Kane locked every radar gate with rotating number codes that arm the wall turrets if we guess slowly."\nVIKTOR KANE [INTERCEPT]: "Task Force IronHorizon sent Ghost-7 to my front door? Let us see if you can crack my border locks before the mountain missiles finish fueling."\nCPT. VANCE: "Ignore his noise, Ghost-7. Break through these outer gate codes fast so we can slip into Bunker One."\nGHOST-7: "Searchlights are sweeping the wall. Locking onto the gate terminal now."',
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
      '[ACT I : BUNKER ONE SENSOR ROOM]\nSGT. KNOX: "We cleared the Northern Border Wall and my breach charges just blew Bunker One\'s hatch wide open—now the radar consoles are dumping ten thousand wild numbers a second!"\nLT. ARIA: "Kane\'s retreating techs flooded the screens with garbage static, yet the real patrol surge and floor map are still buried somewhere inside that live stream."\nCPT. VANCE: "Stay sharp and do not stall rereading old static, Ghost-7. Pull the clearest signal streak out of the flood and sweep the bunker grid clean before Eclipse counterattacks."\nGHOST-7: "Jacked into the sensor console—filtering the noise now."',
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
      '[ACT I : BUNKER ONE ARCHIVE DESK]\nLT. ARIA: "Past the sensor room, Kane\'s guards torched the command desk and shredded the supply logs—our missing drop coordinates are chopped into scattered readings laced with false dips."\nSGT. KNOX: "Half these crate tallies look rigged at first glance, and Bravo Squad could be pinned down anywhere along the river valley."\nCPT. VANCE: "Track every reading as it lands, Ghost-7. Match the missing pairs and exact supply totals so we can follow Eclipse\'s trail out of this bunker."',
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
      '[ACT I : RED DAM SPILLWAY]\nSGT. KNOX: "Bunker One\'s intel led us straight across Red Dam—and Kane just blew the upper sluice gates! Freezing water is pouring down the spillway while heavy blast barriers grind shut from both sides."\nLT. ARIA: "Our armored truck can only hold steady if we measure how much floodwater the concrete walls trap and clear the jammed cargo lanes blocking the exit ramp."\nCPT. VANCE: "Work both edges of the spillway before the trench floods over, Ghost-7. Find us a dry path across Red Dam."\nGHOST-7: "Reading the concrete markers—clearing a safe lane through the surge."',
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
      '[ACT I : WATCHTOWER RIDGE JAMMERS]\nLT. ARIA: "The shredded Bunker One logs pointed right up Watchtower Ridge—Eclipse\'s hilltop jammers are blasting one nonstop wall of coded chatter across the whole border."\nSGT. KNOX: "My helmet radio is howling with static, and somewhere inside that endless feed sits the short relay password that kills their towers."\nCPT. VANCE: "Keep your eyes locked on the live stream as it rolls past, Ghost-7. Catch the exact clean slice we need and silence those ridge jammers."',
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
      '[ACT I : RIDGE WEAPONS CONSOLE DECK]\nSGT. KNOX: "With Bunker One\'s maps in hand we breached the ridge weapons deck, only to hit jammed weapon consoles sealed under layers of nested blast locks—one bad switch welds the airlock shut!"\nLT. ARIA: "Worse, the turret cooling pipes are rattling and pressure is climbing—we have to know when the next bigger heat spike hits every gauge down the corridor."\nCPT. VANCE: "Work through the newest lock layer first and stay ahead of those heat surges, Ghost-7. Open the weapon consoles before this deck blows."\nGHOST-7: "Hands on the airlock terminal—popping the safety latches now."',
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
      '[ACT I : DARK FIBER SERVICE TUNNEL]\nLT. ARIA: "We scrambled off Red Dam ahead of the flood, only to find Kane\'s blast charges shredded the service tunnel\'s main trunk line—all that survived are fragile fiber relays linked one hop at a time in the dark."\nSGT. KNOX: "Some of these cut cables twist back on themselves like a trap, and half our emergency signals are rolling in backward."\nCPT. VANCE: "Splice the broken relay chains right where they hang without dropping a single link, Ghost-7. We need live comms before we push toward the sector airfield."\nGHOST-7: "Headlamp on—tracing the tunnel wires one junction at a time."',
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
      '[ACT I : SECTOR AIRSPACE CONTROL]\nSGT. KNOX: "Red Dam is behind us and the ridge weapons deck is quiet, so we took Sector Airspace Control—and the radar wall is total chaos! Rescue choppers and strike drones are packed into colliding flight slots."\nLT. ARIA: "Kane scrambled every departure schedule on purpose. Unless we clean up the overlapping airspace blocks, our extraction birds fly straight into friendly fire."\nCPT. VANCE: "Put the flight board back in order, Ghost-7. Combine overlapping corridors, fit in urgent launches, and cancel the bare minimum of clashing runs."',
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
      '[ACT I FINALE : IRONCORE OUTER FIREWALL]\nCPT. VANCE: "Our birds own the sector sky again, and now only one massive armored firewall separates the border wall from IronCore Underground Base."\nLT. ARIA: "Its outer lock fires off colossal repeated calculations and scrambles giant access logs—plowing through them one slow step at a time will leave us pinned outside until dawn."\nVIKTOR KANE [INTERCEPT]: "Shivering outside my front gate, IronHorizon? Your little border raid ends right here on the concrete."\nGHOST-7: "Breaking his outer firewall apart piece by piece—stand back, Knox, we are going underground."',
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
      '[ACT II : IRONCORE MISSILE RING]\nLT. ARIA: "We cracked the outer firewall and dropped straight into IronCore Underground Base! Ahead of us, Kane\'s engineers twisted every ordered blast-door dial off zero so our targeting gear cannot lock on."\nSGT. KNOX: "Heavy boots are already echoing down the steel catwalks—crawling past every notch one by one will get us trapped in the entryway."\nCPT. VANCE: "Read the dial order fast and pin down the exact blast-door mark in just a handful of checks, Ghost-7."\nGHOST-7: "Panel lights are flashing red—dialing in the override now."',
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
      '[ACT II : IRONCORE CONVOY BAY]\nSGT. KNOX: "Past the missile ring blast doors we hit IronCore\'s underground convoy bay, Ghost-7—and the supply squeeze is brutal. Command needs the tightest truck capacity and battery draw that still beats the lockup clock."\nLT. ARIA: "There is no tidy list waiting on the screen this time, just a huge stretch of possible limits and an unforgiving deadline."\nCPT. VANCE: "Test realistic limits against the clock until you zero in on the exact sweet spot that keeps our trucks moving."\nGHOST-7: "Running convoy clearance tests—giving you the tightest safe cap now."',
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
      '[ACT II : IRONCORE HARDWARE SWITCH ROOM]\nLT. ARIA: "Tracing the Northern Border radar codes brought us right to IronCore\'s raw hardware switchboard—every friendly beacon comes wired in matching pairs, except one rogue Eclipse tracker hiding inside the bank."\nSGT. KNOX: "These underground relay boards have almost zero spare memory left, so clumsy table scans will trip the breakers."\nCPT. VANCE: "Work straight on the raw switch signals, Ghost-7. Strip out every friendly pair and smoke that lone sleeper beacon into the open."',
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
      '[ACT II : IRONCORE BASEMENT CODE LAB]\nLT. ARIA: "Flushing that sleeper beacon tripped Kane\'s basement countermeasures—Eclipse just dumped billions of back-to-back beacon IDs onto the wire while two rogue signals slipped out of formation."\nVIKTOR KANE [INTERCEPT]: "Clever work in my switch room, Ghost-7. Let us see how steady your hands stay when billions of channels roar down the line at once."\nCPT. VANCE: "Do not try checking two billion channels one by one. Spot what holds true across the entire range and shut his basement lab down cold."\nGHOST-7: "Locking onto the shared switch bank—cutting Kane\'s flood off now."',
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
      '[ACT II : IRONCORE LASER VAULT]\nSGT. KNOX: "Beyond the outer firewall sits Kane\'s gleaming laser vault, Ghost-7—crimson beams cross every floor plate, and dropping one jammer on the wrong lane lights up the whole chamber."\nLT. ARIA: "We need safe setups for every relay device without letting two beams collide or burning our power budget."\nCPT. VANCE: "Test a clean move forward, pull straight back the instant a branch goes bad, and skip hopeless paths before the turrets wake."\nGHOST-7: "Mapping the laser tiles—stay behind the pillar until I mark the lane green."',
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
      '[ACT II : UNDERGROUND SERVER SHAFT]\nLT. ARIA: "Beneath the outer tunnels, IronCore feeds power down one towering underground tree of server racks and cooling shafts—we need to measure its true depth and longest cable span before cutting the trunk."\nSGT. KNOX: "Blast glass blocks the lower walkways, so my recon drones have to sweep down every branch and inspect floor after floor."\nCPT. VANCE: "Guide those drones across every split cleanly, Ghost-7. Bring back a full layout of the server shaft before we pull the main plug."',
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
      '[ACT II : IRONCORE ROUTING VAULT]\nLT. ARIA: "The server shaft led right into Kane\'s ordered routing hub—every access locker looks cleanly arranged at first glance, yet Eclipse slipped forged codes deep down the branches to fool quick checks."\nSGT. KNOX: "One poisoned locker route sends our breach squad walking straight into an automated kill box."\nCPT. VANCE: "Check every single locker against the full allowed rules from top to bottom, Ghost-7, then pull out the exact launch record we need."\nGHOST-7: "Scanning every branch from the vault entrance down—no fake key slips through."',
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
      '[ACT II : IRONCORE EMERGENCY ALARM DECK]\nSGT. KNOX: "Every siren in IronCore just blew at once! Incoming rocket warnings and automated turret locks are pouring onto the air-defense board faster than anyone can read."\nLT. ARIA: "We cannot afford to tidy up every blip on the screen—we just need the deadliest handful pulled straight to the top, plus a live middle reading as new alerts flood in."\nCPT. VANCE: "Keep the worst danger lined up right at the top of the firing board, Ghost-7. Feed Knox clean targets before the deck collapses."\nGHOST-7: "Sorting the loudest sirens to the front—take your shots, Knox."',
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
      '[ACT II : CRATERED SUPPLY TUNNEL]\nSGT. KNOX: "With the alarm deck cleared we rolled out toward the inner silo—and Kane\'s mortars just shredded the supply tunnel! Fuel drums are half empty, bridges are blown out, and one bad route call strands us under fire."\nLT. ARIA: "The fuel depots around the tunnel ring barely hold enough gas for a full loop—we have to launch from the exact stop that never lets our tank hit dry."\nCPT. VANCE: "Push our reach as far as every stretch allows and make every gallon count, Ghost-7. Pull this convoy out of the mortar storm alive."\nGHOST-7: "Plotting the jump ramps and fuel stops—floor it, Knox!"',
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
      '[ACT II : FLOODED BRAVO BUNKER MAZE]\nLT. ARIA: "Wait—I locked onto Bravo Squad\'s SOS! They are trapped inside the flooded bunker grid beneath the server shaft, and Eclipse just cracked jammer-gas vents across multiple corridors at once!"\nSGT. KNOX: "Every second down there is a death sentence—pick the wrong hallway and the gas seals Bravo\'s blast door before we reach them."\nCPT. VANCE: "Map every connected dry pocket, time how fast the gas spreads step by step, and carve the shortest-hop rescue route straight to Bravo Squad."\nGHOST-7: "Running the bunker floor map now—hang on, Bravo, IronHorizon is coming."',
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
      '[ACT II : MISSILE LAUNCH TUNNELS]\nSGT. KNOX: "Bravo Squad is out of the floodwater and back on their feet, Ghost-7—nice rescue! Now the missile launch tunnels ahead are sealed behind linked disarm steps that lock tight if you hit one out of order."\nLT. ARIA: "Once the tunnel locks clear, every passage climbing toward the mountain ridges carries different patrol heat and travel costs."\nCPT. VANCE: "Untangle the disarm order first, flag any impossible circular deadlock, and map the lowest-cost climb out of the launch tunnels."',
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
      '[ACT II : IRONCORE STRATEGY BUNKER]\nLT. ARIA: "Past the laser vault we broke into IronCore\'s composite bunker core, and our bypass rig just ground to a halt—Kane\'s war-game locks force slow search routines to replay the exact same sub-choices millions of times."\nSGT. KNOX: "The missile clocks on the wall keep dropping while our screen spins its wheels!"\nCPT. VANCE: "Quit re-fighting the same room twice, Ghost-7. Carry forward the best result from every stage you clear and punch straight through the bunker core."\nGHOST-7: "Keeping every cleared stage on deck—watch that lock timer fold."',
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
      '[ACT II FINALE : IRONCORE MUNITIONS VAULT]\nSGT. KNOX: "The strategy bunker is ours and the snow road to Citadel Zero waits just beyond these doors—but quick guesswork fails on the heavy munitions vault. We need exact breach weights and two perfectly balanced stealth loadouts."\nLT. ARIA: "Watch the packing rules carefully: standard breach charges can be reused as needed, while heavy demo packs are strictly one-use only."\nCPT. VANCE: "Nail every exact weight and balanced pack, Ghost-7. Clear this vault and IronCore Underground Base belongs to us—next stop, Kane\'s mountain fortress."\nGHOST-7: "Packing the stealth rigs down to the last ounce—Citadel Zero is next."',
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
      '[ACT III : CITADEL ZERO BLIZZARD SLOPE]\nLT. ARIA: "IronCore lies dark behind us and Citadel Zero looms ahead through a howling blizzard—and Kane\'s launch countdown is already running! Wide hazard grids cover the slopes, and our missile-abort software has been tampered with."\nSGT. KNOX: "Snow is blinding our visors and every grid square hides a different mine load."\nCPT. VANCE: "Chart the safest step-by-step track across the slope grid, Ghost-7, then find the fewest edits needed to patch our abort transcript before the blast doors shut."\nGHOST-7: "Eyes on the telemetry grid and the corrupted script—climbing the peak."',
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
      '[ACT III : CITADEL OUTER TOWERS]\nVIKTOR KANE [INTERCEPT]: "You marched up my mountain through a whiteout—not bad, Ghost-7. Now try disabling linked vault alarms, chain-reaction mines, and twenty patrol checkpoints all at once."\nLT. ARIA: "Tripping neighboring alarm vaults seals the whole floor, and the order we clear those chain mines drastically changes the blast fallout."\nCPT. VANCE: "Track every cleared checkpoint tightly and plan each tower branch from the bottom up, Ghost-7. Show Kane how IronHorizon ends a siege."\nGHOST-7: "Syncing the tower sweep—taking his outer defenses down together."',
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
      '[ACT III : CITADEL ZERO SERVER DECK]\nLT. ARIA: "We breached past the outer towers into Citadel Zero\'s server deck, and Obsidian Eclipse is hammering our command unit with nonstop status traffic—anything slower than an instant answer fries the whole rack!"\nSGT. KNOX: "Storage slots are capped tight, so the stalest records have to clear out the second fresh targeting data lands."\nCPT. VANCE: "Build a zero-lag storage rig that handles lookups, updates, and cleanups in one snap, Ghost-7. Keep our fire-control deck alive under fire."',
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
      '[ACT III : OBSIDIAN ECLIPSE CODENAME VAULT]\nLT. ARIA: "Above the server deck sits Citadel Zero\'s codename vault—Eclipse buried their real launch keys inside millions of fake callsigns, wildcard codes, and paired numeric keys that all share nearly identical openings."\nSGT. KNOX: "Checking that vault one callsign at a time will burn every last second on the launch clock!"\nCPT. VANCE: "Group every shared opening cleanly so you cut straight past the decoys, Ghost-7, and lock onto the strongest matching key pair."\nGHOST-7: "Sifting the codename vault now—pulling Kane\'s real callsigns into focus."',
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
      '[ACT III : SEVERED MOUNTAIN RADAR NET]\nSGT. KNOX: "The blizzard snapped half the mountain radar net, Ghost-7, and Kane\'s engineers keep stringing extra backup wires between the icy towers to keep his shield grid humming."\nLT. ARIA: "We have to pinpoint the spare cable closing a hidden power loop, then link our own ridge dishes using the shortest stretch of stormproof wire we can haul."\nCPT. VANCE: "Track which towers already share a line almost instantly, slice that extra loop wire, and stitch our radar net tight before the final push."\nGHOST-7: "Tracing every tower cable in the sleet—cutting his backup loop now."',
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
      '[ACT III : CITADEL BROADCAST CORE]\nLT. ARIA: "One blast hatch from the summit launch room, Eclipse just jammed the radio deck with counterfeit broadcasts—endless streams of near-identical fake headers built to make simple scanners restart from scratch over and over."\nSGT. KNOX: "The summit hatch stays sealed until we catch every hidden trigger phrase inside that nonstop static!"\nCPT. VANCE: "Never waste steps backing up over chatter you already read, Ghost-7. Carry forward what already matched and blow the summit hatch wide open."',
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
      '[ACT III FINALE : CITADEL ZERO SUMMIT]\nVIKTOR KANE [INTERCEPT]: "Twenty-eight divisions broken?! Impossible! Raise the five-million Mass Prime Shield Array, stagger every missile shield-drop window, and lock down the forty-switch launch core! Nobody stops Eclipse!"\nLT. ARIA: "The silo roof is cranking open into the blizzard, Ghost-7! His shield drops only during peak overlapping power cycles, and the final kill-switch bank has too many switches to test blindly."\nCPT. VANCE: "Shatter his prime shield wall in one clean sweep, time every shield-drop window to the instant, and break that core lock wide open. End Operation IronHorizon right here!"\nGHOST-7: "Kill switch in sight—shutting Kane\'s missiles down for good."',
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
      '[BLACK-VAULT 01 : SHATTERED COMMAND DECK]\nLT. ARIA: "The launch sirens are silent and Citadel Zero is ours, Ghost-7—what a finish on that summit! While sweeping Kane\'s shattered command deck, we pulled four sealed Black-Vault drives from the rubble."\nSGT. KNOX: "Drive One packs Kane\'s toughest archived blueprints: instant low-point checks across frozen logs, huge leaps up deep relay chains, and fragile bridge links whose loss splits an entire network in two."\nCPT. VANCE: "Strictly optional archive drills for operatives who want elite mastery beyond the main war. Crack Drive One whenever you are ready."\nGHOST-7: "Slotting Drive One into the deck—let us see what Kane hid down here."',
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
      '[BLACK-VAULT 02 : LIVE ARCHIVE VAULT]\nSGT. KNOX: "Drive One was frozen records, Ghost-7, but Drive Two is a live wire—the supply counts keep changing mid-scan while the console still demands instant range totals across whole stretches at once."\nLT. ARIA: "Even trickier, some of Kane\'s subterranean blueprints hide full underground branches that must be tracked and updated as clean continuous strips."\nCPT. VANCE: "Keep every live update and wide range check razor fast. Clear Drive Two and shifting battlefield data will never slow you down again."',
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
      '[BLACK-VAULT 03 : CONDUIT BLUEPRINT VAULT]\nLT. ARIA: "Drive Three unlocks Obsidian Eclipse\'s deepest underground pipe and command blueprints—tightly looped outpost clusters where every road feeds back into itself, alongside pressurized supply conduits pushed to the limit."\nSGT. KNOX: "Any crew planning relief runs through those tunnels has to spot which outposts are permanently tied together and measure the absolute top supply flow the pipes can handle."\nCPT. VANCE: "Group every closed loop cleanly and push the conduit network to its true top capacity, Ghost-7."\nGHOST-7: "Loading Drive Three\'s schematics—tracing every loop and pressure line now."',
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
      '[BLACK-VAULT 04 : THE ORACLE ARCHIVE]\nVIKTOR KANE [INTERCEPT]: "Recorded message for whoever opens Drive Four... if you beat Citadel Zero and broke all three prior vaults, Ghost-7, you are no ordinary field coder. You think ten steps beyond the board."\nLT. ARIA: "This final drive bundles Kane\'s most extreme files: billion-step state leaps, complete pattern maps of massive radio transcripts, reversible network logs, and his fastest strategic shortcuts."\nCPT. VANCE: "Crack Drive Four, Ghost-7, and seal the last ghost of Obsidian Eclipse away for good."\nGHOST-7: "Opening the final vault file—finishing Operation IronHorizon all the way to zero."',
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
