import { useQuery } from '@tanstack/react-query';
import { fetchUnreadCount } from '@/lib/api/notification';
import { useAuthStore } from '@/features/auth/model/authStore';

/** 안 읽은 알림 개수. 로그인 시에만 조회하고 없으면 아무것도 그리지 않는다. */
const UnreadBadge = ({ className = '' }: { className?: string }) => {
  const userId = useAuthStore((s) => s.user?.id);
  const { data: count = 0 } = useQuery({
    queryKey: ['unreadCount', userId],
    queryFn: fetchUnreadCount,
    enabled: !!userId,
    staleTime: 1000 * 30,
    refetchInterval: 1000 * 60
  });

  if (count === 0) return null;
  return (
    <span
      className={`bg-signal rounded-control text-caption flex h-[18px] min-w-[18px] items-center justify-center px-1 leading-none font-semibold text-white tabular-nums ${className}`}
    >
      {count > 99 ? '99+' : count}
    </span>
  );
};

export default UnreadBadge;
