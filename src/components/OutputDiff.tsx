import React from 'react';

interface OutputDiffProps {
  expected: string;
  actual: string;
}

function splitLinesNormalized(s: string): string[] {
  return s.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
}

export const OutputDiff: React.FC<OutputDiffProps> = ({ expected, actual }) => {
  const expLines = splitLinesNormalized(expected);
  const actLines = splitLinesNormalized(actual);
  const maxLen = Math.max(expLines.length, actLines.length);

  return (
    <div
      style={{
        border: '1px solid var(--border-medium)',
        borderRadius: '8px',
        overflow: 'hidden',
        background: 'var(--bg-code)',
        fontFamily: 'var(--font-mono)',
        fontSize: '12px',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '40px 1fr 1fr',
          borderBottom: '1px solid var(--border-subtle)',
          background: 'var(--bg-tertiary)',
          color: 'var(--text-muted)',
          fontSize: '11px',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.4px',
        }}
      >
        <div style={{ padding: '6px 8px', textAlign: 'center', borderRight: '1px solid var(--border-subtle)' }}>#</div>
        <div style={{ padding: '6px 10px', borderRight: '1px solid var(--border-subtle)', color: 'var(--verdict-wa)' }}>
          Your Output
        </div>
        <div style={{ padding: '6px 10px', color: 'var(--verdict-ac)' }}>Expected Output</div>
      </div>

      {Array.from({ length: maxLen }).map((_, idx) => {
        const actLine = actLines[idx] ?? '';
        const expLine = expLines[idx] ?? '';
        const actMissing = idx >= actLines.length;
        const expMissing = idx >= expLines.length;
        const differs = actMissing || expMissing || actLine.replace(/[ \t]+$/, '') !== expLine.replace(/[ \t]+$/, '');

        return (
          <div
            key={idx}
            style={{
              display: 'grid',
              gridTemplateColumns: '40px 1fr 1fr',
              borderBottom: idx < maxLen - 1 ? '1px solid var(--border-subtle)' : 'none',
            }}
          >
            <div
              style={{
                padding: '5px 8px',
                textAlign: 'center',
                color: 'var(--text-dim)',
                borderRight: '1px solid var(--border-subtle)',
                userSelect: 'none',
              }}
            >
              {idx + 1}
            </div>
            <div
              style={{
                padding: '5px 10px',
                borderRight: '1px solid var(--border-subtle)',
                background: differs ? 'var(--verdict-wa-bg)' : 'transparent',
                color: differs ? 'var(--verdict-wa)' : 'var(--text-primary)',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}
            >
              {actMissing ? <span style={{ opacity: 0.45, fontStyle: 'italic' }}>&lt;missing&gt;</span> : actLine || ' '}
            </div>
            <div
              style={{
                padding: '5px 10px',
                background: differs ? 'var(--verdict-ac-bg)' : 'transparent',
                color: differs ? 'var(--verdict-ac)' : 'var(--text-primary)',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}
            >
              {expMissing ? <span style={{ opacity: 0.45, fontStyle: 'italic' }}>&lt;missing&gt;</span> : expLine || ' '}
            </div>
          </div>
        );
      })}
    </div>
  );
};
