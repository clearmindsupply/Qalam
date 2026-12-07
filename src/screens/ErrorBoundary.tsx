import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  failed: boolean;
}

/**
 * The top-level error boundary (R-40). If any screen throws while rendering, the app shows a
 * plain message instead of a blank window, and Back to home clears the error and routes home.
 * Progress is written when each part finishes, so nothing saved is lost.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error('Qalam hit an error while showing a screen.', error, info.componentStack);
  }

  private home = () => {
    window.location.hash = '/';
    this.setState({ failed: false });
  };

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="crash">
        <h1 className="crash-text">Something went wrong. Your progress is saved.</h1>
        <button type="button" className="btn btn-primary" onClick={this.home} autoFocus>
          Back to home
        </button>
      </main>
    );
  }
}
