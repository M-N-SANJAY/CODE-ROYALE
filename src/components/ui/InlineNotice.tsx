import React from 'react';
import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';

interface InlineNoticeProps {
  variant?: 'info' | 'success' | 'warning' | 'error';
  children: React.ReactNode;
  onDismiss?: () => void;
  style?: React.CSSProperties;
}

export const InlineNotice: React.FC<InlineNoticeProps> = ({
  variant = 'info',
  children,
  onDismiss,
  style,
}) => {
  const Icon =
    variant === 'success'
      ? CheckCircle2
      : variant === 'error'
      ? AlertCircle
      : variant === 'warning'
      ? AlertTriangle
      : Info;

  return (
    <div role={variant === 'error' ? 'alert' : 'status'} className={`cr-notice is-${variant}`} style={style}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
        <Icon size={15} strokeWidth={1.5} aria-hidden="true" style={{ flexShrink: 0 }} />
        <span>{children}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="btn-ghost cr-notice-dismiss"
        >
          <X size={14} strokeWidth={1.5} aria-hidden="true" />
        </button>
      )}
    </div>
  );
};
