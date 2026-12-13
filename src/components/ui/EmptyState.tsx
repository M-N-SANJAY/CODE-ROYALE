import React from 'react';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  flush?: boolean;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, action, flush = false }) => (
  <div className={flush ? 'cr-empty is-flush' : 'cr-empty'}>
    <div className="cr-empty-icon" aria-hidden="true">{icon}</div>
    <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>{title}</div>
    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', maxWidth: '420px', lineHeight: 1.5 }}>
      {description}
    </p>
    {action && <div style={{ marginTop: '6px' }}>{action}</div>}
  </div>
);
