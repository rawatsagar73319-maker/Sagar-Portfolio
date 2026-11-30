import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAFBF9] text-[#1C2E1E] flex items-center justify-center p-6 font-sans">
          <div className="max-w-md w-full rounded-3xl bg-white border border-[#EAECE9] p-8 shadow-sm text-center flex flex-col gap-4">
            <p className="text-xs uppercase tracking-widest text-[#4D6D47]">
              Recovery Notice
            </p>
            <h1 className="text-xl font-medium text-[#1C2E1E]">
              Something interrupted the workspace
            </h1>
            <p className="text-xs text-[#5A635A] leading-relaxed break-words">
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, errorMessage: '' })}
              className="mx-auto mt-2 rounded-full bg-[#1C2E1E] text-white px-6 py-2.5 text-xs uppercase tracking-widest font-medium hover:opacity-90 cursor-pointer"
            >
              Restore View
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
