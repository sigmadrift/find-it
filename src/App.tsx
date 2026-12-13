import { useEffect } from 'react';
import AppProviders from '@/app/providers/AppProviders';
import AppRouter from '@/app/router/AppRouter';
import ErrorBoundary from '@/shared/ui/ErrorBoundary';
import { useAuthStore } from '@/features/auth/model/authStore';
import { useBookmarkStore } from '@/features/bookmark/model/bookmarkStore';
import { Analytics } from '@vercel/analytics/react';

const errorFallback = (
  <div className="mx-auto w-full max-w-[1120px] px-4 pt-10 md:px-6">
    <div className="rounded-surface border-line bg-paper border px-5 py-8">
      <h2 className="text-lead text-ink font-semibold">
        화면을 그리는 중에 문제가 생겼습니다.
      </h2>
      <p className="text-body text-slate mt-1.5">
        페이지를 새로고침해 주세요.
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="rounded-control bg-signal text-body hover:bg-signal/90 mt-4 h-11 px-4 font-semibold text-white transition-colors"
      >
        새로고침
      </button>
    </div>
  </div>
);

const App = () => {
  useEffect(() => {
    void useAuthStore.getState().init();
    // 인증 상태에 따라 북마크 셋 로드/초기화
    const unsub = useAuthStore.subscribe((state) => {
      if (state.status === 'authenticated') void useBookmarkStore.getState().load();
      else if (state.status === 'guest') useBookmarkStore.getState().reset();
    });
    return unsub;
  }, []);

  return (
    <ErrorBoundary fallback={errorFallback}>
      <AppProviders>
        <AppRouter />
        <Analytics />
      </AppProviders>
    </ErrorBoundary>
  );
};

export default App;
