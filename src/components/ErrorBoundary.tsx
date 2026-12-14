import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  title?: string;
  showReload?: boolean;
}

interface ErrorBoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Details for developers; the user only sees the friendly fallback.
    console.error(error, info.componentStack);
  }

  reset = () => {
    this.setState({ error: null });
  };

  render() {
    if (!this.state.error) return this.props.children;

    const { title = 'Something went wrong.', showReload = false } = this.props;
    return (
      <div role="alert">
        <p>{title}</p>
        <button type="button" onClick={this.reset}>
          Try again
        </button>
        {showReload && (
          <button type="button" onClick={() => globalThis.location.reload()}>
            Reload page
          </button>
        )}
      </div>
    );
  }
}
