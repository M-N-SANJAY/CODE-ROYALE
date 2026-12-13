import {
  ExecutionHarnessConfig,
  FunctionSignature,
  Language,
  ParamType,
  ProblemType,
  ReturnType,
} from '../types.ts';

export const RESULT_START = '__CR_RESULT_START__';
export const RESULT_END = '__CR_RESULT_END__';

function jsParamDoc(type: ParamType): string {
  switch (type) {
    case 'int':
    case 'long':
    case 'float':
      return 'number';
    case 'boolean':
      return 'boolean';
    case 'string':
      return 'string';
    case 'int[]':
      return 'number[]';
    case 'float[]':
      return 'number[]';
    case 'string[]':
      return 'string[]';
    case 'int[][]':
      return 'number[][]';
    case 'ListNode':
      return 'ListNode';
    case 'TreeNode':
      return 'TreeNode';
    case 'Node':
      return 'Node';
  }
}

function jsReturnDoc(type: ReturnType): string {
  return type === 'void' ? 'void' : jsParamDoc(type);
}

function pyTypeHint(type: ParamType | ReturnType): string {
  switch (type) {
    case 'int':
    case 'long':
      return 'int';
    case 'float':
      return 'float';
    case 'boolean':
      return 'bool';
    case 'string':
      return 'str';
    case 'int[]':
      return 'List[int]';
    case 'float[]':
      return 'List[float]';
    case 'string[]':
      return 'List[str]';
    case 'int[][]':
      return 'List[List[int]]';
    case 'ListNode':
      return 'Optional[ListNode]';
    case 'TreeNode':
      return 'Optional[TreeNode]';
    case 'Node':
      return "Optional['Node']";
    case 'void':
      return 'None';
  }
}

function javaType(type: ParamType | ReturnType): string {
  switch (type) {
    case 'int':
      return 'int';
    case 'long':
      return 'long';
    case 'float':
      return 'double';
    case 'boolean':
      return 'boolean';
    case 'string':
      return 'String';
    case 'int[]':
      return 'int[]';
    case 'float[]':
      return 'double[]';
    case 'string[]':
      return 'String[]';
    case 'int[][]':
      return 'int[][]';
    case 'ListNode':
      return 'ListNode';
    case 'TreeNode':
      return 'TreeNode';
    case 'Node':
      return 'Node';
    case 'void':
      return 'void';
  }
}

function cppType(type: ParamType | ReturnType, isParam = false): string {
  switch (type) {
    case 'int':
      return 'int';
    case 'long':
      return 'long long';
    case 'float':
      return 'double';
    case 'boolean':
      return 'bool';
    case 'string':
      return isParam ? 'string' : 'string';
    case 'int[]':
      return isParam ? 'vector<int>&' : 'vector<int>';
    case 'float[]':
      return isParam ? 'vector<double>&' : 'vector<double>';
    case 'string[]':
      return isParam ? 'vector<string>&' : 'vector<string>';
    case 'int[][]':
      return isParam ? 'vector<vector<int>>&' : 'vector<vector<int>>';
    case 'ListNode':
      return 'ListNode*';
    case 'TreeNode':
      return 'TreeNode*';
    case 'Node':
      return 'Node*';
    case 'void':
      return 'void';
  }
}

function usesListNode(sig?: FunctionSignature | null, problemType?: ProblemType): boolean {
  if (problemType === 'linked_list') return true;
  if (!sig) return false;
  return sig.returnType === 'ListNode' || sig.params.some((p) => p.type === 'ListNode');
}

function usesTreeNode(sig?: FunctionSignature | null, problemType?: ProblemType): boolean {
  if (problemType === 'binary_tree') return true;
  if (!sig) return false;
  return sig.returnType === 'TreeNode' || sig.params.some((p) => p.type === 'TreeNode');
}

function usesGraphNode(sig?: FunctionSignature | null): boolean {
  if (!sig) return false;
  return sig.returnType === 'Node' || sig.params.some((p) => p.type === 'Node');
}

