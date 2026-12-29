import { Component, type ErrorInfo, type ReactNode } from "react";
import { FlameIcon } from "./FlameIcon";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Cotta runtime error:", error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="error-boundary" role="alert">
        <div className="error-boundary-card">
          <FlameIcon size={36} tiled />
          <h1>Oven overheated</h1>
          <p>Something unexpected tripped up the dough. Your swipes are safely saved.</p>
          <button
            type="button"
            className="btn primary"
            onClick={() => window.location.reload()}
          >
            Reload cotta.
          </button>
        </div>
      </div>
    );
  }
}
