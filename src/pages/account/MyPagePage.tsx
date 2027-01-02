import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Bookmark,
  FileText,
  Flag,
  Info,
  ChevronRight,
  type LucideIcon
} from 'lucide-react';
import { useAuthStore } from '@/features/auth/model/authStore';
import { fetchMyPosts } from '@/lib/api/community';
import { useBookmarkStore } from '@/features/bookmark/model/bookmarkStore';
import { useHeaderConfig } from '@/widgets/header/model/HeaderConfigContext';
import { logger } from '@/lib/utils/logger';

declare global {
  interface Window {
    Tawk_API?: {
      hideWidget: () => void;
      showWidget: () => void;
    };
  }
}

const MyPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const status = useAuthStore((s) => s.status);
  const logout = useAuthStore((s) => s.logout);
  const bookmarkCount = useBookmarkStore((s) => s.ids.size);
  const [postCount, setPostCount] = useState(0);

  // 인증 상태 확정 후 비로그인이면 로그인 페이지로
  useEffect(() => {
    if (status === 'guest') {
      navigate('/signin');
    }
  }, [status, navigate]);

  // 내가 쓴 글 수 (정확한 총 개수)
  useEffect(() => {
    if (!user) return;
    let mounted = true;
    (async () => {
      try {
        const page = await fetchMyPosts(0, 1);
        if (mounted) setPostCount(page.totalElements);
      } catch (error) {
        logger.warn('내 글 수를 불러오지 못했습니다.', error);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [user]);

  useEffect(() => {
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://embed.tawk.to/65eeb6d69131ed19d977bab0/1hom7kdu6';
    script.setAttribute('crossorigin', '*');
    document.body.appendChild(script);

    const hideTawk = () => window.Tawk_API?.hideWidget();
    if (location.pathname !== '/mypageentry') hideTawk();
    else window.Tawk_API?.showWidget();
    return hideTawk;
  }, [location]);

  const handleLogout = () => {
    void (async () => {
      await logout();
      navigate('/');
    })();
  };

  useHeaderConfig(() => ({ children: '내 정보' }), []);

  if (!user) {
    return (
      <div className="min-h-nav-safe">
        <div className="mx-auto w-full max-w-[1120px] px-4 pt-5 md:px-6 md:pt-10">
          <p className="text-body text-slate">사용자 정보를 불러오는 중입니다.</p>
        </div>
      </div>
    );
  }

  const nickname = user.nickname || user.email?.split('@')[0] || '회원';
  const avatarInitial = nickname.charAt(0) || '나';
  const keywordCount = (user.keywords ?? '')
    .split(/[,\s]+/)
    .filter(Boolean).length;

  const menu: { label: string; icon: LucideIcon; to: string; count?: number }[] =
    [
      {
        label: '키워드 알림',
        icon: Bell,
        to: '/notification',
        count: keywordCount
      },
      {
        label: '북마크한 물건',
        icon: Bookmark,
        to: '/bookmarks',
        count: bookmarkCount
      },
      {
        label: '내가 쓴 글',
        icon: FileText,
        to: '/myactivity',
        count: postCount
      },
      { label: '공지사항', icon: Info, to: '/notice' },
      ...(user.admin
        ? [{ label: '신고 처리', icon: Flag, to: '/admin/reports' }]
        : [])
    ];

  return (
    <div className="min-h-nav-safe">
      <div className="mx-auto w-full max-w-[1120px] px-4 pt-5 pb-16 md:px-6 md:pt-10">
        <h1 className="text-title text-ink md:text-display hidden font-bold md:block">
          내 정보
        </h1>

        <div className="max-w-[640px] md:mt-6">
          {/* 프로필 */}
          <section className="rounded-surface border-line bg-paper flex items-center gap-3 border p-4">
            <span className="rounded-control border-line bg-ground text-lead text-ink flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden border font-bold">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                avatarInitial
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-lead text-ink truncate font-bold">{nickname}</p>
              <p className="text-body text-slate truncate">
                {user.email || '-'}
              </p>
            </div>
            <Link
              to="/mypageedit"
              className="rounded-control border-line bg-paper text-body text-ink hover:bg-ground inline-flex h-9 shrink-0 items-center border px-3 font-semibold transition-colors"
            >
              정보 수정
            </Link>
          </section>

          {/* 메뉴 */}
          <nav aria-label="내 정보 메뉴" className="mt-4">
            <ul className="rounded-surface border-line bg-paper divide-line divide-y overflow-hidden border">
              {menu.map(({ label, icon: Icon, to, count }) => (
                <li
                  key={label}
                  className="hover:bg-ground has-[a:focus-visible]:outline-signal relative flex items-center gap-3 px-4 py-3 transition-colors has-[a:focus-visible]:outline-2 has-[a:focus-visible]:-outline-offset-2"
                >
                  <Icon
                    size={18}
                    strokeWidth={1.75}
                    aria-hidden
                    className="text-slate shrink-0"
                  />
                  <Link
                    to={to}
                    className="text-lead text-ink flex-1 outline-none after:absolute after:inset-0 after:content-['']"
                  >
                    {label}
                  </Link>
                  {count !== undefined && (
                    <span className="text-body text-slate tabular-nums">
                      {count}개
                    </span>
                  )}
                  <ChevronRight
                    size={18}
                    strokeWidth={1.75}
                    aria-hidden
                    className="text-slate/50 shrink-0"
                  />
                </li>
              ))}
            </ul>
          </nav>

          <button
            type="button"
            onClick={handleLogout}
            className="rounded-control border-line bg-paper text-body text-ink hover:bg-ground mt-6 h-11 border px-4 font-semibold transition-colors"
          >
            로그아웃
          </button>
        </div>
      </div>
    </div>
  );
};

export default MyPage;
