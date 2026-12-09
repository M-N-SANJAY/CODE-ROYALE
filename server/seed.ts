import { getDb } from './db.ts';
import { hashPassword } from './utils/auth.ts';

interface SeedProblem {
  id: string;
  title: string;
  slug: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  category: string;
  tags: string[];
  timeLimitMs: number;
  memoryLimitMb: number;
  acceptanceRate: number;
  likes: number;
  dislikes: number;
  description: string;
  inputFormat: string;
  outputFormat: string;
  examples: Array<{ input: string; output: string; explanation?: string }>;
  constraints: string[];
  hints: string[];
  boilerplate: {
    javascript: string;
    python: string;
    cpp: string;
    java: string;
  };
  sampleTestCases: Array<{ id: string; input: string; expectedOutput: string; explanation?: string }>;
  hiddenTestCases: Array<{ id: string; input: string; expectedOutput: string }>;
  createdAt: string;
}

const SEED_PROBLEMS: SeedProblem[] = [
  {
    id: 'prob-1',
    title: '1. Two Sum',
    slug: 'two-sum',
    difficulty: 'Easy',
    category: 'Algorithms',
    tags: ['Array', 'Hash Table'],
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    acceptanceRate: 54.2,
    likes: 42100,
    dislikes: 1350,
    description: `Given an array of integers \`nums\` of length \`n\` and an integer \`target\`, find the **0-based indices** of the two numbers such that they add up to \`target\`.

You may assume that each input has **exactly one valid pair**, and you may not use the same element twice. Print the smaller index first.`,
    inputFormat: `The first line contains two space-separated integers \`n\` and \`target\`.
The second line contains \`n\` space-separated integers \`nums[0], nums[1], ..., nums[n - 1]\`.`,
    outputFormat: `Print two space-separated integers \`i j\` (\`0 <= i < j < n\`) such that \`nums[i] + nums[j] == target\`.`,
    examples: [
      {
        input: '4 9\n2 7 11 15',
        output: '0 1',
        explanation: 'Because nums[0] + nums[1] == 2 + 7 == 9, we output 0 1.',
      },
      {
        input: '3 6\n3 2 4',
        output: '1 2',
        explanation: 'Because nums[1] + nums[2] == 2 + 4 == 6, we output 1 2.',
      },
      {
        input: '2 6\n3 3',
        output: '0 1',
      },
    ],
    constraints: [
      '2 <= n <= 10^4',
      '-10^9 <= nums[i] <= 10^9',
      '-10^9 <= target <= 10^9',
      'Only one valid answer exists.',
    ],
    hints: [
      'A brute force nested loop takes O(N^2). Can you reduce it to O(N)?',
      'Store each value and its index in a hash map and check if (target - nums[i]) has already been seen.',
    ],
    boilerplate: {
      javascript: `const fs = require('fs');

function solve() {
  const tokens = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);
  if (tokens.length < 2) return;
  const n = Number(tokens[0]);
  const target = Number(tokens[1]);
  const nums = tokens.slice(2, 2 + n).map(Number);

  // Write your solution here and print "i j" to stdout
}

solve();
`,
      python: `import sys

def solve():
    data = sys.stdin.read().strip().split()
    if len(data) < 2:
        return
    n = int(data[0])
    target = int(data[1])
    nums = list(map(int, data[2:2 + n]))

    # Write your solution here and print "i j" to stdout

if __name__ == "__main__":
    solve()
`,
      cpp: `#include <iostream>
#include <vector>
#include <unordered_map>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    long long target;
    if (!(cin >> n >> target)) return 0;
    vector<long long> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];

    // Write your solution here and print "i j" to stdout

    return 0;
}
`,
      java: `import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        long target = Long.parseLong(st.nextToken());

        long[] nums = new long[n];
        int idx = 0;
        while (idx < n) {
            if (!st.hasMoreTokens()) {
                String line = br.readLine();
                if (line == null) break;
                st = new StringTokenizer(line);
                continue;
            }
            nums[idx++] = Long.parseLong(st.nextToken());
        }

        // Write your solution here and print "i j" to stdout
    }
}
`,
    },
    sampleTestCases: [
      { id: 'tc-1', input: '4 9\n2 7 11 15', expectedOutput: '0 1', explanation: 'nums[0] + nums[1] = 2 + 7 = 9' },
      { id: 'tc-2', input: '3 6\n3 2 4', expectedOutput: '1 2', explanation: 'nums[1] + nums[2] = 2 + 4 = 6' },
      { id: 'tc-3', input: '2 6\n3 3', expectedOutput: '0 1' },
    ],
    hiddenTestCases: [
      { id: 'htc-1', input: '5 -8\n-1 -2 -3 -4 -5', expectedOutput: '2 4' },
      { id: 'htc-2', input: '4 0\n0 4 3 0', expectedOutput: '0 3' },
      { id: 'htc-3', input: '3 2000000000\n1000000000 500 1000000000', expectedOutput: '0 2' },
    ],
    createdAt: '2025-01-10T10:00:00Z',
  },
  {
    id: 'prob-2',
    title: '20. Valid Parentheses',
    slug: 'valid-parentheses',
    difficulty: 'Easy',
    category: 'Algorithms',
    tags: ['String', 'Stack'],
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    acceptanceRate: 40.8,
    likes: 23400,
    dislikes: 1200,
    description: `Given a string \`s\` containing just the characters \`'('\`, \`')'\`, \`'{'\`, \`'}'\`, \`'['\` and \`']'\`, determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.`,
    inputFormat: `A single line containing the string \`s\`.`,
    outputFormat: `Print \`true\` if the string is valid, or \`false\` otherwise.`,
    examples: [
      { input: '()', output: 'true' },
      { input: '()[]{}', output: 'true' },
      { input: '(]', output: 'false' },
    ],
    constraints: [
      '1 <= s.length <= 10^4',
      "s consists of parentheses only '()[]{}'.",
    ],
    hints: [
      'Use a stack to push opening brackets and pop when matching closing brackets appear.',
      'If the stack is empty at the end and no mismatch occurred, print true.',
    ],
    boilerplate: {
      javascript: `const fs = require('fs');

function solve() {
  const s = fs.readFileSync(0, 'utf8').trim();
  // Write your solution here and print "true" or "false"
}

solve();
`,
      python: `import sys

def solve():
    s = sys.stdin.read().strip()
    # Write your solution here and print "true" or "false"

if __name__ == "__main__":
    solve()
`,
      cpp: `#include <iostream>
#include <string>
#include <stack>
using namespace std;

int main() {
    string s;
    if (!(cin >> s)) return 0;

    // Write your solution here and print "true" or "false"

    return 0;
}
`,
      java: `import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine();
        if (s == null) s = "";
        s = s.trim();

        // Write your solution here and print "true" or "false"
    }
}
`,
    },
    sampleTestCases: [
      { id: 'tc-4', input: '()', expectedOutput: 'true' },
      { id: 'tc-5', input: '()[]{}', expectedOutput: 'true' },
      { id: 'tc-6', input: '(]', expectedOutput: 'false' },
    ],
    hiddenTestCases: [
      { id: 'htc-4', input: '([{}])', expectedOutput: 'true' },
      { id: 'htc-5', input: ']', expectedOutput: 'false' },
      { id: 'htc-6', input: '(((((((', expectedOutput: 'false' },
      { id: 'htc-6b', input: '({[]})[]', expectedOutput: 'true' },
    ],
    createdAt: '2025-01-12T10:00:00Z',
  },
  {
    id: 'prob-3',
    title: '3. Longest Substring Without Repeating Characters',
    slug: 'longest-substring-without-repeating-characters',
    difficulty: 'Medium',
    category: 'Algorithms',
    tags: ['Hash Table', 'String', 'Sliding Window'],
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    acceptanceRate: 34.6,
    likes: 38200,
    dislikes: 1750,
    description: `Given a string \`s\`, find the length of the **longest substring** without repeating characters.`,
    inputFormat: `A single line containing the string \`s\` (the input may be empty or contain spaces).`,
    outputFormat: `Print a single integer: the length of the longest substring without duplicate characters.`,
    examples: [
      { input: 'abcabcbb', output: '3', explanation: 'The answer is "abc", with length 3.' },
      { input: 'bbbbb', output: '1', explanation: 'The answer is "b", with length 1.' },
      { input: 'pwwkew', output: '3', explanation: 'The answer is "wke", with length 3.' },
    ],
    constraints: [
      '0 <= s.length <= 5 * 10^4',
      's consists of English letters, digits, symbols and spaces.',
    ],
    hints: [
      'Use a sliding window with two pointers (left and right).',
      'Track each character’s most recent index so you can jump left past duplicates in O(1).',
    ],
    boilerplate: {
      javascript: `const fs = require('fs');

function solve() {
  const raw = fs.readFileSync(0, 'utf8');
  const s = raw.replace(/\\r?\\n$/, '');
  // Write your solution here and print the integer length
}

solve();
`,
      python: `import sys

def solve():
    s = sys.stdin.read().rstrip("\\r\\n")
    # Write your solution here and print the integer length

if __name__ == "__main__":
    solve()
`,
      cpp: `#include <iostream>
#include <string>
#include <vector>
using namespace std;

int main() {
    string s;
    getline(cin, s);
    if (!s.empty() && s.back() == '\\r') s.pop_back();

    // Write your solution here and print the integer length

    return 0;
}
`,
      java: `import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine();
        if (s == null) s = "";

        // Write your solution here and print the integer length
    }
}
`,
    },
    sampleTestCases: [
      { id: 'tc-7', input: 'abcabcbb', expectedOutput: '3' },
      { id: 'tc-8', input: 'bbbbb', expectedOutput: '1' },
      { id: 'tc-9', input: 'pwwkew', expectedOutput: '3' },
    ],
    hiddenTestCases: [
      { id: 'htc-7', input: '', expectedOutput: '0' },
      { id: 'htc-8', input: ' ', expectedOutput: '1' },
      { id: 'htc-9', input: 'au', expectedOutput: '2' },
      { id: 'htc-10', input: 'tmmzuxt', expectedOutput: '5' },
    ],
    createdAt: '2025-01-15T10:00:00Z',
  },
  {
    id: 'prob-4',
    title: '11. Container With Most Water',
    slug: 'container-with-most-water',
    difficulty: 'Medium',
    category: 'Algorithms',
    tags: ['Array', 'Two Pointers', 'Greedy'],
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    acceptanceRate: 54.9,
    likes: 28900,
    dislikes: 1650,
    description: `You are given an integer array \`height\` of length \`n\`. There are \`n\` vertical lines drawn such that the two endpoints of the \`i\`-th line are \`(i, 0)\` and \`(i, height[i])\`.

Find two lines that together with the x-axis form a container, such that the container contains the most water. Return the **maximum amount of water** a container can store.

**Notice** that you may not slant the container.`,
    inputFormat: `The first line contains an integer \`n\`.
The second line contains \`n\` space-separated integers \`height[0], height[1], ..., height[n - 1]\`.`,
    outputFormat: `Print a single integer representing the maximum water area.`,
    examples: [
      { input: '9\n1 8 6 2 5 4 8 3 7', output: '49', explanation: 'Lines at index 1 (height 8) and index 8 (height 7) hold min(8, 7) * (8 - 1) = 49.' },
      { input: '2\n1 1', output: '1' },
    ],
    constraints: ['2 <= n <= 10^5', '0 <= height[i] <= 10^4'],
    hints: [
      'The area between l and r is min(height[l], height[r]) * (r - l).',
      'Start with l = 0, r = n - 1 and move the pointer with the smaller height inward.',
    ],
    boilerplate: {
      javascript: `const fs = require('fs');

function solve() {
  const tokens = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);
  if (!tokens[0]) return;
  const n = Number(tokens[0]);
  const height = tokens.slice(1, 1 + n).map(Number);

  // Write your solution here and print the maximum area
}

solve();
`,
      python: `import sys

def solve():
    data = sys.stdin.read().strip().split()
    if not data:
        return
    n = int(data[0])
    height = list(map(int, data[1:1 + n]))

    # Write your solution here and print the maximum area

if __name__ == "__main__":
    solve()
`,
      cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    vector<long long> height(n);
    for (int i = 0; i < n; i++) cin >> height[i];

    // Write your solution here and print the maximum area

    return 0;
}
`,
      java: `import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        long[] height = new long[n];
        StringTokenizer st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) {
            height[i] = Long.parseLong(st.nextToken());
        }

        // Write your solution here and print the maximum area
    }
}
`,
    },
    sampleTestCases: [
      { id: 'tc-10', input: '9\n1 8 6 2 5 4 8 3 7', expectedOutput: '49' },
      { id: 'tc-11', input: '2\n1 1', expectedOutput: '1' },
    ],
    hiddenTestCases: [
      { id: 'htc-11', input: '5\n4 3 2 1 4', expectedOutput: '16' },
      { id: 'htc-12', input: '3\n1 2 1', expectedOutput: '2' },
      { id: 'htc-13', input: '7\n2 3 4 5 18 17 6', expectedOutput: '17' },
    ],
    createdAt: '2025-01-20T10:00:00Z',
  },
  {
    id: 'prob-5',
    title: '322. Coin Change',
    slug: 'coin-change',
    difficulty: 'Medium',
    category: 'Algorithms',
    tags: ['Array', 'Dynamic Programming', 'Breadth-First Search'],
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    acceptanceRate: 43.1,
    likes: 19800,
    dislikes: 420,
    description: `You are given an integer array \`coins\` representing coins of different denominations and an integer \`amount\` representing a total amount of money.

Print the **fewest number of coins** that you need to make up that amount. If that amount of money cannot be made up by any combination of the coins, print \`-1\`.

You may assume that you have an infinite number of each kind of coin.`,
    inputFormat: `The first line contains two space-separated integers \`n\` and \`amount\`.
The second line contains \`n\` space-separated integers \`coins[0], ..., coins[n - 1]\`.`,
    outputFormat: `Print a single integer: the minimum number of coins, or \`-1\` if impossible.`,
    examples: [
      { input: '3 11\n1 2 5', output: '3', explanation: '11 = 5 + 5 + 1' },
      { input: '1 3\n2', output: '-1' },
      { input: '1 0\n1', output: '0' },
    ],
    constraints: ['1 <= n <= 12', '1 <= coins[i] <= 2^31 - 1', '0 <= amount <= 10^4'],
    hints: [
      'Use bottom-up dynamic programming.',
      'Let dp[x] be the minimum coins needed for amount x: dp[x] = min(dp[x], dp[x - coin] + 1).',
    ],
    boilerplate: {
      javascript: `const fs = require('fs');

function solve() {
  const tokens = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);
  if (tokens.length < 2) return;
  const n = Number(tokens[0]);
  const amount = Number(tokens[1]);
  const coins = tokens.slice(2, 2 + n).map(Number);

  // Write your solution here and print the minimum coins (or -1)
}

solve();
`,
      python: `import sys

def solve():
    data = sys.stdin.read().strip().split()
    if len(data) < 2:
        return
    n = int(data[0])
    amount = int(data[1])
    coins = list(map(int, data[2:2 + n]))

    # Write your solution here and print the minimum coins (or -1)

if __name__ == "__main__":
    solve()
`,
      cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, amount;
    if (!(cin >> n >> amount)) return 0;
    vector<long long> coins(n);
    for (int i = 0; i < n; i++) cin >> coins[i];

    // Write your solution here and print the minimum coins (or -1)

    return 0;
}
`,
      java: `import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        int amount = Integer.parseInt(st.nextToken());
        long[] coins = new long[n];
        st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) coins[i] = Long.parseLong(st.nextToken());

        // Write your solution here and print the minimum coins (or -1)
    }
}
`,
    },
    sampleTestCases: [
      { id: 'tc-12', input: '3 11\n1 2 5', expectedOutput: '3' },
      { id: 'tc-13', input: '1 3\n2', expectedOutput: '-1' },
      { id: 'tc-14', input: '1 0\n1', expectedOutput: '0' },
    ],
    hiddenTestCases: [
      { id: 'htc-14', input: '4 6249\n186 419 83 408', expectedOutput: '20' },
      { id: 'htc-15', input: '4 27\n2 5 10 1', expectedOutput: '4' },
    ],
    createdAt: '2025-01-25T10:00:00Z',
  },
  {
    id: 'prob-6',
    title: '42. Trapping Rain Water',
    slug: 'trapping-rain-water',
    difficulty: 'Hard',
    category: 'Algorithms',
    tags: ['Array', 'Two Pointers', 'Dynamic Programming', 'Stack'],
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    acceptanceRate: 61.2,
    likes: 31200,
    dislikes: 510,
    description: `Given \`n\` non-negative integers representing an elevation map where the width of each bar is \`1\`, compute how much water it can trap after raining.`,
    inputFormat: `The first line contains an integer \`n\`.
The second line contains \`n\` space-separated non-negative integers \`height[0], ..., height[n - 1]\`.`,
    outputFormat: `Print a single integer representing total units of trapped rain water.`,
    examples: [
      {
        input: '12\n0 1 0 2 1 0 1 3 2 1 2 1',
        output: '6',
        explanation: 'The elevation map traps 6 units of rain water.',
      },
      { input: '6\n4 2 0 3 2 5', output: '9' },
    ],
    constraints: ['1 <= n <= 2 * 10^4', '0 <= height[i] <= 10^5'],
    hints: [
      'Water trapped at index i is max(0, min(maxLeft[i], maxRight[i]) - height[i]).',
      'Use two pointers from both ends to achieve O(N) time and O(1) extra space.',
    ],
    boilerplate: {
      javascript: `const fs = require('fs');

function solve() {
  const tokens = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);
  if (!tokens[0]) return;
  const n = Number(tokens[0]);
  const height = tokens.slice(1, 1 + n).map(Number);

  // Write your solution here and print total trapped water
}

solve();
`,
      python: `import sys

def solve():
    data = sys.stdin.read().strip().split()
    if not data:
        return
    n = int(data[0])
    height = list(map(int, data[1:1 + n]))

    # Write your solution here and print total trapped water

if __name__ == "__main__":
    solve()
`,
      cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    vector<long long> height(n);
    for (int i = 0; i < n; i++) cin >> height[i];

    // Write your solution here and print total trapped water

    return 0;
}
`,
      java: `import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        long[] height = new long[n];
        StringTokenizer st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) height[i] = Long.parseLong(st.nextToken());

        // Write your solution here and print total trapped water
    }
}
`,
    },
    sampleTestCases: [
      { id: 'tc-15', input: '12\n0 1 0 2 1 0 1 3 2 1 2 1', expectedOutput: '6' },
      { id: 'tc-16', input: '6\n4 2 0 3 2 5', expectedOutput: '9' },
    ],
    hiddenTestCases: [
      { id: 'htc-16', input: '4\n5 4 1 2', expectedOutput: '1' },
      { id: 'htc-17', input: '3\n2 0 2', expectedOutput: '2' },
      { id: 'htc-18', input: '5\n0 0 0 0 0', expectedOutput: '0' },
    ],
    createdAt: '2025-02-01T10:00:00Z',
  },
];

export function seedDatabaseIfEmpty(): void {
  const db = getDb();
  const userCountRow = db.prepare('SELECT COUNT(*) AS cnt FROM users').get() as { cnt: number };
  if (userCountRow.cnt > 0) return;

  const users = [
    {
      id: 'user-owner',
      username: 'royale_owner',
      name: 'Royale Founder (Owner)',
      email: 'owner@coderoyale.dev',
      password: 'royale@owner2026',
      role: 'owner',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      rating: 2850,
      solved: [180, 260, 110],
      country: 'US',
      registeredAt: '2025-01-01T00:00:00Z',
    },
    {
      id: 'user-admin-1',
      username: 'proctor_master',
      name: 'Elena Rostova (Contest Director)',
      email: 'admin@coderoyale.dev',
      password: 'admin@royale2026',
      role: 'admin',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
      rating: 2420,
      solved: [140, 210, 75],
      country: 'DE',
      registeredAt: '2025-02-10T00:00:00Z',
    },
    {
      id: 'user-admin-2',
      username: 'algo_setter',
      name: 'Kenji Takahashi (Problem Setter)',
      email: 'kenji@coderoyale.dev',
      password: 'admin@royale2026',
      role: 'admin',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      rating: 2310,
      solved: [120, 195, 60],
      country: 'JP',
      registeredAt: '2025-03-01T00:00:00Z',
    },
    {
      id: 'user-consumer-1',
      username: 'alex_coder',
      name: 'Alex Rivera',
      email: 'alex@gmail.com',
      password: 'alex@pass123',
      role: 'consumer',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      rating: 1940,
      solved: [85, 94, 22],
      country: 'CA',
      registeredAt: '2025-04-15T00:00:00Z',
    },
    {
      id: 'user-consumer-2',
      username: 'sophia_dev',
      name: 'Sophia Chen',
      email: 'sophia.chen@tech.io',
      password: 'sophia@pass123',
      role: 'consumer',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      rating: 2180,
      solved: [110, 140, 45],
      country: 'SG',
      registeredAt: '2025-05-20T00:00:00Z',
    },
    {
      id: 'user-consumer-3',
      username: 'david_algo',
      name: 'David Müller',
      email: 'david.m@student.edu',
      password: 'david@pass123',
      role: 'consumer',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
      rating: 1720,
      solved: [60, 45, 8],
      country: 'CH',
      registeredAt: '2025-06-01T00:00:00Z',
    },
  ];

  const insertUser = db.prepare(`
    INSERT INTO users (id, username, name, email, password_hash, role, avatar, rating, solved_easy, solved_medium, solved_hard, country, is_banned, registered_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)
  `);

  for (const u of users) {
    insertUser.run(
      u.id,
      u.username,
      u.name,
      u.email,
      hashPassword(u.password),
      u.role,
      u.avatar,
      u.rating,
      u.solved[0],
      u.solved[1],
      u.solved[2],
      u.country,
      u.registeredAt
    );
  }

  const insertProb = db.prepare(`
    INSERT INTO problems (
      id, title, slug, difficulty, category, tags_json, time_limit_ms, memory_limit_mb,
      acceptance_rate, likes, dislikes, description, input_format, output_format,
      examples_json, constraints_json, hints_json, boilerplate_json, created_by, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertTc = db.prepare(`
    INSERT INTO test_cases (id, problem_id, input, expected_output, explanation, is_hidden, order_index)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  for (const p of SEED_PROBLEMS) {
    insertProb.run(
      p.id,
      p.title,
      p.slug,
      p.difficulty,
      p.category,
      JSON.stringify(p.tags),
      p.timeLimitMs,
      p.memoryLimitMb,
      p.acceptanceRate,
      p.likes,
      p.dislikes,
      p.description,
      p.inputFormat,
      p.outputFormat,
      JSON.stringify(p.examples),
      JSON.stringify(p.constraints),
      JSON.stringify(p.hints),
      JSON.stringify(p.boilerplate),
      'user-admin-2',
      p.createdAt
    );

    let idx = 0;
    for (const tc of p.sampleTestCases) {
      insertTc.run(tc.id, p.id, tc.input, tc.expectedOutput, tc.explanation || null, 0, idx++);
    }
    for (const htc of p.hiddenTestCases) {
      insertTc.run(htc.id, p.id, htc.input, htc.expectedOutput, null, 1, idx++);
    }
  }

  const now = Date.now();
  const contests = [
    {
      id: 'contest-108',
      title: 'CODE ROYALE Biweekly Contest 108 (Proctored)',
      description:
        'Solve 4 challenging algorithmic problems under strict CODE ROYALE Sentinel anti-cheat proctoring. Fullscreen is mandatory and copy-paste drops are actively monitored.',
      accessCode: 'ROYALE-2026',
      isPrivate: 1,
      startTime: new Date(now - 25 * 60 * 1000).toISOString(),
      endTime: new Date(now + 65 * 60 * 1000).toISOString(),
      durationMinutes: 90,
      strictness: 'strict',
      allowPaste: 0,
      maxTabs: 3,
      createdBy: 'user-admin-1',
      createdAt: '2025-08-01T00:00:00Z',
      problems: [
        { problemId: 'prob-1', points: 3, order: 0 },
        { problemId: 'prob-2', points: 4, order: 1 },
        { problemId: 'prob-3', points: 5, order: 2 },
        { problemId: 'prob-6', points: 7, order: 3 },
      ],
      registered: ['user-owner', 'user-admin-1', 'user-admin-2', 'user-consumer-1', 'user-consumer-2', 'user-consumer-3'],
    },
    {
      id: 'contest-elite-2026',
      title: 'CODE ROYALE Grandmaster Cup 2026',
      description:
        'Annual flagship elite tournament for top competitive programmers. Maximum security with Extreme Sentinel AI proctoring.',
      accessCode: 'ELITE-ROYALE',
      isPrivate: 1,
      startTime: new Date(now + 48 * 60 * 60 * 1000).toISOString(),
      endTime: new Date(now + 50 * 60 * 60 * 1000).toISOString(),
      durationMinutes: 120,
      strictness: 'extreme',
      allowPaste: 0,
      maxTabs: 2,
      createdBy: 'user-owner',
      createdAt: '2025-08-15T00:00:00Z',
      problems: [
        { problemId: 'prob-4', points: 4, order: 0 },
        { problemId: 'prob-5', points: 5, order: 1 },
        { problemId: 'prob-6', points: 8, order: 2 },
      ],
      registered: ['user-consumer-1', 'user-consumer-2'],
    },
    {
      id: 'contest-archive-99',
      title: 'CODE ROYALE Sprint 99 (Warmup)',
      description: 'Sprint contest archives with verified standings and real execution telemetry.',
      accessCode: 'SPRINT-OPEN',
      isPrivate: 0,
      startTime: new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString(),
      endTime: new Date(now - 7 * 24 * 60 * 60 * 1000 + 90 * 60 * 1000).toISOString(),
      durationMinutes: 90,
      strictness: 'standard',
      allowPaste: 1,
      maxTabs: 5,
      createdBy: 'user-admin-2',
      createdAt: '2025-07-20T00:00:00Z',
      problems: [
        { problemId: 'prob-1', points: 3, order: 0 },
        { problemId: 'prob-2', points: 4, order: 1 },
        { problemId: 'prob-4', points: 5, order: 2 },
      ],
      registered: ['user-consumer-1', 'user-consumer-2', 'user-consumer-3'],
    },
  ];

  const insertContest = db.prepare(`
    INSERT INTO contests (
      id, title, description, access_code, is_private, start_time, end_time,
      duration_minutes, status_override, anti_cheat_strictness, allow_paste,
      max_tab_switches_allowed, created_by, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?, ?)
  `);
  const insertCp = db.prepare(`
    INSERT INTO contest_problems (contest_id, problem_id, points, order_index)
    VALUES (?, ?, ?, ?)
  `);
  const insertReg = db.prepare(`
    INSERT INTO contest_registrations (contest_id, user_id, joined_at, is_disqualified, dq_reason)
    VALUES (?, ?, ?, 0, NULL)
  `);

  for (const c of contests) {
    insertContest.run(
      c.id,
      c.title,
      c.description,
      c.accessCode,
      c.isPrivate,
      c.startTime,
      c.endTime,
      c.durationMinutes,
      c.strictness,
      c.allowPaste,
      c.maxTabs,
      c.createdBy,
      c.createdAt
    );
    for (const cp of c.problems) {
      insertCp.run(c.id, cp.problemId, cp.points, cp.order);
    }
    for (const uid of c.registered) {
      insertReg.run(c.id, uid, c.createdAt);
    }
  }

  // Seed sample anti-cheat events, plagiarism report, and audit logs
  const insertEvent = db.prepare(`
    INSERT INTO anti_cheat_events (id, contest_id, user_id, username, problem_id, type, severity, details, timestamp)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertEvent.run(
    'evt-1',
    'contest-108',
    'user-consumer-3',
    'david_algo',
    'prob-1',
    'TAB_SWITCH',
    'low',
    'Brief window focus blur (1.4 seconds)',
    new Date(now - 3 * 60 * 1000).toISOString()
  );

  const insertPlag = db.prepare(`
    INSERT INTO plagiarism_reports (
      id, contest_id, problem_id, problem_title, user1_json, user2_json,
      similarity_percentage, shared_token_count, detected_at, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertPlag.run(
    'plag-1',
    'contest-108',
    'prob-3',
    '3. Longest Substring Without Repeating Characters',
    JSON.stringify({
      userId: 'user-consumer-1',
      username: 'alex_coder',
      code: 'function solve() { /* sample A */ }',
    }),
    JSON.stringify({
      userId: 'user-consumer-3',
      username: 'david_algo',
      code: 'function solve() { /* sample B */ }',
    }),
    72.4,
    24,
    new Date(now - 10 * 60 * 1000).toISOString(),
    'PENDING_REVIEW'
  );

  const insertLog = db.prepare(`
    INSERT INTO audit_logs (id, actor_id, actor_username, actor_role, action, target_id, target_type, details, timestamp)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertLog.run(
    'log-1',
    'user-owner',
    'royale_owner',
    'owner',
    'PROMOTED_ADMIN',
    'user-admin-1',
    'user',
    'Promoted Elena Rostova (proctor_master) to Admin role',
    '2025-02-10T14:30:00Z'
  );
  insertLog.run(
    'log-2',
    'user-admin-1',
    'proctor_master',
    'admin',
    'CREATED_CONTEST',
    'contest-108',
    'contest',
    'Created CODE ROYALE Biweekly Contest 108 with Strict Proctoring enabled',
    '2025-08-01T08:00:00Z'
  );
}
