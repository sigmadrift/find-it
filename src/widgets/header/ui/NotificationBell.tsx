import { Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchUnreadCount } from '@/lib/api/notification';
import { useAuthStore } from '@/features/auth/model/authStore';

/** 헤더 종 + 안 읽은 알림 배지. 로그인 시에만 개수 조회. */
const NotificationBell = () => {
  const userId = useAuthStore((s) => s.user?.id);
  const { data: count = 0 } = useQuery({
    queryKey: ['unreadCount', userId],
    queryFn: fetchUnreadCount,
    enabled: !!userId,
    staleTime: 1000 * 30,
    refetchInterval: 1000 * 60
  });

  return (
    <Link to="/notification" aria-label="알림" className="relative text-ink">
      <Bell size={22} />
      {count > 0 && (
        <span className="bg-signal rounded-control text-caption absolute -top-2 -right-2.5 flex h-[18px] min-w-[18px] items-center justify-center px-1 leading-none font-semibold text-white tabular-nums">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </Link>
  );
};

export default NotificationBell;
