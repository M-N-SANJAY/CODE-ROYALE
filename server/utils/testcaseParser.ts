import path from 'node:path';
import AdmZip from 'adm-zip';

export interface ParsedTestCasePair {
  input: string;
  expectedOutput: string;
  sourceName: string;
}

export interface ParseTestCasesResult {
  testCases: ParsedTestCasePair[];
  warnings: string[];
}

interface RawEntry {
  fullPath: string;
  content: string;
}

function classifyFile(filePath: string): { kind: 'in' | 'out'; key: string } | null {
  const normalized = filePath.replace(/\\/g, '/');
  const parts = normalized.split('/').filter(Boolean);
  const fileName = parts[parts.length - 1] || '';

  // Ignore macOS metadata & hidden files
  if (parts.some((p) => p === '__MACOSX' || p.startsWith('.'))) {
    return null;
  }

  const ext = path.extname(fileName).toLowerCase();
  const base = path.basename(fileName, ext).toLowerCase();
  const parentDir = (parts[parts.length - 2] || '').toLowerCase();

  const normalizeKey = (raw: string) => {
    const cleaned = raw
      .replace(/^(input|output|in|out|test|case)[_-]?/i, '')
      .replace(/[_-]?(input|output|in|out)$/i, '');
    return cleaned || raw.toLowerCase();
  };

  if (ext === '.in') {
    return { kind: 'in', key: normalizeKey(base) };
  }
  if (ext === '.out' || ext === '.ans') {
    return { kind: 'out', key: normalizeKey(base) };
  }

  if (ext === '.txt') {
    if (/^(input|in)([_-]?\d+|[_-]?.*)?$/i.test(base) || parentDir === 'input' || parentDir === 'inputs' || parentDir === 'in') {
      return { kind: 'in', key: normalizeKey(base) };
    }
    if (/^(output|out|ans)([_-]?\d+|[_-]?.*)?$/i.test(base) || parentDir === 'output' || parentDir === 'outputs' || parentDir === 'out') {
      return { kind: 'out', key: normalizeKey(base) };
    }
    if (/^.*[_-]in$/i.test(base)) {
      return { kind: 'in', key: normalizeKey(base) };
    }
    if (/^.*[_-]out$/i.test(base)) {
      return { kind: 'out', key: normalizeKey(base) };
    }
  }

  return null;
}

function pairEntries(entries: RawEntry[]): ParseTestCasesResult {
  const inputs = new Map<string, { content: string; name: string }>();
  const outputs = new Map<string, { content: string; name: string }>();
  const warnings: string[] = [];

  for (const entry of entries) {
    const classified = classifyFile(entry.fullPath);
    if (!classified) {
      warnings.push(`Skipped unrecognized file "${entry.fullPath}". Use .in/.out/.ans or input*.txt / output*.txt.`);
      continue;
    }

    const content = entry.content.replace(/\r\n/g, '\n');
    if (classified.kind === 'in') {
      inputs.set(classified.key, { content, name: entry.fullPath });
    } else {
      outputs.set(classified.key, { content, name: entry.fullPath });
    }
  }

  const allKeys = Array.from(new Set([...inputs.keys(), ...outputs.keys()])).sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })
  );

  const testCases: ParsedTestCasePair[] = [];
  for (const key of allKeys) {
    const inp = inputs.get(key);
    const out = outputs.get(key);
    if (!inp) {
      warnings.push(`Missing input file for output "${out?.name}" (key "${key}").`);
      continue;
    }
    if (!out) {
      warnings.push(`Missing output file for input "${inp.name}" (key "${key}").`);
      continue;
    }
    testCases.push({
      input: inp.content.trimEnd(),
      expectedOutput: out.content.trimEnd(),
      sourceName: `${path.basename(inp.name)} / ${path.basename(out.name)}`,
    });
  }

  return { testCases, warnings };
}

export function parseUploadedTestCaseFiles(
  files: Array<{ originalname: string; buffer: Buffer }>
): ParseTestCasesResult {
  const entries: RawEntry[] = [];
  const warnings: string[] = [];

  for (const file of files) {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext === '.zip') {
      try {
        const zip = new AdmZip(file.buffer);
        for (const zipEntry of zip.getEntries()) {
          if (zipEntry.isDirectory) continue;
          entries.push({
            fullPath: zipEntry.entryName,
            content: zipEntry.getData().toString('utf8'),
          });
        }
      } catch (err) {
        warnings.push(`Failed to extract "${file.originalname}": ${(err as Error).message}`);
      }
    } else {
      entries.push({
        fullPath: file.originalname,
        content: file.buffer.toString('utf8'),
      });
    }
  }

  const paired = pairEntries(entries);
  return {
    testCases: paired.testCases,
    warnings: [...warnings, ...paired.warnings],
  };
}
