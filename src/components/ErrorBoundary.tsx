import { Component, type ErrorInfo, type ReactNode } from 'react';
import { track } from '../lib/analytics';
import { fallbackToWrittenMode } from '../lib/webgl';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

/** Any unrecoverable 3D error downgrades the visitor to the written experience. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Smile Sanctuary: 3D experience failed', error, info);
    track('rendering_error', { message: error.message });
    fallbackToWrittenMode();
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-veil" role="alert">
          <p className="sm-caps">Smile Sanctuary</p>
          <p>The 3D view could not load. Opening the written edition…</p>
        </div>
      );
    }
    return this.props.children;
  }
}
