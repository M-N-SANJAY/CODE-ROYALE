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
      'Deep inside the IronCore underground missile base, Lt. Aria intercepts a sorted log of enemy radio frequencies and needs to pinpoint the exact window where a specific signal repeats.\n\nYou are given an integer array `nums` sorted in ascending (non-decreasing) order and an integer `target`. Return a 2-element array `[first, last]` giving the earliest and latest 0-based indexes (positions starting from `0`) where `target` appears in `nums`.\n\nIf `target` appears only once at index `i`, return `[i, i]`. If `target` is missing from `nums` (including when `nums` is empty), return `[-1, -1]`.',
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
      'Sgt. Knox is scanning the rocky ridge above IronCore\'s main vent shaft to pick a high-ground lookout spot for Ghost-7. Any spot that sits higher than the ground immediately next to it will do.\n\nYou are given an integer array `nums` where no two neighboring values are equal (`nums[i] != nums[i + 1]`). A **peak** is an element that is strictly greater than both of its immediate neighbors. Treat the space just outside both ends of the array as lower than any possible number (minus infinity), so index `0` is a peak if `nums[0] > nums[1]`, the last index is a peak if it beats the element before it, and a 1-element array always has index `0` as a peak.\n\nReturn the 0-based index of **any** peak element in `nums`. If multiple peaks exist, returning any one of their indexes is accepted.',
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
      'Captain Vance\'s team needs to drain IronCore\'s backup power cells before the blast doors seal shut. Draining too fast trips the security alarm, so you want the slowest steady drain speed that still finishes on time.\n\nYou are given an integer array `piles`, where `piles[i]` is the amount of charge in cell `i`, and an integer `h` giving the total hours available. Each hour, you choose one power cell and drain up to `k` units from it. If a cell has fewer than `k` units left, you drain the rest of it and wait until the next hour before starting another cell—meaning cell `i` takes `ceil(piles[i] / k)` full hours (rounded up to the next whole number).\n\nReturn the **smallest positive whole number `k`** that lets you drain every power cell in `h` hours or fewer.',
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
      'Ghost-7 is hauling heavy supply crates down IronCore\'s main freight elevator before Viktor Kane\'s guard shift changes. The crates sit in a single-file line on a conveyor belt and must be loaded in that exact order.\n\nYou are given an array `weights` of crate weights and an integer `days` giving the maximum number of trips allowed. On each trip, you load consecutive crates from left to right without exceeding the elevator\'s weight limit. You cannot reorder crates or split a crate across trips; as soon as the next crate would push the load over the limit, you send the elevator and start the next trip with that crate.\n\nReturn the **smallest elevator weight limit** that lets you move every crate within `days` trips.',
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
      'IronCore\'s main corridor is lined with security checkpoints whose threat levels are given in `nums`. Captain Vance wants to divide the corridor into `k` consecutive sections—one per strike squad—so that the hardest-working squad has the smallest possible total threat.\n\nYou are given a non-negative integer array `nums` and an integer `k`. You must split `nums` into exactly `k` non-empty **contiguous subarrays** (unbroken slices of neighboring elements, keeping the original order and using every element once). For any split, compute the sum of each group and look at the **largest** sum among the `k` groups.\n\nReturn the **smallest possible value** of that largest group sum across all valid `k`-way splits.',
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
      'Inside IronCore\'s control room, a row of security switches is stored as a single non-negative integer `n`. Each `1` in the binary form of `n` stands for an active switch that Lt. Aria needs to tally.\n\nYou are given a non-negative integer `n`. Convert `n` to its base-2 (binary) form made of `0`s and `1`s, and count how many `1` bits appear in it. If `n` is `0`, there are no `1` bits, so return `0`.',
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
      'Lt. Aria wants a fast lookup table of active switch counts for every status code from `0` up to `n` so she can scan IronCore\'s firewall alerts in real time.\n\nYou are given a non-negative integer `n`. Return an integer array `ans` of length `n + 1` where, for every index `i` from `0` through `n` (inclusive), `ans[i]` equals the number of `1` bits in the binary representation of `i`.',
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
      'Friendly ID tags inside IronCore always ping three times so the squad can verify them. Viktor Kane slipped a single enemy tracker into the log that only pings once.\n\nYou are given an integer array `nums` where every number appears **exactly three times**, except for one lone number that appears **exactly once**. Numbers in `nums` can be positive, zero, or negative.\n\nFind and return the single number that appears only once.',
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
      'Deeper inside IronCore\'s vault, every friendly badge ID is logged twice (once entering and once exiting), except for two Obsidian Eclipse intruders whose IDs were logged only once.\n\nYou are given an integer array `nums` where every number appears **exactly twice**, except for **two distinct numbers** `a` and `b` that each appear **exactly once**. Values may be negative, zero, or positive.\n\nReturn a 2-element array `[a, b]` containing those two single numbers sorted in ascending order (smaller number first, larger number second).',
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
      'Sgt. Knox has a rack of breaching charges with weights listed in `nums` and needs a total weight of exactly `target` to blow open an armored blast door cleanly. Before picking a kit, he wants to know how many different ways he can choose charges to hit `target`.\n\nYou are given an array of positive integers `nums` and a positive integer `target`. A **subset** is any selection of items chosen by their positions (each index `i` can be picked at most once, and order does not matter). If the same number appears at two different indexes, choosing index `0` vs choosing index `1` counts as two distinct subsets.\n\nReturn the exact number of subsets whose elements add up to `target`, or `0` if none exist.',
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
      'IronCore\'s generator panel takes standard battery packs in distinct sizes listed in `candidates`, and you have an unlimited supply of every size. Lt. Aria wants to count how many unique combinations of battery packs produce a total charge of exactly `target`.\n\nYou are given an array of distinct positive integers `candidates` and a positive integer `target`. You may reuse any value in `candidates` as many times as you like. Order does **not** matter—combinations using the same numbers the same number of times (such as `[2, 2, 3]` and `[3, 2, 2]`) count as just **one** unique combination.\n\nReturn the total number of unique combinations that add up to `target`, or `0` if `target` cannot be formed.',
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
      'To unlock IronCore\'s security console, Ghost-7 must trace a secret passkey `word` across a rectangular grid of uppercase letters `board`.\n\nYou are given `board`, an array of equal-length uppercase strings representing the rows of a 2D letter grid, and a target string `word`. You may start on any cell and move one step at a time to a neighboring cell directly up, down, left, or right (no diagonal moves). You **cannot** visit the same cell twice in the same path.\n\nReturn `true` if `word` can be formed by a valid path on `board`, or `false` otherwise.',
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
      'Captain Vance is setting up `n` automated defense turrets inside an `n x n` square chamber of IronCore. Each turret fires straight beams across its entire row, its entire column, and both diagonal lines, so no two turrets can sit in each other\'s line of fire.\n\nGiven an integer `n`, count how many distinct layouts place `n` turrets on an `n x n` grid such that no two turrets share the same row, the same column, or the same 45-degree diagonal (in either direction).\n\nReturn the total number of valid layouts, or `0` if none are possible.',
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
      'IronCore\'s radio relays are wired together in a binary tree layout. Lt. Aria wants to measure the longest possible signal hop across the network—the greatest number of direct cable links between any two relays.\n\nYou are given the `root` of a binary tree. The **diameter** of a binary tree is the length of the longest path between **any** two nodes in the tree, counted by the **number of edges** (connections) along that path. Note that the longest path does **not** have to pass through the root! A tree with only 1 node has no edges, so its diameter is `0`.\n\nReturn the diameter of the tree.',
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
      'Each junction box in IronCore\'s power tree either supplies power (a positive value) or drains power (a negative value). Ghost-7 needs to tap a continuous chain of connected boxes to collect the highest total power possible.\n\nYou are given the `root` of a non-empty binary tree where each node has an integer value `node.val` (positive, zero, or negative). A **path** is any non-empty chain of connected nodes where consecutive nodes share a parent-child link and no node is visited more than once. A path may start and end at **any** nodes—it does not need to pass through the root, and it may contain just a single node.\n\nReturn the **maximum possible sum** of node values across all valid non-empty paths.',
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
      'IronCore stores clearance keys inside an ordered binary tree vault. Viktor Kane may have scrambled some entries, so Lt. Aria needs to verify that the entire tree still obeys Binary Search Tree rules.\n\nYou are given the `root` of a binary tree. It is a valid **Binary Search Tree (BST)** if and only if, for **every** node in the tree, every node anywhere in its left subtree is **strictly less** than its value, and every node anywhere in its right subtree is **strictly greater** than its value.\n\nChecking only immediate children is not enough—a node deep inside a right subtree must still be strictly greater than every ancestor above it to the left, and duplicate values are not allowed. Return `true` if the tree is a valid BST, or `false` otherwise.',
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
      'Now that IronCore\'s key vault is verified, Ghost-7 needs to pull out the `k`-th lowest clearance key from the Binary Search Tree to bypass the inner bulkhead lock.\n\nYou are given the `root` of a valid Binary Search Tree and a 1-based rank `k` (`k = 1` means the smallest value in the tree, `k = 2` means the second smallest, and so on).\n\nReturn the integer value of the `k`-th smallest node.',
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
      'Two control terminals `p` and `q` inside IronCore\'s ordered command tree are feeding power to the missile bay. To cut off both terminals with one breaker switch, Captain Vance needs to locate their lowest shared command node.\n\nYou are given the `root` of a valid Binary Search Tree with unique integer values, along with two distinct values `p` and `q` that both exist in the tree. The **Lowest Common Ancestor (LCA)** of `p` and `q` is the deepest node in the tree that has both `p` and `q` inside its subtree—and a node counts as an ancestor of itself (so if `p` sits directly above `q`, then `p` is their LCA).\n\nReturn the integer value of the LCA node.',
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
      'Sgt. Knox is disposing of stockpiled explosive cores inside IronCore by slamming the two heaviest cores together in a blast chamber until at most one core is left.\n\nYou are given an array of positive integers `stones` representing the weights of the active cores. On each round, pick the **two heaviest** cores with weights `y` and `x` (`y >= x`) and smash them together: if `x == y`, both are completely destroyed; if `x < y`, the lighter core is destroyed and the heavier core survives with weight `y - x` and returns to the pile.\n\nRepeat until zero or one core remains, and return the final remaining weight (or `0` if none remain).',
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
      'IronCore\'s radar screen is flooded with incoming alert IDs from Viktor Kane\'s drone swarm. Lt. Aria wants to isolate the `k` most frequent alert IDs so the automated turrets target the biggest threats first.\n\nYou are given an integer array `nums` of alert IDs and a positive integer `k`. It is guaranteed that the top `k` most frequent IDs have strictly different counts, so there is never a tie at the top.\n\nReturn an array containing the `k` most frequent IDs, **ordered from most frequent to least frequent**.',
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
      'Ghost-7\'s portable radar sits at coordinate `(0, 0)` in the center of IronCore\'s main cavern, surrounded by enemy patrols at coordinates `points[i] = [x, y]`. To set the defense perimeter cleanly, you need the exact distance to the `k`-th closest patrol.\n\nYou are given a 2D array `points` of `[x, y]` coordinates and a 1-based integer `k` (`k = 1` means the closest patrol). To avoid decimals from square roots, measure each patrol\'s **squared distance** from `(0, 0)` as `x^2 + y^2`. Rank all patrols from smallest squared distance to largest (ties occupy consecutive spots in the ranking).\n\nReturn the integer **squared distance `x^2 + y^2`** of the `k`-th closest patrol.',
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
      'IronCore\'s defense console can fire one weapon shot per second, but firing the **same** weapon code again too soon overheats its barrel. Captain Vance needs the shortest possible firing schedule to clear every queued shot.\n\nYou are given an array of weapon codes `tasks` and a non-negative cooldown `n`. Each time slot, the console can either fire one waiting shot or sit idle. You may fire the shots in **any order**, provided there are at least `n` other time slots (firing different weapon codes or staying idle) between any two shots of the **same** weapon code. If `n = 0`, identical shots can fire back-to-back with no waiting.\n\nReturn the **minimum total number of time slots** required to complete every shot in `tasks`.',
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
      'Before pushing deeper into IronCore, Sgt. Knox is handing out emergency med-packs to a row of squad members. To stay fair without wasting supplies, higher-priority teammates must receive more packs than lower-priority teammates standing right next to them.\n\nYou are given an integer array `ratings`, where `ratings[i]` is the priority score of the `i`-th person in line. Assign a whole number of packs to each person following two rules: every person receives **at least `1` pack**, and anyone with a **strictly higher** rating than an immediate left or right neighbor must receive **strictly more** packs than that neighbor. Neighbors with **equal** ratings have no rule between them (one can even get just `1` pack).\n\nReturn the **minimum total number of packs** needed for everyone in line.',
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
      'Your armored truck needs to drive `target` miles down IronCore\'s underground supply highway to reach the missile silo before Viktor Kane seals the main gate. Every stop costs precious minutes, so Captain Vance wants to arrive in as few refuel stops as possible.\n\nYou start at mile `0` with `startFuel` gallons of fuel, and your truck burns `1` gallon per mile (your fuel tank has no maximum size limit). Along the highway are fuel depots listed in `stations` in ascending order of distance, where `stations[i] = [position, fuel]` means a depot at mile `position` holds `fuel` gallons. Reaching a depot or `target` with `0` fuel remaining still counts as making it, and stopping at a depot transfers all of its fuel into your tank.\n\nReturn the **minimum number of refuel stops** needed to reach `target`, or `-1` if it is impossible.',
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
      'IronCore\'s flooded lower cavern contains dry concrete platforms where Viktor Kane\'s guards are stationed. Before sending in strike teams, Lt. Aria pulls up a thermal scan to count how many separate enemy platforms exist.\n\nYou are given a 2D map `grid` as an array of strings made of `\'1\'` (solid platform) and `\'0\'` (flooded water). An **island** is a connected group of `\'1\'` cells touching **up, down, left, or right** (diagonal touches do **not** connect two platforms). Assume everything outside the grid borders is water.\n\nReturn the total number of separate islands in `grid`.',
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
      'Viktor Kane just unleashed a jamming virus into IronCore\'s floor grid of radio relays. Every minute, every infected relay spreads the virus to its neighboring clean relays at the exact same time, and Ghost-7 needs to know how long before the whole network goes dark.\n\nYou are given a 2D integer grid `grid` where `0` is an empty wall (blocks the virus), `1` is a clean relay, and `2` is an infected relay. Each minute, every currently infected relay (`2`) simultaneously infects any clean relay (`1`) directly touching it up, down, left, or right (not diagonally).\n\nReturn the **minimum number of minutes** until zero clean relays remain. Return `0` if there are already zero clean relays, or `-1` if any clean relay is walled off and can never be reached.',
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
      'IronCore\'s radio towers interfere with each other whenever two directly linked towers broadcast on the same channel. Lt. Aria only has **two** clean frequencies left (Channel A and Channel B) and needs to know if every tower can be assigned a channel with zero interference.\n\nYou are given an undirected graph as an adjacency list `graph` of length `n`, where towers are numbered `0` through `n - 1` and `graph[u]` lists every tower directly linked to tower `u`. Note that the graph may have separate disconnected groups or isolated towers with no links.\n\nReturn `true` if all nodes can be divided into two groups so that **every** link connects a node in one group to a node in the other group (never two nodes in the same group), or `false` otherwise.',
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
      'Ghost-7 needs to cross a square security floor inside IronCore from the top-left entry hatch `(0, 0)` to the bottom-right exit `(n - 1, n - 1)` without stepping on any mined tiles.\n\nYou are given an `n x n` grid `grid` where `0` is a safe clear tile and `1` is a blocked mined tile. From any clear tile, you may step onto any adjacent clear tile in **all 8 directions** (up, down, left, right, and all 4 diagonals). The path length is the **total number of cells visited**, counting both the starting cell `(0, 0)` and the target cell `(n - 1, n - 1)`.\n\nReturn the shortest possible path length from `(0, 0)` to `(n - 1, n - 1)`, or `-1` if either endpoint is blocked (`1`) or no safe path exists.',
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
      'To shut down IronCore\'s missile launch system, Lt. Aria has to disable `numCourses` security stages numbered `0` through `numCourses - 1`. Some stages cannot be turned off until another stage is completed first, and Viktor Kane may have wired a circular trap that blocks a full shutdown.\n\nYou are given `numCourses` and a list of requirement pairs `prerequisites`, where each pair `[a, b]` means you **must finish stage `b` before you can complete stage `a`**. You may complete stages in any order that obeys all requirement pairs.\n\nReturn `true` if there is a valid order to finish all `numCourses` stages, or `false` if a circular dependency makes it impossible.',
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
      'Captain Vance fires an emergency abort pulse from relay station `k` inside IronCore. The pulse travels along one-way cables connecting stations numbered `1` through `n`, and the shutdown only locks in once **every** station has received it.\n\nYou are given a list of one-way cables `times`, where each entry `[u, v, w]` means a signal goes from station `u` to station `v` in `w` seconds (`w >= 0`). Stations use **1-based** numbering (`1` to `n`), and the pulse leaves station `k` at time `0`. The instant any station receives the pulse, it immediately forwards it along all of its outgoing cables simultaneously.\n\nReturn the **minimum total time** until **all `n` stations** have received the pulse (the arrival time of the last station to get it), or `-1` if at least one station can never be reached from `k`.',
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
      'Ghost-7\'s strike team must cross a rocky cavern floor inside IronCore from the top-left entrance `(0, 0)` to the bottom-right bunker `(rows - 1, cols - 1)`. Steep drops and climbs slow the team down, so they want the path with the gentlest worst step.\n\nYou are given a 2D integer grid `heights` where `heights[r][c]` is the elevation of cell `(r, c)`. You can move in **4 directions** (up, down, left, or right). The **effort** of a route is **not** the sum of all steps—it is the **single largest absolute height difference** `|heights[r1][c1] - heights[r2][c2]|` between any two consecutive cells along the route. (For a `1 x 1` grid, no steps are needed so the effort is `0`.)\n\nReturn the **minimum possible effort** required to travel from `(0, 0)` to `(rows - 1, cols - 1)`.',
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
      'IronCore\'s extraction chopper must fly through underground air shafts numbered `0` through `n - 1` to get from shaft `src` to shaft `dst`. Each tunnel leg burns a fixed amount of fuel, and because enemy radar locks on fast, the pilot can make at most `k` stops along the way.\n\nYou are given the number of shafts `n`, a list of one-way flight legs `flights` where `flights[i] = [from, to, price]`, a starting shaft `src`, a destination shaft `dst`, and a stop limit `k`. An **intermediate stop** is any shaft visited strictly between `src` and `dst`, so making at most `k` stops means using **at most `k + 1` flight legs** (`k = 0` allows only a single direct flight from `src` to `dst`).\n\nReturn the **lowest total cost** to reach `dst` from `src` with at most `k` intermediate stops, or `-1` if no valid route exists.',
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
      'Ghost-7 is climbing an `n`-step maintenance ladder up IronCore\'s missile shaft to reach the upper catwalk. To stay quick on their feet, Ghost-7 climbs either `1` step or `2` steps on each move.\n\nGiven a positive integer `n`, count how many **distinct sequences** of `1`-step and `2`-step moves take you from step `0` to step `n`. Order matters: taking `1` step then `2` steps counts separately from taking `2` steps then `1` step.\n\nReturn the total number of distinct ways to reach the top.',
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
      'IronCore\'s launch computer broadcasts a noisy stream of frequency readings `nums`. Hidden inside the noise is a steadily rising arming code, and Lt. Aria needs to measure the longest upward pattern buried inside the stream.\n\nYou are given an integer array `nums`. A **subsequence** is formed by selecting some elements from `nums` while keeping their original left-to-right order (you may skip elements in between, but you cannot rearrange them). A subsequence is **strictly increasing** if every chosen element is strictly larger than the previous chosen element (`a < b`; equal numbers do **not** count as increasing).\n\nReturn the length of the **longest strictly increasing subsequence** in `nums`.',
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
      'Viktor Kane\'s officers send secret orders as unbroken digit strings where `\'A\'` = `1`, `\'B\'` = `2`, and so on up to `\'Z\'` = `26`. Because there are no spaces separating the numbers, an intercepted message `s` may decode in more than one way, and Lt. Aria wants to count every valid reading.\n\nYou are given a string `s` made solely of digits `\'0\'` through `\'9\'`. Split `s` from left to right into 1-digit or 2-digit pieces so that every piece matches a valid code from `"1"` to `"26"`. Leading zeros are **never** valid—`"0"` does not match any letter, and `"06"` is **not** allowed to stand for `"6"`.\n\nReturn the total number of valid ways to decode the entire string `s`, or `0` if no valid decoding exists.',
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
      'In IronCore\'s final supply bay, Sgt. Knox has unlimited stacks of modular power cells with distinct capacities listed in `coins`. He wants to count how many unique ways he can combine cells to reach an exact total charge of `amount`.\n\nYou are given a non-negative integer `amount` and an array of distinct positive integers `coins`. You may reuse any value in `coins` as many times as you need. Order does **not** matter—picking `[1, 2, 2]` and `[2, 1, 2]` count as the **same** single combination. When `amount` is `0`, there is `1` valid way (choosing zero cells).\n\nReturn the total number of unique combinations that sum to `amount`, or `0` if `amount` cannot be formed.',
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
      'To disable IronCore\'s master warhead lock, Lt. Aria must switch every voltage regulator in `nums` to either `+` (boost) or `-` (reverse) so the final combined voltage equals `target`.\n\nYou are given an array of non-negative integers `nums` and an integer `target`. You must place either a `+` sign or a `-` sign in front of **every** element in `nums` (you cannot skip any element, and even a `0` has two distinct choices: `+0` and `-0`) and sum the resulting signed numbers.\n\nReturn the total number of distinct sign assignments whose sum equals `target`, or `0` if none exist.',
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
