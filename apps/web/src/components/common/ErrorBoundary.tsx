import React, { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error("Uncaught error in component tree:", error, errorInfo);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="shell" style={{ textAlign: "center", paddingTop: "64px" }}>
          <div className="auth-card" style={{ margin: "0 auto" }}>
            <h1>Something went wrong</h1>
            <p>An unexpected error occurred while rendering the application.</p>
            {this.state.error && (
              <pre
                style={{
                  fontSize: "0.8rem",
                  padding: "8px",
                  background: "var(--badge-bg)",
                  borderRadius: "4px",
                  overflowX: "auto",
                  textAlign: "left",
                }}
              >
                {this.state.error.message}
              </pre>
            )}
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => window.location.reload()}
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
