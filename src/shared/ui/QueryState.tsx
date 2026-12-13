import { ReactNode } from 'react';
import { useProgressIndicator } from '@/shared/hooks/useProgressIndicator';

interface QueryStateProps {
  isLoading: boolean;
  isError: boolean;
  loadingFallback: ReactNode;
  errorFallback?: ReactNode;
  /** 재시도 핸들러(보통 react-query의 refetch). 주어지면 에러 화면에 '다시 시도' 버튼 표시 */
  onRetry?: () => void;
  children: ReactNode;
}

/** 목록을 불러오지 못했을 때의 안내. 홈처럼 QueryState를 쓰지 않는 곳도 쓴다. */
export const LoadError = ({
  title = '목록을 불러오지 못했습니다.',
  onRetry
}: {
  title?: string;
  onRetry?: () => void;
}) => (
  <div className="rounded-surface border border-line bg-paper px-5 py-8">
    <p className="text-lead font-semibold text-ink">{title}</p>
    <p className="mt-1.5 text-body text-slate">
      잠시 후 다시 시도해 주세요.
    </p>
    <button
      type="button"
      onClick={() => (onRetry ? onRetry() : window.location.reload())}
      className="mt-4 rounded-control bg-signal px-4 py-2 text-body font-semibold text-white transition-colors hover:bg-signal/90"
    >
      다시 시도
    </button>
  </div>
);

const QueryState = ({
  isLoading,
  isError,
  loadingFallback,
  errorFallback,
  onRetry,
  children
}: QueryStateProps) => {
  useProgressIndicator(isLoading);

  if (isLoading) {
    return <>{loadingFallback}</>;
  }

  if (isError) {
    return <>{errorFallback ?? <LoadError onRetry={onRetry} />}</>;
  }

  return <>{children}</>;
};

export default QueryState;
