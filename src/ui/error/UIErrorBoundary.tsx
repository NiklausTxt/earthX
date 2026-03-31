import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class UIErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[UIErrorBoundary] UI component error:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            padding: 8,
            color: 'var(--color-text, #e0e0e0)',
            fontFamily: 'var(--font-body, Inter, system-ui, sans-serif)',
            fontSize: 12,
            opacity: 0.5,
          }}
        >
          组件加载失败
        </div>
      );
    }

    return this.props.children;
  }
}
