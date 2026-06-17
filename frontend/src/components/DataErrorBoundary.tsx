'use client';

import { Component, ReactNode } from 'react';
import ErrorState from './ErrorState';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

// Wraps the chain-reading fleet board only. The instrument ribbon (header) and
// the title block always render; if the board throws, it swaps to an on-theme
// error card with a retry.
export default class DataErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  reset = () => this.setState({ hasError: false });

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ maxWidth: 760, margin: '0 auto', padding: '0 20px' }}>
          <ErrorState
            message="A fault tripped while plotting the fleet board. The instrument ribbon holds steady."
            onRetry={this.reset}
          />
        </div>
      );
    }
    return this.props.children;
  }
}
