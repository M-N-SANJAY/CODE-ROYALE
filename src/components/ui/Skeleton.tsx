import React from 'react';

interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  borderRadius?: string | number;
  style?: React.CSSProperties;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 14,
  borderRadius = 6,
  style,
}) => (
  <span
    aria-hidden="true"
    className="cr-skeleton"
    style={{ width, height, borderRadius, ...style }}
  />
);

export const SkeletonTableRows: React.FC<{ rows?: number; cols?: number }> = ({
  rows = 6,
  cols = 5,
}) => (
  <div className="cr-table-wrap" aria-busy="true" aria-label="Loading table data">
    <table className="cr-table">
      <thead>
        <tr>
          {Array.from({ length: cols }).map((_, idx) => (
            <th key={idx}>
              <Skeleton width={idx === 0 ? 48 : idx === 1 ? 140 : 72} height={11} />
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: rows }).map((_, rIdx) => (
          <tr key={rIdx}>
            {Array.from({ length: cols }).map((__, cIdx) => (
              <td key={cIdx}>
                <Skeleton
                  width={cIdx === 0 ? 32 : cIdx === 1 ? `${58 + ((rIdx * 13) % 30)}%` : 68}
                  height={13}
                />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export const AppShellSkeleton: React.FC = () => (
  <div role="status" style={{ minHeight: '100vh', background: 'var(--bg-app)' }} aria-busy="true" aria-label="Loading workspace">
    <div
      style={{
        height: '56px',
        borderBottom: '1px solid var(--border-subtle)',
        background: 'var(--bg-primary)',
        padding: '0 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <Skeleton width={132} height={24} borderRadius={6} />
        <div className="cr-nav-desktop" style={{ gap: '8px' }}>
          <Skeleton width={72} height={24} borderRadius={6} />
          <Skeleton width={72} height={24} borderRadius={6} />
          <Skeleton width={72} height={24} borderRadius={6} />
          <Skeleton width={72} height={24} borderRadius={6} />
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Skeleton width={32} height={32} borderRadius={8} />
        <div className="cr-nav-desktop-only" style={{ gap: '8px' }}>
          <Skeleton width={96} height={32} borderRadius={8} />
          <Skeleton width={110} height={32} borderRadius={8} />
        </div>
        <div className="cr-nav-mobile-only">
          <Skeleton width={54} height={32} borderRadius={8} />
        </div>
      </div>
    </div>
    <div className="cr-container" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <Skeleton width={220} height={22} />
          <Skeleton width={320} height={13} />
        </div>
        <Skeleton width={140} height={34} borderRadius={8} />
      </div>
      <div className="cr-grid-3">
        <div className="cr-surface" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <Skeleton width={90} height={12} />
          <Skeleton width={140} height={26} />
          <Skeleton width="80%" height={12} />
        </div>
        <div className="cr-surface" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <Skeleton width={90} height={12} />
          <Skeleton width={120} height={26} />
          <Skeleton width="70%" height={12} />
        </div>
        <div className="cr-surface" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <Skeleton width={90} height={12} />
          <Skeleton width={110} height={26} />
          <Skeleton width="75%" height={12} />
        </div>
      </div>
      <SkeletonTableRows rows={6} cols={5} />
    </div>
  </div>
);