export function generateStarterBoilerplate(
  problemType: ProblemType,
  sig?: FunctionSignature | null
): Record<Language, string> {
  if (problemType === 'stdio' || !sig) {
    return {
      javascript: `const fs = require('fs');\n\nfunction solve() {\n  const input = fs.readFileSync(0, 'utf8').trim();\n  // Write your solution here and print output to stdout\n}\n\nsolve();\n`,
      python: `import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your solution here and print output to stdout\n\nif __name__ == "__main__":\n    solve()\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n`,
      java: `import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n`,
    };
  }

  const hasLL = usesListNode(sig, problemType);
  const hasTree = usesTreeNode(sig, problemType);
  const hasGraphNode = usesGraphNode(sig);
  const fn = sig.functionName || 'solve';

  const jsParams = sig.params.map((p) => p.name).join(', ');
  const jsDocs = [
    ...(hasLL
      ? [
          '/**',
          ' * Definition for singly-linked list.',
          ' * function ListNode(val, next) {',
          ' *     this.val = (val===undefined ? 0 : val)',
          ' *     this.next = (next===undefined ? null : next)',
          ' * }',
          ' */',
        ]
      : []),
    ...(hasTree
      ? [
          '/**',
          ' * Definition for a binary tree node.',
          ' * function TreeNode(val, left, right) {',
          ' *     this.val = (val===undefined ? 0 : val)',
          ' *     this.left = (left===undefined ? null : left)',
          ' *     this.right = (right===undefined ? null : right)',
          ' * }',
          ' */',
        ]
      : []),
    ...(hasGraphNode
      ? [
          '/**',
          ' * Definition for a _Node.',
          ' * function Node(val, neighbors) {',
          ' *     this.val = val === undefined ? 0 : val;',
          ' *     this.neighbors = neighbors === undefined ? [] : neighbors;',
          ' * };',
          ' */',
        ]
      : []),
    '/**',
    ...sig.params.map((p) => ` * @param {${jsParamDoc(p.type)}} ${p.name}`),
    ` * @return {${jsReturnDoc(sig.returnType)}}`,
    ' */',
  ].join('\n');

  const pyHeader = [
    ...(hasLL
      ? [
          '# Definition for singly-linked list.',
          '# class ListNode:',
          '#     def __init__(self, val=0, next=None):',
          '#         self.val = val',
          '#         self.next = next',
        ]
      : []),
    ...(hasTree
      ? [
          '# Definition for a binary tree node.',
          '# class TreeNode:',
          '#     def __init__(self, val=0, left=None, right=None):',
          '#         self.val = val',
          '#         self.left = left',
          '#         self.right = right',
        ]
      : []),
    ...(hasGraphNode
      ? [
          '# Definition for a Node.',
          '# class Node:',
          '#     def __init__(self, val = 0, neighbors = None):',
          '#         self.val = val',
          '#         self.neighbors = neighbors if neighbors is not None else []',
        ]
      : []),
  ].join('\n');
  const pyArgs = ['self', ...sig.params.map((p) => `${p.name}: ${pyTypeHint(p.type)}`)].join(', ');

  const javaHeader = [
    ...(hasLL
      ? [
          '/**',
          ' * Definition for singly-linked list.',
          ' * public class ListNode {',
          ' *     int val;',
          ' *     ListNode next;',
          ' *     ListNode() {}',
          ' *     ListNode(int val) { this.val = val; }',
          ' *     ListNode(int val, ListNode next) { this.val = val; this.next = next; }',
          ' * }',
          ' */',
        ]
      : []),
    ...(hasTree
      ? [
          '/**',
          ' * Definition for a binary tree node.',
          ' * public class TreeNode {',
          ' *     int val;',
          ' *     TreeNode left;',
          ' *     TreeNode right;',
          ' *     TreeNode() {}',
          ' *     TreeNode(int val) { this.val = val; }',
          ' *     TreeNode(int val, TreeNode left, TreeNode right) {',
          ' *         this.val = val;',
          ' *         this.left = left;',
          ' *         this.right = right;',
          ' *     }',
          ' * }',
          ' */',
        ]
      : []),
    ...(hasGraphNode
      ? [
          '/*',
          '// Definition for a Node.',
          'class Node {',
          '    public int val;',
          '    public List<Node> neighbors;',
          '    public Node() {',
          '        val = 0;',
          '        neighbors = new ArrayList<Node>();',
          '    }',
          '    public Node(int _val) {',
          '        val = _val;',
          '        neighbors = new ArrayList<Node>();',
          '    }',
          '    public Node(int _val, List<Node> _neighbors) {',
          '        val = _val;',
          '        neighbors = _neighbors;',
          '    }',
          '}',
          '*/',
        ]
      : []),
  ].join('\n');
  const javaArgs = sig.params.map((p) => `${javaType(p.type)} ${p.name}`).join(', ');

  const cppHeader = [
    ...(hasLL
      ? [
          '/**',
          ' * Definition for singly-linked list.',
          ' * struct ListNode {',
          ' *     int val;',
          ' *     ListNode *next;',
          ' *     ListNode() : val(0), next(nullptr) {}',
          ' *     ListNode(int x) : val(x), next(nullptr) {}',
          ' *     ListNode(int x, ListNode *next) : val(x), next(next) {}',
          ' * };',
          ' */',
        ]
      : []),
    ...(hasTree
      ? [
          '/**',
          ' * Definition for a binary tree node.',
          ' * struct TreeNode {',
          ' *     int val;',
          ' *     TreeNode *left;',
          ' *     TreeNode *right;',
          ' *     TreeNode() : val(0), left(nullptr), right(nullptr) {}',
          ' *     TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}',
          ' *     TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}',
          ' * };',
          ' */',
        ]
      : []),
    ...(hasGraphNode
      ? [
          '/*',
          '// Definition for a Node.',
          'class Node {',
          'public:',
          '    int val;',
          '    vector<Node*> neighbors;',
          '    Node() {',
          '        val = 0;',
          '        neighbors = vector<Node*>();',
          '    }',
          '    Node(int _val) {',
          '        val = _val;',
          '        neighbors = vector<Node*>();',
          '    }',
          '    Node(int _val, vector<Node*> _neighbors) {',
          '        val = _val;',
          '        neighbors = _neighbors;',
          '    }',
          '};',
          '*/',
        ]
      : []),
  ].join('\n');
  const cppArgs = sig.params.map((p) => `${cppType(p.type, true)} ${p.name}`).join(', ');

  return {
    javascript: `${jsDocs}\nfunction ${fn}(${jsParams}) {\n    \n}\n`,
    python: `${pyHeader ? pyHeader + '\n' : ''}class Solution:\n    def ${fn}(${pyArgs}) -> ${pyTypeHint(sig.returnType)}:\n        pass\n`,
    java: `${javaHeader ? javaHeader + '\n' : ''}class Solution {\n    public ${javaType(sig.returnType)} ${fn}(${javaArgs}) {\n        \n    }\n}\n`,
    cpp: `${cppHeader ? cppHeader + '\n' : ''}class Solution {\npublic:\n    ${cppType(sig.returnType, false)} ${fn}(${cppArgs}) {\n        \n    }\n};\n`,
  };
}

