'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
  fallbackMessage?: string;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class TemplateErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('TemplateErrorBoundary caught an error rendering document template:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="bg-amber-50/80 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800/70 rounded-xl p-6 my-4 shadow-sm text-amber-900 dark:text-amber-200">
          <div className="flex items-start space-x-3">
            <div className="p-2 bg-amber-100 dark:bg-amber-900/50 rounded-lg text-amber-700 dark:text-amber-300 flex-shrink-0">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-6 h-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-base font-semibold text-amber-900 dark:text-amber-200">
                {this.props.fallbackTitle || 'Template Rendering Notice'}
              </h3>
              <p className="text-sm text-amber-800 dark:text-amber-300 mt-1">
                {this.props.fallbackMessage ||
                  'A missing property or unexpected data format in the lesson plan prevented normal preview display. The underlying plan data is safe.'}
              </p>
              {this.state.error && (
                <div className="mt-3 bg-white/70 dark:bg-slate-900/80 border border-amber-200 dark:border-amber-800/60 rounded p-2 text-xs font-mono text-amber-900 dark:text-amber-200 break-words overflow-x-auto">
                  {this.state.error.message}
                </div>
              )}
              <div className="mt-4 flex items-center space-x-3">
                <button
                  type="button"
                  onClick={this.handleReset}
                  className="px-3 py-1.5 bg-amber-800 hover:bg-amber-900 dark:bg-amber-700 dark:hover:bg-amber-600 text-white text-xs font-medium rounded-lg shadow-sm transition-colors cursor-pointer"
                >
                  Try Re-rendering
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default TemplateErrorBoundary;
