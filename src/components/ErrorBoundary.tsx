import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected application error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      let friendly = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed && typeof parsed === 'object' && 'error' in parsed) {
          friendly = `Database access error (${parsed.operationType ?? 'operation'} on ${parsed.path ?? 'collection'}): ${parsed.error}`;
        }
      } catch {
        // Use raw message
      }

      return (
        <div className="min-h-screen bg-[#F5F7FA] dark:bg-[#0B1324] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white dark:bg-[#101C35] border border-slate-200 dark:border-[#24385E] rounded-xl p-8">
            <p className="font-mono text-xs uppercase tracking-widest text-[#C94343] mb-3">
              Application Recovery
            </p>
            <h2 className="text-2xl font-serif font-semibold text-[#172033] dark:text-slate-100 mb-3">
              Unable to complete the requested operation
            </h2>
            <p className="text-sm text-[#64748B] dark:text-slate-400 leading-relaxed mb-6 break-words">
              {friendly}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#174EA6] text-white text-sm font-medium rounded-lg hover:bg-[#1E5EC5] transition-colors"
            >
              Reload Platform
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