function buildJsWrapper(code: string, sig: FunctionSignature, hasLL: boolean, hasTree: boolean): string {
  const llDef = hasLL
    ? `function ListNode(val, next) { this.val = (val === undefined ? 0 : val); this.next = (next === undefined ? null : next); }\n`
    : '';
  const treeDef = hasTree
    ? `function TreeNode(val, left, right) { this.val = (val === undefined ? 0 : val); this.left = (left === undefined ? null : left); this.right = (right === undefined ? null : right); }\n`
    : '';

  const singleString = sig.params.length === 1 && sig.params[0].type === 'string';

  return `${llDef}${treeDef}
${code}

;(function __crRun() {
  const fs = require('fs');
  const __raw = fs.readFileSync(0, 'utf8');
  const __lines = __raw.replace(/\\r\\n/g, '\\n').replace(/\\r/g, '\\n').split('\\n');
  while (__lines.length > 0 && __lines[__lines.length - 1] === '') __lines.pop();
  let __li = 0;
  function __nextLine() { return __li < __lines.length ? __lines[__li++] : ''; }
  function __nextNonEmpty() {
    while (__li < __lines.length && __lines[__li].trim() === '') __li++;
    return __li < __lines.length ? __lines[__li++] : '';
  }

  function __parseIntArr(s) {
    const t = (s || '').trim();
    if (!t || t === '[]') return [];
    if (t.startsWith('[')) return JSON.parse(t).map(Number);
    return t.split(/[\\s,]+/).filter(Boolean).map(Number);
  }

  function __parseFloatArr(s) {
    const t = (s || '').trim();
    if (!t || t === '[]') return [];
    if (t.startsWith('[')) return JSON.parse(t).map(Number);
    return t.split(/[\\s,]+/).filter(Boolean).map(Number);
  }

  function __parseStrArr(s) {
    const t = (s || '').trim();
    if (!t || t === '[]') return [];
    if (t.startsWith('[')) return JSON.parse(t).map(String);
    return t.split(/\\s+/).filter(Boolean);
  }

  function __parseInt2D(s) {
    const t = (s || '').trim();
    if (!t || t === '[]') return [];
    return JSON.parse(t);
  }

  function __buildLinkedList() {
    const first = __nextNonEmpty().trim();
    if (!first || first === '0' || first === '[]') return null;
    let vals = [];
    if (first.startsWith('[')) {
      vals = JSON.parse(first).map(Number);
    } else {
      const count = parseInt(first, 10);
      if (!Number.isFinite(count) || count <= 0) return null;
      const tokens = [];
      while (tokens.length < count && __li < __lines.length) {
        tokens.push(...__lines[__li++].trim().split(/[\\s,]+/).filter(Boolean));
      }
      vals = tokens.slice(0, count).map(Number);
    }
    const dummy = new ListNode(0);
    let curr = dummy;
    for (const v of vals) {
      curr.next = new ListNode(v);
      curr = curr.next;
    }
    return dummy.next;
  }

  function __buildBinaryTree() {
    const first = __nextNonEmpty().trim();
    if (!first || first === '0' || first === '[]') return null;
    let tokens = [];
    let levels = 0;
    if (first.startsWith('[')) {
      const parsed = JSON.parse(first);
      tokens = parsed.map((x) => (x === null || x === undefined ? 'null' : String(x)));
    } else {
      levels = parseInt(first, 10);
      if (!Number.isFinite(levels) || levels <= 0) return null;
      while (__li < __lines.length) {
        const line = __lines[__li++].trim();
        if (line) tokens.push(...line.split(/[\\s,]+/).filter(Boolean));
      }
    }
    if (tokens.length === 0) return null;
    const isNull = (tok) => tok === undefined || tok === 'null' || tok === 'None' || tok === 'N' || tok === '#';
    if (isNull(tokens[0])) return null;

    if (levels >= 1 && levels <= 20 && tokens.length === ((1 << levels) - 1)) {
      const nodes = tokens.map((tok) => (isNull(tok) ? null : new TreeNode(Number(tok))));
      for (let i = 0; i < nodes.length; i++) {
        if (!nodes[i]) continue;
        const l = 2 * i + 1;
        const r = 2 * i + 2;
        if (l < nodes.length) nodes[i].left = nodes[l];
        if (r < nodes.length) nodes[i].right = nodes[r];
      }
      return nodes[0];
    }

    const root = new TreeNode(Number(tokens[0]));
    const queue = [root];
    let idx = 1;
    while (queue.length > 0 && idx < tokens.length) {
      const node = queue.shift();
      if (idx < tokens.length && !isNull(tokens[idx])) {
        node.left = new TreeNode(Number(tokens[idx]));
        queue.push(node.left);
      }
      idx++;
      if (idx < tokens.length && !isNull(tokens[idx])) {
        node.right = new TreeNode(Number(tokens[idx]));
        queue.push(node.right);
      }
      idx++;
    }
    return root;
  }

  function __serializeList(head) {
    const out = [];
    const seen = new Set();
    let cur = head;
    let steps = 0;
    while (cur && steps < 10000) {
      if (seen.has(cur)) break;
      seen.add(cur);
      out.push(cur.val);
      cur = cur.next;
      steps++;
    }
    return JSON.stringify(out);
  }

  function __serializeTree(root) {
    if (!root) return '[]';
    const out = [];
    const q = [root];
    let head = 0;
    while (head < q.length && out.length < 10000) {
      const n = q[head++];
      if (n) {
        out.push(n.val);
        q.push(n.left ?? null);
        q.push(n.right ?? null);
      } else {
        out.push(null);
      }
    }
    while (out.length > 0 && out[out.length - 1] === null) out.pop();
    return JSON.stringify(out);
  }

  function __parseArg(type) {
    switch (type) {
      case 'int':
      case 'long':
        return parseInt(__nextNonEmpty(), 10);
      case 'float':
        return parseFloat(__nextNonEmpty());
      case 'boolean': {
        const s = __nextNonEmpty().trim().toLowerCase();
        return s === 'true' || s === '1';
      }
      case 'string':
        if (${singleString ? 'true' : 'false'}) {
          return __raw.replace(/\\r\\n/g, '\\n').replace(/\\r/g, '\\n').replace(/\\n$/, '');
        }
        return __nextLine();
      case 'int[]':
        return __parseIntArr(__nextLine());
      case 'float[]':
        return __parseFloatArr(__nextLine());
      case 'string[]':
        return __parseStrArr(__nextLine());
      case 'int[][]':
        return __parseInt2D(__nextNonEmpty());
      case 'ListNode':
        return __buildLinkedList();
      case 'TreeNode':
        return __buildBinaryTree();
      case 'Node':
        return null;
    }
  }

  function __serializeReturn(val, retType) {
    if (retType === 'boolean') return val ? 'true' : 'false';
    if (retType === 'int' || retType === 'long' || retType === 'float') return String(val);
    if (retType === 'string') return val == null ? '' : String(val);
    if (retType === 'ListNode') return __serializeList(val);
    if (retType === 'TreeNode') return __serializeTree(val);
    if (retType === 'float[]') {
      const items = Array.isArray(val) ? val : [];
      return '[' + items.map((x) => {
        const n = Math.abs(Number(x)) < 1e-12 ? 0 : Number(x);
        return Number.isInteger(n) ? n.toFixed(1) : String(n);
      }).join(',') + ']';
    }
    if (retType === 'int[]' || retType === 'string[]' || retType === 'int[][]') {
      return JSON.stringify(val ?? []);
    }
    return String(val ?? '');
  }

  const __types = ${JSON.stringify(sig.params.map((p) => p.type))};
  const __args = __types.map(__parseArg);
  let __fn = null;
  if (typeof Solution === 'function') {
    const __sol = new Solution();
    if (typeof __sol[${JSON.stringify(sig.functionName)}] === 'function') {
      __fn = (...a) => __sol[${JSON.stringify(sig.functionName)}](...a);
    }
  }
  if (!__fn && typeof ${sig.functionName} === 'function') {
    __fn = ${sig.functionName};
  }
  if (!__fn) {
    throw new Error('Function "${sig.functionName}" was not found. Keep the starter function signature.');
  }
  const __res = __fn(...__args);
  if (${JSON.stringify(sig.returnType)} !== 'void') {
    process.stdout.write('\\n${RESULT_START}\\n' + __serializeReturn(__res, ${JSON.stringify(sig.returnType)}) + '\\n${RESULT_END}\\n');
  }
})();
`;
}

