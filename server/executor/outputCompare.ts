import { ReturnType } from '../types.ts';

/**
 * Normalizes program output for competitive programming comparison:
 * - Converts CRLF / CR line endings to LF
 * - Trims trailing whitespace (spaces/tabs) on each line
 * - Strips trailing blank lines at EOF
 */
export function normalizeOutput(text: string): string {
  if (!text) return '';
  const lines = text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/g, ''));

  while (lines.length > 0 && lines[lines.length - 1] === '') {
    lines.pop();
  }

  return lines.join('\n');
}

function canonicalizeSequence(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed || trimmed === '[]' || trimmed.toLowerCase() === 'null' || trimmed.toLowerCase() === 'none') {
    return '[]';
  }
  const stripped = trimmed.replace(/^\[/, '').replace(/\]$/, '').trim();
  if (!stripped) return '[]';
  const tokens = stripped
    .split(/[\s,]+/)
    .filter(Boolean)
    .map((t) => (t === 'None' ? 'null' : t));
  return `[${tokens.join(',')}]`;
}

function singleMatch(actual: string, expected: string, returnType?: ReturnType): boolean {
  const normA = normalizeOutput(actual);
  const normE = normalizeOutput(expected);
  if (normA === normE) return true;

  if (returnType === 'int[]' || returnType === 'ListNode' || returnType === 'TreeNode') {
    const canA = canonicalizeSequence(normA);
    const canE = canonicalizeSequence(normE);
    if (canA !== null && canE !== null && canA === canE) return true;
  }

  return false;
}

export function outputsMatch(
  actual: string,
  expected: string,
  options?: { matchAnyLine?: boolean; returnType?: ReturnType }
): boolean {
  if (options?.matchAnyLine) {
    const normActual = normalizeOutput(actual).trim();
    const candidateLines = expected
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    if (candidateLines.length === 0) {
      return normActual === '';
    }

    return candidateLines.some((candidate) => singleMatch(normActual, candidate, options.returnType));
  }

  return singleMatch(actual, expected, options?.returnType);
}
