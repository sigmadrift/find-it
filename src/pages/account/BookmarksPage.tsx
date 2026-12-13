import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchMyBookmarks } from '@/lib/api/bookmark';
import { useBookmarkStore } from '@/features/bookmark/model/bookmarkStore';
import { useAuthStore } from '@/features/auth/model/authStore';
import { useHeaderConfig } from '@/widgets/header/model/HeaderConfigContext';
import CategoryThumb from '@/shared/ui/item/CategoryThumb';
import formatDisplayDate from '@/lib/utils/formatDisplayDate';
import EmptyState from '@/shared/ui/EmptyState';

const Bookmarks = () => {
  const userId = useAuthStore((s) => s.user?.id);
  const toggleBookmark = useBookmarkStore((s) => s.toggle);
  const queryClient = useQueryClient();

  useHeaderConfig(
    () => ({ isShowPrev: true, children: '북마크한 물건', empty: true }),
    []
  );

  const { data: bookmarks = [], isLoading } = useQuery({
    queryKey: ['myBookmarks', userId],
    queryFn: fetchMyBookmarks,
    enabled: !!userId,
    staleTime: 1000 * 30
  });

  const handleRemove = async (itemId: string) => {
    try {
      await toggleBookmark({ itemId }); // 이미 북마크 상태 → 해제
      queryClient.setQueryData(
        ['myBookmarks', userId],
        (old: typeof bookmarks | undefined) =>
          (old ?? []).filter((b) => b.item_id !== itemId)
      );
    } catch {
      /* store 에서 롤백 처리됨 */
    }
  };

  return (
    <div className="min-h-nav-safe">
      <div className="mx-auto w-full max-w-[1120px] px-4 pt-5 pb-16 md:px-6 md:pt-10">
        <h1 className="text-title text-ink md:text-display hidden font-bold md:block">
          북마크한 물건
        </h1>

        <div className="max-w-[760px] md:mt-6">
          {isLoading ? (
            <p className="text-body text-slate">불러오는 중입니다.</p>
          ) : bookmarks.length === 0 ? (
            <EmptyState
              title="북마크한 물건이 없습니다."
              description="습득물 목록에서 북마크를 누르면 여기에 모입니다."
              action={
                <Link
                  to="/getlist"
                  className="text-signal underline-offset-4 hover:underline"
                >
                  습득물 목록 보기
                </Link>
              }
            />
          ) : (
            <>
              <p className="text-body text-slate mb-3">
                <span className="tabular-nums">{bookmarks.length}</span>건
              </p>
              <ul className="border-line bg-paper divide-line md:rounded-surface -mx-4 divide-y overflow-hidden border-y md:mx-0 md:border">
                {bookmarks.map((b) => {
                  const to =
                    b.item_type === 'lost'
                      ? `/lostlist/detail/${b.item_id}`
                      : `/getlist/detail/${b.item_id}`;
                  return (
                    <li
                      key={b.id}
                      className="hover:bg-ground has-[a:focus-visible]:outline-signal relative flex items-center gap-3 px-4 py-2 transition-colors has-[a:focus-visible]:outline-2 has-[a:focus-visible]:-outline-offset-2"
                    >
                      <CategoryThumb
                        image={b.image_url ?? undefined}
                        prdtClNm={b.category ?? undefined}
                        className="h-10 w-10"
                        iconSize={18}
                        alt=""
                      />
                      <div className="min-w-0 flex-1">
                        {/* 행 전체가 이 링크다(after로 행을 덮는다). */}
                        <Link
                          to={to}
                          className="text-lead text-ink block truncate font-semibold outline-none after:absolute after:inset-0 after:content-['']"
                        >
                          {b.name || '이름 미상'}
                        </Link>
                        <p className="text-caption text-slate flex items-baseline gap-3">
                          <span className="text-ink min-w-0 truncate">
                            {b.place || '장소 미상'}
                          </span>
                          <span className="ml-auto shrink-0 tabular-nums">
                            {formatDisplayDate(b.item_date ?? undefined)}
                          </span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemove(b.item_id)}
                        aria-label={`${b.name || '물건'} 북마크 해제`}
                        className="rounded-control text-slate hover:bg-ground hover:text-ink relative -mr-2 flex h-10 w-10 shrink-0 items-center justify-center transition-colors"
                      >
                        <X size={18} strokeWidth={1.75} aria-hidden />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Bookmarks;
