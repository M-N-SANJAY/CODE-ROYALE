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
      'Our assault mech is crossing a blasted ridge outside Citadel Zero to reach the fortress gate. The terrain is mapped as an `m x n` grid where each cell `grid[r][c]` holds a non-negative number showing how much radiation damage you take by stepping onto that spot.\n\nYou start in the top-left corner `(0, 0)` and must reach the bottom-right corner `(m - 1, n - 1)`. At each step, you can only move **one cell right** or **one cell down** (never left, up, or diagonally). Your total damage is the sum of every cell you step on, including both the starting cell and the ending cell.\n\nReturn the **smallest possible total damage** along any valid route from the top-left corner to the bottom-right corner.',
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
      'Lt. Aria intercepted two coded messages from Citadel Zero, given as strings `text1` and `text2`. She suspects both messages share a hidden sequence of command letters buried inside noise.\n\nA **subsequence** of a string is formed by deleting zero or more characters without changing the left-to-right order of the remaining characters. The characters do **not** need to sit right next to each other (for example, `"ace"` is a subsequence of `"abcde"`, while `"aec"` is not).\n\nReturn the length of the **longest subsequence shared by both `text1` and `text2`**. If they have no characters in common, return `0`.',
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
      'Ghost-7 pulled a corrupted door passkey `word1` from a Citadel Zero terminal. To open the inner bulkhead quietly, you must turn `word1` into the verified passkey `word2` in as few edits as possible.\n\nIn a single step, you may perform **one** of three character edits anywhere in the string: **insert** one character, **delete** one character, or **replace** one character with any other character.\n\nReturn the **minimum number of edits** needed to change `word1` into `word2`. Either string can be empty, and if both strings already match, return `0`.',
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
      'Sgt. Knox found a row of `n` armored mines blocking Citadel Zero\'s outer wall, where `nums[i]` is the blast rating of mine `i` (`0`-indexed). You will blow up every mine one by one in any order you choose to deal maximum damage to the fortress wall.\n\nWhen you detonate mine `k`, you score `left * nums[k] * right` blast points, where `left` and `right` are the ratings of the closest **still-undetonated** mines right next to it on either side. Once mine `k` explodes, it disappears and its left and right neighbors sit directly next to each other. If no mine remains on the left or right edge, treat that missing neighbor as `1`.\n\nReturn the **maximum total blast points** you can score by choosing the best detonation order.',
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
      'Inside Citadel Zero, Viktor Kane\'s supply vaults are wired together in a **binary tree**, where each node holds a non-negative value representing the intel stored in that vault.\n\nEvery parent vault is wired directly to its left and right child vaults. If you raid **two directly connected vaults** (a parent and its immediate child), the fortress alarm trips at once. You may raid vaults anywhere in the tree as long as no two raided vaults share a direct parent-child wire.\n\nReturn the **maximum total value** you can safely collect across the entire tree.',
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
      'Lt. Aria sent a stealth micro-drone into Citadel Zero\'s server wing to upload a shutdown patch to every server. There are `n` servers numbered `0` to `n - 1`, connected by two-way cables listed in `graph`, where `graph[i]` contains all servers directly linked to server `i` (the network is guaranteed to be connected).\n\nThe drone can **start at any server** and **finish at any server**, and it is free to revisit servers and cross the same cable multiple times. Moving from one server to a directly linked neighbor counts as `1` step.\n\nReturn the **fewest steps** needed to visit every server at least once. If there is only `1` server, return `0`.',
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
      'Citadel Zero\'s radar hub has limited memory and needs a **Least Recently Used (LRU) Cache** that holds at most `capacity` key-value pairs at a time. You are given a sequence of commands `ops` and matching argument lists `args` to run in order.\n\nEach command `ops[i]` is either:\n- `"get"` with `args[i] = [key]`: If `key` is in the cache, mark it as **most recently used** and record its value. Otherwise, record `-1`.\n- `"put"` with `args[i] = [key, value]`: If `key` already exists, update its value and mark it **most recently used**. If `key` is new and the cache is already full, first remove the **least recently used** key, then insert the new pair as most recently used.\n\nReturn an array containing only the results of all `"get"` commands, in the order they ran. Aim for constant `O(1)` time per command.',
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
      'As Captain Vance\'s squad pushes deeper into Citadel Zero, Lt. Aria logs live power readings onto a stack and needs to check the lowest active reading instantly without scanning the whole stack.\n\nProcess each command `ops[i]` with its paired number `vals[i]` in order:\n- `"push"`: Push `vals[i]` onto the top of the stack.\n- `"pop"`: Remove the top element from the stack (`vals[i]` is unused).\n- `"top"`: Record the value currently at the top of the stack (`vals[i]` is unused).\n- `"getMin"`: Record the smallest value currently stored anywhere in the stack (`vals[i]` is unused).\n\nReturn an array containing the recorded outputs of every `"top"` and `"getMin"` command in order, in `O(1)` time per operation. You may assume `"pop"`, `"top"`, and `"getMin"` are never called on an empty stack.',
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
      'Citadel Zero\'s core vault stores decryption keys in a **Least Frequently Used (LFU) Cache** holding up to `capacity` entries. It counts how many times each key is used and drops the least-used key whenever space runs out.\n\nProcess each command `ops[i]` with `args[i]` in order:\n- `"get"` with `[key]`: If `key` is in the cache, raise its use count by `1`, mark it most recent at its new count, and record its value. Otherwise, record `-1`.\n- `"put"` with `[key, value]`: If `capacity` is `0`, do nothing. If `key` already exists, update its value, raise its use count by `1`, and mark it most recent at its new count. If `key` is new and the cache is full, first evict the key with the **lowest use count** (breaking ties by evicting the **least recently used** key at that lowest count), then insert the new key with count `1`.\n\nReturn an array of the results from all `"get"` commands in order, aiming for `O(1)` time per operation.',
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
      'Citadel Zero\'s patrol squads rotate radio callsigns constantly. Lt. Aria needs a fast dictionary that stores callsigns and checks both exact matches and starting prefixes.\n\nRun each command `ops[i]` on the lowercase word `words[i]` in order:\n- `"insert"`: Add `words[i]` to the dictionary (produces no output).\n- `"search"`: Check whether the **exact full word** `words[i]` has been inserted. Record `1` for yes or `0` for no.\n- `"startsWith"`: Check whether **any** inserted word begins with `words[i]` (an exact word also counts as its own prefix). Record `1` for yes or `0` for no.\n\nReturn an array of `1`s and `0`s for every `"search"` and `"startsWith"` command in the order they ran.',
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
      'To jam Citadel Zero\'s twin radar dishes, Ghost-7 needs to pick two frequency codes from the array `nums` whose binary bits clash as strongly as possible when combined with the **bitwise XOR (`^`)** operator.\n\nBitwise XOR compares two numbers bit by bit in binary, giving `1` where the bits differ and `0` where they match. You may pick any two indices `i` and `j` with `0 <= i <= j < nums.length` (picking the same index twice gives `nums[i] ^ nums[i] = 0`).\n\nReturn the **largest possible XOR value** `nums[i] ^ nums[j]` across all pairs in `nums`.',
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
      'Lt. Aria recovered a codeword dictionary `words` from Citadel Zero\'s cipher room. A genuine master codeword must be built **one letter at a time** from left to right such that **every prefix** — from its first single letter all the way up to the full word — also appears in `words`.\n\nFor example, `"world"` is valid only if `"w"`, `"wo"`, `"wor"`, `"worl"`, and `"world"` are all in `words`.\n\nReturn the **longest** valid word in `words`. If multiple valid words tie for longest, return the one that comes **first in alphabetical order**. If no valid word exists, return `""`.',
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
      'Captain Vance is mapping Citadel Zero\'s `n` underground bunkers (numbered `0` to `n - 1`) to see how many separate bunker groups exist. You are given an `n x n` matrix `isConnected`, where `isConnected[i][j] = 1` means bunkers `i` and `j` share a direct two-way tunnel and `0` means they do not (every bunker is connected to itself).\n\nTwo bunkers belong to the same **province** (connected group) if you can travel from one to the other directly or through any chain of tunnels.\n\nReturn the **total number of separate provinces** across the fortress.',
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
      'Citadel Zero\'s inner tunnels originally formed a clean **tree** connecting `n` bunkers numbered `1` to `n` (every bunker could reach every other bunker with no closed loops). Obsidian Eclipse added **one extra bypass tunnel**, creating a single loop in the map.\n\nYou are given the list `edges` containing all `n` two-way tunnels `[u, v]` (using `1`-based bunker numbers). Cutting one tunnel on the loop restores a valid connected tree.\n\nReturn the tunnel `[u, v]` that should be cut. If multiple tunnels could be removed to break the loop, return the one that appears **last** in `edges`.',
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
      'Sgt. Knox deployed `n` relay towers around the mountain ridge at 2D coordinates `points[i] = [x, y]`. We need to string fiber cable between towers so that **every tower is connected to every other tower** (either directly or through a path of other towers).\n\nThe cable cost between two towers at `(x1, y1)` and `(x2, y2)` is their **Manhattan distance**: `|x1 - x2| + |y1 - y2|` (the horizontal gap plus the vertical gap).\n\nReturn the **minimum total cable cost** needed to link all towers into one connected network. If there is only `1` tower, return `0`.',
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
      'Lt. Aria is scanning an intercepted enemy radio stream `haystack` coming from Citadel Zero and wants to locate the very first spot where a target command signature `needle` shows up.\n\nSearch for `needle` as an unbroken slice (substring) inside `haystack`, meaning every character of `needle` appears in exact order with no gaps. Character positions are **0-indexed**, so the first character of `haystack` is at index `0`.\n\nReturn the **starting index of the first match** of `needle` inside `haystack`, or `-1` if `needle` never appears.',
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
      'Every armored radio packet `s` leaving Citadel Zero carries a matching verification stamp at both its start and its end. Ghost-7 wants to pull out the longest such matching piece.\n\nFind the longest **non-empty** string that is both a **prefix** (starts at index `0`) and a **suffix** (ends at the last character) of `s`, **excluding the full string `s` itself**. The prefix and suffix are allowed to overlap in the middle.\n\nReturn that longest matching string, or return `""` (empty string) if no non-empty prefix matches a suffix.',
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
      'A symmetric beacon message `s` lost part of its front end during a Citadel Zero jamming blast. Lt. Aria needs to repair it into a **palindrome** — a string that reads the exact same forward and backward.\n\nYou may only **add characters to the very front** (left side) of `s`. You cannot delete, rearrange, or add characters at the end.\n\nReturn the **shortest palindrome** you can build by prepending as few characters as possible to `s`. If `s` is already empty or already a palindrome, return `s` as-is.',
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
      'The final assault on Citadel Zero is underway, and Captain Vance is coordinating friendly air-support runs over the peak. Each scheduled flight `intervals[i] = [start, end]` needs one dedicated radio channel from time `start` up to (but not including) time `end`.\n\nIf one flight ends at time `t` and another flight begins at that exact same time `t`, they do **not** overlap — the channel opens up immediately and can be reused by the next flight.\n\nReturn the **minimum number of radio channels** required so all flights can run without conflict.',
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
      'Citadel Zero\'s shield generator has up to `40` power switches, each shifting the grid voltage by a positive or negative integer listed in `nums`. To blow the shield fuse cleanly, Ghost-7 must flip a selection of switches whose combined sum lands as close as possible to a target voltage `goal`.\n\nYou may pick **any subsequence** (any subset of elements from `nums`, using each element at most once). Picking **no elements at all** is also allowed and produces a sum of `0`.\n\nReturn the **smallest possible absolute difference** `|sum - goal|` across all possible selections.',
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
      'This is the final breach of Citadel Zero! Viktor Kane\'s core is shielded by `n` security relays, and each relay `i` has an open vulnerability window `events[i] = [startDay, endDay]` (inclusive on both ends).\n\nYou can shut down a relay on **any single day `d`** inside its window (`startDay <= d <= endDay`). However, our team can disable **at most one relay per day**, and once a relay\'s `endDay` passes, its window slams shut for good.\n\nReturn the **maximum number of relays** you can shut down.',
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
      'Inside the classified Black-Vault archive, Lt. Aria found a fixed log of historical signal readings `nums` (`0`-indexed) that never changes, paired with thousands of range inspection requests.\n\nEach query `queries[i] = [l, r]` asks for the **smallest number** in the slice from index `l` through index `r` **inclusive** (`0 <= l <= r < nums.length`). When `l == r`, the slice contains only the single element `nums[l]`.\n\nReturn an integer array where entry `i` is the answer to `queries[i]`. Because both `nums` and `queries` can be large, scanning each range from scratch will be too slow.',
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
      'Black-Vault intelligence files hold an archived Obsidian Eclipse chain-of-command tree with `n` officers numbered `0` to `n - 1`. Officer `0` is the top commander (`parent[0] = -1`), and for every other officer `i`, `parent[i]` is their direct superior one level above.\n\nYou are given a batch of queries `queries[i] = [node, k]`. For each query, climb **`k` steps up** the hierarchy starting from `node` to find their `k`-th ancestor (so `k = 1` is `parent[node]`, `k = 2` is the parent of `parent[node]`, and so on).\n\nReturn an integer array with the answer for every query. If `node` has fewer than `k` superiors above it (meaning `k` steps climbs past root `0`), return `-1` for that query.',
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
      'A Black-Vault blueprint maps an old Obsidian Eclipse fortress with `n` bunkers numbered `0` to `n - 1`, linked by two-way underground cables listed in `edges`, where `[u, v]` connects bunker `u` and bunker `v`. There are no duplicate links or self-loops, though the network may already start in multiple separate pieces.\n\nA link is a **critical bridge** if cutting that single cable increases the number of disconnected pieces in the network — meaning there is no backup path connecting its two endpoints.\n\nReturn the **total number of critical bridges** across the network.',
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
      'An archived Black-Vault emergency beacon generates code numbers using the **Fibonacci sequence**, defined by `F(0) = 0`, `F(1) = 1`, and `F(k) = F(k - 1) + F(k - 2)` for every `k >= 2`.\n\nBecause `n` can be as large as `1,000,000,000`, `F(n)` grows astronomically huge, and a plain loop from `0` to `n` would time out.\n\nReturn the `n`-th Fibonacci number modulo `1,000,000,007` (the remainder when `F(n)` is divided by `10^9 + 7`).',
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
      'In a Black-Vault supply ledger simulation, you start with an integer array `nums` (`0`-indexed) whose values change over time while analysts ask for range totals.\n\nProcess every instruction in `queries` in order. Each instruction has one of two formats:\n- `[0, idx, delta]`: **Update** — add `delta` to `nums[idx]` (so `nums[idx]` becomes `nums[idx] + delta`). Produces no output.\n- `[1, l, r]`: **Range Sum** — add up all values from index `l` through index `r` **inclusive** (`nums[l] + ... + nums[r]`) and record the total.\n\nReturn an integer array containing the results of all `[1, l, r]` queries in the order they appeared.',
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
      'While auditing an archived Black-Vault signal log `nums`, Lt. Aria wants to measure how many later readings drop below each entry.\n\nFor every position `i` (`0 <= i < nums.length`), count how many elements sitting **strictly to the right of `i`** (indices `j > i`) have a value **strictly smaller** than `nums[i]` (`nums[j] < nums[i]`). Equal values do not count.\n\nReturn an integer array `counts` of the same length as `nums`, where `counts[i]` holds that count for position `i`.',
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
      'A Black-Vault diagram maps `n` relay servers numbered `0` to `n - 1` connected by **one-way** links listed in `edges`, where `[u, v]` means a signal can travel directly from server `u` to server `v` (not necessarily in reverse).\n\nA **Strongly Connected Component (SCC)** is a maximal group of servers where **every server in the group can reach every other server in the group** by following one-way links. Any server that cannot loop back to itself through other servers forms its own component of size `1`.\n\nReturn the **total number of Strongly Connected Components** in the network.',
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
      'In a Black-Vault readiness drill, you have `leftN` pilots numbered `0` to `leftN - 1` and `rightN` strike jets numbered `0` to `rightN - 1`.\n\nThe list `edges` tells you which pairings are allowed: each pair `[u, v]` means pilot `u` is cleared to fly jet `v`. Each pilot can fly **at most one** jet, and each jet can be flown by **at most one** pilot.\n\nReturn the **maximum number of pilot-jet pairs** you can launch at the same time.',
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
      'Ghost-7 pulled a compact cipher key `s` from the deepest Black-Vault server and wants to measure its complexity by counting all of its unique signal pieces.\n\nA **substring** is any unbroken slice of characters from `s` (for example, `"ab"` and `"ba"` are substrings of `"abab"`, whereas `"aa"` is not). Two slices that spell the exact same text count only **once**, even if they occur at different places in `s`. Do not include the empty string.\n\nReturn the **total count of distinct non-empty substrings** of `s`.',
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
      'In the final Black-Vault power-grid drill, a row of positive energy loads `nums` must be split into **exactly `k` non-empty, consecutive groups** (subarrays) without reordering any elements. Every element must belong to one and only one group.\n\nEach group incurs a heat penalty equal to the **square of its total sum**: a group covering `nums[l..r]` has penalty `(nums[l] + nums[l + 1] + ... + nums[r])^2`. Your total penalty is the sum of penalties across all `k` groups.\n\nReturn the **smallest possible total penalty** across all valid ways to split `nums` into `k` consecutive groups.',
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
