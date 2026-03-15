"use client";

import React, { Component, ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error("Music Machine error:", error, info);
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="container">
          <h1 className="page-title">Music Machine</h1>
          <div className="error-panel">
            <p>Something went wrong.</p>
            <button
              className="retry-btn"
              onClick={() => this.setState({ hasError: false })}
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