function buildPythonWrapper(code: string, sig: FunctionSignature, hasLL: boolean, hasTree: boolean): string {
  const llDef = hasLL
    ? `class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next\n\n`
    : '';
  const treeDef = hasTree
    ? `class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val = val\n        self.left = left\n        self.right = right\n\n`
    : '';
  const singleString = sig.params.length === 1 && sig.params[0].type === 'string';

  return `import sys
import json
import math
import collections
from collections import deque, defaultdict, Counter
import heapq
import bisect
import itertools
import functools
from typing import List, Optional, Dict, Set, Tuple, Any

${llDef}${treeDef}${code}

def __cr_run():
    raw = sys.stdin.read()
    lines = raw.replace("\\r\\n", "\\n").replace("\\r", "\\n").split("\\n")
    while lines and lines[-1] == "":
        lines.pop()
    li = 0

    def next_line():
        nonlocal li
        if li < len(lines):
            val = lines[li]
            li += 1
            return val
        return ""

    def next_non_empty():
        nonlocal li
        while li < len(lines) and lines[li].strip() == "":
            li += 1
        if li < len(lines):
            val = lines[li]
            li += 1
            return val
        return ""

    def parse_int_arr(s):
        t = (s or "").strip()
        if not t or t == "[]":
            return []
        if t.startswith("["):
            return [int(x) for x in json.loads(t)]
        return [int(x) for x in t.replace(",", " ").split() if x]

    def parse_float_arr(s):
        t = (s or "").strip()
        if not t or t == "[]":
            return []
        if t.startswith("["):
            return [float(x) for x in json.loads(t)]
        return [float(x) for x in t.replace(",", " ").split() if x]

    def parse_str_arr(s):
        t = (s or "").strip()
        if not t or t == "[]":
            return []
        if t.startswith("["):
            return [str(x) for x in json.loads(t)]
        return t.split()

    def build_linked_list():
        nonlocal li
        first = next_non_empty().strip()
        if not first or first == "0" or first == "[]":
            return None
        if first.startswith("["):
            vals = [int(x) for x in json.loads(first)]
        else:
            count = int(first)
            if count <= 0:
                return None
            tokens = []
            while len(tokens) < count and li < len(lines):
                tokens.extend(lines[li].replace(",", " ").split())
                li += 1
            vals = [int(x) for x in tokens[:count]]
        dummy = ListNode(0)
        cur = dummy
        for v in vals:
            cur.next = ListNode(v)
            cur = cur.next
        return dummy.next

    def build_binary_tree():
        nonlocal li
        first = next_non_empty().strip()
        if not first or first == "0" or first == "[]":
            return None
        tokens = []
        levels = 0
        if first.startswith("["):
            parsed = json.loads(first)
            tokens = ["null" if x is None else str(x) for x in parsed]
        else:
            levels = int(first)
            if levels <= 0:
                return None
            while li < len(lines):
                line = lines[li].strip()
                li += 1
                if line:
                    tokens.extend(line.replace(",", " ").split())
        if not tokens:
            return None
        def is_null(tok):
            return tok in ("null", "None", "N", "#")
        if is_null(tokens[0]):
            return None

        if 1 <= levels <= 20 and len(tokens) == ((1 << levels) - 1):
            nodes = [None if is_null(tok) else TreeNode(int(tok)) for tok in tokens]
            for i, node in enumerate(nodes):
                if node is None:
                    continue
                l, r = 2 * i + 1, 2 * i + 2
                if l < len(nodes):
                    node.left = nodes[l]
                if r < len(nodes):
                    node.right = nodes[r]
            return nodes[0]

        root = TreeNode(int(tokens[0]))
        q = deque([root])
        idx = 1
        while q and idx < len(tokens):
            node = q.popleft()
            if idx < len(tokens) and not is_null(tokens[idx]):
                node.left = TreeNode(int(tokens[idx]))
                q.append(node.left)
            idx += 1
            if idx < len(tokens) and not is_null(tokens[idx]):
                node.right = TreeNode(int(tokens[idx]))
                q.append(node.right)
            idx += 1
        return root

    def serialize_list(head):
        out = []
        seen = set()
        cur = head
        while cur is not None and len(out) < 10000:
            if id(cur) in seen:
                break
            seen.add(id(cur))
            out.append(cur.val)
            cur = cur.next
        return json.dumps(out, separators=(",", ":"))

    def serialize_tree(root):
        if root is None:
            return "[]"
        out = []
        q = deque([root])
        while q and len(out) < 10000:
            n = q.popleft()
            if n is not None:
                out.append(n.val)
                q.append(n.left)
                q.append(n.right)
            else:
                out.append(None)
        while out and out[-1] is None:
            out.pop()
        return json.dumps(out, separators=(",", ":"))

    def parse_arg(ptype):
        if ptype in ("int", "long"):
            return int(next_non_empty())
        if ptype == "float":
            return float(next_non_empty())
        if ptype == "boolean":
            return next_non_empty().strip().lower() in ("true", "1")
        if ptype == "string":
            if ${singleString ? 'True' : 'False'}:
                s = raw.replace("\\r\\n", "\\n").replace("\\r", "\\n")
                return s[:-1] if s.endswith("\\n") else s
            return next_line()
        if ptype == "int[]":
            return parse_int_arr(next_line())
        if ptype == "float[]":
            return parse_float_arr(next_line())
        if ptype == "string[]":
            return parse_str_arr(next_line())
        if ptype == "int[][]":
            return json.loads(next_non_empty() or "[]")
        if ptype == "ListNode":
            return build_linked_list()
        if ptype == "TreeNode":
            return build_binary_tree()
        return next_line()

    def serialize_return(val, rtype):
        if rtype == "boolean":
            return "true" if val else "false"
        if rtype in ("int", "long", "float"):
            return str(val)
        if rtype == "string":
            return "" if val is None else str(val)
        if rtype == "ListNode":
            return serialize_list(val)
        if rtype == "TreeNode":
            return serialize_tree(val)
        if rtype == "float[]":
            items = [] if val is None else val
            parts = []
            for x in items:
                n = 0.0 if abs(float(x)) < 1e-12 else float(x)
                parts.append(f"{n:.1f}" if n.is_integer() else str(n))
            return "[" + ",".join(parts) + "]"
        if rtype in ("int[]", "string[]", "int[][]"):
            return json.dumps([] if val is None else val, separators=(",", ":"))
        return "" if val is None else str(val)

    ptypes = ${JSON.stringify(sig.params.map((p) => p.type))}
    args = [parse_arg(t) for t in ptypes]
    fn_name = ${JSON.stringify(sig.functionName)}
    if "Solution" in globals() and hasattr(Solution, fn_name):
        res = getattr(Solution(), fn_name)(*args)
    elif fn_name in globals() and callable(globals()[fn_name]):
        res = globals()[fn_name](*args)
    else:
        raise RuntimeError(f"Function '{fn_name}' was not found. Keep the starter Solution method signature.")

    if ${JSON.stringify(sig.returnType)} != "void":
        sys.stdout.write("\\n${RESULT_START}\\n" + serialize_return(res, ${JSON.stringify(sig.returnType)}) + "\\n${RESULT_END}\\n")

if __name__ == "__main__":
    __cr_run()
`;
}

