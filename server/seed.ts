import { getDb } from './db.ts';
import {
  seedExpandedWarfareCampaign,
  seedWarfareCampaign,
  syncWarfareCaseFiles,
  syncWarfareCatalogV8,
  syncWarfareIronHorizonV10,
  syncWarfareIronHorizonV11,
  syncWarfareIronHorizonV12,
  syncWarfareIronHorizonV13,
  syncWarfareIronHorizonV14,
  syncWarfareIronHorizonV15,
  syncWarfareIronHorizonV16,
  syncWarfareIronHorizonV17,
  syncWarfareIronHorizonV18,
  syncWarfareIronHorizonV19,
  syncWarfareIronHorizonV20,
  syncWarfareIronHorizonV21,
  syncWarfareIronHorizonV9,
  syncWarfareMapLayout,
} from './campaignSeed.ts';
import { FunctionSignature, ProblemType } from './types.ts';
import { hashPassword } from './utils/auth.ts';

export { seedExpandedWarfareCampaign, seedWarfareCampaign };

export interface SeedProblem {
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
  problemType: ProblemType;
  functionSignature: FunctionSignature;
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
  createdAt: string;
}

export const SEED_PROBLEMS: SeedProblem[] = [
  {
    id: 'prob-1',
    title: '1. Two Sum',
    slug: 'two-sum',
    difficulty: 'Easy',
    category: 'Algorithms',
    tags: ['Array', 'Hash Table'],
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    acceptanceRate: 0,
    likes: 42100,
    dislikes: 1350,
    problemType: 'function',
    functionSignature: {
      functionName: 'twoSum',
      params: [
        { name: 'nums', type: 'int[]' },
        { name: 'target', type: 'int' },
      ],
      returnType: 'int[]',
    },
    description: `### Field Scenario

Rain slams into the muddy ridge outside Bunker One while Bravo Squad's rescue chopper circles blind through thick low clouds. Down below, Lt. Aria intercepts an emergency beacon log from the ground team: a row of numbered beacon markers \`nums\` scattered across the clearing, where only one exact pair of beacons carries the paired frequency needed to light up the landing strip.

Captain Vance leans over the field radio as enemy spotlights begin sweeping the treeline. "Give me the two beacon positions that combine to our exact lock value \`target\`, Ghost-7," he says. "Light the wrong markers and Kane's gunships spot the chopper first—nail the right pair and Bravo comes home."

### Your Task

You are given a list of integers \`nums\` and a single target number \`target\`.

Find the **two different positions (0-based indexes)** in \`nums\` whose numbers add up to \`target\`.

Every test case has **exactly one valid pair**, and you cannot pick the same position twice. Return the two indexes with the smaller index first.`,
    inputFormat: `Line 1: \`nums\` as space-separated integers (or an array like \`[2,7,11,15]\`).
Line 2: the integer \`target\`.`,
    outputFormat: `Return a 2-element array \`[i, j]\` holding the two 0-based indexes with \`i < j\`.`,
    examples: [
      {
        input: '2 7 11 15\n9',
        output: '[0,1]',
        explanation: 'Index 0 has 2 and index 1 has 7. Together 2 + 7 = 9, so return [0, 1].',
      },
      {
        input: '3 2 4\n6',
        output: '[1,2]',
        explanation: 'Index 1 has 2 and index 2 has 4. Together 2 + 4 = 6, so return [1, 2].',
      },
      {
        input: '3 3\n6',
        output: '[0,1]',
        explanation: 'Indexes 0 and 1 both hold 3, and 3 + 3 = 6.',
      },
    ],
    constraints: [
      '2 <= nums.length <= 10^4',
      '-10^9 <= nums[i] <= 10^9',
      '-10^9 <= target <= 10^9',
      'Only one valid answer exists.',
    ],
    hints: [
      'Checking every pair with two loops works for tiny lists, but gets slow on large ones.',
      'As you walk through the list, remember each number and its index in a map so you can instantly check if (target - current) appeared earlier.',
    ],
    boilerplate: {
      javascript: `/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number[]}
 */
function twoSum(nums, target) {
    
}
`,
      python: `class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        pass
`,
      cpp: `class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        
    }
};
`,
      java: `class Solution {
    public int[] twoSum(int[] nums, int target) {
        
    }
}
`,
    },
    sampleTestCases: [
      { id: 'tc-1', input: '2 7 11 15\n9', expectedOutput: '[0,1]', explanation: 'nums[0] + nums[1] = 2 + 7 = 9' },
      { id: 'tc-2', input: '3 2 4\n6', expectedOutput: '[1,2]', explanation: 'nums[1] + nums[2] = 2 + 4 = 6' },
      { id: 'tc-3', input: '3 3\n6', expectedOutput: '[0,1]' },
    ],
    hiddenTestCases: [
      { id: 'htc-1', input: '-1 -2 -3 -4 -5\n-8', expectedOutput: '[2,4]' },
      { id: 'htc-2', input: '0 4 3 0\n0', expectedOutput: '[0,3]' },
      { id: 'htc-3', input: '1000000000 500 1000000000\n2000000000', expectedOutput: '[0,2]' },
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
    acceptanceRate: 0,
    likes: 23400,
    dislikes: 1200,
    problemType: 'function',
    functionSignature: {
      functionName: 'isValid',
      params: [{ name: 's', type: 'string' }],
      returnType: 'boolean',
    },
    description: `### Field Scenario

Warning strobes flash crimson inside the sub-level airlock corridor just beyond Watchtower Ridge. While Task Force IronHorizon advances toward the reactor deck, Viktor Kane triggers a remote pressure dump, slamming blast doors shut down the hallway and scrambling their electronic latch codes.

Sgt. Knox wedges a steel pry bar against the trembling bulkhead and shouts over the hiss of leaking air. "Every inner door has to seal and unlock in exact nested order, Ghost-7—round bolts, square gates, and heavy pressure clamps all have their own pairs! Check the latch string \`s\` before I hit the manual override, or this whole hallway blows open."

### Your Task

You are given a string \`s\` made only of bracket characters: \`(\`, \`)\`, \`{\`, \`}\`, \`[\`, and \`]\`.

Check whether all the brackets are properly matched and nested. A string is valid when:
1. Every opening bracket is closed by the **same type** of bracket.
2. Brackets close in the **right order** (the most recently opened bracket must close first).
3. No closing bracket appears without a matching opening bracket before it, and no opening bracket is left unclosed at the end.`,
    inputFormat: `A single string \`s\` containing only bracket characters.`,
    outputFormat: `Return \`true\` if all brackets match cleanly, or \`false\` otherwise.`,
    examples: [
      { input: '()', output: 'true', explanation: 'One opening "(" is immediately closed by ")".' },
      { input: '()[]{}', output: 'true', explanation: 'Each pair opens and closes cleanly in order.' },
      { input: '(]', output: 'false', explanation: '"(" does not match with "]".' },
    ],
    constraints: [
      '1 <= s.length <= 10^4',
      "s consists of parentheses only '()[]{}'.",
    ],
    hints: [
      'Keep a stack of opening brackets you have seen so far. Whenever a closing bracket arrives, check if it matches the top of the stack.',
      'At the end, the string is valid only if the stack is completely empty.',
    ],
    boilerplate: {
      javascript: `/**
 * @param {string} s
 * @return {boolean}
 */
function isValid(s) {
    
}
`,
      python: `class Solution:
    def isValid(self, s: str) -> bool:
        pass
`,
      cpp: `class Solution {
public:
    bool isValid(string s) {
        
    }
};
`,
      java: `class Solution {
    public boolean isValid(String s) {
        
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
    acceptanceRate: 0,
    likes: 38200,
    dislikes: 1750,
    problemType: 'function',
    functionSignature: {
      functionName: 'lengthOfLongestSubstring',
      params: [{ name: 's', type: 'string' }],
      returnType: 'int',
    },
    description: `### Field Scenario

High up on Watchtower Ridge, freezing wind rattles the rusted radio mast while Lt. Aria taps straight into Obsidian Eclipse's live command frequency. Kane's mobile jammers blast a nonstop stream of characters across the monitor, slipping repeated decoy symbols into the broadcast to hide the real military orders buried underneath.

"Our decoder can only lock onto a clean slice of the feed where every single character is different," Aria says, tapping the scrolling log \`s\` on her screen. "The longer the clean stretch we capture, the deeper we can read into Kane's next move toward the Red Dam. Measure the longest repeat-free burst before the signal shifts."

### Your Task

You are given a string \`s\`. Find the length of the **longest continuous stretch of characters** (a substring) inside \`s\` where **no character appears more than once**.

Note: A substring must be unbroken—you cannot skip characters in the middle. If \`s\` is empty, return \`0\`.`,
    inputFormat: `A single string \`s\` (may be empty or include spaces and symbols).`,
    outputFormat: `Return an integer: the length of the longest unbroken substring with all unique characters.`,
    examples: [
      { input: 'abcabcbb', output: '3', explanation: 'The longest stretch with all different letters is "abc", which has length 3.' },
      { input: 'bbbbb', output: '1', explanation: 'Every character is "b", so the longest unique stretch is just "b" (length 1).' },
      { input: 'pwwkew', output: '3', explanation: '"wke" has 3 unique characters. ("pwke" is not unbroken because it skips a "w".)' },
    ],
    constraints: [
      '0 <= s.length <= 5 * 10^4',
      's consists of English letters, digits, symbols and spaces.',
    ],
    hints: [
      'Slide a window across the string using a left edge and a right edge.',
      'Remember the last position where each character appeared so you can jump the left edge forward past any repeat.',
    ],
    boilerplate: {
      javascript: `/**
 * @param {string} s
 * @return {number}
 */
function lengthOfLongestSubstring(s) {
    
}
`,
      python: `class Solution:
    def lengthOfLongestSubstring(self, s: str) -> int:
        pass
`,
      cpp: `class Solution {
public:
    int lengthOfLongestSubstring(string s) {
        
    }
};
`,
      java: `class Solution {
    public int lengthOfLongestSubstring(String s) {
        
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
    acceptanceRate: 0,
    likes: 28900,
    dislikes: 1650,
    problemType: 'function',
    functionSignature: {
      functionName: 'maxArea',
      params: [{ name: 'height', type: 'int[]' }],
      returnType: 'int',
    },
    description: `### Field Scenario

Deep inside the Red Dam spillway, cracks spiderweb across the concrete retaining walls after Kane's demolition squad blows the upper sluice gate. Roaring dark water surges toward the underground supply depot where Task Force IronHorizon stashed its dry communications gear and medical packs.

Sgt. Knox throws open the floodgate control panel, pulling up the heights of every vertical steel barrier \`height\` lined up along the spillway channel. "We only have hydraulic power left to raise two walls before the wave hits, Ghost-7!" Knox yells over the roar. "Pick the two barriers that trap the largest volume of floodwater between them so the rest of the tunnel stays dry."

### Your Task

You are given an array \`height\` of \`n\` vertical walls standing side by side at positions \`0, 1, ..., n - 1\`. The wall at position \`i\` has height \`height[i]\`.

Pick **two walls** to act as the left and right sides of a water tank. The amount of water they can hold is:
- **Width:** the distance between the two walls (\`right - left\`)
- **Water height:** the height of the **shorter** wall (since water spills over the lower side)

So the area held is \`min(height[left], height[right]) * (right - left)\`. Return the **largest amount of water** any two walls can hold.`,
    inputFormat: `A list of non-negative integers representing wall heights \`height\`.`,
    outputFormat: `Return a single integer: the maximum water area any pair of walls can hold.`,
    examples: [
      { input: '1 8 6 2 5 4 8 3 7', output: '49', explanation: 'Picking wall 1 (height 8) and wall 8 (height 7) gives width 8 - 1 = 7 and water height min(8, 7) = 7, holding 7 * 7 = 49.' },
      { input: '1 1', output: '1', explanation: 'Only two walls exist at distance 1 with height 1, so they hold 1 * 1 = 1.' },
    ],
    constraints: ['2 <= height.length <= 10^5', '0 <= height[i] <= 10^4'],
    hints: [
      'Start with one pointer at the far left wall and one at the far right wall.',
      'To possibly hold more water as the width shrinks, move the pointer pointing to the shorter wall inward.',
    ],
    boilerplate: {
      javascript: `/**
 * @param {number[]} height
 * @return {number}
 */
function maxArea(height) {
    
}
`,
      python: `class Solution:
    def maxArea(self, height: List[int]) -> int:
        pass
`,
      cpp: `class Solution {
public:
    int maxArea(vector<int>& height) {
        
    }
};
`,
      java: `class Solution {
    public int maxArea(int[] height) {
        
    }
}
`,
    },
    sampleTestCases: [
      { id: 'tc-10', input: '1 8 6 2 5 4 8 3 7', expectedOutput: '49' },
      { id: 'tc-11', input: '1 1', expectedOutput: '1' },
    ],
    hiddenTestCases: [
      { id: 'htc-11', input: '4 3 2 1 4', expectedOutput: '16' },
      { id: 'htc-12', input: '1 2 1', expectedOutput: '2' },
      { id: 'htc-13', input: '2 3 4 5 18 17 6', expectedOutput: '17' },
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
    acceptanceRate: 0,
    likes: 19800,
    dislikes: 420,
    problemType: 'function',
    functionSignature: {
      functionName: 'coinChange',
      params: [
        { name: 'coins', type: 'int[]' },
        { name: 'amount', type: 'int' },
      ],
      returnType: 'int',
    },
    description: `### Field Scenario

Crouched behind reinforced steel crates outside IronCore's blast vault, Sgt. Knox cracks open an emergency demolition locker lined with standard charge cells. Every cell type delivers a fixed energy rating listed in \`coins\`, and the reinforced vault hinge demands an exact total blast charge of \`amount\`—too little leaves the door jammed shut, while too much brings the tunnel roof down on the squad.

Footsteps echo down the corridor as Kane's patrol rounds the corner. "Every extra cell takes precious seconds to wire, Ghost-7," Knox whispers, handing you the detonator pad. "Use as few cells as humanly possible to hit \`amount\` on the nose—or tell me right away if this locker can't build it at all."

### Your Task

You are given an array \`coins\` listing the available coin values, and a target total \`amount\`.

You have an **unlimited supply** of every coin in \`coins\`. Find the **smallest number of coins** needed to add up to \`amount\` exactly.

If it is impossible to reach \`amount\` with the given coins, return \`-1\`. If \`amount\` is \`0\`, return \`0\`.`,
    inputFormat: `Line 1: \`coins\` as space-separated positive integers.
Line 2: the target integer \`amount\`.`,
    outputFormat: `Return the fewest coins needed to make \`amount\`, or \`-1\` if impossible.`,
    examples: [
      { input: '1 2 5\n11', output: '3', explanation: 'You can make 11 with 5 + 5 + 1, which takes 3 coins.' },
      { input: '2\n3', output: '-1', explanation: 'Only 2-value coins are available, so you can never make an odd sum of 3.' },
      { input: '1\n0', output: '0', explanation: 'Target is 0, so 0 coins are needed.' },
    ],
    constraints: ['1 <= coins.length <= 12', '1 <= coins[i] <= 2^31 - 1', '0 <= amount <= 10^4'],
    hints: [
      'Build up the answer from amount 0 up to target amount one step at a time.',
      'For each value x, try using each coin: the fewest coins for x is 1 + best(x - coin).',
    ],
    boilerplate: {
      javascript: `/**
 * @param {number[]} coins
 * @param {number} amount
 * @return {number}
 */
function coinChange(coins, amount) {
    
}
`,
      python: `class Solution:
    def coinChange(self, coins: List[int], amount: int) -> int:
        pass
`,
      cpp: `class Solution {
public:
    int coinChange(vector<int>& coins, int amount) {
        
    }
};
`,
      java: `class Solution {
    public int coinChange(int[] coins, int amount) {
        
    }
}
`,
    },
    sampleTestCases: [
      { id: 'tc-12', input: '1 2 5\n11', expectedOutput: '3' },
      { id: 'tc-13', input: '2\n3', expectedOutput: '-1' },
      { id: 'tc-14', input: '1\n0', expectedOutput: '0' },
    ],
    hiddenTestCases: [
      { id: 'htc-14', input: '186 419 83 408\n6249', expectedOutput: '20' },
      { id: 'htc-15', input: '2 5 10 1\n27', expectedOutput: '4' },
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
    acceptanceRate: 0,
    likes: 31200,
    dislikes: 510,
    problemType: 'function',
    functionSignature: {
      functionName: 'trap',
      params: [{ name: 'height', type: 'int[]' }],
      returnType: 'int',
    },
    description: `### Field Scenario

A violent storm sweeps across the broken Red Dam spillway as the squad fights for footing along the flooded access trench. Kane's saboteurs shattered the outer drainage pipes, sending torrents of rainwater pouring down across rows of uneven concrete ridges whose heights are logged in \`height\`.

Sgt. Knox aims his headlamp down the dark channel where the water is already creeping over the battery pumps. "Our bilge pumps can only drain a fixed load before they burn out, Ghost-7," Knox warns over the thunder. "Calculate the exact total volume of water trapped in every pocket across these concrete walls so Captain Vance knows whether we can hold the trench or have to pull back."

### Your Task

You are given a list of non-negative integers \`height\`, where each number represents the height of a bar of width \`1\` standing side by side.

After heavy rain, water gets caught in the low gaps between taller bars. For any position \`i\`, water can sit above bar \`i\` up to the level of the **shorter** of the tallest wall to its left and the tallest wall to its right.

Return the **total units of trapped water** across the entire map.`,
    inputFormat: `Space-separated non-negative integers representing bar heights \`height\`.`,
    outputFormat: `Return a single integer: the total units of water trapped.`,
    examples: [
      {
        input: '0 1 0 2 1 0 1 3 2 1 2 1',
        output: '6',
        explanation: 'Water pools in the dips between bars of heights 1-2 (1 unit), 2-3 (4 units), and 3-2 (1 unit), totaling 6 units.',
      },
      { input: '4 2 0 3 2 5', output: '9', explanation: 'All four middle bars sit below the outer walls of height 4 and 5, trapping 2 + 4 + 1 + 2 = 9 units.' },
    ],
    constraints: ['1 <= height.length <= 2 * 10^4', '0 <= height[i] <= 10^5'],
    hints: [
      'Water above position i equals max(0, min(tallestLeft, tallestRight) - height[i]).',
      'Walk inward from both ends with two pointers while tracking the highest wall seen on each side.',
    ],
    boilerplate: {
      javascript: `/**
 * @param {number[]} height
 * @return {number}
 */
function trap(height) {
    
}
`,
      python: `class Solution:
    def trap(self, height: List[int]) -> int:
        pass
`,
      cpp: `class Solution {
public:
    int trap(vector<int>& height) {
        
    }
};
`,
      java: `class Solution {
    public int trap(int[] height) {
        
    }
}
`,
    },
    sampleTestCases: [
      { id: 'tc-15', input: '0 1 0 2 1 0 1 3 2 1 2 1', expectedOutput: '6' },
      { id: 'tc-16', input: '4 2 0 3 2 5', expectedOutput: '9' },
    ],
    hiddenTestCases: [
      { id: 'htc-16', input: '5 4 1 2', expectedOutput: '1' },
      { id: 'htc-17', input: '2 0 2', expectedOutput: '2' },
      { id: 'htc-18', input: '0 0 0 0 0', expectedOutput: '0' },
    ],
    createdAt: '2025-02-01T10:00:00Z',
  },
  {
    id: 'prob-7',
    title: '206. Reverse Linked List',
    slug: 'reverse-linked-list',
    difficulty: 'Easy',
    category: 'Data Structures',
    tags: ['Linked List', 'Recursion'],
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    acceptanceRate: 0,
    likes: 21500,
    dislikes: 410,
    problemType: 'linked_list',
    functionSignature: {
      functionName: 'reverseList',
      params: [{ name: 'head', type: 'ListNode' }],
      returnType: 'ListNode',
    },
    description: `### Field Scenario

Sparks shower down from the ceiling of the dark maintenance tunnel beneath Bunker One after Kane's shock charges blow the central radio hub. Our main fiber-optic line survived, but its one-way signal repeaters—each linked strictly forward to the next node starting from \`head\`—are still pushing emergency intelligence straight toward enemy receivers instead of back to Forward Command.

Lt. Aria clips her field tablet onto the exposed cable while Sgt. Knox stands watch at the tunnel bend. "We can't pull new wire in the dark, Ghost-7," Aria says quickly. "Flip every link in this relay chain backward so the last station becomes the new starting point and our warnings flow back to Command."

### Your Task

You are given the \`head\` node of a singly linked list where each node points forward to the next node.

Flip all the links so the list runs **completely backward**, and return the **new head** (which used to be the last node). If the list is empty, return \`null\`.

The platform builds the \`ListNode\` chain for you from the test input and checks your returned \`ListNode\` automatically.`,
    inputFormat: `Line 1: integer \`n\` (number of nodes, \`0\` for an empty list).
Line 2 (when \`n > 0\`): \`n\` space-separated node values.`,
    outputFormat: `Return the new \`head\` node of the reversed linked list.`,
    examples: [
      { input: '5\n1 2 3 4 5', output: '[5,4,3,2,1]', explanation: '1 -> 2 -> 3 -> 4 -> 5 flips around to 5 -> 4 -> 3 -> 2 -> 1.' },
      { input: '2\n1 2', output: '[2,1]', explanation: '2 now points to 1, and 1 points to null.' },
      { input: '0', output: '[]', explanation: 'An empty list stays empty (null).' },
    ],
    constraints: ['The number of nodes in the list is in the range [0, 5000].', '-5000 <= Node.val <= 5000'],
    hints: [
      'Keep track of three nodes as you step forward: prev (starts at null), curr (starts at head), and next.',
      'Save curr.next first, point curr.next back to prev, then move both prev and curr one step forward.',
    ],
    boilerplate: {
      javascript: `/**
 * Definition for singly-linked list.
 * function ListNode(val, next) {
 *     this.val = (val===undefined ? 0 : val)
 *     this.next = (next===undefined ? null : next)
 * }
 */
/**
 * @param {ListNode} head
 * @return {ListNode}
 */
function reverseList(head) {
    
}
`,
      python: `# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next
class Solution:
    def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:
        pass
`,
      cpp: `/**
 * Definition for singly-linked list.
 * struct ListNode {
 *     int val;
 *     ListNode *next;
 *     ListNode() : val(0), next(nullptr) {}
 *     ListNode(int x) : val(x), next(nullptr) {}
 *     ListNode(int x, ListNode *next) : val(x), next(next) {}
 * };
 */
class Solution {
public:
    ListNode* reverseList(ListNode* head) {
        
    }
};
`,
      java: `/**
 * Definition for singly-linked list.
 * public class ListNode {
 *     int val;
 *     ListNode next;
 *     ListNode() {}
 *     ListNode(int val) { this.val = val; }
 *     ListNode(int val, ListNode next) { this.val = val; this.next = next; }
 * }
 */
class Solution {
    public ListNode reverseList(ListNode head) {
        
    }
}
`,
    },
    sampleTestCases: [
      { id: 'tc-ll-1', input: '5\n1 2 3 4 5', expectedOutput: '[5,4,3,2,1]' },
      { id: 'tc-ll-2', input: '2\n1 2', expectedOutput: '[2,1]' },
      { id: 'tc-ll-3', input: '0', expectedOutput: '[]' },
    ],
    hiddenTestCases: [
      { id: 'htc-ll-1', input: '1\n42', expectedOutput: '[42]' },
      { id: 'htc-ll-2', input: '6\n-3 -1 0 2 8 15', expectedOutput: '[15,8,2,0,-1,-3]' },
    ],
    createdAt: '2025-02-05T10:00:00Z',
  },
  {
    id: 'prob-8',
    title: '94. Binary Tree Inorder Traversal',
    slug: 'binary-tree-inorder-traversal',
    difficulty: 'Easy',
    category: 'Data Structures',
    tags: ['Tree', 'Depth-First Search', 'Binary Tree'],
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    acceptanceRate: 0,
    likes: 13800,
    dislikes: 820,
    problemType: 'binary_tree',
    functionSignature: {
      functionName: 'inorderTraversal',
      params: [{ name: 'root', type: 'TreeNode' }],
      returnType: 'int[]',
    },
    description: `### Field Scenario

Deep inside Fortress IronCore, hums from towering black server racks vibrate through the steel grating beneath Ghost-7's boots. Ahead lies a locked ventilation maze connecting Kane's subterranean relay hubs in a clean branching layout starting at the top hub \`root\`, where each station splits into at most a left wing and a right wing.

Lt. Aria launches a palm-sized scout drone into the upper shaft and hands you the flight visor. "Our mapping unit expects every station code logged in strict left-to-right sweep order—check the whole left wing, log the station itself, then sweep the right wing," she says. "Give me the full list so we can pinpoint where Kane hid the silo override."

### Your Task

You are given the \`root\` node of a binary tree. Visit every node in **inorder** sequence and return their values in an array.

**Inorder** always follows the same 3-step rule at every node:
1. Visit the entire **left** branch first.
2. Record the **current node's** value.
3. Visit the entire **right** branch last.

The platform builds the \`TreeNode\` tree for you from the level-order test input (\`0\` means an empty tree, and \`null\` marks missing children).`,
    inputFormat: `Line 1: integer \`levels\` (tree depth; \`0\` for an empty tree).
Line 2 (when \`levels > 0\`): level-order values separated by spaces, using \`null\` for missing nodes.`,
    outputFormat: `Return an integer array of node values in Left → Root → Right order.`,
    examples: [
      { input: '3\n1 null 2 3', output: '[1,3,2]', explanation: '1 has no left child so we record 1, then go right to 2, visit 2\'s left child 3 first, then record 2.' },
      { input: '0', output: '[]', explanation: 'An empty tree has no nodes, so return [].' },
      { input: '1\n1', output: '[1]', explanation: 'Only the root node 1 exists.' },
    ],
    constraints: ['The number of nodes in the tree is in the range [0, 100].', '-100 <= Node.val <= 100'],
    hints: [
      'Write a simple helper function that visits left, adds node.val to the result list, and then visits right.',
      'You can also do it without recursion by pushing nodes onto a stack as you walk left.',
    ],
    boilerplate: {
      javascript: `/**
 * Definition for a binary tree node.
 * function TreeNode(val, left, right) {
 *     this.val = (val===undefined ? 0 : val)
 *     this.left = (left===undefined ? null : left)
 *     this.right = (right===undefined ? null : right)
 * }
 */
/**
 * @param {TreeNode} root
 * @return {number[]}
 */
function inorderTraversal(root) {
    
}
`,
      python: `# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def inorderTraversal(self, root: Optional[TreeNode]) -> List[int]:
        pass
`,
      cpp: `/**
 * Definition for a binary tree node.
 * struct TreeNode {
 *     int val;
 *     TreeNode *left;
 *     TreeNode *right;
 *     TreeNode() : val(0), left(nullptr), right(nullptr) {}
 *     TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
 *     TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}
 * };
 */
class Solution {
public:
    vector<int> inorderTraversal(TreeNode* root) {
        
    }
};
`,
      java: `/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int val;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode() {}
 *     TreeNode(int val) { this.val = val; }
 *     TreeNode(int val, TreeNode left, TreeNode right) {
 *         this.val = val;
 *         this.left = left;
 *         this.right = right;
 *     }
 * }
 */
class Solution {
    public List<Integer> inorderTraversal(TreeNode root) {
        
    }
}
`,
    },
    sampleTestCases: [
      { id: 'tc-bt-1', input: '3\n1 null 2 3', expectedOutput: '[1,3,2]' },
      { id: 'tc-bt-2', input: '0', expectedOutput: '[]' },
      { id: 'tc-bt-3', input: '1\n1', expectedOutput: '[1]' },
    ],
    hiddenTestCases: [
      { id: 'htc-bt-1', input: '3\n4 2 6 1 3 5 7', expectedOutput: '[1,2,3,4,5,6,7]' },
      { id: 'htc-bt-2', input: '3\n1 null 3 null null 6 7', expectedOutput: '[1,6,3,7]' },
    ],
    createdAt: '2025-02-08T10:00:00Z',
  },
];

export function upgradeSeedProblemsToLeetCodeFormat(): void {
  const db = getDb();
  const migrationKey = 'v2_seed_problems_leetcode_format';
  const done = db.prepare('SELECT id FROM schema_migrations WHERE id = ?').get(migrationKey);
  if (done) return;

  const upsertProb = db.prepare(`
    INSERT INTO problems (
      id, title, slug, difficulty, category, tags_json, time_limit_ms, memory_limit_mb,
      acceptance_rate, likes, dislikes, description, input_format, output_format,
      examples_json, constraints_json, hints_json, boilerplate_json,
      problem_type, function_signature_json, driver_code_json, created_by, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      title = excluded.title,
      description = excluded.description,
      input_format = excluded.input_format,
      output_format = excluded.output_format,
      examples_json = excluded.examples_json,
      constraints_json = excluded.constraints_json,
      hints_json = excluded.hints_json,
      boilerplate_json = excluded.boilerplate_json,
      problem_type = excluded.problem_type,
      function_signature_json = excluded.function_signature_json
  `);

  const delTc = db.prepare('DELETE FROM test_cases WHERE problem_id = ?');
  const insertTc = db.prepare(`
    INSERT INTO test_cases (id, problem_id, input, expected_output, explanation, is_hidden, match_any_line, order_index)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const p of SEED_PROBLEMS) {
    // Only overwrite test cases & boilerplate for built-in seed problems if not already upgraded
    const existing = db
      .prepare('SELECT id, function_signature_json FROM problems WHERE id = ?')
      .get(p.id) as { id: string; function_signature_json: string | null } | undefined;

    if (!existing || !existing.function_signature_json) {
      upsertProb.run(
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
        p.problemType,
        JSON.stringify(p.functionSignature),
        'user-admin-2',
        p.createdAt
      );

      delTc.run(p.id);
      let idx = 0;
      for (const tc of p.sampleTestCases) {
        insertTc.run(tc.id, p.id, tc.input, tc.expectedOutput, tc.explanation || null, 0, tc.matchAnyLine ? 1 : 0, idx++);
      }
      for (const htc of p.hiddenTestCases) {
        insertTc.run(htc.id, p.id, htc.input, htc.expectedOutput, null, 1, htc.matchAnyLine ? 1 : 0, idx++);
      }
    }
  }

  db.prepare('INSERT INTO schema_migrations (id, applied_at) VALUES (?, ?)').run(
    migrationKey,
    new Date().toISOString()
  );
}

export function applyBattleRatingsToSeedProblems(): void {
  const db = getDb();
  const migrationKey = 'v3_battle_ratings';
  const done = db.prepare('SELECT id FROM schema_migrations WHERE id = ?').get(migrationKey);
  if (done) return;

  const presets: Array<{ id: string; rating: number; tier: string; constraint: string | null }> = [
    { id: 'prob-1', rating: 950, tier: 'RECRUIT', constraint: '< O(n^2)' },
    { id: 'prob-2', rating: 1050, tier: 'RECRUIT', constraint: '<= O(n)' },
    { id: 'prob-3', rating: 1450, tier: 'ELITE', constraint: '< O(n^2)' },
    { id: 'prob-4', rating: 1500, tier: 'ELITE', constraint: '< O(n^2)' },
    { id: 'prob-5', rating: 1650, tier: 'ELITE', constraint: null },
    { id: 'prob-6', rating: 2050, tier: 'APEX', constraint: '< O(n^2)' },
    { id: 'prob-7', rating: 950, tier: 'RECRUIT', constraint: '<= O(n)' },
    { id: 'prob-8', rating: 1050, tier: 'RECRUIT', constraint: '<= O(n)' },
  ];

  const stmt = db.prepare(
    `UPDATE problems
     SET problem_rating = ?, battle_tier = ?, complexity_constraint = COALESCE(complexity_constraint, ?)
     WHERE id = ?`
  );
  for (const p of presets) {
    stmt.run(p.rating, p.tier, p.constraint, p.id);
  }

  db.prepare('INSERT INTO schema_migrations (id, applied_at) VALUES (?, ?)').run(
    migrationKey,
    new Date().toISOString()
  );
}

export function seedDatabaseIfEmpty(): void {
  const db = getDb();
  const userCountRow = db.prepare('SELECT COUNT(*) AS cnt FROM users').get() as { cnt: number };

  if (userCountRow.cnt === 0) {
    const users = [
      {
        id: 'user-owner',
        username: 'royale_owner',
        name: 'Royale Founder (Owner)',
        email: 'owner@coderoyale.dev',
        password: 'royale@owner2026',
        role: 'owner',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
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
        country: 'CH',
        registeredAt: '2025-06-01T00:00:00Z',
      },
    ];

    const insertUser = db.prepare(`
      INSERT INTO users (
        id, username, name, email, password_hash, role, avatar,
        rating, max_rating, contests_participated,
        solved_easy, solved_medium, solved_hard, country, is_banned, registered_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, NULL, NULL, 0, 0, 0, 0, ?, 0, ?)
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
        u.country,
        u.registeredAt
      );
    }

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
  }

  upgradeSeedProblemsToLeetCodeFormat();
  applyBattleRatingsToSeedProblems();
  seedWarfareCampaign();
  seedExpandedWarfareCampaign();
  syncWarfareCaseFiles();
  syncWarfareMapLayout();
  syncWarfareCatalogV8();
  syncWarfareIronHorizonV9();
  syncWarfareIronHorizonV10();
  syncWarfareIronHorizonV11();
  syncWarfareIronHorizonV12();
  syncWarfareIronHorizonV13();
  syncWarfareIronHorizonV14();
  syncWarfareIronHorizonV15();
  syncWarfareIronHorizonV16();
  syncWarfareIronHorizonV17(SEED_PROBLEMS);
  syncWarfareIronHorizonV18(SEED_PROBLEMS);
  syncWarfareIronHorizonV19(SEED_PROBLEMS);
  syncWarfareIronHorizonV20(SEED_PROBLEMS);
  syncWarfareIronHorizonV21(SEED_PROBLEMS);
}
