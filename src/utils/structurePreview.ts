export interface LinkedListPreview {
  count: number;
  values: string[];
  isEmpty: boolean;
  isValid: boolean;
  warning?: string;
}

export interface BinaryTreePreview {
  levels: number;
  nodesByLevel: (string | null)[][];
  isEmpty: boolean;
  isValid: boolean;
  warning?: string;
}

export function formatLinkedListInput(rawValues: string): string {
  const cleaned = rawValues
    .replace(/\[|\]/g, ' ')
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (cleaned.length === 0) return '0';
  return `${cleaned.length}\n${cleaned.join(' ')}`;
}

export function parseLinkedListPreview(input: string): LinkedListPreview {
  const lines = input
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { count: 0, values: [], isEmpty: true, isValid: true };
  }

  const first = lines[0];
  if (first === '0' || first === '[]') {
    return { count: 0, values: [], isEmpty: true, isValid: true };
  }

  if (first.startsWith('[')) {
    const vals = first
      .replace(/^\[|\]$/g, '')
      .split(/[\s,]+/)
      .filter(Boolean);
    return { count: vals.length, values: vals, isEmpty: vals.length === 0, isValid: true };
  }

  const count = Number.parseInt(first, 10);
  if (!Number.isFinite(count) || count < 0) {
    return {
      count: 0,
      values: [],
      isEmpty: false,
      isValid: false,
      warning: 'Line 1 should be the node count (or 0 for empty list).',
    };
  }

  const tokens = lines
    .slice(1)
    .join(' ')
    .split(/[\s,]+/)
    .filter(Boolean);

  if (tokens.length < count) {
    return {
      count,
      values: tokens,
      isEmpty: false,
      isValid: false,
      warning: `Expected ${count} node value(s) on line 2, found ${tokens.length}.`,
    };
  }

  return {
    count,
    values: tokens.slice(0, count),
    isEmpty: count === 0,
    isValid: true,
  };
}

export function formatBinaryTreeInput(levels: number, rawTokens: string): string {
  const lvl = Math.max(0, Math.floor(levels || 0));
  if (lvl === 0) return '0';
  const tokens = rawTokens
    .replace(/\[|\]/g, ' ')
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (tokens.length === 0) return '0';
  return `${lvl}\n${tokens.join(' ')}`;
}

export function parseBinaryTreePreview(input: string): BinaryTreePreview {
  const lines = input
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0 || lines[0] === '0' || lines[0] === '[]') {
    return { levels: 0, nodesByLevel: [], isEmpty: true, isValid: true };
  }

  let levels = 0;
  let tokens: string[] = [];
  if (lines[0].startsWith('[')) {
    tokens = lines[0]
      .replace(/^\[|\]$/g, '')
      .split(/[\s,]+/)
      .filter(Boolean);
  } else {
    levels = Number.parseInt(lines[0], 10);
    if (!Number.isFinite(levels) || levels < 0) {
      return {
        levels: 0,
        nodesByLevel: [],
        isEmpty: false,
        isValid: false,
        warning: 'Line 1 should be the number of tree levels (0 for empty tree).',
      };
    }
    if (levels === 0) {
      return { levels: 0, nodesByLevel: [], isEmpty: true, isValid: true };
    }
    tokens = lines
      .slice(1)
      .join(' ')
      .split(/[\s,]+/)
      .filter(Boolean);
  }

  const isNullTok = (t: string) => t === 'null' || t === 'None' || t === 'N' || t === '#';
  if (tokens.length === 0 || isNullTok(tokens[0])) {
    return { levels: 0, nodesByLevel: [], isEmpty: true, isValid: true };
  }

  interface TNode {
    val: string;
    left: TNode | null;
    right: TNode | null;
  }

  let root: TNode | null = null;
  if (levels >= 1 && levels <= 12 && tokens.length === (1 << levels) - 1) {
    const nodes: (TNode | null)[] = tokens.map((tok) =>
      isNullTok(tok) ? null : { val: tok, left: null, right: null }
    );
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (!n) continue;
      if (2 * i + 1 < nodes.length) n.left = nodes[2 * i + 1];
      if (2 * i + 2 < nodes.length) n.right = nodes[2 * i + 2];
    }
    root = nodes[0];
  } else {
    root = { val: tokens[0], left: null, right: null };
    const q: TNode[] = [root];
    let idx = 1;
    while (q.length > 0 && idx < tokens.length) {
      const cur = q.shift()!;
      if (idx < tokens.length && !isNullTok(tokens[idx])) {
        cur.left = { val: tokens[idx], left: null, right: null };
        q.push(cur.left);
      }
      idx++;
      if (idx < tokens.length && !isNullTok(tokens[idx])) {
        cur.right = { val: tokens[idx], left: null, right: null };
        q.push(cur.right);
      }
      idx++;
    }
  }

  const nodesByLevel: (string | null)[][] = [];
  let levelQueue: (TNode | null)[] = root ? [root] : [];
  while (levelQueue.length > 0 && nodesByLevel.length < 8) {
    if (levelQueue.every((n) => n === null)) break;
    nodesByLevel.push(levelQueue.map((n) => (n ? n.val : null)));
    const next: (TNode | null)[] = [];
    for (const n of levelQueue) {
      if (n) {
        next.push(n.left);
        next.push(n.right);
      } else {
        next.push(null);
        next.push(null);
      }
    }
    levelQueue = next;
  }

  return {
    levels: levels || nodesByLevel.length,
    nodesByLevel,
    isEmpty: false,
    isValid: true,
  };
}
