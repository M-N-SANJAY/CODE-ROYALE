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
    <div className="cr-diff-wrap">
      <table className="cr-diff-table" aria-label="Output comparison">
        <thead>
          <tr>
            <th scope="col" className="cr-diff-col-ln">#</th>
            <th scope="col">Your Output</th>
            <th scope="col">Expected Output</th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: maxLen }).map((_, idx) => {
            const actLine = actLines[idx] ?? '';
            const expLine = expLines[idx] ?? '';
            const actMissing = idx >= actLines.length;
            const expMissing = idx >= expLines.length;
            const differs =
              actMissing ||
              expMissing ||
              actLine.replace(/[ \t]+$/, '') !== expLine.replace(/[ \t]+$/, '');

            return (
              <tr key={idx}>
                <td className="cr-diff-col-ln cr-tabular">{idx + 1}</td>
                <td className={`cr-diff-cell-actual ${differs ? 'is-diff' : ''}`}>
                  {differs && (
                    <>
                      <span className="cr-diff-marker" aria-hidden="true">−</span>
                      <span className="cr-sr-only">Mismatch actual: </span>
                    </>
                  )}
                  {actMissing ? (
                    <span className="cr-diff-missing">&lt;missing&gt;</span>
                  ) : (
                    actLine || ' '
                  )}
                </td>
                <td className={`cr-diff-cell-expected ${differs ? 'is-diff' : ''}`}>
                  {differs && (
                    <>
                      <span className="cr-diff-marker" aria-hidden="true">+</span>
                      <span className="cr-sr-only">Mismatch expected: </span>
                    </>
                  )}
                  {expMissing ? (
                    <span className="cr-diff-missing">&lt;missing&gt;</span>
                  ) : (
                    expLine || ' '
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
