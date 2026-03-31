import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class DataErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[DataErrorBoundary] Data error:', error, info.componentStack);
  }

  handleRetry = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            color: 'var(--color-text, #e0e0e0)',
            fontFamily: 'var(--font-body, Inter, system-ui, sans-serif)',
            fontSize: 14,
          }}
        >
          <div style={{ marginBottom: 12, opacity: 0.8 }}>
            {this.state.errorMessage || '加载失败'}
          </div>
          <button
            onClick={this.handleRetry}
            style={{
              padding: '6px 20px',
              background: 'var(--color-primary, #4fc3f7)',
              border: 'none',
              borderRadius: 'var(--radius-button, 8px)',
              color: '#fff',
              fontSize: 13,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            重试
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
