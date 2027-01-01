import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { pageMetaOf } from '@/shared/config/pageMeta';
import Navigation from '@/widgets/navigation/ui/Navigation';
import Header from '@/widgets/header/ui/Header';
import { useProfileSetupGate } from '@/features/auth/model/useProfileSetupGate';
import {
  HeaderConfigProvider,
  useHeaderState
} from '@/widgets/header/model/HeaderConfigContext';

const AppLayoutInner = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const appUrl =
    (import.meta.env.VITE_APP_BASE_URL as string | undefined)?.trim() ||
    `${window.location.origin}/`;
  const meta = pageMetaOf(location.pathname);
  // 서버가 채워 보낸 설명, canonical, og 정보는 그 주소의 것이고 data-rh 가 없다. 다른 화면으로 옮기면 지운다.
  useEffect(() => {
    if (meta) {
      document.head
        .querySelectorAll(
          'link[rel="canonical"]:not([data-rh]), meta[property="og:url"]:not([data-rh]), meta[name="description"]:not([data-rh]), meta[property="og:title"]:not([data-rh]), meta[property="og:description"]:not([data-rh])'
        )
        .forEach((tag) => tag.remove());
    }
  }, [meta]);
  const pageUrl =
    appUrl.replace(/\/+$/, '') + (location.pathname.replace(/\/+$/, '') || '/');
  const headerConfig = useHeaderState();
  const { visible, ...headerProps } = headerConfig;
  useProfileSetupGate();

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const hash = window.location.hash;
    if (!hash || hash.length <= 1) {
      return;
    }

    const normalized = hash.startsWith('#') ? hash.slice(1) : hash;
    const shouldRedirect =
      /type=recovery/.test(normalized) || /error=/.test(normalized);
    if (!shouldRedirect) {
      return;
    }

    const search = `?${normalized}`;
    if (location.pathname === '/reset-password' && location.search !== search) {
      navigate(`/reset-password${search}`, { replace: true });
      return;
    }

    if (location.pathname !== '/reset-password') {
      navigate(`/reset-password${search}`, { replace: true });
    }
  }, [location.pathname, location.search, navigate]);

  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }

    const { body } = document;
    if (visible) {
      body.classList.add('has-mobile-header');
    } else {
      body.classList.remove('has-mobile-header');
    }

    return () => {
      body.classList.remove('has-mobile-header');
    };
  }, [visible]);

  return (
    <>
      {meta && (
        <Helmet>
          <title>{meta.title}</title>
          <meta name="description" content={meta.description} />
          <meta property="og:title" content={meta.title} />
          <meta property="og:description" content={meta.description} />
          <meta property="og:url" content={pageUrl} />
          {meta.index ? (
            <link rel="canonical" href={pageUrl} />
          ) : (
            <meta name="robots" content="noindex" />
          )}
        </Helmet>
      )}

      {visible && <Header {...headerProps} />}

      <Navigation />

      <div className="min-h-nav-safe pt-nav-safe pb-nav-safe w-full">
        <Outlet />
      </div>
    </>
  );
};

const AppLayout = () => {
  return (
    <HeaderConfigProvider>
      <AppLayoutInner />
    </HeaderConfigProvider>
  );
};

export default AppLayout;
