import React from 'react';

interface Props {
  children: React.ReactNode;
  componentName: string;
  fallbackText?: string;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class IslandErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'Unexpected rendering error',
    };
  }

  override componentDidCatch(error: Error, info: React.ErrorInfo): void {
    // Sentry hook (activate when @sentry/browser is enabled):
    // window.Sentry?.captureException(error, { extra: { componentName: this.props.componentName, info } });
    if (typeof console !== 'undefined') {
      console.error(`[${this.props.componentName}]`, error, info);
    }
  }

  override render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="my-4 rounded border border-crimson/30 bg-crimson-soft p-4 font-sans text-sm text-ink"
        >
          <p className="font-semibold text-crimson">
            Interactive module unavailable ({this.props.componentName})
          </p>
          <p className="mt-1 text-slate-muted">
            {this.props.fallbackText ||
              'The narrative text remains complete. Reload the page to retry this interactive module.'}
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}
