import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('AgroLens ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF7F1] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#34483B]/15 rounded-2xl p-7 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#F1DED1] text-[#A85F43] flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h1 className="font-display text-xl font-semibold text-[#26392E]">
              Something went wrong
            </h1>
            <p className="text-xs text-[#34483B]/80 break-words">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#BD7052] hover:bg-[#A85F43] text-white text-sm font-medium px-4 py-2.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reload AgroLens AI</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