function buildJavaWrapper(code: string, sig: FunctionSignature, hasLL: boolean, hasTree: boolean): string {
  const sanitizedUserCode = code.replace(/public\s+class\s+Solution\b/g, 'class Solution');
  const llClass = hasLL
    ? `class ListNode {
    int val;
    ListNode next;
    ListNode() {}
    ListNode(int val) { this.val = val; }
    ListNode(int val, ListNode next) { this.val = val; this.next = next; }
}\n`
    : '';
  const treeClass = hasTree
    ? `class TreeNode {
    int val;
    TreeNode left;
    TreeNode right;
    TreeNode() {}
    TreeNode(int val) { this.val = val; }
    TreeNode(int val, TreeNode left, TreeNode right) {
        this.val = val;
        this.left = left;
        this.right = right;
    }
}\n`
    : '';

  const singleString = sig.params.length === 1 && sig.params[0].type === 'string';
  const argReads = sig.params
    .map((p, idx) => {
      switch (p.type) {
        case 'int':
          return `int arg${idx} = Integer.parseInt(nextNonEmpty().trim());`;
        case 'long':
          return `long arg${idx} = Long.parseLong(nextNonEmpty().trim());`;
        case 'float':
          return `double arg${idx} = Double.parseDouble(nextNonEmpty().trim());`;
        case 'boolean':
          return `boolean arg${idx} = nextNonEmpty().trim().equalsIgnoreCase("true") || nextNonEmpty.equals("1");`;
        case 'string':
          return singleString
            ? `String arg${idx} = rawNorm.endsWith("\\n") ? rawNorm.substring(0, rawNorm.length() - 1) : rawNorm;`
            : `String arg${idx} = nextLine();`;
        case 'int[]':
          return `int[] arg${idx} = parseIntArray(nextLine());`;
        case 'float[]':
          return `double[] arg${idx} = parseDoubleArray(nextLine());`;
        case 'string[]':
          return `String[] arg${idx} = parseStrArray(nextLine());`;
        case 'int[][]':
          return `int[][] arg${idx} = parseInt2D(nextNonEmpty());`;
        case 'ListNode':
          return `ListNode arg${idx} = buildLinkedList();`;
        case 'TreeNode':
          return `TreeNode arg${idx} = buildBinaryTree();`;
        case 'Node':
          return `Node arg${idx} = null;`;
      }
    })
    .join('\n        ');

  // Fix boolean check cleanly
  const fixedArgReads = argReads.replace(
    /nextNonEmpty\.equals\("1"\)/g,
    'false'
  );
  const callArgs = sig.params.map((_, idx) => `arg${idx}`).join(', ');
  const isVoid = sig.returnType === 'void';
  const callStmt = isVoid
    ? `sol.${sig.functionName}(${callArgs});`
    : `${javaType(sig.returnType)} res = sol.${sig.functionName}(${callArgs});\n        System.out.print("\\n${RESULT_START}\\n" + serializeOutput(res) + "\\n${RESULT_END}\\n");`;

  return `import java.util.*;
import java.io.*;
import java.math.*;

${llClass}${treeClass}
${sanitizedUserCode}

public class Main {
    static List<String> lines = new ArrayList<>();
    static int li = 0;

    static String nextLine() {
        return li < lines.size() ? lines.get(li++) : "";
    }

    static String nextNonEmpty() {
        while (li < lines.size() && lines.get(li).trim().isEmpty()) li++;
        return li < lines.size() ? lines.get(li++) : "";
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

    static double[] parseDoubleArray(String s) {
        String t = s == null ? "" : s.trim();
        if (t.isEmpty() || t.equals("[]")) return new double[0];
        t = t.replace("[", "").replace("]", "").replace(",", " ").trim();
        if (t.isEmpty()) return new double[0];
        String[] parts = t.split("\\\\s+");
        double[] res = new double[parts.length];
        for (int i = 0; i < parts.length; i++) res[i] = Double.parseDouble(parts[i]);
        return res;
    }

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

    static int[][] parseInt2D(String s) {
        String t = s == null ? "" : s.trim();
        if (t.isEmpty() || t.equals("[]")) return new int[0][0];
        t = t.substring(1, t.length() - 1).trim();
        if (t.isEmpty()) return new int[0][0];
        List<int[]> rows = new ArrayList<>();
        int depth = 0, start = -1;
        for (int i = 0; i < t.length(); i++) {
            char c = t.charAt(i);
            if (c == '[') {
                if (depth == 0) start = i;
                depth++;
            } else if (c == ']') {
                depth--;
                if (depth == 0 && start >= 0) {
                    rows.add(parseIntArray(t.substring(start, i + 1)));
                    start = -1;
                }
            }
        }
        return rows.toArray(new int[0][]);
    }

    ${hasLL ? `static ListNode buildLinkedList() {
        String first = nextNonEmpty().trim();
        if (first.isEmpty() || first.equals("0") || first.equals("[]")) return null;
        List<Integer> vals = new ArrayList<>();
        if (first.startsWith("[")) {
            for (int v : parseIntArray(first)) vals.add(v);
        } else {
            int count = Integer.parseInt(first);
            if (count <= 0) return null;
            while (vals.size() < count && li < lines.size()) {
                for (String tok : lines.get(li++).replace(",", " ").trim().split("\\\\s+")) {
                    if (!tok.isEmpty() && vals.size() < count) vals.add(Integer.parseInt(tok));
                }
            }
        }
        ListNode dummy = new ListNode(0), cur = dummy;
        for (int v : vals) {
            cur.next = new ListNode(v);
            cur = cur.next;
        }
        return dummy.next;
    }

    static String serializeOutput(ListNode head) {
        StringBuilder sb = new StringBuilder("[");
        Set<ListNode> seen = Collections.newSetFromMap(new IdentityHashMap<>());
        ListNode cur = head;
        int steps = 0;
        while (cur != null && steps < 10000) {
            if (!seen.add(cur)) break;
            if (steps > 0) sb.append(",");
            sb.append(cur.val);
            cur = cur.next;
            steps++;
        }
        sb.append("]");
        return sb.toString();
    }` : ''}

    ${hasTree ? `static boolean isNullTok(String tok) {
        return tok == null || tok.equals("null") || tok.equals("None") || tok.equals("N") || tok.equals("#");
    }

    static TreeNode buildBinaryTree() {
        String first = nextNonEmpty().trim();
        if (first.isEmpty() || first.equals("0") || first.equals("[]")) return null;
        List<String> tokens = new ArrayList<>();
        int levels = 0;
        if (first.startsWith("[")) {
            String inner = first.substring(1, first.length() - 1).trim();
            if (!inner.isEmpty()) {
                for (String p : inner.split(",")) tokens.add(p.trim());
            }
        } else {
            levels = Integer.parseInt(first);
            if (levels <= 0) return null;
            while (li < lines.size()) {
                String line = lines.get(li++).replace(",", " ").trim();
                if (!line.isEmpty()) {
                    for (String tok : line.split("\\\\s+")) {
                        if (!tok.isEmpty()) tokens.add(tok);
                    }
                }
            }
        }
        if (tokens.isEmpty() || isNullTok(tokens.get(0))) return null;
        if (levels >= 1 && levels <= 20 && tokens.size() == ((1 << levels) - 1)) {
            TreeNode[] nodes = new TreeNode[tokens.size()];
            for (int i = 0; i < tokens.size(); i++) {
                if (!isNullTok(tokens.get(i))) nodes[i] = new TreeNode(Integer.parseInt(tokens.get(i)));
            }
            for (int i = 0; i < nodes.length; i++) {
                if (nodes[i] == null) continue;
                int l = 2 * i + 1, r = 2 * i + 2;
                if (l < nodes.length) nodes[i].left = nodes[l];
                if (r < nodes.length) nodes[i].right = nodes[r];
            }
            return nodes[0];
        }
        TreeNode root = new TreeNode(Integer.parseInt(tokens.get(0)));
        Queue<TreeNode> q = new LinkedList<>();
        q.add(root);
        int idx = 1;
        while (!q.isEmpty() && idx < tokens.size()) {
            TreeNode node = q.poll();
            if (idx < tokens.size() && !isNullTok(tokens.get(idx))) {
                node.left = new TreeNode(Integer.parseInt(tokens.get(idx)));
                q.add(node.left);
            }
            idx++;
            if (idx < tokens.size() && !isNullTok(tokens.get(idx))) {
                node.right = new TreeNode(Integer.parseInt(tokens.get(idx)));
                q.add(node.right);
            }
            idx++;
        }
        return root;
    }

    static String serializeOutput(TreeNode root) {
        if (root == null) return "[]";
        List<String> out = new ArrayList<>();
        Queue<TreeNode> q = new LinkedList<>();
        q.add(root);
        while (!q.isEmpty() && out.size() < 10000) {
            TreeNode n = q.poll();
            if (n != null) {
                out.add(String.valueOf(n.val));
                q.add(n.left);
                q.add(n.right);
            } else {
                out.add("null");
            }
        }
        while (!out.isEmpty() && out.get(out.size() - 1).equals("null")) out.remove(out.size() - 1);
        return "[" + String.join(",", out) + "]";
    }` : ''}

    static String serializeOutput(int v) { return String.valueOf(v); }
    static String serializeOutput(long v) { return String.valueOf(v); }
    static String serializeOutput(double v) { return String.valueOf(v); }
    static String serializeOutput(boolean v) { return v ? "true" : "false"; }
    static String serializeOutput(String v) { return v == null ? "" : v; }
    static String serializeOutput(int[] arr) {
        if (arr == null) return "[]";
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < arr.length; i++) {
            if (i > 0) sb.append(",");
            sb.append(arr[i]);
        }
        sb.append("]");
        return sb.toString();
    }
    static String fmtDouble(double x) {
        double n = Math.abs(x) < 1e-12 ? 0.0 : x;
        if (n == Math.rint(n) && Math.abs(n) < 1e15) {
            return String.format(java.util.Locale.US, "%.1f", n);
        }
        return String.valueOf(n);
    }
    static String serializeOutput(double[] arr) {
        if (arr == null) return "[]";
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < arr.length; i++) {
            if (i > 0) sb.append(",");
            sb.append(fmtDouble(arr[i]));
        }
        sb.append("]");
        return sb.toString();
    }
    static String serializeOutput(int[][] mat) {
        if (mat == null) return "[]";
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < mat.length; i++) {
            if (i > 0) sb.append(",");
            sb.append(serializeOutput(mat[i]));
        }
        sb.append("]");
        return sb.toString();
    }
    static String serializeOutput(String[] arr) {
        if (arr == null) return "[]";
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < arr.length; i++) {
            if (i > 0) sb.append(",");
            sb.append("\\"").append(arr[i].replace("\\"", "\\\\\\"")).append("\\"");
        }
        sb.append("]");
        return sb.toString();
    }
    static String serializeOutput(List<?> list) {
        if (list == null) return "[]";
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < list.size(); i++) {
            if (i > 0) sb.append(",");
            Object item = list.get(i);
            if (item instanceof List<?>) sb.append(serializeOutput((List<?>) item));
            else if (item instanceof String) sb.append("\\"").append(item).append("\\"");
            else sb.append(String.valueOf(item));
        }
        sb.append("]");
        return sb.toString();
    }

    public static void main(String[] args) throws Exception {
        byte[] allBytes = System.in.readAllBytes();
        String raw = new String(allBytes, "UTF-8");
        String rawNorm = raw.replace("\\r\\n", "\\n").replace("\\r", "\\n");
        String[] split = rawNorm.split("\\n", -1);
        for (String s : split) lines.add(s);
        while (!lines.isEmpty() && lines.get(lines.size() - 1).isEmpty()) {
            lines.remove(lines.size() - 1);
        }

        ${fixedArgReads}
        Solution sol = new Solution();
        ${callStmt}
    }
}
`;
}

