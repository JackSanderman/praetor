'use client';

import { Component, ReactNode } from 'react';
import { ErrorState } from './ErrorState';

interface Props {
  children: ReactNode;
}
interface State {
  hasError: boolean;
}

// Wraps chain-reading sections. A render-time failure inside the data band is
// caught here so the surrounding court (hero, rail, footer) keeps standing.
export class DataErrorBoundary extends Component<Props, State> {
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
        <ErrorState
          message="A section of the record failed to render. Reload it to continue."
          onRetry={this.reset}
        />
      );
    }
    return this.props.children;
  }
}
