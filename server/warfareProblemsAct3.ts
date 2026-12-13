import type { WarfareProblemSeed } from './warfareProblems.ts';

export const WARFARE_ACT3_PROBLEMS: WarfareProblemSeed[] = [
  // ==================== N23: SIEGE 2D GRID & STRING DP ====================
  {
    id: 'wf-min-path-sum',
    title: 'Minimum Damage Crater Trajectory',
    slug: 'wf-min-path-sum-grid',
    difficulty: 'Medium',
    problemRating: 1360,
    complexityConstraint: '<= O(m * n)',
    category: '2D Grid & String DP',
    tags: ['Dynamic Programming', 'Matrix'],
    timeLimitMs: 1600,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'minPathSum',
      params: [{ name: 'grid', type: 'int[][]' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\nThe mountain lift doors grind open above IronCore, and a howling blizzard slams into the squad beneath Citadel Zero. Viktor Kane\'s mortars have turned the icy ridge into glowing radiation craters, while his voice mocks Captain Vance over the open radio. Sgt. Knox revs the assault mech, peering through blinding snow toward the outer gate.\n\nLt. Aria flashes a scan of the ridge to Ghost-7 as an `m x n` grid where `grid[r][c]` shows the radiation hit on that spot. Plotting the lowest-damage route from `(0, 0)` to the gate at `(m - 1, n - 1)` keeps Knox\'s hull intact so the squad reaches the fortress wall alive.\n\n### Your Task\n\nGiven an `m x n` grid of non-negative integers `grid`, you start in the top-left corner `(0, 0)` and must reach the bottom-right corner `(m - 1, n - 1)`. At each step, you can only move **one cell right** or **one cell down** (never left, up, or diagonally).\n\nYour total damage is the sum of the values of every cell you step on, including both the starting cell `(0, 0)` and the ending cell `(m - 1, n - 1)`.\n\nReturn the **smallest possible total damage** along any valid route from the top-left corner to the bottom-right corner.',
    inputFormat: 'A 2D grid of non-negative integers `grid` with `m` rows and `n` columns.',
    outputFormat: 'Return a single integer: the lowest total damage from `(0, 0)` to `(m - 1, n - 1)`.',
    examples: [
      {
        input: '[[1,3,1],[1,5,1],[4,2,1]]',
        output: '7',
        explanation:
          'Follow the route 1 -> 3 -> 1 -> 1 -> 1 (right, right, down, down) for a total damage of 7, which beats every other path.',
      },
    ],
    constraints: ['1 <= m, n <= 200'],
    hints: [
      'To enter any cell (r, c), you must have stepped from the cell directly above (r - 1, c) or the cell directly to the left (r, c - 1).',
      'Fill a table row by row using best[r][c] = grid[r][c] + min(best[r - 1][c], best[r][c - 1]). You can even reuse a single row of size n to keep memory small.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-mps-s1', input: '[[1,3,1],[1,5,1],[4,2,1]]', expectedOutput: '7' },
      { id: 'tc-wf-mps-s2', input: '[[1,2,3],[4,5,6]]', expectedOutput: '12' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-mps-h1', input: '[[5]]', expectedOutput: '5' },
      { id: 'tc-wf-mps-h2', input: '[[1,2],[1,1]]', expectedOutput: '3' },
    ],
  },
  {
    id: 'wf-lcs-length',
    title: 'Dual Cipher Subsequence Alignment (LCS)',
    slug: 'wf-longest-common-subsequence',
    difficulty: 'Medium',
    problemRating: 1440,
    complexityConstraint: '<= O(m * n)',
    category: '2D Grid & String DP',
    tags: ['Dynamic Programming', 'String'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'longestCommonSubsequence',
      params: [
        { name: 'text1', type: 'string' },
        { name: 'text2', type: 'string' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\nInside the outer blast shelter, Lieutenant Aria pulls two half-burned launch transcripts from Citadel Zero\'s antenna while Kane\'s missile sequence warms up inside the mountain.\n\nBefore Ghost-7 can patch the hijacked missile file on the inner bulkhead, recover the longest matching letter chain shared in order across both burned logs.\n\n### Your Task\n\nGiven two lowercase strings `text1` and `text2`, find the length of the **longest subsequence shared by both strings**.\n\nA **subsequence** of a string is formed by deleting zero or more characters without changing the left-to-right order of the remaining characters. The characters do **not** need to sit right next to each other (for example, `"ace"` is a subsequence of `"abcde"`, while `"aec"` is not).\n\nReturn a single integer: the length of the longest common subsequence of `text1` and `text2`. If they have no characters in common, return `0`.',
    inputFormat: 'Two lowercase strings `text1` and `text2`.',
    outputFormat: 'Return a single integer: the length of their longest common subsequence.',
    examples: [
      {
        input: 'abcde\nace',
        output: '3',
        explanation: 'The longest shared subsequence is "ace", which appears in order in both strings and has length 3.',
      },
      {
        input: 'ironhorizon\norion',
        output: '5',
        explanation: 'Every letter of "orion" appears in order inside "ironhorizon" (o-r-i-o-n), giving length 5.',
      },
    ],
    constraints: ['1 <= text1.length, text2.length <= 1000'],
    hints: [
      'Build a 2D table where dp[i][j] holds the longest shared subsequence of the first i letters of text1 and the first j letters of text2.',
      'If text1[i - 1] matches text2[j - 1], take 1 + dp[i - 1][j - 1]. Otherwise, skip one character from either string and take max(dp[i - 1][j], dp[i][j - 1]).',
    ],
    sampleTestCases: [
      { id: 'tc-wf-lcs-s1', input: 'abcde\nace', expectedOutput: '3' },
      { id: 'tc-wf-lcs-s2', input: 'ironhorizon\norion', expectedOutput: '5' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-lcs-h1', input: 'abc\nabc', expectedOutput: '3' },
      { id: 'tc-wf-lcs-h2', input: 'abc\ndef', expectedOutput: '0' },
    ],
  },
  {
    id: 'wf-edit-distance',
    title: 'Cipher Firmware Patch Distance',
    slug: 'wf-cipher-edit-distance',
    difficulty: 'Hard',
    problemRating: 1760,
    complexityConstraint: '<= O(m * n)',
    category: '2D Grid & String DP',
    tags: ['Dynamic Programming', 'String'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'minDistance',
      params: [
        { name: 'word1', type: 'string' },
        { name: 'word2', type: 'string' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\nCaptain Vance holds the frost-lined hallway as heavy patrol boots echo on the far side of the sealed inner bulkhead. Kneeling by a sparking wall panel, Ghost-7 extracts a storm-damaged passkey `word1` just as Lt. Aria finishes pulling the verified door passkey `word2` from the fortress tower feed. Sgt. Knox taps his rifle nervously—every slow second brings the patrol closer.\n\nCitadel Zero\'s lock terminal tracks every single keystroke, and too many changes will trip a silent fortress alarm. Turning `word1` into `word2` with the absolute fewest single-character edits lets Ghost-7 crack the inner bulkhead quietly and slip the squad past the patrol.\n\n### Your Task\n\nGiven two strings `word1` (starting key) and `word2` (target key), find the **minimum number of edits** needed to change `word1` into `word2`.\n\nIn a single step, you may perform **one** of three character edits anywhere in the string: **insert** one character, **delete** one character, or **replace** one character with any other character.\n\nReturn the fewest edits required. Either string can be empty, and if both strings already match, return `0`.',
    inputFormat: 'Two strings `word1` (starting key) and `word2` (target key).',
    outputFormat: 'Return a single integer: the fewest inserts, deletes, or replacements needed.',
    examples: [
      {
        input: 'horse\nros',
        output: '3',
        explanation:
          'Turn "horse" into "ros" in 3 steps: replace "h" with "r" ("rorse"), delete the second "r" ("rose"), and delete "e" ("ros").',
      },
      {
        input: 'intention\nexecution',
        output: '5',
        explanation:
          'Transform "intention" into "execution" in 5 steps: delete "t" ("inention"), replace "i" with "e" ("enention"), replace "n" with "x" ("exention"), replace "n" with "c" ("exection"), and insert "u" ("execution").',
      },
    ],
    constraints: ['0 <= word1.length, word2.length <= 500'],
    hints: [
      'Use a 2D table where dp[i][j] is the fewest edits needed to turn the first i characters of word1 into the first j characters of word2.',
      'Fill the first row and column with 0, 1, 2, ... for empty-string conversions. When two letters match, copy dp[i - 1][j - 1]; when they differ, take 1 + min(insert, delete, replace).',
    ],
    sampleTestCases: [
      { id: 'tc-wf-ed-s1', input: 'horse\nros', expectedOutput: '3' },
      { id: 'tc-wf-ed-s2', input: 'intention\nexecution', expectedOutput: '5' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-ed-h1', input: 'a\na', expectedOutput: '0' },
      { id: 'tc-wf-ed-h2', input: 'cat\ncut', expectedOutput: '1' },
    ],
  },

  // ==================== N24: OVERLORD TREE & MASK DP ====================
  {
    id: 'wf-burst-balloons',
    title: 'Naval Mine Chain Interval Detonation',
    slug: 'wf-burst-balloons-interval-dp',
    difficulty: 'Hard',
    problemRating: 1960,
    complexityConstraint: '<= O(n^3)',
    category: 'Tree, Interval & Mask DP',
    tags: ['Interval DP', 'Dynamic Programming'],
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'maxCoins',
      params: [{ name: 'nums', type: 'int[]' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\nBeyond the bulkhead, a snow-whipped courtyard cuts off the climb to Citadel Zero\'s central towers, lined end-to-end with a wall of armored mines. Sgt. Knox grins over the howling wind as he clamps remote triggers onto the icy casings, turning Kane\'s own defenses into a giant breaching charge. Captain Vance pulls the squad behind a concrete barrier and signals Ghost-7 to wire the firing sequence.\n\nThe blast strength of each of the `n` mines is listed in `nums`, and every shockwave multiplies with the closest still-standing mines on its left and right. Choosing the detonation order that builds the largest total blast tears a wide breach straight through the fortress inner wall.\n\n### Your Task\n\nYou are given an array `nums` of `n` non-negative integers (`0`-indexed), where `nums[i]` is the blast rating of mine `i`. You must detonate every mine one by one in any order you choose.\n\nWhen you detonate mine `k`, you score `left * nums[k] * right` blast points, where `left` and `right` are the ratings of the closest **still-undetonated** mines right next to it on either side. Once mine `k` explodes, it disappears and its left and right neighbors sit directly next to each other. If no mine remains on the left or right edge, treat that missing neighbor as `1`.\n\nReturn the **maximum total blast points** you can score across all possible detonation orders.',
    inputFormat: 'An array of non-negative integers `nums` giving the blast rating of each mine.',
    outputFormat: 'Return a single integer: the maximum total blast points possible.',
    examples: [
      {
        input: '[3,1,5,8]',
        output: '167',
        explanation:
          'Detonate 1 (3*1*5 = 15), then 5 (3*5*8 = 120), then 3 (1*3*8 = 24), and finally 8 (1*8*1 = 8) for 15 + 120 + 24 + 8 = 167.',
      },
      {
        input: '[1,5]',
        output: '10',
        explanation: 'Detonate 1 first (1*1*5 = 5) and then 5 (1*5*1 = 5) for a total of 10 points.',
      },
    ],
    constraints: ['1 <= nums.length <= 300'],
    hints: [
      'Add a virtual 1 to both ends of the array to simplify edge checks, then think backward: instead of picking which mine explodes first, choose which mine inside an open range (l, r) explodes LAST.',
      'If mine k is the last one standing inside (l, r), its neighbors when it blows up are guaranteed to be l and r, scoring nums[l] * nums[k] * nums[r] plus the independent best totals of (l, k) and (k, r).',
    ],
    sampleTestCases: [
      { id: 'tc-wf-bb-s1', input: '[3,1,5,8]', expectedOutput: '167' },
      { id: 'tc-wf-bb-s2', input: '[1,5]', expectedOutput: '10' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-bb-h1', input: '[7]', expectedOutput: '7' },
      { id: 'tc-wf-bb-h2', input: '[3,1,5]', expectedOutput: '35' },
    ],
  },
  {
    id: 'wf-house-robber-tree',
    title: 'Command Relay Subtree Infiltration (Tree DP)',
    slug: 'wf-tree-dp-infiltration',
    difficulty: 'Medium',
    problemRating: 1540,
    complexityConstraint: '<= O(n)',
    category: 'Tree, Interval & Mask DP',
    tags: ['Tree DP', 'Binary Tree'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'binary_tree',
    functionSignature: {
      functionName: 'robTree',
      params: [{ name: 'root', type: 'TreeNode' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\nSmoke curls from the shattered courtyard wall as Vance\'s squad ducks into Citadel Zero\'s silent lower vault wing. Frost-rimmed conduits run across the ceiling, linking Viktor Kane\'s armored supply vaults into a strict branching hierarchy of parent and child rooms. Lt. Aria checks her scanner and whispers a warning: the alarm loop fires instantly if any two directly wired rooms are broken open together.\n\nGiven the `root` of this binary tree of vaults—where each vault holds a non-negative intel value—Ghost-7 must pick which rooms to raid and which to leave untouched. Grabbing the highest safe total secures Kane\'s upper tower blueprints without waking the garrison.\n\n### Your Task\n\nYou are given the `root` of a **binary tree**, where each node holds a non-negative integer representing the intel stored in that vault. Every parent vault is wired directly to its left and right child vaults.\n\nYou may raid vaults anywhere in the tree, but you **cannot** raid **two directly connected vaults** (a parent and its immediate child), or the alarm will trip.\n\nReturn the **maximum total value** you can safely collect across the entire tree.',
    inputFormat: 'The root of a binary tree (given as a level-order list where `null` marks missing children).',
    outputFormat: 'Return a single integer: the maximum total value you can collect without tripping the alarm.',
    examples: [
      {
        input: '[3,2,3,null,3,null,1]',
        output: '7',
        explanation: 'Raid the root vault (3) and both bottom vaults (3 and 1) while skipping the middle row, totaling 3 + 3 + 1 = 7.',
      },
      {
        input: '[3,4,5,1,3,null,1]',
        output: '9',
        explanation:
          'Skip the root and raid both of its children (4 and 5) for 4 + 5 = 9, which beats taking the root plus the bottom row (3 + 1 + 3 + 1 = 8).',
      },
    ],
    constraints: ['1 <= nodes <= 10^4'],
    hints: [
      'Work from the bottom of the tree upward: for each node, return two numbers — the best total if you raid this node, and the best total if you skip it.',
      'If you raid a node, you must skip both children. If you skip a node, each child can independently pick whichever option (raid or skip) scores higher.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-hrt-s1', input: '[3,2,3,null,3,null,1]', expectedOutput: '7' },
      { id: 'tc-wf-hrt-s2', input: '[3,4,5,1,3,null,1]', expectedOutput: '9' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-hrt-h1', input: '[5]', expectedOutput: '5' },
      { id: 'tc-wf-hrt-h2', input: '[4,1,null,2,null,3]', expectedOutput: '7' },
    ],
  },
  {
    id: 'wf-shortest-visit-all',
    title: 'Squadron Bitmask Full-Relay Cover Tour',
    slug: 'wf-shortest-path-bitmask-all',
    difficulty: 'Hard',
    problemRating: 2040,
    complexityConstraint: '<= O(n * 2^n)',
    category: 'Tree, Interval & Mask DP',
    tags: ['Bitmask DP', 'BFS', 'Graph'],
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'shortestPathLength',
      params: [{ name: 'graph', type: 'int[][]' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\nArmed with the tower blueprints, Lt. Aria slips a palm-sized stealth micro-drone through an icy ventilation grate into Citadel Zero\'s heavily guarded server wing. Heavy turret guns sweep the steel catwalk ahead, blocking Captain Vance and Sgt. Knox from advancing toward the radar hub. In the bitter mountain cold, the tiny drone\'s battery is already draining fast.\n\nThe server wing holds `n` linked terminals mapped as two-way cables in `graph`, and every single server must receive Aria\'s shutdown patch to drop the corridor guns. Finding the fewest hops needed to touch all `n` servers—starting and finishing wherever works best—shuts down the turrets before the battery dies.\n\n### Your Task\n\nYou are given an undirected, connected network of `n` servers numbered `0` to `n - 1` as an adjacency list `graph`, where `graph[i]` lists all servers directly linked to server `i` by a two-way cable.\n\nThe drone can **start at any server** and **finish at any server**, and it is free to revisit servers and cross the same cable multiple times. Moving from one server to a directly linked neighbor counts as `1` step.\n\nReturn the **fewest steps** needed to visit every server at least once. If there is only `1` server, return `0`.',
    inputFormat: 'An adjacency list `graph` of length `n`, where `graph[i]` lists the `0`-indexed neighbors of server `i`.',
    outputFormat: 'Return a single integer: the minimum number of steps needed to visit all servers.',
    examples: [
      {
        input: '[[1,2,3],[0],[0],[0]]',
        output: '4',
        explanation: 'Start at server 1 and follow 1 -> 0 -> 2 -> 0 -> 3 to visit all four servers in 4 steps.',
      },
      {
        input: '[[1],[0,2,4],[1,3,4],[2],[1,2]]',
        output: '4',
        explanation: 'Start at server 0 and follow 0 -> 1 -> 4 -> 2 -> 3 to reach all five servers in 4 steps.',
      },
    ],
    constraints: ['1 <= graph.length <= 12'],
    hints: [
      'Since n is at most 12, store the set of visited servers as an n-bit integer (bitmask) where bit i is 1 if server i has been visited.',
      'Run a Breadth-First Search over states (currentServer, visitedMask), starting with every (i, 1 << i) in the queue at step 0, and return as soon as visitedMask equals (1 << n) - 1.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-sva-s1', input: '[[1,2,3],[0],[0],[0]]', expectedOutput: '4' },
      { id: 'tc-wf-sva-s2', input: '[[1],[0,2,4],[1,3,4],[2],[1,2]]', expectedOutput: '4' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-sva-h1', input: '[[]]', expectedOutput: '0' },
      { id: 'tc-wf-sva-h2', input: '[[1],[0]]', expectedOutput: '1' },
    ],
  },

  // ==================== N25: ARCHITECT CACHE & DESIGN ====================
  {
    id: 'wf-lru-cache-sim',
    title: 'O(1) Citadel LRU Cache Telemetry Engine',
    slug: 'wf-lru-cache-design',
    difficulty: 'Medium',
    problemRating: 1520,
    complexityConstraint: '<= O(Q)',
    category: 'Composite System Design',
    tags: ['System Design', 'Hash Map', 'Doubly Linked List'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'runLRUCache',
      params: [
        { name: 'capacity', type: 'int' },
        { name: 'ops', type: 'string[]' },
        { name: 'args', type: 'int[][]' },
      ],
      returnType: 'int[]',
    },
    description:
      '### Field Scenario\n\nWith the catwalk turrets powered down, the squad bursts into Citadel Zero\'s glass-walled radar hub while snow lashes the reinforced windows outside. Walls of green scopes blink with mountain storm tracks and enemy patrol pings, but Viktor Kane\'s lockout script is scrubbing old targets to blind incoming allied aircraft. Captain Vance locks the hatch behind them and tells Ghost-7 to take over the tracking console fast.\n\nThe radar hub\'s fast memory holds at most `capacity` active key-value slots, dropping the oldest untouched record whenever fresh tracking data arrives. Replaying the exact stream of commands in `ops` and `args` lets Ghost-7 mirror the cache and wrestle the radar screens back into Lt. Aria\'s hands.\n\n### Your Task\n\nDesign a **Least Recently Used (LRU) Cache** with a fixed maximum size `capacity` and execute a list of commands `ops` with matching argument lists `args` in order.\n\nEach command `ops[i]` is either:\n- `"get"` with `args[i] = [key]`: If `key` is in the cache, mark it as **most recently used** and record its value. Otherwise, record `-1`.\n- `"put"` with `args[i] = [key, value]`: If `key` already exists, update its value and mark it **most recently used**. If `key` is new and the cache is already full, first remove the **least recently used** key, then insert the new pair as most recently used.\n\nReturn an array containing only the results of all `"get"` commands, in the order they ran. Aim for constant `O(1)` time per command.',
    inputFormat: 'An integer `capacity`, a command list `ops`, and a matching 2D list of integer arguments `args`.',
    outputFormat: 'Return an integer array containing the result of every `"get"` command in order.',
    examples: [
      {
        input: '2\n["put","put","get","put","get","put","get","get","get"]\n[[1,1],[2,2],[1],[3,3],[2],[4,4],[1],[3],[4]]',
        output: '[1,-1,-1,3,4]',
        explanation:
          'Put (1,1) and (2,2). get(1) returns 1 and refreshes key 1. put(3,3) evicts key 2, so get(2) gives -1. put(4,4) evicts key 1, so get(1) gives -1, get(3) gives 3, and get(4) gives 4.',
      },
    ],
    constraints: ['1 <= capacity <= 3000', '1 <= ops.length <= 10^4'],
    hints: [
      'Pair a hash map (key -> node) with a doubly linked list ordered from most recent to least recent so lookup, promotion, and eviction all take O(1) time.',
      'Using dummy head and tail sentinel nodes in the doubly linked list avoids messy null-pointer edge cases.',
    ],
    sampleTestCases: [
      {
        id: 'tc-wf-lru-s1',
        input: '2\n["put","put","get","put","get","put","get","get","get"]\n[[1,1],[2,2],[1],[3,3],[2],[4,4],[1],[3],[4]]',
        expectedOutput: '[1,-1,-1,3,4]',
      },
      {
        id: 'tc-wf-lru-s2',
        input: '1\n["put","get","put","get","get"]\n[[2,1],[2],[3,2],[2],[3]]',
        expectedOutput: '[1,-1,2]',
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-wf-lru-h1',
        input: '2\n["put","put","put","get","get"]\n[[1,10],[1,20],[2,30],[1],[2]]',
        expectedOutput: '[20,30]',
      },
      {
        id: 'tc-wf-lru-h2',
        input: '2\n["get","put","put","put","get"]\n[[5],[1,5],[2,6],[1,9],[2]]',
        expectedOutput: '[-1,6]',
      },
    ],
  },
  {
    id: 'wf-min-stack-sim',
    title: 'Constant-Time Minimum Telemetry Stack',
    slug: 'wf-min-stack-design',
    difficulty: 'Medium',
    problemRating: 1260,
    complexityConstraint: '<= O(Q)',
    category: 'Composite System Design',
    tags: ['System Design', 'Stack'],
    timeLimitMs: 1600,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'runMinStack',
      params: [
        { name: 'ops', type: 'string[]' },
        { name: 'vals', type: 'int[]' },
      ],
      returnType: 'int[]',
    },
    description:
      '### Field Scenario\n\nRed warning strobes ignite along the vaulted stairwell as Viktor Kane cuts power to the outer towers, trying to trap the squad in freezing darkness. Captain Vance leads the sprint down the iron steps while Sgt. Knox wedges heavy steel doors against sudden power drops. Lt. Aria watches a live stream of voltage readings stack up on her wrist pad, shouting that one unspotted dip will slam the blast locks shut.\n\nEvery step in `ops` paired with its number in `vals` adds, removes, or checks the top and lowest active readings on Aria\'s power stack. Returning each requested top value and lowest active value instantly keeps the stairwell doors powered open until the team reaches the core vault.\n\n### Your Task\n\nProcess each command `ops[i]` with its paired integer `vals[i]` in order on an initially empty stack:\n- `"push"`: Push `vals[i]` onto the top of the stack.\n- `"pop"`: Remove the top element from the stack (`vals[i]` is unused).\n- `"top"`: Record the value currently at the top of the stack (`vals[i]` is unused).\n- `"getMin"`: Record the smallest value currently stored anywhere in the stack (`vals[i]` is unused).\n\nReturn an array containing the recorded outputs of every `"top"` and `"getMin"` command in order, aiming for `O(1)` time per operation. You may assume `"pop"`, `"top"`, and `"getMin"` are never called on an empty stack.',
    inputFormat: 'A string array of commands `ops` and an integer array `vals` of equal length.',
    outputFormat: 'Return an integer array with the outputs of every `"top"` and `"getMin"` command in order.',
    examples: [
      {
        input: '["push","push","push","getMin","pop","top","getMin"]\n[-2,0,-3,0,0,0,0]',
        output: '[-3,0,-2]',
        explanation:
          'After pushing -2, 0, and -3, getMin returns -3. Popping removes -3 and leaves [-2, 0], so top returns 0 and getMin returns -2.',
      },
    ],
    constraints: ['1 <= ops.length <= 10^4'],
    hints: [
      'Beside every pushed value, remember what the smallest value in the entire stack was at that moment.',
      'You can store pairs [value, minSoFar] on a single stack, or keep a second stack that tracks the running minimum at every depth.',
    ],
    sampleTestCases: [
      {
        id: 'tc-wf-minst-s1',
        input: '["push","push","push","getMin","pop","top","getMin"]\n[-2,0,-3,0,0,0,0]',
        expectedOutput: '[-3,0,-2]',
      },
      {
        id: 'tc-wf-minst-s2',
        input: '["push","push","getMin","push","getMin","pop","getMin"]\n[5,2,0,1,0,0,0]',
        expectedOutput: '[2,1,2]',
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-wf-minst-h1',
        input: '["push","top","getMin"]\n[42,0,0]',
        expectedOutput: '[42,42]',
      },
      {
        id: 'tc-wf-minst-h2',
        input: '["push","push","pop","top","getMin"]\n[-1,-5,0,0,0]',
        expectedOutput: '[-1,-1]',
      },
    ],
  },
  {
    id: 'wf-randomized-set-sim',
    title: 'Frequency-Hopping Beacon Pool',
    slug: 'wf-frequency-hopping-beacon-pool',
    difficulty: 'Medium',
    problemRating: 1460,
    complexityConstraint: '<= O(Q)',
    category: 'Composite System Design',
    tags: ['System Design', 'Hash Map', 'Array'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'runBeaconPool',
      params: [
        { name: 'ops', type: 'string[]' },
        { name: 'vals', type: 'int[]' },
      ],
      returnType: 'string[]',
    },
    driverCode: {
      javascript: `{{USER_CODE}}

;(function __crRun() {
  const fs = require('fs');
  const __raw = fs.readFileSync(0, 'utf8');
  const __lines = __raw.replace(/\\r\\n/g, '\\n').replace(/\\r/g, '\\n').split('\\n');
  while (__lines.length > 0 && __lines[__lines.length - 1] === '') __lines.pop();
  const ops = (__lines[0] || '').trim() ? JSON.parse(__lines[0].trim()) : [];
  const vals = (__lines[1] || '').trim() ? JSON.parse(__lines[1].trim()).map(Number) : [];

  let __fn = null;
  if (typeof Solution === 'function') {
    const __sol = new Solution();
    if (typeof __sol.runBeaconPool === 'function') __fn = (o, v) => __sol.runBeaconPool(o, v);
  }
  if (!__fn && typeof runBeaconPool === 'function') __fn = runBeaconPool;
  if (!__fn) throw new Error('Function "runBeaconPool" was not found. Keep the starter function signature.');

  const __res = __fn(ops, vals);
  const out = [];
  if (!Array.isArray(__res) || __res.length !== ops.length) {
    out.push('ERROR_LEN:' + (Array.isArray(__res) ? __res.length : 'non-array') + '!=' + ops.length);
  } else {
    const truth = new Set();
    let streakStart = -1;
    let streakLen = 0;
    let streakSnapshot = null;
    let streakCounts = new Map();

    const flushStreak = () => {
      if (streakLen >= 80 && streakSnapshot && streakSnapshot.length >= 2 && streakSnapshot.length <= 8) {
        const minExpected = Math.max(1, Math.floor(streakLen / (streakSnapshot.length * 4)));
        for (const k of streakSnapshot) {
          if ((streakCounts.get(k) || 0) < minExpected) {
            out[streakStart] = 'BIASED';
            break;
          }
        }
      }
      streakStart = -1;
      streakLen = 0;
      streakSnapshot = null;
      streakCounts = new Map();
    };

    for (let i = 0; i < ops.length; i++) {
      const op = ops[i];
      const val = vals[i];
      const rawAns = String(__res[i] ?? '').trim();
      if (op === 'insert') {
        flushStreak();
        truth.add(val);
        out.push(rawAns.toLowerCase());
      } else if (op === 'remove') {
        flushStreak();
        truth.delete(val);
        out.push(rawAns.toLowerCase());
      } else if (op === 'getRandom') {
        if (!/^-?\\d+$/.test(rawAns)) {
          flushStreak();
          out.push('INVALID(' + rawAns + ')');
        } else {
          const picked = Number(rawAns);
          if (!truth.has(picked)) {
            flushStreak();
            out.push('INVALID(' + rawAns + ')');
          } else {
            if (streakStart === -1) {
              streakStart = i;
              streakSnapshot = Array.from(truth);
            }
            streakLen++;
            streakCounts.set(picked, (streakCounts.get(picked) || 0) + 1);
            out.push('VALID');
          }
        }
      } else {
        flushStreak();
        out.push(rawAns);
      }
    }
    flushStreak();
  }
  process.stdout.write('\\n__CR_RESULT_START__\\n' + JSON.stringify(out) + '\\n__CR_RESULT_END__\\n');
})();
`,
      python: `import sys
import json
import re
from typing import List, Optional, Dict, Set, Tuple, Any

{{USER_CODE}}

def __cr_run():
    raw = sys.stdin.read()
    lines = raw.replace("\\r\\n", "\\n").replace("\\r", "\\n").split("\\n")
    while lines and lines[-1] == "":
        lines.pop()
    ops = json.loads(lines[0].strip()) if len(lines) > 0 and lines[0].strip() else []
    vals = [int(x) for x in json.loads(lines[1].strip())] if len(lines) > 1 and lines[1].strip() else []

    if "Solution" in globals() and hasattr(Solution, "runBeaconPool"):
        res = Solution().runBeaconPool(ops, vals)
    elif "runBeaconPool" in globals() and callable(globals()["runBeaconPool"]):
        res = globals()["runBeaconPool"](ops, vals)
    else:
        raise RuntimeError("Function 'runBeaconPool' was not found. Keep the starter Solution method signature.")

    out = []
    if not isinstance(res, list) or len(res) != len(ops):
        out.append(f"ERROR_LEN:{len(res) if isinstance(res, list) else 'non-list'}!={len(ops)}")
    else:
        truth = set()
        streak_start = -1
        streak_len = 0
        streak_snapshot = None
        streak_counts = {}

        def flush_streak():
            nonlocal streak_start, streak_len, streak_snapshot, streak_counts
            if streak_len >= 80 and streak_snapshot and 2 <= len(streak_snapshot) <= 8:
                min_expected = max(1, streak_len // (len(streak_snapshot) * 4))
                for k in streak_snapshot:
                    if streak_counts.get(k, 0) < min_expected:
                        out[streak_start] = "BIASED"
                        break
            streak_start = -1
            streak_len = 0
            streak_snapshot = None
            streak_counts = {}

        for i, (op, val) in enumerate(zip(ops, vals)):
            raw_ans = "" if res[i] is None else str(res[i]).strip()
            if op == "insert":
                flush_streak()
                truth.add(val)
                out.append(raw_ans.lower())
            elif op == "remove":
                flush_streak()
                truth.discard(val)
                out.append(raw_ans.lower())
            elif op == "getRandom":
                if not re.match(r"^-?\\d+$", raw_ans):
                    flush_streak()
                    out.append(f"INVALID({raw_ans})")
                else:
                    picked = int(raw_ans)
                    if picked not in truth:
                        flush_streak()
                        out.append(f"INVALID({raw_ans})")
                    else:
                        if streak_start == -1:
                            streak_start = i
                            streak_snapshot = list(truth)
                        streak_len += 1
                        streak_counts[picked] = streak_counts.get(picked, 0) + 1
                        out.append("VALID")
            else:
                flush_streak()
                out.append(raw_ans)
        flush_streak()

    sys.stdout.write("\\n__CR_RESULT_START__\\n" + json.dumps(out, separators=(",", ":")) + "\\n__CR_RESULT_END__\\n")

if __name__ == "__main__":
    __cr_run()
`,
      java: `import java.util.*;
import java.io.*;

{{USER_CODE}}

public class Main {
    static String[] parseStrArray(String s) {
        String t = s == null ? "" : s.trim();
        if (t.isEmpty() || t.equals("[]")) return new String[0];
        if (t.startsWith("[")) {
            t = t.substring(1, t.length() - 1).trim();
            if (t.isEmpty()) return new String[0];
            String[] parts = t.split(",");
            for (int i = 0; i < parts.length; i++) {
                parts[i] = parts[i].trim().replaceAll("^\\"|\\"$", "");
            }
            return parts;
        }
        return t.split("\\\\s+");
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
        String[] lines = rawNorm.split("\\n", -1);
        String line0 = lines.length > 0 ? lines[0].trim() : "[]";
        String line1 = lines.length > 1 ? lines[1].trim() : "[]";
        String[] ops = parseStrArray(line0);
        int[] vals = parseIntArray(line1);

        Solution sol = new Solution();
        String[] res = sol.runBeaconPool(ops, vals);
        List<String> out = new ArrayList<>();
        if (res == null || res.length != ops.length) {
            out.add("ERROR_LEN:" + (res == null ? "null" : res.length) + "!=" + ops.length);
        } else {
            Set<Integer> truth = new HashSet<>();
            int streakStart = -1;
            int streakLen = 0;
            List<Integer> streakSnapshot = null;
            Map<Integer, Integer> streakCounts = new HashMap<>();

            for (int i = 0; i < ops.length; i++) {
                String op = ops[i];
                int val = vals[i];
                String rawAns = res[i] == null ? "" : res[i].trim();
                boolean flush = !op.equals("getRandom");
                if (op.equals("getRandom")) {
                    boolean validInt = rawAns.matches("^-?\\\\d+$");
                    if (!validInt) {
                        flush = true;
                    } else {
                        int picked = Integer.parseInt(rawAns);
                        if (!truth.contains(picked)) {
                            flush = true;
                        } else {
                            if (streakStart == -1) {
                                streakStart = i;
                                streakSnapshot = new ArrayList<>(truth);
                            }
                            streakLen++;
                            streakCounts.put(picked, streakCounts.getOrDefault(picked, 0) + 1);
                            out.add("VALID");
                            continue;
                        }
                    }
                }
                if (flush && streakLen >= 80 && streakSnapshot != null && streakSnapshot.size() >= 2 && streakSnapshot.size() <= 8) {
                    int minExpected = Math.max(1, streakLen / (streakSnapshot.size() * 4));
                    for (int k : streakSnapshot) {
                        if (streakCounts.getOrDefault(k, 0) < minExpected) {
                            out.set(streakStart, "BIASED");
                            break;
                        }
                    }
                }
                if (flush) {
                    streakStart = -1;
                    streakLen = 0;
                    streakSnapshot = null;
                    streakCounts.clear();
                }

                if (op.equals("insert")) {
                    truth.add(val);
                    out.add(rawAns.toLowerCase());
                } else if (op.equals("remove")) {
                    truth.remove(val);
                    out.add(rawAns.toLowerCase());
                } else if (op.equals("getRandom")) {
                    out.add("INVALID(" + rawAns + ")");
                } else {
                    out.add(rawAns);
                }
            }
            if (streakLen >= 80 && streakSnapshot != null && streakSnapshot.size() >= 2 && streakSnapshot.size() <= 8) {
                int minExpected = Math.max(1, streakLen / (streakSnapshot.size() * 4));
                for (int k : streakSnapshot) {
                    if (streakCounts.getOrDefault(k, 0) < minExpected) {
                        out.set(streakStart, "BIASED");
                        break;
                    }
                }
            }
        }

        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < out.size(); i++) {
            if (i > 0) sb.append(",");
            sb.append("\\"").append(out.get(i).replace("\\"", "\\\\\\"")).append("\\"");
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
#include <unordered_map>
#include <unordered_set>
#include <algorithm>
#include <cstdlib>
#include <cctype>
#include <ctime>
#include <random>
using namespace std;

{{USER_CODE}}

static vector<string> __crParseStrArr(string s) {
    for (char& c : s) if (c == '[' || c == ']' || c == ',' || c == '"') c = ' ';
    stringstream ss(s);
    vector<string> res;
    string x;
    while (ss >> x) res.push_back(x);
    return res;
}

static vector<int> __crParseIntArr(string s) {
    for (char& c : s) if (c == '[' || c == ']' || c == ',') c = ' ';
    stringstream ss(s);
    vector<int> res;
    int x;
    while (ss >> x) res.push_back(x);
    return res;
}

static bool __crIsIntStr(const string& s) {
    if (s.empty()) return false;
    size_t idx = (s[0] == '-') ? 1 : 0;
    if (idx >= s.size()) return false;
    for (; idx < s.size(); idx++) {
        if (!isdigit((unsigned char)s[idx])) return false;
    }
    return true;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    srand((unsigned)time(nullptr));
    string line0, line1;
    getline(cin, line0);
    getline(cin, line1);
    vector<string> ops = __crParseStrArr(line0);
    vector<int> vals = __crParseIntArr(line1);

    Solution __sol;
    vector<string> res = __sol.runBeaconPool(ops, vals);
    vector<string> out;
    if (res.size() != ops.size()) {
        out.push_back("ERROR_LEN");
    } else {
        unordered_set<int> truth;
        int streakStart = -1;
        int streakLen = 0;
        vector<int> streakSnapshot;
        unordered_map<int, int> streakCounts;

        auto flushStreak = [&]() {
            if (streakLen >= 80 && streakSnapshot.size() >= 2 && streakSnapshot.size() <= 8) {
                int minExpected = max(1, streakLen / ((int)streakSnapshot.size() * 4));
                for (int k : streakSnapshot) {
                    if (streakCounts[k] < minExpected) {
                        out[streakStart] = "BIASED";
                        break;
                    }
                }
            }
            streakStart = -1;
            streakLen = 0;
            streakSnapshot.clear();
            streakCounts.clear();
        };

        for (size_t i = 0; i < ops.size(); i++) {
            const string& op = ops[i];
            int val = vals[i];
            string rawAns = res[i];
            while (!rawAns.empty() && isspace((unsigned char)rawAns.back())) rawAns.pop_back();
            size_t st = 0;
            while (st < rawAns.size() && isspace((unsigned char)rawAns[st])) st++;
            rawAns = rawAns.substr(st);

            if (op == "insert") {
                flushStreak();
                truth.insert(val);
                string low = rawAns;
                for (char& c : low) c = (char)tolower((unsigned char)c);
                out.push_back(low);
            } else if (op == "remove") {
                flushStreak();
                truth.erase(val);
                string low = rawAns;
                for (char& c : low) c = (char)tolower((unsigned char)c);
                out.push_back(low);
            } else if (op == "getRandom") {
                if (!__crIsIntStr(rawAns)) {
                    flushStreak();
                    out.push_back("INVALID(" + rawAns + ")");
                } else {
                    int picked = stoi(rawAns);
                    if (!truth.count(picked)) {
                        flushStreak();
                        out.push_back("INVALID(" + rawAns + ")");
                    } else {
                        if (streakStart == -1) {
                            streakStart = (int)i;
                            streakSnapshot.assign(truth.begin(), truth.end());
                        }
                        streakLen++;
                        streakCounts[picked]++;
                        out.push_back("VALID");
                    }
                }
            } else {
                flushStreak();
                out.push_back(rawAns);
            }
        }
        flushStreak();
    }

    string serialized = "[";
    for (size_t i = 0; i < out.size(); i++) {
        if (i > 0) serialized += ",";
        serialized += "\\"" + out[i] + "\\"";
    }
    serialized += "]";
    cout << "\\n__CR_RESULT_START__\\n" << serialized << "\\n__CR_RESULT_END__\\n";
    return 0;
}
`,
    },
    description:
      '### Field Scenario\n\n' +
      'With the stairwell voltage stack stabilized, Lieutenant Aria spots Viktor Kane\'s wide-band radar sweep hunting static radio channels across Citadel Zero\'s server deck.\n\n' +
      'Build an instant frequency-hopping beacon pool supporting registration, revocation, and uniform random selection before we seize the eviction cache vaults.\n\n' +
      '### Your Task\n\n' +
      'Design a data store that supports **average `O(1)` time** for registering, removing, and picking a uniformly random active beacon ID, and process each command `ops[i]` with `vals[i]` in order:\n' +
      '- `"insert"`: Add `vals[i]` to the pool if not already active. Record `"true"` if it was newly added, or `"false"` if it was already present.\n' +
      '- `"remove"`: Remove `vals[i]` from the pool if present. Record `"true"` if it was removed, or `"false"` if it was not active.\n' +
      '- `"getRandom"`: Pick one currently active beacon ID **uniformly at random** (`vals[i]` is unused; guaranteed the pool has at least one active item) and record its integer value as a string (such as `"2"`).\n\n' +
      'Return a string array containing one entry per command in order. The hidden judge validates every `"getRandom"` choice against the active pool (as well as uniform distribution across repeated calls) and normalizes valid picks to `"VALID"`.',
    inputFormat: 'A command array `ops` and an integer array `vals` of equal length.',
    outputFormat: 'Return a string array with `"true"` / `"false"` for `"insert"` / `"remove"` and the chosen integer as a string for `"getRandom"`.',
    examples: [
      {
        input: '["insert","remove","insert","getRandom","remove","insert","getRandom"]\n[1,2,2,0,1,2,0]',
        output: '["true","false","true","VALID","true","false","VALID"]',
        explanation:
          'insert(1)->true; remove(2)->false; insert(2)->true; getRandom() returns 1 or 2 ("VALID"); remove(1)->true; insert(2)->false (already present); getRandom() returns 2 ("VALID").',
      },
    ],
    constraints: [
      '1 <= ops.length <= 2 * 10^4',
      'ops.length == vals.length',
      '-10^9 <= vals[i] <= 10^9',
      'At least one active beacon exists whenever "getRandom" is called.',
    ],
    hints: [
      'Combine a dynamic array (for O(1) random index picking) with a hash map storing each beacon ID\'s current index inside the array.',
      'To remove in O(1) without shifting elements, swap the target item with the LAST element in the array, update the moved item\'s index in the map BEFORE deleting the removed key, then pop the tail.',
    ],
    sampleTestCases: [
      {
        id: 'tc-wf-rset-s1',
        input: '["insert","remove","insert","getRandom","remove","insert","getRandom"]\n[1,2,2,0,1,2,0]',
        expectedOutput: '["true","false","true","VALID","true","false","VALID"]',
      },
      {
        id: 'tc-wf-rset-s2',
        input: '["insert","insert","insert","remove","getRandom","remove","getRandom"]\n[10,20,30,10,0,30,0]',
        expectedOutput: '["true","true","true","true","VALID","true","VALID"]',
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-wf-rset-h1',
        input: '["insert","insert","remove","insert","remove","remove","insert","getRandom"]\n[0,-5,0,0,-5,-5,-5,0]',
        expectedOutput: '["true","true","true","true","true","false","true","VALID"]',
      },
      {
        id: 'tc-wf-rset-h2',
        input: '["insert","remove","insert","insert","remove","insert","remove","getRandom"]\n[5,5,5,9,9,9,5,0]',
        expectedOutput: '["true","true","true","true","true","true","true","VALID"]',
      },
      {
        id: 'tc-wf-rset-h3',
        input: '["remove","insert","insert","remove","remove","insert","getRandom"]\n[42,42,42,42,42,-42,0]',
        expectedOutput: '["false","true","false","true","false","true","VALID"]',
      },
      {
        id: 'tc-wf-rset-h4',
        input: `${JSON.stringify([
          'insert', 'insert', 'insert', 'insert',
          ...Array(200).fill('getRandom'),
          'remove', 'remove',
          ...Array(120).fill('getRandom'),
        ])}\n${JSON.stringify([
          10, 20, 30, 40,
          ...Array(200).fill(0),
          20, 40,
          ...Array(120).fill(0),
        ])}`,
        expectedOutput: JSON.stringify([
          'true', 'true', 'true', 'true',
          ...Array(200).fill('VALID'),
          'true', 'true',
          ...Array(120).fill('VALID'),
        ]),
      },
    ],
  },
  {
    id: 'wf-lfu-cache-sim',
    title: 'O(1) Frequency-Ranked LFU Core Vault',
    slug: 'wf-lfu-cache-design',
    difficulty: 'Hard',
    problemRating: 2020,
    complexityConstraint: '<= O(Q)',
    category: 'Composite System Design',
    tags: ['System Design', 'Hash Map', 'Linked List'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'runLFUCache',
      params: [
        { name: 'capacity', type: 'int' },
        { name: 'ops', type: 'string[]' },
        { name: 'args', type: 'int[][]' },
      ],
      returnType: 'int[]',
    },
    description:
      '### Field Scenario\n\nDeeper beneath the radar hub, the stairwell opens onto Citadel Zero\'s humming core vault, lined with frosted cryogenic server racks. Viktor Kane\'s voice echoes from the ceiling speakers, daring Ghost-7 to outrun his launch-deck key vault before the mountain missiles finish fueling. Lt. Aria spots the trick right away: this vault drops its least-used keys whenever space runs out, keeping hot authorization codes locked in memory.\n\nWith only `capacity` slots available, every command in `ops` and its matching inputs in `args` either looks up a key or writes a fresh value while updating usage counts. Simulating the vault\'s exact eviction rules lets Ghost-7 pull out the live launch-deck keys before Kane\'s system flushes them.\n\n### Your Task\n\nImplement a **Least Frequently Used (LFU) Cache** holding up to `capacity` key-value pairs, and process each command `ops[i]` with `args[i]` in order:\n- `"get"` with `[key]`: If `key` is in the cache, raise its use count by `1`, mark it most recent at its new count, and record its value. Otherwise, record `-1`.\n- `"put"` with `[key, value]`: If `capacity` is `0`, do nothing. If `key` already exists, update its value, raise its use count by `1`, and mark it most recent at its new count. If `key` is new and the cache is full, first evict the key with the **lowest use count** (breaking ties by evicting the **least recently used** key at that lowest count), then insert the new key with count `1`.\n\nReturn an array containing the results of all `"get"` commands in order, aiming for `O(1)` time per operation.',
    inputFormat: 'An integer `capacity`, command list `ops`, and matching argument pairs `args`.',
    outputFormat: 'Return an integer array with the result of every `"get"` command in order.',
    examples: [
      {
        input: '2\n["put","put","get","put","get","get","put","get","get","get"]\n[[1,1],[2,2],[1],[3,3],[2],[3],[4,4],[1],[3],[4]]',
        output: '[1,-1,3,-1,3,4]',
        explanation:
          'Put (1,1) and (2,2). get(1) gives 1 (key 1 now has count 2). put(3,3) evicts key 2 (count 1), so get(2) gives -1. get(3) gives 3 (key 3 now has count 2). put(4,4) breaks the count-2 tie by evicting older key 1, so get(1) gives -1, get(3) gives 3, and get(4) gives 4.',
      },
    ],
    constraints: ['0 <= capacity <= 10^4', '1 <= ops.length <= 10^4'],
    hints: [
      'Maintain a map from key to its node (storing value and frequency) plus a second map from each frequency number to a doubly linked list of nodes with that frequency.',
      'Track a variable minFreq for the smallest active frequency. Set minFreq = 1 on every brand-new insert, and increment minFreq by 1 whenever its bucket becomes empty after a promotion.',
    ],
    sampleTestCases: [
      {
        id: 'tc-wf-lfu-s1',
        input: '2\n["put","put","get","put","get","get","put","get","get","get"]\n[[1,1],[2,2],[1],[3,3],[2],[3],[4,4],[1],[3],[4]]',
        expectedOutput: '[1,-1,3,-1,3,4]',
      },
      {
        id: 'tc-wf-lfu-s2',
        input: '0\n["put","get"]\n[[1,5],[1]]',
        expectedOutput: '[-1]',
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-wf-lfu-h1',
        input: '1\n["put","put","get","get"]\n[[1,10],[2,20],[1],[2]]',
        expectedOutput: '[-1,20]',
      },
      {
        id: 'tc-wf-lfu-h2',
        input: '2\n["put","put","get","get","put","get","get"]\n[[1,1],[2,2],[1],[2],[3,3],[1],[2]]',
        expectedOutput: '[1,2,-1,2]',
      },
    ],
  },

  // ==================== N26: CRYPTOGRAPHER TRIES ====================
  {
    id: 'wf-trie-prefix-sim',
    title: 'Stealth Callsign Prefix Trie Engine',
    slug: 'wf-prefix-trie-design',
    difficulty: 'Medium',
    problemRating: 1380,
    complexityConstraint: '<= O(sum L)',
    category: 'Tries',
    tags: ['Trie', 'String'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'runPrefixTrie',
      params: [
        { name: 'ops', type: 'string[]' },
        { name: 'words', type: 'string[]' },
      ],
      returnType: 'int[]',
    },
    description:
      '### Field Scenario\n\nJust past the core vault, the squad slips into Obsidian Eclipse\'s dim cipher room where rows of glowing terminals rattle with enemy guard check-ins. Patrol teams across Citadel Zero rotate their secret radio callsigns every few minutes to catch intruders on the inner decks. Captain Vance needs fake clearance to cross the next checkpoint without a firefight, so Lt. Aria taps straight into the live callsign feed.\n\nAs new callsigns stream in through `ops` and `words`, Ghost-7 must store every word and answer instant checks for both full callsigns and starting prefixes. Keeping that fast directory sharp lets Vance answer every enemy radio challenge cleanly and walk the squad right past the inner guards.\n\n### Your Task\n\nMaintain a fast dictionary of lowercase words and execute each command `ops[i]` on `words[i]` in order:\n- `"insert"`: Add `words[i]` to the dictionary (produces no output).\n- `"search"`: Check whether the **exact full word** `words[i]` has been inserted. Record `1` for yes or `0` for no.\n- `"startsWith"`: Check whether **any** inserted word begins with `words[i]` (an exact word also counts as its own prefix). Record `1` for yes or `0` for no.\n\nReturn an array of `1`s and `0`s for every `"search"` and `"startsWith"` command in the order they ran.',
    inputFormat: 'A command array `ops` and a lowercase word array `words` of the same length.',
    outputFormat: 'Return an array of `1` (true) and `0` (false) results for all `"search"` and `"startsWith"` queries.',
    examples: [
      {
        input: '["insert","search","search","startsWith","insert","search"]\n["apple","apple","app","app","app","app"]',
        output: '[1,0,1,1]',
        explanation:
          'After inserting "apple", exact search for "apple" gives 1, exact search for "app" gives 0, and startsWith "app" gives 1. After inserting "app", exact search for "app" gives 1.',
      },
    ],
    constraints: ['1 <= ops.length <= 10^4'],
    hints: [
      'Build a prefix tree (Trie) where each node stores child pointers for the next letters and a boolean flag isEnd marking where a full inserted word ends.',
      'Both search and startsWith follow the exact same character-by-character walk, except search also requires the final node to have isEnd equal to true.',
    ],
    sampleTestCases: [
      {
        id: 'tc-wf-tp-s1',
        input: '["insert","search","search","startsWith","insert","search"]\n["apple","apple","app","app","app","app"]',
        expectedOutput: '[1,0,1,1]',
      },
      {
        id: 'tc-wf-tp-s2',
        input: '["insert","startsWith","search"]\n["ironhorizon","iron","iron"]',
        expectedOutput: '[1,0]',
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-wf-tp-h1',
        input: '["search","startsWith"]\n["alpha","a"]',
        expectedOutput: '[0,0]',
      },
      {
        id: 'tc-wf-tp-h2',
        input: '["insert","insert","search","startsWith","search"]\n["radar","rad","ra","ra","radar"]',
        expectedOutput: '[0,1,1]',
      },
    ],
  },
  {
    id: 'wf-max-xor-pair',
    title: 'Bitwise Trie Max-XOR Frequency Pair',
    slug: 'wf-bitwise-trie-max-xor',
    difficulty: 'Medium',
    problemRating: 1680,
    complexityConstraint: '<= O(32n)',
    category: 'Tries',
    tags: ['Trie', 'Bit Manipulation'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'findMaximumXOR',
      params: [{ name: 'nums', type: 'int[]' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\nHigh above the cipher room, two armored radar dishes spin through the blizzard atop Citadel Zero\'s north spire, sweeping the frost valley for allied air support. Sgt. Knox climbs onto the icy roof catwalk with a pair of portable jammer boxes strapped to his pack, shouting over the gale that he only gets one shot before frost ruins the batteries. Lt. Aria pulls a bank of active dish frequencies from the spire console.\n\nTo overload both dishes at once, Ghost-7 must select two frequency numbers from `nums` whose binary bits clash as strongly as possible when combined with bitwise XOR. Finding the strongest clashing pair fries Kane\'s rooftop radar and clears the sky above the mountain.\n\n### Your Task\n\nGiven an array of non-negative integers `nums`, find the **largest possible bitwise XOR (`^`) value** `nums[i] ^ nums[j]` across any two indices `i` and `j` with `0 <= i <= j < nums.length`.\n\nBitwise XOR compares two numbers bit by bit in binary, giving `1` where the bits differ and `0` where they match. Picking the same index twice is allowed and produces `nums[i] ^ nums[i] = 0`.\n\nReturn a single integer: the maximum bitwise XOR of any pair in `nums`.',
    inputFormat: 'An array of non-negative integers `nums`.',
    outputFormat: 'Return a single integer: the maximum bitwise XOR of any pair in `nums`.',
    examples: [
      {
        input: '[3,10,5,25,2,8]',
        output: '28',
        explanation: '5 (binary 00101) XOR 25 (binary 11001) equals 28 (binary 11100), the highest possible pair.',
      },
      {
        input: '[8,10,2]',
        output: '10',
        explanation: '8 (binary 1000) XOR 2 (binary 0010) equals 10 (binary 1010).',
      },
    ],
    constraints: ['1 <= nums.length <= 2 * 10^4', '0 <= nums[i] <= 2^31 - 1'],
    hints: [
      'Insert every number into a binary prefix tree (Trie) from the highest bit (bit 30) down to the lowest bit (bit 0).',
      'To find the best partner for a number x, walk from bit 30 downward and always try to follow the opposite bit (1 - b) first, because a 1 in a higher bit beats all lower bits combined.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-mxp-s1', input: '[3,10,5,25,2,8]', expectedOutput: '28' },
      { id: 'tc-wf-mxp-s2', input: '[14,70,53,83,49,91,36,80,92,51,66,70]', expectedOutput: '127' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-mxp-h1', input: '[0]', expectedOutput: '0' },
      { id: 'tc-wf-mxp-h2', input: '[8,10,2]', expectedOutput: '10' },
    ],
  },
  {
    id: 'wf-longest-word-trie',
    title: 'Chain-Validated Dictionary Word',
    slug: 'wf-longest-word-in-dictionary',
    difficulty: 'Medium',
    problemRating: 1460,
    complexityConstraint: '<= O(sum L)',
    category: 'Tries',
    tags: ['Trie', 'String'],
    timeLimitMs: 1600,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'longestWord',
      params: [{ name: 'words', type: 'string[]' }],
      returnType: 'string',
    },
    description:
      '### Field Scenario\n\nBefore leaving the cipher room, Lt. Aria uncovers Viktor Kane\'s locked codename vault guarding the heavy steel hatch out to the northern radar ridge. Inside the drive sits a tangled pile of decoy callsigns mixed with one genuine master override word. Aria spots Kane\'s signature safeguard right away: the real override word is built one letter at a time, with every shorter starting piece also hidden in the same list.\n\nGiven the full array of recovered lowercase strings `words`, Ghost-7 has to sift out the longest word whose every single prefix is also present in `words`, breaking length ties alphabetically. Pulling that exact master word unlocks the ridge hatch so the squad can storm the outer towers.\n\n### Your Task\n\nGiven an array of lowercase strings `words`, find a valid master codeword that can be built **one letter at a time** from left to right such that **every prefix** — from its first single letter all the way up to the full word — also appears in `words`.\n\nFor example, `"world"` is valid only if `"w"`, `"wo"`, `"wor"`, `"worl"`, and `"world"` are all in `words`.\n\nReturn the **longest** valid word in `words`. If multiple valid words tie for longest, return the one that comes **first in alphabetical order**. If no valid word exists, return `""`.',
    inputFormat: 'An array of lowercase strings `words`.',
    outputFormat: 'Return the longest valid chain-built word, breaking length ties alphabetically.',
    examples: [
      {
        input: '["w","wo","wor","worl","world"]',
        output: 'world',
        explanation: '"world" can be built one letter at a time ("w" -> "wo" -> "wor" -> "worl" -> "world"), and every step is in the list.',
      },
      {
        input: '["a","banana","app","appl","ap","apply","apple"]',
        output: 'apple',
        explanation: 'Both "apply" and "apple" have every prefix ("a", "ap", "app", "appl") present, and "apple" wins alphabetically.',
      },
    ],
    constraints: ['1 <= words.length <= 1000'],
    hints: [
      'Build a prefix tree (Trie) from all words, or sort the words and keep a set of valid words built so far.',
      'During a DFS on the Trie, only step into child nodes marked as complete words (isEnd === true), visiting letters "a" through "z" in order so alphabetical ties resolve naturally.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-lwt-s1', input: '["w","wo","wor","worl","world"]', expectedOutput: 'world' },
      { id: 'tc-wf-lwt-s2', input: '["a","banana","app","appl","ap","apply","apple"]', expectedOutput: 'apple' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-lwt-h1', input: '["b","br","bra","brav","brave","x"]', expectedOutput: 'brave' },
      { id: 'tc-wf-lwt-h2', input: '["z","k"]', expectedOutput: 'k' },
    ],
  },

  // ==================== N27: WARDEN UNION-FIND & MST ====================
  {
    id: 'wf-num-provinces',
    title: 'Relay Alliance Component Census (DSU)',
    slug: 'wf-number-of-provinces-dsu',
    difficulty: 'Medium',
    problemRating: 1260,
    complexityConstraint: '<= O(n^2)',
    category: 'Union-Find & MST',
    tags: ['Union-Find', 'Graph'],
    timeLimitMs: 1600,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'findCircleNum',
      params: [{ name: 'isConnected', type: 'int[][]' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\nStepping through the ridge hatch into the frozen upper tunnels, the squad finds half the rock passages caved in from Viktor Kane\'s own desperate shelling. Dust still drifts from cracked concrete beams while enemy guard chatter echoes faintly behind sealed blast walls. Captain Vance unfolds a glowing tunnel survey on his knee, needing to see how many cut-off bunker pockets still survive below the mountain towers.\n\nThe scan lists all `n` underground bunkers in an `n x n` matrix `isConnected`, showing which bunkers still share a direct two-way passage. Counting how many separate connected bunker groups remain lets Vance position sealing teams cleanly so no enemy unit can sneak up behind them.\n\n### Your Task\n\nYou are given an `n x n` symmetric matrix `isConnected` representing `n` underground bunkers numbered `0` to `n - 1`. Entry `isConnected[i][j] = 1` means bunkers `i` and `j` share a direct two-way tunnel, and `0` means they do not (every bunker is connected to itself, so `isConnected[i][i] = 1`).\n\nTwo bunkers belong to the same **province** (connected group) if you can travel from one to the other directly or through any chain of tunnels.\n\nReturn the **total number of separate provinces** across the fortress.',
    inputFormat: 'An `n x n` symmetric matrix `isConnected` of `0`s and `1`s.',
    outputFormat: 'Return a single integer: the total number of connected bunker groups.',
    examples: [
      {
        input: '[[1,1,0],[1,1,0],[0,0,1]]',
        output: '2',
        explanation: 'Bunkers 0 and 1 are linked together as one group, while bunker 2 stands alone, giving 2 provinces total.',
      },
    ],
    constraints: ['1 <= n <= 200'],
    hints: [
      'You can count groups by launching a DFS or BFS from each unvisited bunker, or by using a Disjoint Set (Union-Find) structure.',
      'With Union-Find, start with groups = n and subtract 1 every time union(i, j) merges two bunkers that were previously in separate groups.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-np-s1', input: '[[1,1,0],[1,1,0],[0,0,1]]', expectedOutput: '2' },
      { id: 'tc-wf-np-s2', input: '[[1,0,0],[0,1,0],[0,0,1]]', expectedOutput: '3' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-np-h1', input: '[[1]]', expectedOutput: '1' },
      { id: 'tc-wf-np-h2', input: '[[1,1,1],[1,1,1],[1,1,1]]', expectedOutput: '1' },
    ],
  },
  {
    id: 'wf-redundant-connection',
    title: 'Sever Cyclic Sabotage Corridor',
    slug: 'wf-redundant-connection-dsu',
    difficulty: 'Medium',
    problemRating: 1380,
    complexityConstraint: '<= O(n)',
    category: 'Union-Find & MST',
    tags: ['Union-Find', 'Graph'],
    timeLimitMs: 1600,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'findRedundantConnection',
      params: [{ name: 'edges', type: 'int[][]' }],
      returnType: 'int[]',
    },
    description:
      '### Field Scenario\n\nFarther down the frosted service corridor, emergency power cables still hum loudly even after Vance\'s breach charges cut the main tunnel junction. Sgt. Knox spreads Citadel Zero\'s original engineering map across a steel crate and curses under his breath: the `n` bunkers used to branch cleanly with zero loops, until Obsidian Eclipse blasted one sneaky bypass tunnel to keep backup power circling.\n\nLt. Aria hands Ghost-7 the full list of `n` two-way tunnels in `edges` (using `1`-based bunker numbers) so Knox knows the exact corridor to blow. Pinpointing the one tunnel whose removal breaks the loop—choosing the last valid tunnel in `edges` if several sit on it—shuts off Kane\'s backup power ring.\n\n### Your Task\n\nCitadel Zero\'s `n` bunkers (numbered `1` to `n`) originally formed a connected **tree** (every bunker could reach every other bunker with no closed loops), and **one extra two-way tunnel** was added, creating a single closed loop.\n\nYou are given the list `edges` containing all `n` undirected tunnels `[u, v]` (`1`-indexed). Cutting one tunnel on the loop restores a valid connected tree.\n\nReturn the tunnel `[u, v]` that should be cut. If multiple tunnels could be removed to break the loop, return the one that appears **last** in `edges`.',
    inputFormat: 'A 2D array `edges` of `n` undirected pairs `[u, v]` with `1`-indexed bunker numbers (`1` to `n`).',
    outputFormat: 'Return the redundant edge `[u, v]` as a two-element array.',
    examples: [
      {
        input: '[[1,2],[1,3],[2,3]]',
        output: '[2,3]',
        explanation: 'Edges [1,2] and [1,3] already connect bunkers 1, 2, and 3, so [2,3] is the last edge completing the loop 1-2-3-1.',
      },
      {
        input: '[[1,2],[2,3],[3,4],[1,4],[1,5]]',
        output: '[1,4]',
        explanation: 'Bunkers 1, 2, 3, and 4 form a closed loop, and [1,4] is the last edge in the list that sits on that loop.',
      },
    ],
    constraints: ['3 <= edges.length <= 1000'],
    hints: [
      'Process the tunnels one by one in input order using a Disjoint Set (Union-Find) structure.',
      'The very first edge [u, v] whose endpoints already share the same root (find(u) === find(v)) is the last edge that closes the loop.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-rc-s1', input: '[[1,2],[1,3],[2,3]]', expectedOutput: '[2,3]' },
      { id: 'tc-wf-rc-s2', input: '[[1,2],[2,3],[3,4],[1,4],[1,5]]', expectedOutput: '[1,4]' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-rc-h1', input: '[[1,3],[1,2],[2,3]]', expectedOutput: '[2,3]' },
      { id: 'tc-wf-rc-h2', input: '[[2,3],[1,2],[3,4],[2,4]]', expectedOutput: '[2,4]' },
    ],
  },
  {
    id: 'wf-min-cost-connect',
    title: 'Citadel Fiber Minimum Spanning Grid (MST)',
    slug: 'wf-min-cost-connect-points',
    difficulty: 'Medium',
    problemRating: 1560,
    complexityConstraint: '<= O(n^2 log n)',
    category: 'Union-Find & MST',
    tags: ['MST', 'Union-Find', 'Prim/Kruskal'],
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'minCostConnectPoints',
      params: [{ name: 'points', type: 'int[][]' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\nOutside the upper mountain gate, whipping snow blinds the ridge where Kane\'s mortar barrage snapped the local radar network into dead, isolated towers. Sgt. Knox drags heavy spools of armored fiber across the wind-scoured ice toward the blinking beacons, yelling over the storm that his pack only holds enough wire to get the link up once. Captain Vance watches the dark sky—without radar, allied gunships cannot find the peak.\n\nEach of the `n` relay towers sits at a 2D map coordinate in `points`, and stringing cable between any two towers costs their grid-based Manhattan distance. Computing the smallest total cable cost that links every tower into one connected network gets allied radar back online before the assault.\n\n### Your Task\n\nYou are given `n` relay towers at 2D integer coordinates `points[i] = [x, y]`. You need to connect towers with cable so that **every tower is connected to every other tower** (either directly or through a path of other towers).\n\nThe cable cost between two towers at `(x1, y1)` and `(x2, y2)` is their **Manhattan distance**: `|x1 - x2| + |y1 - y2|` (the horizontal gap plus the vertical gap).\n\nReturn the **minimum total cable cost** needed to link all towers into one connected network. If there is only `1` tower, return `0`.',
    inputFormat: 'A 2D integer array `points`, where each pair `[x, y]` gives the location of a tower.',
    outputFormat: 'Return a single integer: the minimum total cable cost to connect all towers.',
    examples: [
      {
        input: '[[0,0],[2,2],[3,10],[5,2],[7,0]]',
        output: '20',
        explanation:
          'Connect (0,0)-(2,2) [cost 4], (2,2)-(5,2) [cost 3], (5,2)-(7,0) [cost 4], and (2,2)-(3,10) [cost 9] for a minimum total cost of 4 + 3 + 4 + 9 = 20.',
      },
    ],
    constraints: ['1 <= points.length <= 1000'],
    hints: [
      'You want a Minimum Spanning Tree where every pair of points has an edge weighted by Manhattan distance.',
      'Dense Prim’s algorithm without a heap runs cleanly in O(n^2): repeatedly add the unvisited tower closest to the connected set and update best distances to remaining towers. Kruskal’s algorithm with Union-Find also works.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-mcc-s1', input: '[[0,0],[2,2],[3,10],[5,2],[7,0]]', expectedOutput: '20' },
      { id: 'tc-wf-mcc-s2', input: '[[3,12],[-2,5],[-4,1]]', expectedOutput: '18' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-mcc-h1', input: '[[0,0]]', expectedOutput: '0' },
      { id: 'tc-wf-mcc-h2', input: '[[0,0],[1,1],[1,0],[-1,1]]', expectedOutput: '4' },
    ],
  },

  // ==================== N28: INTERCEPTOR STRING MATCH ====================
  {
    id: 'wf-kmp-first-match',
    title: 'Linear KMP Signature Locator',
    slug: 'wf-kmp-first-occurrence',
    difficulty: 'Easy',
    problemRating: 1120,
    complexityConstraint: '<= O(n + m)',
    category: 'String Matching',
    tags: ['KMP', 'String'],
    timeLimitMs: 1600,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'strStr',
      params: [
        { name: 'haystack', type: 'string' },
        { name: 'needle', type: 'string' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\nThe moment Knox\'s mountain radar net flashes green, Viktor Kane floods every radio band with counterfeit distress calls and looping static to scatter the allied strike wing above the clouds. Lt. Aria slams her headphones tight, recording a long burst of enemy chatter pouring out of Citadel Zero\'s launch spire. Somewhere inside that counterfeit wall of noise hides a real missile-prep marker that Kane cannot disguise.\n\nAria pipes the raw intercepted stream `haystack` and the exact target marker `needle` onto Ghost-7\'s terminal. Finding the very first `0`-based index where `needle` appears unbroken inside `haystack` strips away Kane\'s decoy broadcasts and locks onto his true launch channel.\n\n### Your Task\n\nGiven two strings `haystack` (the full intercepted stream) and `needle` (the target command signature), search for `needle` as an unbroken slice (substring) inside `haystack`, meaning every character of `needle` appears in exact order with no gaps.\n\nCharacter positions are **0-indexed**, so the first character of `haystack` is at index `0`.\n\nReturn the **starting index of the first match** of `needle` inside `haystack`, or `-1` if `needle` never appears.',
    inputFormat: 'Two strings: the full stream `haystack` and the target signature `needle`.',
    outputFormat: 'Return the `0`-based starting index of the first match, or `-1` if not found.',
    examples: [
      {
        input: 'sadbutsad\nsad',
        output: '0',
        explanation: '"sad" appears at index 0 and again at index 6; the first match begins at index 0.',
      },
      {
        input: 'ironhorizon\nzen',
        output: '-1',
        explanation: '"zen" does not appear anywhere as a continuous slice of "ironhorizon", so return -1.',
      },
    ],
    constraints: ['1 <= haystack.length, needle.length <= 10^4'],
    hints: [
      'To stay fast in O(n + m) time even on repetitive text, precompute a KMP prefix-fallback table (LPS array) for needle.',
      'Whenever characters mismatch, move only the pattern pointer back using the table so your index in haystack never steps backward.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-kfm-s1', input: 'sadbutsad\nsad', expectedOutput: '0' },
      { id: 'tc-wf-kfm-s2', input: 'ironhorizon\nzen', expectedOutput: '-1' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-kfm-h1', input: 'aabaacaadaabaaba\naaba', expectedOutput: '0' },
      { id: 'tc-wf-kfm-h2', input: 'mississippi\nissip', expectedOutput: '4' },
    ],
  },
  {
    id: 'wf-longest-happy-prefix',
    title: 'Longest Border Prefix Match (LPS)',
    slug: 'wf-longest-happy-prefix-lps',
    difficulty: 'Hard',
    problemRating: 1740,
    complexityConstraint: '<= O(n)',
    category: 'String Matching',
    tags: ['KMP', 'Rolling Hash'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'longestPrefix',
      params: [{ name: 's', type: 'string' }],
      returnType: 'string',
    },
    description:
      '### Field Scenario\n\nDeep below the ridge, a low rumble vibrates through the frozen rock as Citadel Zero\'s missile fuel pumps kick into high gear. Lt. Aria intercepts an armored command packet `s` racing toward the launch bay while Captain Vance checks the blast timer on his sleeve. Every genuine Citadel command carries a mirrored security stamp locked identically at both the start and the end of the message.\n\nTo spoof an abort override on the same channel, Ghost-7 must pull out the longest non-empty piece of `s` that matches both its opening prefix and its closing suffix without taking the whole string itself. Cracking that exact stamp lets Aria slip a forged packet past Kane\'s outer firewall.\n\n### Your Task\n\nGiven a lowercase string `s`, find the longest **non-empty** string that is both a **prefix** (starts at index `0`) and a **suffix** (ends at the last character) of `s`, **excluding the full string `s` itself**.\n\nThe matching prefix and suffix are allowed to overlap in the middle.\n\nReturn that longest matching string, or return `""` (empty string) if no non-empty proper prefix matches a suffix.',
    inputFormat: 'A lowercase string `s`.',
    outputFormat: 'Return the longest matching proper prefix-suffix string, or `""` if none exists.',
    examples: [
      {
        input: 'level',
        output: 'l',
        explanation: 'The first letter "l" matches the last letter "l", while longer prefixes like "le" or "lev" do not match the ending.',
      },
      {
        input: 'ababab',
        output: 'abab',
        explanation: 'The first four characters "abab" also appear as the last four characters of "ababab" (overlapping is allowed).',
      },
    ],
    constraints: ['1 <= s.length <= 10^5'],
    hints: [
      'Compute the KMP prefix table lps[] of length n, where lps[i] stores the length of the longest proper prefix of s[0..i] that is also a suffix of s[0..i].',
      'Once lps[] is built in O(n) time, the answer is simply the first lps[n - 1] characters of s.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-lhp-s1', input: 'level', expectedOutput: 'l' },
      { id: 'tc-wf-lhp-s2', input: 'ababab', expectedOutput: 'abab' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-lhp-h1', input: 'ababa', expectedOutput: 'aba' },
      { id: 'tc-wf-lhp-h2', input: 'abcd', expectedOutput: '' },
    ],
  },
  {
    id: 'wf-shortest-palindrome',
    title: 'Mirrored Header Repair (KMP Automaton)',
    slug: 'wf-shortest-palindrome-kmp',
    difficulty: 'Hard',
    problemRating: 1920,
    complexityConstraint: '<= O(n)',
    category: 'String Matching',
    tags: ['KMP', 'String'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'shortestPalindrome',
      params: [{ name: 's', type: 'string' }],
      returnType: 'string',
    },
    description:
      '### Field Scenario\n\nA violent wave of jamming static blasts across the spire just as Lt. Aria transmits the all-clear guidance beacon `s` to pull allied jets down through the blizzard. Half the beacon\'s front header shears away in the storm, leaving the mountain approach dish flashing red in error. Sgt. Knox shouts through the wind that the guidance dish will only lock onto a symmetric signal that reads identically forward and backward.\n\nAria cannot rewrite the undamaged tail of `s`—her transmitter can only tack missing letters onto the very front before the clouds swallow the jets again. Building the shortest palindrome by prepending the fewest characters to `s` repairs the beacon and brings allied air support roaring over Citadel Zero.\n\n### Your Task\n\nGiven a lowercase string `s`, repair it into a **palindrome** — a string that reads the exact same forward and backward.\n\nYou may only **add characters to the very front** (left side) of `s`. You cannot delete, rearrange, or add characters at the end.\n\nReturn the **shortest palindrome** you can build by prepending as few characters as possible to `s`. If `s` is already empty or already a palindrome, return `s` as-is.',
    inputFormat: 'A lowercase string `s`.',
    outputFormat: 'Return the shortest palindrome formed by adding characters only in front of `s`.',
    examples: [
      {
        input: 'aacecaaa',
        output: 'aaacecaaa',
        explanation: 'The opening 7 characters "aacecaa" already form a palindrome, leaving only the final "a" unmatched. Prepending one "a" produces "aaacecaaa".',
      },
      {
        input: 'abcd',
        output: 'dcbabcd',
        explanation: 'Only the first letter "a" is a palindrome on its own, so reverse the leftover "bcd" and add "dcb" to the front to get "dcbabcd".',
      },
    ],
    constraints: ['0 <= s.length <= 5 * 10^4'],
    hints: [
      'Adding the fewest characters in front is the same as finding the longest prefix of s that is already a palindrome, then reversing the leftover suffix and placing it in front.',
      'Build the KMP prefix table (LPS) on the string s + "#" + reverse(s): its final value directly gives the length of the longest palindromic prefix of s in O(n) time.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-sp-s1', input: 'aacecaaa', expectedOutput: 'aaacecaaa' },
      { id: 'tc-wf-sp-s2', input: 'abcd', expectedOutput: 'dcbabcd' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-sp-h1', input: 'race', expectedOutput: 'ecarace' },
      { id: 'tc-wf-sp-h2', input: 'a', expectedOutput: 'a' },
    ],
  },

  // ==================== N29: RADAR SWEEP & SPEC OPS (FINALE) ====================
  {
    id: 'wf-meeting-rooms-min',
    title: 'Peak Concurrent Sortie Channels (Sweep Line)',
    slug: 'wf-sweep-line-min-rooms',
    difficulty: 'Medium',
    problemRating: 1460,
    complexityConstraint: '<= O(n log n)',
    category: 'Sweep Line & Spec Ops',
    tags: ['Sweep Line', 'Heap', 'Intervals'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'minMeetingRooms',
      params: [{ name: 'intervals', type: 'int[][]' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\nSearchlights cut through the blizzard as allied jets thunder over the frost ridge to pin down Citadel Zero\'s roof defenses while the squad sprints for the missile bay. Captain Vance calls out attack passes over the roar of engines, keeping friendly pilots clear of one another in the snow-choked canyon. With storm static squeezing every clean band on the mountain, Lt. Aria cannot spare a single wasted channel.\n\nEach incoming flight run in `intervals` claims one dedicated radio channel from its `start` time up to, but not including, its `end` time. Finding the smallest number of channels needed at peak overlap keeps every allied pilot coordinated while Ghost-7 drives toward Kane\'s command deck.\n\n### Your Task\n\nYou are given a 2D integer array `intervals`, where each scheduled flight `intervals[i] = [start, end]` (`start < end`) needs one dedicated radio channel from time `start` up to (but not including) time `end`.\n\nIf one flight ends at time `t` and another flight begins at that exact same time `t`, they do **not** overlap — the channel opens up immediately and can be reused by the next flight.\n\nReturn the **minimum number of radio channels** required so all flights can run without conflict.',
    inputFormat: 'A 2D integer array `intervals` of half-open time windows `[start, end]` (`start < end`).',
    outputFormat: 'Return a single integer: the fewest radio channels needed at peak overlap.',
    examples: [
      {
        input: '[[0,30],[5,10],[15,20]]',
        output: '2',
        explanation: 'Flight [0,30] overlaps with [5,10] (2 channels). After [5,10] finishes, its channel is free for [15,20], so 2 channels suffice.',
      },
      {
        input: '[[1,5],[5,10],[10,15]]',
        output: '1',
        explanation: 'Each flight starts right when the previous one ends, so 1 channel can handle all three back-to-back.',
      },
    ],
    constraints: ['1 <= intervals.length <= 10^4'],
    hints: [
      'Split every interval into two events (+1 channel at start, -1 channel at end), sort by time (handling -1 before +1 on ties), and track the highest active count.',
      'Or sort flights by start time and store active end times in a min-heap, popping any flight that has already ended before assigning the next one.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-mrm-s1', input: '[[0,30],[5,10],[15,20]]', expectedOutput: '2' },
      { id: 'tc-wf-mrm-s2', input: '[[7,10],[2,4]]', expectedOutput: '1' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-mrm-h1', input: '[[1,5],[5,10],[10,15]]', expectedOutput: '1' },
      { id: 'tc-wf-mrm-h2', input: '[[1,10],[2,7],[3,19],[8,12],[10,20],[11,30]]', expectedOutput: '4' },
    ],
  },
  {
    id: 'wf-closest-subseq-sum',
    title: 'Meet-in-the-Middle Target Balance',
    slug: 'wf-meet-in-middle-closest-sum',
    difficulty: 'Hard',
    problemRating: 2040,
    complexityConstraint: '<= O(n * 2^(n/2))',
    category: 'Sweep Line & Spec Ops',
    tags: ['Meet in the Middle', 'Binary Search'],
    timeLimitMs: 2200,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'minAbsDifference',
      params: [
        { name: 'nums', type: 'int[]' },
        { name: 'goal', type: 'int' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\nGhost-7 bursts onto the command deck above Citadel Zero\'s steaming missile silo, where Viktor Kane\'s Mass Prime Shield Array crackles around the launch kill switch like blue lightning. Kane snarls from behind armored glass that the countdown is past the point of no return. Sgt. Knox wrenches open the breaker cabinet, shouting that hitting the shield\'s overload voltage will blow the main fuse.\n\nThe cabinet holds up to `40` heavy switches listed in `nums`, each shifting grid power up or down by its integer value. Choosing any subset whose sum lands closest to `goal` shatters Kane\'s Mass Prime Shield Array and clears the way to the kill switch.\n\n### Your Task\n\nYou are given an integer array `nums` (up to `40` values, which may be negative, zero, or positive) and an integer target `goal`.\n\nYou may pick **any subsequence** (any subset of elements from `nums`, using each element at most once). Picking **no elements at all** is also allowed and produces a sum of `0`.\n\nReturn the **smallest possible absolute difference** `|sum - goal|` across all possible selections.',
    inputFormat: 'An integer array `nums` (up to `40` values, which may be negative, zero, or positive) and an integer `goal`.',
    outputFormat: 'Return a single non-negative integer: the minimum possible value of `|sum - goal|`.',
    examples: [
      {
        input: '[5,-7,3,5]\n6',
        output: '0',
        explanation: 'Selecting all four elements sums to 5 + (-7) + 3 + 5 = 6, matching goal = 6 with a difference of 0.',
      },
      {
        input: '[7,-9,15,-2]\n-5',
        output: '1',
        explanation: 'Selecting 7, -9, and -2 sums to -4, which is only 1 away from goal = -5 (the closest possible sum).',
      },
    ],
    constraints: ['1 <= nums.length <= 40'],
    hints: [
      'Trying all 2^40 subsets directly is far too slow, so split nums into two halves of roughly n/2 elements each.',
      'Generate all subset sums for the left half and right half (at most 2^20 each), sort the right sums, and for every left sum binary-search for the right sum closest to (goal - leftSum).',
    ],
    sampleTestCases: [
      { id: 'tc-wf-css-s1', input: '[5,-7,3,5]\n6', expectedOutput: '0' },
      { id: 'tc-wf-css-s2', input: '[7,-9,15,-2]\n-5', expectedOutput: '1' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-css-h1', input: '[1,2,3]\n-7', expectedOutput: '7' },
      { id: 'tc-wf-css-h2', input: '[10,20]\n15', expectedOutput: '5' },
    ],
  },
  {
    id: 'wf-max-events-attend',
    title: 'Operation IronHorizon: Citadel Core Shutdown',
    slug: 'wf-ironhorizon-finale-max-events',
    difficulty: 'Hard',
    problemRating: 1980,
    complexityConstraint: '<= O(n log n)',
    category: 'Sweep Line & Spec Ops',
    tags: ['Sweep Line', 'Heap', 'Greedy'],
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'maxEvents',
      params: [{ name: 'events', type: 'int[][]' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\nThe Mass Prime Shield Array collapses in a blinding shower of sparks as Viktor Kane slams the emergency console, screaming across the deck speakers that nothing can stop the launch now. Smoke fills the silo glass while Captain Vance holds off Kane\'s last guards and Lt. Aria feeds override bursts straight into the glowing kill-switch terminal. Only `n` rapid-cycling security relays still hold the missile launch handle locked.\n\nEach relay opens a single vulnerability window `[startDay, endDay]` listed in `events`, and Ghost-7\'s override pulse can trip at most one open relay per cycle before its window slams shut for good. Disabling the maximum possible number of relays breaks Kane\'s final lock, slams the launch kill switch home, and silences Citadel Zero\'s countdown forever.\n\n### Your Task\n\nYou are given a 2D integer array `events` representing `n` security relays, where each relay `i` has an open vulnerability window `events[i] = [startDay, endDay]` (inclusive on both ends).\n\nYou can shut down a relay on **any single day `d`** inside its window (`startDay <= d <= endDay`). However, you can disable **at most one relay per day**, and once a relay\'s `endDay` passes, its window closes for good.\n\nReturn the **maximum number of relays** you can shut down.',
    inputFormat: 'A 2D integer array `events` of inclusive `[startDay, endDay]` windows.',
    outputFormat: 'Return a single integer: the maximum number of relays you can shut down.',
    examples: [
      {
        input: '[[1,2],[2,3],[3,4]]',
        output: '3',
        explanation: 'Shut down [1,2] on day 1, [2,3] on day 2, and [3,4] on day 3 to disable all 3 relays.',
      },
      {
        input: '[[1,2],[2,3],[3,4],[1,2]]',
        output: '4',
        explanation: 'Disable the first [1,2] on day 1, the second [1,2] on day 2, [2,3] on day 3, and [3,4] on day 4 to shut down all 4 relays.',
      },
    ],
    constraints: ['1 <= events.length <= 10^5'],
    hints: [
      'Sort all relays by startDay and move forward day by day (jumping directly to the next startDay whenever no relays are currently open).',
      'Keep the endDay of every currently open relay in a min-heap, discard any expired relay with endDay < today, and always disable the open relay that expires soonest.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-mea-s1', input: '[[1,2],[2,3],[3,4]]', expectedOutput: '3' },
      { id: 'tc-wf-mea-s2', input: '[[1,2],[2,3],[3,4],[1,2]]', expectedOutput: '4' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-mea-h1', input: '[[1,4],[4,4],[2,2],[3,4],[1,1]]', expectedOutput: '4' },
      { id: 'tc-wf-mea-h2', input: '[[1,1],[1,2],[1,3],[1,4],[1,5],[1,6],[1,7]]', expectedOutput: '7' },
    ],
  },

  // ==================== V01 - V04: OPTIONAL BLACK-VAULT ARCHIVE ====================
  // ==================== V01: PHANTOM LIFTING, RMQ & BRIDGES (BLACK-VAULT) ====================
  {
    id: 'wf-sparse-table-rmq',
    title: 'Static Range Minimum Telemetry (Sparse Table)',
    slug: 'wf-vault-sparse-table-rmq',
    difficulty: 'Hard',
    problemRating: 1840,
    complexityConstraint: '<= O((n + q) log n)',
    category: 'Black-Vault Lifting & Bridges',
    tags: ['Sparse Table', 'Range Query'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'rangeMinQueries',
      params: [
        { name: 'nums', type: 'int[]' },
        { name: 'queries', type: 'int[][]' },
      ],
      returnType: 'int[]',
    },
    description:
      '### Field Scenario\n\nWith the missile countdown silenced and Citadel Zero quiet under drifting mountain snow, the squad steps across the charred wreckage of Kane\'s command deck. Lt. Aria pulls the first fire-blackened Black-Vault cold-storage drive from a scorched titanium bay and plugs it into her field rig. Captain Vance watches over her shoulder as years of secret Obsidian Eclipse reactor records flicker back to life.\n\nThe first unlocked file holds a fixed, read-only history of signal readings in `nums` paired with thousands of rapid audit checks in `queries`. Finding the smallest reading inside every inclusive slice `[l, r]` pinpoints the exact hidden dips when Kane secretly tested his stolen weapons grid.\n\n### Your Task\n\nYou are given a fixed integer array `nums` (`0`-indexed) that never changes and a 2D array `queries` of range inspection requests.\n\nEach query `queries[i] = [l, r]` asks for the **smallest number** in the slice from index `l` through index `r` **inclusive** (`0 <= l <= r < nums.length`). When `l == r`, the slice contains only the single element `nums[l]`.\n\nReturn an integer array where entry `i` is the answer to `queries[i]`. Because both `nums` and `queries` can be large, scanning each range from scratch will be too slow.',
    inputFormat: 'An integer array `nums` and a 2D array `queries` of `0`-based inclusive index pairs `[l, r]`.',
    outputFormat: 'Return an integer array holding the minimum value in `nums[l..r]` for each query.',
    examples: [
      {
        input: '[3,1,4,1,5,9,2,6]\n[[0,2],[1,4],[4,7],[0,7]]',
        output: '[1,1,2,1]',
        explanation:
          'Slice [0..2] is [3,1,4] (min 1); [1..4] is [1,4,1,5] (min 1); [4..7] is [5,9,2,6] (min 2); and [0..7] is the full array (min 1).',
      },
      {
        input: '[8,-2,5,0,-7,3]\n[[0,0],[0,3],[2,5],[4,4]]',
        output: '[8,-2,-7,-7]',
        explanation: 'Single slot [0..0] gives 8; [0..3] has min -2; [2..5] has min -7; and single slot [4..4] gives -7.',
      },
    ],
    constraints: ['1 <= nums.length, queries.length <= 5 * 10^4', '0 <= l <= r < nums.length'],
    hints: [
      'Because nums never changes, precompute a Sparse Table where st[k][i] holds the minimum of the 2^k elements starting at index i.',
      'Answer any query [l, r] in O(1) time by choosing the largest power of two 2^k <= (r - l + 1) and taking min(st[k][l], st[k][r - 2^k + 1]).',
    ],
    sampleTestCases: [
      {
        id: 'tc-wf-strmq-s1',
        input: '[3,1,4,1,5,9,2,6]\n[[0,2],[1,4],[4,7],[0,7]]',
        expectedOutput: '[1,1,2,1]',
      },
      {
        id: 'tc-wf-strmq-s2',
        input: '[8,-2,5,0,-7,3]\n[[0,0],[0,3],[2,5],[4,4]]',
        expectedOutput: '[8,-2,-7,-7]',
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-wf-strmq-h1',
        input: '[42]\n[[0,0],[0,0]]',
        expectedOutput: '[42,42]',
      },
      {
        id: 'tc-wf-strmq-h2',
        input: '[9,7,5,3,1,2,4,6,8]\n[[0,3],[4,8],[2,6],[5,7]]',
        expectedOutput: '[3,1,1,2]',
      },
    ],
  },
  {
    id: 'wf-kth-tree-ancestor',
    title: 'Kth Command Ancestor (Binary Lifting)',
    slug: 'wf-vault-kth-tree-ancestor',
    difficulty: 'Hard',
    problemRating: 1920,
    complexityConstraint: '<= O((n + q) log n)',
    category: 'Black-Vault Lifting & Bridges',
    tags: ['Binary Lifting', 'Tree'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'kthAncestors',
      params: [
        { name: 'parent', type: 'int[]' },
        { name: 'queries', type: 'int[][]' },
      ],
      returnType: 'int[]',
    },
    description:
      '### Field Scenario\n\nSnow swirls past the shattered deck windows while Lt. Aria cracks the next encrypted partition on Kane\'s salvaged Black-Vault drive. Out spills Obsidian Eclipse\'s hidden officer roster—a deep, sprawling chain of command that stretches far beyond Citadel Zero\'s walls. Captain Vance frowns at the glowing hierarchy, determined to expose which shadow commanders authorized every border ambush from Outpost Zero to IronCore.\n\nThe roster maps `n` officers through `parent`, with the top commander at `0`, while `queries` asks Ghost-7 to trace `k` ranks straight up from any given `node`. Resolving every ancestry jump cleanly uncovers who gave the orders behind every covert strike.\n\n### Your Task\n\nYou are given a chain-of-command tree with `n` officers numbered `0` to `n - 1` represented by an integer array `parent`, where officer `0` is the root (`parent[0] = -1`) and `parent[i]` is the direct superior one level above officer `i`.\n\nYou are also given a batch of queries `queries[i] = [node, k]`. For each query, climb **`k` steps up** the hierarchy starting from `node` to find their `k`-th ancestor (`k = 1` is `parent[node]`, `k = 2` is the parent of `parent[node]`, and so on).\n\nReturn an integer array with the answer for every query. If `node` has fewer than `k` superiors above it (meaning `k` steps climbs past root `0`), return `-1` for that query.',
    inputFormat: 'An integer array `parent` of length `n` (with `parent[0] = -1`) and a 2D array `queries` of `[node, k]` pairs.',
    outputFormat: 'Return an integer array holding the `k`-th ancestor (or `-1` if none exists) for each query.',
    examples: [
      {
        input: '[-1,0,0,1,1,2,2]\n[[3,1],[5,2],[6,3]]',
        output: '[1,0,-1]',
        explanation: '1 step up from 3 is 1; 2 steps up from 5 goes 5 -> 2 -> 0; node 6 only has 2 ancestors above it, so 3 steps up returns -1.',
      },
      {
        input: '[-1,0,1,2,3,4]\n[[5,1],[5,3],[5,5],[5,6]]',
        output: '[4,2,0,-1]',
        explanation: 'Along the chain 0 -> 1 -> 2 -> 3 -> 4 -> 5, jumping 1, 3, and 5 steps up from 5 lands on 4, 2, and 0, while 6 steps goes past the root and gives -1.',
      },
    ],
    constraints: ['1 <= parent.length, queries.length <= 5 * 10^4', '0 <= node < n', '1 <= k <= n'],
    hints: [
      'Climbing one parent at a time is too slow on deep trees. Precompute a Binary Lifting table where up[j][v] stores the 2^j-th ancestor of node v.',
      'Fill each row with up[j][v] = up[j - 1][up[j - 1][v]] (staying at -1 if the first jump hits -1). For query [node, k], jump by 2^j for every 1-bit in the binary form of k.',
    ],
    sampleTestCases: [
      {
        id: 'tc-wf-kta-s1',
        input: '[-1,0,0,1,1,2,2]\n[[3,1],[5,2],[6,3]]',
        expectedOutput: '[1,0,-1]',
      },
      {
        id: 'tc-wf-kta-s2',
        input: '[-1,0,1,2,3,4]\n[[5,1],[5,3],[5,5],[5,6]]',
        expectedOutput: '[4,2,0,-1]',
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-wf-kta-h1',
        input: '[-1,0,1,1,2,3,4,5]\n[[6,2],[7,3],[4,1],[0,1]]',
        expectedOutput: '[2,1,2,-1]',
      },
      {
        id: 'tc-wf-kta-h2',
        input: '[-1,0,0,1,3,4,5,6,7]\n[[8,4],[8,7],[8,8],[2,1]]',
        expectedOutput: '[4,0,-1,0]',
      },
    ],
  },
  {
    id: 'wf-tarjan-bridges',
    title: 'Critical Conduit Bridges (Tarjan Low-Link)',
    slug: 'wf-vault-tarjan-critical-bridges',
    difficulty: 'Hard',
    problemRating: 1960,
    complexityConstraint: '<= O(V + E)',
    category: 'Black-Vault Lifting & Bridges',
    tags: ['Tarjan Bridges', 'Graph', 'DFS'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'countCriticalBridges',
      params: [
        { name: 'n', type: 'int' },
        { name: 'edges', type: 'int[][]' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\nWhile clearing ash off the salvaged Black-Vault rack, Sgt. Knox pulls a heat-scarred storage platter holding blueprints for an older Obsidian Eclipse fortress buried deeper in the eastern peaks. Allied demolition teams are already gearing up to seal the abandoned tunnels before rogue stragglers regroup there. Captain Vance spreads the wireframe map onto the frost-dusted console so Ghost-7 can audit its weak links.\n\nThe blueprint lists `n` underground bunkers connected by two-way cables in `edges`, and some sections may already sit in separate disconnected clusters. Counting every critical bridge—each single link whose removal splits the network into more disconnected pieces—shows Knox exactly how fragile Kane\'s old stronghold really was.\n\n### Your Task\n\nYou are given `n` bunkers numbered `0` to `n - 1` and a 2D array `edges` of undirected two-way cables `[u, v]`. There are no duplicate links or self-loops, though the network may already start in multiple separate pieces.\n\nA link is a **critical bridge** if cutting that single cable increases the number of disconnected pieces in the network — meaning there is no backup path connecting its two endpoints.\n\nReturn the **total number of critical bridges** across the network.',
    inputFormat: 'An integer `n` (`0`-indexed bunker count) and a 2D array `edges` of two-way links `[u, v]`.',
    outputFormat: 'Return a single integer: the total count of critical bridge links.',
    examples: [
      {
        input: '4\n[[0,1],[1,2],[2,0],[1,3]]',
        output: '1',
        explanation: 'Bunkers 0, 1, and 2 form a triangle with backup paths, so none of those 3 edges is a bridge. Cutting [1,3] isolates bunker 3, making it the only critical bridge.',
      },
      {
        input: '5\n[[0,1],[1,2],[2,3],[3,4]]',
        output: '4',
        explanation: 'The bunkers form a straight chain with no loops, so cutting any of the 4 edges splits the network.',
      },
    ],
    constraints: ['1 <= n <= 5 * 10^4', '0 <= edges.length <= 10^5'],
    hints: [
      'Run a Depth-First Search (Tarjan’s bridge algorithm) tracking when each node u is first visited (disc[u]) and the earliest visit time reachable from u’s subtree (low[u]).',
      'A tree edge (u, v) is a critical bridge if and only if low[v] > disc[u] (meaning v’s subtree has no back-edge reaching u or higher). Start DFS from every unvisited node in case the graph is disconnected.',
    ],
    sampleTestCases: [
      {
        id: 'tc-wf-tb-s1',
        input: '4\n[[0,1],[1,2],[2,0],[1,3]]',
        expectedOutput: '1',
      },
      {
        id: 'tc-wf-tb-s2',
        input: '5\n[[0,1],[1,2],[2,3],[3,4]]',
        expectedOutput: '4',
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-wf-tb-h1',
        input: '4\n[[0,1],[1,2],[2,3],[3,0]]',
        expectedOutput: '0',
      },
      {
        id: 'tc-wf-tb-h2',
        input: '6\n[[0,1],[1,2],[2,0],[2,3],[3,4],[4,5],[5,3]]',
        expectedOutput: '1',
      },
      {
        id: 'tc-wf-tb-h3',
        input: '5\n[[0,1],[1,2],[3,4]]',
        expectedOutput: '3',
      },
    ],
  },
  {
    id: 'wf-matrix-fib-mod',
    title: 'Black-Vault Matrix Recurrence Beacon',
    slug: 'wf-vault-matrix-fib-mod',
    difficulty: 'Hard',
    problemRating: 1840,
    complexityConstraint: '<= O(log n)',
    category: 'Black-Vault Theory',
    tags: ['Matrix Exponentiation', 'Math'],
    timeLimitMs: 1500,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: {
      functionName: 'fibMod',
      params: [{ name: 'n', type: 'long' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\nAt the bottom of the first blackened cold-storage drive, a quiet pulsing tone catches Lt. Aria\'s ear over her headset. Viktor Kane hid a dormant dead-man beacon inside the vault software, programmed to wake remote sleeper outposts long after Citadel Zero went dark. Sgt. Knox starts to reach for his wire cutters, but Aria stops him—pulling the plug raw will fire the backup signal.\n\nTo shut the sleeper beacon down peacefully, Ghost-7 must send back its expected handshake code: the `n`-th Fibonacci number modulo `1,000,000,007`, where `n` can climb as high as one billion. Returning that exact remainder kills Kane\'s hidden beacon before it ever reaches the coast.\n\n### Your Task\n\nCompute the `n`-th **Fibonacci number** modulo `1,000,000,007` (the remainder when `F(n)` is divided by `10^9 + 7`).\n\nThe Fibonacci sequence is defined by `F(0) = 0`, `F(1) = 1`, and `F(k) = F(k - 1) + F(k - 2)` for every `k >= 2`. Because `n` can be as large as `1,000,000,000`, `F(n)` grows astronomically huge, and a plain loop from `0` to `n` will time out.\n\nReturn a single integer: `F(n) % 1000000007`.',
    inputFormat: 'A single non-negative integer `n` (`0 <= n <= 10^9`).',
    outputFormat: 'Return a single integer: `F(n) % 1000000007`.',
    examples: [
      {
        input: '10',
        output: '55',
        explanation: 'The sequence begins 0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, so F(10) = 55.',
      },
      {
        input: '50',
        output: '586268941',
        explanation: 'F(50) is 12,586,269,025, and its remainder divided by 1,000,000,007 is 586268941.',
      },
    ],
    constraints: ['0 <= n <= 10^9'],
    hints: [
      'Express one Fibonacci step as a 2x2 matrix multiplication: raising [[1, 1], [1, 0]] to the power n puts F(n) in its top-right and bottom-left slots.',
      'Use binary exponentiation (repeatedly squaring the matrix) to reach power n in O(log n) steps, using 64-bit integer math (or BigInt) before taking % 1000000007 so products never overflow.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-mfm-s1', input: '10', expectedOutput: '55' },
      { id: 'tc-wf-mfm-s2', input: '50', expectedOutput: '586268941' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-mfm-h1', input: '0', expectedOutput: '0' },
      { id: 'tc-wf-mfm-h2', input: '1000000000', expectedOutput: '21' },
    ],
  },
  {
    id: 'wf-fenwick-range-sum',
    title: 'Fenwick Dynamic Telemetry Range Queries',
    slug: 'wf-vault-fenwick-range-sum',
    difficulty: 'Hard',
    problemRating: 1860,
    complexityConstraint: '<= O(Q log n)',
    category: 'Black-Vault Range Trees',
    tags: ['Fenwick BIT', 'Segment Tree'],
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'runRangeSumQueries',
      params: [
        { name: 'nums', type: 'int[]' },
        { name: 'queries', type: 'int[][]' },
      ],
      returnType: 'int[]',
    },
    description:
      '### Field Scenario\n\nWith the sleeper beacon silenced, Lt. Aria slides a second soot-stained Black-Vault drive into her field reader beside the darkened missile console. Up scrolls Viktor Kane\'s hidden supply ledger, tracking stolen Eastern Defense Grid parts shuttled across mountain depots over the past year. Captain Vance shakes his head at the sheer volume of missing gear and asks Ghost-7 to reconstruct the audit trail.\n\nThe ledger starts with stock counts in `nums` and replays thousands of live stock changes and inclusive depot-range totals packed into `queries`. Replaying every update and range sum in order reveals exactly which bunkers stockpiled the stolen weapons hardware.\n\n### Your Task\n\nYou are given an integer array `nums` (`0`-indexed) and a 2D array `queries` of instructions to process in order. Each instruction has one of two formats:\n- `[0, idx, delta]`: **Update** — add `delta` to `nums[idx]` (so `nums[idx]` becomes `nums[idx] + delta`). Produces no output.\n- `[1, l, r]`: **Range Sum** — add up all values from index `l` through index `r` **inclusive** (`nums[l] + ... + nums[r]`) and record the total.\n\nReturn an integer array containing the results of all `[1, l, r]` queries in the order they appeared.',
    inputFormat: 'An integer array `nums` and a 2D array `queries` of `[0, idx, delta]` updates and `[1, l, r]` sum queries (`0`-indexed).',
    outputFormat: 'Return an integer array with the inclusive range sum for every `[1, l, r]` query in order.',
    examples: [
      {
        input: '[1,3,5,7,9]\n[[1,0,4],[0,2,5],[1,1,3]]',
        output: '[25,20]',
        explanation:
          'First, sum [0..4] is 1 + 3 + 5 + 7 + 9 = 25. Adding 5 to index 2 updates the array to [1, 3, 10, 7, 9]. Finally, sum [1..3] is 3 + 10 + 7 = 20.',
      },
    ],
    constraints: ['1 <= nums.length, queries.length <= 3 * 10^4'],
    hints: [
      'Use a Fenwick Tree (Binary Indexed Tree) or Segment Tree so both single-index updates and range-sum queries run in O(log n) time.',
      'With a 1-indexed Fenwick Tree, compute sum(l..r) as prefix(r + 1) - prefix(l), advancing i += i & -i during updates and stepping back i -= i & -i during prefix queries.',
    ],
    sampleTestCases: [
      {
        id: 'tc-wf-frs-s1',
        input: '[1,3,5,7,9]\n[[1,0,4],[0,2,5],[1,1,3]]',
        expectedOutput: '[25,20]',
      },
      {
        id: 'tc-wf-frs-s2',
        input: '[2,-1,4,0]\n[[1,0,2],[0,1,6],[1,0,3]]',
        expectedOutput: '[5,11]',
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-wf-frs-h1',
        input: '[10]\n[[1,0,0],[0,0,-3],[1,0,0]]',
        expectedOutput: '[10,7]',
      },
      {
        id: 'tc-wf-frs-h2',
        input: '[1,2,3,4]\n[[0,0,9],[0,3,6],[1,0,3]]',
        expectedOutput: '[25]',
      },
    ],
  },
  {
    id: 'wf-euler-subtree-sum',
    title: 'Command Subtree Power Grid',
    slug: 'wf-vault-euler-subtree-sum',
    difficulty: 'Hard',
    problemRating: 1920,
    complexityConstraint: '<= O(Q log n)',
    category: 'Black-Vault Range Trees',
    tags: ['Euler Tour', 'Fenwick BIT', 'Segment Tree', 'Tree'],
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'runSubtreeSumQueries',
      params: [
        { name: 'n', type: 'int' },
        { name: 'edges', type: 'int[][]' },
        { name: 'values', type: 'int[]' },
        { name: 'queries', type: 'int[][]' },
      ],
      returnType: 'int[]',
    },
    description:
      '### Field Scenario\n\n' +
      'Deeper inside Black-Vault Drive Two, Lieutenant Aria uncovers Kane\'s rooted subterranean power tree where individual hub readings keep shifting mid-audit.\n\n' +
      'Flatten the branching hierarchy into continuous slices so Ghost-7 can update hub power and total entire subtrees instantly before breaking the Right-Side Drop Counter lock.\n\n' +
      '### Your Task\n\n' +
      'You are given a rooted tree with `n` nodes numbered `0` to `n - 1` (with node `0` as the **root**), an array of `n - 1` undirected edges `edges`, an initial integer array `values` where `values[u]` is node `u`\'s starting power reading, and a list of `queries` to run in order.\n\n' +
      'Each query has one of two forms:\n' +
      '- `[1, u, newVal]`: **Set** node `u`\'s current value to `newVal` (replacing its previous value; produces no output).\n' +
      '- `[2, u]`: **Subtree Sum** — compute the sum of current values across node `u` and all nodes in `u`\'s subtree (all descendants reachable away from root `0`, including `u` itself) and record the result.\n\n' +
      'Return an integer array containing the recorded results of all `[2, u]` queries in order.',
    inputFormat: 'Integer `n`, `edges` (`int[][]` of length `n - 1`), `values` (`int[]` of length `n`), and `queries` (`int[][]`).',
    outputFormat: 'Return an integer array containing the subtree sum for every `[2, u]` query in order.',
    examples: [
      {
        input: '5\n[[0,1],[0,2],[1,3],[1,4]]\n[4,2,5,2,1]\n[[2,0],[2,1],[1,3,10],[2,1],[2,0]]',
        output: '[14,5,13,22]',
        explanation:
          'Initially subtree(0) = 4+2+5+2+1 = 14 and subtree(1) = 2+2+1 = 5. After setting node 3 to 10, subtree(1) becomes 2+10+1 = 13 and subtree(0) becomes 22.',
      },
      {
        input: '4\n[[2,0],[1,2],[3,1]]\n[10,-3,4,6]\n[[2,2],[1,2,-5],[2,0],[2,3]]',
        output: '[7,8,6]',
        explanation:
          'Rooted at 0, edge list forms chain 0-2-1-3. Subtree(2) = 4+(-3)+6 = 7. Setting node 2 to -5 gives subtree(0) = 8 and leaf subtree(3) = 6.',
      },
    ],
    constraints: [
      '1 <= n, queries.length <= 5 * 10^4',
      'edges.length == n - 1',
      'values.length == n',
      '-10^4 <= values[i], newVal <= 10^4',
    ],
    hints: [
      'Run an iterative Euler Tour DFS starting at root 0 to assign entry index tin[u] and exit index tout[u] to every node—then node u\'s entire subtree occupies the contiguous range [tin[u]..tout[u]].',
      'Store initial node values at flat[tin[u]] in a Fenwick Tree (BIT) or Segment Tree. On [1, u, newVal], apply delta = newVal - curVal[u] at tin[u]; on [2, u], query the range sum [tin[u]..tout[u]].',
    ],
    sampleTestCases: [
      {
        id: 'tc-wf-ess-s1',
        input: '5\n[[0,1],[0,2],[1,3],[1,4]]\n[4,2,5,2,1]\n[[2,0],[2,1],[1,3,10],[2,1],[2,0]]',
        expectedOutput: '[14,5,13,22]',
      },
      {
        id: 'tc-wf-ess-s2',
        input: '4\n[[2,0],[1,2],[3,1]]\n[10,-3,4,6]\n[[2,2],[1,2,-5],[2,0],[2,3]]',
        expectedOutput: '[7,8,6]',
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-wf-ess-h1',
        input: '1\n[]\n[7]\n[[2,0],[1,0,-4],[2,0],[1,0,15],[2,0]]',
        expectedOutput: '[7,-4,15]',
      },
      {
        id: 'tc-wf-ess-h2',
        input: '6\n[[0,1],[0,2],[0,3],[0,4],[0,5]]\n[1,2,3,4,5,6]\n[[2,0],[1,0,10],[1,3,-3],[2,3],[2,0],[1,3,0],[2,0]]',
        expectedOutput: '[21,-3,23,26]',
      },
      {
        id: 'tc-wf-ess-h3',
        input: '7\n[[4,6],[2,5],[1,0],[4,1],[0,2],[3,1]]\n[5,-2,8,3,-1,4,7]\n[[2,1],[2,2],[1,6,-7],[2,4],[2,1],[1,2,0],[2,0]]',
        expectedOutput: '[7,12,-8,-7,2]',
      },
      {
        id: 'tc-wf-ess-h4',
        input: `15\n${JSON.stringify(Array.from({ length: 14 }, (_, i) => [i, i + 1]))}\n${JSON.stringify(Array.from({ length: 15 }, (_, i) => i + 1))}\n[[2,0],[2,7],[1,14,100],[2,7],[1,0,-10],[2,0],[2,14]]`,
        expectedOutput: '[120,92,177,194,100]',
      },
    ],
  },
  {
    id: 'wf-count-smaller-after',
    title: 'Order-Statistic BIT Trailing Inversion Count',
    slug: 'wf-vault-count-smaller-after-self',
    difficulty: 'Hard',
    problemRating: 1980,
    complexityConstraint: '<= O(n log n)',
    category: 'Black-Vault Range Trees',
    tags: ['Fenwick BIT', 'Divide & Conquer'],
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'countSmaller',
      params: [{ name: 'nums', type: 'int[]' }],
      returnType: 'int[]',
    },
    description:
      '### Field Scenario\n\nTucked beside the supply ledger on the same scorched drive, Sgt. Knox spots an encrypted missile-guidance flight log that Kane tried to wipe right before the shield fell. Lt. Aria recovers the raw numbers onto Ghost-7\'s laptop while snow piles against the cracked control-room windows. Every time later telemetry readings sink below an earlier peak, it marks a thruster failure Kane hid from his own commanders.\n\nGiven the archived series of readings in `nums`, Ghost-7 must measure for each position `i` how many later readings to its right fall strictly lower than `nums[i]`. Returning that full array of drop counts exposes every covered-up malfunction in Kane\'s rocket program.\n\n### Your Task\n\nGiven an integer array `nums`, for every position `i` (`0 <= i < nums.length`), count how many elements sitting **strictly to the right of `i`** (indices `j > i`) have a value **strictly smaller** than `nums[i]` (`nums[j] < nums[i]`). Equal values do not count.\n\nReturn an integer array `counts` of the same length as `nums`, where `counts[i]` holds that count for position `i`.',
    inputFormat: 'An integer array `nums`.',
    outputFormat: 'Return an integer array where entry `i` is the number of smaller values appearing to the right of `nums[i]`.',
    examples: [
      {
        input: '[5,2,6,1]',
        output: '[2,1,1,0]',
        explanation:
          'To the right of 5, both 2 and 1 are smaller (2). To the right of 2, only 1 is smaller (1). To the right of 6, only 1 is smaller (1). Nothing sits to the right of 1 (0).',
      },
    ],
    constraints: ['1 <= nums.length <= 10^5'],
    hints: [
      'Compress the distinct numbers in nums into sorted ranks 1..m, then scan from right to left using a Fenwick Tree of seen frequencies: query how many smaller ranks are already present, then add the current rank.',
      'Alternatively, track original indices during Merge Sort and add to a left-half element’s count whenever smaller values from the right half move ahead of it.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-csa-s1', input: '[5,2,6,1]', expectedOutput: '[2,1,1,0]' },
      { id: 'tc-wf-csa-s2', input: '[-1]', expectedOutput: '[0]' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-csa-h1', input: '[-1,-1]', expectedOutput: '[0,0]' },
      { id: 'tc-wf-csa-h2', input: '[4,3,2,1]', expectedOutput: '[3,2,1,0]' },
    ],
  },
  {
    id: 'wf-tarjan-scc-count',
    title: 'Tarjan Directed Kingdom Condensation (SCC)',
    slug: 'wf-vault-tarjan-scc-count',
    difficulty: 'Hard',
    problemRating: 1960,
    complexityConstraint: '<= O(V + E)',
    category: 'Black-Vault Network Flows',
    tags: ['Tarjan SCC', 'Graph'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'countSCC',
      params: [
        { name: 'n', type: 'int' },
        { name: 'edges', type: 'int[][]' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\nLt. Aria cracks open the third titanium-cased Black-Vault drive, spilling a glowing map of Obsidian Eclipse\'s covert relay web across the portable monitor. Unlike Citadel Zero\'s two-way tunnels, these deep-cover listening posts only beam signals along strict one-way channels so a compromised spy cannot trace calls backward. Captain Vance leans in closely—he needs to see how many self-sustaining communication rings still exist off the mountain.\n\nThe drive maps `n` relay servers and their one-way links in `edges`, where tightly looped servers form closed echo cells that can pass messages among every member. Counting all such strongly connected groups shows allied intelligence how many independent rogue cells remain to be dismantled.\n\n### Your Task\n\nYou are given `n` relay servers numbered `0` to `n - 1` connected by **one-way** links listed in `edges`, where `[u, v]` means a signal can travel directly from server `u` to server `v` (not necessarily in reverse).\n\nA **Strongly Connected Component (SCC)** is a maximal group of servers where **every server in the group can reach every other server in the group** by following one-way links. Any server that cannot loop back to itself through other servers forms its own component of size `1`.\n\nReturn the **total number of Strongly Connected Components** in the network.',
    inputFormat: 'An integer `n` (`0`-indexed server count) and a 2D array `edges` of one-way links `[u, v]`.',
    outputFormat: 'Return a single integer: the total count of Strongly Connected Components.',
    examples: [
      {
        input: '5\n[[0,2],[2,1],[1,0],[0,3],[3,4]]',
        output: '3',
        explanation:
          'Servers {0, 1, 2} form a closed one-way loop (0 -> 2 -> 1 -> 0) where every server can reach the others, while {3} and {4} cannot loop back to any other server, giving 3 components total.',
      },
    ],
    constraints: ['1 <= n <= 10^4'],
    hints: [
      'Use Tarjan’s single-pass DFS (tracking discovery times, low-link values, and an active stack) or Kosaraju’s two-pass DFS (first pass for finish order, second pass on the reversed graph).',
      'In Tarjan’s algorithm, only update low[u] with disc[v] when neighbor v is currently on the active DFS stack; whenever low[u] === disc[u], pop nodes down to u as one complete component.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-scc-s1', input: '5\n[[0,2],[2,1],[1,0],[0,3],[3,4]]', expectedOutput: '3' },
      { id: 'tc-wf-scc-s2', input: '4\n[[0,1],[1,2],[2,3]]', expectedOutput: '4' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-scc-h1', input: '3\n[[0,1],[1,2],[2,0]]', expectedOutput: '1' },
      { id: 'tc-wf-scc-h2', input: '3\n[]', expectedOutput: '3' },
    ],
  },
  {
    id: 'wf-max-bipartite-match',
    title: 'Conduit Bipartite Strike Pairing (Max-Flow)',
    slug: 'wf-vault-max-bipartite-matching',
    difficulty: 'Hard',
    problemRating: 2040,
    complexityConstraint: '<= O(V * E)',
    category: 'Black-Vault Network Flows',
    tags: ['Max-Flow', 'Bipartite Matching'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'maxMatching',
      params: [
        { name: 'leftN', type: 'int' },
        { name: 'rightN', type: 'int' },
        { name: 'edges', type: 'int[][]' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\nDeeper inside the third drive sits Viktor Kane\'s private readiness simulation for his mountain air wing—a chilling look at how large a wave he planned to launch if Citadel Zero\'s missiles had left the silos. Sgt. Knox whistles as pilot callsigns and armored jet specs scroll past, while Captain Vance asks for the worst-case flight count to include in the official debriefing report. Every pilot can only handle certain aircraft, and no plane can take two pilots.\n\nThe war-game file gives `leftN` pilots, `rightN` strike jets, and all allowed pairings `[u, v]` in `edges`. Finding the largest number of non-overlapping pilot-jet pairs that can take off together reveals the true peak air threat Ghost-7\'s squad stopped cold.\n\n### Your Task\n\nYou are given `leftN` pilots numbered `0` to `leftN - 1`, `rightN` strike jets numbered `0` to `rightN - 1`, and a 2D array `edges` listing all compatible pairs `[u, v]` (meaning pilot `u` is cleared to fly jet `v`).\n\nEach pilot can fly **at most one** jet, and each jet can be flown by **at most one** pilot.\n\nReturn the **maximum number of pilot-jet pairs** you can launch at the same time.',
    inputFormat: 'Integers `leftN` (pilots) and `rightN` (jets), followed by a 2D array `edges` of compatible pairs `[pilot, jet]` (`0`-indexed).',
    outputFormat: 'Return a single integer: the maximum number of non-overlapping pairs possible.',
    examples: [
      {
        input: '3\n3\n[[0,0],[0,1],[1,1],[2,2]]',
        output: '3',
        explanation: 'Pair pilot 0 with jet 0, pilot 1 with jet 1, and pilot 2 with jet 2 so all 3 pilots launch together.',
      },
    ],
    constraints: ['1 <= leftN, rightN <= 500'],
    hints: [
      'Try matching each pilot one at a time using an augmenting-path DFS (Kuhn’s algorithm): if a pilot’s target jet is already claimed, check whether its current pilot can switch to another open jet.',
      'You can also solve this as a Max-Flow network by linking a super-source to every pilot (capacity 1), pilots to cleared jets (capacity 1), and every jet to a super-sink (capacity 1).',
    ],
    sampleTestCases: [
      { id: 'tc-wf-mbm-s1', input: '3\n3\n[[0,0],[0,1],[1,1],[2,2]]', expectedOutput: '3' },
      { id: 'tc-wf-mbm-s2', input: '2\n2\n[[0,0],[1,0]]', expectedOutput: '1' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-mbm-h1', input: '3\n2\n[[0,0],[1,0],[2,1]]', expectedOutput: '2' },
      { id: 'tc-wf-mbm-h2', input: '2\n3\n[]', expectedOutput: '0' },
    ],
  },
  {
    id: 'wf-distinct-substrings',
    title: 'Oracle Suffix Automaton Unique Substrings',
    slug: 'wf-vault-distinct-substrings-sam',
    difficulty: 'Hard',
    problemRating: 2140,
    complexityConstraint: '<= O(n)',
    category: 'Black-Vault Apex Automata',
    tags: ['Suffix Automaton', 'Strings'],
    timeLimitMs: 1800,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'countDistinctSubstrings',
      params: [{ name: 's', type: 'string' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\nBeneath Viktor Kane\'s shattered command desk, Ghost-7 pries loose the final ice-crusted Black-Vault canister—the untouched master cipher server that fed every Obsidian Eclipse outpost from the border wall to the mountain peak. Lt. Aria pulls a single dense encryption key `s` out of its core memory while Captain Vance waits on the satellite uplink to allied headquarters. Before declassifying the archive, headquarters wants an exact measure of how many distinct signal pieces hide inside Kane\'s master key.\n\nEvery unique unbroken slice of characters inside `s` counts once as a distinct code fragment, even if it repeats elsewhere in the string. Returning the total count of distinct non-empty substrings finishes unlocking the deepest cryptographic secret in Kane\'s vault.\n\n### Your Task\n\nGiven a lowercase string `s`, count the **total number of distinct non-empty substrings** of `s`.\n\nA **substring** is any unbroken slice of characters from `s` (for example, `"ab"` and `"ba"` are substrings of `"abab"`, whereas `"aa"` is not). Two slices that spell the exact same text count only **once**, even if they occur at different places in `s`. Do not include the empty string.\n\nReturn a single integer: the number of unique non-empty substrings of `s`.',
    inputFormat: 'A lowercase string `s`.',
    outputFormat: 'Return a single integer: the number of unique non-empty substrings of `s`.',
    examples: [
      {
        input: 'abab',
        output: '7',
        explanation: 'The 7 distinct non-empty substrings of "abab" are "a", "b", "ab", "ba", "aba", "bab", and "abab".',
      },
      {
        input: 'aaa',
        output: '3',
        explanation: 'Even though "a" appears three times and "aa" appears twice, the only unique non-empty substrings are "a", "aa", and "aaa" (3 total).',
      },
    ],
    constraints: ['1 <= s.length <= 10^4'],
    hints: [
      'A Suffix Automaton builds in O(n) time and represents every substring compactly: each non-root state u contributes exactly len[u] - len[link[u]] distinct substrings.',
      'Alternatively, build a Suffix Array with its Longest Common Prefix (LCP) array: total slices n * (n + 1) / 2 minus the sum of all LCP entries also yields the exact count.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-ds-s1', input: 'abab', expectedOutput: '7' },
      { id: 'tc-wf-ds-s2', input: 'aaa', expectedOutput: '3' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-ds-h1', input: 'abc', expectedOutput: '6' },
      { id: 'tc-wf-ds-h2', input: 'a', expectedOutput: '1' },
    ],
  },
  {
    id: 'wf-min-subarray-partition-cost',
    title: 'Convex Partition Square-Cost Telemetry',
    slug: 'wf-vault-min-partition-squares',
    difficulty: 'Hard',
    problemRating: 2180,
    complexityConstraint: '<= O(k * n^2)',
    category: 'Black-Vault Apex DP Opt',
    tags: ['Divide & Conquer DP', 'CHT'],
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    problemType: 'function',
    functionSignature: {
      functionName: 'minPartitionSquares',
      params: [
        { name: 'nums', type: 'int[]' },
        { name: 'k', type: 'int' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\nDawn breaks pale and clear over the silent frost peaks as Ghost-7 opens the very last file on the salvaged Black-Vault drives. Inside sits the Eastern Defense Grid\'s winter power-load map—the same network Viktor Kane hijacked on night one at Outpost Zero. Sgt. Knox grins, wiping soot off his gloves, and says if they balance the mountain power lines properly, every cold valley town below gets its heat back before noon.\n\nThe grid carries a row of positive energy loads `nums` that must be split cleanly into `k` consecutive sections without reordering, where each section\'s heat penalty equals the square of its combined load. Finding the lowest possible total heat penalty restores the regional grid safely and closes Operation IronHorizon for good.\n\n### Your Task\n\nYou are given an array of positive integers `nums` and an integer `k` (`1 <= k <= nums.length`). You must split `nums` into **exactly `k` non-empty, consecutive groups** (subarrays) without reordering any elements, so every element belongs to one and only one group.\n\nEach group incurs a heat penalty equal to the **square of its total sum**: a group covering `nums[l..r]` has penalty `(nums[l] + nums[l + 1] + ... + nums[r])^2`. Your total penalty is the sum of penalties across all `k` groups.\n\nReturn the **smallest possible total penalty** across all valid ways to split `nums` into `k` consecutive groups.',
    inputFormat: 'An array of positive integers `nums` and an integer `k` (`1 <= k <= nums.length`).',
    outputFormat: 'Return a single integer: the minimum possible sum of squared group totals.',
    examples: [
      {
        input: '[2,3,1,2,2]\n2',
        output: '50',
        explanation: 'Split into [2, 3] (sum 5, penalty 25) and [1, 2, 2] (sum 5, penalty 25) for a minimum total of 25 + 25 = 50.',
      },
      {
        input: '[1,2,3,4]\n2',
        output: '52',
        explanation: 'Split into [1, 2, 3] (sum 6, penalty 36) and [4] (sum 4, penalty 16) for 36 + 16 = 52, beating [1, 2] + [3, 4] (9 + 49 = 58).',
      },
    ],
    constraints: ['1 <= k <= nums.length <= 400'],
    hints: [
      'Precompute prefix sums so any group cost [l..r] is (prefix[r] - prefix[l - 1])^2 in O(1), and let dp[g][i] be the lowest penalty for splitting the first i elements into g groups.',
      'With n <= 400, an O(k * n^2) transition already passes comfortably, and because the squared cost grows smoothly as groups expand, you can optimize each layer further with Divide-and-Conquer DP or the Convex Hull Trick.',
    ],
    sampleTestCases: [
      { id: 'tc-wf-msp-s1', input: '[2,3,1,2,2]\n2', expectedOutput: '50' },
      { id: 'tc-wf-msp-s2', input: '[1,2,3,4]\n2', expectedOutput: '52' },
    ],
    hiddenTestCases: [
      { id: 'tc-wf-msp-h1', input: '[5,5,5]\n3', expectedOutput: '75' },
      { id: 'tc-wf-msp-h2', input: '[4,6]\n1', expectedOutput: '100' },
    ],
  },
];