function buildCppWrapper(code: string, sig: FunctionSignature, hasLL: boolean, hasTree: boolean): string {
  const llStruct = hasLL
    ? `struct ListNode {
    int val;
    ListNode *next;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int x) : val(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : val(x), next(next) {}
};\n`
    : '';
  const treeStruct = hasTree
    ? `struct TreeNode {
    int val;
    TreeNode *left;
    TreeNode *right;
    TreeNode() : val(0), left(nullptr), right(nullptr) {}
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
    TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}
};\n`
    : '';

  const singleString = sig.params.length === 1 && sig.params[0].type === 'string';
  const argReads = sig.params
    .map((p, idx) => {
      switch (p.type) {
        case 'int':
          return `int arg${idx} = stoi(__crNextNonEmpty());`;
        case 'long':
          return `long long arg${idx} = stoll(__crNextNonEmpty());`;
        case 'float':
          return `double arg${idx} = stod(__crNextNonEmpty());`;
        case 'boolean':
          return `string __b${idx} = __crNextNonEmpty(); bool arg${idx} = (__b${idx} == "true" || __b${idx} == "1");`;
        case 'string':
          return singleString
            ? `string arg${idx} = __crRawNorm; if (!arg${idx}.empty() && arg${idx}.back() == '\\n') arg${idx}.pop_back();`
            : `string arg${idx} = __crNextLine();`;
        case 'int[]':
          return `vector<int> arg${idx} = __crParseIntArr(__crNextLine());`;
        case 'float[]':
          return `vector<double> arg${idx} = __crParseDoubleArr(__crNextLine());`;
        case 'string[]':
          return `vector<string> arg${idx} = __crParseStrArr(__crNextLine());`;
        case 'int[][]':
          return `vector<vector<int>> arg${idx} = __crParseInt2D(__crNextNonEmpty());`;
        case 'ListNode':
          return `ListNode* arg${idx} = __crBuildList();`;
        case 'TreeNode':
          return `TreeNode* arg${idx} = __crBuildTree();`;
        case 'Node':
          return `Node* arg${idx} = nullptr;`;
      }
    })
    .join('\n    ');

  const callArgs = sig.params.map((_, idx) => `arg${idx}`).join(', ');
  const isVoid = sig.returnType === 'void';
  const callStmt = isVoid
    ? `__sol.${sig.functionName}(${callArgs});`
    : `auto __res = __sol.${sig.functionName}(${callArgs});\n    cout << "\\n${RESULT_START}\\n" << __crSerialize(__res) << "\\n${RESULT_END}\\n";`;

  return `#include <iostream>
#include <vector>
#include <string>
#include <sstream>
#include <unordered_map>
#include <unordered_set>
#include <map>
#include <set>
#include <queue>
#include <stack>
#include <algorithm>
#include <numeric>
#include <cmath>
#include <iomanip>
#include <climits>
using namespace std;

${llStruct}${treeStruct}
${code}

static vector<string> __crLines;
static size_t __crLi = 0;

static string __crTrim(const string& s) {
    size_t a = s.find_first_not_of(" \\t\\r\\n");
    if (a == string::npos) return "";
    size_t b = s.find_last_not_of(" \\t\\r\\n");
    return s.substr(a, b - a + 1);
}

static string __crNextLine() {
    if (__crLi < __crLines.size()) return __crLines[__crLi++];
    return "";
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

static vector<double> __crParseDoubleArr(string s) {
    for (char& c : s) {
        if (c == '[' || c == ']' || c == ',') c = ' ';
    }
    stringstream ss(s);
    vector<double> res;
    double x;
    while (ss >> x) res.push_back(x);
    return res;
}

static vector<string> __crParseStrArr(string s) {
    string t = __crTrim(s);
    if (t.empty() || t == "[]") return {};
    if (t.front() == '[') {
        t = t.substr(1, t.size() - 2);
        for (char& c : t) if (c == ',' || c == '"') c = ' ';
    }
    stringstream ss(t);
    vector<string> res;
    string x;
    while (ss >> x) res.push_back(x);
    return res;
}

static vector<vector<int>> __crParseInt2D(const string& s) {
    string t = __crTrim(s);
    if (t.size() < 2) return {};
    t = t.substr(1, t.size() - 2);
    vector<vector<int>> res;
    int depth = 0, start = -1;
    for (int i = 0; i < (int)t.size(); i++) {
        if (t[i] == '[') { if (depth == 0) start = i; depth++; }
        else if (t[i] == ']') {
            depth--;
            if (depth == 0 && start >= 0) {
                res.push_back(__crParseIntArr(t.substr(start, i - start + 1)));
                start = -1;
            }
        }
    }
    return res;
}

${hasLL ? `static ListNode* __crBuildList() {
    string first = __crNextNonEmpty();
    if (first.empty() || first == "0" || first == "[]") return nullptr;
    vector<int> vals;
    if (first.front() == '[') {
        vals = __crParseIntArr(first);
    } else {
        int count = stoi(first);
        if (count <= 0) return nullptr;
        while ((int)vals.size() < count && __crLi < __crLines.size()) {
            vector<int> chunk = __crParseIntArr(__crLines[__crLi++]);
            for (int v : chunk) if ((int)vals.size() < count) vals.push_back(v);
        }
    }
    ListNode dummy(0);
    ListNode* cur = &dummy;
    for (int v : vals) {
        cur->next = new ListNode(v);
        cur = cur->next;
    }
    return dummy.next;
}

static string __crSerialize(ListNode* head) {
    string out = "[";
    unordered_set<ListNode*> seen;
    int steps = 0;
    while (head && steps < 10000) {
        if (seen.count(head)) break;
        seen.insert(head);
        if (steps > 0) out += ",";
        out += to_string(head->val);
        head = head->next;
        steps++;
    }
    out += "]";
    return out;
}` : ''}

${hasTree ? `static bool __crIsNullTok(const string& tok) {
    return tok == "null" || tok == "None" || tok == "N" || tok == "#";
}

static TreeNode* __crBuildTree() {
    string first = __crNextNonEmpty();
    if (first.empty() || first == "0" || first == "[]") return nullptr;
    vector<string> tokens;
    int levels = 0;
    if (first.front() == '[') {
        string inner = first.substr(1, first.size() - 2);
        for (char& c : inner) if (c == ',') c = ' ';
        stringstream ss(inner);
        string tok;
        while (ss >> tok) tokens.push_back(tok);
    } else {
        levels = stoi(first);
        if (levels <= 0) return nullptr;
        while (__crLi < __crLines.size()) {
            string line = __crLines[__crLi++];
            for (char& c : line) if (c == ',') c = ' ';
            stringstream ss(line);
            string tok;
            while (ss >> tok) tokens.push_back(tok);
        }
    }
    if (tokens.empty() || __crIsNullTok(tokens[0])) return nullptr;
    if (levels >= 1 && levels <= 20 && (int)tokens.size() == ((1 << levels) - 1)) {
        vector<TreeNode*> nodes(tokens.size(), nullptr);
        for (size_t i = 0; i < tokens.size(); i++) {
            if (!__crIsNullTok(tokens[i])) nodes[i] = new TreeNode(stoi(tokens[i]));
        }
        for (size_t i = 0; i < nodes.size(); i++) {
            if (!nodes[i]) continue;
            size_t l = 2 * i + 1, r = 2 * i + 2;
            if (l < nodes.size()) nodes[i]->left = nodes[l];
            if (r < nodes.size()) nodes[i]->right = nodes[r];
        }
        return nodes[0];
    }
    TreeNode* root = new TreeNode(stoi(tokens[0]));
    queue<TreeNode*> q;
    q.push(root);
    size_t idx = 1;
    while (!q.empty() && idx < tokens.size()) {
        TreeNode* n = q.front();
        q.pop();
        if (idx < tokens.size() && !__crIsNullTok(tokens[idx])) {
            n->left = new TreeNode(stoi(tokens[idx]));
            q.push(n->left);
        }
        idx++;
        if (idx < tokens.size() && !__crIsNullTok(tokens[idx])) {
            n->right = new TreeNode(stoi(tokens[idx]));
            q.push(n->right);
        }
        idx++;
    }
    return root;
}

static string __crSerialize(TreeNode* root) {
    if (!root) return "[]";
    vector<string> out;
    queue<TreeNode*> q;
    q.push(root);
    while (!q.empty() && out.size() < 10000) {
        TreeNode* n = q.front();
        q.pop();
        if (n) {
            out.push_back(to_string(n->val));
            q.push(n->left);
            q.push(n->right);
        } else {
            out.push_back("null");
        }
    }
    while (!out.empty() && out.back() == "null") out.pop_back();
    string res = "[";
    for (size_t i = 0; i < out.size(); i++) {
        if (i > 0) res += ",";
        res += out[i];
    }
    res += "]";
    return res;
}` : ''}

static string __crSerialize(int v) { return to_string(v); }
static string __crSerialize(long long v) { return to_string(v); }
static string __crSerialize(double v) { ostringstream oss; oss << v; return oss.str(); }
static string __crSerialize(bool v) { return v ? "true" : "false"; }
static string __crSerialize(const string& v) { return v; }
static string __crSerialize(const vector<int>& v) {
    string s = "[";
    for (size_t i = 0; i < v.size(); i++) {
        if (i > 0) s += ",";
        s += to_string(v[i]);
    }
    return s + "]";
}
static string __crFmtDouble(double x) {
    if (fabs(x) < 1e-12) x = 0.0;
    ostringstream oss;
    if (fabs(x - round(x)) < 1e-12 && fabs(x) < 1e15) {
        oss << fixed << setprecision(1) << x;
    } else {
        oss << x;
    }
    return oss.str();
}
static string __crSerialize(const vector<double>& v) {
    string s = "[";
    for (size_t i = 0; i < v.size(); i++) {
        if (i > 0) s += ",";
        s += __crFmtDouble(v[i]);
    }
    return s + "]";
}
static string __crSerialize(const vector<vector<int>>& v) {
    string s = "[";
    for (size_t i = 0; i < v.size(); i++) {
        if (i > 0) s += ",";
        s += __crSerialize(v[i]);
    }
    return s + "]";
}
static string __crSerialize(const vector<string>& v) {
    string s = "[";
    for (size_t i = 0; i < v.size(); i++) {
        if (i > 0) s += ",";
        s += "\\"" + v[i] + "\\"";
    }
    return s + "]";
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

    ${argReads}
    Solution __sol;
    ${callStmt}
    return 0;
}
`;
}

