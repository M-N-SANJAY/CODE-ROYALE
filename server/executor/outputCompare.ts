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

export function outputsMatch(actual: string, expected: string): boolean {
  return normalizeOutput(actual) === normalizeOutput(expected);
}
