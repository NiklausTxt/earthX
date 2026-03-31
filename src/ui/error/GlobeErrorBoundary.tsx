import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class GlobeErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[GlobeErrorBoundary] Globe rendering error:', error, info.componentStack);
  }

  handleRestart = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'var(--color-background, #0a0a1a)',
            color: 'var(--color-text, #e0e0e0)',
            fontFamily: 'var(--font-body, Inter, system-ui, sans-serif)',
            zIndex: 1,
          }}
        >
          <div style={{ fontSize: 16, marginBottom: 16 }}>
            地球渲染出错，点击重启
          </div>
          <button
            onClick={this.handleRestart}
            style={{
              padding: '8px 24px',
              background: 'var(--color-primary, #4fc3f7)',
              border: 'none',
              borderRadius: 'var(--radius-button, 8px)',
              color: '#fff',
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            重启
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