export function wrapUserCode(params: {
  language: Language;
  code: string;
  harness?: ExecutionHarnessConfig;
}): { wrappedCode: string; usesSentinel: boolean } {
  const { language, code, harness } = params;
  if (!harness || harness.problemType === 'stdio' || !harness.functionSignature) {
    return { wrappedCode: code, usesSentinel: false };
  }

  const customDriver = harness.driverCode?.[language];
  if (customDriver && customDriver.includes('{{USER_CODE}}')) {
    const preparedCode =
      language === 'java' ? code.replace(/public\s+class\s+(?!Main\b)([A-Za-z_]\w*)\b/g, 'class $1') : code;
    return {
      wrappedCode: customDriver.replace('{{USER_CODE}}', preparedCode),
      usesSentinel: customDriver.includes(RESULT_START),
    };
  }

  const sig = harness.functionSignature;
  const hasLL = usesListNode(sig, harness.problemType);
  const hasTree = usesTreeNode(sig, harness.problemType);
  const usesSentinel = sig.returnType !== 'void';

  if (language === 'javascript') {
    return { wrappedCode: buildJsWrapper(code, sig, hasLL, hasTree), usesSentinel };
  }
  if (language === 'python') {
    return { wrappedCode: buildPythonWrapper(code, sig, hasLL, hasTree), usesSentinel };
  }
  if (language === 'java') {
    return { wrappedCode: buildJavaWrapper(code, sig, hasLL, hasTree), usesSentinel };
  }
  return { wrappedCode: buildCppWrapper(code, sig, hasLL, hasTree), usesSentinel };
}

export function extractHarnessOutput(
  rawStdout: string,
  usesSentinel: boolean
): { actualOutput: string; userStdout: string } {
  if (!usesSentinel) {
    return { actualOutput: rawStdout, userStdout: '' };
  }

  const startIdx = rawStdout.indexOf(RESULT_START);
  const endIdx = rawStdout.indexOf(RESULT_END);
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    const userStdout = rawStdout.slice(0, startIdx).replace(/\n$/, '');
    const actualOutput = rawStdout
      .slice(startIdx + RESULT_START.length, endIdx)
      .replace(/^\r?\n/, '')
      .replace(/\r?\n$/, '');
    return { actualOutput, userStdout };
  }

  return { actualOutput: rawStdout, userStdout: '' };
}
