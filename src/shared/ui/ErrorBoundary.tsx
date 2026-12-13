import { Component, ErrorInfo, ReactNode } from 'react';
import { logger } from '@/lib/utils/logger';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

// 애플리케이션에서 발생하는 예기치 않은 오류를 처리하는 컴포넌트
class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    logger.error('ErrorBoundary에서 오류가 발생했습니다:', error, errorInfo);

    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  resetErrorBoundary = (): void => {
    this.setState({ hasError: false, error: undefined });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div
          role="alert"
          className="rounded-surface border-line bg-paper border px-5 py-8"
          aria-live="assertive"
        >
          <h2 className="text-lead text-ink font-semibold">
            화면을 그리는 중에 문제가 생겼습니다.
          </h2>
          <p className="text-body text-slate mt-1.5">
            페이지를 새로고침해 주세요.
          </p>
          <button
            type="button"
            onClick={() => {
              this.resetErrorBoundary();
              window.location.reload();
            }}
            className="rounded-control bg-signal text-body hover:bg-signal/90 mt-4 h-11 px-4 font-semibold text-white transition-colors"
          >
            새로고침
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
