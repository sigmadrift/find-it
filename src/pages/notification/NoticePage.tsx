import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AppNotification,
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead
} from '@/lib/api/notification';
import { getTimeDiff } from '@/lib/utils/getTimeDiff';
import { useAuthStore } from '@/features/auth/model/authStore';
import EmptyState from '@/shared/ui/EmptyState';

const ITEM_PATHS: Record<string, string | undefined> = {
  found: '/getlist/detail',
  lost: '/lostlist/detail',
  POST: '/postdetail'
};

/** 알림을 누르면 갈 곳. 모르는 종류면 null이고 읽음 처리만 한다. */
const toItemPath = ({ item_id, item_type }: AppNotification) => {
  const base = item_type && ITEM_PATHS[item_type];
  return item_id && base ? `${base}/${item_id}` : null;
};

const Notice = ({ onGoSetting }: { onGoSetting: () => void }) => {
  const navigate = useNavigate();
  const userId = useAuthStore((s) => s.user?.id);
  const hasKeywords = useAuthStore((s) => !!s.user?.keywords?.trim());
  const queryClient = useQueryClient();

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['notifications', userId],
    queryFn: fetchNotifications,
    enabled: !!userId,
    staleTime: 1000 * 15
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['notifications', userId] });
    queryClient.invalidateQueries({ queryKey: ['unreadCount', userId] });
  };

  const handleClick = async (n: AppNotification) => {
    if (!n.read) {
      try {
        await markNotificationRead(n.id);
        invalidate();
      } catch {
        /* 무시 */
      }
    }
    const to = toItemPath(n);
    if (to) navigate(to);
  };

  const handleReadAll = async () => {
    try {
      await markAllNotificationsRead();
      invalidate();
    } catch {
      /* 무시 */
    }
  };

  if (isLoading) {
    return <p className="text-body text-slate">알림을 불러오는 중입니다.</p>;
  }

  if (notifications.length === 0) {
    return (
      <EmptyState
        title="아직 받은 알림이 없습니다."
        description={
          hasKeywords
            ? '등록한 키워드에 맞는 습득물이 들어오거나 내 글에 댓글이 달리면 여기에 알려 드립니다.'
            : '찾는 물건의 키워드를 등록해 두면 맞는 습득물이 들어올 때 알려 드립니다. 내 글에 댓글이 달려도 알려 드립니다.'
        }
        action={
          <button
            type="button"
            onClick={onGoSetting}
            className="rounded-control bg-signal text-body hover:bg-signal/90 h-11 px-4 font-semibold text-white transition-colors"
          >
            {hasKeywords ? '키워드 관리' : '키워드 등록'}
          </button>
        }
      />
    );
  }

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div>
      <div className="mb-3 flex min-h-9 items-center gap-4">
        <p className="text-body text-slate">
          읽지 않은 알림{' '}
          <span className="tabular-nums">{unreadCount}</span>건
        </p>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleReadAll}
            className="rounded-control border-line bg-paper text-body text-ink hover:bg-ground ml-auto h-9 border px-3 font-semibold transition-colors"
          >
            모두 읽음으로 표시
          </button>
        )}
      </div>
      <ul className="border-line bg-paper divide-line -mx-4 divide-y overflow-hidden border-y md:rounded-surface md:mx-0 md:border">
        {notifications.map((n) => (
          <li key={n.id}>
            <button
              type="button"
              onClick={() => handleClick(n)}
              className="hover:bg-ground flex w-full items-start gap-3 px-4 py-3 text-left transition-colors focus-visible:-outline-offset-2"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  {!n.read && (
                    <span className="rounded-control border-signal text-caption text-signal shrink-0 border px-1.5">
                      새 알림
                    </span>
                  )}
                  {n.keyword && (
                    <span className="rounded-control border-line text-caption text-slate shrink-0 border px-1.5">
                      {n.keyword}
                    </span>
                  )}
                  <time
                    dateTime={n.created_at}
                    className="text-caption text-slate ml-auto shrink-0 tabular-nums"
                  >
                    {getTimeDiff({ createdAt: n.created_at })}
                  </time>
                </div>
                <p
                  className={`text-lead text-ink mt-1 ${n.read ? 'font-medium' : 'font-semibold'}`}
                >
                  {n.title}
                </p>
                {n.message && (
                  <p className="text-body text-slate mt-0.5 truncate">
                    {n.message}
                  </p>
                )}
              </div>
              {toItemPath(n) && (
                <ChevronRight
                  aria-hidden
                  size={18}
                  strokeWidth={1.75}
                  className="text-slate/50 mt-1 shrink-0"
                />
              )}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Notice;
