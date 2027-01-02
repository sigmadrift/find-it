import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Box, Tag, MessageCircle, User, Bell } from 'lucide-react';
import { useAuthStore } from '@/features/auth/model/authStore';
import BrandLogo from '@/shared/ui/BrandLogo';
import UnreadBadge from '@/widgets/header/ui/UnreadBadge';

interface TabDef {
  label: string;
  to: string;
  icon: typeof Home;
  matches: string[];
}

const HOME_TAB: TabDef = { label: '홈', to: '/', icon: Home, matches: ['/'] };

const SECTION_TABS: TabDef[] = [
  {
    label: '습득물',
    to: '/getlist',
    icon: Box,
    matches: ['/getlist', '/searchfindresult']
  },
  {
    label: '분실물',
    to: '/lostlist',
    icon: Tag,
    matches: ['/lostlist', '/searchlostresult']
  },
  {
    label: '게시판',
    to: '/postlist',
    icon: MessageCircle,
    matches: ['/postlist', '/searchpost', '/createpost', '/postdetail']
  }
];

const Navigation = () => {
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const isLoggedIn = !!user;
  const displayName =
    user?.nickname || user?.email?.split('@')[0] || '';

  useEffect(() => {
    document.body.classList.add('has-navigation');
    return () => {
      document.body.classList.remove('has-navigation');
    };
  }, []);

  const isActive = (matches: string[]) => {
    return matches.some((path) =>
      path === '/' ? location.pathname === '/' : location.pathname.startsWith(path)
    );
  };

  const isMyActive = () =>
    ['/mypage', '/signin', '/signup', '/notification', '/notice'].some((p) =>
      location.pathname.startsWith(p)
    );

  const myTo = isLoggedIn ? '/mypage' : '/signin';

  return (
    <>
      {/* 데스크탑 상단 네비게이션 */}
      <nav className="fixed top-0 right-0 left-0 z-50 hidden border-b border-line bg-paper md:block">
        <div className="mx-auto flex h-16 max-w-[1120px] items-stretch justify-between px-6">
          <div className="flex items-stretch gap-8">
            <Link to="/" aria-label="찾아줘 홈" className="flex items-center">
              <BrandLogo />
            </Link>
            <div className="flex items-stretch gap-6">
              {SECTION_TABS.map((tab) => {
                const active = isActive(tab.matches);
                return (
                  <Link
                    key={tab.to}
                    to={tab.to}
                    aria-current={active ? 'page' : undefined}
                    className={`-mb-px flex items-center border-b-2 text-lead font-semibold transition-colors ${
                      active
                        ? 'border-signal text-ink'
                        : 'border-transparent text-slate hover:text-ink'
                    }`}
                  >
                    {tab.label}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-5">
            <Link
              to="/notification"
              className="flex items-center gap-1.5 text-body text-slate transition-colors hover:text-ink"
            >
              <Bell size={16} aria-hidden />
              알림
              <UnreadBadge />
            </Link>

            {isLoggedIn ? (
              <Link
                to="/mypage"
                aria-current={isMyActive() ? 'page' : undefined}
                className="flex h-9 items-center rounded-control border border-line px-3 text-body font-semibold text-ink transition-colors hover:bg-ground"
              >
                {displayName || '내 정보'}
              </Link>
            ) : (
              <Link
                to="/signin"
                className="flex h-9 items-center rounded-control border border-line px-4 text-body font-semibold text-ink transition-colors hover:bg-ground"
              >
                로그인
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* 모바일 하단 탭바 */}
      <nav className="fixed right-0 bottom-0 left-0 z-50 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] md:hidden">
        <div className="grid h-16 grid-cols-5">
          {[HOME_TAB, ...SECTION_TABS].map((tab) => {
            const active = isActive(tab.matches);
            const Icon = tab.icon;
            return (
              <Link
                key={tab.to}
                to={tab.to}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-1 ${
                  active ? 'text-signal' : 'text-slate'
                }`}
              >
                <Icon size={22} strokeWidth={active ? 2.2 : 1.75} />
                <span className="text-caption font-medium">{tab.label}</span>
              </Link>
            );
          })}
          <Link
            to={myTo}
            aria-current={isMyActive() ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-1 ${
              isMyActive() ? 'text-signal' : 'text-slate'
            }`}
          >
            <User size={22} strokeWidth={isMyActive() ? 2.2 : 1.75} />
            <span className="text-caption font-medium">내 정보</span>
          </Link>
        </div>
      </nav>
    </>
  );
};

export default Navigation;
