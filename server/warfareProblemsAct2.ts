import type { WarfareProblemSeed } from './warfareProblems.ts';

export const WARFARE_ACT2_PROBLEMS: WarfareProblemSeed[] = [
  // ==================== N10: SNIPER BINARY SEARCH I ====================
  {
    id: 'wf-search-range',
    title: 'Dual-Bound Beacon Lock Range',
    slug: 'wf-dual-bound-search-range',
    difficulty: 'Medium',
    problemRating: 1320,
    complexityConstraint: '<= O(log n)',
    category: 'Binary Search',
    tags: ['Binary Search', 'Array'],
    timeLimitMs: 1600,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'searchRange',
      params: [
        { name: 'nums', type: 'int[]' },
        { name: 'target', type: 'int' },
      ],
      returnType: 'int[]',
    },
    description:
      '### Field Scenario\n\n' +
      'Just inside IronCore\'s upper intake corridor, emergency lights strobe across wet concrete walls while Viktor Kane\'s patrol drones sweep the tunnels overhead. Lt. Aria splices into a rusted wall terminal and pulls down a sorted log of enemy radio frequencies, whispering that one command channel repeats across a tight slice of the feed.\n\n' +
      'That sorted frequency log sits in `nums`, and the active channel Aria wants to jam is `target`. Ghost-7 must pinpoint the exact first and last spots where `target` appears so she can blanket that frequency window without waking the outer guard posts.\n\n' +
      '### Your Task\n\n' +
      'You are given an integer array `nums` sorted in ascending (non-decreasing) order and an integer `target`. Return a 2-element array `[first, last]` giving the earliest and latest 0-based indexes (positions starting from `0`) where `target` appears in `nums`.\n\n' +
      'If `target` appears only once at index `i`, return `[i, i]`. If `target` is missing from `nums` (including when `nums` is empty), return `[-1, -1]`.',
    inputFormat: 'A sorted integer array `nums` (in non-decreasing order) and an integer `target`.',
    outputFormat: 'Return a 2-element integer array `[first, last]`, or `[-1, -1]` if `target` is not found.',
    examples: [
      {
        input: '[5,7,7,8,8,10]\n8',
        output: '[3,4]',
        explanation: 'Counting from index 0, the value 8 first appears at index 3 and last appears at index 4.',
      },
      {
        input: '[5,7,7,8,8,10]\n6',
        output: '[-1,-1]',
        explanation: 'The value 6 does not appear anywhere in nums, so return [-1, -1].',
      },
    ],
    constraints: ['0 <= nums.length <= 10^5'],
    hints: [
      'Run two binary searches: one that keeps searching left after finding target to locate the first index, and another that keeps searching right to locate the last index.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-sr-s1', input: '[5,7,7,8,8,10]\n8', expectedOutput: '[3,4]' },
      { id: 'tc-wf-sr-s2', input: '[5,7,7,8,8,10]\n6', expectedOutput: '[-1,-1]' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-sr-h1', input: '[]\n0', expectedOutput: '[-1,-1]' },
      { id: 'tc-wf-sr-h2', input: '[2,2]\n2', expectedOutput: '[0,1]' },
    ],
  },
  {
    id: 'wf-find-peak-elem',
    title: 'Ridge Elevation Peak Sniper',
    slug: 'wf-ridge-find-peak',
    difficulty: 'Medium',
    problemRating: 1340,
    complexityConstraint: '<= O(log n)',
    category: 'Binary Search',
    tags: ['Binary Search', 'Array'],
    timeLimitMs: 1600,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'findPeakElement',
      params: [{ name: 'nums', type: 'int[]' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'While Lt. Aria holds the radio channel open, Sgt. Knox scrambles onto the jagged rock ridge overlooking IronCore\'s massive main vent shaft, cold wind howling through the grates below. Enemy searchlights cut across the lower catwalks, and Captain Vance calls for an elevated lookout ledge where Knox can anchor a zipline and cover the squad\'s drop.\n\n' +
      'Knox\'s handheld scanner maps elevation readings along the ridge into `nums`, where no two neighboring spots sit at the exact same height. Ghost-7 must spot any ledge higher than both sides next to it so Knox can lock down high ground before the next patrol arrives.\n\n' +
      '### Your Task\n\n' +
      'You are given an integer array `nums` where no two neighboring values are equal (`nums[i] != nums[i + 1]`). A **peak** is an element that is strictly greater than both of its immediate neighbors. Treat the space just outside both ends of the array as lower than any possible number (minus infinity), so index `0` is a peak if `nums[0] > nums[1]`, the last index is a peak if it beats the element before it, and a 1-element array always has index `0` as a peak.\n\n' +
      'Return the 0-based index of **any** peak element in `nums`. If multiple peaks exist, returning any one of their indexes is accepted.',
    inputFormat: 'A non-empty integer array `nums` where adjacent elements are always different.',
    outputFormat: 'Return the 0-based index of any peak element.',
    examples: [
      {
        input: '[1,2,3,1]',
        output: '2',
        explanation: 'Index 2 holds 3, which is strictly greater than both of its neighbors (2 on the left and 1 on the right).',
      },
      {
        input: '[1,2,4,5,3]',
        output: '3',
        explanation: 'Index 3 holds 5, which is strictly greater than its neighbors 4 and 3.',
      },
    ],
    constraints: ['1 <= nums.length <= 1000', 'nums[i] != nums[i + 1]'],
    hints: [
      'Compare the middle element `nums[mid]` with its right neighbor `nums[mid + 1]`. If `nums[mid] < nums[mid + 1]`, the slope climbs uphill to the right so a peak must exist on the right half; otherwise, a peak must exist on the left half (including `mid`).',
    ],
    sampleTestCases: [
      { id: 'tc-wf-fpe-s1', input: '[1,2,3,1]', expectedOutput: '2' },
      { id: 'tc-wf-fpe-s2', input: '[1,2,4,5,3]', expectedOutput: '3' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-fpe-h1', input: '[10]', expectedOutput: '0' },
      { id: 'tc-wf-fpe-h2', input: '[1,2]', expectedOutput: '1' },
    ],
  },

  // ==================== N11: BALLISTIC BINARY SEARCH II ====================
  {
    id: 'wf-koko-bananas',
    title: 'Battery Discharge Pace Calibration',
    slug: 'wf-battery-discharge-pace',
    difficulty: 'Medium',
    problemRating: 1420,
    complexityConstraint: '<= O(n log M)',
    category: 'Parametric Binary Search',
    tags: ['Binary Search', 'Greedy'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'minEatingSpeed',
      params: [
        { name: 'piles', type: 'int[]' },
        { name: 'h', type: 'int' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Dropping out of the vent shaft, Captain Vance crouches beside IronCore\'s colossal outer blast door as steel bolts begin grinding shut and lockdown sirens echo down the tunnel. Sgt. Knox pries open the auxiliary breaker panel and points to rows of humming backup power cells feeding the locks, warning that draining them too fast will trip an instant thermal alarm.\n\n' +
      'Each power cell\'s remaining charge is recorded in `piles`, and the squad has only `h` hours left before the steel doors seal the passage for good. Ghost-7 must find the slowest steady drain speed `k` that empties every cell on time so the door stays cracked open without triggering Kane\'s surge sensors.\n\n' +
      '### Your Task\n\n' +
      'You are given an integer array `piles`, where `piles[i]` is the amount of charge in cell `i`, and an integer `h` giving the total hours available. Each hour, you choose one power cell and drain up to `k` units from it. If a cell has fewer than `k` units left, you drain the rest of it and wait until the next hour before starting another cell—meaning cell `i` takes `ceil(piles[i] / k)` full hours (rounded up to the next whole number).\n\n' +
      'Return the **smallest positive whole number `k`** that lets you drain every power cell in `h` hours or fewer.',
    inputFormat: 'An array of positive integers `piles` and a deadline `h` in hours.',
    outputFormat: 'Return the smallest positive integer speed `k` that finishes within `h` hours.',
    examples: [
      {
        input: '[3,6,7,11]\n8',
        output: '4',
        explanation: 'At speed 4, the cells take 1 + 2 + 2 + 3 = 8 hours, which fits within 8. At speed 3, they would need 1 + 2 + 3 + 4 = 10 hours (too slow).',
      },
      {
        input: '[30,11,23,4,20]\n5',
        output: '30',
        explanation: 'There are 5 cells and only 5 hours, so every cell must finish in 1 hour. The smallest speed that clears the largest cell (30) in 1 hour is 30.',
      },
    ],
    constraints: ['1 <= piles.length <= 10^4', 'piles.length <= h <= 10^9'],
    hints: [
      'If a speed `k` finishes on time, every faster speed also works. Binary search `k` between `1` and `max(piles)`, computing the total hours needed for each test speed.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-kb-s1', input: '[3,6,7,11]\n8', expectedOutput: '4' },
      { id: 'tc-wf-kb-s2', input: '[30,11,23,4,20]\n5', expectedOutput: '30' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-kb-h1', input: '[30,11,23,4,20]\n6', expectedOutput: '23' },
      { id: 'tc-wf-kb-h2', input: '[10]\n5', expectedOutput: '2' },
    ],
  },
  {
    id: 'wf-ship-capacity',
    title: 'Armored Convoy Cargo Capacity',
    slug: 'wf-armored-convoy-capacity',
    difficulty: 'Medium',
    problemRating: 1460,
    complexityConstraint: '<= O(n log S)',
    category: 'Parametric Binary Search',
    tags: ['Binary Search', 'Array'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'shipWithinDays',
      params: [
        { name: 'weights', type: 'int[]' },
        { name: 'days', type: 'int' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Past the propped-open blast door, IronCore\'s main freight bay stretches into a shadowy cavern packed with heavy supply crates rolling along a rattling steel conveyor belt. Lt. Aria monitors the base intercom as Viktor Kane orders fresh Obsidian Eclipse guards down to the loading dock, leaving only a short window to drop the squad\'s gear to the lower floor.\n\n' +
      'The crates arrive in fixed single-file order with weights given in `weights`, and the freight elevator can make at most `days` trips before the guard shift reaches the doors. Ghost-7 must determine the smallest safe weight rating the elevator needs to haul every crate in order without stalling or leaving gear behind.\n\n' +
      '### Your Task\n\n' +
      'You are given an array `weights` of crate weights and an integer `days` giving the maximum number of trips allowed. On each trip, you load consecutive crates from left to right without exceeding the elevator\'s weight limit. You cannot reorder crates or split a crate across trips; as soon as the next crate would push the load over the limit, you send the elevator and start the next trip with that crate.\n\n' +
      'Return the **smallest elevator weight limit** that lets you move every crate within `days` trips.',
    inputFormat: 'An array of positive crate weights `weights` and a trip limit `days`.',
    outputFormat: 'Return the minimum weight limit needed to move all crates within `days` trips.',
    examples: [
      {
        input: '[1,2,3,4,5,6,7,8,9,10]\n5',
        output: '15',
        explanation: 'With limit 15, the 5 trips carry [1,2,3,4,5] (15), [6,7] (13), [8] (8), [9] (9), and [10] (10). Any limit below 15 requires at least 6 trips.',
      },
      {
        input: '[3,2,2,4,1,4]\n3',
        output: '6',
        explanation: 'With limit 6, the 3 trips carry [3,2] (5), [2,4] (6), and [1,4] (5).',
      },
    ],
    constraints: ['1 <= days <= weights.length <= 5 * 10^4'],
    hints: [
      'The answer must lie between `max(weights)` (to fit the heaviest single crate) and `sum(weights)` (everything in 1 trip). Binary search that range and greedily pack crates left to right to count how many trips each candidate limit needs.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-sc-s1', input: '[1,2,3,4,5,6,7,8,9,10]\n5', expectedOutput: '15' },
      { id: 'tc-wf-sc-s2', input: '[3,2,2,4,1,4]\n3', expectedOutput: '6' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-sc-h1', input: '[1,2,3,1,1]\n4', expectedOutput: '3' },
      { id: 'tc-wf-sc-h2', input: '[10]\n1', expectedOutput: '10' },
    ],
  },
  {
    id: 'wf-ridge-beacon-spacing',
    title: 'Ridge Beacon Spacing',
    slug: 'wf-ridge-beacon-spacing',
    difficulty: 'Medium',
    problemRating: 1520,
    complexityConstraint: '<= O(n * log R)',
    category: 'Parametric Binary Search',
    tags: ['Binary Search', 'Sorting'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'maxMinBeaconDistance',
      params: [
        { name: 'positions', type: 'int[]' },
        { name: 'm', type: 'int' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'With armored crates secured inside IronCore\'s convoy bay, Sgt. Knox hauls relay beacons onto the jagged ridge catwalk overhead. Too close, and sweepers lock onto our signal.\n\n' +
      'Lt. Aria marks every valid anchor coordinate in an unsorted list and hands Ghost-7 the squad\'s beacon count. Spread the beacons so the smallest gap between any two is as wide as possible.\n\n' +
      '### Your Task\n\n' +
      'You are given an unsorted array `positions` of distinct integer coordinates along a straight ridge line and an integer `m` (`2 <= m <= positions.length`). Deploy `m` relay beacons at `m` different coordinates chosen from `positions`.\n\n' +
      'The distance between beacons at coordinates `x` and `y` is `|x - y|`. Return the **maximum possible value** of the **minimum distance** between any two deployed beacons.',
    inputFormat: 'An unsorted integer array `positions` of distinct coordinates and an integer `m`.',
    outputFormat: 'Return the largest achievable minimum distance between any two deployed beacons.',
    examples: [
      {
        input: '[1,2,3,4,7]\n3',
        output: '3',
        explanation: 'Placing beacons at 1, 4, and 7 gives consecutive gaps of 3 and 3, so the minimum distance is 3. No 3-beacon placement achieves a minimum distance of 4 or higher.',
      },
      {
        input: '[5,4,3,2,1,1000000000]\n2',
        output: '999999999',
        explanation: 'With only 2 beacons, placing them at 1 and 1000000000 gives a gap of 999999999.',
      },
    ],
    constraints: ['2 <= m <= positions.length <= 10^5', '0 <= positions[i] <= 10^9', 'All values in positions are distinct.'],
    hints: [
      'Sort positions in ascending order first. If a minimum gap D allows placing at least m beacons, every smaller gap also works; if D fails, no larger gap can work.',
      'Binary search D in [1, maxPos - minPos]. To test candidate gap D, greedily place the first beacon at positions[0] and place each next beacon at the earliest spot at least D units past the previous beacon.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-rbs-s1', input: '[1,2,3,4,7]\n3', expectedOutput: '3' },
      { id: 'tc-wf-rbs-s2', input: '[5,4,3,2,1,1000000000]\n2', expectedOutput: '999999999' },
      { id: 'tc-wf-rbs-s3', input: '[1,2,8,4,9]\n3', expectedOutput: '3' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-rbs-h1', input: '[79,74,57,22]\n4', expectedOutput: '5' },
      { id: 'tc-wf-rbs-h2', input: '[10,20,30,40,50]\n3', expectedOutput: '20' },
      { id: 'tc-wf-rbs-h3', input: '[1,100,2,99,50]\n3', expectedOutput: '49' },
      { id: 'tc-wf-rbs-h4', input: '[0,1000000000,500000000,250000000,750000000]\n4', expectedOutput: '250000000' },
    ],
  },
  {
    id: 'wf-split-array-largest',
    title: 'Minimize Peak Brigade Artillery Load',
    slug: 'wf-split-array-largest-sum',
    difficulty: 'Hard',
    problemRating: 1780,
    complexityConstraint: '<= O(n log S)',
    category: 'Parametric Binary Search',
    tags: ['Binary Search', 'Greedy'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'splitArray',
      params: [
        { name: 'nums', type: 'int[]' },
        { name: 'k', type: 'int' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Stepping off the freight lift, the squad faces IronCore\'s central defense corridor—a long concrete tunnel bristling with sentry cameras, sandbagged nests, and automated security gates. Captain Vance gathers his strike teams behind an armored bulkhead, determined to clear the entire stretch in one coordinated push so no single team gets pinned under crushing fire.\n\n' +
      'Each checkpoint down the corridor carries a measured danger level listed in `nums`, and Vance has `k` strike squads ready to take unbroken neighboring stretches of the tunnel. Ghost-7 must calculate the lowest possible peak threat faced by the hardest-working squad so every team breaks through together alive.\n\n' +
      '### Your Task\n\n' +
      'You are given a non-negative integer array `nums` and an integer `k`. You must split `nums` into exactly `k` non-empty **contiguous subarrays** (unbroken slices of neighboring elements, keeping the original order and using every element once). For any split, compute the sum of each group and look at the **largest** sum among the `k` groups.\n\n' +
      'Return the **smallest possible value** of that largest group sum across all valid `k`-way splits.',
    inputFormat: 'A non-negative integer array `nums` and the number of groups `k`.',
    outputFormat: 'Return the smallest possible maximum group sum.',
    examples: [
      {
        input: '[7,2,5,10,8]\n2',
        output: '18',
        explanation: 'Splitting into [7,2,5] (sum 14) and [10,8] (sum 18) gives a largest group sum of 18. Every other 2-group split produces a larger maximum.',
      },
      {
        input: '[1,2,3,4,5]\n2',
        output: '9',
        explanation: 'Splitting into [1,2,3] (sum 6) and [4,5] (sum 9) gives a largest group sum of 9, which is the best possible.',
      },
    ],
    constraints: ['1 <= nums.length <= 1000', '1 <= k <= min(50, nums.length)'],
    hints: [
      'Binary search the allowed max group sum between `max(nums)` and `sum(nums)`. For each candidate limit, greedily pack consecutive elements into groups without exceeding the limit and check if `k` or fewer groups are enough.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-sal-s1', input: '[7,2,5,10,8]\n2', expectedOutput: '18' },
      { id: 'tc-wf-sal-s2', input: '[1,2,3,4,5]\n2', expectedOutput: '9' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-sal-h1', input: '[1,4,4]\n3', expectedOutput: '4' },
      { id: 'tc-wf-sal-h2', input: '[5,5,5,5]\n2', expectedOutput: '10' },
    ],
  },

  // ==================== N12: CIPHER BITWISE OPS I ====================
  {
    id: 'wf-hamming-weight',
    title: 'Active Silicon Bit Tally',
    slug: 'wf-hamming-weight-bits',
    difficulty: 'Easy',
    problemRating: 920,
    complexityConstraint: '<= O(log n)',
    category: 'Bit Manipulation',
    tags: ['Bit Manipulation'],
    timeLimitMs: 1200,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: {
      functionName: 'hammingWeight',
      params: [{ name: 'n', type: 'int' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Inside IronCore\'s humming security control room, rows of cold metal server cabinets glow with tiny amber indicator lights wired straight into the missile bay locks. Sgt. Knox wipes grease from an exposed circuit board and tells Ghost-7 that the whole bank of live hardware switches is packed into a single status number flashing on the wall monitor.\n\n' +
      'Lt. Aria reads off the non-negative status value `n`, where every `1` in its binary form marks an active switch drawing power from the main line. Ghost-7 must count exactly how many switches are flipped on so Knox can pull the right fuses without shorting out the room.\n\n' +
      '### Your Task\n\n' +
      'You are given a non-negative integer `n`. Convert `n` to its base-2 (binary) form made of `0`s and `1`s, and count how many `1` bits appear in it. If `n` is `0`, there are no `1` bits, so return `0`.',
    inputFormat: 'A single non-negative integer `n`.',
    outputFormat: 'Return the number of `1` bits in the binary form of `n`.',
    examples: [
      {
        input: '11',
        output: '3',
        explanation: 'In binary, 11 is 1011, which has three 1 bits.',
      },
      {
        input: '128',
        output: '1',
        explanation: 'In binary, 128 is 10000000, which has only one 1 bit.',
      },
    ],
    constraints: ['0 <= n <= 2^31 - 1'],
    hints: [
      'You can check the rightmost bit with `n & 1` and shift right (`n >>= 1`), or repeat `n = n & (n - 1)`, which turns off the lowest `1` bit on each step until `n` becomes `0`.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-hw-s1', input: '11', expectedOutput: '3' },
      { id: 'tc-wf-hw-s2', input: '128', expectedOutput: '1' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-hw-h1', input: '0', expectedOutput: '0' },
      { id: 'tc-wf-hw-h2', input: '2147483645', expectedOutput: '30' },
    ],
  },
  {
    id: 'wf-counting-bits',
    title: 'Register Popcount Prefix Table',
    slug: 'wf-counting-bits-table',
    difficulty: 'Easy',
    problemRating: 1080,
    complexityConstraint: '<= O(n)',
    category: 'Bit Manipulation',
    tags: ['Bit Manipulation', 'Dynamic Programming'],
    timeLimitMs: 1500,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'countBits',
      params: [{ name: 'n', type: 'int' }],
      returnType: 'int[]',
    },
    description:
      '### Field Scenario\n\n' +
      'Suddenly the control room monitors flash crimson as Viktor Kane\'s automated firewall begins firing bursts of rapid security alerts across the bunker. Lt. Aria hooks her tactical tablet into the wall bus, fingers flying over the keys as she warns over the wailing klaxons that checking one status code at a time is far too slow to survive the flood.\n\n' +
      'Every incoming alert code from `0` up to `n` encodes a binary row of active lock switches, and Aria needs every switch count ready for instant lookup. Ghost-7 must build that complete table up to `n` so she can filter out Kane\'s noise and spot the real override signals in real time.\n\n' +
      '### Your Task\n\n' +
      'You are given a non-negative integer `n`. Return an integer array `ans` of length `n + 1` where, for every index `i` from `0` through `n` (inclusive), `ans[i]` equals the number of `1` bits in the binary representation of `i`.',
    inputFormat: 'A single non-negative integer `n`.',
    outputFormat: 'Return an integer array of length `n + 1` where `ans[i]` is the count of `1` bits in `i`.',
    examples: [
      {
        input: '2',
        output: '[0,1,1]',
        explanation: 'In binary, 0 is 0 (0 ones), 1 is 1 (1 one), and 2 is 10 (1 one), giving [0, 1, 1].',
      },
      {
        input: '5',
        output: '[0,1,1,2,1,2]',
        explanation: 'In binary, 0..5 are 0, 1, 10, 11, 100, and 101, which contain 0, 1, 1, 2, 1, and 2 ones respectively.',
      },
    ],
    constraints: ['0 <= n <= 10^5'],
    hints: [
      'Reuse answers you already computed! Shifting `i` right by 1 (`i >> 1`) drops its last bit, so `ans[i] = ans[i >> 1] + (i & 1)`.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-cb-s1', input: '2', expectedOutput: '[0,1,1]' },
      { id: 'tc-wf-cb-s2', input: '5', expectedOutput: '[0,1,1,2,1,2]' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-cb-h1', input: '0', expectedOutput: '[0]' },
      { id: 'tc-wf-cb-h2', input: '1', expectedOutput: '[0,1]' },
    ],
  },
  {
    id: 'wf-single-number-two',
    title: 'Triplet Shield Lone Intruder',
    slug: 'wf-single-number-triplets',
    difficulty: 'Medium',
    problemRating: 1480,
    complexityConstraint: '<= O(n)',
    category: 'Bit Manipulation',
    tags: ['Bit Manipulation'],
    timeLimitMs: 1600,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: {
      functionName: 'singleNumberII',
      params: [{ name: 'nums', type: 'int[]' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'As the firewall alarms fade into low static, Captain Vance raises a closed fist for silence—an extra blip just appeared on the squad\'s encrypted motion screen, creeping right behind them in the dark corridor. Lt. Aria pulls the raw transponder log and grimaces: friendly IronCore ID tags always ping in clean groups of three, but Viktor Kane slipped a lone enemy tracker into the stream.\n\n' +
      'The intercepted tag stream is stored in `nums`, where every friendly ID repeats three times while Kane\'s rogue tracker appears just once. Ghost-7 must expose that single intruder ID immediately so Vance can kill its feed before enemy hunters corner the team.\n\n' +
      '### Your Task\n\n' +
      'You are given an integer array `nums` where every number appears **exactly three times**, except for one lone number that appears **exactly once**. Numbers in `nums` can be positive, zero, or negative.\n\n' +
      'Find and return the single number that appears only once.',
    inputFormat: 'An integer array `nums` where every value appears three times except one value appearing once.',
    outputFormat: 'Return the single integer that appears only once.',
    examples: [
      {
        input: '[2,2,3,2]',
        output: '3',
        explanation: '2 appears three times while 3 appears only once, so return 3.',
      },
      {
        input: '[0,1,0,1,0,1,99]',
        output: '99',
        explanation: 'Both 0 and 1 appear three times each, leaving 99 as the only single value.',
      },
    ],
    constraints: ['1 <= nums.length <= 3 * 10^4'],
    hints: [
      'Check each of the 32 bit positions separately. Every number that appears three times adds 0 or 3 to a bit column, so taking each bit column\'s sum modulo 3 leaves behind the exact bits of the lone number.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-sn2-s1', input: '[2,2,3,2]', expectedOutput: '3' },
      { id: 'tc-wf-sn2-s2', input: '[0,1,0,1,0,1,99]', expectedOutput: '99' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-sn2-h1', input: '[-3,-3,-3,42]', expectedOutput: '42' },
      { id: 'tc-wf-sn2-h2', input: '[7]', expectedOutput: '7' },
    ],
  },

  // ==================== N13: ENIGMA BITMASKS & RANGES II ====================
  {
    id: 'wf-single-number-three',
    title: 'Twin Rogue Transponders (Lowbit Split)',
    slug: 'wf-twin-rogue-single-number-iii',
    difficulty: 'Medium',
    problemRating: 1520,
    complexityConstraint: '<= O(n)',
    category: 'Bitmasks & Bitwise Splits',
    tags: ['Bit Manipulation', 'XOR'],
    timeLimitMs: 1600,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: {
      functionName: 'singleNumberIII',
      params: [{ name: 'nums', type: 'int[]' }],
      returnType: 'int[]',
    },
    description:
      '### Field Scenario\n\n' +
      'Deeper inside IronCore, a triple-sealed laser bulkhead opens into the chilled inner access vault, where pale red sensor beams slice across the dark concrete floor. Lt. Aria downloads the door reader\'s badge log and warns Captain Vance that every authorized technician swiped both entering and leaving—except for two Obsidian Eclipse saboteurs who slipped inside and stayed hidden.\n\n' +
      'All recorded badge swipes are listed in `nums`, where every legitimate ID shows up twice while the two infiltrators\' IDs each appear only once. Ghost-7 must identify both lone badge numbers in ascending order so the squad can lock out their clearances before they ambush us from the shadows.\n\n' +
      '### Your Task\n\n' +
      'You are given an integer array `nums` where every number appears **exactly twice**, except for **two distinct numbers** `a` and `b` that each appear **exactly once**. Values may be negative, zero, or positive.\n\n' +
      'Return a 2-element array `[a, b]` containing those two single numbers sorted in ascending order (smaller number first, larger number second).',
    inputFormat: 'An integer array `nums` where every value appears twice except two distinct single values.',
    outputFormat: 'Return `[a, b]` with both single numbers sorted in ascending order.',
    examples: [
      {
        input: '[1,2,1,3,2,5]',
        output: '[3,5]',
        explanation: '1 and 2 each appear twice, while 3 and 5 appear only once. Sorted in ascending order, the result is [3, 5].',
      },
    ],
    constraints: ['2 <= nums.length <= 3 * 10^4'],
    hints: [
      'XOR all elements together to cancel out every pair and get `xorAll = a ^ b`. Find any bit where `a` and `b` differ (such as `diff = xorAll & -xorAll`), split `nums` into two groups by that bit, and XOR each group to recover `a` and `b`. Sort `[a, b]` before returning.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-sn3-s1', input: '[1,2,1,3,2,5]', expectedOutput: '[3,5]' },
      { id: 'tc-wf-sn3-s2', input: '[-1,0]', expectedOutput: '[-1,0]' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-sn3-h1', input: '[0,1]', expectedOutput: '[0,1]' },
      { id: 'tc-wf-sn3-h2', input: '[4,9,4,2,9,7]', expectedOutput: '[2,7]' },
    ],
  },

  // ==================== N14: RAIDER BACKTRACKING ====================
  {
    id: 'wf-count-subsets-target',
    title: 'Strike Subset Calibration Count',
    slug: 'wf-count-subsets-target',
    difficulty: 'Medium',
    problemRating: 1280,
    complexityConstraint: '<= O(2^n)',
    category: 'Backtracking',
    tags: ['Backtracking', 'Recursion'],
    timeLimitMs: 1600,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'countSubsetsWithSum',
      params: [
        { name: 'nums', type: 'int[]' },
        { name: 'target', type: 'int' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'A massive titanium blast door seals off the stairwell down to IronCore\'s underground server wing, locked tight under Kane\'s base-wide alert. Sgt. Knox swings open his battered demolition crate, lining up mismatched breaching charges across an ammo box while warning Captain Vance that too little weight won\'t crack the hinges and too much will bring the ceiling crashing down on the squad.\n\n' +
      'The rack of individual charges has weights recorded in `nums`, and Knox needs an exact combined blast weight of `target` to blow the door cleanly. Ghost-7 must count how many distinct subsets of charges total `target` so Knox knows all his safe backup mixes before arming the fuse.\n\n' +
      '### Your Task\n\n' +
      'You are given an array of positive integers `nums` and a positive integer `target`. A **subset** is any selection of items chosen by their positions (each index `i` can be picked at most once, and order does not matter). If the same number appears at two different indexes, choosing index `0` vs choosing index `1` counts as two distinct subsets.\n\n' +
      'Return the exact number of subsets whose elements add up to `target`, or `0` if none exist.',
    inputFormat: 'An array of positive integers `nums` and a positive target sum `target`.',
    outputFormat: 'Return the total number of subsets whose sum equals `target`.',
    examples: [
      {
        input: '[1,2,3]\n3',
        output: '2',
        explanation: 'Two subsets add up to 3: {3} (index 2) and {1, 2} (indexes 0 and 1).',
      },
      {
        input: '[1,1,1]\n2',
        output: '3',
        explanation: 'Any pair of two 1s adds up to 2: picking indexes (0, 1), (0, 2), or (1, 2) gives 3 subsets.',
      },
    ],
    constraints: ['1 <= nums.length <= 20', '1 <= nums[i], target <= 10^4'],
    hints: [
      'Recurse through `nums` one index at a time. At index `i`, either include `nums[i]` (when `currentSum + nums[i] <= target`) or skip it; once `i === nums.length`, add `1` if `currentSum === target`.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-cst-s1', input: '[1,2,3]\n3', expectedOutput: '2' },
      { id: 'tc-wf-cst-s2', input: '[1,1,1]\n2', expectedOutput: '3' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-cst-h1', input: '[2,3,5,6,8,10]\n10', expectedOutput: '3' },
      { id: 'tc-wf-cst-h2', input: '[5]\n4', expectedOutput: '0' },
    ],
  },
  {
    id: 'wf-squad-permutations',
    title: 'Squad Extraction Orders',
    slug: 'wf-squad-extraction-orders',
    difficulty: 'Medium',
    problemRating: 1350,
    complexityConstraint: '<= O(n * n!)',
    category: 'Backtracking',
    tags: ['Backtracking', 'Recursion'],
    timeLimitMs: 1600,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'permute',
      params: [{ name: 'nums', type: 'int[]' }],
      returnType: 'int[][]',
    },
    driverCode: {
      javascript: `{{USER_CODE}}

;(function __crRun() {
  const fs = require('fs');
  const __raw = fs.readFileSync(0, 'utf8');
  const __lines = __raw.replace(/\\r\\n/g, '\\n').replace(/\\r/g, '\\n').split('\\n');
  while (__lines.length > 0 && __lines[__lines.length - 1] === '') __lines.pop();
  const first = (__lines[0] || '').trim();
  let nums = [];
  if (first && first !== '[]') {
    nums = first.startsWith('[')
      ? JSON.parse(first).map(Number)
      : first.split(/[\\s,]+/).filter(Boolean).map(Number);
  }

  let __fn = null;
  if (typeof Solution === 'function') {
    const __sol = new Solution();
    if (typeof __sol.permute === 'function') __fn = (a) => __sol.permute(a);
  }
  if (!__fn && typeof permute === 'function') __fn = permute;
  if (!__fn) throw new Error('Function "permute" was not found. Keep the starter function signature.');

  const __rawRes = __fn(nums);
  const __sorted = Array.isArray(__rawRes)
    ? __rawRes
        .map((row) => (Array.isArray(row) ? row.map(Number) : []))
        .sort((a, b) => {
          const len = Math.min(a.length, b.length);
          for (let i = 0; i < len; i++) {
            if (a[i] !== b[i]) return a[i] - b[i];
          }
          return a.length - b.length;
        })
    : [];
  process.stdout.write('\\n__CR_RESULT_START__\\n' + JSON.stringify(__sorted) + '\\n__CR_RESULT_END__\\n');
})();
`,
      python: `import sys
import json
from typing import List, Optional, Dict, Set, Tuple, Any

{{USER_CODE}}

def __cr_run():
    raw = sys.stdin.read()
    lines = raw.replace("\\r\\n", "\\n").replace("\\r", "\\n").split("\\n")
    while lines and lines[-1] == "":
        lines.pop()
    first = lines[0].strip() if lines else ""
    if not first or first == "[]":
        nums = []
    elif first.startswith("["):
        nums = [int(x) for x in json.loads(first)]
    else:
        nums = [int(x) for x in first.replace(",", " ").split() if x]

    if "Solution" in globals() and hasattr(Solution, "permute"):
        res = Solution().permute(nums)
    elif "permute" in globals() and callable(globals()["permute"]):
        res = globals()["permute"](nums)
    else:
        raise RuntimeError("Function 'permute' was not found. Keep the starter Solution method signature.")

    sorted_res = sorted([list(row) for row in (res or [])])
    sys.stdout.write("\\n__CR_RESULT_START__\\n" + json.dumps(sorted_res, separators=(",", ":")) + "\\n__CR_RESULT_END__\\n")

if __name__ == "__main__":
    __cr_run()
`,
      java: `import java.util.*;
import java.io.*;

{{USER_CODE}}

public class Main {
    static int[] parseIntArray(String s) {
        String t = s == null ? "" : s.trim();
        if (t.isEmpty() || t.equals("[]")) return new int[0];
        t = t.replace("[", "").replace("]", "").replace(",", " ").trim();
        if (t.isEmpty()) return new int[0];
        String[] parts = t.split("\\\\s+");
        int[] res = new int[parts.length];
        for (int i = 0; i < parts.length; i++) res[i] = Integer.parseInt(parts[i]);
        return res;
    }

    public static void main(String[] args) throws Exception {
        byte[] allBytes = System.in.readAllBytes();
        String rawNorm = new String(allBytes, "UTF-8").replace("\\r\\n", "\\n").replace("\\r", "\\n");
        String first = "";
        for (String line : rawNorm.split("\\n", -1)) {
            if (!line.trim().isEmpty()) {
                first = line.trim();
                break;
            }
        }
        int[] nums = parseIntArray(first);

        Solution sol = new Solution();
        int[][] res = sol.permute(nums);
        if (res == null) res = new int[0][0];
        Arrays.sort(res, (a, b) -> {
            int[] x = a == null ? new int[0] : a;
            int[] y = b == null ? new int[0] : b;
            int len = Math.min(x.length, y.length);
            for (int i = 0; i < len; i++) {
                if (x[i] != y[i]) return Integer.compare(x[i], y[i]);
            }
            return Integer.compare(x.length, y.length);
        });

        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < res.length; i++) {
            if (i > 0) sb.append(",");
            sb.append("[");
            int[] row = res[i] == null ? new int[0] : res[i];
            for (int j = 0; j < row.length; j++) {
                if (j > 0) sb.append(",");
                sb.append(row[j]);
            }
            sb.append("]");
        }
        sb.append("]");
        System.out.print("\\n__CR_RESULT_START__\\n" + sb.toString() + "\\n__CR_RESULT_END__\\n");
    }
}
`,
      cpp: `#include <iostream>
#include <vector>
#include <string>
#include <sstream>
#include <algorithm>
using namespace std;

{{USER_CODE}}

static vector<int> __crParseIntArr(string s) {
    for (char& c : s) {
        if (c == '[' || c == ']' || c == ',') c = ' ';
    }
    stringstream ss(s);
    vector<int> res;
    int x;
    while (ss >> x) res.push_back(x);
    return res;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string line, first;
    while (getline(cin, line)) {
        size_t a = line.find_first_not_of(" \\t\\r\\n");
        if (a != string::npos) {
            first = line.substr(a);
            break;
        }
    }
    vector<int> nums = __crParseIntArr(first);
    Solution __sol;
    vector<vector<int>> res = __sol.permute(nums);
    sort(res.begin(), res.end());

    string out = "[";
    for (size_t i = 0; i < res.size(); i++) {
        if (i > 0) out += ",";
        out += "[";
        for (size_t j = 0; j < res[i].size(); j++) {
            if (j > 0) out += ",";
            out += to_string(res[i][j]);
        }
        out += "]";
    }
    out += "]";
    cout << "\\n__CR_RESULT_START__\\n" << out << "\\n__CR_RESULT_END__\\n";
    return 0;
}
`,
    },
    description:
      '### Field Scenario\n\n' +
      'With Knox\'s breach charges clearing IronCore\'s inner vault door, a narrow laser-swept extraction shaft opens ahead. Every operative holds a distinct numeric callsign in a one-at-a-time lock.\n\n' +
      'Lt. Aria warns that Kane\'s shifting beams could block any single lineup at the last second. Generate every valid full-squad extraction order deploying each callsign once for Capt. Vance.\n\n' +
      '### Your Task\n\n' +
      'You are given an integer array `nums` of **distinct** operative callsigns. Return all possible **permutations** — every full-length arrangement that includes every number from `nums` **exactly once**.\n\n' +
      'You may return the permutations in **any order**.',
    inputFormat: 'An integer array `nums` containing distinct integers.',
    outputFormat: 'Return a 2D integer array containing all possible permutations of `nums`, in any order.',
    examples: [
      {
        input: '[1,2,3]',
        output: '[[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]',
        explanation: 'All 6 full-length orderings of [1, 2, 3] are included (any return order is accepted).',
      },
      {
        input: '[0,1]',
        output: '[[0,1],[1,0]]',
        explanation: 'The two callsigns can deploy as [0, 1] or [1, 0].',
      },
    ],
    constraints: ['1 <= nums.length <= 6', '-10 <= nums[i] <= 10', 'All integers in nums are unique.'],
    hints: [
      'Build one permutation at a time with recursion: either keep a boolean used[] array tracking which positions are currently placed, or swap index start with each candidate i from start to n - 1.',
      'Whenever the current arrangement reaches length nums.length, append a fresh copy of it to the result list before backtracking.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-perm-s1', input: '[1,2,3]', expectedOutput: '[[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]' },
      { id: 'tc-wf-perm-s2', input: '[0,1]', expectedOutput: '[[0,1],[1,0]]' },
      { id: 'tc-wf-perm-s3', input: '[7]', expectedOutput: '[[7]]' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-perm-h1', input: '[-1,0,1]', expectedOutput: '[[-1,0,1],[-1,1,0],[0,-1,1],[0,1,-1],[1,-1,0],[1,0,-1]]' },
      { id: 'tc-wf-perm-h2', input: '[10,2]', expectedOutput: '[[2,10],[10,2]]' },
      {
        id: 'tc-wf-perm-h3',
        input: '[1,2,3,4]',
        expectedOutput:
          '[[1,2,3,4],[1,2,4,3],[1,3,2,4],[1,3,4,2],[1,4,2,3],[1,4,3,2],[2,1,3,4],[2,1,4,3],[2,3,1,4],[2,3,4,1],[2,4,1,3],[2,4,3,1],[3,1,2,4],[3,1,4,2],[3,2,1,4],[3,2,4,1],[3,4,1,2],[3,4,2,1],[4,1,2,3],[4,1,3,2],[4,2,1,3],[4,2,3,1],[4,3,1,2],[4,3,2,1]]',
      },
    ],
  },
  {
    id: 'wf-combination-sum-ways',
    title: 'Unlimited Munitions Combination Count',
    slug: 'wf-combination-sum-ways',
    difficulty: 'Medium',
    problemRating: 1380,
    complexityConstraint: '<= O(2^T)',
    category: 'Backtracking',
    tags: ['Backtracking'],
    timeLimitMs: 1600,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'combinationSumWays',
      params: [
        { name: 'candidates', type: 'int[]' },
        { name: 'target', type: 'int' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Beyond the smoking blast door, IronCore\'s reserve power station sits pitch-black except for Captain Vance\'s flashlight beam sweeping over metal racks of backup batteries. Lt. Aria jacks into the dead generator console and calls out that the bunker elevators and main lights need one exact voltage charge to reboot without frying the relays.\n\n' +
      'The supply shelves hold unlimited stacks of standard battery packs in the distinct capacities listed in `candidates`, and the console demands a total charge of exactly `target`. Ghost-7 must count how many unique pack combinations reach `target` so Sgt. Knox can build the cleanest rig on the first try.\n\n' +
      '### Your Task\n\n' +
      'You are given an array of distinct positive integers `candidates` and a positive integer `target`. You may reuse any value in `candidates` as many times as you like. Order does **not** matter—combinations using the same numbers the same number of times (such as `[2, 2, 3]` and `[3, 2, 2]`) count as just **one** unique combination.\n\n' +
      'Return the total number of unique combinations that add up to `target`, or `0` if `target` cannot be formed.',
    inputFormat: 'An array of distinct positive integers `candidates` and a positive integer `target`.',
    outputFormat: 'Return the number of unique combinations summing to `target`.',
    examples: [
      {
        input: '[2,3,6,7]\n7',
        output: '2',
        explanation: 'The 2 unique combinations summing to 7 are [7] and [2, 2, 3].',
      },
      {
        input: '[2,3,5]\n8',
        output: '3',
        explanation: 'The 3 unique combinations summing to 8 are [2, 2, 2, 2], [2, 3, 3], and [3, 5].',
      },
    ],
    constraints: ['1 <= candidates.length <= 30', '1 <= target <= 40'],
    hints: [
      'Pass a `start` index into your recursion and only pick items from `start` onward. Keep `start` the same when reusing a candidate and move to `start + 1` to skip it, so `[2, 3]` and `[3, 2]` are never double-counted.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-csw-s1', input: '[2,3,6,7]\n7', expectedOutput: '2' },
      { id: 'tc-wf-csw-s2', input: '[2,3,5]\n8', expectedOutput: '3' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-csw-h1', input: '[2]\n1', expectedOutput: '0' },
      { id: 'tc-wf-csw-h2', input: '[1]\n1', expectedOutput: '1' },
    ],
  },
  {
    id: 'wf-word-search-grid',
    title: 'Cipher Matrix Path Infiltration',
    slug: 'wf-word-search-grid',
    difficulty: 'Medium',
    problemRating: 1460,
    complexityConstraint: '<= O(M * N * 3^L)',
    category: 'Backtracking',
    tags: ['Backtracking', 'Matrix'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'existWord',
      params: [
        { name: 'board', type: 'string[]' },
        { name: 'word', type: 'string' },
      ],
      returnType: 'boolean',
    },
    description:
      '### Field Scenario\n\n' +
      'As the bunker lights hum back to life, an armored glass console slides up from the floor, its touch screen glowing with rows of bright uppercase letters. Viktor Kane\'s recorded voice echoes from the ceiling speaker, taunting Ghost-7 that the inner blast lock only opens for operators who can trace the right command passkey across the keypad in one unbroken path.\n\n' +
      'The keypad letters form the rectangular grid `board`, and the stolen passkey Lt. Aria pulled from the outer vault is `word`. Ghost-7 must check whether `word` can be traced step by neighboring step across `board` without reusing any square before Kane\'s security timer locks the terminal.\n\n' +
      '### Your Task\n\n' +
      'You are given `board`, an array of equal-length uppercase strings representing the rows of a 2D letter grid, and a target string `word`. You may start on any cell and move one step at a time to a neighboring cell directly up, down, left, or right (no diagonal moves). You **cannot** visit the same cell twice in the same path.\n\n' +
      'Return `true` if `word` can be formed by a valid path on `board`, or `false` otherwise.',
    inputFormat: 'An array of equal-length uppercase strings `board` and a target string `word`.',
    outputFormat: 'Return `true` if `word` exists as a valid path in `board`, or `false` otherwise.',
    examples: [
      {
        input: '["ABCE","SFCS","ADEE"]\nABCCED',
        output: 'true',
        explanation: 'Starting at (0,0)="A", move right to "B", right to "C", down to "C", down to "E", and left to "D" to trace "ABCCED" without reusing any cell.',
      },
    ],
    constraints: ['1 <= board.length, board[0].length <= 6', '1 <= word.length <= 15'],
    hints: [
      'Try starting a depth-first search from every cell matching `word[0]`. Mark the current cell temporarily as visited (such as `#`) before exploring all 4 directions, then restore its original letter when backtracking.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-wsg-s1', input: '["ABCE","SFCS","ADEE"]\nABCCED', expectedOutput: 'true' },
      { id: 'tc-wf-wsg-s2', input: '["ABCE","SFCS","ADEE"]\nABCB', expectedOutput: 'false' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-wsg-h1', input: '["ABCE","SFCS","ADEE"]\nSEE', expectedOutput: 'true' },
      { id: 'tc-wf-wsg-h2', input: '["A"]\nA', expectedOutput: 'true' },
    ],
  },
  {
    id: 'wf-n-queens-count',
    title: 'Fortress N-Turret Non-Intersecting Placement',
    slug: 'wf-n-queens-count',
    difficulty: 'Hard',
    problemRating: 1860,
    complexityConstraint: '<= O(n!)',
    category: 'Backtracking',
    tags: ['Backtracking', 'Bitmasks'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'totalNQueens',
      params: [{ name: 'n', type: 'int' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Heavy boots thunder down the upper concrete ramps—Kane\'s shock troops heard the blast door blow and are storming toward IronCore\'s square staging chamber. Captain Vance orders Sgt. Knox to pop the floor hatches and raise `n` automated defense turrets, but Knox warns that their laser beams sweep straight across rows, columns, and diagonals and will fry each other if any two cross paths.\n\n' +
      'The chamber floor is an `n x n` square grid, and the squad must place all `n` turrets safely with zero overlapping firing lanes. Ghost-7 must count every valid layout so Vance knows how many safe defense formations the squad can switch between while holding the room.\n\n' +
      '### Your Task\n\n' +
      'Given an integer `n`, count how many distinct layouts place `n` turrets on an `n x n` grid such that no two turrets share the same row, the same column, or the same 45-degree diagonal (in either direction).\n\n' +
      'Return the total number of valid layouts, or `0` if none are possible.',
    inputFormat: 'A positive integer `n` giving both the grid size (`n x n`) and the number of turrets.',
    outputFormat: 'Return the total count of distinct valid turret placements.',
    examples: [
      {
        input: '4',
        output: '2',
        explanation: 'On a 4x4 grid, there are exactly 2 valid layouts: placing turrets in columns [1, 3, 0, 2] or [2, 0, 3, 1] across rows 0 through 3.',
      },
      {
        input: '1',
        output: '1',
        explanation: 'On a 1x1 grid, placing the single turret in the only square gives 1 valid layout.',
      },
    ],
    constraints: ['1 <= n <= 9'],
    hints: [
      'Place one turret per row from row `0` down to `n - 1`. Keep sets (or boolean flags) for used columns, main diagonals (`row - col`), and anti-diagonals (`row + col`) so you can spot conflicts in O(1) time before recursing to `row + 1`.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-nq-s1', input: '4', expectedOutput: '2' },
      { id: 'tc-wf-nq-s2', input: '1', expectedOutput: '1' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-nq-h1', input: '2', expectedOutput: '0' },
      { id: 'tc-wf-nq-h2', input: '8', expectedOutput: '92' },
    ],
  },

  // ==================== N15: RECON BINARY TREES ====================
  {
    id: 'wf-tree-diameter',
    title: 'Command Relay Longest Span Diameter',
    slug: 'wf-command-tree-diameter',
    difficulty: 'Easy',
    problemRating: 1120,
    complexityConstraint: '<= O(n)',
    category: 'Binary Trees',
    tags: ['Tree', 'DFS'],
    timeLimitMs: 1600,
    memoryLimitMb: 256,
    problemType: 'binary_tree',
    functionSignature: {
      functionName: 'diameterOfBinaryTree',
      params: [{ name: 'root', type: 'TreeNode' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'After driving Kane\'s shock troops back up the ramp, the squad drops into IronCore\'s chilled underground server hall, where giant cooling fans roar around branching bundles of armored cable. Lt. Aria clips her signal tester onto the top relay junction and frowns—status pings are dragging across the network, meaning the farthest two relays in the wiring tree may stretch her breach pulse too thin.\n\n' +
      'The relay wiring forms a binary tree starting at `root`, with each direct cable linking a parent relay to a child. Ghost-7 must find the greatest number of cable links between any two relays in the whole tree so Aria can measure the worst-case signal hop before triggering her override.\n\n' +
      '### Your Task\n\n' +
      'You are given the `root` of a binary tree. The **diameter** of a binary tree is the length of the longest path between **any** two nodes in the tree, counted by the **number of edges** (connections) along that path. Note that the longest path does **not** have to pass through the root! A tree with only 1 node has no edges, so its diameter is `0`.\n\n' +
      'Return the diameter of the tree.',
    inputFormat: 'The `root` of a binary tree given in level-order array format.',
    outputFormat: 'Return the number of edges in the longest path between any two nodes.',
    examples: [
      {
        input: '[1,2,3,4,5]',
        output: '3',
        explanation: 'Node 1 has children 2 and 3, and node 2 has children 4 and 5. The longest path is 4 -> 2 -> 1 -> 3 (or 5 -> 2 -> 1 -> 3), which crosses 3 edges.',
      },
    ],
    constraints: ['1 <= nodes <= 10^4'],
    hints: [
      'Use a bottom-up depth-first search that returns each subtree\'s height. At every node, the longest path arching through it has length `leftHeight + rightHeight`; update a global maximum with that sum and return `1 + max(leftHeight, rightHeight)` to its parent.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-td-s1', input: '[1,2,3,4,5]', expectedOutput: '3' },
      { id: 'tc-wf-td-s2', input: '[1,2]', expectedOutput: '1' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-td-h1', input: '[1]', expectedOutput: '0' },
      { id: 'tc-wf-td-h2', input: '[1,2,3,4,5,null,null,6,null,null,7]', expectedOutput: '4' },
    ],
  },
  {
    id: 'wf-tree-max-path-sum',
    title: 'Citadel Tree Maximum Power Path',
    slug: 'wf-tree-max-path-sum',
    difficulty: 'Hard',
    problemRating: 1940,
    complexityConstraint: '<= O(n)',
    category: 'Binary Trees',
    tags: ['Tree', 'DFS'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'binary_tree',
    functionSignature: {
      functionName: 'maxPathSum',
      params: [{ name: 'root', type: 'TreeNode' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Across the server hall, blue sparks snap from battered junction boxes along IronCore\'s emergency power spine after the firefight. Some intact boxes still push out clean voltage, while charred, shorted-out boxes drain energy from any line routed through them, and Sgt. Knox holds two heavy jumper clamps waiting for Ghost-7 to pick the strongest unbroken chain to jump-start the lower lift.\n\n' +
      'The power spine is mapped as a binary tree starting at `root`, where each box holds an integer showing how much power it adds or drains. Ghost-7 must calculate the highest possible power sum across any connected chain of boxes so Knox can clamp on once and pull full current cleanly.\n\n' +
      '### Your Task\n\n' +
      'You are given the `root` of a non-empty binary tree where each node has an integer value `node.val` (positive, zero, or negative). A **path** is any non-empty chain of connected nodes where consecutive nodes share a parent-child link and no node is visited more than once. A path may start and end at **any** nodes—it does not need to pass through the root, and it may contain just a single node.\n\n' +
      'Return the **maximum possible sum** of node values across all valid non-empty paths.',
    inputFormat: 'The `root` of a non-empty binary tree given in level-order array format.',
    outputFormat: 'Return the maximum sum of any non-empty path in the tree.',
    examples: [
      {
        input: '[1,2,3]',
        output: '6',
        explanation: 'The path 2 -> 1 -> 3 visits all three nodes for a total sum of 2 + 1 + 3 = 6.',
      },
      {
        input: '[-10,9,20,null,null,15,7]',
        output: '42',
        explanation: 'Avoiding the negative root -10, the path 15 -> 20 -> 7 totals 15 + 20 + 7 = 42, the highest possible sum.',
      },
    ],
    constraints: ['1 <= nodes <= 3 * 10^4'],
    hints: [
      'Run a bottom-up DFS returning the best single downward branch sum starting at each node. Treat any negative child branch as `0` using `max(0, childGain)`, update the global best with `leftGain + node.val + rightGain`, and return `node.val + max(leftGain, rightGain)` upward.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-tmps-s1', input: '[1,2,3]', expectedOutput: '6' },
      { id: 'tc-wf-tmps-s2', input: '[-10,9,20,null,null,15,7]', expectedOutput: '42' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-tmps-h1', input: '[-3]', expectedOutput: '-3' },
      { id: 'tc-wf-tmps-h2', input: '[2,-1]', expectedOutput: '2' },
    ],
  },
  {
    id: 'wf-tree-level-order',
    title: 'Level-by-Level Shaft Scan',
    slug: 'wf-binary-tree-level-order',
    difficulty: 'Medium',
    problemRating: 1280,
    complexityConstraint: '<= O(n)',
    category: 'Binary Trees',
    tags: ['Binary Tree', 'BFS'],
    timeLimitMs: 1600,
    memoryLimitMb: 256,
    problemType: 'binary_tree',
    functionSignature: {
      functionName: 'levelOrder',
      params: [{ name: 'root', type: 'TreeNode' }],
      returnType: 'int[][]',
    },
    description:
      '### Field Scenario\n\n' +
      'Beneath the main catwalk of IronCore\'s underground server shaft, thick armored glass divides the relay stations into descending tiers from the top junction `root` down into the cooling floor. Before Sgt. Knox lowers the squad\'s breach ropes, Captain Vance orders a clean floor-by-floor sweep so our team knows every station guarding each tier.\n\n' +
      'Lt. Aria links the recon drone camera onto Ghost-7\'s display, streaming the binary server tree rooted at `root`. Group every relay station value tier by tier from top to bottom—and from left to right across each tier—so our breach map accounts for every floor.\n\n' +
      '### Your Task\n\n' +
      'You are given the `root` of a binary tree. Return the **level-by-level** node values as a 2D array: one inner array per depth level, ordered from the root level down to the deepest level, with node values inside each level ordered strictly from **left to right**. If the tree is empty (`root` is `null`), return an empty array `[]`.',
    inputFormat: 'The `root` of a binary tree given in level-order array format (`[]` for an empty tree).',
    outputFormat: 'Return a 2D integer array containing each level\'s node values from left to right.',
    examples: [
      {
        input: '[3,9,20,null,null,15,7]',
        output: '[[3],[9,20],[15,7]]',
        explanation: 'Level 0 holds [3], level 1 holds [9, 20], and level 2 holds [15, 7].',
      },
      {
        input: '[1]',
        output: '[[1]]',
        explanation: 'Only the root node exists on a single level.',
      },
      {
        input: '[]',
        output: '[]',
        explanation: 'An empty tree produces an empty list of levels.',
      },
    ],
    constraints: ['0 <= nodes <= 2000', '-1000 <= Node.val <= 1000'],
    hints: [
      'Use a queue for Breadth-First Search (BFS), starting with `root` if it is non-null.',
      'At the start of each level, record the current queue size `levelCount` so you pop and group exactly that many nodes before moving to the next level.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-tlo-s1', input: '[3,9,20,null,null,15,7]', expectedOutput: '[[3],[9,20],[15,7]]' },
      { id: 'tc-wf-tlo-s2', input: '[1]', expectedOutput: '[[1]]' },
      { id: 'tc-wf-tlo-s3', input: '[]', expectedOutput: '[]' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-tlo-h1', input: '[1,2,3,4,null,null,5]', expectedOutput: '[[1],[2,3],[4,5]]' },
      { id: 'tc-wf-tlo-h2', input: '[1,null,2,null,3,null,4]', expectedOutput: '[[1],[2],[3],[4]]' },
      { id: 'tc-wf-tlo-h3', input: '[10,5,15,3,7,12,18]', expectedOutput: '[[10],[5,15],[3,7,12,18]]' },
    ],
  },
  {
    id: 'wf-binary-tree-lca',
    title: 'Common Relay Junction',
    slug: 'wf-binary-tree-lca',
    difficulty: 'Medium',
    problemRating: 1420,
    complexityConstraint: '<= O(n)',
    category: 'Binary Trees',
    tags: ['Binary Tree', 'DFS', 'LCA'],
    timeLimitMs: 1600,
    memoryLimitMb: 256,
    problemType: 'binary_tree',
    functionSignature: {
      functionName: 'lowestCommonAncestor',
      params: [
        { name: 'root', type: 'TreeNode' },
        { name: 'p', type: 'int' },
        { name: 'q', type: 'int' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Midway down the server shaft, two encrypted enemy signal relays `p` and `q` flare active on opposite wings of IronCore\'s unsorted distribution tree. Unlike the ordered security vaults deeper inside the base, this shaft\'s station IDs follow no numeric left-or-right sorting rule—nodes sit wherever Kane\'s technicians bolted the racks.\n\n' +
      'Sgt. Knox holds a single directional jammer clamp ready to sever power to both `p` and `q` at once without darkening the rest of the shaft. Ghost-7 must trace the general binary tree from `root` and return the integer ID of the deepest shared station sitting above both `p` and `q`.\n\n' +
      '### Your Task\n\n' +
      'You are given the `root` of a binary tree with unique integer values (not necessarily a Binary Search Tree), along with two distinct integer node values `p` and `q` that are both guaranteed to exist in the tree.\n\n' +
      'Find the **deepest node** in the tree that contains both `p` and `q` anywhere within its subtree (a node counts as part of its own subtree, so if `p` is an ancestor of `q`, then `p` itself is the answer). Return that node\'s integer value.',
    inputFormat: 'Line 1: the `root` of a binary tree in level-order array format.\nLine 2: integer `p`.\nLine 3: integer `q`.',
    outputFormat: 'Return the integer value of the deepest shared ancestor node containing both `p` and `q`.',
    examples: [
      {
        input: '[3,5,1,6,2,0,8,null,null,7,4]\n5\n1',
        output: '3',
        explanation: '5 is in the left subtree of 3 and 1 is in the right subtree of 3, so 3 is the deepest node above both.',
      },
      {
        input: '[3,5,1,6,2,0,8,null,null,7,4]\n5\n4',
        output: '5',
        explanation: 'Node 4 sits inside the subtree rooted at 5, and a node counts as an ancestor of itself, so 5 is the answer.',
      },
    ],
    constraints: ['2 <= nodes <= 10^4', 'All Node.val are unique', 'p != q and both p and q exist in the tree'],
    hints: [
      'Run a bottom-up Depth-First Search (DFS): if the current node is null or its value equals p or q, return the current node immediately.',
      'Otherwise search left and right subtrees. If both sides return non-null results, the current node is the Lowest Common Ancestor; if only one side is non-null, pass that side upward.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-btlca-s1', input: '[3,5,1,6,2,0,8,null,null,7,4]\n5\n1', expectedOutput: '3' },
      { id: 'tc-wf-btlca-s2', input: '[3,5,1,6,2,0,8,null,null,7,4]\n5\n4', expectedOutput: '5' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-btlca-h1', input: '[1,2]\n1\n2', expectedOutput: '1' },
      { id: 'tc-wf-btlca-h2', input: '[3,5,1,6,2,0,8,null,null,7,4]\n6\n4', expectedOutput: '5' },
      { id: 'tc-wf-btlca-h3', input: '[10,20,30,40,50,60,70]\n60\n70', expectedOutput: '30' },
    ],
  },

  // ==================== N16: ARBITER SEARCH TREES (BST) ====================
  {
    id: 'wf-validate-bst',
    title: 'Verify Strict Ordered Vault BST',
    slug: 'wf-validate-bst-bounds',
    difficulty: 'Medium',
    problemRating: 1320,
    complexityConstraint: '<= O(n)',
    category: 'Binary Search Trees',
    tags: ['BST', 'DFS'],
    timeLimitMs: 1600,
    memoryLimitMb: 256,
    problemType: 'binary_tree',
    functionSignature: {
      functionName: 'isValidBST',
      params: [{ name: 'root', type: 'TreeNode' }],
      returnType: 'boolean',
    },
    description:
      '### Field Scenario\n\n' +
      'Ghost-7 plugs into IronCore\'s subterranean routing hub just as a crackle of static shakes the monitor—Viktor Kane\'s voice laughs over the line, bragging that he scrambled the vault key tables before pulling back toward the missile silos. Lt. Aria leans over the console, double-checking the ordered clearance directory because trusting one misplaced entry could trip the halon gas traps sealing the room.\n\n' +
      'The downloaded clearance directory arrives as a binary tree starting at `root`, which is supposed to follow strict ordered-vault sorting on every single branch. Ghost-7 must inspect the entire tree and verify whether every clearance code sits in its rightful spot before Aria dares read a key from it.\n\n' +
      '### Your Task\n\n' +
      'You are given the `root` of a binary tree. It is a valid **Binary Search Tree (BST)** if and only if, for **every** node in the tree, every node anywhere in its left subtree is **strictly less** than its value, and every node anywhere in its right subtree is **strictly greater** than its value.\n\n' +
      'Checking only immediate children is not enough—a node deep inside a right subtree must still be strictly greater than every ancestor above it to the left, and duplicate values are not allowed. Return `true` if the tree is a valid BST, or `false` otherwise.',
    inputFormat: 'The `root` of a binary tree given in level-order array format.',
    outputFormat: 'Return `true` if the tree is a valid Binary Search Tree, or `false` otherwise.',
    examples: [
      {
        input: '[2,1,3]',
        output: 'true',
        explanation: 'Left child 1 is strictly less than 2 and right child 3 is strictly greater than 2, so the tree is a valid BST.',
      },
      {
        input: '[5,4,6,null,null,3,7]',
        output: 'false',
        explanation: 'Although 3 < 6, node 3 sits inside the right subtree of 5, breaking the rule that every node in 5\'s right subtree must be strictly greater than 5.',
      },
    ],
    constraints: ['1 <= nodes <= 10^4'],
    hints: [
      'Pass an allowed `(minAllowed, maxAllowed)` range down recursively. Stepping left tightens the upper limit to `node.val`; stepping right tightens the lower limit to `node.val`.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-vbst-s1', input: '[2,1,3]', expectedOutput: 'true' },
      { id: 'tc-wf-vbst-s2', input: '[5,4,6,null,null,3,7]', expectedOutput: 'false' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-vbst-h1', input: '[5,1,4,null,null,3,6]', expectedOutput: 'false' },
      { id: 'tc-wf-vbst-h2', input: '[1]', expectedOutput: 'true' },
    ],
  },
  {
    id: 'wf-kth-smallest-bst',
    title: 'Ordered Vault Kth Clearance Key',
    slug: 'wf-kth-smallest-bst',
    difficulty: 'Medium',
    problemRating: 1350,
    complexityConstraint: '<= O(n)',
    category: 'Binary Search Trees',
    tags: ['BST', 'Inorder'],
    timeLimitMs: 1600,
    memoryLimitMb: 256,
    problemType: 'binary_tree',
    functionSignature: {
      functionName: 'kthSmallest',
      params: [
        { name: 'root', type: 'TreeNode' },
        { name: 'k', type: 'int' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'With the clearance directory confirmed untouched, the heavy armored bulkhead guarding IronCore\'s inner command deck still refuses to budge, blinking with an amber badge prompt. Captain Vance pulls out the worn maintenance sheet recovered from the border breach in Act I and spots the exact security rank required to spoof an engineer\'s pass without waking the silent alarms.\n\n' +
      'The verified key vault is stored in the ordered tree rooted at `root`, and Vance needs the exact clearance key sitting at rank `k` when every key is counted from lowest to highest. Ghost-7 must pull that `k`-th smallest key immediately so the squad can slide past the inner bulkhead unseen.\n\n' +
      '### Your Task\n\n' +
      'You are given the `root` of a valid Binary Search Tree and a 1-based rank `k` (`k = 1` means the smallest value in the tree, `k = 2` means the second smallest, and so on).\n\n' +
      'Return the integer value of the `k`-th smallest node.',
    inputFormat: 'The `root` of a valid BST (in level-order array format) followed by a 1-based integer `k`.',
    outputFormat: 'Return the integer value of the `k`-th smallest node.',
    examples: [
      {
        input: '[3,1,4,null,2]\n1',
        output: '1',
        explanation: 'The values in sorted order are [1, 2, 3, 4], so the 1st smallest value is 1.',
      },
      {
        input: '[5,3,6,2,4,null,null,1]\n3',
        output: '3',
        explanation: 'The values in sorted order are [1, 2, 3, 4, 5, 6], so the 3rd smallest value is 3.',
      },
    ],
    constraints: ['1 <= k <= nodes <= 10^4'],
    hints: [
      'An in-order traversal (left subtree -> current node -> right subtree) visits BST values in ascending sorted order. Count nodes as you visit them and stop as soon as you reach step `k`.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-ksb-s1', input: '[3,1,4,null,2]\n1', expectedOutput: '1' },
      { id: 'tc-wf-ksb-s2', input: '[5,3,6,2,4,null,null,1]\n3', expectedOutput: '3' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-ksb-h1', input: '[2,1,3]\n3', expectedOutput: '3' },
      { id: 'tc-wf-ksb-h2', input: '[1]\n1', expectedOutput: '1' },
    ],
  },
  {
    id: 'wf-bst-lca',
    title: 'Ordered BST Command Ancestor Lock',
    slug: 'wf-bst-lca-value',
    difficulty: 'Medium',
    problemRating: 1260,
    complexityConstraint: '<= O(h)',
    category: 'Binary Search Trees',
    tags: ['BST', 'LCA'],
    timeLimitMs: 1600,
    memoryLimitMb: 256,
    problemType: 'binary_tree',
    functionSignature: {
      functionName: 'lowestCommonAncestorBST',
      params: [
        { name: 'root', type: 'TreeNode' },
        { name: 'p', type: 'int' },
        { name: 'q', type: 'int' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'The moment the inner bulkhead slides open, twin ceiling turrets spin to life along the catwalk, showering the metal grating with sparks as the squad dives behind concrete pillars. Lt. Aria traces their targeting feeds to two separate control terminals `p` and `q` buried in IronCore\'s ordered command tree, and Sgt. Knox shouts that he has only one EMP spike left to shut both down at once.\n\n' +
      'The ordered command tree is rooted at `root` and contains both active terminals `p` and `q`. Ghost-7 must locate their lowest shared command node so Knox can slam his last EMP spike into the one breaker box that kills power to both turrets together.\n\n' +
      '### Your Task\n\n' +
      'You are given the `root` of a valid Binary Search Tree with unique integer values, along with two distinct values `p` and `q` that both exist in the tree. The **Lowest Common Ancestor (LCA)** of `p` and `q` is the deepest node in the tree that has both `p` and `q` inside its subtree—and a node counts as an ancestor of itself (so if `p` sits directly above `q`, then `p` is their LCA).\n\n' +
      'Return the integer value of the LCA node.',
    inputFormat: 'The `root` of a valid unique-value BST, followed by two distinct node values `p` and `q`.',
    outputFormat: 'Return the integer value of the Lowest Common Ancestor node.',
    examples: [
      {
        input: '[6,2,8,0,4,7,9,null,null,3,5]\n2\n8',
        output: '6',
        explanation: '2 is in the left subtree of 6 and 8 is in the right subtree of 6, so 6 is the lowest node above both.',
      },
      {
        input: '[6,2,8,0,4,7,9,null,null,3,5]\n2\n4',
        output: '2',
        explanation: '4 sits inside the right subtree of 2, and a node counts as an ancestor of itself, so 2 is the LCA.',
      },
    ],
    constraints: ['2 <= nodes <= 10^4', 'p != q'],
    hints: [
      'Walk down from the root using BST order: if both `p` and `q` are smaller than the current node, move left; if both are larger, move right. The very first node where they split (or match the current node) is their LCA.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-blca-s1', input: '[6,2,8,0,4,7,9,null,null,3,5]\n2\n8', expectedOutput: '6' },
      { id: 'tc-wf-blca-s2', input: '[6,2,8,0,4,7,9,null,null,3,5]\n2\n4', expectedOutput: '2' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-blca-h1', input: '[2,1]\n2\n1', expectedOutput: '2' },
      { id: 'tc-wf-blca-h2', input: '[6,2,8,0,4,7,9]\n0\n4', expectedOutput: '2' },
    ],
  },

  // ==================== N17: GUNNER HEAPS & TOP-K ====================
  {
    id: 'wf-last-stone-weight',
    title: 'Priority Warhead Neutralization Duel',
    slug: 'wf-priority-warhead-duel',
    difficulty: 'Easy',
    problemRating: 1020,
    complexityConstraint: '<= O(n log n)',
    category: 'Heaps & Priority Queues',
    tags: ['Heap', 'Priority Queue'],
    timeLimitMs: 1500,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: {
      functionName: 'lastStoneWeight',
      params: [{ name: 'stones', type: 'int[]' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Past the silenced turrets, IronCore\'s emergency alarm deck blares with warning horns while a shelf of damaged Obsidian Eclipse explosive cores sweats dangerous heat inside a scorched storage bay. Sgt. Knox powers up the remote steel crusher arm inside the sealed blast chamber, telling Captain Vance the safest way to burn off their unstable charges is to smash the two heaviest cores together over and over until at most one piece remains.\n\n' +
      'The active core weights are listed in `stones`, and each blast round slams the two heaviest cores against each other inside the armored pit. Ghost-7 must calculate the exact leftover weight at the end so Knox knows whether the blast chamber walls can absorb the final shock safely.\n\n' +
      '### Your Task\n\n' +
      'You are given an array of positive integers `stones` representing the weights of the active cores. On each round, pick the **two heaviest** cores with weights `y` and `x` (`y >= x`) and smash them together: if `x == y`, both are completely destroyed; if `x < y`, the lighter core is destroyed and the heavier core survives with weight `y - x` and returns to the pile.\n\n' +
      'Repeat until zero or one core remains, and return the final remaining weight (or `0` if none remain).',
    inputFormat: 'An array of positive integers `stones` representing core weights.',
    outputFormat: 'Return the weight of the last remaining core, or `0` if all cores are destroyed.',
    examples: [
      {
        input: '[2,7,4,1,8,1]',
        output: '1',
        explanation: 'Smash 8 and 7 -> leaves 1 ([2,4,1,1,1]); smash 4 and 2 -> leaves 2 ([2,1,1,1]); smash 2 and 1 -> leaves 1 ([1,1,1]); smash 1 and 1 -> leaves [1]. Final remaining weight is 1.',
      },
    ],
    constraints: ['1 <= stones.length <= 30'],
    hints: [
      'Use a max-heap (priority queue) so you can repeatedly grab the two heaviest items quickly and push `y - x` back whenever `y != x`.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-lsw-s1', input: '[2,7,4,1,8,1]', expectedOutput: '1' },
      { id: 'tc-wf-lsw-s2', input: '[4,4]', expectedOutput: '0' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-lsw-h1', input: '[1]', expectedOutput: '1' },
      { id: 'tc-wf-lsw-h2', input: '[9,3,2,10]', expectedOutput: '0' },
    ],
  },
  {
    id: 'wf-top-k-frequent',
    title: 'Top-K Dominant Threat Signatures',
    slug: 'wf-top-k-frequent-threats',
    difficulty: 'Medium',
    problemRating: 1360,
    complexityConstraint: '<= O(n log k)',
    category: 'Heaps & Priority Queues',
    tags: ['Heap', 'Hash Table'],
    timeLimitMs: 1600,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'topKFrequent',
      params: [
        { name: 'nums', type: 'int[]' },
        { name: 'k', type: 'int' },
      ],
      returnType: 'int[]',
    },
    description:
      '### Field Scenario\n\n' +
      'A shrill metallic whine fills the cavern ceiling as dozens of Viktor Kane\'s hunter drones pour out of the air ducts, flooding IronCore\'s radar board with hundreds of overlapping warning pings. Lt. Aria grabs the controls of a hacked point-defense turret, shouting over the gunfire that the targeting rack can only lock onto a few threat codes at once and must hit the loudest repeat swarms first.\n\n' +
      'Every incoming radar alert ID is captured in `nums`, and the turret rack can track the top `k` most frequent threat codes. Ghost-7 must extract those `k` most common IDs from highest count to lowest so Aria can clear the thickest drone waves out of the sky before they overwhelm the bridge.\n\n' +
      '### Your Task\n\n' +
      'You are given an integer array `nums` of alert IDs and a positive integer `k`. It is guaranteed that the top `k` most frequent IDs have strictly different counts, so there is never a tie at the top.\n\n' +
      'Return an array containing the `k` most frequent IDs, **ordered from most frequent to least frequent**.',
    inputFormat: 'An integer array `nums` and a positive integer `k`.',
    outputFormat: 'Return an array of the `k` most frequent IDs, sorted from highest frequency to lowest frequency.',
    examples: [
      {
        input: '[1,1,1,2,2,3]\n2',
        output: '[1,2]',
        explanation: '1 appears 3 times, 2 appears 2 times, and 3 appears 1 time. The top 2 IDs in descending frequency order are [1, 2].',
      },
      {
        input: '[4,4,4,6,6,1,9,9,9,9]\n3',
        output: '[9,4,6]',
        explanation: '9 appears 4 times, 4 appears 3 times, 6 appears 2 times, and 1 appears 1 time. The top 3 IDs in order are [9, 4, 6].',
      },
    ],
    constraints: ['1 <= nums.length <= 10^5'],
    hints: [
      'Count how often each ID appears with a hash map, then use a size-`k` min-heap (or group IDs into buckets by frequency) to pull out the top `k` IDs from highest count to lowest.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-tkf-s1', input: '[1,1,1,2,2,3]\n2', expectedOutput: '[1,2]' },
      { id: 'tc-wf-tkf-s2', input: '[5,5,5,5,8,8,9]\n2', expectedOutput: '[5,8]' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-tkf-h1', input: '[7]\n1', expectedOutput: '[7]' },
      { id: 'tc-wf-tkf-h2', input: '[4,4,4,6,6,1,9,9,9,9]\n3', expectedOutput: '[9,4,6]' },
    ],
  },
  {
    id: 'wf-k-closest-dist',
    title: 'Kth Closest Radar Threat Radius',
    slug: 'wf-kth-closest-radius',
    difficulty: 'Medium',
    problemRating: 1340,
    complexityConstraint: '<= O(n log k)',
    category: 'Heaps & Priority Queues',
    tags: ['Heap', 'Geometry'],
    timeLimitMs: 1600,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'kthClosestSqDist',
      params: [
        { name: 'points', type: 'int[][]' },
        { name: 'k', type: 'int' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Smoke drifts across IronCore\'s main cavern floor after the drone battle, and Ghost-7 sets a portable motion radar dead center on a steel crate while Captain Vance checks the side tunnels. Faint green blips begin creeping inward from every shadow—Kane\'s ground patrols are tightening a ring around our position, and Vance wants to anchor our trip-flares right at the range of the `k`-th nearest enemy squad.\n\n' +
      'Each patrol\'s map coordinates relative to Ghost-7 at `(0, 0)` are listed in `points`, and Vance asks for the exact squared distance to the `k`-th closest threat. Ghost-7 must return that cutoff value fast so Sgt. Knox can arm the defensive flare ring before the front scouts break cover.\n\n' +
      '### Your Task\n\n' +
      'You are given a 2D array `points` of `[x, y]` coordinates and a 1-based integer `k` (`k = 1` means the closest patrol). To avoid decimals from square roots, measure each patrol\'s **squared distance** from `(0, 0)` as `x^2 + y^2`. Rank all patrols from smallest squared distance to largest (ties occupy consecutive spots in the ranking).\n\n' +
      'Return the integer **squared distance `x^2 + y^2`** of the `k`-th closest patrol.',
    inputFormat: 'A 2D integer array `points` where each item is `[x, y]`, and a 1-based integer `k`.',
    outputFormat: 'Return the squared distance (`x^2 + y^2`) of the `k`-th closest point to `(0, 0)`.',
    examples: [
      {
        input: '[[1,3],[-2,2]]\n1',
        output: '8',
        explanation: 'Squared distances are 1^2 + 3^2 = 10 and (-2)^2 + 2^2 = 8. The 1st closest point has squared distance 8.',
      },
      {
        input: '[[3,3],[5,-1],[-2,4]]\n2',
        output: '20',
        explanation: 'Squared distances are 18, 26, and 20. Sorted from closest to farthest: [18, 20, 26], so the 2nd closest is 20.',
      },
    ],
    constraints: ['1 <= k <= points.length <= 10^4'],
    hints: [
      'Keep a max-heap limited to size `k` holding squared distances. Push each distance, and whenever the heap grows past `k`, remove the largest item; at the end, the top of the heap is the `k`-th smallest squared distance.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-kcd-s1', input: '[[1,3],[-2,2]]\n1', expectedOutput: '8' },
      { id: 'tc-wf-kcd-s2', input: '[[3,3],[5,-1],[-2,4]]\n2', expectedOutput: '20' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-kcd-h1', input: '[[0,1],[2,0],[1,1]]\n3', expectedOutput: '4' },
      { id: 'tc-wf-kcd-h2', input: '[[5,5]]\n1', expectedOutput: '50' },
    ],
  },
  {
    id: 'wf-stream-median',
    title: 'Live Threat Median Stream',
    slug: 'wf-artillery-stream-median',
    difficulty: 'Hard',
    problemRating: 1840,
    complexityConstraint: '<= O(n log n)',
    category: 'Heaps & Priority Queues',
    tags: ['Heap', 'Priority Queue', 'Design'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'runMedianStream',
      params: [
        { name: 'ops', type: 'string[]' },
        { name: 'vals', type: 'int[]' },
      ],
      returnType: 'float[]',
    },
    description:
      '### Field Scenario\n\n' +
      'With Knox\'s flare ring armed around IronCore\'s cavern floor, artillery threat scores pour into fire control nonstop. Re-sorting the whole log on every hit will freeze the defense board.\n\n' +
      'Capt. Vance needs an instant baseline before the rotary cannons open fire. Process the live threat stream and output the exact running median on every fire-control query.\n\n' +
      '### Your Task\n\n' +
      'Maintain a live stream of integers and execute each command `ops[i]` with its paired integer `vals[i]` in order:\n' +
      '- `"addNum"`: Insert `vals[i]` into the active threat stream (produces no output).\n' +
      '- `"findMedian"`: Record the **median** of all numbers inserted so far (`vals[i]` is unused). If the current count is odd, the median is the exact middle value in sorted order; if even, it is the average of the two middle values (for example, `[2, 3]` has median `2.5`).\n\n' +
      'Return a floating-point array containing the recorded result of every `"findMedian"` command in order. Assume `"findMedian"` is never called before at least one number is added. Answers within `10^-5` of the exact median are accepted.',
    inputFormat: 'A command string array `ops` and an integer array `vals` of equal length.',
    outputFormat: 'Return a floating-point array containing the result of every `"findMedian"` command in order.',
    examples: [
      {
        input: '["addNum","addNum","findMedian","addNum","findMedian"]\n[1,2,0,3,0]',
        output: '[1.5,2.0]',
        explanation: 'After inserting 1 and 2, the median is (1 + 2) / 2 = 1.5. After inserting 3, the sorted stream [1, 2, 3] has median 2.0.',
      },
      {
        input: '["addNum","findMedian","addNum","findMedian","addNum","findMedian","addNum","findMedian"]\n[12,0,4,0,5,0,3,0]',
        output: '[12.0,8.0,5.0,4.5]',
        explanation: 'Medians are taken for [12], [4,12], [4,5,12], and [3,4,5,12], giving 12.0, 8.0, 5.0, and 4.5.',
      },
    ],
    constraints: [
      '1 <= ops.length <= 2 * 10^4',
      'ops.length == vals.length',
      '-10^5 <= vals[i] <= 10^5',
      'At least one "addNum" occurs before the first "findMedian".',
    ],
    hints: [
      'Split incoming numbers across two heaps: a Max-Heap storing the smaller half and a Min-Heap storing the larger half.',
      'Rebalance after every addNum so the Max-Heap holds the same count or 1 more item than the Min-Heap, keeping addNum at O(log n) and findMedian at O(1).',
    ],
    sampleTestCases: [
      {
        id: 'tc-wf-med-s1',
        input: '["addNum","addNum","findMedian","addNum","findMedian"]\n[1,2,0,3,0]',
        expectedOutput: '[1.5,2.0]',
      },
      {
        id: 'tc-wf-med-s2',
        input: '["addNum","findMedian","addNum","findMedian","addNum","findMedian","addNum","findMedian"]\n[12,0,4,0,5,0,3,0]',
        expectedOutput: '[12.0,8.0,5.0,4.5]',
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-wf-med-h1',
        input: '["addNum","findMedian","addNum","findMedian","addNum","findMedian","addNum","findMedian","addNum","findMedian"]\n[-1,0,-2,0,-3,0,-4,0,-5,0]',
        expectedOutput: '[-1.0,-1.5,-2.0,-2.5,-3.0]',
      },
      {
        id: 'tc-wf-med-h2',
        input: '["addNum","addNum","addNum","findMedian","addNum","findMedian","addNum","findMedian"]\n[5,5,5,0,-5,0,10,0]',
        expectedOutput: '[5.0,5.0,5.0]',
      },
      {
        id: 'tc-wf-med-h3',
        input: '["addNum","addNum","findMedian","addNum","findMedian","addNum","findMedian","addNum","findMedian","addNum","findMedian"]\n[100,-100,0,50,0,-50,0,0,0,1,0]',
        expectedOutput: '[0.0,50.0,0.0,0.0,0.5]',
      },
      {
        id: 'tc-wf-med-h4',
        input: '["addNum","findMedian","addNum","findMedian"]\n[100000,0,-100000,0]',
        expectedOutput: '[100000.0,0.0]',
      },
    ],
  },
  {
    id: 'wf-task-scheduler',
    title: 'Cool-Down Artillery Battery Scheduler',
    slug: 'wf-artillery-task-scheduler',
    difficulty: 'Medium',
    problemRating: 1520,
    complexityConstraint: '<= O(n)',
    category: 'Heaps & Greedy',
    tags: ['Heap', 'Greedy'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'leastInterval',
      params: [
        { name: 'tasks', type: 'string[]' },
        { name: 'n', type: 'int' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Armored shield squads march out of the far tunnel mouth, forcing Ghost-7 and Captain Vance to commandeer IronCore\'s rotary defense battery to hold the steel bridge. Sgt. Knox yells over the clang of ammo belts that the battery fires one shot per time slot, yet firing the same weapon barrel again too soon will overheat the chamber and jam the entire mount.\n\n' +
      'The waiting shots are listed by weapon code in `tasks`, and every identical weapon code requires a mandatory cooldown of at least `n` slots between shots. Ghost-7 must calculate the shortest total time slots needed to fire every shot safely so Vance knows exactly how long the squad must hold cover.\n\n' +
      '### Your Task\n\n' +
      'You are given an array of weapon codes `tasks` and a non-negative cooldown `n`. Each time slot, the console can either fire one waiting shot or sit idle. You may fire the shots in **any order**, provided there are at least `n` other time slots (firing different weapon codes or staying idle) between any two shots of the **same** weapon code. If `n = 0`, identical shots can fire back-to-back with no waiting.\n\n' +
      'Return the **minimum total number of time slots** required to complete every shot in `tasks`.',
    inputFormat: 'A string array `tasks` of weapon codes and a non-negative cooldown integer `n`.',
    outputFormat: 'Return the minimum total number of time slots needed to finish all shots.',
    examples: [
      {
        input: '["A","A","A","B","B","B"]\n2',
        output: '8',
        explanation: 'One shortest schedule is A -> B -> idle -> A -> B -> idle -> A -> B, which takes 8 slots and leaves at least 2 slots between any two A shots and any two B shots.',
      },
      {
        input: '["A","C","A","B","D","B"]\n1',
        output: '6',
        explanation: 'Running A -> B -> C -> D -> A -> B needs zero idle slots and completes all 6 shots in 6 slots.',
      },
    ],
    constraints: ['1 <= tasks.length <= 10^4', '0 <= n <= 100'],
    hints: [
      'Either simulate picking the most frequent ready weapon each tick using a max-heap plus a cooldown queue, or use the direct formula: `max(tasks.length, (maxFreq - 1) * (n + 1) + countWithMaxFreq)`.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-ts-s1', input: '["A","A","A","B","B","B"]\n2', expectedOutput: '8' },
      { id: 'tc-wf-ts-s2', input: '["A","C","A","B","D","B"]\n1', expectedOutput: '6' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-ts-h1', input: '["A","A","A","B","B","B"]\n0', expectedOutput: '6' },
      { id: 'tc-wf-ts-h2', input: '["A"]\n10', expectedOutput: '1' },
    ],
  },

  // ==================== N18: QUARTERMASTER GREEDY ====================
  {
    id: 'wf-candy-rations',
    title: 'Two-Pass Platoon Ration Allocation',
    slug: 'wf-platoon-candy-rations',
    difficulty: 'Hard',
    problemRating: 1740,
    complexityConstraint: '<= O(n)',
    category: 'Greedy Algorithms',
    tags: ['Greedy', 'Array'],
    timeLimitMs: 1600,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'candy',
      params: [{ name: 'ratings', type: 'int[]' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Behind a welded bulkhead inside IronCore\'s service garage, bruised fighters from the outer assault teams line up beneath flickering yellow bulbs while Sgt. Knox pries open the last crate of field med-packs. Supplies are razor thin, and Captain Vance insists on a strict, fair rule so nobody feels cheated before the final push: teammates facing higher urgency than someone standing right beside them must receive more packs.\n\n' +
      'Each teammate\'s priority score in line order is stored in `ratings`. Ghost-7 must determine the smallest total number of med-packs needed so everyone gets at least one pack and anyone with a strictly higher score than an immediate neighbor gets strictly more than that neighbor.\n\n' +
      '### Your Task\n\n' +
      'You are given an integer array `ratings`, where `ratings[i]` is the priority score of the `i`-th person in line. Assign a whole number of packs to each person following two rules: every person receives **at least `1` pack**, and anyone with a **strictly higher** rating than an immediate left or right neighbor must receive **strictly more** packs than that neighbor. Neighbors with **equal** ratings have no rule between them (one can even get just `1` pack).\n\n' +
      'Return the **minimum total number of packs** needed for everyone in line.',
    inputFormat: 'An integer array `ratings` of priority scores in line order.',
    outputFormat: 'Return the minimum total number of packs required.',
    examples: [
      {
        input: '[1,0,2]',
        output: '5',
        explanation: 'Give [2, 1, 2] packs. Index 0 (rating 1 > 0) gets more than index 1, and index 2 (rating 2 > 0) gets more than index 1. Total = 2 + 1 + 2 = 5.',
      },
      {
        input: '[1,2,2]',
        output: '4',
        explanation: 'Give [1, 2, 1] packs. Index 1 (rating 2 > 1) gets more than index 0, while index 2 ties index 1 so 1 pack is valid. Total = 1 + 2 + 1 = 4.',
      },
    ],
    constraints: ['1 <= ratings.length <= 2 * 10^4'],
    hints: [
      'Start everyone with `1` pack. First scan left-to-right: if `ratings[i] > ratings[i - 1]`, set `packs[i] = packs[i - 1] + 1`. Then scan right-to-left: if `ratings[i] > ratings[i + 1]`, set `packs[i] = max(packs[i], packs[i + 1] + 1)`.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-crg-s1', input: '[1,0,2]', expectedOutput: '5' },
      { id: 'tc-wf-crg-s2', input: '[1,2,2]', expectedOutput: '4' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-crg-h1', input: '[1,3,2,2,1]', expectedOutput: '7' },
      { id: 'tc-wf-crg-h2', input: '[5]', expectedOutput: '1' },
    ],
  },
  {
    id: 'wf-min-refuel-stops',
    title: 'Deep Desert Refuel Depot Stops',
    slug: 'wf-min-refuel-stops',
    difficulty: 'Hard',
    problemRating: 1920,
    complexityConstraint: '<= O(n log n)',
    category: 'Greedy Algorithms',
    tags: ['Greedy', 'Heap'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'minRefuelStops',
      params: [
        { name: 'target', type: 'int' },
        { name: 'startFuel', type: 'int' },
        { name: 'stations', type: 'int[][]' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Outside the service garage, a diesel engine roars as Sgt. Knox hotwires a stolen Obsidian Eclipse armored truck to race down IronCore\'s long subterranean supply highway toward the lower missile silo. Lt. Aria taps the cracked dashboard gauge—the tank is running low, and every minute lost pulling into roadside fuel bays gives Viktor Kane more time to drop the silo blast gate ahead.\n\n' +
      'The silo lies `target` miles ahead, the truck starts with `startFuel` gallons, and every tunnel depot is listed in `stations` by mile marker and available fuel. Ghost-7 must calculate the fewest refuel stops required to make the run—or warn Captain Vance right away if the truck can never reach the gate.\n\n' +
      '### Your Task\n\n' +
      'You are given integers `target` (the destination mile) and `startFuel`, along with a list of fuel depots `stations`. You start at mile `0` with `startFuel` gallons of fuel, and your truck burns `1` gallon per mile (your fuel tank has no maximum size limit). Along the highway are fuel depots listed in `stations` in ascending order of distance, where `stations[i] = [position, fuel]` means a depot at mile `position` holds `fuel` gallons. Reaching a depot or `target` with `0` fuel remaining still counts as making it, and stopping at a depot transfers all of its fuel into your tank.\n\n' +
      'Return the **minimum number of refuel stops** needed to reach `target`, or `-1` if it is impossible.',
    inputFormat: 'Integers `target` and `startFuel`, followed by a 2D array `stations` of `[position, fuel]` pairs sorted by position.',
    outputFormat: 'Return the minimum number of refuel stops to reach `target`, or `-1` if unreachable.',
    examples: [
      {
        input: '100\n10\n[[10,60],[20,30],[30,30],[60,40]]',
        output: '2',
        explanation: 'Start with 10 fuel to reach mile 10 and take +60 fuel (reach mile 70). Drive past miles 20 and 30 to mile 60 and take +40 fuel (reach mile 110 >= 100). Total = 2 stops.',
      },
      {
        input: '100\n1\n[[10,100]]',
        output: '-1',
        explanation: 'With only 1 gallon of starting fuel, you stop at mile 1 and can never even reach the first depot at mile 10.',
      },
    ],
    constraints: ['0 <= stations.length <= 500'],
    hints: [
      'Drive as far as your current fuel reaches, storing every passed depot\'s fuel amount in a max-heap without stopping yet. Whenever you fall short of the next depot (or `target`), pull the largest fuel tank you already passed out of the heap and count 1 stop!',
    ],
    sampleTestCases: [
      { id: 'tc-wf-mrs-s1', input: '100\n10\n[[10,60],[20,30],[30,30],[60,40]]', expectedOutput: '2' },
      { id: 'tc-wf-mrs-s2', input: '100\n1\n[[10,100]]', expectedOutput: '-1' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-mrs-h1', input: '1\n1\n[]', expectedOutput: '0' },
      { id: 'tc-wf-mrs-h2', input: '100\n50\n[[25,25],[50,50]]', expectedOutput: '1' },
    ],
  },

  // ==================== N19: CARTOGRAPHER GRAPHS I ====================
  {
    id: 'wf-num-islands',
    title: 'Subterranean Bastion Island Clusters',
    slug: 'wf-bunker-num-islands',
    difficulty: 'Medium',
    problemRating: 1280,
    complexityConstraint: '<= O(R * C)',
    category: 'Graphs I (DFS & BFS)',
    tags: ['Graph', 'DFS', 'BFS'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'numIslands',
      params: [{ name: 'grid', type: 'string[]' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Cold waist-deep water laps against concrete pillars in IronCore\'s flooded lower bunker, where emergency flares cast orange ripples across the dark tunnels. Lt. Aria pulls up a crackling thermal scan and catches her breath—trapped Bravo Squad\'s weak distress beacon from the opening night is pinging from down here, ringed by dry concrete platforms swarming with Viktor Kane\'s guards.\n\n' +
      'The thermal scan comes in as a 2D map `grid`, where `\'1\'` marks dry concrete platforms and `\'0\'` marks flooded water. Ghost-7 must count every separate platform island in `grid` so Captain Vance can split the rescue teams cleanly and sweep each enemy foothold without missing a single sniper nest.\n\n' +
      '### Your Task\n\n' +
      'You are given a 2D map `grid` as an array of strings made of `\'1\'` (solid platform) and `\'0\'` (flooded water). An **island** is a connected group of `\'1\'` cells touching **up, down, left, or right** (diagonal touches do **not** connect two platforms). Assume everything outside the grid borders is water.\n\n' +
      'Return the total number of separate islands in `grid`.',
    inputFormat: 'A string array `grid` where each string is a row of `\'0\'` (water) and `\'1\'` (platform) characters.',
    outputFormat: 'Return the total number of distinct islands.',
    examples: [
      {
        input: '["11110","11010","11000","00000"]',
        output: '1',
        explanation: 'Every "1" cell connects to all the others via up/down/left/right neighbors, forming 1 continuous platform.',
      },
    ],
    constraints: ['1 <= R, C <= 300'],
    hints: [
      'Loop over every cell in `grid`. Each time you find an unvisited `\'1\'`, add `1` to your island count and use BFS or DFS to mark all connected `\'1\'` cells as visited.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-ni-s1', input: '["11110","11010","11000","00000"]', expectedOutput: '1' },
      { id: 'tc-wf-ni-s2', input: '["11000","11000","00100","00011"]', expectedOutput: '3' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-ni-h1', input: '["000","000"]', expectedOutput: '0' },
      { id: 'tc-wf-ni-h2', input: '["1"]', expectedOutput: '1' },
    ],
  },
  {
    id: 'wf-rotting-oranges',
    title: 'Multi-Source Signal Contamination Wave',
    slug: 'wf-multi-source-contamination',
    difficulty: 'Medium',
    problemRating: 1380,
    complexityConstraint: '<= O(R * C)',
    category: 'Graphs I (DFS & BFS)',
    tags: ['Graph', 'Multi-Source BFS'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'orangesRotting',
      params: [{ name: 'grid', type: 'int[][]' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'The moment Captain Vance locks onto Bravo Squad\'s radio across the flooded vault, Viktor Kane cuts into the intercom with a cold sneer and injects a fast-spreading jamming virus straight into the cavern\'s floor relays. Every minute, every corrupted relay scrambles all clean relays standing right beside it, threatening to sever Bravo\'s lifeline before the rescue boats can reach them.\n\n' +
      'The cavern relay map is stored in `grid`, separating concrete walls (`0`), clean relays (`1`), and already corrupted relays (`2`). Ghost-7 must figure out how many minutes remain until every reachable clean relay goes dark—or whether any clean relay stays safely walled off—so Lt. Aria knows how long the rescue channel will hold.\n\n' +
      '### Your Task\n\n' +
      'You are given a 2D integer grid `grid` where `0` is an empty wall (blocks the virus), `1` is a clean relay, and `2` is an infected relay. Each minute, every currently infected relay (`2`) simultaneously infects any clean relay (`1`) directly touching it up, down, left, or right (not diagonally).\n\n' +
      'Return the **minimum number of minutes** until zero clean relays remain. Return `0` if there are already zero clean relays, or `-1` if any clean relay is walled off and can never be reached.',
    inputFormat: 'A 2D integer array `grid` containing `0` (wall), `1` (clean relay), and `2` (infected relay).',
    outputFormat: 'Return the minimum minutes until all clean relays are infected, or `-1` if impossible.',
    examples: [
      {
        input: '[[2,1,1],[1,1,0],[0,1,1]]',
        output: '4',
        explanation: 'Starting at (0,0), the virus spreads one layer per minute: minute 1 hits (0,1) and (1,0); minute 2 hits (0,2) and (1,1); minute 3 hits (2,1); minute 4 hits (2,2).',
      },
      {
        input: '[[2,1,1],[0,1,1],[1,0,1]]',
        output: '-1',
        explanation: 'The clean relay at the bottom-left corner (2,0) is blocked by walls (0) on both adjacent sides, so it can never be infected.',
      },
    ],
    constraints: ['1 <= R, C <= 100'],
    hints: [
      'Put ALL initially infected cells (`2`) into a BFS queue at minute `0` and count how many clean relays (`1`) exist. Process the queue one full wave (minute) at a time until no more clean relays can be reached.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-ro-s1', input: '[[2,1,1],[1,1,0],[0,1,1]]', expectedOutput: '4' },
      { id: 'tc-wf-ro-s2', input: '[[2,1,1],[0,1,1],[1,0,1]]', expectedOutput: '-1' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-ro-h1', input: '[[0,2]]', expectedOutput: '0' },
      { id: 'tc-wf-ro-h2', input: '[[2,1,1,1]]', expectedOutput: '3' },
    ],
  },
  {
    id: 'wf-is-bipartite',
    title: 'Dual Faction Bipartite Signal Check',
    slug: 'wf-dual-faction-bipartite',
    difficulty: 'Medium',
    problemRating: 1460,
    complexityConstraint: '<= O(V + E)',
    category: 'Graphs I (DFS & BFS)',
    tags: ['Graph', 'BFS', 'Bipartite'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'isBipartite',
      params: [{ name: 'graph', type: 'int[][]' }],
      returnType: 'boolean',
    },
    description:
      '### Field Scenario\n\n' +
      'With the floor relays dying fast under Kane\'s jamming wave, Lt. Aria scrambles to route an emergency rescue channel through IronCore\'s overhead radio towers to keep guiding Bravo Squad through the flooded corridors. Only two clean frequencies remain free of enemy static, and any two directly linked towers sharing the same frequency will drown each other out in blinding feedback.\n\n' +
      'The tower connections are listed in `graph`, where each entry names the towers directly linked to it. Ghost-7 must determine whether every tower can be assigned to one of just two channels with zero neighboring conflicts so Aria knows whether the backup rescue net will hold long enough to extract Bravo.\n\n' +
      '### Your Task\n\n' +
      'You are given an undirected graph as an adjacency list `graph` of length `n`, where towers are numbered `0` through `n - 1` and `graph[u]` lists every tower directly linked to tower `u`. Note that the graph may have separate disconnected groups or isolated towers with no links.\n\n' +
      'Return `true` if all nodes can be divided into two groups so that **every** link connects a node in one group to a node in the other group (never two nodes in the same group), or `false` otherwise.',
    inputFormat: 'An adjacency list `graph` (`int[][]`) where `graph[u]` lists the neighbors of node `u`.',
    outputFormat: 'Return `true` if the graph can be cleanly split into two non-conflicting groups, or `false` otherwise.',
    examples: [
      {
        input: '[[1,2,3],[0,2],[0,1,3],[0,2]]',
        output: 'false',
        explanation: 'Nodes 0, 1, and 2 are all linked to each other in a triangle, so you cannot assign just 2 channels without two connected nodes sharing a channel.',
      },
      {
        input: '[[1,3],[0,2],[1,3],[0,2]]',
        output: 'true',
        explanation: 'Put nodes {0, 2} on Channel A and nodes {1, 3} on Channel B—every link connects a Channel A node to a Channel B node.',
      },
    ],
    constraints: ['1 <= graph.length <= 100'],
    hints: [
      'Loop through every node `0..n-1` so you do not miss disconnected pieces. Color each unvisited node `0` and run BFS or DFS giving each neighbor the opposite color `1 - color`; if you ever meet a neighbor with the same color, return `false`.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-ib-s1', input: '[[1,2,3],[0,2],[0,1,3],[0,2]]', expectedOutput: 'false' },
      { id: 'tc-wf-ib-s2', input: '[[1,3],[0,2],[1,3],[0,2]]', expectedOutput: 'true' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-ib-h1', input: '[[]]', expectedOutput: 'true' },
      { id: 'tc-wf-ib-h2', input: '[[1],[0,2],[1]]', expectedOutput: 'true' },
    ],
  },
  {
    id: 'wf-clone-graph',
    title: 'Decoy Relay Mirror',
    slug: 'wf-decoy-relay-mirror',
    difficulty: 'Medium',
    problemRating: 1450,
    complexityConstraint: '<= O(V + E)',
    category: 'Graphs I (DFS & BFS)',
    tags: ['Graph', 'DFS', 'BFS', 'Hash Table'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'cloneGraph',
      params: [{ name: 'node', type: 'Node' }],
      returnType: 'Node',
    },
    driverCode: {
      javascript: `function Node(val, neighbors) {
  this.val = val === undefined ? 0 : val;
  this.neighbors = neighbors === undefined ? [] : neighbors;
}

{{USER_CODE}}

;(function __crRun() {
  const fs = require('fs');
  const __raw = fs.readFileSync(0, 'utf8').trim();
  const adj = !__raw || __raw === '[]' ? [] : JSON.parse(__raw);
  const n = adj.length;
  const origNodes = Array.from({ length: n }, (_, i) => new Node(i + 1, []));
  const origSet = new Set(origNodes);
  for (let i = 0; i < n; i++) {
    origNodes[i].neighbors = (adj[i] || []).map((nbrVal) => origNodes[nbrVal - 1]);
  }
  const startNode = n > 0 ? origNodes[0] : null;

  let __fn = null;
  if (typeof Solution === 'function') {
    const __sol = new Solution();
    if (typeof __sol.cloneGraph === 'function') __fn = (x) => __sol.cloneGraph(x);
  }
  if (!__fn && typeof cloneGraph === 'function') __fn = cloneGraph;
  if (!__fn) throw new Error('Function "cloneGraph" was not found. Keep the starter function signature.');

  const cloned = __fn(startNode);
  let outStr = '';
  if (n === 0) {
    outStr = cloned === null || cloned === undefined ? '[]' : 'ERROR: expected null for empty graph';
  } else if (!cloned || typeof cloned !== 'object') {
    outStr = 'ERROR: expected cloned Node for non-empty graph';
  } else {
    const byVal = new Map();
    const seen = new Set();
    const q = [cloned];
    let err = null;
    while (q.length > 0 && !err) {
      const cur = q.shift();
      if (seen.has(cur)) continue;
      if (origSet.has(cur)) {
        err = 'ERROR: shallow copy detected (reused original node)';
        break;
      }
      if (typeof cur.val !== 'number' || cur.val < 1 || cur.val > n) {
        err = 'ERROR: invalid node value ' + cur.val;
        break;
      }
      if (byVal.has(cur.val)) {
        err = 'ERROR: duplicate cloned node for value ' + cur.val;
        break;
      }
      seen.add(cur);
      byVal.set(cur.val, cur);
      const nbrs = Array.isArray(cur.neighbors) ? cur.neighbors : [];
      for (const nb of nbrs) {
        if (!nb || typeof nb !== 'object') {
          err = 'ERROR: null neighbor in cloned graph';
          break;
        }
        if (origSet.has(nb)) {
          err = 'ERROR: shallow copy detected in neighbors';
          break;
        }
        if (!seen.has(nb)) q.push(nb);
      }
    }
    if (err) {
      outStr = err;
    } else if (byVal.size !== n) {
      outStr = 'ERROR: cloned graph missing nodes';
    } else {
      const res = [];
      for (let v = 1; v <= n; v++) {
        const nodeObj = byVal.get(v);
        const vals = (nodeObj.neighbors || []).map((x) => x.val).sort((a, b) => a - b);
        res.push(vals);
      }
      outStr = JSON.stringify(res);
    }
  }
  process.stdout.write('\\n__CR_RESULT_START__\\n' + outStr + '\\n__CR_RESULT_END__\\n');
})();
`,
      python: `import sys
import json
from collections import deque
from typing import List, Optional, Dict, Set, Tuple, Any

class Node:
    def __init__(self, val=0, neighbors=None):
        self.val = val
        self.neighbors = neighbors if neighbors is not None else []

{{USER_CODE}}

def __cr_run():
    raw = sys.stdin.read().strip()
    adj = [] if (not raw or raw == "[]") else json.loads(raw)
    n = len(adj)
    orig_nodes = [Node(i + 1) for i in range(n)]
    orig_ids = {id(nd) for nd in orig_nodes}
    for i in range(n):
        orig_nodes[i].neighbors = [orig_nodes[nbr - 1] for nbr in adj[i]]
    start_node = orig_nodes[0] if n > 0 else None

    if "Solution" in globals() and hasattr(Solution, "cloneGraph"):
        cloned = Solution().cloneGraph(start_node)
    elif "cloneGraph" in globals() and callable(globals()["cloneGraph"]):
        cloned = globals()["cloneGraph"](start_node)
    else:
        raise RuntimeError("Function 'cloneGraph' was not found. Keep the starter Solution method signature.")

    if n == 0:
        out_str = "[]" if cloned is None else "ERROR: expected None for empty graph"
    elif cloned is None:
        out_str = "ERROR: expected cloned Node for non-empty graph"
    else:
        by_val = {}
        seen = set()
        q = deque([cloned])
        err = None
        while q and not err:
            cur = q.popleft()
            if id(cur) in seen:
                continue
            if id(cur) in orig_ids:
                err = "ERROR: shallow copy detected (reused original node)"
                break
            if not isinstance(cur.val, int) or cur.val < 1 or cur.val > n:
                err = f"ERROR: invalid node value {cur.val}"
                break
            if cur.val in by_val:
                err = f"ERROR: duplicate cloned node for value {cur.val}"
                break
            seen.add(id(cur))
            by_val[cur.val] = cur
            for nb in (cur.neighbors or []):
                if nb is None:
                    err = "ERROR: None neighbor in cloned graph"
                    break
                if id(nb) in orig_ids:
                    err = "ERROR: shallow copy detected in neighbors"
                    break
                if id(nb) not in seen:
                    q.append(nb)
        if err:
            out_str = err
        elif len(by_val) != n:
            out_str = "ERROR: cloned graph missing nodes"
        else:
            res = []
            for v in range(1, n + 1):
                vals = sorted(nb.val for nb in (by_val[v].neighbors or []))
                res.append(vals)
            out_str = json.dumps(res, separators=(",", ":"))

    sys.stdout.write("\\n__CR_RESULT_START__\\n" + out_str + "\\n__CR_RESULT_END__\\n")

if __name__ == "__main__":
    __cr_run()
`,
      java: `import java.util.*;
import java.io.*;

class Node {
    public int val;
    public List<Node> neighbors;
    public Node() {
        val = 0;
        neighbors = new ArrayList<Node>();
    }
    public Node(int _val) {
        val = _val;
        neighbors = new ArrayList<Node>();
    }
    public Node(int _val, List<Node> _neighbors) {
        val = _val;
        neighbors = _neighbors == null ? new ArrayList<Node>() : _neighbors;
    }
}

{{USER_CODE}}

public class Main {
    static List<List<Integer>> parseAdj(String s) {
        List<List<Integer>> res = new ArrayList<>();
        String t = s == null ? "" : s.trim();
        if (t.isEmpty() || t.equals("[]")) return res;
        t = t.substring(1, t.length() - 1).trim();
        if (t.isEmpty()) return res;
        int depth = 0, start = -1;
        for (int i = 0; i < t.length(); i++) {
            char c = t.charAt(i);
            if (c == '[') {
                if (depth == 0) start = i;
                depth++;
            } else if (c == ']') {
                depth--;
                if (depth == 0 && start >= 0) {
                    String inner = t.substring(start + 1, i).trim();
                    List<Integer> row = new ArrayList<>();
                    if (!inner.isEmpty()) {
                        for (String part : inner.split(",")) {
                            String p = part.trim();
                            if (!p.isEmpty()) row.add(Integer.parseInt(p));
                        }
                    }
                    res.add(row);
                    start = -1;
                }
            }
        }
        return res;
    }

    public static void main(String[] args) throws Exception {
        byte[] allBytes = System.in.readAllBytes();
        String raw = new String(allBytes, "UTF-8").trim();
        List<List<Integer>> adj = parseAdj(raw);
        int n = adj.size();
        Node[] origNodes = new Node[n];
        Set<Node> origSet = Collections.newSetFromMap(new IdentityHashMap<>());
        for (int i = 0; i < n; i++) {
            origNodes[i] = new Node(i + 1);
            origSet.add(origNodes[i]);
        }
        for (int i = 0; i < n; i++) {
            for (int nbVal : adj.get(i)) {
                origNodes[i].neighbors.add(origNodes[nbVal - 1]);
            }
        }
        Node startNode = n > 0 ? origNodes[0] : null;
        Solution sol = new Solution();
        Node cloned = sol.cloneGraph(startNode);

        String outStr;
        if (n == 0) {
            outStr = cloned == null ? "[]" : "ERROR: expected null for empty graph";
        } else if (cloned == null) {
            outStr = "ERROR: expected cloned Node for non-empty graph";
        } else {
            Map<Integer, Node> byVal = new HashMap<>();
            Set<Node> seen = Collections.newSetFromMap(new IdentityHashMap<>());
            Queue<Node> q = new LinkedList<>();
            q.add(cloned);
            String err = null;
            while (!q.isEmpty() && err == null) {
                Node cur = q.poll();
                if (seen.contains(cur)) continue;
                if (origSet.contains(cur)) {
                    err = "ERROR: shallow copy detected (reused original node)";
                    break;
                }
                if (cur.val < 1 || cur.val > n) {
                    err = "ERROR: invalid node value " + cur.val;
                    break;
                }
                if (byVal.containsKey(cur.val)) {
                    err = "ERROR: duplicate cloned node for value " + cur.val;
                    break;
                }
                seen.add(cur);
                byVal.put(cur.val, cur);
                if (cur.neighbors != null) {
                    for (Node nb : cur.neighbors) {
                        if (nb == null) {
                            err = "ERROR: null neighbor in cloned graph";
                            break;
                        }
                        if (origSet.contains(nb)) {
                            err = "ERROR: shallow copy detected in neighbors";
                            break;
                        }
                        if (!seen.contains(nb)) q.add(nb);
                    }
                }
            }
            if (err != null) {
                outStr = err;
            } else if (byVal.size() != n) {
                outStr = "ERROR: cloned graph missing nodes";
            } else {
                StringBuilder sb = new StringBuilder("[");
                for (int v = 1; v <= n; v++) {
                    if (v > 1) sb.append(",");
                    sb.append("[");
                    List<Integer> vals = new ArrayList<>();
                    Node nd = byVal.get(v);
                    if (nd.neighbors != null) {
                        for (Node nb : nd.neighbors) vals.add(nb.val);
                    }
                    Collections.sort(vals);
                    for (int j = 0; j < vals.size(); j++) {
                        if (j > 0) sb.append(",");
                        sb.append(vals.get(j));
                    }
                    sb.append("]");
                }
                sb.append("]");
                outStr = sb.toString();
            }
        }
        System.out.print("\\n__CR_RESULT_START__\\n" + outStr + "\\n__CR_RESULT_END__\\n");
    }
}
`,
      cpp: `#include <iostream>
#include <vector>
#include <string>
#include <sstream>
#include <unordered_map>
#include <unordered_set>
#include <queue>
#include <stack>
#include <algorithm>
#include <cctype>
using namespace std;

class Node {
public:
    int val;
    vector<Node*> neighbors;
    Node() {
        val = 0;
        neighbors = vector<Node*>();
    }
    Node(int _val) {
        val = _val;
        neighbors = vector<Node*>();
    }
    Node(int _val, vector<Node*> _neighbors) {
        val = _val;
        neighbors = _neighbors;
    }
};

{{USER_CODE}}

static vector<vector<int>> __crParseAdj(const string& s) {
    string t = s;
    while (!t.empty() && isspace((unsigned char)t.back())) t.pop_back();
    size_t a = 0;
    while (a < t.size() && isspace((unsigned char)t[a])) a++;
    t = t.substr(a);
    if (t.size() < 2 || t == "[]") return {};
    t = t.substr(1, t.size() - 2);
    vector<vector<int>> res;
    int depth = 0, start = -1;
    for (int i = 0; i < (int)t.size(); i++) {
        if (t[i] == '[') {
            if (depth == 0) start = i;
            depth++;
        } else if (t[i] == ']') {
            depth--;
            if (depth == 0 && start >= 0) {
                string inner = t.substr(start + 1, i - start - 1);
                for (char& c : inner) if (c == ',') c = ' ';
                stringstream ss(inner);
                vector<int> row;
                int x;
                while (ss >> x) row.push_back(x);
                res.push_back(row);
                start = -1;
            }
        }
    }
    return res;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string raw((istreambuf_iterator<char>(cin)), istreambuf_iterator<char>());
    vector<vector<int>> adj = __crParseAdj(raw);
    int n = (int)adj.size();
    vector<Node*> origNodes(n, nullptr);
    unordered_set<Node*> origSet;
    for (int i = 0; i < n; i++) {
        origNodes[i] = new Node(i + 1);
        origSet.insert(origNodes[i]);
    }
    for (int i = 0; i < n; i++) {
        for (int nbVal : adj[i]) {
            origNodes[i]->neighbors.push_back(origNodes[nbVal - 1]);
        }
    }
    Node* startNode = n > 0 ? origNodes[0] : nullptr;
    Solution __sol;
    Node* cloned = __sol.cloneGraph(startNode);

    string outStr;
    if (n == 0) {
        outStr = (cloned == nullptr) ? "[]" : "ERROR: expected nullptr for empty graph";
    } else if (cloned == nullptr) {
        outStr = "ERROR: expected cloned Node for non-empty graph";
    } else {
        unordered_map<int, Node*> byVal;
        unordered_set<Node*> seen;
        queue<Node*> q;
        q.push(cloned);
        string err;
        while (!q.empty() && err.empty()) {
            Node* cur = q.front();
            q.pop();
            if (seen.count(cur)) continue;
            if (origSet.count(cur)) {
                err = "ERROR: shallow copy detected (reused original node)";
                break;
            }
            if (cur->val < 1 || cur->val > n) {
                err = "ERROR: invalid node value";
                break;
            }
            if (byVal.count(cur->val)) {
                err = "ERROR: duplicate cloned node";
                break;
            }
            seen.insert(cur);
            byVal[cur->val] = cur;
            for (Node* nb : cur->neighbors) {
                if (nb == nullptr) {
                    err = "ERROR: null neighbor in cloned graph";
                    break;
                }
                if (origSet.count(nb)) {
                    err = "ERROR: shallow copy detected in neighbors";
                    break;
                }
                if (!seen.count(nb)) q.push(nb);
            }
        }
        if (!err.empty()) {
            outStr = err;
        } else if ((int)byVal.size() != n) {
            outStr = "ERROR: cloned graph missing nodes";
        } else {
            outStr = "[";
            for (int v = 1; v <= n; v++) {
                if (v > 1) outStr += ",";
                outStr += "[";
                vector<int> vals;
                for (Node* nb : byVal[v]->neighbors) vals.push_back(nb->val);
                sort(vals.begin(), vals.end());
                for (size_t j = 0; j < vals.size(); j++) {
                    if (j > 0) outStr += ",";
                    outStr += to_string(vals[j]);
                }
                outStr += "]";
            }
            outStr += "]";
        }
    }
    cout << "\\n__CR_RESULT_START__\\n" << outStr << "\\n__CR_RESULT_END__\\n";
    return 0;
}
`,
    },
    description:
      '### Field Scenario\n\n' +
      'Inside the flooded bunker maze, Lieutenant Aria intercepts an enemy relay topology wired in looping rings that will trip Viktor Kane\'s alarms if touched directly.\n\n' +
      'Mirror every node and two-way link into an isolated decoy copy so Ghost-7 can safely route our minefield escape run.\n\n' +
      '### Your Task\n\n' +
      'You are given a reference to a `node` in a connected undirected graph. Return a **deep copy (clone)** of the entire graph.\n\n' +
      'Each `Node` contains an integer `val` (`1` through `n`, matching its index in the adjacency list) and a list `neighbors` of directly connected `Node`s. Every node and neighbor list in your returned graph must consist of **brand-new `Node` instances**—reusing any original node reference or breaking cyclic connections will fail verification.\n\n' +
      'If the input `node` is `null` (`None` in Python, `nullptr` in C++), return `null` (`None` / `nullptr`).',
    inputFormat: 'An adjacency list representing a connected undirected graph where node `i` has `val = i + 1` (e.g. `[[2,4],[1,3],[2,4],[1,3]]`, `[[]]`, or `[]`).',
    outputFormat: 'Return the cloned starting `Node` matching the original structure with all new node instances.',
    examples: [
      {
        input: '[[2,4],[1,3],[2,4],[1,3]]',
        output: '[[2,4],[1,3],[2,4],[1,3]]',
        explanation: 'A 4-node cycle (1-2-3-4-1) is deep-copied into 4 new Node objects with identical neighbor links.',
      },
      {
        input: '[[]]',
        output: '[[]]',
        explanation: 'A single isolated node with val = 1 and no neighbors.',
      },
      {
        input: '[]',
        output: '[]',
        explanation: 'Empty graph: input node is null, so return null.',
      },
    ],
    constraints: [
      '0 <= nodes <= 100',
      '1 <= Node.val <= nodes (all values are unique)',
      'The graph is connected and undirected with no self-loops or duplicate edges.',
    ],
    hints: [
      'Keep a hash map mapping each original Node object to its newly created clone before exploring its neighbors.',
      'During DFS or BFS, whenever a neighbor is already in your map, attach the saved clone directly instead of creating a second copy or looping endlessly around cycles.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-cg-s1', input: '[[2,4],[1,3],[2,4],[1,3]]', expectedOutput: '[[2,4],[1,3],[2,4],[1,3]]' },
      { id: 'tc-wf-cg-s2', input: '[[]]', expectedOutput: '[[]]' },
      { id: 'tc-wf-cg-s3', input: '[]', expectedOutput: '[]' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-cg-h1', input: '[[2],[1]]', expectedOutput: '[[2],[1]]' },
      { id: 'tc-wf-cg-h2', input: '[[2,3,4],[1,3,4],[1,2,4],[1,2,3]]', expectedOutput: '[[2,3,4],[1,3,4],[1,2,4],[1,2,3]]' },
      { id: 'tc-wf-cg-h3', input: '[[2,3],[1,4],[1,4,5],[2,3,6],[3,6],[4,5]]', expectedOutput: '[[2,3],[1,4],[1,4,5],[2,3,6],[3,6],[4,5]]' },
      { id: 'tc-wf-cg-h4', input: '[[2,5],[1,3],[2,4],[3,5],[1,4]]', expectedOutput: '[[2,5],[1,3],[2,4],[3,5],[1,4]]' },
    ],
  },
  {
    id: 'wf-shortest-binary-matrix',
    title: 'Clear-Corridor 8-Way Breach Path',
    slug: 'wf-shortest-clear-binary-matrix',
    difficulty: 'Medium',
    problemRating: 1440,
    complexityConstraint: '<= O(n^2)',
    category: 'Graphs I (DFS & BFS)',
    tags: ['Graph', 'BFS'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'shortestPathBinaryMatrix',
      params: [{ name: 'grid', type: 'int[][]' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Bravo Squad is pinned behind a watertight bulkhead on the far side of a sunken security vault, separated from Ghost-7 by a dark tiled floor studded with underwater pressure mines. Sgt. Knox spots faint red sensor dots glowing beneath the surface and calls out that cutting diagonally across safe tiles will shave precious seconds off the sprint while Kane\'s patrol boats close in behind us.\n\n' +
      'The square floor scan is mapped in `grid`, with safe tiles marked `0` and armed mines marked `1`, running from entry hatch `(0, 0)` to Bravo\'s bulkhead at `(n - 1, n - 1)`. Ghost-7 must calculate the shortest safe step count across the vault floor so we can breach the hatch and pull Bravo out alive.\n\n' +
      '### Your Task\n\n' +
      'You are given an `n x n` grid `grid` where `0` is a safe clear tile and `1` is a blocked mined tile. From any clear tile, you may step onto any adjacent clear tile in **all 8 directions** (up, down, left, right, and all 4 diagonals). The path length is the **total number of cells visited**, counting both the starting cell `(0, 0)` and the target cell `(n - 1, n - 1)`.\n\n' +
      'Return the shortest possible path length from `(0, 0)` to `(n - 1, n - 1)`, or `-1` if either endpoint is blocked (`1`) or no safe path exists.',
    inputFormat: 'An `n x n` 2D integer array `grid` containing `0` (clear) and `1` (blocked).',
    outputFormat: 'Return the minimum number of cells in a clear path from top-left to bottom-right, or `-1` if none exists.',
    examples: [
      {
        input: '[[0,1],[1,0]]',
        output: '2',
        explanation: 'Step diagonally straight from (0,0) to (1,1), visiting 2 clear cells in total.',
      },
      {
        input: '[[0,0,0],[1,1,0],[1,1,0]]',
        output: '4',
        explanation: 'Follow (0,0) -> (0,1) -> (1,2) -> (2,2) using a diagonal move from (0,1) to (1,2), visiting 4 clear cells.',
      },
    ],
    constraints: ['1 <= n <= 100'],
    hints: [
      'First verify both `grid[0][0]` and `grid[n - 1][n - 1]` are `0` (if not, return `-1`). Then run BFS across all 8 neighbor directions, marking each tile visited as soon as you add it to the queue.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-sbm-s1', input: '[[0,1],[1,0]]', expectedOutput: '2' },
      { id: 'tc-wf-sbm-s2', input: '[[0,0,0],[1,1,0],[1,1,0]]', expectedOutput: '4' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-sbm-h1', input: '[[1,0,0],[1,1,0],[1,1,0]]', expectedOutput: '-1' },
      { id: 'tc-wf-sbm-h2', input: '[[0]]', expectedOutput: '1' },
    ],
  },

  // ==================== N20: PATHFINDER GRAPHS II ====================
  {
    id: 'wf-course-schedule',
    title: 'Ordnance Assembly DAG Deadlock Check',
    slug: 'wf-ordnance-dag-course-schedule',
    difficulty: 'Medium',
    problemRating: 1360,
    complexityConstraint: '<= O(V + E)',
    category: 'Graphs II (Topo & Shortest)',
    tags: ['Topological Sort', 'Graph'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'canFinish',
      params: [
        { name: 'numCourses', type: 'int' },
        { name: 'prerequisites', type: 'int[][]' },
      ],
      returnType: 'boolean',
    },
    description:
      '### Field Scenario\n\n' +
      'With Bravo Squad freed from the flooded vault and back in formation, the reunited team storms into IronCore\'s roaring missile launch deck as giant gantry cranes groan around an armed warhead. Lt. Aria jacks into the master abort terminal and frowns—shutting down the launch requires disabling locked security stages in strict order, and she suspects Viktor Kane wired a circular trap to stop any software abort cold.\n\n' +
      'There are `numCourses` stages governed by the lock rules in `prerequisites`, where each pair forces one stage to shut down before another can unlock. Ghost-7 must check whether every stage can be completed cleanly, or whether Kane\'s circular deadlock blocks the shutdown completely.\n\n' +
      '### Your Task\n\n' +
      'You are given `numCourses` stages numbered `0` through `numCourses - 1` and a list of requirement pairs `prerequisites`, where each pair `[a, b]` means you **must finish stage `b` before you can complete stage `a`**. You may complete stages in any order that obeys all requirement pairs.\n\n' +
      'Return `true` if there is a valid order to finish all `numCourses` stages, or `false` if a circular dependency makes it impossible.',
    inputFormat: 'An integer `numCourses` and a 2D array `prerequisites` of `[a, b]` pairs (meaning `b` must come before `a`).',
    outputFormat: 'Return `true` if all stages can be finished, or `false` if blocked by a cycle.',
    examples: [
      {
        input: '2\n[[1,0]]',
        output: 'true',
        explanation: 'Complete stage 0 first and then stage 1—both stages finish cleanly.',
      },
      {
        input: '2\n[[1,0],[0,1]]',
        output: 'false',
        explanation: 'Stage 1 waits for stage 0 and stage 0 waits for stage 1, forming a deadlock loop where neither can start.',
      },
    ],
    constraints: ['1 <= numCourses <= 2000'],
    hints: [
      'Build a directed graph with edges `b -> a` and count how many unfinished prerequisites (in-degree) each stage has. Repeatedly complete stages with `0` remaining prerequisites using a queue (topological sort) and check whether you finished all `numCourses` stages.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-cs-s1', input: '2\n[[1,0]]', expectedOutput: 'true' },
      { id: 'tc-wf-cs-s2', input: '2\n[[1,0],[0,1]]', expectedOutput: 'false' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-cs-h1', input: '4\n[[1,0],[2,1],[3,2]]', expectedOutput: 'true' },
      { id: 'tc-wf-cs-h2', input: '3\n[[0,1],[1,2],[2,0]]', expectedOutput: 'false' },
    ],
  },
  {
    id: 'wf-network-delay',
    title: 'Weighted Relay Dijkstra Delay Time',
    slug: 'wf-network-delay-dijkstra',
    difficulty: 'Medium',
    problemRating: 1480,
    complexityConstraint: '<= O(E log V)',
    category: 'Graphs II (Topo & Shortest)',
    tags: ['Dijkstra', 'Shortest Path'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'networkDelayTime',
      params: [
        { name: 'times', type: 'int[][]' },
        { name: 'n', type: 'int' },
        { name: 'k', type: 'int' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Confirmed clear of any deadlock trap—Captain Vance slams the red override lever and fires a high-voltage abort pulse out from relay station `k` deep inside IronCore\'s missile shaft. Armored one-way cables spider across the silo walls, and the heavy warhead locks will only snap back to safe mode once that single pulse reaches every station in the bay.\n\n' +
      'The one-way cables and their travel delays are listed in `times`, connecting stations `1` through `n` starting from station `k`. Ghost-7 must find the shortest total time until every station gets the abort pulse—or flag right away if any station sits cut off from the grid.\n\n' +
      '### Your Task\n\n' +
      'You are given a list of one-way cables `times`, where each entry `[u, v, w]` means a signal goes from station `u` to station `v` in `w` seconds (`w >= 0`). Stations use **1-based** numbering (`1` to `n`), and the pulse leaves station `k` at time `0`. The instant any station receives the pulse, it immediately forwards it along all of its outgoing cables simultaneously.\n\n' +
      'Return the **minimum total time** until **all `n` stations** have received the pulse (the arrival time of the last station to get it), or `-1` if at least one station can never be reached from `k`.',
    inputFormat: 'A 2D array `times` of `[u, v, w]` one-way links, the total station count `n`, and the starting station `k`.',
    outputFormat: 'Return the minimum time for all `n` stations to receive the pulse, or `-1` if any station is unreachable.',
    examples: [
      {
        input: '[[2,1,1],[2,3,1],[3,4,1]]\n4\n2',
        output: '2',
        explanation: 'Starting at station 2 (time 0), the signal hits stations 1 and 3 at time 1, then travels from 3 to 4 arriving at time 2. All 4 stations have it by time 2.',
      },
      {
        input: '[[1,2,1]]\n2\n2',
        output: '-1',
        explanation: 'The only cable goes one-way from station 1 to station 2, so starting at 2 can never reach station 1.',
      },
    ],
    constraints: ['1 <= k <= n <= 100', '0 <= w <= 100'],
    hints: [
      'Use Dijkstra\'s shortest-path algorithm with a min-heap starting from `(time = 0, station = k)` to find the earliest arrival time at every station `1..n`. If all `n` stations are reached, return the largest of those earliest times; otherwise return `-1`.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-nd-s1', input: '[[2,1,1],[2,3,1],[3,4,1]]\n4\n2', expectedOutput: '2' },
      { id: 'tc-wf-nd-s2', input: '[[1,2,1]]\n2\n2', expectedOutput: '-1' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-nd-h1', input: '[[1,2,1]]\n2\n1', expectedOutput: '1' },
      { id: 'tc-wf-nd-h2', input: '[[1,2,5],[1,3,2],[3,2,1]]\n3\n1', expectedOutput: '3' },
    ],
  },
  {
    id: 'wf-min-effort-path',
    title: 'Mountain Ridge Minimum Elevation Effort',
    slug: 'wf-min-effort-path',
    difficulty: 'Medium',
    problemRating: 1620,
    complexityConstraint: '<= O(R * C log(R * C))',
    category: 'Graphs II (Topo & Shortest)',
    tags: ['Dijkstra', 'Parametric Search'],
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'minimumEffortPath',
      params: [{ name: 'heights', type: 'int[][]' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Even with the local silo stalled, deep seismic blasts rock the bunker and rain concrete dust from the ceiling as Viktor Kane collapses the launch tunnel behind his retreat. Carrying wounded Bravo troopers on canvas litters, Ghost-7 must guide the squad across a shattered, jagged cavern floor toward the escape bunker without risking a sharp drop that could snap a harness.\n\n' +
      'Every tile\'s elevation along the fractured floor is recorded in `heights`, stretching from entry ledge `(0, 0)` to the far bunker at `(rows - 1, cols - 1)`. Ghost-7 must plot the route with the smallest worst height jump between any two neighboring tiles so every wounded teammate makes it across safely.\n\n' +
      '### Your Task\n\n' +
      'You are given a 2D integer grid `heights` where `heights[r][c]` is the elevation of cell `(r, c)`. You can move in **4 directions** (up, down, left, or right). The **effort** of a route is **not** the sum of all steps—it is the **single largest absolute height difference** `|heights[r1][c1] - heights[r2][c2]|` between any two consecutive cells along the route. (For a `1 x 1` grid, no steps are needed so the effort is `0`.)\n\n' +
      'Return the **minimum possible effort** required to travel from `(0, 0)` to `(rows - 1, cols - 1)`.',
    inputFormat: 'A 2D integer grid `heights` giving the elevation at each cell.',
    outputFormat: 'Return the minimum route effort from top-left to bottom-right.',
    examples: [
      {
        input: '[[1,2,2],[3,8,2],[5,3,5]]',
        output: '2',
        explanation: 'Taking the path 1 -> 3 -> 5 -> 3 -> 5 gives consecutive differences of 2, 2, 2, and 2, so the worst single jump is 2 (better than 1 -> 2 -> 2 -> 2 -> 5, which has a jump of 3).',
      },
    ],
    constraints: ['1 <= rows, cols <= 100'],
    hints: [
      'Run Dijkstra\'s algorithm with a min-heap storing `(maxJumpSoFar, r, c)`, updating a neighbor\'s effort to `max(maxJumpSoFar, abs(heights[nr][nc] - heights[r][c]))`. Alternatively, binary search the max allowed jump and check reachability with BFS.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-mep-s1', input: '[[1,2,2],[3,8,2],[5,3,5]]', expectedOutput: '2' },
      { id: 'tc-wf-mep-s2', input: '[[1,2,3],[3,8,4],[5,3,5]]', expectedOutput: '1' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-mep-h1', input: '[[1,2,1,1,1],[1,2,1,2,1],[1,2,1,2,1],[1,2,1,2,1],[1,1,1,2,1]]', expectedOutput: '0' },
      { id: 'tc-wf-mep-h2', input: '[[5]]', expectedOutput: '0' },
    ],
  },
  {
    id: 'wf-cheapest-k-stops',
    title: 'K-Stop Smuggler Air Route Cost',
    slug: 'wf-cheapest-k-stops',
    difficulty: 'Medium',
    problemRating: 1640,
    complexityConstraint: '<= O(k * E)',
    category: 'Graphs II (Topo & Shortest)',
    tags: ['Bellman-Ford', 'BFS'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'findCheapestPrice',
      params: [
        { name: 'n', type: 'int' },
        { name: 'flights', type: 'int[][]' },
        { name: 'src', type: 'int' },
        { name: 'dst', type: 'int' },
        { name: 'k', type: 'int' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Past the collapsed tunnel, an allied stealth chopper hovers inside IronCore\'s massive exhaust shaft, rotors beating against black granite while Sgt. Knox lifts Bravo Squad through the side doors. Enemy radar towers sweep the connecting air tunnels overhead, so the pilot can touch down at only a handful of transfer shafts while conserving every drop of fuel for the climb into the frost mountains.\n\n' +
      'All `n` air shafts and one-way fuel-cost legs are stored in `flights`, moving from launch shaft `src` to exit shaft `dst` with at most `k` intermediate stops. Ghost-7 must find the cheapest valid route so Bravo\'s chopper clears the mountain ridge undetected.\n\n' +
      '### Your Task\n\n' +
      'You are given the number of shafts `n` (numbered `0` through `n - 1`), a list of one-way flight legs `flights` where `flights[i] = [from, to, price]`, a starting shaft `src`, a destination shaft `dst`, and a stop limit `k`. An **intermediate stop** is any shaft visited strictly between `src` and `dst`, so making at most `k` stops means using **at most `k + 1` flight legs** (`k = 0` allows only a single direct flight from `src` to `dst`).\n\n' +
      'Return the **lowest total cost** to reach `dst` from `src` with at most `k` intermediate stops, or `-1` if no valid route exists.',
    inputFormat: 'Integer `n`, 2D array `flights` of `[from, to, price]` one-way legs, and integers `src`, `dst`, and `k`.',
    outputFormat: 'Return the lowest valid route cost, or `-1` if `dst` cannot be reached within `k` stops.',
    examples: [
      {
        input: '4\n[[0,1,100],[1,2,100],[2,0,100],[1,3,600],[2,3,200]]\n0\n3\n1',
        output: '700',
        explanation: 'With at most 1 stop (2 flights), the route 0 -> 1 -> 3 costs 100 + 600 = 700. The cheaper path 0 -> 1 -> 2 -> 3 (cost 400) needs 2 stops, which exceeds k = 1.',
      },
      {
        input: '3\n[[0,1,100],[1,2,100],[0,2,500]]\n0\n2\n1',
        output: '200',
        explanation: 'With 1 stop allowed, flying 0 -> 1 -> 2 costs 100 + 100 = 200, beating the direct flight cost of 500.',
      },
    ],
    constraints: ['1 <= n <= 100', '0 <= k < n'],
    hints: [
      'Run `k + 1` rounds of Bellman-Ford updates: in each round, copy your current `dist` array into a fresh `nextDist` array and update every flight `[u, v, cost]` using `dist[u] + cost` into `nextDist[v]`. Copying each round guarantees every pass adds at most one extra flight.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-cks-s1', input: '4\n[[0,1,100],[1,2,100],[2,0,100],[1,3,600],[2,3,200]]\n0\n3\n1', expectedOutput: '700' },
      { id: 'tc-wf-cks-s2', input: '3\n[[0,1,100],[1,2,100],[0,2,500]]\n0\n2\n1', expectedOutput: '200' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-cks-h1', input: '3\n[[0,1,100],[1,2,100],[0,2,500]]\n0\n2\n0', expectedOutput: '500' },
      { id: 'tc-wf-cks-h2', input: '3\n[[0,1,100]]\n0\n2\n1', expectedOutput: '-1' },
    ],
  },

  // ==================== N21: STRATEGIST 1D DP & LIS ====================
  {
    id: 'wf-climb-stairs',
    title: 'Watchtower Linear Ascent Combinations',
    slug: 'wf-watchtower-climb-stairs',
    difficulty: 'Easy',
    problemRating: 940,
    complexityConstraint: '<= O(n)',
    category: '1D Dynamic Programming',
    tags: ['Dynamic Programming'],
    timeLimitMs: 1200,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: {
      functionName: 'climbStairs',
      params: [{ name: 'n', type: 'int' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Bravo\'s extraction chopper disappears up the snowy exhaust shaft, leaving Ghost-7, Captain Vance, Lt. Aria, and Sgt. Knox alone at the foot of IronCore\'s central missile tower. Steel rungs rattle under heavy boots while distant launch chimes echo through the cavernous bay, and Knox cracks a grim smile—with missing bolts on every other rung, Ghost-7 will be taking one or two steps at a time all the way up to the telemetry catwalk.\n\n' +
      'The narrow maintenance stairway rises exactly `n` steps from the silo floor to the upper bridge, and each stride climbs `1` or `2` steps. Ghost-7 must count every distinct climb pattern to step `n` as you sprint upward to cut IronCore\'s live link.\n\n' +
      '### Your Task\n\n' +
      'Given a positive integer `n`, count how many **distinct sequences** of `1`-step and `2`-step moves take you from step `0` to step `n`. Order matters: taking `1` step then `2` steps counts separately from taking `2` steps then `1` step.\n\n' +
      'Return the total number of distinct ways to reach the top.',
    inputFormat: 'A positive integer `n` representing the total number of steps.',
    outputFormat: 'Return the total number of distinct ways to climb to step `n`.',
    examples: [
      {
        input: '2',
        output: '2',
        explanation: 'There are 2 ways to reach step 2: (1 + 1) or (2).',
      },
      {
        input: '3',
        output: '3',
        explanation: 'There are 3 ways to reach step 3: (1 + 1 + 1), (1 + 2), or (2 + 1).',
      },
    ],
    constraints: ['1 <= n <= 45'],
    hints: [
      'To land on step `i`, your final move had to come from step `i - 1` or step `i - 2`, so `ways[i] = ways[i - 1] + ways[i - 2]`. You only need to keep the last two counts in memory.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-cst1-s1', input: '2', expectedOutput: '2' },
      { id: 'tc-wf-cst1-s2', input: '3', expectedOutput: '3' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-cst1-h1', input: '5', expectedOutput: '8' },
      { id: 'tc-wf-cst1-h2', input: '1', expectedOutput: '1' },
    ],
  },
  {
    id: 'wf-lis-length',
    title: 'Longest Increasing Signal Ascent (LIS)',
    slug: 'wf-longest-increasing-subsequence',
    difficulty: 'Medium',
    problemRating: 1480,
    complexityConstraint: '<= O(n log n)',
    category: '1D Dynamic Programming',
    tags: ['Dynamic Programming', 'Binary Search'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'lengthOfLIS',
      params: [{ name: 'nums', type: 'int[]' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Reaching the upper telemetry bridge, Lt. Aria splices straight into IronCore\'s humming missile guidance core while streams of green frequency numbers cascade across glass screens. Buried inside all that static sits Viktor Kane\'s steadily rising arming handshake—the signal that reveals how close the subterranean grid is to syncing with Citadel Zero high in the blizzard peaks.\n\n' +
      'The noisy burst of frequency readings is stored in `nums`, with Kane\'s true arming sequence hidden in left-to-right order beneath the junk values. Ghost-7 must measure the longest strictly rising pattern inside `nums` so Aria can judge how much time remains before the link locks solid.\n\n' +
      '### Your Task\n\n' +
      'You are given an integer array `nums`. A **subsequence** is formed by selecting some elements from `nums` while keeping their original left-to-right order (you may skip elements in between, but you cannot rearrange them). A subsequence is **strictly increasing** if every chosen element is strictly larger than the previous chosen element (`a < b`; equal numbers do **not** count as increasing).\n\n' +
      'Return the length of the **longest strictly increasing subsequence** in `nums`.',
    inputFormat: 'A non-empty integer array `nums`.',
    outputFormat: 'Return the length of the longest strictly increasing subsequence.',
    examples: [
      {
        input: '[10,9,2,5,3,7,101,18]',
        output: '4',
        explanation: 'One longest strictly increasing subsequence is [2, 3, 7, 101] (or [2, 3, 7, 18]), which has length 4.',
      },
      {
        input: '[0,1,0,3,2,3]',
        output: '4',
        explanation: 'Choosing [0, 1, 2, 3] (skipping the second 0 and the first 3) forms a strictly increasing subsequence of length 4.',
      },
    ],
    constraints: ['1 <= nums.length <= 2500'],
    hints: [
      'For an `O(n log n)` solution, keep a sorted array `tails` where `tails[k]` stores the smallest possible ending value of any increasing subsequence of length `k + 1`. For each number `x`, binary search for the first element `>= x` in `tails` and replace it (or append `x` if it is bigger than every entry).',
    ],
    sampleTestCases: [
      { id: 'tc-wf-lis-s1', input: '[10,9,2,5,3,7,101,18]', expectedOutput: '4' },
      { id: 'tc-wf-lis-s2', input: '[0,1,0,3,2,3]', expectedOutput: '4' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-lis-h1', input: '[7,7,7,7]', expectedOutput: '1' },
      { id: 'tc-wf-lis-h2', input: '[1,3,6,7,9,4,10,5,6]', expectedOutput: '6' },
    ],
  },
  {
    id: 'wf-decode-ways',
    title: 'Intercepted Cipher Digit Decoding Ways',
    slug: 'wf-cipher-decode-ways',
    difficulty: 'Medium',
    problemRating: 1420,
    complexityConstraint: '<= O(n)',
    category: '1D Dynamic Programming',
    tags: ['Dynamic Programming', 'String'],
    timeLimitMs: 1600,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'numDecodings',
      params: [{ name: 's', type: 'string' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'A burst of static cuts across the telemetry bridge as Lt. Aria traps a high-priority radio dispatch transmitted straight from Viktor Kane\'s retreating convoy toward Citadel Zero\'s frozen summit. Pulling the printout from the console, Aria frowns—Obsidian Eclipse packs its secret orders into unbroken digit strings with zero spaces, leaving multiple ways to split the numbers back into words.\n\n' +
      'The intercepted order arrives as the digit string `s`, where code numbers `1` through `26` stand for letters `A` through `Z`. Ghost-7 must count every valid way to decode `s` so Captain Vance knows how many possible instructions Kane just sent up the mountain.\n\n' +
      '### Your Task\n\n' +
      'You are given a string `s` made solely of digits `\'0\'` through `\'9\'`, where `"1"` maps to `\'A\'`, `"2"` to `\'B\'`, and so on up to `"26"` for `\'Z\'`. Split `s` from left to right into 1-digit or 2-digit pieces so that every piece matches a valid code from `"1"` to `"26"`. Leading zeros are **never** valid—`"0"` does not match any letter, and `"06"` is **not** allowed to stand for `"6"`.\n\n' +
      'Return the total number of valid ways to decode the entire string `s`, or `0` if no valid decoding exists.',
    inputFormat: 'A non-empty string `s` containing digits `\'0\'` through `\'9\'`.',
    outputFormat: 'Return the total number of valid decodings of `s`.',
    examples: [
      {
        input: '12',
        output: '2',
        explanation: '"12" can be decoded as "1, 2" ("AB") or "12" ("L"), giving 2 valid ways.',
      },
      {
        input: '226',
        output: '3',
        explanation: '"226" can be decoded as "2, 2, 6" ("BBF"), "22, 6" ("VF"), or "2, 26" ("BZ"), giving 3 valid ways.',
      },
    ],
    constraints: ['1 <= s.length <= 100'],
    hints: [
      'Let `dp[i]` be the number of ways to decode the first `i` digits. Add `dp[i - 1]` if the single digit `s[i - 1]` is between `\'1\'` and `\'9\'`, and add `dp[i - 2]` if the 2-digit number `s[i - 2..i - 1]` is between `10` and `26`.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-dw-s1', input: '12', expectedOutput: '2' },
      { id: 'tc-wf-dw-s2', input: '226', expectedOutput: '3' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-dw-h1', input: '06', expectedOutput: '0' },
      { id: 'tc-wf-dw-h2', input: '11106', expectedOutput: '2' },
    ],
  },
  {
    id: 'wf-word-break',
    title: 'Callsign Stream Split',
    slug: 'wf-callsign-word-break',
    difficulty: 'Medium',
    problemRating: 1440,
    complexityConstraint: '<= O(n^2)',
    category: '1D Dynamic Programming',
    tags: ['Dynamic Programming', 'Hash Table', 'String'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'wordBreak',
      params: [
        { name: 's', type: 'string' },
        { name: 'wordDict', type: 'string[]' },
      ],
      returnType: 'boolean',
    },
    description:
      '### Field Scenario\n\n' +
      'While sweeping IronCore\'s strategy bunker, Lt. Aria catches a long lowercase transmission `s` jammed together with every space stripped out. Obsidian Eclipse units compress their patrol orders by gluing standard tactical codewords from an approved roster `wordDict` end to end—allowing the same codeword to appear multiple times or not at all.\n\n' +
      'Captain Vance needs to know right away whether `s` is a genuine Eclipse order or pure decoy noise meant to stall our advance. Check whether the entire string `s` can be cleanly partitioned into one or more words taken from `wordDict`.\n\n' +
      '### Your Task\n\n' +
      'You are given a non-empty lowercase string `s` and an array of non-empty lowercase strings `wordDict`. Return `true` if `s` can be split into a space-separated sequence of **one or more** dictionary words from `wordDict`, and `false` otherwise.\n\n' +
      'Note that the same word in `wordDict` may be reused any number of times when splitting `s`, and every character of `s` must be covered with no leftovers or overlaps.',
    inputFormat: 'Line 1: string `s`.\nLine 2: array of dictionary words `wordDict` (e.g. `["iron","horizon"]`).',
    outputFormat: 'Return `true` if `s` can be segmented completely using words from `wordDict`, or `false` otherwise.',
    examples: [
      {
        input: 'ironhorizon\n["iron","horizon"]',
        output: 'true',
        explanation: '"ironhorizon" splits cleanly into "iron" + "horizon", both present in wordDict.',
      },
      {
        input: 'catsandog\n["cats","dog","sand","and","cat"]',
        output: 'false',
        explanation: 'Every valid prefix ("cat" + "sand" or "cats" + "and") leaves "og", which is not in wordDict.',
      },
    ],
    constraints: ['1 <= s.length <= 300', '1 <= wordDict.length <= 1000', '1 <= wordDict[i].length <= 20'],
    hints: [
      'Put every word from `wordDict` into a Hash Set for O(1) lookup, and track `dp[i]` = whether the prefix `s[0..i)` of length `i` can be segmented.',
      'Start with `dp[0] = true`. For each end position `i` from `1` to `s.length`, mark `dp[i] = true` if there exists any split point `j < i` where `dp[j]` is `true` and `s.slice(j, i)` is in the set.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-wb-s1', input: 'ironhorizon\n["iron","horizon"]', expectedOutput: 'true' },
      { id: 'tc-wf-wb-s2', input: 'radaralert\n["radar","alert"]', expectedOutput: 'true' },
      { id: 'tc-wf-wb-s3', input: 'catsandog\n["cats","dog","sand","and","cat"]', expectedOutput: 'false' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-wb-h1', input: 'applepenapple\n["apple","pen"]', expectedOutput: 'true' },
      { id: 'tc-wf-wb-h2', input: 'aaaaaaa\n["aaaa","aaa"]', expectedOutput: 'true' },
      { id: 'tc-wf-wb-h3', input: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaab\n["a","aa","aaa","aaaa","aaaaa"]', expectedOutput: 'false' },
    ],
  },
  {
    id: 'wf-reactor-cooldown-dp',
    title: 'Reactor Cooldown Yield',
    slug: 'wf-reactor-cooldown-yield',
    difficulty: 'Medium',
    problemRating: 1470,
    complexityConstraint: '<= O(n)',
    category: '1D Dynamic Programming',
    tags: ['Dynamic Programming', 'Array', 'State Machine'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'maxPowerYield',
      params: [{ name: 'yields', type: 'int[]' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'With Eclipse\'s callsign stream cracked, Sergeant Knox routes power through IronCore\'s orbital energy-cell array where each cycle shifts the grid rate.\n\n' +
      'Every discharge triggers one mandatory reactor cooldown cycle, so Ghost-7 must schedule loads and rests for maximum total yield before decoding Kane\'s launch digits.\n\n' +
      '### Your Task\n\n' +
      'You are given an integer array `yields` where `yields[i]` is the energy-grid rate on cycle `i` (`0`-indexed). You want to maximize your total net power yield by scheduling load and discharge cycles under these rules:\n' +
      '- You may hold **at most one** active energy cell at a time.\n' +
      '- Loading a cell on cycle `a` and discharging it on a later cycle `b > a` earns `yields[b] - yields[a]` power.\n' +
      '- After discharging a cell on cycle `b`, the reactor enters a **mandatory 1-cycle cooldown**—you **cannot** load a new cell on cycle `b + 1` (the earliest you may load again is cycle `b + 2`).\n\n' +
      'Return the maximum total power yield achievable, or `0` if no profitable discharge exists.',
    inputFormat: 'An integer array `yields` representing the grid rate on each consecutive cycle.',
    outputFormat: 'Return a single integer: the maximum total power yield.',
    examples: [
      {
        input: '[1,2,3,0,2]',
        output: '3',
        explanation: 'Load at 1 (cycle 0), discharge at 2 (cycle 1) for +1, rest through cooldown (cycle 2), load at 0 (cycle 3), and discharge at 2 (cycle 4) for +2. Total yield = 3.',
      },
      {
        input: '[1]',
        output: '0',
        explanation: 'Only one cycle is available, so no load-and-discharge pair is possible.',
      },
    ],
    constraints: ['1 <= yields.length <= 5000', '0 <= yields[i] <= 1000'],
    hints: [
      'Model each cycle using three states: `hold` (currently holding a cell), `sold` (just discharged on this cycle), and `rest` (idle or finished cooldown).',
      'At each rate `p`, update `hold = max(prevHold, prevRest - p)`, `sold = prevHold + p`, and `rest = max(prevRest, prevSold)`—then return `max(sold, rest)` at the end.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-rcd-s1', input: '[1,2,3,0,2]', expectedOutput: '3' },
      { id: 'tc-wf-rcd-s2', input: '[1]', expectedOutput: '0' },
      { id: 'tc-wf-rcd-s3', input: '[6,1,3,2,4,7]', expectedOutput: '6' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-rcd-h1', input: '[9,7,5,3,1]', expectedOutput: '0' },
      { id: 'tc-wf-rcd-h2', input: '[1,4,2,7]', expectedOutput: '6' },
      { id: 'tc-wf-rcd-h3', input: '[2,1,4,5,2,9,7]', expectedOutput: '10' },
      { id: 'tc-wf-rcd-h4', input: '[5,5,5,5]', expectedOutput: '0' },
      { id: 'tc-wf-rcd-h5', input: '[0,5,0,5,0,5]', expectedOutput: '10' },
    ],
  },

  // ==================== N22: LOGISTICIAN KNAPSACK DP II ====================
  {
    id: 'wf-coin-change-ways',
    title: 'Order-Free Ordnance Combination Tally',
    slug: 'wf-coin-change-combinations',
    difficulty: 'Medium',
    problemRating: 1460,
    complexityConstraint: '<= O(n * amount)',
    category: 'Knapsack DP II',
    tags: ['Dynamic Programming', 'Knapsack'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'changeWays',
      params: [
        { name: 'amount', type: 'int' },
        { name: 'coins', type: 'int[]' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Deep inside IronCore\'s final supply bay, armored coolant pipes hiss with white steam around the master lock console holding the subterranean missile tubes offline. Sgt. Knox hauls open crates of modular power cells, wiping soot from his cheek as he tells Ghost-7 they need one exact total charge to weld the lower silos shut behind them before the squad marches up to Citadel Zero.\n\n' +
      'The supply racks offer unlimited stacks of cells in the distinct capacities listed in `coins`, and the override bus requires an exact charge of `amount`. Ghost-7 must count how many unique cell combinations total `amount` so Knox can assemble the cleanest pack without wasting a second.\n\n' +
      '### Your Task\n\n' +
      'You are given a non-negative integer `amount` and an array of distinct positive integers `coins`. You may reuse any value in `coins` as many times as you need. Order does **not** matter—picking `[1, 2, 2]` and `[2, 1, 2]` count as the **same** single combination. When `amount` is `0`, there is `1` valid way (choosing zero cells).\n\n' +
      'Return the total number of unique combinations that sum to `amount`, or `0` if `amount` cannot be formed.',
    inputFormat: 'A non-negative integer `amount` followed by an array of distinct positive integers `coins`.',
    outputFormat: 'Return the total number of unique combinations summing to `amount`.',
    examples: [
      {
        input: '5\n[1,2,5]',
        output: '4',
        explanation: 'The 4 unique combinations summing to 5 are [5], [2, 2, 1], [2, 1, 1, 1], and [1, 1, 1, 1, 1].',
      },
      {
        input: '3\n[2]',
        output: '0',
        explanation: 'Using only 2s can only produce even sums (2, 4, 6, ...), so 3 cannot be made.',
      },
    ],
    constraints: ['0 <= amount <= 5000', '1 <= coins.length <= 300'],
    hints: [
      'Create an array `dp` of size `amount + 1` with `dp[0] = 1`. Put the `coins` loop on the **outside** and the `amount` loop on the **inside** (`for each coin c`, `for a from c to amount: dp[a] += dp[a - c]`) so different orderings of the same combination are never counted twice.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-ccw-s1', input: '5\n[1,2,5]', expectedOutput: '4' },
      { id: 'tc-wf-ccw-s2', input: '3\n[2]', expectedOutput: '0' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-ccw-h1', input: '10\n[10]', expectedOutput: '1' },
      { id: 'tc-wf-ccw-h2', input: '0\n[1,2]', expectedOutput: '1' },
    ],
  },
  {
    id: 'wf-partition-equal-subset',
    title: 'Twin Chopper Cargo Split',
    slug: 'wf-twin-chopper-cargo-split',
    difficulty: 'Medium',
    problemRating: 1480,
    complexityConstraint: '<= O(n * sum)',
    category: 'Knapsack DP II',
    tags: ['Dynamic Programming', '0/1 Knapsack'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'canBalanceCargo',
      params: [{ name: 'crates', type: 'int[]' }],
      returnType: 'boolean',
    },
    description:
      '### Field Scenario\n\n' +
      'Twin heavy transport choppers hover outside IronCore\'s breached bay while Sergeant Knox hauls out a stack of sealed supply crates in the howling snow.\n\n' +
      'Check whether every crate can split into two identically weighted cargo drops so both aircraft lift off balanced before we face Kane\'s final vault lock.\n\n' +
      '### Your Task\n\n' +
      'You are given an array of positive integers `crates` representing the weights of individual supply crates. Return `true` if you can partition **all** crates into two groups with **equal total weight**, and `false` otherwise.\n\n' +
      'Every crate must be assigned to one of the two choppers—you cannot leave any crate behind or break a crate apart.',
    inputFormat: 'An array of positive integers `crates` giving each crate weight.',
    outputFormat: 'Return `true` if `crates` can be split into two equal-sum groups, or `false` otherwise.',
    examples: [
      {
        input: '[1,5,11,5]',
        output: 'true',
        explanation: 'Assign [1, 5, 5] to one chopper and [11] to the other; both carry weight 11.',
      },
      {
        input: '[1,2,3,5]',
        output: 'false',
        explanation: 'The total weight is 11, which is odd and cannot be split into two equal whole numbers.',
      },
    ],
    constraints: ['1 <= crates.length <= 200', '1 <= crates[i] <= 100'],
    hints: [
      'Compute the total sum first. If it is odd, return false immediately; otherwise your target for one group is totalSum / 2.',
      'Use a boolean array reachable[0..target] with reachable[0] = true. For each crate weight w, loop s DOWNWARD from target to w (setting reachable[s] = reachable[s] || reachable[s - w]) so each crate is used at most once.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-pes-s1', input: '[1,5,11,5]', expectedOutput: 'true' },
      { id: 'tc-wf-pes-s2', input: '[1,2,3,5]', expectedOutput: 'false' },
      { id: 'tc-wf-pes-s3', input: '[2,2,3,5]', expectedOutput: 'false' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-pes-h1', input: '[10]', expectedOutput: 'false' },
      { id: 'tc-wf-pes-h2', input: '[1,2,5]', expectedOutput: 'false' },
      { id: 'tc-wf-pes-h3', input: '[3,3,3,4,5]', expectedOutput: 'true' },
      { id: 'tc-wf-pes-h4', input: '[14,9,8,4,3,2]', expectedOutput: 'true' },
      { id: 'tc-wf-pes-h5', input: `[${Array(98).fill(1).join(',')},100]`, expectedOutput: 'false' },
    ],
  },
  {
    id: 'wf-target-sum-ways',
    title: 'Signed Polarity Payload Balance (0/1 DP)',
    slug: 'wf-signed-polarity-target-sum',
    difficulty: 'Medium',
    problemRating: 1500,
    complexityConstraint: '<= O(n * sum)',
    category: 'Knapsack DP II',
    tags: ['Dynamic Programming', '0/1 Knapsack'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'findTargetSumWays',
      params: [
        { name: 'nums', type: 'int[]' },
        { name: 'target', type: 'int' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'One last chamber stands between IronCore\'s shutdown and the blizzard push up to Citadel Zero—the subterranean master warhead lock, crackling with red voltage arcs as Kane\'s remote launch sequence fights back. Captain Vance holds the steel doorway while Lt. Aria grips a row of heavy polarity switches, warning that setting every regulator to boost or reverse must land on one exact net voltage to kill the warhead core for good.\n\n' +
      'Each regulator\'s voltage rating is listed in `nums`, and the net charge needed to silence IronCore permanently is `target`. Ghost-7 must count every distinct combination of `+` and `-` settings summing to `target` so Aria can lock the kill switch and clear the road to Citadel Zero.\n\n' +
      '### Your Task\n\n' +
      'You are given an array of non-negative integers `nums` and an integer `target`. You must place either a `+` sign or a `-` sign in front of **every** element in `nums` (you cannot skip any element, and even a `0` has two distinct choices: `+0` and `-0`) and sum the resulting signed numbers.\n\n' +
      'Return the total number of distinct sign assignments whose sum equals `target`, or `0` if none exist.',
    inputFormat: 'An array of non-negative integers `nums` and an integer `target`.',
    outputFormat: 'Return the number of distinct `+`/`-` sign assignments that add up to `target`.',
    examples: [
      {
        input: '[1,1,1,1,1]\n3',
        output: '5',
        explanation: 'To total 3 from five 1s, exactly one 1 must be given a "-" sign and the other four "+". Since any of the 5 positions can be the -1, there are 5 ways.',
      },
    ],
    constraints: ['1 <= nums.length <= 20', '0 <= sum(nums) <= 1000'],
    hints: [
      'Split the numbers into those getting `+` (sum `P`) and those getting `-` (sum `N`). Since `P - N = target` and `P + N = totalSum`, you need `P = (target + totalSum) / 2`. If `target + totalSum` is odd or negative (or `|target| > totalSum`), return `0`; otherwise count how many subsets of `nums` sum to `P` with dynamic programming.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-tsw-s1', input: '[1,1,1,1,1]\n3', expectedOutput: '5' },
      { id: 'tc-wf-tsw-s2', input: '[1]\n1', expectedOutput: '1' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-tsw-h1', input: '[1,0]\n1', expectedOutput: '2' },
      { id: 'tc-wf-tsw-h2', input: '[1,2,3]\n7', expectedOutput: '0' },
    ],
  },
];
