import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Unhandled UI error caught by ErrorBoundary:', error, info.componentStack);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  private handleReload = () => {
    window.location.reload();
  };

  render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="cr-err-boundary-shell" role="alert">
        <div className="cr-surface cr-err-boundary-card cr-panel-fade">
          <div className="cr-err-boundary-head">
            <div className="cr-err-boundary-icon" aria-hidden="true">
              <AlertTriangle size={18} strokeWidth={1.5} aria-hidden="true" />
            </div>
            <div style={{ minWidth: 0 }}>
              <h1 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                Something went wrong
              </h1>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px', lineHeight: 1.5 }}>
                An unexpected interface error interrupted this view. Your progress and saved work remain intact on the server.
              </p>
            </div>
          </div>

          {this.state.error?.message && (
            <details>
              <summary
                style={{
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                  marginBottom: '6px',
                }}
              >
                Technical error details
              </summary>
              <pre className="cr-mono cr-err-boundary-trace">{this.state.error.message}</pre>
            </details>
          )}

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px', flexWrap: 'wrap' }}>
            <button type="button" onClick={this.handleReset} className="btn-secondary">
              <RotateCcw size={14} strokeWidth={1.5} aria-hidden="true" />
              Try Again
            </button>
            <button type="button" onClick={this.handleReload} className="btn-primary">
              Reload Page
            </button>
          </div>
        </div>
      </div>
    );
  }
}
