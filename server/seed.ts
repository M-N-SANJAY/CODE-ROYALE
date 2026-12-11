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
    description: `Given an array of integers \`nums\` and an integer \`target\`, return **indices of the two numbers** such that they add up to \`target\`.

You may assume that each input would have **exactly one solution**, and you may not use the same element twice.

Return the answer with the smaller index first.`,
    inputFormat: `Line 1: \`nums\` as space-separated integers (or JSON array \`[2,7,11,15]\`).
Line 2: integer \`target\`.`,
    outputFormat: `Return an integer array \`[i, j]\` of the two 0-based indices.`,
    examples: [
      {
        input: '2 7 11 15\n9',
        output: '[0,1]',
        explanation: 'Because nums[0] + nums[1] == 2 + 7 == 9, return [0, 1].',
      },
      {
        input: '3 2 4\n6',
        output: '[1,2]',
        explanation: 'Because nums[1] + nums[2] == 2 + 4 == 6, return [1, 2].',
      },
      {
        input: '3 3\n6',
        output: '[0,1]',
      },
    ],
    constraints: [
      '2 <= nums.length <= 10^4',
      '-10^9 <= nums[i] <= 10^9',
      '-10^9 <= target <= 10^9',
      'Only one valid answer exists.',
    ],
    hints: [
      'A brute force nested loop takes O(N^2). Can you reduce it to O(N)?',
      'Store each value and its index in a hash map and check if (target - nums[i]) has already been seen.',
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
    description: `Given a string \`s\` containing just the characters \`'('\`, \`')'\`, \`'{'\`, \`'}'\`, \`'['\` and \`']'\`, determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.`,
    inputFormat: `A single string \`s\`.`,
    outputFormat: `Return \`true\` if the string is valid, or \`false\` otherwise.`,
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
      'If the stack is empty at the end and no mismatch occurred, return true.',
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
    description: `Given a string \`s\`, find the length of the **longest substring** without repeating characters.`,
    inputFormat: `A single string \`s\` (may be empty or contain spaces).`,
    outputFormat: `Return an integer representing the length of the longest substring without duplicate characters.`,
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
    description: `You are given an integer array \`height\` of length \`n\`. There are \`n\` vertical lines drawn such that the two endpoints of the \`i\`-th line are \`(i, 0)\` and \`(i, height[i])\`.

Find two lines that together with the x-axis form a container, such that the container contains the most water. Return the **maximum amount of water** a container can store.

**Notice** that you may not slant the container.`,
    inputFormat: `A list of space-separated integers representing \`height\`.`,
    outputFormat: `Return a single integer representing the maximum water area.`,
    examples: [
      { input: '1 8 6 2 5 4 8 3 7', output: '49', explanation: 'Lines at index 1 (height 8) and index 8 (height 7) hold min(8, 7) * (8 - 1) = 49.' },
      { input: '1 1', output: '1' },
    ],
    constraints: ['2 <= height.length <= 10^5', '0 <= height[i] <= 10^4'],
    hints: [
      'The area between l and r is min(height[l], height[r]) * (r - l).',
      'Start with l = 0, r = n - 1 and move the pointer with the smaller height inward.',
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
    description: `You are given an integer array \`coins\` representing coins of different denominations and an integer \`amount\` representing a total amount of money.

Return the **fewest number of coins** that you need to make up that amount. If that amount of money cannot be made up by any combination of the coins, return \`-1\`.

You may assume that you have an infinite number of each kind of coin.`,
    inputFormat: `Line 1: \`coins\` as space-separated integers.
Line 2: integer \`amount\`.`,
    outputFormat: `Return the minimum number of coins, or \`-1\` if impossible.`,
    examples: [
      { input: '1 2 5\n11', output: '3', explanation: '11 = 5 + 5 + 1' },
      { input: '2\n3', output: '-1' },
      { input: '1\n0', output: '0' },
    ],
    constraints: ['1 <= coins.length <= 12', '1 <= coins[i] <= 2^31 - 1', '0 <= amount <= 10^4'],
    hints: [
      'Use bottom-up dynamic programming.',
      'Let dp[x] be the minimum coins needed for amount x: dp[x] = min(dp[x], dp[x - coin] + 1).',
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
    description: `Given \`n\` non-negative integers representing an elevation map where the width of each bar is \`1\`, compute how much water it can trap after raining.`,
    inputFormat: `Space-separated non-negative integers representing \`height\`.`,
    outputFormat: `Return total units of trapped rain water.`,
    examples: [
      {
        input: '0 1 0 2 1 0 1 3 2 1 2 1',
        output: '6',
        explanation: 'The elevation map traps 6 units of rain water.',
      },
      { input: '4 2 0 3 2 5', output: '9' },
    ],
    constraints: ['1 <= height.length <= 2 * 10^4', '0 <= height[i] <= 10^5'],
    hints: [
      'Water trapped at index i is max(0, min(maxLeft[i], maxRight[i]) - height[i]).',
      'Use two pointers from both ends to achieve O(N) time and O(1) extra space.',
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
    description: `Given the \`head\` of a singly linked list, reverse the list, and return *the reversed list*.

The platform automatically constructs the \`ListNode\` linked list from the test input and serializes your returned \`ListNode\` back for verification.`,
    inputFormat: `Line 1: integer \`n\` (number of nodes, \`0\` for an empty list).
Line 2 (when \`n > 0\`): \`n\` space-separated node values.`,
    outputFormat: `Return the head of the reversed \`ListNode\` list.`,
    examples: [
      { input: '5\n1 2 3 4 5', output: '[5,4,3,2,1]', explanation: '1 -> 2 -> 3 -> 4 -> 5 becomes 5 -> 4 -> 3 -> 2 -> 1.' },
      { input: '2\n1 2', output: '[2,1]' },
      { input: '0', output: '[]', explanation: 'Empty linked list returns null / empty list.' },
    ],
    constraints: ['The number of nodes in the list is in the range [0, 5000].', '-5000 <= Node.val <= 5000'],
    hints: [
      'Maintain three pointers: prev = null, curr = head, and next.',
      'Re-link curr.next = prev as you advance through the list.',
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
    description: `Given the \`root\` of a binary tree, return the *inorder traversal* of its nodes' values (Left → Root → Right).

The platform automatically builds the \`TreeNode\` tree from the level-order test input (supporting \`0\` levels for an empty tree and \`null\` for missing nodes).`,
    inputFormat: `Line 1: integer \`levels\` (tree depth; \`0\` for an empty tree).
Line 2 (when \`levels > 0\`): level-order traversal values separated by spaces, using \`null\` for absent nodes.`,
    outputFormat: `Return an integer array of node values in inorder sequence.`,
    examples: [
      { input: '3\n1 null 2 3', output: '[1,3,2]', explanation: 'Root is 1, right child is 2, and 2 has left child 3.' },
      { input: '0', output: '[]', explanation: 'Empty tree (0 levels).' },
      { input: '1\n1', output: '[1]' },
    ],
    constraints: ['The number of nodes in the tree is in the range [0, 100].', '-100 <= Node.val <= 100'],
    hints: [
      'Recursively traverse left subtree, visit node.val, then traverse right subtree.',
      'For an iterative solution, use an explicit stack.',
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
}
