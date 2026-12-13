import { Difficulty, FunctionSignature, Language, ProblemType } from './types.ts';
import { WARFARE_ACT2_PROBLEMS } from './warfareProblemsAct2.ts';
import { WARFARE_ACT3_PROBLEMS } from './warfareProblemsAct3.ts';

export interface WarfareProblemSeed {
  id: string;
  title: string;
  slug: string;
  difficulty: Difficulty;
  problemRating: number;
  complexityConstraint: string | null;
  category: string;
  tags: string[];
  timeLimitMs: number;
  memoryLimitMb: number;
  problemType: ProblemType;
  functionSignature: FunctionSignature;
  driverCode?: Partial<Record<Language, string>> | null;
  description: string;
  inputFormat: string;
  outputFormat: string;
  examples: Array<{ input: string; output: string; explanation?: string }>;
  constraints: string[];
  hints: string[];
  sampleTestCases: Array<{
    id: string;
    input: string;
    expectedOutput: string;
    explanation?: string;
    matchAnyLine?: boolean;
  }>;
  hiddenTestCases: Array<{
    id: string;
    input: string;
    expectedOutput: string;
    matchAnyLine?: boolean;
  }>;
}

const WARFARE_BASE_PROBLEMS: WarfareProblemSeed[] = [
  // VANGUARD MATH & PRIMES (N01) & BLACK-VAULT SIEVES (V01)
  {
    id: 'wf-palindrome-num',
    title: 'Symmetric Passcode (Palindrome Number)',
    slug: 'wf-symmetric-passcode-palindrome',
    difficulty: 'Easy',
    problemRating: 920,
    complexityConstraint: '<= O(log n)',
    category: 'Number Theory',
    tags: ['Math'],
    timeLimitMs: 1500,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: { functionName: 'isPalindrome', params: [{ name: 'x', type: 'int' }], returnType: 'boolean' },
    description:
      '### Field Scenario\n\n' +
      'Cold mountain wind whistles across the Northern Border Wall as Capt. Vance\'s breach squad presses against the base of Kane\'s outer blast door. With the perimeter signal wires freshly sorted, Lt. Aria hooks her field tablet into the heavy keypad and spots a glowing red lock screen. Obsidian Eclipse rigged the door to unlock only for symmetric mirror passcodes that read identically from either direction.\n\n' +
      'An intercepted integer `x` flashes across Ghost-7\'s terminal, while nearby guard floodlights begin sweeping back toward the wall. If you check whether `x` is a true palindrome before the patrol turns around, the blast door bolts will snap open and let our team slip inside the border defenses.\n\n' +
      '### Your Task\n\n' +
      'Given an integer `x`, return `true` if `x` reads the exact same from left to right and from right to left, and `false` otherwise. Negative numbers are never palindromes because of the minus sign at the front (for example, `-121` reversed becomes `121-`), while single-digit numbers from `0` to `9` are always palindromes.',
    inputFormat: 'A single integer `x` (can be negative, zero, or positive).',
    outputFormat: 'Return `true` if `x` is a palindrome, or `false` otherwise.',
    examples: [
      { input: '121', output: 'true', explanation: 'Reading 121 forward and backward both give 121.' },
      { input: '-121', output: 'false', explanation: 'From left to right it reads -121, while backward it reads 121-. The minus sign breaks the match.' },
      { input: '10', output: 'false', explanation: 'Reading 10 backward gives 01, which does not match 10.' },
    ],
    constraints: ['-2^31 <= x <= 2^31 - 1'],
    hints: [
      'Negative numbers can never be palindromes, and any positive number ending in 0 cannot be one either since numbers do not start with 0.',
      'You can reverse half of the digits using modulo (%) and division by 10, then compare the two halves.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-pal-s1', input: '121', expectedOutput: 'true' },
      { id: 'tc-wf-pal-s2', input: '-121', expectedOutput: 'false' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-pal-h1', input: '0', expectedOutput: 'true' },
      { id: 'tc-wf-pal-h2', input: '10', expectedOutput: 'false' },
      { id: 'tc-wf-pal-h3', input: '12321', expectedOutput: 'true' },
    ],
  },
  {
    id: 'wf-fibonacci',
    title: 'Pulse Sequence (Fibonacci Number)',
    slug: 'wf-pulse-sequence-fibonacci',
    difficulty: 'Easy',
    problemRating: 940,
    complexityConstraint: '<= O(n)',
    category: 'Math',
    tags: ['Math', 'Recursion'],
    timeLimitMs: 1500,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: { functionName: 'fib', params: [{ name: 'n', type: 'int' }], returnType: 'int' },
    description:
      '### Field Scenario\n\n' +
      'Fresh from clearing Sector Airspace Control, the squad crouches in the shadows beneath the towering steel gates of Fortress IronCore. Snow drifts past glowing floodlights as Lt. Aria taps into the outer gate\'s main power bus and watches the energy meter jump rhythmically. Every surge after the first two builds directly from the exact combined strength of the two pulses right before it.\n\n' +
      'Sgt. Knox holds a breach charge against the gate seam, waiting on your exact reading for step `n` before the current spikes again. Compute the `n`-th pulse value cleanly so Ghost-7 can time the breach window to the split second and crack open IronCore\'s outer firewall.\n\n' +
      '### Your Task\n\n' +
      'This sequence is the classic **Fibonacci sequence**, starting with `F(0) = 0` and `F(1) = 1`. For every integer `n > 1`, `F(n) = F(n - 1) + F(n - 2)`. Given a non-negative integer `n`, calculate and return `F(n)`.',
    inputFormat: 'A single non-negative integer `n`.',
    outputFormat: 'Return the integer value of `F(n)`.',
    examples: [
      { input: '4', output: '3', explanation: 'The sequence starts 0, 1, 1, 2, 3, so F(4) = F(3) + F(2) = 2 + 1 = 3.' },
      { input: '10', output: '55', explanation: 'Extending the sequence 0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55 gives F(10) = 55.' },
    ],
    constraints: ['0 <= n <= 35'],
    hints: [
      'Return n directly when n is 0 or 1, then build up to n in a simple loop.',
      'You only need two variables to keep track of the previous two numbers at each step.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-fib-s1', input: '4', expectedOutput: '3' },
      { id: 'tc-wf-fib-s2', input: '10', expectedOutput: '55' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-fib-h1', input: '0', expectedOutput: '0' },
      { id: 'tc-wf-fib-h2', input: '1', expectedOutput: '1' },
      { id: 'tc-wf-fib-h3', input: '20', expectedOutput: '6765' },
    ],
  },
  {
    id: 'wf-array-gcd',
    title: 'Beacon Extrema Sync (GCD of Array)',
    slug: 'wf-beacon-extrema-gcd',
    difficulty: 'Easy',
    problemRating: 980,
    complexityConstraint: '<= O(n)',
    category: 'Number Theory',
    tags: ['Array', 'Math', 'Number Theory'],
    timeLimitMs: 1500,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: { functionName: 'findGCD', params: [{ name: 'nums', type: 'int[]' }], returnType: 'int' },
    description:
      '### Field Scenario\n\n' +
      'Seconds after the mirror blast door groans open along the Northern Border Wall, a row of humming enemy relay towers lights up behind the concrete ridge. Lt. Aria pulls live readings from the border wire onto Ghost-7\'s terminal, warning that the towers span a wide gap from faint scout pings to roaring jammer blasts. Capt. Vance wants one shared base frequency to jam the entire cluster in a single burst.\n\n' +
      'Your console now holds an array `nums` listing every active tower reading detected along the wall. Pinpoint the weakest and strongest signals in `nums` and find their shared greatest common divisor so Sgt. Knox can lock our portable jammer before the border alarms trip.\n\n' +
      '### Your Task\n\n' +
      'You are given a non-empty array of positive integers `nums`. Find the **smallest** number and the **largest** number in `nums`, then return their **greatest common divisor (GCD)** — the largest positive whole number that divides both of them evenly with no remainder.',
    inputFormat: 'A non-empty array of positive integers `nums`.',
    outputFormat: 'Return a single positive integer: the greatest common divisor of the smallest and largest numbers in `nums`.',
    examples: [
      { input: '[2,5,6,9,10]', output: '2', explanation: 'The smallest number is 2 and the largest is 10. The largest number that divides both evenly is 2.' },
      { input: '[7,5,6,8,3]', output: '1', explanation: 'The smallest number is 3 and the largest is 8. Their only common divisor is 1.' },
    ],
    constraints: ['2 <= nums.length <= 1000', '1 <= nums[i] <= 1000'],
    hints: [
      'Loop through the array once to find both the minimum and maximum values.',
      'To find the GCD of two numbers a and b, repeatedly replace (a, b) with (b, a % b) until b becomes 0; the value left in a is the answer.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-agcd-s1', input: '[2,5,6,9,10]', expectedOutput: '2' },
      { id: 'tc-wf-agcd-s2', input: '[7,5,6,8,3]', expectedOutput: '1' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-agcd-h1', input: '[3,3]', expectedOutput: '3' },
      { id: 'tc-wf-agcd-h2', input: '[12,18,24,36]', expectedOutput: '12' },
    ],
  },
  {
    id: 'wf-kth-factor',
    title: 'Divisor Vault: The Kth Factor of N',
    slug: 'wf-divisor-extraction-kth-factor',
    difficulty: 'Medium',
    problemRating: 1180,
    complexityConstraint: '<= O(sqrt(n))',
    category: 'Number Theory',
    tags: ['Math', 'Number Theory'],
    timeLimitMs: 1500,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: {
      functionName: 'kthFactor',
      params: [
        { name: 'n', type: 'int' },
        { name: 'k', type: 'int' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Inside a reinforced guard room along the Northern Border Wall, Sgt. Knox pries open a steel wall panel and exposes a heavy mechanical vault dial. Viktor Kane\'s engineers tied the emergency override lock directly to the exact whole-number factors of a master security code `n`. Above the doorway, ceiling turret barrels click into standby, giving our squad only moments before they spin up.\n\n' +
      'Lt. Aria pulls two values off the vault plate onto Ghost-7\'s screen: the master code `n` and a target position `k`. Find the `k`-th smallest factor of `n` cleanly so Knox can twist the dial to the right notch and raid Kane\'s border supply cache.\n\n' +
      '### Your Task\n\n' +
      'A **factor** (or divisor) of `n` is any positive whole number `i` that divides `n` evenly with zero remainder (`n % i == 0`). Imagine listing every factor of `n` from smallest to largest using 1-based counting (1st, 2nd, 3rd, and so on). Return the `k`-th factor in that list, or return `-1` if `n` has fewer than `k` factors in total.',
    inputFormat: 'Two positive integers: `n` (the target number) and `k` (the 1-based position you want).',
    outputFormat: 'Return the `k`-th smallest factor of `n`, or `-1` if fewer than `k` factors exist.',
    examples: [
      { input: '12\n3', output: '3', explanation: 'The factors of 12 in order are [1, 2, 3, 4, 6, 12], so the 3rd factor is 3.' },
      { input: '4\n4', output: '-1', explanation: 'The factors of 4 are [1, 2, 4] — only 3 factors exist, so there is no 4th factor.' },
    ],
    constraints: ['1 <= k <= n <= 10^6'],
    hints: [
      'Factors always come in matching pairs (i and n / i) around the square root of n.',
      'Check numbers only up to sqrt(n): collect smaller factors in one list and their larger partner factors in another so you stay fast when n is large.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-kfac-s1', input: '12\n3', expectedOutput: '3' },
      { id: 'tc-wf-kfac-s2', input: '4\n4', expectedOutput: '-1' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-kfac-h1', input: '7\n2', expectedOutput: '7' },
      { id: 'tc-wf-kfac-h2', input: '1\n1', expectedOutput: '1' },
    ],
  },
  {
    id: 'wf-count-primes',
    title: 'Sector Sweep (Count Primes Strictly Less Than N)',
    slug: 'wf-count-primes-less-than-n',
    difficulty: 'Medium',
    problemRating: 1420,
    complexityConstraint: '< O(n^1.5)',
    category: 'Number Theory',
    tags: ['Number Theory', 'Math', 'Sieve'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: { functionName: 'countPrimes', params: [{ name: 'n', type: 'int' }], returnType: 'int' },
    description:
      '### Field Scenario\n\n' +
      'Full circle from our first clash at the Northern Border Wall, a fierce mountain blizzard batters the summit of Citadel Zero as the final missile countdown ticks overhead. Viktor Kane has scaled his favorite prime-frequency shield to staggering heights, hiding active Obsidian Eclipse control channels on every prime number below a massive cutoff `n`. Lt. Aria shouts over the howling wind that our squad needs an exact channel count before deploying the final jammer bank.\n\n' +
      'The cutoff integer `n` is now locked onto Ghost-7\'s glowing screen while red warning beacons strobe across the icy launch deck. Count every prime frequency strictly below `n` quickly enough to beat the shield lock and clear our squad\'s path toward Kane\'s command core.\n\n' +
      '### Your Task\n\n' +
      'A **prime number** is an integer greater than `1` that can only be divided evenly by `1` and itself (such as `2`, `3`, `5`, and `7`; note that `0` and `1` are not prime). Given a non-negative integer `n`, return the count of all prime numbers **strictly less than** `n` (do not count `n` itself even if `n` is prime).',
    inputFormat: 'A single non-negative integer `n`.',
    outputFormat: 'Return the number of primes strictly less than `n`.',
    examples: [
      { input: '10', output: '4', explanation: 'The prime numbers strictly less than 10 are 2, 3, 5, and 7 — a total of 4.' },
      { input: '0', output: '0', explanation: 'There are no prime numbers smaller than 0.' },
    ],
    constraints: ['0 <= n <= 5 * 10^5'],
    hints: [
      'Testing every number individually with trial division will be too slow when n reaches 500,000.',
      'Keep a boolean table from 0 to n - 1 marked true, and whenever you find a prime p, cross out all of its multiples starting at p * p.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-cp-s1', input: '10', expectedOutput: '4' },
      { id: 'tc-wf-cp-s2', input: '0', expectedOutput: '0' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-cp-h1', input: '2', expectedOutput: '0' },
      { id: 'tc-wf-cp-h2', input: '100', expectedOutput: '25' },
    ],
  },

  // VANGUARD ARRAYS & SCOUT HASHING (N02 - N03)
  {
    id: 'wf-max-subarray',
    title: 'Peak Burst Window (Maximum Subarray)',
    slug: 'wf-peak-burst-maximum-subarray',
    difficulty: 'Medium',
    problemRating: 1180,
    complexityConstraint: '<= O(n)',
    category: 'Arrays',
    tags: ['Array', 'Prefix Sum'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: { functionName: 'maxSubArray', params: [{ name: 'nums', type: 'int[]' }], returnType: 'int' },
    description:
      '### Field Scenario\n\n' +
      'With the Obsidian Border Seal shattered behind them, Ghost-7\'s squad drops down a rusted ladder into the flickering hallways of Bunker One. Emergency red bulbs pulse over puddles on the concrete floor as wall monitors flash erratic minute-by-minute power and radiation readings. Positive spikes show hidden generators kicking in, while negative drops mark sudden coolant drains across the bunker grid.\n\n' +
      'Sgt. Knox feeds the full sequence of readings into your terminal as an integer array `nums`, trying to pinpoint where Kane\'s crew is drawing maximum energy. Find the strongest unbroken surge window in `nums` so Capt. Vance can trace the power draw straight to Bunker One\'s core.\n\n' +
      '### Your Task\n\n' +
      'You are given a non-empty integer array `nums`. A **subarray** is a continuous slice of one or more elements sitting side by side in their original order with no gaps. Find the non-empty subarray with the largest possible total sum, and return that sum. Even if every number in `nums` is negative, you must pick at least one element.',
    inputFormat: 'A non-empty integer array `nums` (may contain negative numbers, zeros, and positives).',
    outputFormat: 'Return a single integer: the largest sum of any non-empty continuous subarray.',
    examples: [
      { input: '[-2,1,-3,4,-1,2,1,-5,4]', output: '6', explanation: 'The continuous slice [4, -1, 2, 1] adds up to 6, which beats every other subarray.' },
      { input: '[1]', output: '1', explanation: 'There is only one element, so the maximum subarray is [1] with a sum of 1.' },
    ],
    constraints: ['1 <= nums.length <= 10^5'],
    hints: [
      'Scan left to right while tracking the best subarray sum that ends at your current position.',
      'Whenever adding the previous running total hurts you (makes it smaller than starting fresh at the current number), reset your running total to the current number.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-ms-s1', input: '[-2,1,-3,4,-1,2,1,-5,4]', expectedOutput: '6' },
      { id: 'tc-wf-ms-s2', input: '[1]', expectedOutput: '1' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-ms-h1', input: '[-5,-2,-9]', expectedOutput: '-2' },
      { id: 'tc-wf-ms-h2', input: '[5,4,-1,7,8]', expectedOutput: '23' },
    ],
  },
  {
    id: 'wf-prod-except-self',
    title: 'Supply Exclusion Vector (Product Except Self)',
    slug: 'wf-supply-exclusion-product-except-self',
    difficulty: 'Medium',
    problemRating: 1320,
    complexityConstraint: '<= O(n)',
    category: 'Arrays',
    tags: ['Array', 'Prefix Product'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: { functionName: 'productExceptSelf', params: [{ name: 'nums', type: 'int[]' }], returnType: 'int[]' },
    description:
      '### Field Scenario\n\n' +
      'Deeper inside Bunker One, a row of linked ceiling turrets and backup generators hums loudly down a concrete corridor. Sgt. Knox wants to cut power to one unit at a time so our squad can dart past the kill zone without triggering a full blackout. Worse yet, Lt. Aria discovers Kane wired a tamper trip inside the bunker computer that slams every blast door shut if any division instruction runs.\n\n' +
      'The array `nums` on Ghost-7\'s screen lists the output reading of every station standing along the hall. Calculate the combined multiplied output of all other stations for every position `i` without using division, letting Knox spoof the turret sensors and open a safe path forward.\n\n' +
      '### Your Task\n\n' +
      'Given an integer array `nums`, return a new array `answer` of the same length where `answer[i]` equals the product of every element in `nums` **except** `nums[i]`. You must solve this **without using division**, and your solution should handle zeros and negative numbers cleanly.',
    inputFormat: 'An integer array `nums` of length at least 2.',
    outputFormat: 'Return an integer array where index `i` holds the product of all elements in `nums` except `nums[i]`.',
    examples: [
      { input: '[1,2,3,4]', output: '[24,12,8,6]', explanation: 'Skipping index 0 gives 2*3*4 = 24; skipping index 1 gives 1*3*4 = 12; skipping index 2 gives 1*2*4 = 8; skipping index 3 gives 1*2*3 = 6.' },
      { input: '[-1,1,0,-3,3]', output: '[0,0,9,0,0]', explanation: 'Every position except index 2 multiplies by the 0 and becomes 0. Skipping the 0 gives (-1)*1*(-3)*3 = 9.' },
    ],
    constraints: ['2 <= nums.length <= 10^5'],
    hints: [
      'For any index i, the product of all other numbers is (product of everything to the left of i) times (product of everything to the right of i).',
      'Make one pass from left to right to store left products in your output array, then a second pass from right to left to multiply in the right products.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-pes-s1', input: '[1,2,3,4]', expectedOutput: '[24,12,8,6]' },
      { id: 'tc-wf-pes-s2', input: '[-1,1,0,-3,3]', expectedOutput: '[0,0,9,0,0]' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-pes-h1', input: '[0,0,5]', expectedOutput: '[0,0,0]' },
      { id: 'tc-wf-pes-h2', input: '[2,3,4,5]', expectedOutput: '[60,40,30,24]' },
    ],
  },
  {
    id: 'wf-subarray-sum-k',
    title: 'Signal Target Count (Subarray Sum Equals K)',
    slug: 'wf-signal-target-subarray-sum-k',
    difficulty: 'Medium',
    problemRating: 1420,
    complexityConstraint: '< O(n^2)',
    category: 'Arrays',
    tags: ['Array', 'Hash Table', 'Prefix Sum'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'subarraySum',
      params: [
        { name: 'nums', type: 'int[]' },
        { name: 'k', type: 'int' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Sifting through shredded supply logs and smoking server racks in Bunker One\'s comms room, Lt. Aria hooks into an active enemy power monitor. Every time a continuous stretch of power fluctuations adds up to an exact trigger value `k`, a launch hatch outside rattles open and sends another Obsidian Eclipse scout drone into the valley. Capt. Vance needs to know exactly how many launch triggers are sitting inside this latest broadcast.\n\n' +
      'An integer array `nums` packed with positive surges, zero lulls, and negative drops just landed on Ghost-7\'s terminal alongside the target trigger `k`. Count every non-empty continuous slice summing to `k` so our team can predict the drone waves before stepping back outside.\n\n' +
      '### Your Task\n\n' +
      'You are given an integer array `nums` (which may contain negative numbers, zeros, and positives) and a target integer `k`. Count how many **non-empty continuous subarrays** (side-by-side elements with no gaps) have a sum equal to `k`. Two subarrays at different start or end positions are counted separately even if they contain the same values.',
    inputFormat: 'An integer array `nums` and a target integer `k`.',
    outputFormat: 'Return the total count of continuous subarrays whose sum equals `k`.',
    examples: [
      { input: '[1,1,1]\n2', output: '2', explanation: 'Two continuous slices add up to 2: [1, 1] at indices 0..1 and [1, 1] at indices 1..2.' },
      { input: '[1,2,3]\n3', output: '2', explanation: 'Both [1, 2] and [3] add up to 3, giving 2 matching subarrays.' },
    ],
    constraints: ['1 <= nums.length <= 2 * 10^4'],
    hints: [
      'Track the running sum from index 0 and use a hash map to remember how many times each running sum has appeared so far.',
      'At each step, add the saved count of (runningSum - k) to your answer. Start the map with running sum 0 seen 1 time so subarrays beginning at index 0 are counted.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-ssk-s1', input: '[1,1,1]\n2', expectedOutput: '2' },
      { id: 'tc-wf-ssk-s2', input: '[1,2,3]\n3', expectedOutput: '2' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-ssk-h1', input: '[1,-1,0]\n0', expectedOutput: '3' },
      { id: 'tc-wf-ssk-h2', input: '[-1,-1,1]\n0', expectedOutput: '1' },
    ],
  },
  {
    id: 'wf-longest-consec-seq',
    title: 'Radar Timestamp Chain',
    slug: 'wf-radar-timestamp-streak',
    difficulty: 'Medium',
    problemRating: 1440,
    complexityConstraint: '<= O(n)',
    category: 'Hashing & Prefix',
    tags: ['Hash Table', 'Array'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'longestConsecutive',
      params: [{ name: 'timestamps', type: 'int[]' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'With Bunker One\'s power tap exposed, Lt. Aria pulls a scrambled intercept dump off the archive terminal. Enemy radar timestamps landed out of order with repeated echoes and missing gaps.\n\n' +
      'Sgt. Knox tracks Viktor Kane\'s lockout timer ticking toward Red Dam. Reconstruct the longest unbroken consecutive streak in one fast pass so Capt. Vance can pin down the patrol window.\n\n' +
      '### Your Task\n\n' +
      'You are given an unsorted integer array `timestamps` (which may be empty, contain duplicates, or include negative values). Find and return the length of the longest sequence of **consecutive integers** (`x, x + 1, x + 2, ...`) whose values all appear anywhere in `timestamps`.\n\n' +
      'The matching values do **not** need to sit next to each other in `timestamps`, duplicate entries do not add extra length, and an empty array returns `0`. Aim for `O(n)` time (`O(n log n)` sorting is slower than needed).',
    inputFormat: 'An unsorted integer array `timestamps` (may be empty or contain duplicates).',
    outputFormat: 'Return the length of the longest consecutive integer sequence.',
    examples: [
      {
        input: '[100,4,200,1,3,2]',
        output: '4',
        explanation: 'The values 1, 2, 3, and 4 form a consecutive chain of length 4.',
      },
      {
        input: '[0,3,7,2,5,8,4,6,0,1]',
        output: '9',
        explanation: 'The values 0 through 8 all appear in the log, forming a consecutive chain of length 9.',
      },
    ],
    constraints: ['0 <= timestamps.length <= 10^5', '-10^9 <= timestamps[i] <= 10^9'],
    hints: [
      'Load every timestamp into a hash set so membership checks run in O(1) average time without sorting.',
      'Only start counting upward from a value t when (t - 1) is NOT in the set—this guarantees each consecutive chain is walked at most once, achieving O(n) total time.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-lcsq-s1', input: '[100,4,200,1,3,2]', expectedOutput: '4' },
      { id: 'tc-wf-lcsq-s2', input: '[0,3,7,2,5,8,4,6,0,1]', expectedOutput: '9' },
      { id: 'tc-wf-lcsq-s3', input: '[]', expectedOutput: '0' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-lcsq-h1', input: '[-3,-2,-1,0,1,50,51]', expectedOutput: '5' },
      { id: 'tc-wf-lcsq-h2', input: '[9,9,9,9]', expectedOutput: '1' },
      { id: 'tc-wf-lcsq-h3', input: '[10,30,20,40]', expectedOutput: '1' },
      { id: 'tc-wf-lcsq-h4', input: '[12,11,10,14,13,15,2,1,3,16,17]', expectedOutput: '8' },
    ],
  },
  {
    id: 'wf-majority-elem',
    title: 'Command Consensus (Majority Element)',
    slug: 'wf-command-consensus-majority-element',
    difficulty: 'Easy',
    problemRating: 960,
    complexityConstraint: '<= O(n)',
    category: 'Arrays',
    tags: ['Array', 'Counting'],
    timeLimitMs: 1500,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: { functionName: 'majorityElement', params: [{ name: 'nums', type: 'int[]' }], returnType: 'int' },
    description:
      '### Field Scenario\n\n' +
      'Smoke drifts across Bunker One\'s central security desk as Ghost-7 plugs into a bank of flickering wall receivers. Half the gauges are rattling with decoy numbers injected by Kane\'s retreating guards, trying to bury the bunker\'s true override code in noise. Capt. Vance leans over the console and confirms one ironclad rule from IronHorizon intel: the real control channel still commands strictly more than half of every active receiver.\n\n' +
      'The noisy array `nums` of reported channel IDs is streaming directly onto your screen while footsteps echo from the upper stairwell. Identify the single majority channel ID fast so Lt. Aria can hijack Bunker One\'s receiver deck before reinforcements arrive.\n\n' +
      '### Your Task\n\n' +
      'Given an array of integers `nums` of length `n`, return the **majority element** — the number that appears **strictly more than** `floor(n / 2)` times (more than half of `n`, rounded down; for example, in a 3-item list it must appear at least 2 times). Every test case is guaranteed to contain a valid majority element.',
    inputFormat: 'A non-empty integer array `nums` guaranteed to contain a majority element.',
    outputFormat: 'Return the integer that appears more than half the time in `nums`.',
    examples: [
      { input: '[3,2,3]', output: '3', explanation: 'Length is 3 (half rounded down is 1). The number 3 appears 2 times, which is more than 1.' },
      { input: '[2,2,1,1,1,2,2]', output: '2', explanation: 'Length is 7 (half rounded down is 3). The number 2 appears 4 times, making it the majority.' },
    ],
    constraints: ['1 <= nums.length <= 5 * 10^4'],
    hints: [
      'If you cancel out pairs of different numbers, the true majority value is always left standing at the end.',
      'Keep a candidate value and a counter: add 1 when the current number matches the candidate, subtract 1 otherwise, and switch candidates whenever the counter reaches 0.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-maj-s1', input: '[3,2,3]', expectedOutput: '3' },
      { id: 'tc-wf-maj-s2', input: '[2,2,1,1,1,2,2]', expectedOutput: '2' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-maj-h1', input: '[9]', expectedOutput: '9' },
      { id: 'tc-wf-maj-h2', input: '[5,5,5,1,2]', expectedOutput: '5' },
    ],
  },

  // STRIKER TWO POINTERS & TRACKER SLIDING WINDOW (N04 - N05)
  {
    id: 'wf-valid-palindrome',
    title: 'Intercept Cleanse (Valid Palindrome)',
    slug: 'wf-intercept-cleanse-valid-palindrome',
    difficulty: 'Easy',
    problemRating: 950,
    complexityConstraint: '<= O(n)',
    category: 'Strings',
    tags: ['String', 'Two Pointers'],
    timeLimitMs: 1500,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: { functionName: 'isValidPalindrome', params: [{ name: 's', type: 'string' }], returnType: 'boolean' },
    description:
      '### Field Scenario\n\n' +
      'Leaving Bunker One behind with the route map to Red Dam, the squad races through driving rain onto the concrete catwalk above the rushing spillway. Static crackles over our headsets as Lt. Aria pulls a messy control header straight off Kane\'s dam radio. Enemy interference stuffed the text with random spaces, stray punctuation, and scrambled capitalization to hide whether the command is genuine.\n\n' +
      'That raw string `s` is now glowing on Ghost-7\'s rain-streaked terminal while flood alarms echo across the canyon. Strip out everything except letters and digits, ignore uppercase versus lowercase, and check whether the clean message reads the same forward and backward so Vance knows which dam signals to trust.\n\n' +
      '### Your Task\n\n' +
      'Given a string `s`, ignore every character that is **not** a letter (`a-z`, `A-Z`) or a digit (`0-9`), and treat uppercase and lowercase letters as identical. Return `true` if the cleaned-up string is a **palindrome** (reads the same forward and backward), or `false` otherwise. An empty cleaned string (such as `" "`) counts as a valid palindrome.',
    inputFormat: 'A single string `s` that may contain letters, digits, spaces, and symbols.',
    outputFormat: 'Return `true` if the cleaned string is a palindrome, or `false` otherwise.',
    examples: [
      { input: 'A man, a plan, a canal: Panama', output: 'true', explanation: 'Removing spaces and punctuation and lowercasing gives "amanaplanacanalpanama", which reads the same forward and backward.' },
      { input: 'race a car', output: 'false', explanation: 'After removing spaces it becomes "raceacar", which is not the same as its reverse "racaecar".' },
    ],
    constraints: ['1 <= s.length <= 10^5'],
    hints: [
      'Place one pointer at the start of the string and another at the end, moving them inward toward each other.',
      'Skip over any character that is not a letter or digit, then compare the lowercase versions of the two remaining characters.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-vpal-s1', input: 'A man, a plan, a canal: Panama', expectedOutput: 'true' },
      { id: 'tc-wf-vpal-s2', input: 'race a car', expectedOutput: 'false' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-vpal-h1', input: ' ', expectedOutput: 'true' },
      { id: 'tc-wf-vpal-h2', input: '0P', expectedOutput: 'false' },
    ],
  },
  {
    id: 'wf-container-water',
    title: 'Reservoir Capacity (Container With Most Water)',
    slug: 'wf-reservoir-capacity-most-water',
    difficulty: 'Medium',
    problemRating: 1350,
    complexityConstraint: '< O(n^2)',
    category: 'Arrays',
    tags: ['Array', 'Two Pointers'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: { functionName: 'maxArea', params: [{ name: 'height', type: 'int[]' }], returnType: 'int' },
    description:
      '### Field Scenario\n\n' +
      'A muffled explosion rocks the upper sluice gate of Red Dam, sending a brown wall of storm water pouring down toward our forward staging tunnel. Sgt. Knox sprints along a row of upright concrete barrier walls jutting from the spillway floor, waving his flashlight through the spray. By sealing just two of those vertical walls into a catch basin, our squad can trap the torrent before it washes away our comm gear.\n\n' +
      'The array `height` on Ghost-7\'s screen gives the exact height of each wall from left to right along the flooded deck. Pick the two walls that hold the greatest possible volume of water between them so Knox can drop the steel side gates right now.\n\n' +
      '### Your Task\n\n' +
      'You are given an array `height` where `height[i]` is the height of the vertical wall at 0-based position `i`. Choose two walls at indices `i` and `j` (`i < j`). The horizontal width between them is `j - i`, and the water level cannot rise above the **shorter** wall, so the container holds `(j - i) * min(height[i], height[j])` units of water. Return the **maximum** amount of water any two walls can hold.',
    inputFormat: 'An array of non-negative integers `height` giving the heights of the walls from left to right.',
    outputFormat: 'Return a single integer: the maximum water area any pair of walls can hold.',
    examples: [
      { input: '[1,8,6,2,5,4,8,3,7]', output: '49', explanation: 'Choosing height 8 (index 1) and height 7 (index 8) gives width 8 - 1 = 7 and water height min(8, 7) = 7, holding 7 * 7 = 49.' },
      { input: '[1,1]', output: '1', explanation: 'The only two walls are 1 unit apart and height 1 each, holding 1 * 1 = 1.' },
    ],
    constraints: ['2 <= height.length <= 10^5'],
    hints: [
      'Start with one pointer at the far left wall and another at the far right wall to begin with the largest possible width.',
      'To find a bigger area as the width shrinks, always move the pointer sitting on the shorter wall inward.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-cwat-s1', input: '[1,8,6,2,5,4,8,3,7]', expectedOutput: '49' },
      { id: 'tc-wf-cwat-s2', input: '[1,1]', expectedOutput: '1' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-cwat-h1', input: '[4,3,2,1,4]', expectedOutput: '16' },
      { id: 'tc-wf-cwat-h2', input: '[1,2,1]', expectedOutput: '2' },
    ],
  },
  {
    id: 'wf-sort-colors',
    title: 'Tri-Code Separation (3-Way Partition)',
    slug: 'wf-tri-code-separation-sort-colors',
    difficulty: 'Medium',
    problemRating: 1220,
    complexityConstraint: '<= O(n)',
    category: 'Arrays',
    tags: ['Array', 'Sorting'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: { functionName: 'sortColors', params: [{ name: 'nums', type: 'int[]' }], returnType: 'int[]' },
    description:
      '### Field Scenario\n\n' +
      'With the floodwaters diverted safely into Red Dam\'s lower basin, the emergency control board blinks wildly with mixed priority codes from the storm. Green (`0`), yellow (`1`), and red (`2`) alert tags — matching medical packs, rations, and heavy breach tools stacked on the staging deck — arrived completely scrambled after Kane\'s blast. Capt. Vance wants the board lined up from lowest code to highest before the backup power grid kicks over.\n\n' +
      'An integer array `nums` filled only with `0`s, `1`s, and `2`s just appeared on Ghost-7\'s terminal while Sgt. Knox guides the forklift crew outside. Group every `0` first, followed by every `1`, followed by every `2`, so the dam\'s supply deck clears without a single stalled crate.\n\n' +
      '### Your Task\n\n' +
      'Given an array `nums` that contains only the integers `0`, `1`, and `2`, rearrange the elements so that every `0` comes first, followed by every `1`, followed by every `2`, and return the resulting array.',
    inputFormat: 'An integer array `nums` containing only the values `0`, `1`, and `2`.',
    outputFormat: 'Return the sorted array with all `0`s first, then all `1`s, then all `2`s.',
    examples: [
      { input: '[2,0,2,1,1,0]', output: '[0,0,1,1,2,2]', explanation: 'Grouping all 0s first, then all 1s, then all 2s turns [2, 0, 2, 1, 1, 0] into [0, 0, 1, 1, 2, 2].' },
    ],
    constraints: ['1 <= nums.length <= 10^4'],
    hints: [
      'Use three pointers (low, mid, high) to keep 0s on the left, 1s in the middle, and 2s on the right in a single pass.',
      'Alternatively, since there are only three possible values, you can also count how many 0s, 1s, and 2s appear and rebuild the array in linear time.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-col-s1', input: '[2,0,2,1,1,0]', expectedOutput: '[0,0,1,1,2,2]' },
      { id: 'tc-wf-col-s2', input: '[2,0,1]', expectedOutput: '[0,1,2]' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-col-h1', input: '[1]', expectedOutput: '[1]' },
      { id: 'tc-wf-col-h2', input: '[2,2,0,0,1]', expectedOutput: '[0,0,1,2,2]' },
    ],
  },
  {
    id: 'wf-sliding-window-max',
    title: 'Horizon Telemetry Max (Sliding Window Maximum)',
    slug: 'wf-horizon-telemetry-sliding-window-max',
    difficulty: 'Hard',
    problemRating: 1740,
    complexityConstraint: '< O(n^2)',
    category: 'Queues',
    tags: ['Queue', 'Sliding Window', 'Monotonic'],
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'maxSlidingWindow',
      params: [
        { name: 'nums', type: 'int[]' },
        { name: 'k', type: 'int' },
      ],
      returnType: 'int[]',
    },
    description:
      '### Field Scenario\n\n' +
      'Climbing past Red Dam onto mist-covered Watchtower Ridge, the squad links radios with Sentinel\'s artillery team for a coordinated ridge sweep. One of Lt. Aria\'s recon drones glides steadily over a long line of Obsidian Eclipse radar checkpoints stretching across the cliffs, viewing exactly `k` neighboring checkpoints inside its camera frame at once. Every time the drone shifts forward by one post, Capt. Vance needs the single hottest threat reading visible on screen.\n\n' +
      'The drone feed streams onto Ghost-7\'s console as an integer array `nums` alongside the frame width `k`. Report the maximum reading inside every consecutive `k`-checkpoint view so our artillery spotters stay locked onto the strongest jammer peak across the entire ridge.\n\n' +
      '### Your Task\n\n' +
      'You are given an integer array `nums` and a window width `k` (`1 <= k <= nums.length`). Imagine a frame of size `k` starting over indices `0` through `k - 1` and sliding right one step at a time until it reaches the end of `nums`. Return an array containing the **maximum** number inside each window position (your result will have length `nums.length - k + 1`).',
    inputFormat: 'An integer array `nums` and an integer window size `k`.',
    outputFormat: 'Return an integer array of length `nums.length - k + 1` holding the largest value in each `k`-element window.',
    examples: [
      {
        input: '[1,3,-1,-3,5,3,6,7]\n3',
        output: '[3,3,5,5,6,7]',
        explanation: 'The 3-element windows are [1,3,-1] -> 3, [3,-1,-3] -> 3, [-1,-3,5] -> 5, [-3,5,3] -> 5, [5,3,6] -> 6, and [3,6,7] -> 7.',
      },
    ],
    constraints: ['1 <= k <= nums.length <= 10^5'],
    hints: [
      'Use a double-ended queue (deque) holding array indices whose values stay in decreasing order from front to back.',
      'Remove the front index once it falls out of the k-element window, and remove smaller values from the back because a newer larger number makes them useless.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-swm-s1', input: '[1,3,-1,-3,5,3,6,7]\n3', expectedOutput: '[3,3,5,5,6,7]' },
      { id: 'tc-wf-swm-s2', input: '[1]\n1', expectedOutput: '[1]' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-swm-h1', input: '[9,8,7,6,5]\n2', expectedOutput: '[9,8,7,6]' },
    ],
  },

  // SENTINEL STACKS & MONOTONIC (N06)
  {
    id: 'wf-daily-temps',
    title: 'Thermal Spike Horizon (Daily Temperatures)',
    slug: 'wf-thermal-spike-daily-temperatures',
    difficulty: 'Medium',
    problemRating: 1380,
    complexityConstraint: '< O(n^2)',
    category: 'Stacks',
    tags: ['Stack', 'Array'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: { functionName: 'dailyTemperatures', params: [{ name: 'temperatures', type: 'int[]' }], returnType: 'int[]' },
    description:
      '### Field Scenario\n\n' +
      'Inside the border artillery bunker past Watchtower Ridge, emergency vents hiss hot steam across the jammed weapon-control deck. Sgt. Knox taps a cracked pressure gauge and warns that Viktor Kane\'s buried power engines beneath the northern ridge are running hotter every few days while our cooling pipes fail. Command needs a clear forecast showing how soon each day\'s heat reading gets topped by an even hotter spike.\n\n' +
      'Lt. Aria dumps the bunker\'s daily sensor log onto Ghost-7\'s screen as an integer array `temperatures`. For every day on record, calculate how many days must pass before a strictly warmer reading arrives so Knox can brace the reactor seals before they blow.\n\n' +
      '### Your Task\n\n' +
      'You are given an integer array `temperatures`, where `temperatures[i]` is the reading on day `i`. Return an array `answer` of the same length where `answer[i]` is the number of days you must wait after day `i` until the first day with a **strictly warmer** reading (`temperatures[j] > temperatures[i]` with `j > i`). If no later day is strictly warmer, set `answer[i]` to `0`.',
    inputFormat: 'An integer array `temperatures` representing daily temperature readings.',
    outputFormat: 'Return an integer array where index `i` is the number of days until a strictly warmer day, or `0` if none exists.',
    examples: [
      {
        input: '[73,74,75,71,69,72,76,73]',
        output: '[1,1,4,2,1,1,0,0]',
        explanation: 'Day 0 (73) waits 1 day for 74; day 2 (75) waits 4 days for day 6 (76); days 6 (76) and 7 (73) have no warmer day ahead, so both get 0.',
      },
    ],
    constraints: ['1 <= temperatures.length <= 10^5'],
    hints: [
      'Keep a stack of day indices that have not seen a warmer day yet.',
      'Whenever the current day is warmer than the day at the top of the stack, pop that older day and record the index gap as its wait time.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-dt-s1', input: '[73,74,75,71,69,72,76,73]', expectedOutput: '[1,1,4,2,1,1,0,0]' },
      { id: 'tc-wf-dt-s2', input: '[30,40,50,60]', expectedOutput: '[1,1,1,0]' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-dt-h1', input: '[90,80,70]', expectedOutput: '[0,0,0]' },
    ],
  },
  {
    id: 'wf-eval-rpn',
    title: 'Postfix Ordnance (Evaluate Reverse Polish Notation)',
    slug: 'wf-postfix-ordnance-eval-rpn',
    difficulty: 'Medium',
    problemRating: 1340,
    complexityConstraint: '<= O(n)',
    category: 'Stacks',
    tags: ['Stack', 'Math'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: { functionName: 'evalRPN', params: [{ name: 'tokens', type: 'string[]' }], returnType: 'int' },
    description:
      '### Field Scenario\n\n' +
      'Moments after sealing the reactor airlocks on the artillery bunker\'s weapon deck, Lt. Aria pries open a scorched fire-control console left behind by Obsidian Eclipse. Instead of standard math brackets, Kane\'s legacy defense firmware feeds instructions where two whole numbers arrive first and the math symbol follows right behind them. One bad calculation will jam the heavy turret barrel straight in front of our exit corridor.\n\n' +
      'A sequence of strings `tokens` streams down Ghost-7\'s terminal, mixing integer operands with `+`, `-`, `*`, and `/` commands. Evaluate the entire expression cleanly and return the final whole-number setting before the console locks out our override.\n\n' +
      '### Your Task\n\n' +
      'You are given an array of strings `tokens` forming a valid **Reverse Polish Notation (postfix)** expression using whole numbers and the operators `+`, `-`, `*`, and `/`. Reading left to right, each operator applies to the **two most recent numbers** in order (`first operator second`, which matters for `-` and `/`), replacing them with the result.\n\n' +
      'For division (`/`), always round the result **toward zero** (for example, `13 / 5 = 2` and `-7 / 2 = -3`). Return the single integer value left at the end.',
    inputFormat: 'An array of strings `tokens` containing integer strings and operators `"+"`, `"-"`, `"*"`, `"/"`.',
    outputFormat: 'Return the final integer value of the expression.',
    examples: [
      { input: '["2","1","+","3","*"]', output: '9', explanation: 'First compute 2 + 1 = 3, then compute 3 * 3 = 9.' },
      { input: '["4","13","5","/","+"]', output: '6', explanation: 'First compute 13 / 5 = 2 (rounded toward zero), then compute 4 + 2 = 6.' },
    ],
    constraints: ['1 <= tokens.length <= 10^4'],
    hints: [
      'Push numbers onto a stack; when you see an operator, pop the top two numbers (right operand first, then left operand), apply the operator, and push the result back.',
      'For negative division in JavaScript or Python, avoid floor division (which rounds toward negative infinity) — use Math.trunc(a / b) in JS or int(a / b) in Python to round toward zero.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-rpn-s1', input: '["2","1","+","3","*"]', expectedOutput: '9' },
      { id: 'tc-wf-rpn-s2', input: '["4","13","5","/","+"]', expectedOutput: '6' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-rpn-h1', input: '["10","6","9","3","+","-11","*","/","*","17","+","5","+"]', expectedOutput: '22' },
    ],
  },

  // COURIER LINKED LISTS (N07)
  {
    id: 'wf-merge-two-lists',
    title: 'Convoy Splice (Merge Two Sorted Lists)',
    slug: 'wf-convoy-splice-merge-two-lists',
    difficulty: 'Easy',
    problemRating: 1020,
    complexityConstraint: '<= O(n + m)',
    category: 'Linked Lists',
    tags: ['Linked List'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'linked_list',
    functionSignature: {
      functionName: 'mergeTwoLists',
      params: [
        { name: 'list1', type: 'ListNode' },
        { name: 'list2', type: 'ListNode' },
      ],
      returnType: 'ListNode',
    },
    description:
      '### Field Scenario\n\n' +
      'Dropping through a floor hatch beneath the artillery deck, the squad steps into the damp, echoing fiber-optic maintenance tunnels running under the border ridge. At a tight concrete junction box, Sgt. Knox shines his headlamp across two intact supply-convoy relay lines converging onto one dark cable duct. Both chains already have their checkpoints lined up neatly from smallest ID to largest, but the tunnel switch only carries one line forward.\n\n' +
      'Ghost-7\'s terminal links directly to the heads of both chains, `list1` and `list2`, while distant footsteps echo behind us. Splice every node from both sorted lists into one clean ascending chain so allied logistics reach our forward units without a dropped packet.\n\n' +
      '### Your Task\n\n' +
      'You are given the heads of two sorted **singly linked lists**, `list1` and `list2`, whose values are ordered from smallest to largest (duplicates allowed). Merge all nodes from both lists into one sorted linked list ordered from smallest to largest, and return its head node. Either or both input lists may be empty.',
    inputFormat: 'Two sorted singly linked lists `list1` and `list2` (either or both may be empty).',
    outputFormat: 'Return the head of the combined sorted linked list.',
    examples: [
      {
        input: '[1,2,4]\n[1,3,4]',
        output: '[1,1,2,3,4,4]',
        explanation: 'Repeatedly taking the smaller front value merges [1, 2, 4] and [1, 3, 4] into [1, 1, 2, 3, 4, 4].',
      },
    ],
    constraints: ['0 <= nodes <= 100'],
    hints: [
      'Start with a placeholder head node and a tail pointer so you can cleanly attach the next smaller node at every step.',
      'Once one list reaches null, connect the rest of the other list directly to your tail.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-m2l-s1', input: '[1,2,4]\n[1,3,4]', expectedOutput: '[1,1,2,3,4,4]' },
      { id: 'tc-wf-m2l-s2', input: '[]\n[0]', expectedOutput: '[0]' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-m2l-h1', input: '[]\n[]', expectedOutput: '[]' },
    ],
  },
  {
    id: 'wf-merge-k-lists',
    title: 'Multi-Convoy Synchronizer (Merge k Sorted Lists)',
    slug: 'wf-multi-convoy-merge-k-sorted-lists',
    difficulty: 'Hard',
    problemRating: 1880,
    complexityConstraint: '< O(n^2)',
    category: 'Heaps & Linked Lists',
    tags: ['Linked List', 'Heap', 'Divide & Conquer'],
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: { functionName: 'mergeKLists', params: [{ name: 'lists', type: 'int[][]' }], returnType: 'int[]' },
    description:
      '### Field Scenario\n\n' +
      'Deeper inside the dark fiber-optic switching hub, warning lamps flash blue as a joint sync channel opens with Gunner\'s subterranean battery crew. Suddenly, `k` separate scout and supply routes push their already-sorted arrival logs into IronHorizon HQ at the exact same moment. Capt. Vance leans over the flickering switchboard: if those overlapping feeds are not woven into one master timeline fast, supply trucks will collide in the pitch-black tunnels.\n\n' +
      'A 2D array `lists` holding all `k` sorted integer streams just filled Ghost-7\'s screen. Combine every single number across all `k` routes into one cleanly sorted 1D array so our underground logistics network stays moving under enemy pressure.\n\n' +
      '### Your Task\n\n' +
      'You are given a 2D array `lists` containing `k` sorted integer arrays (each already sorted from smallest to largest, and any of them — or `lists` itself — may be empty). Merge every number from all `k` arrays into a single sorted 1D array (smallest to largest, keeping duplicates) and return it.\n\n' +
      '*(Joint Operation: unlocks once you clear Sector N17 on the campaign map.)*',
    inputFormat: 'A 2D array `lists` containing `k` sorted integer arrays.',
    outputFormat: 'Return a single 1D array with all elements sorted from smallest to largest.',
    examples: [
      {
        input: '[[1,4,5],[1,3,4],[2,6]]',
        output: '[1,1,2,3,4,4,5,6]',
        explanation: 'Merging [1, 4, 5], [1, 3, 4], and [2, 6] together in ascending order yields [1, 1, 2, 3, 4, 4, 5, 6].',
      },
    ],
    constraints: ['0 <= k <= 10^4', 'Total elements <= 10^4'],
    hints: [
      'A min-heap holding the current front item of each non-empty list lets you always pull the next smallest number quickly.',
      'Alternatively, merge the lists in pairs round after round until only one combined sorted list remains.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-mkl-s1', input: '[[1,4,5],[1,3,4],[2,6]]', expectedOutput: '[1,1,2,3,4,4,5,6]' },
      { id: 'tc-wf-mkl-s2', input: '[]', expectedOutput: '[]' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-mkl-h1', input: '[[],[1],[2,3]]', expectedOutput: '[1,2,3]' },
    ],
  },
  {
    id: 'wf-linked-list-cycle',
    title: 'Endless Relay Loop',
    slug: 'wf-relay-loop-cycle-detection',
    difficulty: 'Easy',
    problemRating: 1140,
    complexityConstraint: '<= O(n)',
    category: 'Linked Lists',
    tags: ['Linked List', 'Two Pointers'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'linked_list',
    functionSignature: {
      functionName: 'hasCycle',
      params: [{ name: 'head', type: 'ListNode' }],
      returnType: 'boolean',
    },
    driverCode: {
      javascript: `function ListNode(val, next) { this.val = (val === undefined ? 0 : val); this.next = (next === undefined ? null : next); }

{{USER_CODE}}

;(function __crRun() {
  const fs = require('fs');
  const __raw = fs.readFileSync(0, 'utf8');
  const __lines = __raw.replace(/\\r\\n/g, '\\n').replace(/\\r/g, '\\n').split('\\n');
  while (__lines.length > 0 && __lines[__lines.length - 1] === '') __lines.pop();
  let __li = 0;
  function __nextNonEmpty() {
    while (__li < __lines.length && __lines[__li].trim() === '') __li++;
    return __li < __lines.length ? __lines[__li++].trim() : '';
  }

  const first = __nextNonEmpty();
  let vals = [];
  if (first && first !== '0' && first !== '[]') {
    if (first.startsWith('[')) {
      vals = JSON.parse(first).map(Number);
    } else {
      const count = parseInt(first, 10);
      if (Number.isFinite(count) && count > 0) {
        const tokens = [];
        while (tokens.length < count && __li < __lines.length) {
          tokens.push(...__lines[__li++].trim().split(/[\\s,]+/).filter(Boolean));
        }
        vals = tokens.slice(0, count).map(Number);
      }
    }
  }
  const posRaw = __nextNonEmpty();
  const pos = posRaw !== '' ? parseInt(posRaw, 10) : -1;

  const nodes = vals.map((v) => new ListNode(v));
  for (let i = 0; i + 1 < nodes.length; i++) nodes[i].next = nodes[i + 1];
  if (nodes.length > 0 && Number.isFinite(pos) && pos >= 0 && pos < nodes.length) {
    nodes[nodes.length - 1].next = nodes[pos];
  }
  const head = nodes.length > 0 ? nodes[0] : null;

  let __fn = null;
  if (typeof Solution === 'function') {
    const __sol = new Solution();
    if (typeof __sol.hasCycle === 'function') __fn = (h) => __sol.hasCycle(h);
  }
  if (!__fn && typeof hasCycle === 'function') __fn = hasCycle;
  if (!__fn) throw new Error('Function "hasCycle" was not found. Keep the starter function signature.');

  const __res = Boolean(__fn(head));
  process.stdout.write('\\n__CR_RESULT_START__\\n' + (__res ? 'true' : 'false') + '\\n__CR_RESULT_END__\\n');
})();
`,
      python: `import sys
import json
from typing import List, Optional, Dict, Set, Tuple, Any

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

{{USER_CODE}}

def __cr_run():
    raw = sys.stdin.read()
    lines = raw.replace("\\r\\n", "\\n").replace("\\r", "\\n").split("\\n")
    while lines and lines[-1] == "":
        lines.pop()
    li = 0

    def next_non_empty():
        nonlocal li
        while li < len(lines) and lines[li].strip() == "":
            li += 1
        if li < len(lines):
            val = lines[li].strip()
            li += 1
            return val
        return ""

    first = next_non_empty()
    vals = []
    if first and first not in ("0", "[]"):
        if first.startswith("["):
            vals = [int(x) for x in json.loads(first)]
        else:
            count = int(first)
            if count > 0:
                tokens = []
                while len(tokens) < count and li < len(lines):
                    tokens.extend(lines[li].replace(",", " ").split())
                    li += 1
                vals = [int(x) for x in tokens[:count]]

    pos_raw = next_non_empty()
    pos = int(pos_raw) if pos_raw != "" else -1

    nodes = [ListNode(v) for v in vals]
    for i in range(len(nodes) - 1):
        nodes[i].next = nodes[i + 1]
    if nodes and 0 <= pos < len(nodes):
        nodes[-1].next = nodes[pos]
    head = nodes[0] if nodes else None

    if "Solution" in globals() and hasattr(Solution, "hasCycle"):
        res = bool(Solution().hasCycle(head))
    elif "hasCycle" in globals() and callable(globals()["hasCycle"]):
        res = bool(globals()["hasCycle"](head))
    else:
        raise RuntimeError("Function 'hasCycle' was not found. Keep the starter Solution method signature.")

    sys.stdout.write("\\n__CR_RESULT_START__\\n" + ("true" if res else "false") + "\\n__CR_RESULT_END__\\n")

if __name__ == "__main__":
    __cr_run()
`,
      java: `import java.util.*;
import java.io.*;

class ListNode {
    int val;
    ListNode next;
    ListNode() {}
    ListNode(int val) { this.val = val; }
    ListNode(int val, ListNode next) { this.val = val; this.next = next; }
}

{{USER_CODE}}

public class Main {
    static List<String> lines = new ArrayList<>();
    static int li = 0;

    static String nextNonEmpty() {
        while (li < lines.size() && lines.get(li).trim().isEmpty()) li++;
        return li < lines.size() ? lines.get(li++).trim() : "";
    }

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
        for (String s : rawNorm.split("\\n", -1)) lines.add(s);
        while (!lines.isEmpty() && lines.get(lines.size() - 1).isEmpty()) lines.remove(lines.size() - 1);

        String first = nextNonEmpty();
        List<Integer> vals = new ArrayList<>();
        if (!first.isEmpty() && !first.equals("0") && !first.equals("[]")) {
            if (first.startsWith("[")) {
                for (int v : parseIntArray(first)) vals.add(v);
            } else {
                int count = Integer.parseInt(first);
                while (vals.size() < count && li < lines.size()) {
                    for (String tok : lines.get(li++).replace(",", " ").trim().split("\\\\s+")) {
                        if (!tok.isEmpty() && vals.size() < count) vals.add(Integer.parseInt(tok));
                    }
                }
            }
        }
        String posRaw = nextNonEmpty();
        int pos = posRaw.isEmpty() ? -1 : Integer.parseInt(posRaw);

        ListNode[] nodes = new ListNode[vals.size()];
        for (int i = 0; i < vals.size(); i++) nodes[i] = new ListNode(vals.get(i));
        for (int i = 0; i + 1 < nodes.length; i++) nodes[i].next = nodes[i + 1];
        if (nodes.length > 0 && pos >= 0 && pos < nodes.length) {
            nodes[nodes.length - 1].next = nodes[pos];
        }
        ListNode head = nodes.length > 0 ? nodes[0] : null;

        Solution sol = new Solution();
        boolean res = sol.hasCycle(head);
        System.out.print("\\n__CR_RESULT_START__\\n" + (res ? "true" : "false") + "\\n__CR_RESULT_END__\\n");
    }
}
`,
      cpp: `#include <iostream>
#include <vector>
#include <string>
#include <sstream>
#include <unordered_set>
#include <unordered_map>
#include <algorithm>
using namespace std;

struct ListNode {
    int val;
    ListNode *next;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int x) : val(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : val(x), next(next) {}
};

{{USER_CODE}}

static vector<string> __crLines;
static size_t __crLi = 0;

static string __crTrim(const string& s) {
    size_t a = s.find_first_not_of(" \\t\\r\\n");
    if (a == string::npos) return "";
    size_t b = s.find_last_not_of(" \\t\\r\\n");
    return s.substr(a, b - a + 1);
}

static string __crNextNonEmpty() {
    while (__crLi < __crLines.size() && __crTrim(__crLines[__crLi]).empty()) __crLi++;
    if (__crLi < __crLines.size()) return __crTrim(__crLines[__crLi++]);
    return "";
}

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
    string __crRaw((istreambuf_iterator<char>(cin)), istreambuf_iterator<char>());
    string __crRawNorm;
    for (size_t i = 0; i < __crRaw.size(); i++) {
        if (__crRaw[i] == '\\r') {
            if (i + 1 < __crRaw.size() && __crRaw[i + 1] == '\\n') i++;
            __crRawNorm.push_back('\\n');
        } else {
            __crRawNorm.push_back(__crRaw[i]);
        }
    }
    string cur;
    for (char c : __crRawNorm) {
        if (c == '\\n') { __crLines.push_back(cur); cur.clear(); }
        else cur.push_back(c);
    }
    __crLines.push_back(cur);
    while (!__crLines.empty() && __crLines.back().empty()) __crLines.pop_back();

    string first = __crNextNonEmpty();
    vector<int> vals;
    if (!first.empty() && first != "0" && first != "[]") {
        if (first.front() == '[') {
            vals = __crParseIntArr(first);
        } else {
            int count = stoi(first);
            while ((int)vals.size() < count && __crLi < __crLines.size()) {
                for (int v : __crParseIntArr(__crLines[__crLi++])) {
                    if ((int)vals.size() < count) vals.push_back(v);
                }
            }
        }
    }
    string posRaw = __crNextNonEmpty();
    int pos = posRaw.empty() ? -1 : stoi(posRaw);

    vector<ListNode*> nodes;
    nodes.reserve(vals.size());
    for (int v : vals) nodes.push_back(new ListNode(v));
    for (size_t i = 0; i + 1 < nodes.size(); i++) nodes[i]->next = nodes[i + 1];
    if (!nodes.empty() && pos >= 0 && pos < (int)nodes.size()) {
        nodes.back()->next = nodes[pos];
    }
    ListNode* head = nodes.empty() ? nullptr : nodes[0];

    Solution __sol;
    bool __res = __sol.hasCycle(head);
    cout << "\\n__CR_RESULT_START__\\n" << (__res ? "true" : "false") << "\\n__CR_RESULT_END__\\n";
    return 0;
}
`,
    },
    description:
      '### Field Scenario\n\n' +
      'Deep inside the dark fiber maintenance tunnel beneath Red Dam, Sgt. Knox waves his headlamp over a tangled bundle of armored relay cables. Some of the lines run cleanly to an open terminal end (`null`), while Viktor Kane\'s saboteurs spliced other lines right back onto an earlier junction—creating an endless signal trap that stalls our scout probes in infinite loops.\n\n' +
      'Lt. Aria patches Ghost-7\'s scanner onto the starting station `head` of the one-way relay chain. Determine whether following the `.next` links starting at `head` ever circles back onto any previously visited node, or eventually reaches the end of the line.\n\n' +
      '### Your Task\n\n' +
      'You are given the `head` of a singly linked list. Return `true` if there is a **cycle** (a loop where some node\'s `.next` pointer points back to an earlier node in the chain, or even to itself), and `false` if following `.next` eventually reaches `null`. If the list is empty (`head` is `null`), return `false`.',
    inputFormat:
      'Line 1: node values in array format (e.g. `[3,2,0,-4]`) or `[]` for an empty list.\n' +
      'Line 2: `pos` (0-based index of the node that the tail links back to, or `-1` if there is no cycle; your function only receives `head`).',
    outputFormat: 'Return `true` if the linked list contains a cycle, or `false` otherwise.',
    examples: [
      {
        input: '[3,2,0,-4]\n1',
        output: 'true',
        explanation: 'The tail node (-4) connects back to the node at index 1 (value 2), forming a loop.',
      },
      {
        input: '[1,2]\n0',
        output: 'true',
        explanation: 'The tail node (2) connects back to index 0 (value 1).',
      },
      {
        input: '[1]\n-1',
        output: 'false',
        explanation: 'Node 1 points to null, so there is no cycle.',
      },
    ],
    constraints: ['0 <= nodes <= 10^4', '-10^5 <= Node.val <= 10^5', 'pos is -1 or a valid 0-based index'],
    hints: [
      'Use two cursors starting at `head`: a slow cursor moving 1 step at a time and a fast cursor moving 2 steps at a time.',
      'If there is no cycle, the fast cursor reaches `null`. If there is a cycle, the fast cursor will eventually lap and meet the slow cursor inside the loop using O(1) extra memory.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-llc-s1', input: '[3,2,0,-4]\n1', expectedOutput: 'true' },
      { id: 'tc-wf-llc-s2', input: '[1,2]\n0', expectedOutput: 'true' },
      { id: 'tc-wf-llc-s3', input: '[1]\n-1', expectedOutput: 'false' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-llc-h1', input: '[]\n-1', expectedOutput: 'false' },
      { id: 'tc-wf-llc-h2', input: '[7]\n0', expectedOutput: 'true' },
      { id: 'tc-wf-llc-h3', input: '[1,2,3,4,5]\n-1', expectedOutput: 'false' },
      { id: 'tc-wf-llc-h4', input: '[10,20,30,40,50,60]\n3', expectedOutput: 'true' },
    ],
  },

  // MARSHAL SORTING, SNIPER BINARY SEARCH & ACT II STARTERS
  {
    id: 'wf-kth-largest',
    title: 'Rank Order Extraction (Kth Largest Element)',
    slug: 'wf-rank-order-kth-largest',
    difficulty: 'Medium',
    problemRating: 1380,
    complexityConstraint: '< O(n^2)',
    category: 'Sorting & Heaps',
    tags: ['Array', 'Sorting', 'Heap'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'findKthLargest',
      params: [
        { name: 'nums', type: 'int[]' },
        { name: 'k', type: 'int' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Climbing out of the maintenance tunnels into Sector Airspace Control, the squad bursts into a dimly lit radar dome buzzing with incoming threat warnings. Coordinating on a joint frequency with Gunner\'s defense crew, Lt. Aria points at a swarm of hostile missiles and recon drones lighting up the northern horizon. Sgt. Knox wants our interceptor battery locked straight onto the `k`-th strongest target signal before the volley crosses the ridge.\n\n' +
      'An unsorted array `nums` of raw radar strengths and a rank `k` flash across Ghost-7\'s terminal while sirens wail overhead. Pull out the exact `k`-th largest reading immediately so our anti-air launchers hit the highest-priority threats in time.\n\n' +
      '### Your Task\n\n' +
      'You are given an unsorted integer array `nums` and a positive integer `k` (1-based: `k = 1` means the very largest number, `k = 2` means the second largest, and so on). Return the `k`-th largest element if `nums` were sorted from largest to smallest. Note that duplicate numbers each count as separate positions — you are **not** finding the `k`-th distinct value (for example, in `[5, 5, 4]`, the 2nd largest is `5`).',
    inputFormat: 'An integer array `nums` and a positive integer `k` (`1 <= k <= nums.length`).',
    outputFormat: 'Return the `k`-th largest integer in `nums`.',
    examples: [
      {
        input: '[3,2,1,5,6,4]\n2',
        output: '5',
        explanation: 'Ordered from largest to smallest, the values are [6, 5, 4, 3, 2, 1], so the 2nd largest is 5.',
      },
    ],
    constraints: ['1 <= k <= nums.length <= 10^5'],
    hints: [
      'Sorting works in O(n log n), or you can keep a min-heap of size k so its smallest element is always the k-th largest seen so far.',
      'For faster average speed, Quickselect partitions around a random pivot and recurses only into the half holding the k-th position.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-kth-s1', input: '[3,2,1,5,6,4]\n2', expectedOutput: '5' },
      { id: 'tc-wf-kth-s2', input: '[3,2,3,1,2,4,5,5,6]\n4', expectedOutput: '4' },
    ],
    hiddenTestCases: [{ id: 'tc-wf-kth-h1', input: '[1]\n1', expectedOutput: '1' }],
  },
  {
    id: 'wf-pow-xn',
    title: 'Orbital Multiplier (Binary Exponentiation)',
    slug: 'wf-orbital-multiplier-pow-xn',
    difficulty: 'Medium',
    problemRating: 1360,
    complexityConstraint: '<= O(log n)',
    category: 'Divide & Conquer',
    tags: ['Math', 'Divide & Conquer'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'myPow',
      params: [
        { name: 'x', type: 'float' },
        { name: 'n', type: 'int' },
      ],
      returnType: 'float',
    },
    description:
      '### Field Scenario\n\n' +
      'With the skies over the northern border finally cleared, Ghost-7\'s squad stands in blowing snow before the towering Outer Firewall of Fortress IronCore. Just past the pulsing gate lock, Sgt. Knox clamps jumper leads onto a heavy orbital relay box that amplifies or dims carrier signals by a decimal factor `x` across `n` chained stages. Kane set the exponent `n` into the billions — and sometimes negative — specifically to stall slow field computers.\n\n' +
      'Your terminal now shows the base multiplier `x` and exponent `n` while IronCore\'s perimeter breakers count down toward a full reset. Compute `x^n` cleanly and rapidly so Lt. Aria can match the firewall\'s exact signal strength and keep our breach rolling.\n\n' +
      '### Your Task\n\n' +
      'Given a decimal number `x` and a whole-number exponent `n`, calculate and return `x` raised to the power `n` (`x^n`). Handle every edge case cleanly: any base raised to `0` gives `1`, and a negative exponent means taking the reciprocal (`x^(-k) = 1 / (x^k)`). Because `n` can reach over two billion, multiplying one step at a time will be too slow.',
    inputFormat: 'A floating-point base `x` and an integer exponent `n` (can be negative, zero, or positive).',
    outputFormat: 'Return the floating-point value of `x^n`.',
    examples: [
      { input: '2.0\n10', output: '1024', explanation: 'Multiplying 2.0 by itself 10 times gives 2^10 = 1024.' },
      { input: '2.0\n-2', output: '0.25', explanation: 'A negative exponent takes the reciprocal: 2.0^(-2) = 1 / (2.0^2) = 1 / 4 = 0.25.' },
    ],
    constraints: ['-100 < x < 100', '-2^31 <= n <= 2^31 - 1'],
    hints: [
      'Use repeated squaring: cut the exponent in half each step while squaring the base, multiplying into the answer whenever the current exponent is odd.',
      'When n is negative, replace x with 1 / x and make n positive (watch out for 32-bit integer overflow if n is -2^31).',
    ],
    sampleTestCases: [
      { id: 'tc-wf-pow-s1', input: '2.0\n10', expectedOutput: '1024' },
      { id: 'tc-wf-pow-s2', input: '2.0\n-2', expectedOutput: '0.25' },
    ],
    hiddenTestCases: [{ id: 'tc-wf-pow-h1', input: '3.0\n0', expectedOutput: '1' }],
  },
  {
    id: 'wf-rotated-bs',
    title: 'Shifted Sector Probe (Search in Rotated Sorted Array)',
    slug: 'wf-shifted-sector-rotated-search',
    difficulty: 'Medium',
    problemRating: 1450,
    complexityConstraint: '<= O(log n)',
    category: 'Binary Search',
    tags: ['Binary Search', 'Array'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'searchRotated',
      params: [
        { name: 'nums', type: 'int[]' },
        { name: 'target', type: 'int' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'The Outer Firewall gives way in a shower of sparks, and Act II begins as Ghost-7\'s squad slips inside the echoing underground halls of Fortress IronCore. Reaching the subterranean missile rack control bay, Sgt. Knox spots an active lockdown script racing across the wall displays. Kane\'s crew took the cleanly sorted targeting dial, cut it at an unknown point, and spun the front section around to the back right before slamming the silo hatch.\n\n' +
      'That rotated array of unique channel codes `nums` and a critical `target` code now sit on Ghost-7\'s screen. Checking every slot one by one will take far too long before the silo seals — locate `target` fast and unlock the missile rack bay.\n\n' +
      '### Your Task\n\n' +
      'You are given an integer array `nums` of **unique** values that was originally sorted from smallest to largest and then **rotated** at some unknown pivot (for example, `[0, 1, 2, 4, 5, 6, 7]` rotated becomes `[4, 5, 6, 7, 0, 1, 2]`). Return the **0-based index** of `target` in `nums`, or return `-1` if `target` does not appear. Your solution must find the answer much faster than scanning the list one item at a time.',
    inputFormat: 'A rotated sorted array of unique integers `nums`, followed by an integer `target`.',
    outputFormat: 'Return the 0-based index of `target`, or `-1` if it is not present.',
    examples: [
      {
        input: '[4,5,6,7,0,1,2]\n0',
        output: '4',
        explanation: 'The target value 0 is located at 0-based index 4 in [4, 5, 6, 7, 0, 1, 2].',
      },
    ],
    constraints: ['1 <= nums.length <= 10^4'],
    hints: [
      'Use binary search: when you split the search range at mid, at least one of the two halves (left..mid or mid..right) is guaranteed to be normally sorted.',
      'Check whether target lies inside the sorted half; if it does, narrow into that half, otherwise search the other half.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-rot-s1', input: '[4,5,6,7,0,1,2]\n0', expectedOutput: '4' },
      { id: 'tc-wf-rot-s2', input: '[4,5,6,7,0,1,2]\n3', expectedOutput: '-1' },
    ],
    hiddenTestCases: [{ id: 'tc-wf-rot-h1', input: '[1]\n1', expectedOutput: '0' }],
  },
  {
    id: 'wf-single-number',
    title: 'Lone Transponder (Single Number)',
    slug: 'wf-lone-transponder-single-number',
    difficulty: 'Easy',
    problemRating: 950,
    complexityConstraint: '<= O(n)',
    category: 'Bit Manipulation',
    tags: ['Bit Manipulation', 'Array'],
    timeLimitMs: 1500,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: { functionName: 'singleNumber', params: [{ name: 'nums', type: 'int[]' }], returnType: 'int' },
    description:
      '### Field Scenario\n\n' +
      'Deep inside Fortress IronCore\'s subterranean hardware switch bay, green status lights blink across rows of humming circuit racks. After auditing the base\'s power switches, Capt. Vance pulls a security sweep of nearby friendly radio transponders onto our screen. Every real IronHorizon scout unit broadcasts its ID number in a matching pair as a safety double-check — except one enemy infiltrator who only slipped through a single ping before going silent.\n\n' +
      'That mixed stream of transponder IDs lands on Ghost-7\'s terminal as an integer array `nums`. Expose the single unmatched ID right away so Lt. Aria can trace the rogue beacon before it warns IronCore\'s garrison.\n\n' +
      '### Your Task\n\n' +
      'You are given a non-empty integer array `nums` where **every number appears exactly twice**, except for **one unique number** that appears only once. Find and return that lone integer.',
    inputFormat: 'A non-empty integer array `nums` where every value appears twice except one single value.',
    outputFormat: 'Return the integer that appears only once.',
    examples: [
      {
        input: '[4,1,2,1,2]',
        output: '4',
        explanation: 'Both 1 and 2 appear twice, leaving 4 as the only number that appears a single time.',
      },
    ],
    constraints: ['1 <= nums.length <= 3 * 10^4'],
    hints: [
      'Bitwise XOR (^) cancels matching pairs because a ^ a = 0 and a ^ 0 = a.',
      'XOR every number in the array together — all pairs cancel out to 0, leaving only the single unmatched number.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-sng-s1', input: '[4,1,2,1,2]', expectedOutput: '4' },
      { id: 'tc-wf-sng-s2', input: '[2,2,1]', expectedOutput: '1' },
    ],
    hiddenTestCases: [{ id: 'tc-wf-sng-h1', input: '[-7]', expectedOutput: '-7' }],
  },
  {
    id: 'wf-max-depth-tree',
    title: 'Command Altitude (Maximum Depth of Binary Tree)',
    slug: 'wf-command-altitude-max-depth-tree',
    difficulty: 'Easy',
    problemRating: 980,
    complexityConstraint: '<= O(n)',
    category: 'Trees',
    tags: ['Tree', 'DFS', 'BFS'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'binary_tree',
    functionSignature: { functionName: 'maxDepth', params: [{ name: 'root', type: 'TreeNode' }], returnType: 'int' },
    description:
      '### Field Scenario\n\n' +
      'Past IronCore\'s laser vaults, the squad steps onto a steel catwalk overlooking a cavernous underground server cathedral. Thick black data trunks branch downward from the central command hub at the top into stacked bunker stations far below, forming a clean binary hierarchy. Before our team rappels down the narrow maintenance shaft, Capt. Vance wants to know just how deep the deepest station sits.\n\n' +
      'Lt. Aria feeds the live server map onto Ghost-7\'s terminal starting from its top node `root`. Measure the longest chain of stations from `root` down to the farthest bottom outpost so Sgt. Knox cuts enough climbing rope and signal cable for the drop.\n\n' +
      '### Your Task\n\n' +
      'You are given the `root` of a **binary tree** (each node has at most a left child and a right child). A **leaf** is a node with no children. Return the **maximum depth** of the tree — the largest number of nodes along any path from `root` down to a leaf. If the tree is empty (`root` is `null`), return `0`.',
    inputFormat: 'The root of a binary tree (provided in level-order format, or empty).',
    outputFormat: 'Return a single integer: the maximum number of nodes along any root-to-leaf path (`0` for an empty tree).',
    examples: [
      {
        input: '[3,9,20,null,null,15,7]',
        output: '3',
        explanation: 'Starting at root 3, going right to 20, and then down to leaf 15 (or leaf 7) visits 3 nodes, which is the longest path.',
      },
    ],
    constraints: ['0 <= nodes <= 10^4'],
    hints: [
      'An empty node has depth 0; any non-empty node has depth 1 + max(depth of left child, depth of right child).',
      'You can solve this recursively with depth-first search or level-by-level using a queue.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-md-s1', input: '[3,9,20,null,null,15,7]', expectedOutput: '3' },
      { id: 'tc-wf-md-s2', input: '[1,null,2]', expectedOutput: '2' },
    ],
    hiddenTestCases: [{ id: 'tc-wf-md-h1', input: '0', expectedOutput: '0' }],
  },
  {
    id: 'wf-jump-game',
    title: 'Forward Perimeter Reach (Jump Game)',
    slug: 'wf-forward-perimeter-jump-game',
    difficulty: 'Medium',
    problemRating: 1380,
    complexityConstraint: '<= O(n)',
    category: 'Greedy',
    tags: ['Greedy', 'Array'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: { functionName: 'canJump', params: [{ name: 'nums', type: 'int[]' }], returnType: 'boolean' },
    description:
      '### Field Scenario\n\n' +
      'Enemy mortar rounds rattle the concrete ceiling as Ghost-7\'s squad reaches a cratered service bridge leading out of IronCore\'s subterranean alarm wing. Viktor Kane\'s sappers blew gaps right down the roadway, leaving only a line of reinforced booster pads stretching toward the far ramp. Each pad gives our armored recon rover a strict limit on how many spots forward it can leap.\n\n' +
      'Sgt. Knox hands you the bridge scan as an integer array `nums`, waiting with his hand on the rover\'s ignition switch. Determine right away whether the vehicle can make it all the way from index `0` to the final pad before we risk rolling out under mortar fire.\n\n' +
      '### Your Task\n\n' +
      'You are given an array of non-negative integers `nums`. You start at **index `0`**, and `nums[i]` is the **maximum** number of steps forward you can jump from index `i` (you may jump anywhere from `1` up to `nums[i]` steps forward). Return `true` if you can reach the final index `nums.length - 1`, or `false` if you get stuck beforehand. If `nums` has only one element, you are already at the finish and return `true`.',
    inputFormat: 'A non-empty array of non-negative integers `nums`.',
    outputFormat: 'Return `true` if the last index is reachable from index `0`, or `false` otherwise.',
    examples: [
      {
        input: '[2,3,1,1,4]',
        output: 'true',
        explanation: 'Jump 1 step from index 0 to index 1, then jump 3 steps from index 1 right onto index 4 (the last index).',
      },
      {
        input: '[3,2,1,0,4]',
        output: 'false',
        explanation: 'Every path from indices 0, 1, or 2 ends up stuck at index 3 where the jump power is 0, so index 4 cannot be reached.',
      },
    ],
    constraints: ['1 <= nums.length <= 10^4'],
    hints: [
      'Walk through the array while tracking the farthest index you can reach so far.',
      'If your current index ever moves past that farthest reachable index, no jump could get you there — return false immediately.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-jg-s1', input: '[2,3,1,1,4]', expectedOutput: 'true' },
      { id: 'tc-wf-jg-s2', input: '[3,2,1,0,4]', expectedOutput: 'false' },
    ],
    hiddenTestCases: [{ id: 'tc-wf-jg-h1', input: '[0]', expectedOutput: 'true' }],
  },
  {
    id: 'wf-coin-change',
    title: 'Exact Supply Dispatch (Minimum Coins)',
    slug: 'wf-exact-supply-coin-change',
    difficulty: 'Medium',
    problemRating: 1480,
    complexityConstraint: '<= O(n^2)',
    category: 'Dynamic Programming',
    tags: ['Dynamic Programming'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'coinChange',
      params: [
        { name: 'coins', type: 'int[]' },
        { name: 'amount', type: 'int' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Deep in the heart of Fortress IronCore\'s final vault wing, red alarm beacons spin as Act II builds toward its climax. Sgt. Knox kneels beside the blast door of Kane\'s stealth-loadout chamber, tapping a heavy steel lock that needs an exact total charge of `amount` to crack open. Our supply crate holds an unlimited stock of standard battery cells, but the breach team must sprint out under fire and cannot carry a single unnecessary ounce.\n\n' +
      'The available cell values `coins` and the required total `amount` flash across Ghost-7\'s screen. Find the fewest total cells needed to hit `amount` cleanly — or call it off with `-1` if no mix can match the target — so Knox packs the lightest possible breach kit.\n\n' +
      '### Your Task\n\n' +
      'You are given an array of positive integers `coins` (the available cell values, with an unlimited supply of each) and a non-negative integer `amount`. Return the **fewest total coins** needed to add up to exactly `amount`. If `amount` is `0`, return `0`. If no combination of the given coins can make `amount`, return `-1`.',
    inputFormat: 'An array of positive integers `coins` and a non-negative target integer `amount`.',
    outputFormat: 'Return the minimum number of coins that sum to `amount`, or `-1` if impossible.',
    examples: [
      {
        input: '[1,2,5]\n11',
        output: '3',
        explanation: 'Using 5 + 5 + 1 = 11 takes just 3 coins, which is fewer than any other combination.',
      },
    ],
    constraints: ['1 <= coins.length <= 12', '0 <= amount <= 10^4'],
    hints: [
      'Always picking the largest coin first does not work for every coin set (for example, coins [1, 3, 4] for target 6 needs 3 + 3, not 4 + 1 + 1).',
      'Build an array dp from 0 up to amount where dp[x] holds the minimum coins needed to make total x, checking every coin value c <= x.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-cc-s1', input: '[1,2,5]\n11', expectedOutput: '3' },
      { id: 'tc-wf-cc-s2', input: '[2]\n3', expectedOutput: '-1' },
    ],
    hiddenTestCases: [{ id: 'tc-wf-cc-h1', input: '[1]\n0', expectedOutput: '0' }],
  },
  {
    id: 'wf-unique-paths',
    title: 'Grid Sector Traversal (Unique Paths)',
    slug: 'wf-grid-sector-unique-paths',
    difficulty: 'Medium',
    problemRating: 1320,
    complexityConstraint: '<= O(n^2)',
    category: 'Dynamic Programming',
    tags: ['Dynamic Programming', 'Combinatorics'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'uniquePaths',
      params: [
        { name: 'm', type: 'int' },
        { name: 'n', type: 'int' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Act III opens in a blinding snowstorm high on the frost-covered foothills of Citadel Zero! Having fought out of Fortress IronCore with Bravo Squad\'s salvaged launch intel, Capt. Vance\'s armored scout vehicle rolls onto the top-left corner of a shell-pocked crater field below Kane\'s mountain fortress. Sweeping enemy searchlights cut off every path behind us, leaving the driver only two safe moves at each step: straight **right** or straight **down**.\n\n' +
      'Lt. Aria maps the battlefield as an `m x n` grid onto Ghost-7\'s terminal, with the main Citadel gate sitting at the bottom-right corner. Count every distinct safe route across the craters so Vance can pick an unpredictable approach through the blizzard.\n\n' +
      '### Your Task\n\n' +
      'You are given two positive integers: `m` (the number of rows) and `n` (the number of columns) of an `m x n` grid. Starting at `(0, 0)`, return the total number of **distinct paths** to reach `(m - 1, n - 1)` when every move goes either one cell right or one cell down.',
    inputFormat: 'Two positive integers: `m` (rows) and `n` (columns).',
    outputFormat: 'Return the total number of unique paths from top-left to bottom-right.',
    examples: [
      {
        input: '3\n7',
        output: '28',
        explanation: 'Across a 3-row by 7-column grid, moving only right or down produces 28 distinct routes from (0, 0) to (2, 6).',
      },
    ],
    constraints: ['1 <= m, n <= 20'],
    hints: [
      'Every cell along the top row or leftmost column has only 1 possible path to reach it.',
      'For any interior cell, add the number of paths reaching the cell directly above it and the cell directly to its left.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-up-s1', input: '3\n7', expectedOutput: '28' },
      { id: 'tc-wf-up-s2', input: '3\n2', expectedOutput: '3' },
    ],
    hiddenTestCases: [{ id: 'tc-wf-up-h1', input: '1\n1', expectedOutput: '1' }],
  },

  // STANDALONE ARSENAL PROVING GROUNDS OPS (Reduced Anti-Farm XP across all tiers!)
  {
    id: 'ars-1',
    title: 'Arsenal Live-Fire 01: Equilibrium Balance Point',
    slug: 'ars-equilibrium-balance-point',
    difficulty: 'Easy',
    problemRating: 950,
    complexityConstraint: '<= O(n)',
    category: 'Competitive Range',
    tags: ['Live-Fire'],
    timeLimitMs: 1500,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: { functionName: 'pivotIndex', params: [{ name: 'nums', type: 'int[]' }], returnType: 'int' },
    description:
      '### Field Scenario\n\n' +
      'Between live campaign deployments, Sgt. Knox waves Ghost-7 onto the steel floor of Hangar Delta\'s Live-Fire Range — no mission map, no hints, and a flashing countdown clock bolted to the ceiling. A heavy cargo drop-plane sits idling with engines roaring while load crews test how a row of weighted supply pallets balances along the bay floor. If the load tilts even slightly off-center during takeoff, the aircraft will nose-dive off the icy runway.\n\n' +
      'Knox slaps an unmarked integer array `nums` onto your range console, representing each pallet\'s load along the deck. Find the leftmost 0-based balance point where the total weight strictly to the left matches the total strictly to the right before the drill buzzer fires.\n\n' +
      '### Your Task\n\n' +
      'Given an integer array `nums` (which may include negative numbers and zeros), return the **leftmost 0-based index `i`** where the sum of all elements strictly to the **left** of `i` equals the sum of all elements strictly to the **right** of `i` (do not include `nums[i]` itself in either sum). If `i` is `0`, the left sum is `0`; if `i` is the last index, the right sum is `0`. Return `-1` if no such balance index exists.',
    inputFormat: 'An integer array `nums`.',
    outputFormat: 'Return the leftmost balance index `i`, or `-1` if none exists.',
    examples: [
      {
        input: '[1,7,3,6,5,6]',
        output: '3',
        explanation: 'At index 3 (value 6), the left sum is 1 + 7 + 3 = 11 and the right sum is 5 + 6 = 11.',
      },
    ],
    constraints: ['1 <= nums.length <= 10^4'],
    hints: [
      'Compute the total sum of the array first, then walk from left to right keeping a running leftSum.',
      'At each index i, the right sum is simply totalSum - leftSum - nums[i].',
    ],
    sampleTestCases: [
      { id: 'tc-ars-1-s1', input: '[1,7,3,6,5,6]', expectedOutput: '3' },
      { id: 'tc-ars-1-s2', input: '[1,2,3]', expectedOutput: '-1' },
    ],
    hiddenTestCases: [{ id: 'tc-ars-1-h1', input: '[2,1,-1]', expectedOutput: '0' }],
  },
  {
    id: 'ars-2',
    title: 'Arsenal Live-Fire 02: Signal Peak Ridge',
    slug: 'ars-signal-peak-ridge',
    difficulty: 'Medium',
    problemRating: 1180,
    complexityConstraint: '<= O(log n)',
    category: 'Competitive Range',
    tags: ['Live-Fire'],
    timeLimitMs: 1500,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: { functionName: 'findPeakElement', params: [{ name: 'nums', type: 'int[]' }], returnType: 'int' },
    description:
      '### Field Scenario\n\n' +
      'Drill Two kicks off inside Hangar Delta\'s Live-Fire Range before Ghost-7 even catches a breath. Lt. Aria flips the range projector to an unmarked mountain ridge scan built from real Obsidian Eclipse radar traces, while Sgt. Knox taps his stopwatch beside the glass booth. Somewhere along this jagged line of distinct neighboring readings sits a signal peak standing strictly taller than both points right next to it.\n\n' +
      'The elevation array `nums` flashes onto your terminal under a tight speed test designed to punish slow scanning. Pinpoint the 0-based index of any valid peak fast enough to beat the simulated enemy frequency hop and clear Range Drill Two.\n\n' +
      '### Your Task\n\n' +
      'You are given an integer array `nums` where no two neighboring values are equal. A **peak element** is one that is strictly greater than its left and right neighbors. Treat the out-of-bounds edges (`nums[-1]` and `nums[n]`) as negative infinity, so index `0` is a peak if it beats `nums[1]` (or if the array has length `1`), and the last index is a peak if it beats its left neighbor.\n\n' +
      'Return the **0-based index** of any valid peak element. If multiple peaks exist, returning **any** of them is accepted.',
    inputFormat: 'An integer array `nums` where adjacent elements are always distinct.',
    outputFormat: 'Return the 0-based index of any valid peak element.',
    examples: [
      {
        input: '[1,2,1,3,5,6,4]',
        output: '5',
        explanation: 'Index 5 (value 6) is strictly greater than both its neighbors 5 and 4. Index 1 (value 2) is also a valid peak.',
      },
    ],
    constraints: ['1 <= nums.length <= 10^4'],
    hints: [
      'Use binary search by comparing nums[mid] with its right neighbor nums[mid + 1].',
      'If nums[mid] < nums[mid + 1], the signal is rising to the right so a peak must exist on the right side; otherwise a peak exists on the left side (including mid).',
    ],
    sampleTestCases: [
      { id: 'tc-ars-2-s1', input: '[1,2,3,1]', expectedOutput: '2', matchAnyLine: true },
      { id: 'tc-ars-2-s2', input: '[1,2,1,3,5,6,4]', expectedOutput: '1\n5', matchAnyLine: true },
    ],
    hiddenTestCases: [{ id: 'tc-ars-2-h1', input: '[10]', expectedOutput: '0' }],
  },
  {
    id: 'ars-3',
    title: 'Arsenal Live-Fire 03: Consecutive Sequence Chain',
    slug: 'ars-consecutive-sequence-chain',
    difficulty: 'Medium',
    problemRating: 1480,
    complexityConstraint: '< O(n log n)',
    category: 'Competitive Range',
    tags: ['Live-Fire'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: { functionName: 'longestConsecutive', params: [{ name: 'nums', type: 'int[]' }], returnType: 'int' },
    description:
      '### Field Scenario\n\n' +
      'The ceiling lamps dim to amber in Hangar Delta as Sgt. Knox boots up Drill Three on the Live-Fire Range. Lt. Aria pipes in a scrambled batch of intercepted Obsidian Eclipse message IDs, tossed completely out of order with stray duplicates and missing numbers scattered everywhere. In the field, Viktor Kane rotates his cipher keys the moment our decoders fall behind, so speed counts just as much as accuracy.\n\n' +
      'That unsorted array `nums` hits Ghost-7\'s screen with the range clock already ticking down. Measure the exact length of the longest unbroken streak of consecutive whole numbers hidden inside `nums` so Aria can verify your live-fire readiness.\n\n' +
      '### Your Task\n\n' +
      'Given an unsorted integer array `nums` (which may be empty, contain duplicates, or include negative values), return the length of the longest sequence of **consecutive integers** (`x, x + 1, x + 2, ...`) whose values all appear somewhere in `nums`. The elements do **not** need to sit next to each other in `nums`, and duplicate values do not add extra length. If `nums` is empty, return `0`.',
    inputFormat: 'An unsorted integer array `nums` (may be empty or contain duplicates).',
    outputFormat: 'Return the length of the longest consecutive integer sequence.',
    examples: [
      {
        input: '[100,4,200,1,3,2]',
        output: '4',
        explanation: 'The values 1, 2, 3, and 4 form a consecutive chain of length 4, which is the longest chain present.',
      },
    ],
    constraints: ['0 <= nums.length <= 10^5'],
    hints: [
      'Store all numbers in a hash set so you can check membership in constant time without sorting.',
      'Only start counting a chain upward from a number x when (x - 1) is NOT in the set — that ensures you only walk each chain once from its start.',
    ],
    sampleTestCases: [
      { id: 'tc-ars-3-s1', input: '[100,4,200,1,3,2]', expectedOutput: '4' },
      { id: 'tc-ars-3-s2', input: '[0,3,7,2,5,8,4,6,0,1]', expectedOutput: '9' },
    ],
    hiddenTestCases: [{ id: 'tc-ars-3-h1', input: '[]', expectedOutput: '0' }],
  },
  {
    id: 'ars-4',
    title: 'Arsenal Live-Fire 04: Minimum Jammed Corridor Jumps',
    slug: 'ars-minimum-jammed-jumps',
    difficulty: 'Hard',
    problemRating: 1780,
    complexityConstraint: '< O(n^2)',
    category: 'Competitive Range',
    tags: ['Live-Fire'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: { functionName: 'minJumps', params: [{ name: 'nums', type: 'int[]' }], returnType: 'int' },
    description:
      '### Field Scenario\n\n' +
      'Capt. Vance steps onto the upper catwalk of Hangar Delta\'s Live-Fire Range to watch Drill Four play out on the holographic terrain table. Simulated mortar fire blasts craters down a jammed canyon supply corridor, leaving only scattered booster pads across the floor. Reaching the extraction ramp at the far end is always possible, yet Sgt. Knox sets the bar higher: every wasted leap burns precious seconds under enemy fire.\n\n' +
      'An array `nums` detailing the maximum forward leap from each pad flashes onto Ghost-7\'s terminal. Calculate the absolute fewest jumps needed to carry our strike rover from index `0` to the final pad and pass Vance\'s readiness check.\n\n' +
      '### Your Task\n\n' +
      'You are given a non-empty array of non-negative integers `nums`. Starting at **index `0`**, `nums[i]` tells you the **maximum** number of steps forward you can jump from index `i` (any distance from `1` up to `nums[i]`). Reaching the last index `nums.length - 1` is guaranteed. Return the **minimum number of jumps** needed to reach the last index (`0` jumps if the array has length `1`).',
    inputFormat: 'A non-empty array of non-negative integers `nums` (reaching the end is guaranteed).',
    outputFormat: 'Return the minimum number of jumps required to reach the last index.',
    examples: [
      {
        input: '[2,3,1,1,4]',
        output: '2',
        explanation: 'Jump 1 step from index 0 to index 1, then jump 3 steps from index 1 directly to index 4 — 2 jumps in total.',
      },
    ],
    constraints: ['1 <= nums.length <= 10^4'],
    hints: [
      'Track the farthest index reachable within your current jump (currentEnd) and the farthest index reachable with one more jump (farthest).',
      'As you scan up to index n - 2, whenever i hits currentEnd, add 1 to your jump count and set currentEnd = farthest.',
    ],
    sampleTestCases: [
      { id: 'tc-ars-4-s1', input: '[2,3,1,1,4]', expectedOutput: '2' },
      { id: 'tc-ars-4-s2', input: '[2,3,0,1,4]', expectedOutput: '2' },
    ],
    hiddenTestCases: [{ id: 'tc-ars-4-h1', input: '[1]', expectedOutput: '0' }],
  },
  {
    id: 'ars-5',
    title: 'Arsenal Live-Fire 05: Equal Payload Split Check',
    slug: 'ars-equal-payload-split',
    difficulty: 'Hard',
    problemRating: 2060,
    complexityConstraint: '<= O(n^2)',
    category: 'Competitive Range',
    tags: ['Live-Fire'],
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: { functionName: 'canPartition', params: [{ name: 'nums', type: 'int[]' }], returnType: 'boolean' },
    description:
      '### Field Scenario\n\n' +
      'Rain lashes the hangar roof during Drill Five at Hangar Delta\'s Live-Fire Range as Sgt. Knox fires up the twin-helicopter extraction simulator. Two heavy rescue choppers sit spinning on the tarmac with a pile of uneven supply crates stacked between them. To keep both aircraft stable through high mountain crosswinds, the load crew must divide every single crate so both choppers haul the exact same combined weight — with no crate left behind or cracked open.\n\n' +
      'The crate weights drop onto Ghost-7\'s console as a positive integer array `nums` while the simulated flight window closes. Check whether an exact equal-weight split is possible so Knox can clear both choppers for liftoff.\n\n' +
      '### Your Task\n\n' +
      'Given an array of positive integers `nums` representing the crate weights, return `true` if you can split **every** element into two separate groups with identical sums, and `false` otherwise. Every number must go into one of the two groups — you cannot skip a crate or split a crate in half.',
    inputFormat: 'An array of positive integers `nums`.',
    outputFormat: 'Return `true` if `nums` can be split into two equal-sum groups, or `false` otherwise.',
    examples: [
      {
        input: '[1,5,11,5]',
        output: 'true',
        explanation: 'Splitting into [1, 5, 5] and [11] gives both groups a total weight of 11.',
      },
      {
        input: '[1,2,3,5]',
        output: 'false',
        explanation: 'The total weight is 11 (an odd number), so it is impossible to split into two equal whole-number halves.',
      },
    ],
    constraints: ['1 <= nums.length <= 200', '1 <= nums[i] <= 100'],
    hints: [
      'If the total sum is odd, return false right away; otherwise you only need to check whether any subset sums to totalSum / 2.',
      'Use a boolean DP array reachable[0..target] and update it from right to left for each crate so each crate is used at most once.',
    ],
    sampleTestCases: [
      { id: 'tc-ars-5-s1', input: '[1,5,11,5]', expectedOutput: 'true' },
      { id: 'tc-ars-5-s2', input: '[1,2,3,5]', expectedOutput: 'false' },
    ],
    hiddenTestCases: [{ id: 'tc-ars-5-h1', input: '[2,2,1,1]', expectedOutput: 'true' }],
  },
  // NON-TYPICAL CURATED WARFARE ADDITIONS
  {
    id: 'wf-trailing-zeros',
    title: 'Legendre’s Shadow: Factorial Trailing Zeros',
    slug: 'wf-legendre-factorial-trailing-zeros',
    difficulty: 'Medium',
    problemRating: 1260,
    complexityConstraint: '<= O(log n)',
    category: 'Number Theory',
    tags: ['Math', 'Number Theory'],
    timeLimitMs: 1500,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: { functionName: 'trailingZeroes', params: [{ name: 'n', type: 'int' }], returnType: 'int' },
    description:
      '### Field Scenario\n\n' +
      'Just as Sgt. Knox pockets the loot from the factor vault along the Northern Border Wall, Viktor Kane hijacks the guard-room speaker with a dry laugh. He throws down a digital padlock driven by monstrous factorial numbers (`n!`), boasting that trying to multiply `n!` out directly will fry Ghost-7\'s field laptop in an instant. Lt. Aria studies the flashing keypad and grins — Kane\'s lock only checks how many zeros sit at the very end of `n!`.\n\n' +
      'An integer `n` — potentially climbing all the way up to one billion — glows on Ghost-7\'s terminal while the border locker counts down to auto-wipe. Report the exact count of trailing zeros at the right end of `n!` without ever building the giant product.\n\n' +
      '### Your Task\n\n' +
      'Remember that **`n` factorial** (`n!`) is the product of all whole numbers from `1` up to `n` (with `0! = 1` and `5! = 1 * 2 * 3 * 4 * 5 = 120`). Given a non-negative integer `n`, return the exact count of **trailing zeros** at the right end of `n!`.',
    inputFormat: 'A single non-negative integer `n`.',
    outputFormat: 'Return the exact number of trailing zeros at the end of `n!`.',
    examples: [
      { input: '5', output: '1', explanation: '5! = 120, which has 1 trailing zero at the end.' },
      { input: '25', output: '6', explanation: 'Factors of 5 appear at 5, 10, 15, 20, and twice inside 25 (5 * 5), producing 6 trailing zeros.' },
    ],
    constraints: ['0 <= n <= 10^9'],
    hints: [
      'Every trailing zero comes from a factor of 10 = 2 * 5. Since factors of 2 are always more common than factors of 5, just count how many factors of 5 appear in 1..n.',
      'Repeatedly divide n by 5 (rounding down) and add the result to your count until n hits 0.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-tz-s1', input: '5', expectedOutput: '1' },
      { id: 'tc-wf-tz-s2', input: '25', expectedOutput: '6' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-tz-h1', input: '0', expectedOutput: '0' },
      { id: 'tc-wf-tz-h2', input: '100', expectedOutput: '24' },
      { id: 'tc-wf-tz-h3', input: '1000', expectedOutput: '249' },
    ],
  },
  {
    id: 'wf-ugly-number',
    title: 'Harmonic Purity: 2-3-5 Prime Resonance',
    slug: 'wf-harmonic-purity-ugly-number',
    difficulty: 'Easy',
    problemRating: 960,
    complexityConstraint: '<= O(log n)',
    category: 'Number Theory',
    tags: ['Math', 'Number Theory'],
    timeLimitMs: 1500,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: { functionName: 'isUgly', params: [{ name: 'n', type: 'int' }], returnType: 'boolean' },
    description:
      '### Field Scenario\n\n' +
      'Finishing our sweep of the Northern Border Wall\'s signal lockers, Lt. Aria pulls a metal case of recovered IronHorizon override keys out of a smashed console. She warns Ghost-7 not to plug them straight into our squad radios — Viktor Kane\'s saboteurs slipped fake trap keys into the stack to burn out allied receivers. Genuine IronHorizon harmonic keys only break down cleanly into the base prime factors `2`, `3`, and `5`, with nothing else mixed in.\n\n' +
      'Each candidate key arrives on your terminal as a single signed integer `n`. Verify whether `n` is a clean harmonic key built exclusively from `2`, `3`, and `5` so our team keeps the real codes and dumps Kane\'s fakes.\n\n' +
      '### Your Task\n\n' +
      'A positive integer `n` passes this check if `n > 0` and its **prime factors** come **only** from `{2, 3, 5}` (meaning you can divide `n` down to `1` using nothing but `2`, `3`, and `5`). By definition, `1` counts as valid (`true`), while `0` and all negative numbers always return `false`. Return `true` if `n` passes, or `false` otherwise.',
    inputFormat: 'A single signed integer `n` (may be negative, zero, or positive).',
    outputFormat: 'Return `true` if `n` is positive and only has prime factors `2`, `3`, or `5`; otherwise return `false`.',
    examples: [
      { input: '6', output: 'true', explanation: '6 = 2 * 3 uses only prime factors from {2, 3, 5}.' },
      { input: '14', output: 'false', explanation: '14 = 2 * 7 includes the disallowed prime factor 7.' },
    ],
    constraints: ['-2^31 <= n <= 2^31 - 1'],
    hints: [
      'Return false immediately if n <= 0.',
      'Keep dividing n by 2 while it divides evenly, then by 3, then by 5. If what remains is 1, return true; otherwise return false.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-ug-s1', input: '6', expectedOutput: 'true' },
      { id: 'tc-wf-ug-s2', input: '14', expectedOutput: 'false' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-ug-h1', input: '1', expectedOutput: 'true' },
      { id: 'tc-wf-ug-h2', input: '0', expectedOutput: 'false' },
      { id: 'tc-wf-ug-h3', input: '-6', expectedOutput: 'false' },
    ],
  },
  {
    id: 'wf-majority-n3',
    title: 'Tri-Faction Consensus (Elements > N/3)',
    slug: 'wf-tri-faction-consensus-majority-n3',
    difficulty: 'Medium',
    problemRating: 1460,
    complexityConstraint: '<= O(n)',
    category: 'Arrays',
    tags: ['Array', 'Voting'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: { functionName: 'majorityElementII', params: [{ name: 'nums', type: 'int[]' }], returnType: 'int[]' },
    description:
      '### Field Scenario\n\n' +
      'Moments after Ghost-7 locks down Bunker One\'s central console, Lt. Aria points at a second warning banner flickering across the bunker\'s radio array. Obsidian Eclipse scout drones are no longer squatting on just one frequency — they are flooding multiple channels at once to scramble our squad comms. Capt. Vance orders a wider sweep across every listening post, targeting any channel ID that claims strictly more than one-third of all reports.\n\n' +
      'An integer array `nums` of raw receiver votes lands on your terminal while drone rotors buzz above the bunker air vents. Find every distinct channel ID appearing strictly more than `floor(n / 3)` times, sorted smallest to largest, so Aria can silence every dominant rogue band at once.\n\n' +
      '### Your Task\n\n' +
      'Given an integer array `nums` of length `n`, return all distinct values that appear **strictly more than** `floor(n / 3)` times (more than one-third of `n`, rounded down — for example, in a 4-item array, `floor(4 / 3) = 1`, so a value needs at least `2` occurrences). Return the qualifying numbers sorted from **smallest to largest**, or an empty array `[]` if none qualify.',
    inputFormat: 'A non-empty integer array `nums`.',
    outputFormat: 'Return a sorted array (smallest to largest) of all distinct integers appearing strictly more than `floor(n / 3)` times.',
    examples: [
      { input: '[3,2,3]', output: '[3]', explanation: 'Length is 3, so floor(3 / 3) = 1. Only 3 appears more than 1 time (it appears twice).' },
      { input: '[1,2]', output: '[1,2]', explanation: 'Length is 2, so floor(2 / 3) = 0. Both 1 and 2 appear once, which is strictly more than 0.' },
    ],
    constraints: ['1 <= nums.length <= 5 * 10^4'],
    hints: [
      'At most two distinct numbers can each appear more than n / 3 times in any array.',
      'Track up to two top candidates and their counters in one pass (canceling groups of three distinct values), then run a second pass to verify their real counts and sort the winners.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-mn3-s1', input: '[3,2,3]', expectedOutput: '[3]' },
      { id: 'tc-wf-mn3-s2', input: '[1,2]', expectedOutput: '[1,2]' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-mn3-h1', input: '[2,2,1,3]', expectedOutput: '[]' },
      { id: 'tc-wf-mn3-h2', input: '[4,2,4,2,4,2,1]', expectedOutput: '[2,4]' },
    ],
  },
  {
    id: 'wf-asteroid-collision',
    title: 'Orbital Debris Intercept (Directional Collisions)',
    slug: 'wf-orbital-debris-asteroid-collision',
    difficulty: 'Medium',
    problemRating: 1440,
    complexityConstraint: '<= O(n)',
    category: 'Stacks',
    tags: ['Stack', 'Simulation'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: { functionName: 'asteroidCollision', params: [{ name: 'asteroids', type: 'int[]' }], returnType: 'int[]' },
    description:
      '### Field Scenario\n\n' +
      'Deep inside the border artillery bunker\'s weapon deck, heavy blast shutters grind open onto a single narrow launch tunnel running beneath the ridge. Alarm lights strobe orange as two rival waves of automated cargo pods and armored drones rocket straight toward each other down the tight concrete tube at identical speed. Sgt. Knox grips the bulkhead lever and refuses to step out until he knows which pods actually survive the midair crashes.\n\n' +
      'Lt. Aria feeds the live tunnel scan into Ghost-7\'s screen as an array of non-zero integers `asteroids`, showing each pod\'s direction and size. Predict the exact surviving pods in left-to-right order so our squad steps into a clear launch tube.\n\n' +
      '### Your Task\n\n' +
      'You are given an array of non-zero integers `asteroids`, ordered from left to right. The **sign** gives the direction: positive moves **right**, negative moves **left**. The **absolute value** (`|asteroids[i]|`) is the pod\'s size.\n\n' +
      'When two pods crash head-on, the **smaller** pod breaks apart while the larger one keeps going; if they have the **exact same size**, **both** break apart. Pods moving the same way or moving away from each other never collide. Return the surviving pods in their final left-to-right order.',
    inputFormat: 'An array of non-zero integers `asteroids` (positive = moving right, negative = moving left).',
    outputFormat: 'Return an array of the surviving pods in left-to-right order.',
    examples: [
      { input: '[5,10,-5]', output: '[5,10]', explanation: '10 (moving right) crashes into -5 (moving left); 10 is bigger so -5 breaks, leaving [5, 10] both moving right.' },
      { input: '[8,-8]', output: '[]', explanation: '8 (right) and -8 (left) have equal size 8, so both break apart and nothing remains.' },
    ],
    constraints: ['2 <= asteroids.length <= 10^4'],
    hints: [
      'Use a stack to store surviving pods as you scan from left to right.',
      'A crash only happens when the pod on top of the stack is positive (moving right) and the new pod is negative (moving left) — resolve crashes in a loop until the new pod breaks or nothing blocks it.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-ast-s1', input: '[5,10,-5]', expectedOutput: '[5,10]' },
      { id: 'tc-wf-ast-s2', input: '[8,-8]', expectedOutput: '[]' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-ast-h1', input: '[10,2,-5]', expectedOutput: '[10]' },
      { id: 'tc-wf-ast-h2', input: '[-2,-1,1,2]', expectedOutput: '[-2,-1,1,2]' },
    ],
  },
  {
    id: 'wf-josephus-ring',
    title: 'Last Operative Standing (Josephus Ring)',
    slug: 'wf-last-operative-josephus-ring',
    difficulty: 'Medium',
    problemRating: 1380,
    complexityConstraint: '<= O(n)',
    category: 'Divide & Conquer',
    tags: ['Recursion', 'Math'],
    timeLimitMs: 1500,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: {
      functionName: 'findTheWinner',
      params: [
        { name: 'n', type: 'int' },
        { name: 'k', type: 'int' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Past IronCore\'s subterranean range-lock bulkhead, Sgt. Knox ducks into a circular relay chamber lined with `n` humming power pylons numbered `1` through `n` clockwise around the room. Viktor Kane rigged the chamber with a ruthless automated purge ring: once tripped, the defense computer shuts down every `k`-th active pylon moving clockwise until only a single master relay stays powered. If our breach rig taps a pylon that shuts off mid-hack, the whole floor floods with stun gas.\n\n' +
      'The relay count `n` and elimination step `k` flash across Ghost-7\'s terminal as the first pylon powers down. Predict the exact `1`-based number of the sole surviving relay so Knox wires straight into the one node that never goes dark.\n\n' +
      '### Your Task\n\n' +
      'The `n` relays (scouts) are numbered `1` through `n` in clockwise order. Starting from position `1` (which counts as step `1`), count `k` active positions clockwise and remove the `k`-th one from the circle. Start the next count of `k` at the very next remaining position clockwise from the one removed. Repeat until just **one** remains, and return that winner\'s `1`-based number.',
    inputFormat: 'Two positive integers: `n` (number of scouts) and `k` (counting step).',
    outputFormat: 'Return the `1`-based number of the last remaining scout.',
    examples: [
      { input: '5\n2', output: '3', explanation: 'Starting with [1, 2, 3, 4, 5] and counting by 2: 2 leaves, then 4, then 1, then 5 — leaving 3 as the winner.' },
      { input: '6\n5', output: '1', explanation: 'Counting by 5 around [1, 2, 3, 4, 5, 6] removes 5, then 4, then 6, then 2, then 3 — leaving 1.' },
    ],
    constraints: ['1 <= k, n <= 10^4'],
    hints: [
      'You can find the answer in a single loop without simulating the full circle by tracking the winner\'s 0-based index as the group grows from size 1 up to n.',
      'Start with winner = 0 for size 1; for each size i from 2 to n, update winner = (winner + k) % i, and add 1 at the end for 1-based numbering.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-jos-s1', input: '5\n2', expectedOutput: '3' },
      { id: 'tc-wf-jos-s2', input: '6\n5', expectedOutput: '1' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-jos-h1', input: '1\n1', expectedOutput: '1' },
      { id: 'tc-wf-jos-h2', input: '7\n3', expectedOutput: '4' },
    ],
  },
  {
    id: 'wf-kth-mult-table',
    title: 'Grid Telemetry Rank (Kth in Multiplication Table)',
    slug: 'wf-grid-telemetry-kth-mult-table',
    difficulty: 'Hard',
    problemRating: 1840,
    complexityConstraint: '< O(m * n)',
    category: 'Binary Search',
    tags: ['Binary Search', 'Math'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'findKthNumber',
      params: [
        { name: 'm', type: 'int' },
        { name: 'n', type: 'int' },
        { name: 'k', type: 'int' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Inside Fortress IronCore\'s underground logistics wing, while Sgt. Knox finishes sizing battery drains and armored convoy loads, Lt. Aria cracks open a massive Obsidian Eclipse artillery ledger. Kane\'s engineers generate firing channel keys from a huge `m x n` multiplication table where row `i` and column `j` multiply to give `i * j`. With up to 900 million entries in the full grid, trying to build the table in memory will lock up Ghost-7\'s field terminal instantly.\n\n' +
      'Three integers — rows `m`, columns `n`, and target rank `k` — sit highlighted on your console while heavy boots march past the corridor outside. Extract the `k`-th smallest key cleanly without building the grid so Aria can copy Kane\'s firing code and move on.\n\n' +
      '### Your Task\n\n' +
      'Consider an `m x n` multiplication table where rows are numbered `1` to `m`, columns are numbered `1` to `n`, and cell `(i, j)` holds `i * j`. If all `m * n` values were sorted from smallest to largest (keeping duplicates), return the `k`-th smallest number (`1`-based).',
    inputFormat: 'Three positive integers: `m` (rows), `n` (columns), and `k` (the `1`-based rank to find).',
    outputFormat: 'Return the `k`-th smallest integer in the `m x n` multiplication table.',
    examples: [
      { input: '3\n3\n5', output: '3', explanation: 'The 3 x 3 table values are [1, 2, 3], [2, 4, 6], [3, 6, 9]. Sorted together as [1, 2, 2, 3, 3, 4, 6, 6, 9], the 5th value is 3.' },
      { input: '2\n3\n6', output: '6', explanation: 'The 2 x 3 table values sorted are [1, 2, 2, 3, 4, 6], so the 6th value is 6.' },
    ],
    constraints: ['1 <= m, n <= 3 * 10^4', '1 <= k <= m * n'],
    hints: [
      'Binary search on the candidate answer value x between 1 and m * n instead of generating every cell.',
      'To count how many table values are <= x, sum min(n, floor(x / i)) across every row i from 1 to m.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-kmt-s1', input: '3\n3\n5', expectedOutput: '3' },
      { id: 'tc-wf-kmt-s2', input: '2\n3\n6', expectedOutput: '6' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-kmt-h1', input: '1\n5\n4', expectedOutput: '4' },
      { id: 'tc-wf-kmt-h2', input: '4\n5\n12', expectedOutput: '8' },
    ],
  },
  {
    id: 'wf-range-bit-and',
    title: 'Zero-Glitch Mask Lock (Range Bitwise AND)',
    slug: 'wf-zero-glitch-range-bit-and',
    difficulty: 'Medium',
    problemRating: 1420,
    complexityConstraint: '<= O(log n)',
    category: 'Bit Manipulation',
    tags: ['Bit Manipulation'],
    timeLimitMs: 1500,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: {
      functionName: 'rangeBitwiseAnd',
      params: [
        { name: 'left', type: 'int' },
        { name: 'right', type: 'int' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Pushing out of IronCore\'s hardware switch room after unmasking the lone spy beacon, the squad hits an armored vault door humming with blue static. Lt. Aria plugs her cable into the side panel and discovers a brutal digital lock spanning every consecutive code integer from `left` through `right` combined with bitwise `AND`. Because Kane stretched the range across up to two billion numbers, stepping through them one by one will freeze our terminal while patrols close in.\n\n' +
      'The two boundary integers `left` and `right` appear on Ghost-7\'s screen with a flashing lock timer underneath. Compute the exact bitwise `AND` across the entire inclusive range `[left, right]` fast enough to drop the vault bolts before the guards round the corner.\n\n' +
      '### Your Task\n\n' +
      'Given two non-negative integers `left` and `right` (`left <= right`), return the **bitwise AND** (`&`) of every integer from `left` through `right` inclusive (`left & (left + 1) & ... & right`). Remember that a binary bit stays `1` in the final answer only if that bit is `1` in **every** number within the range.',
    inputFormat: 'Two non-negative integers `left` and `right` (`left <= right`).',
    outputFormat: 'Return the bitwise AND of every integer in `[left, right]` inclusive.',
    examples: [
      { input: '5\n7', output: '4', explanation: 'In binary, 5 is 101, 6 is 110, and 7 is 111. Their bitwise AND is 100 in binary, which equals 4.' },
      { input: '0\n0', output: '0', explanation: 'The range contains only 0, so the bitwise AND is 0.' },
    ],
    constraints: ['0 <= left <= right <= 2^31 - 1'],
    hints: [
      'Any bit position where left and right differ must flip through 0 at least once across the range, wiping out that bit and every bit to its right.',
      'Repeatedly shift both left and right right by 1 (counting how many shifts you do) until they are equal, then shift that shared prefix back left by the same count.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-rba-s1', input: '5\n7', expectedOutput: '4' },
      { id: 'tc-wf-rba-s2', input: '0\n0', expectedOutput: '0' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-rba-h1', input: '1\n2147483647', expectedOutput: '0' },
      { id: 'tc-wf-rba-h2', input: '12\n15', expectedOutput: '12' },
    ],
  },
  {
    id: 'wf-gas-station',
    title: 'Perimeter Fuel Circuit (Circular Depot Tour)',
    slug: 'wf-perimeter-fuel-circuit-gas-station',
    difficulty: 'Medium',
    problemRating: 1480,
    complexityConstraint: '< O(n^2)',
    category: 'Greedy',
    tags: ['Greedy', 'Array'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'canCompleteCircuit',
      params: [
        { name: 'gas', type: 'int[]' },
        { name: 'cost', type: 'int[]' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Rolling safely off the cratered subterranean bridge, our armored convoy pulls onto Fortress IronCore\'s circular underground service highway ringed by `n` fuel depots. Mortar shells shake dust from the tunnel roof, and Sgt. Knox taps the lead truck\'s fuel needle — it is sitting dead empty. Capt. Vance needs one clean clockwise lap around the loop to pick up Bravo Squad\'s extraction gear without ever running dry between depots.\n\n' +
      'Two equal-length arrays, `gas` (fuel waiting at each depot) and `cost` (fuel burned reaching the next depot clockwise), land on Ghost-7\'s screen. Find the unique starting depot index that completes the full lap safely, or return `-1` if the ring cannot be finished.\n\n' +
      '### Your Task\n\n' +
      'You are given two equal-length integer arrays, `gas` and `cost`, for `n` depots numbered `0` to `n - 1`. At depot `i`, you gain `gas[i]` fuel, and driving to the next clockwise depot `(i + 1) % n` burns `cost[i]` fuel. Your tank starts empty (`0`) and has unlimited capacity.\n\n' +
      'Return the **0-based starting depot index** that lets you complete the full clockwise lap without your fuel ever dropping below `0`, or return `-1` if no starting depot works. Whenever a valid start exists, it is guaranteed to be unique.',
    inputFormat: 'Two equal-length integer arrays: `gas` (fuel gained at each depot) and `cost` (fuel needed to reach the next depot).',
    outputFormat: 'Return the valid 0-based starting depot index, or `-1` if no full lap is possible.',
    examples: [
      {
        input: '[1,2,3,4,5]\n[3,4,5,1,2]',
        output: '3',
        explanation: 'Starting at depot 3: fuel goes 0+4-1 = 3 -> at depot 4: 3+5-2 = 6 -> depot 0: 6+1-3 = 4 -> depot 1: 4+2-4 = 2 -> depot 2: 2+3-5 = 0, safely back at depot 3.',
      },
    ],
    constraints: ['1 <= n <= 10^5'],
    hints: [
      'If the sum of all gas is less than the sum of all cost, a full lap is impossible from any depot — return -1.',
      'Otherwise a valid start exists: scan left to right tracking your running tank, and whenever the tank drops below 0 at index j, none of start..j can work, so reset tank to 0 and set start = j + 1.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-gas-s1', input: '[1,2,3,4,5]\n[3,4,5,1,2]', expectedOutput: '3' },
      { id: 'tc-wf-gas-s2', input: '[2,3,4]\n[3,4,3]', expectedOutput: '-1' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-gas-h1', input: '[5,1,2,3,4]\n[4,4,1,5,1]', expectedOutput: '4' },
      { id: 'tc-wf-gas-h2', input: '[4]\n[5]', expectedOutput: '-1' },
    ],
  },
  {
    id: 'wf-modular-power',
    title: 'Quantum Key Exchange (Fast Modular Power)',
    slug: 'wf-quantum-key-exchange-mod-pow',
    difficulty: 'Medium',
    problemRating: 1460,
    complexityConstraint: '<= O(log exp)',
    category: 'Number Theory',
    tags: ['Number Theory', 'Math'],
    timeLimitMs: 1500,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: {
      functionName: 'modPow',
      params: [
        { name: 'base', type: 'int' },
        { name: 'exp', type: 'int' },
        { name: 'mod', type: 'int' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Outside Fortress IronCore\'s blast doors, sparks shower down from the power-boost box Ghost-7 just cracked, leaving one final encrypted radio handshake locking the outer firewall. Lt. Aria reads the intercept: Kane\'s cipher raises a base code `base` to an enormous exponent `exp` reaching up to one billion, then keeps only the remainder after dividing by a lock number `mod`. Trying to calculate `base^exp` outright will overflow our hardware on the spot.\n\n' +
      'The three integers `base`, `exp`, and `mod` blink steadily on Ghost-7\'s screen as IronCore\'s searchlights sweep overhead. Return the exact remainder `(base^exp) % mod` quickly and cleanly so Capt. Vance can send the spoofed handshake and unlock the last barrier of Act I.\n\n' +
      '### Your Task\n\n' +
      'Given three integers `base`, `exp`, and `mod`, return `(base^exp) % mod` — the remainder when `base` raised to the power `exp` is divided by `mod`. Remember that any number raised to `0` equals `1`, so when `exp == 0`, return `1 % mod` (which is `1` since `mod >= 2`).',
    inputFormat: 'Three integers: `base`, `exp` (non-negative exponent), and `mod` (`mod >= 2`).',
    outputFormat: 'Return the non-negative integer `(base^exp) % mod`.',
    examples: [
      { input: '2\n10\n1000', output: '24', explanation: '2^10 = 1024, and dividing 1024 by 1000 leaves a remainder of 24.' },
      { input: '3\n13\n10000', output: '4323', explanation: '3^13 = 1,594,323, and dividing by 10,000 leaves a remainder of 4323.' },
    ],
    constraints: ['1 <= base <= 10^4', '0 <= exp <= 10^9', '2 <= mod <= 10^4'],
    hints: [
      'Use repeated squaring and take % mod after every multiplication so intermediate numbers never overflow.',
      'Start with result = 1 and base = base % mod. While exp > 0: if exp is odd, update result = (result * base) % mod; then set base = (base * base) % mod and halve exp.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-mp-s1', input: '2\n10\n1000', expectedOutput: '24' },
      { id: 'tc-wf-mp-s2', input: '3\n13\n10000', expectedOutput: '4323' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-mp-h1', input: '7\n0\n13', expectedOutput: '1' },
      { id: 'tc-wf-mp-h2', input: '7\n20\n97', expectedOutput: '9' },
    ],
  },
  {
    id: 'ars-6',
    title: 'Black-Site Live-Fire 06: Circular Subarray Surge',
    slug: 'ars-circular-subarray-surge',
    difficulty: 'Medium',
    problemRating: 1620,
    complexityConstraint: '<= O(n)',
    category: 'Competitive Range',
    tags: ['Live-Fire'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: { functionName: 'maxSubarraySumCircular', params: [{ name: 'nums', type: 'int[]' }], returnType: 'int' },
    description:
      '### Field Scenario\n\n' +
      'For the final drill on Hangar Delta\'s Live-Fire Range, Lt. Aria loads a black-site perimeter simulation where sensor posts are wired into a closed loop — the very last sensor feeds straight back into the first. Capt. Vance leans against the observation glass while Sgt. Knox triggers the live-fire buzzer with a grin. Unlike a flat line of sensors, the deadliest enemy energy surge here might wrap right past the end of the array and continue back through the start.\n\n' +
      'An integer array `nums` representing readings around the circular ring streams onto Ghost-7\'s console. Find the highest possible total of any non-empty continuous slice — whether straight or wrapping around — without reusing any sensor twice, and close out Knox\'s live-fire course.\n\n' +
      '### Your Task\n\n' +
      'You are given a non-empty integer array `nums` representing a **circular** array (index `n - 1` connects directly to index `0`). Return the **maximum sum** of any non-empty continuous subarray, where each position in `nums` may be included **at most once**. If every value in `nums` is negative, you must still pick at least one element (the largest/least negative one).',
    inputFormat: 'A non-empty integer array `nums` representing values around a circle.',
    outputFormat: 'Return a single integer: the maximum sum of any non-empty continuous subarray in the ring.',
    examples: [
      { input: '[1,-2,3,-2]', output: '3', explanation: 'The single-element slice [3] gives sum 3, beating every other normal or wrap-around slice.' },
      { input: '[5,-3,5]', output: '10', explanation: 'Wrapping from the last 5 around to the first 5 skips -3 and adds up to 5 + 5 = 10.' },
    ],
    constraints: ['1 <= nums.length <= 3 * 10^4'],
    hints: [
      'A best circular subarray is either a standard non-wrapping subarray (maxSubarray) OR a wrap-around subarray, which equals (totalSum - minSubarray).',
      'Watch out when every number is negative: if maxSubarray < 0, totalSum - minSubarray would choose an empty slice (0), so just return maxSubarray in that case.',
    ],
    sampleTestCases: [
      { id: 'tc-ars-6-s1', input: '[1,-2,3,-2]', expectedOutput: '3' },
      { id: 'tc-ars-6-s2', input: '[5,-3,5]', expectedOutput: '10' },
    ],
    hiddenTestCases: [
      { id: 'tc-ars-6-h1', input: '[-3,-2,-3]', expectedOutput: '-2' },
      { id: 'tc-ars-6-h2', input: '[3,-1,2,-1]', expectedOutput: '4' },
    ],
  },
  {
    id: 'wf-merge-intervals',
    title: 'Airspace Corridor Consolidation',
    slug: 'wf-airspace-corridor-merge',
    difficulty: 'Medium',
    problemRating: 1380,
    complexityConstraint: '<= O(n log n)',
    category: 'Sorting & Intervals',
    tags: ['Sorting', 'Intervals'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'mergeIntervals',
      params: [{ name: 'intervals', type: 'int[][]' }],
      returnType: 'int[][]',
    },
    description:
      '### Field Scenario\n\n' +
      'Pushing up through the exit hatch out of the dark fiber tunnels, our squad bursts into Sector Airspace Control to find radar tables glowing bright amber. Allied recon drones and cargo teams have been radioing in their active flight windows `[start, end]` completely out of order while dodging Obsidian Eclipse patrols. With half the lanes overlapping or touching, Sgt. Knox warns that two friendly birds are minutes from crossing paths in thick cloud cover.\n\n' +
      'The raw list of unsorted windows lands on Ghost-7\'s terminal as a 2D array `intervals`. Merge every overlapping or touching flight window into one clean, sorted schedule so air control opens safe skies over the northern front.\n\n' +
      '### Your Task\n\n' +
      'You are given a 2D integer array `intervals` where each entry `[start, end]` marks a time window. Two windows **overlap** if they share any moment in time — including touching at the exact same endpoint (for example, `[1, 4]` and `[4, 5]` touch at `4` and merge into `[1, 5]`). Merge every overlapping group and return the non-overlapping intervals sorted by ascending start time.',
    inputFormat: 'A 2D integer array `intervals` where each entry is `[start, end]`.',
    outputFormat: 'Return a 2D integer array of merged non-overlapping intervals sorted by start time.',
    examples: [
      { input: '[[1,3],[2,6],[8,10],[15,18]]', output: '[[1,6],[8,10],[15,18]]', explanation: '[1, 3] and [2, 6] overlap and merge into [1, 6], while [8, 10] and [15, 18] stay separate.' },
      { input: '[[1,4],[4,5]]', output: '[[1,5]]', explanation: 'Because both windows share endpoint 4, they merge into a single window [1, 5].' },
    ],
    constraints: ['1 <= intervals.length <= 10^4', '0 <= start_i <= end_i <= 10^4'],
    hints: [
      'Sort all intervals by their start time first.',
      'Walk through the sorted intervals: if the next window starts at or before the current merged window\'s end, extend that end to max(currentEnd, nextEnd); otherwise push a new window.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-mi-s1', input: '[[1,3],[2,6],[8,10],[15,18]]', expectedOutput: '[[1,6],[8,10],[15,18]]' },
      { id: 'tc-wf-mi-s2', input: '[[1,4],[4,5]]', expectedOutput: '[[1,5]]' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-mi-h1', input: '[[6,8],[1,9],[2,4],[4,7]]', expectedOutput: '[[1,9]]' },
      { id: 'tc-wf-mi-h2', input: '[[1,2],[5,6],[3,4]]', expectedOutput: '[[1,2],[3,4],[5,6]]' },
    ],
  },
  {
    id: 'wf-house-robber',
    title: 'Silent Outpost Raiding (Non-Adjacent DP)',
    slug: 'wf-silent-outpost-raiding',
    difficulty: 'Medium',
    problemRating: 1320,
    complexityConstraint: '<= O(n)',
    category: 'Dynamic Programming',
    tags: ['Dynamic Programming'],
    timeLimitMs: 1600,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'maxNonAdjacentSupply',
      params: [{ name: 'nums', type: 'int[]' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'High above IronCore\'s subterranean missile launch tunnels, after climbing the long watchtower service shaft, the squad creeps along a dim catwalk lined with Obsidian Eclipse power-core bunkers. Each vault door holds a stash of energy cores (`nums[i]`) that our breach team needs for the final assault. Sgt. Knox spots taut tripwire cables linking every pair of side-by-side doors: cracking open two directly neighboring bunkers sets off the tunnel-wide alarm immediately.\n\n' +
      'The depot counts appear on Ghost-7\'s handheld screen as a non-negative integer array `nums`. Pick the highest-value set of vaults without ever hitting two adjacent positions so our squad strips Kane\'s launch wing in total silence.\n\n' +
      '### Your Task\n\n' +
      'Given an array of non-negative integers `nums`, select a set of depots such that **no two chosen indices sit next to each other** (you cannot pick both `i` and `i + 1`). Return the **maximum** total number of cores Ghost-7 can safely take.',
    inputFormat: 'A non-empty array of non-negative integers `nums`.',
    outputFormat: 'Return a single integer: the maximum sum obtainable without choosing any two adjacent elements.',
    examples: [
      { input: '[1,2,3,1]', output: '4', explanation: 'Raiding depot 0 (1 core) and depot 2 (3 cores) gives 1 + 3 = 4 with no adjacent depots touched.' },
      { input: '[2,7,9,3,1]', output: '12', explanation: 'Raiding depots 0 (2), 2 (9), and 4 (1) gives 2 + 9 + 1 = 12, the highest safe haul.' },
    ],
    constraints: ['1 <= nums.length <= 10^4', '0 <= nums[i] <= 400'],
    hints: [
      'At each depot i, compare skipping it (keeping the best total from i - 1) against raiding it (adding nums[i] to the best total from i - 2).',
      'You only need two variables to track the previous two best totals as you loop left to right.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-hr-s1', input: '[1,2,3,1]', expectedOutput: '4' },
      { id: 'tc-wf-hr-s2', input: '[2,7,9,3,1]', expectedOutput: '12' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-hr-h1', input: '[5]', expectedOutput: '5' },
      { id: 'tc-wf-hr-h2', input: '[10,1,1,10]', expectedOutput: '20' },
    ],
  },
  // ==================== BOOTCAMP BRIDGES & ACT I COMPLETE SET ====================
  {
    id: 'wf-boot-max-signal',
    title: 'Peak Telemetry Spike Scanner',
    slug: 'wf-boot-peak-telemetry-spike',
    difficulty: 'Easy',
    problemRating: 820,
    complexityConstraint: '<= O(n)',
    category: 'Bootcamp Basics',
    tags: ['Array', 'Loops'],
    timeLimitMs: 1200,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: {
      functionName: 'findPeakSignal',
      params: [{ name: 'readings', type: 'int[]' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Midnight wind rattles the shutters of Outpost Zero just moments after Field Radio Alpha sputters back to life and Sgt. Knox finishes counting our emergency supply crates and guard posts. Suddenly, a burst of interference from Viktor Kane\'s blackout pulse floods our valley sensor monitor with scrambled signal readings — including negative numbers coming from jammed border relays. Lt. Aria leans over Ghost-7\'s shoulder, trying to trace the single strongest spike back to its source.\n\n' +
      'The full batch of sensor readings lands on your terminal as a non-empty integer array `readings`. Find and return the single largest number in `readings` — even if every sensor on the board went negative — so Aria locks onto where Kane\'s attack began.\n\n' +
      '### Your Task\n\n' +
      'You are given a non-empty integer array `readings` (which may contain negative numbers, zeros, or positive numbers). Find and return the **largest** integer in `readings`. Make sure your code handles arrays where every single reading is negative.',
    inputFormat: 'A non-empty integer array `readings`.',
    outputFormat: 'Return the single largest integer in `readings`.',
    examples: [
      { input: '[12,45,7,89,23]', output: '89', explanation: 'Checking all five numbers shows 89 is the largest reading.' },
      { input: '[-5,-2,-19]', output: '-2', explanation: 'Among all-negative values, -2 is greater than -5 and -19 (do not start your best variable at 0!).' },
    ],
    constraints: ['1 <= readings.length <= 10^4', '-10^5 <= readings[i] <= 10^5'],
    hints: [
      'Start with best = readings[0] (never 0), then loop from index 1 to the end and update best whenever a reading is larger.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-bms-s1', input: '[12,45,7,89,23]', expectedOutput: '89' },
      { id: 'tc-wf-bms-s2', input: '[-5,-2,-19]', expectedOutput: '-2' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-bms-h1', input: '[42]', expectedOutput: '42' },
      { id: 'tc-wf-bms-h2', input: '[100,99,100,101,5]', expectedOutput: '101' },
    ],
  },
  {
    id: 'wf-boot-char-freq',
    title: 'Beacon Distress Character Count',
    slug: 'wf-boot-beacon-char-count',
    difficulty: 'Easy',
    problemRating: 840,
    complexityConstraint: '<= O(n)',
    category: 'Bootcamp Basics',
    tags: ['String', 'Loops'],
    timeLimitMs: 1200,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: {
      functionName: 'countBeaconChar',
      params: [
        { name: 'transmission', type: 'string' },
        { name: 'target', type: 'string' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Minutes after tracing the blackout spike at Outpost Zero, a weak, crackling transmission breaks through the midnight static on Field Radio Alpha. Lt. Aria cranks the headset volume and catches a faint SOS — trapped survivors from Bravo Squad are tapping short coded alerts out of the northern hills before their batteries die. Before passing the alert up to Capt. Vance, Aria needs to verify Bravo\'s distress code by counting one exact flag character.\n\n' +
      'The raw alert text `transmission` and a single-character flag `target` flash onto Ghost-7\'s screen. Count exactly how many times `target` appears inside `transmission` so Command confirms Bravo Squad is alive and prepares our rescue push.\n\n' +
      '### Your Task\n\n' +
      'You are given a string `transmission` and a single-character string `target`. Count and return the exact number of times `target` appears anywhere inside `transmission`, or return `0` if it never appears.',
    inputFormat: 'A string `transmission` followed by a single-character string `target`.',
    outputFormat: 'Return the exact count of how many times `target` appears in `transmission`.',
    examples: [
      { input: 'ALPHA_ALPHA\nA', output: '4', explanation: 'The character "A" shows up 4 times in "ALPHA_ALPHA" (at indices 0, 4, 6, and 10).' },
      { input: 'ECLIPSE\nX', output: '0', explanation: 'The character "X" does not appear anywhere inside "ECLIPSE", so the count is 0.' },
    ],
    constraints: ['1 <= transmission.length <= 10^4', 'target.length == 1'],
    hints: [
      'Start a counter at 0, loop over every character in transmission, and add 1 whenever the character matches target[0].',
    ],
    sampleTestCases: [
      { id: 'tc-wf-bcf-s1', input: 'ALPHA_ALPHA\nA', expectedOutput: '4' },
      { id: 'tc-wf-bcf-s2', input: 'ECLIPSE\nX', expectedOutput: '0' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-bcf-h1', input: 'ZZZZ\nZ', expectedOutput: '4' },
      { id: 'tc-wf-bcf-h2', input: 'SIGNAL_09\n9', expectedOutput: '1' },
    ],
  },
  {
    id: 'wf-spiral-matrix',
    title: 'Orbital Spiral Matrix Scan',
    slug: 'wf-spiral-matrix-scan',
    difficulty: 'Medium',
    problemRating: 1380,
    complexityConstraint: '<= O(m * n)',
    category: 'Arrays & Matrices',
    tags: ['Matrix', 'Simulation'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'spiralOrder',
      params: [{ name: 'matrix', type: 'int[][]' }],
      returnType: 'int[]',
    },
    description:
      '### Field Scenario\n\n' +
      'With Bunker One\'s sentry line silenced and rogue radio bands swept clean, the squad stands before the bunker\'s heavy central map vault. Capt. Vance cracks the steel cover and pulls a live rectangular room-code scan onto Ghost-7\'s terminal — inside those encrypted memory blocks sit the coordinates pointing toward Bravo Squad\'s trail. To block casual thieves, Kane stored Bunker One\'s security key in an inward clockwise spiral wrapping from the outer wall straight to the center.\n\n' +
      'The full `m x n` grid `matrix` now glows on your display while distant blasts shake the ceiling dust loose. Read out every single cell in exact clockwise spiral order so Vance unlocks Bunker One\'s files and pushes us into the comms archive.\n\n' +
      '### Your Task\n\n' +
      'You are given an `m x n` 2D integer grid `matrix` (`m` rows and `n` columns). Return a single 1D array listing every cell in **clockwise spiral order**: start at `(0, 0)`, move right across the top row, down the right column, left across the bottom row, up the left column, and keep spiraling inward until every cell has been visited exactly once.',
    inputFormat: 'A 2D integer array `matrix` with `m` rows and `n` columns.',
    outputFormat: 'Return a 1D integer array containing all numbers in clockwise spiral order.',
    examples: [
      { input: '[[1,2,3],[4,5,6],[7,8,9]]', output: '[1,2,3,6,9,8,7,4,5]', explanation: 'Move right (1, 2, 3), down (6, 9), left (8, 7), up (4), and right into the center (5).' },
      { input: '[[1,2,3,4],[5,6,7,8],[9,10,11,12]]', output: '[1,2,3,4,8,12,11,10,9,5,6,7]', explanation: 'Trace the outer ring clockwise (1, 2, 3, 4, 8, 12, 11, 10, 9, 5), then move right along the inner strip (6, 7).' },
    ],
    constraints: ['1 <= m, n <= 100'],
    hints: [
      'Track four boundaries (top, bottom, left, right) and shrink each boundary immediately after walking along that edge.',
      'Before walking left along the bottom edge, verify top <= bottom; before walking up the left edge, verify left <= right so single-row or single-column remnants are not repeated.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-sm-s1', input: '[[1,2,3],[4,5,6],[7,8,9]]', expectedOutput: '[1,2,3,6,9,8,7,4,5]' },
      { id: 'tc-wf-sm-s2', input: '[[1,2,3,4],[5,6,7,8],[9,10,11,12]]', expectedOutput: '[1,2,3,4,8,12,11,10,9,5,6,7]' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-sm-h1', input: '[[7]]', expectedOutput: '[7]' },
      { id: 'tc-wf-sm-h2', input: '[[1,2],[3,4]]', expectedOutput: '[1,2,4,3]' },
    ],
  },
  {
    id: 'wf-valid-anagram',
    title: 'Scrambled Callsign Permutation Check',
    slug: 'wf-scrambled-callsign-anagram',
    difficulty: 'Easy',
    problemRating: 920,
    complexityConstraint: '<= O(n)',
    category: 'Hashing & Strings',
    tags: ['Hash Table', 'String'],
    timeLimitMs: 1500,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: {
      functionName: 'isAnagram',
      params: [
        { name: 's', type: 'string' },
        { name: 't', type: 'string' },
      ],
      returnType: 'boolean',
    },
    description:
      '### Field Scenario\n\n' +
      'Stepping past Bunker One\'s open map vault into its smoky comms and supply room, our boots crunch across piles of shredded supply logs and half-wiped hard drives. Lt. Aria pulls two radio transcripts off a sparking recorder and frowns — Obsidian Eclipse mimics have been disguising intercepted squad callsigns by shuffling their exact letters into a new order. If Capt. Vance answers a fake patrol, our team walks straight into an ambush.\n\n' +
      'Two lowercase strings `s` and `t` flash side by side on Ghost-7\'s screen. Check whether `t` is a true letter-for-letter anagram of `s` so Aria separates genuine IronHorizon callsigns from Kane\'s forged decoys.\n\n' +
      '### Your Task\n\n' +
      'Given two lowercase English strings `s` and `t`, return `true` if `t` is an **anagram** of `s`, and `false` otherwise. Two words are anagrams if they use the **exact same letters the exact same number of times** (in any order). If `s` and `t` have different lengths, they can never be anagrams.',
    inputFormat: 'Two lowercase strings `s` and `t`.',
    outputFormat: 'Return `true` if `t` is an anagram of `s`, or `false` otherwise.',
    examples: [
      { input: 'ironhorizon\nhorizoniron', output: 'true', explanation: 'Both strings contain the exact same letters with identical counts, just rearranged.' },
      { input: 'radar\nradio', output: 'false', explanation: '"radar" has two r\'s and two a\'s, while "radio" uses i and o instead, so the counts do not match.' },
    ],
    constraints: ['1 <= s.length, t.length <= 5 * 10^4'],
    hints: [
      'Return false right away if s and t do not have the same length.',
      'Keep a 26-slot integer array for letters a through z: add 1 for each letter in s, subtract 1 for each letter in t, and confirm every slot finishes at 0.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-va-s1', input: 'ironhorizon\nhorizoniron', expectedOutput: 'true' },
      { id: 'tc-wf-va-s2', input: 'radar\nradio', expectedOutput: 'false' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-va-h1', input: 'a\na', expectedOutput: 'true' },
      { id: 'tc-wf-va-h2', input: 'ab\na', expectedOutput: 'false' },
    ],
  },
  {
    id: 'wf-first-unique-char',
    title: 'First Unrepeated Intercept Signal',
    slug: 'wf-first-unique-intercept',
    difficulty: 'Easy',
    problemRating: 960,
    complexityConstraint: '<= O(n)',
    category: 'Hashing & Strings',
    tags: ['Hash Table', 'String'],
    timeLimitMs: 1500,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: {
      functionName: 'firstUniqChar',
      params: [{ name: 's', type: 'string' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Deeper inside Bunker One\'s comms archive, sparks pop from a dying tape deck as Sgt. Knox catches Kane\'s decoy bots flooding a lowercase radio stream with junk letters. The trick is sneaky yet consistent: every fake decoy symbol repeats two or more times across the broadcast to drown out our real coordinates. Only the very first character that never repeats anywhere in the entire message marks the genuine trigger.\n\n' +
      'That noisy lowercase string `s` streams directly onto Ghost-7\'s terminal before the backup drive wipes itself clean. Find the 0-based index of the first non-repeating character — or return `-1` if every letter repeats — so Knox saves the archive key in time.\n\n' +
      '### Your Task\n\n' +
      'Given a lowercase string `s`, find the **first** character (from left to right) that appears **exactly once** in the whole string, and return its **0-based index**. If every character repeats at least once, return `-1`.',
    inputFormat: 'A non-empty lowercase string `s`.',
    outputFormat: 'Return the 0-based index of the first non-repeating character, or `-1` if every character repeats.',
    examples: [
      { input: 'obsidianbeacon', output: '2', explanation: 'Index 0 ("o") repeats later at index 12 and index 1 ("b") repeats at index 8, while index 2 ("s") appears only once.' },
      { input: 'aabbcc', output: '-1', explanation: 'Every letter ("a", "b", "c") appears twice, so no character is unique.' },
    ],
    constraints: ['1 <= s.length <= 10^5'],
    hints: [
      'Do two fast passes: first count how many times each letter appears in s, then scan s from index 0 and return the first index whose letter count equals 1.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-fuc-s1', input: 'obsidianbeacon', expectedOutput: '2' },
      { id: 'tc-wf-fuc-s2', input: 'aabbcc', expectedOutput: '-1' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-fuc-h1', input: 'iron', expectedOutput: '0' },
      { id: 'tc-wf-fuc-h2', input: 'radar', expectedOutput: '2' },
    ],
  },
  {
    id: 'wf-contiguous-binary-subarray',
    title: 'Balanced Binary Signal Segment',
    slug: 'wf-balanced-binary-segment',
    difficulty: 'Medium',
    problemRating: 1460,
    complexityConstraint: '<= O(n)',
    category: 'Hashing & Prefix Sums',
    tags: ['Prefix Sum', 'Hash Table'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'findMaxLength',
      params: [{ name: 'nums', type: 'int[]' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Just as Ghost-7 reaches the final comms locker holding the map toward Red Dam, Viktor Kane\'s voice cuts over the bunker intercom with a mocking sneer. Every terminal in the room locks up and floods with an endless binary stream of `0`s and `1`s designed to bury our decryption key. Lt. Aria grabs Ghost-7\'s shoulder: Kane\'s override latch only opens for the longest continuous slice holding an exact equal mix of `0`s and `1`s.\n\n' +
      'The binary sequence lands on your screen as an integer array `nums` made purely of `0`s and `1`s. Measure the length of the longest balanced continuous subarray to shatter Kane\'s comms lock and open the road to Red Dam.\n\n' +
      '### Your Task\n\n' +
      'You are given an integer array `nums` containing only `0`s and `1`s. Return the **maximum length** of a **continuous subarray** (side-by-side elements with no gaps) that contains the exact same count of `0`s and `1`s. If no non-empty balanced subarray exists (for instance, all `0`s or all `1`s), return `0`.',
    inputFormat: 'An integer array `nums` containing only `0`s and `1`s.',
    outputFormat: 'Return the length of the longest continuous subarray with equal numbers of `0`s and `1`s (`0` if none exists).',
    examples: [
      { input: '[0,1]', output: '2', explanation: 'The whole array [0, 1] has one 0 and one 1, giving length 2.' },
      { input: '[0,1,0,0,1,1,0]', output: '6', explanation: 'The continuous slice [0, 1, 0, 0, 1, 1] (or [1, 0, 0, 1, 1, 0]) contains three 0s and three 1s, giving length 6.' },
    ],
    constraints: ['1 <= nums.length <= 10^5'],
    hints: [
      'Treat each 0 as -1 and each 1 as +1, then keep a running balance sum — whenever the same balance appears twice, the slice between those positions has equal 0s and 1s.',
      'Save only the FIRST index where each running balance occurs in a hash map (seeded with balance 0 at index -1) so each repeat gives the longest possible span.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-cbs-s1', input: '[0,1]', expectedOutput: '2' },
      { id: 'tc-wf-cbs-s2', input: '[0,1,0,0,1,1,0]', expectedOutput: '6' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-cbs-h1', input: '[0,0,0,0]', expectedOutput: '0' },
      { id: 'tc-wf-cbs-h2', input: '[0,1,1,0,1,1,1,0]', expectedOutput: '4' },
    ],
  },
  {
    id: 'wf-three-sum-closest',
    title: 'Tri-Relay Interference Convergence',
    slug: 'wf-tri-relay-closest',
    difficulty: 'Medium',
    problemRating: 1360,
    complexityConstraint: '<= O(n^2)',
    category: 'Two Pointers',
    tags: ['Two Pointers', 'Sorting'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'threeSumClosest',
      params: [
        { name: 'nums', type: 'int[]' },
        { name: 'target', type: 'int' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Rain lashes the concrete parapet of Red Dam moments after Ghost-7 sorts the alert board, when Obsidian Eclipse gunship drones swoop out of the storm clouds. Lt. Aria sprints to three portable signal emitters bolted along the walkway, shouting that combining three distinct channels will knock the drones out of the sky. Capt. Vance grabs cover behind a winch and orders Ghost-7 to land the combined total as close as possible to the jamming frequency `target`.\n\n' +
      'An integer array `nums` of available emitter frequencies and the exact `target` value flash across your screen while tracer fire sparks off the concrete. Pick three elements at three different positions whose sum lands closest to `target` and drop Kane\'s drone cover.\n\n' +
      '### Your Task\n\n' +
      'You are given an integer array `nums` (containing at least 3 numbers) and an integer `target`. Pick **three elements at three different indices** in `nums` whose sum is **as close as possible** to `target` (minimizing `|sum - target|`), and return that exact three-element **sum**. Every test case is guaranteed to have a unique closest sum.',
    inputFormat: 'An integer array `nums` (length at least 3) and an integer `target`.',
    outputFormat: 'Return the sum of the three elements whose total is closest to `target`.',
    examples: [
      {
        input: '[-1,2,1,-4]\n1',
        output: '2',
        explanation: 'Picking -1, 2, and 1 gives a sum of 2, which is only 1 away from target 1 — closer than any other triple.',
      },
    ],
    constraints: ['3 <= nums.length <= 500'],
    hints: [
      'Sort the array first, then loop over each first element nums[i].',
      'For each i, place left = i + 1 and right = n - 1: if the triple sum is less than target move left forward, if greater move right backward, and track whichever sum lands closest to target.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-3sc-s1', input: '[-1,2,1,-4]\n1', expectedOutput: '2' },
      { id: 'tc-wf-3sc-s2', input: '[0,0,0]\n1', expectedOutput: '0' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-3sc-h1', input: '[1,1,1,0]\n-100', expectedOutput: '2' },
      { id: 'tc-wf-3sc-h2', input: '[4,0,5,-5,3,3,0,-4,-5]\n-2', expectedOutput: '-2' },
    ],
  },
  {
    id: 'wf-char-replacement',
    title: 'Budgeted Carrier Override Window',
    slug: 'wf-budgeted-carrier-override',
    difficulty: 'Medium',
    problemRating: 1440,
    complexityConstraint: '<= O(n)',
    category: 'Sliding Window',
    tags: ['Sliding Window', 'String'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'characterReplacement',
      params: [
        { name: 's', type: 'string' },
        { name: 'k', type: 'int' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'High on fog-shrouded Watchtower Ridge, icy gusts whip across steel antenna towers as Kane\'s hillside jammers chop our squad\'s radio carrier into jagged static. Capt. Vance checks the battery readout on our portable override rig: there is just enough power left to replace **at most `k`** corrupted letters in our uppercase broadcast string `s`. Lt. Aria needs the longest unbroken run of one single letter to punch a steady distress signal over the ridge.\n\n' +
      'The corrupted transmission `s` and our exact replacement limit `k` blink on Ghost-7\'s terminal while ridge spotlights sweep the mist below. Calculate the longest uniform single-letter substring you can forge within `k` swaps so our squad regains contact with Command.\n\n' +
      '### Your Task\n\n' +
      'You are given an uppercase English string `s` and a non-negative integer `k`. You may pick up to `k` positions in `s` and replace each of them with any uppercase letter. Return the length of the **longest continuous substring** (side-by-side characters with no gaps) made entirely of the same letter after at most `k` replacements.',
    inputFormat: 'An uppercase string `s` and a non-negative integer `k` (maximum replacements allowed).',
    outputFormat: 'Return the maximum length of a continuous single-letter substring achievable.',
    examples: [
      { input: 'ABAB\n2', output: '4', explanation: 'Replacing both "B"s with "A"s (or both "A"s with "B"s) creates "AAAA" of length 4.' },
      { input: 'AABABBA\n1', output: '4', explanation: 'Replacing the "B" at index 2 with "A" produces "AAAABBA", which contains a 4-letter run "AAAA".' },
    ],
    constraints: ['1 <= s.length <= 10^5', '0 <= k <= s.length'],
    hints: [
      'Slide a window [left..right] across s while counting how many times each letter appears inside the window.',
      'A window of length W can be made uniform if (W - highestLetterCountInWindow) <= k; whenever more than k replacements would be needed, move left forward by 1.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-cr-s1', input: 'ABAB\n2', expectedOutput: '4' },
      { id: 'tc-wf-cr-s2', input: 'AABABBA\n1', expectedOutput: '4' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-cr-h1', input: 'AAAA\n0', expectedOutput: '4' },
      { id: 'tc-wf-cr-h2', input: 'ABCDE\n1', expectedOutput: '2' },
    ],
  },
  {
    id: 'wf-permutation-in-string',
    title: 'Kill-Switch Cipher Window',
    slug: 'wf-kill-switch-cipher-window',
    difficulty: 'Medium',
    problemRating: 1450,
    complexityConstraint: '<= O(n)',
    category: 'Sliding Window',
    tags: ['Sliding Window', 'String', 'Hash Table'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'checkInclusion',
      params: [
        { name: 's1', type: 'string' },
        { name: 's2', type: 'string' },
      ],
      returnType: 'boolean',
    },
    description:
      '### Field Scenario\n\n' +
      'Moments after stabilizing Watchtower Ridge\'s override carrier, Lt. Aria intercepts an armed kill-switch humming beneath the static. Kane scrambled the signature letters so exact scanners miss it.\n\n' +
      'Sgt. Knox braces beside the ridge antennas while Capt. Vance monitors the broadcast. Detect whether any unbroken stretch of the live radio stream holds an exact rearrangement of the signature.\n\n' +
      '### Your Task\n\n' +
      'You are given two lowercase English strings `s1` (the kill-switch signature) and `s2` (the continuous radio stream). Return `true` if `s2` contains a **continuous substring** that is a **permutation** (exact rearrangement with the same letters and identical counts in any order, no extra characters in between) of `s1`, or `false` otherwise.\n\n' +
      'If `s1` is longer than `s2`, no valid substring can exist, so return `false`.',
    inputFormat: 'Line 1: signature string `s1`.\nLine 2: live stream string `s2`.',
    outputFormat: 'Return `true` if `s2` contains a continuous permutation of `s1`, or `false` otherwise.',
    examples: [
      {
        input: 'ab\neidbaooo',
        output: 'true',
        explanation: 'The substring "ba" inside "eidbaooo" contains one "b" and one "a", matching "ab".',
      },
      {
        input: 'ab\neidboaoo',
        output: 'false',
        explanation: 'No two neighboring letters in "eidboaoo" consist of one "a" and one "b".',
      },
    ],
    constraints: ['1 <= s1.length, s2.length <= 10^4', 's1 and s2 consist of lowercase English letters a-z.'],
    hints: [
      'Any permutation of s1 must have the exact same length as s1 and identical counts for all 26 lowercase letters.',
      'Slide a fixed-length window of size s1.length across s2, adding the incoming right letter and removing the outgoing left letter in O(1) per step while tracking how many of the 26 letter counts match.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-pis-s1', input: 'ab\neidbaooo', expectedOutput: 'true' },
      { id: 'tc-wf-pis-s2', input: 'ab\neidboaoo', expectedOutput: 'false' },
      { id: 'tc-wf-pis-s3', input: 'adc\ndcda', expectedOutput: 'true' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-pis-h1', input: 'hello\nooolleoooleh', expectedOutput: 'false' },
      { id: 'tc-wf-pis-h2', input: 'abcd\nabc', expectedOutput: 'false' },
      { id: 'tc-wf-pis-h3', input: 'a\na', expectedOutput: 'true' },
      { id: 'tc-wf-pis-h4', input: 'aab\ncbbaabz', expectedOutput: 'true' },
      { id: 'tc-wf-pis-h5', input: 'xyz\nabcdefghizyx', expectedOutput: 'true' },
    ],
  },
  {
    id: 'wf-min-window-sub',
    title: 'Minimum Coverage Intercept Window',
    slug: 'wf-minimum-coverage-intercept',
    difficulty: 'Hard',
    problemRating: 1860,
    complexityConstraint: '<= O(n)',
    category: 'Sliding Window',
    tags: ['Sliding Window', 'Hash Table'],
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'minWindow',
      params: [
        { name: 's', type: 'string' },
        { name: 't', type: 'string' },
      ],
      returnType: 'string',
    },
    description:
      '### Field Scenario\n\n' +
      'With the hillside jammers on Watchtower Ridge flickering under Lt. Aria\'s counter-signal, Viktor Kane cuts straight across our squad frequency with a cold challenge. He blasts a massive scrambled broadcast onto every headset, boasting that our ridge shutdown key is hidden inside the noise if Ghost-7 is sharp enough to cut it clean. Capt. Vance orders Aria to record the full transmission before the ridge antenna array reboots.\n\n' +
      'Two strings drop onto your terminal: the long intercepted broadcast `s` and the exact required key characters `t`. Carve out the shortest continuous slice of `s` containing every single letter of `t` (with full duplicate counts) to silence Watchtower Ridge and push on toward the artillery bunker.\n\n' +
      '### Your Task\n\n' +
      'You are given two strings `s` and `t`. Return the **shortest continuous substring** of `s` that contains **every character of `t`**, including duplicate counts (if `t` has two `"A"`s, your slice must have at least two `"A"`s). The characters from `t` can appear in any order with extra characters in between. Every test case guarantees one unique shortest valid substring exists.',
    inputFormat: 'A transmission string `s` and a required key string `t`.',
    outputFormat: 'Return the shortest continuous substring of `s` containing every character of `t`.',
    examples: [
      { input: 'ADOBECODEBANC\nABC', output: 'BANC', explanation: '"BANC" is the shortest slice of "ADOBECODEBANC" that contains "A", "B", and "C".' },
      { input: 'IRONHORIZON\nRZ', output: 'RIZ', explanation: '"RIZ" (indices 6..8) is the shortest slice containing both "R" and "Z".' },
    ],
    constraints: ['1 <= s.length, t.length <= 10^5'],
    hints: [
      'Use a sliding window [left..right] with a frequency map of the required characters in t.',
      'Expand right until all required character counts are satisfied, then shrink left as much as possible while staying valid and save the shortest window found.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-mws-s1', input: 'ADOBECODEBANC\nABC', expectedOutput: 'BANC' },
      { id: 'tc-wf-mws-s2', input: 'IRONHORIZON\nRZ', expectedOutput: 'RIZ' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-mws-h1', input: 'XABYXC\nXY', expectedOutput: 'YX' },
      { id: 'tc-wf-mws-h2', input: 'SIGNALRELAY\nLY', expectedOutput: 'LAY' },
    ],
  },
  {
    id: 'wf-largest-histogram',
    title: 'Citadel Shield Barrier Histogram',
    slug: 'wf-citadel-largest-histogram',
    difficulty: 'Hard',
    problemRating: 1840,
    complexityConstraint: '<= O(n)',
    category: 'Monotonic Stack',
    tags: ['Stack', 'Monotonic Stack'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'largestRectangleArea',
      params: [{ name: 'heights', type: 'int[]' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'With the artillery bunker\'s weapon consoles freed and the launch tunnel cleared, one towering obstacle blocks the stairwell leading down into the dark maintenance tunnels. Viktor Kane dropped a stepped curtain of upright armored shield panels across the bay — each panel one unit wide, standing shoulder to shoulder at jagged, uneven heights. Over the crackling intercom, Kane dares Ghost-7 to break through before bunker reinforcements seal the deck.\n\n' +
      'Sgt. Knox arms our last shaped breach charge as the panel heights land on your screen as an integer array `heights`. Calculate the largest solid rectangular area that fits completely inside the stepped barrier so Knox blows a clean hole straight into the tunnels below.\n\n' +
      '### Your Task\n\n' +
      'You are given an array of non-negative integers `heights`, where each bar has width `1` and height `heights[i]`. Any rectangle resting along the base across a continuous stretch of bars from `L` to `R` has width `R - L + 1` and height equal to at most the **shortest bar** in that stretch. Return the **largest rectangular area** (`width * height`) that fits completely inside the bars.',
    inputFormat: 'An array of non-negative integers `heights` giving bar heights from left to right (each bar has width `1`).',
    outputFormat: 'Return a single integer: the largest rectangular area that fits inside the histogram.',
    examples: [
      { input: '[2,1,5,6,2,3]', output: '10', explanation: 'Bars of height 5 and 6 (indices 2 and 3) hold a rectangle of width 2 and height 5, giving area 2 * 5 = 10.' },
      { input: '[2,4]', output: '4', explanation: 'Either the bar of height 4 alone (1 * 4 = 4) or both bars at height 2 (2 * 2 = 4) gives a maximum area of 4.' },
    ],
    constraints: ['1 <= heights.length <= 10^5'],
    hints: [
      'Keep a stack of bar indices whose heights stay in increasing order.',
      'Whenever a shorter bar arrives at index i, pop taller bars from the stack: each popped bar spans from the new stack top (left edge) to i (right edge), letting you compute its widest rectangle right away.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-lh-s1', input: '[2,1,5,6,2,3]', expectedOutput: '10' },
      { id: 'tc-wf-lh-s2', input: '[2,4]', expectedOutput: '4' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-lh-h1', input: '[0,9]', expectedOutput: '9' },
      { id: 'tc-wf-lh-h2', input: '[4,2,0,3,2,5]', expectedOutput: '6' },
    ],
  },
  {
    id: 'wf-remove-nth-end',
    title: 'Excise Trailing Courier Relay',
    slug: 'wf-remove-nth-courier-end',
    difficulty: 'Medium',
    problemRating: 1280,
    complexityConstraint: '<= O(n)',
    category: 'Linked Lists',
    tags: ['Linked List', 'Two Pointers'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'linked_list',
    functionSignature: {
      functionName: 'removeNthFromEnd',
      params: [
        { name: 'head', type: 'ListNode' },
        { name: 'n', type: 'int' },
      ],
      returnType: 'ListNode',
    },
    description:
      '### Field Scenario\n\n' +
      'Moving deeper through the damp, echoing fiber-optic tunnels after splicing the twin supply convoys, Capt. Vance suddenly raises a fist to halt the squad. Lt. Aria\'s line scanner glows sharp crimson along our main one-way courier relay chain — Obsidian Eclipse sneaked a listening wiretap onto the cable exactly `n` checkpoints back from the tail end. Leaving that compromised node wired in feeds every single squad order straight to Kane.\n\n' +
      'The relay chain\'s starting node `head` and backward offset `n` appear on Ghost-7\'s portable terminal while Sgt. Knox readies the wire cutters. Unlink that single `n`-th node from the end cleanly and keep the rest of the chain intact.\n\n' +
      '### Your Task\n\n' +
      'You are given the `head` of a **singly linked list** and a positive integer `n` (`1 <= n <= list length`). Remove the **`n`-th node from the end** (`n = 1` means the very last node, `n = 2` means the second-to-last node, and `n = list length` means the very first node) and return the head of the updated list. If removing that node leaves the list empty, return `null` (`[]`).',
    inputFormat: 'A singly linked list `head` followed by a `1`-based integer `n` counting backward from the end.',
    outputFormat: 'Return the head of the linked list with the `n`-th node from the end removed.',
    examples: [
      { input: '[1,2,3,4,5]\n2', output: '[1,2,3,5]', explanation: 'Counting 2 from the end (5 is 1st, 4 is 2nd) removes node 4, leaving [1, 2, 3, 5].' },
      { input: '[1]\n1', output: '[]', explanation: 'Removing the only node leaves an empty linked list [].' },
    ],
    constraints: ['1 <= nodes <= 30', '1 <= n <= nodes'],
    hints: [
      'Attach a placeholder node right before head so removing the original head node requires no special-case code.',
      'Advance a fast pointer n steps ahead of a slow pointer, then move both together one step at a time until fast hits the last node — slow will stop right before the node to remove.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-rne-s1', input: '[1,2,3,4,5]\n2', expectedOutput: '[1,2,3,5]' },
      { id: 'tc-wf-rne-s2', input: '[1]\n1', expectedOutput: '[]' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-rne-h1', input: '[1,2]\n1', expectedOutput: '[1]' },
      { id: 'tc-wf-rne-h2', input: '[1,2]\n2', expectedOutput: '[2]' },
    ],
  },
  {
    id: 'wf-reverse-k-group',
    title: 'Atomic K-Squad Relay Inversion',
    slug: 'wf-atomic-k-group-reverse',
    difficulty: 'Hard',
    problemRating: 1920,
    complexityConstraint: '<= O(n)',
    category: 'Linked Lists',
    tags: ['Linked List', 'Recursion'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'linked_list',
    functionSignature: {
      functionName: 'reverseKGroup',
      params: [
        { name: 'head', type: 'ListNode' },
        { name: 'k', type: 'int' },
      ],
      returnType: 'ListNode',
    },
    description:
      '### Field Scenario\n\n' +
      'At the heavy steel ladder hatch separating the dark fiber tunnels from Sector Airspace Control overhead, Viktor Kane\'s packet sniffers lock down our last intact courier relay line. To slip past his deep-packet tripwires and pop the tunnel hatch, IronHorizon couriers scramble the route by reversing every full block of `k` checkpoints backward along the chain. Any smaller leftover group trailing at the very end must stay untouched so the exit beacon still aligns.\n\n' +
      'The relay chain `head` and group size `k` glow on Ghost-7\'s screen while cold air drafts down through the hatch seam above. Flip every complete consecutive group of `k` nodes cleanly to spoof Kane\'s scanner and climb into Sector Airspace Control.\n\n' +
      '### Your Task\n\n' +
      'You are given the `head` of a **singly linked list** and a positive integer `k`. Going from the start of the list, reverse every consecutive full group of `k` nodes in place. If the remaining nodes at the end are **strictly fewer than `k`**, keep them in their original order. Return the head of the updated linked list.',
    inputFormat: 'A singly linked list `head` and a positive integer group size `k`.',
    outputFormat: 'Return the head of the linked list after reversing every full group of `k` nodes.',
    examples: [
      { input: '[1,2,3,4,5]\n2', output: '[2,1,4,3,5]', explanation: 'Group [1, 2] flips to [2, 1], group [3, 4] flips to [4, 3], and the lone trailing node [5] stays in place.' },
      { input: '[1,2,3,4,5]\n3', output: '[3,2,1,4,5]', explanation: 'Group [1, 2, 3] flips to [3, 2, 1]; only two nodes [4, 5] remain (fewer than 3), so they keep their original order.' },
    ],
    constraints: ['1 <= k <= nodes <= 5000'],
    hints: [
      'Attach a placeholder node before head and process one group of k nodes at a time.',
      'Before reversing, walk k steps ahead to confirm a full group of k nodes exists; if it does, reverse those k links and reconnect the previous tail and next group cleanly.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-rkg-s1', input: '[1,2,3,4,5]\n2', expectedOutput: '[2,1,4,3,5]' },
      { id: 'tc-wf-rkg-s2', input: '[1,2,3,4,5]\n3', expectedOutput: '[3,2,1,4,5]' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-rkg-h1', input: '[1,2]\n1', expectedOutput: '[1,2]' },
      { id: 'tc-wf-rkg-h2', input: '[1,2,3,4]\n4', expectedOutput: '[4,3,2,1]' },
    ],
  },
  {
    id: 'wf-insert-interval',
    title: 'Priority Sortie Corridor Insertion',
    slug: 'wf-priority-sortie-insert-interval',
    difficulty: 'Medium',
    problemRating: 1360,
    complexityConstraint: '<= O(n)',
    category: 'Sorting & Intervals',
    tags: ['Intervals', 'Sorting'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'insertInterval',
      params: [
        { name: 'intervals', type: 'int[][]' },
        { name: 'newInterval', type: 'int[]' },
      ],
      returnType: 'int[][]',
    },
    description:
      '### Field Scenario\n\n' +
      'Minutes after Ghost-7 untangles the overlapping drone corridors inside Sector Airspace Control, an urgent Mayday bursts across the control-room speakers. An allied rescue chopper carrying wounded scouts is diving in through enemy flak and needs an immediate safe landing window. Capt. Vance grabs the headset and calls out the chopper\'s urgent flight slot `newInterval`, asking Ghost-7 to weave it cleanly into our already-sorted, conflict-free schedule.\n\n' +
      'Your console displays the clean sorted array `intervals` alongside the urgent incoming window `newInterval`. Insert the new flight and merge every window it overlaps or touches so air control guides the rescue bird onto the tarmac without a midair collision.\n\n' +
      '### Your Task\n\n' +
      'You are given a 2D array `intervals` of non-overlapping `[start, end]` windows already sorted by ascending start time (note that `intervals` may be empty), plus a new window `newInterval = [newStart, newEnd]`. Insert `newInterval` and **merge any windows that overlap or touch at an endpoint** (for example, `[1, 3]` and `[2, 5]` merge into `[1, 5]`). Return the updated schedule, still sorted and non-overlapping.',
    inputFormat: 'A sorted 2D array of non-overlapping `intervals` and a 2-element array `newInterval`.',
    outputFormat: 'Return the updated 2D array of sorted, non-overlapping intervals.',
    examples: [
      { input: '[[1,3],[6,9]]\n[2,5]', output: '[[1,5],[6,9]]', explanation: 'The new window [2, 5] overlaps [1, 3] and merges into [1, 5], while [6, 9] remains separate.' },
      { input: '[[1,2],[3,5],[6,7],[8,10],[12,16]]\n[4,8]', output: '[[1,2],[3,10],[12,16]]', explanation: '[4, 8] overlaps [3, 5], [6, 7], and [8, 10], combining them into a single window [3, 10].' },
    ],
    constraints: ['0 <= intervals.length <= 10^4'],
    hints: [
      'Solve it in three clean steps: first copy every existing interval that ends strictly before newInterval starts.',
      'Next, merge every overlapping interval into newInterval using min(starts) and max(ends), push that merged interval, and finally copy all remaining intervals.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-ii-s1', input: '[[1,3],[6,9]]\n[2,5]', expectedOutput: '[[1,5],[6,9]]' },
      { id: 'tc-wf-ii-s2', input: '[[1,2],[3,5],[6,7],[8,10],[12,16]]\n[4,8]', expectedOutput: '[[1,2],[3,10],[12,16]]' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-ii-h1', input: '[]\n[5,7]', expectedOutput: '[[5,7]]' },
      { id: 'tc-wf-ii-h2', input: '[[1,5]]\n[6,8]', expectedOutput: '[[1,5],[6,8]]' },
    ],
  },
  {
    id: 'wf-non-overlap-intervals',
    title: 'Minimum Cancelled Airspace Windows',
    slug: 'wf-min-cancelled-intervals',
    difficulty: 'Medium',
    problemRating: 1460,
    complexityConstraint: '<= O(n log n)',
    category: 'Sorting & Greedy',
    tags: ['Intervals', 'Greedy', 'Sorting'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'eraseOverlapIntervals',
      params: [{ name: 'intervals', type: 'int[][]' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Enemy anti-air guns open fire along the northern cliffs, squeezing every allied recon jet and transport bird into one narrow corridor on Sector Airspace Control\'s radar board. Flight windows are stacking on top of each other, threatening to stall our final push toward Fortress IronCore\'s gates. Capt. Vance refuses to ground a single sortie unnecessarily — keep as many safe flights in the air as possible by cutting the fewest conflicting windows.\n\n' +
      'The full list of scheduled flight times lands on Ghost-7\'s screen as a 2D array `intervals`. Compute the minimum number of windows to cancel so zero remaining flights overlap and our air cover clears the road to IronCore\'s Outer Firewall.\n\n' +
      '### Your Task\n\n' +
      'You are given a 2D integer array `intervals` where each entry `[start, end]` marks a flight window. Return the **minimum number of windows you must remove** so that no two remaining windows overlap. Note that windows that only **touch at an endpoint** do **not** overlap — for example, `[1, 2]` and `[2, 3]` can both stay with `0` removals.',
    inputFormat: 'A 2D integer array `intervals` where each element is `[start, end]`.',
    outputFormat: 'Return the minimum number of intervals to remove so the rest do not overlap.',
    examples: [
      { input: '[[1,2],[2,3],[3,4],[1,3]]', output: '1', explanation: 'Removing [1, 3] leaves [1, 2], [2, 3], and [3, 4], which touch at endpoints without overlapping.' },
      { input: '[[1,2],[1,2],[1,2]]', output: '2', explanation: 'All three windows occupy the exact same time slot, so 2 must be removed to leave 1 conflict-free window.' },
    ],
    constraints: ['1 <= intervals.length <= 10^5'],
    hints: [
      'Sort all intervals by ascending end time.',
      'Walk through the sorted list keeping each window that starts at or after your last kept window\'s end — picking the earliest-finishing flight always leaves the most room for later flights.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-noi-s1', input: '[[1,2],[2,3],[3,4],[1,3]]', expectedOutput: '1' },
      { id: 'tc-wf-noi-s2', input: '[[1,2],[1,2],[1,2]]', expectedOutput: '2' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-noi-h1', input: '[[1,2],[2,3]]', expectedOutput: '0' },
      { id: 'tc-wf-noi-h2', input: '[[1,100],[11,22],[1,11],[2,12]]', expectedOutput: '2' },
    ],
  },
  {
    id: 'wf-count-inversions',
    title: 'Cross-Line Jamming Inversion Audit',
    slug: 'wf-cross-line-inversion-audit',
    difficulty: 'Hard',
    problemRating: 1760,
    complexityConstraint: '<= O(n log n)',
    category: 'Divide & Conquer',
    tags: ['Divide & Conquer', 'Sorting'],
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'countInversions',
      params: [{ name: 'nums', type: 'int[]' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Act I reaches its breaking point at the massive blast doors of Fortress IronCore! With the gate pulses timed, the orbital power boost cracked, and Kane\'s encrypted handshake bypassed, only one last-ditch radar scrambler keeps the fortress sealed shut. Red warning strobes spin across the snow as Kane\'s jammer jumbles our incoming telemetry packets out of order, daring Ghost-7 to measure the exact chaos before the defense grid locks down for good.\n\n' +
      'The scrambled packet stream drops onto your console as an integer array `nums` while Capt. Vance and Sgt. Knox stack up beside the blast door. Count every out-of-order inversion pair across `nums` so Lt. Aria untangles the static, blows the Outer Firewall wide open, and launches our assault into Act II.\n\n' +
      '### Your Task\n\n' +
      'You are given an integer array `nums`. A pair of indices `(i, j)` is called an **inversion** if `i < j` (the first packet arrived earlier) and `nums[i] > nums[j]` (the earlier packet has a strictly larger value than the later packet). Return the **total number of inversions** across `nums`. An already sorted array has `0` inversions, and equal values (`nums[i] == nums[j]`) do **not** count as an inversion.',
    inputFormat: 'A non-empty integer array `nums`.',
    outputFormat: 'Return the exact total count of out-of-order inversion pairs in `nums`.',
    examples: [
      { input: '[2,4,1,3,5]', output: '3', explanation: 'The 3 out-of-order pairs are (2, 1), (4, 1), and (4, 3).' },
      { input: '[1,2,3,4]', output: '0', explanation: 'The array is already sorted from smallest to largest, so there are 0 inversions.' },
    ],
    constraints: ['1 <= nums.length <= 5 * 10^4'],
    hints: [
      'Comparing every pair (i, j) takes O(n^2) and is too slow when nums has 50,000 items.',
      'Use Merge Sort: while merging two sorted halves, whenever right[j] < left[i], every remaining item from i to the end of the left half is also greater than right[j], so add (leftEnd - i + 1) inversions right away.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-ci-s1', input: '[2,4,1,3,5]', expectedOutput: '3' },
      { id: 'tc-wf-ci-s2', input: '[1,2,3,4]', expectedOutput: '0' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-ci-h1', input: '[5,4,3,2,1]', expectedOutput: '10' },
      { id: 'tc-wf-ci-h2', input: '[1]', expectedOutput: '0' },
    ],
  },
];

export const WARFARE_PLAYABLE_PROBLEMS: WarfareProblemSeed[] = [
  ...WARFARE_BASE_PROBLEMS,
  ...WARFARE_ACT2_PROBLEMS,
  ...WARFARE_ACT3_PROBLEMS,
];
