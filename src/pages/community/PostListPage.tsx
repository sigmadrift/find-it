import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { fetchCommunityPage } from '@/lib/api/community';
import { useHeaderConfig } from '@/widgets/header/model/HeaderConfigContext';
import { useAuthStore } from '@/features/auth/model/authStore';
import PostTable from '@/widgets/community/ui/PostTable';
import EmptyState from '@/shared/ui/EmptyState';
import QueryState from '@/shared/ui/QueryState';
import Segmented from '@/shared/ui/Segmented';

const TAG_FILTERS = ['전체', '습득', '분실', '후기', '질문'] as const;
type TagFilter = (typeof TAG_FILTERS)[number];
const PAGE_SIZES = ['20', '50'] as const;
type PageSize = (typeof PAGE_SIZES)[number];

const PRIMARY =
  'rounded-control bg-signal text-body hover:bg-signal/90 inline-flex h-11 items-center px-4 font-semibold text-white transition-colors';
const SECONDARY =
  'rounded-control border-line bg-paper text-body text-ink hover:bg-ground inline-flex h-11 items-center border px-4 font-semibold transition-colors';
const PAGER =
  'rounded-control border-line bg-paper text-ink hover:bg-ground disabled:bg-ground disabled:text-slate flex h-9 w-9 items-center justify-center border transition-colors disabled:cursor-not-allowed';

// 글쓰기는 로그인한 사람만 할 수 있다(/createpost는 RequireAuth). 로그인 뒤 글쓰기로 돌아오게 한다.
const LoginLink = ({ className }: { className: string }) => (
  <Link to="/signin" state={{ from: '/createpost' }} className={className}>
    로그인
  </Link>
);

const WriteLink = () => (
  <Link to="/createpost" className={PRIMARY}>
    글 쓰기
  </Link>
);

const PostList = () => {
  const authStatus = useAuthStore((s) => s.status);
  const [selected, setSelected] = useState<TagFilter>('전체');
  const [size, setSize] = useState<PageSize>('20');
  const [page, setPage] = useState(0);

  // 태그/페이지크기 변경 시 첫 페이지로
  useEffect(() => {
    setPage(0);
  }, [selected, size]);

  const { data, isLoading, isError, isFetching, refetch } = useQuery({
    queryKey: ['communityPage', page, Number(size), selected],
    queryFn: () => fetchCommunityPage(page, Number(size), selected),
    staleTime: 1000 * 30,
    placeholderData: keepPreviousData
  });

  const posts = data?.items ?? [];
  const totalPages = data?.totalPages ?? 0;

  useHeaderConfig(
    () => ({
      children: '자유게시판',
      isShowSearch: true,
      link: '/searchpost'
    }),
    []
  );

  // 게시물이 있을 때만 목록 위에 글쓰기 자리를 둔다. 없으면 빈 화면이 같은 안내를 한다.
  const writeAction =
    posts.length === 0 ? null : authStatus === 'authenticated' ? (
      <WriteLink />
    ) : authStatus === 'guest' ? (
      <p className="text-body text-slate">
        글을 쓰려면 로그인해야 합니다.{' '}
        <LoginLink className="text-signal underline-offset-4 hover:underline" />
      </p>
    ) : null;

  const empty = (
    <EmptyState
      title={
        selected === '전체'
          ? '아직 게시물이 없습니다.'
          : `${selected} 분류에 올라온 게시물이 없습니다.`
      }
      description={
        authStatus === 'guest'
          ? '글을 쓰려면 로그인해야 합니다.'
          : '잃어버리거나 주운 물건 이야기, 궁금한 점을 남겨 보세요.'
      }
      action={
        <>
          {authStatus === 'authenticated' && <WriteLink />}
          {authStatus === 'guest' && <LoginLink className={PRIMARY} />}
          {selected !== '전체' && (
            <button
              type="button"
              onClick={() => setSelected('전체')}
              className={SECONDARY}
            >
              전체 게시물 보기
            </button>
          )}
        </>
      }
    />
  );

  return (
    <div className="min-h-nav-safe">
      <div className="mx-auto w-full max-w-[1120px] px-4 pt-5 pb-24 md:px-6 md:pt-10">
        <div
          className={`${writeAction ? 'mb-4 flex' : 'hidden md:flex'} items-center justify-between gap-4 md:mb-6 md:min-h-11`}
        >
          <h1 className="text-display text-ink hidden font-bold md:block">
            자유게시판
          </h1>
          {writeAction}
        </div>

        <Segmented
          label="게시물 분류"
          options={TAG_FILTERS.map((tag) => ({ value: tag, label: tag }))}
          value={selected}
          onChange={setSelected}
        />

        {/* 건수 줄. 비었으면 빈 화면이 말하므로 두지 않는다. 쪽 크기는 한 쪽을 넘칠 때만 고른다. */}
        {data && posts.length > 0 && (
          <div className="mt-4 flex min-h-9 items-center gap-3">
            <p className="text-body text-slate">
              전체{' '}
              <span className="tabular-nums">
                {data.totalElements.toLocaleString('ko-KR')}
              </span>
              건
            </p>
            {data.totalElements > Number(PAGE_SIZES[0]) && (
              <div className="ml-auto flex items-center gap-2">
                <span className="text-body text-slate">페이지당</span>
                <Segmented
                  label="페이지당 게시물 수"
                  options={PAGE_SIZES.map((s) => ({
                    value: s,
                    label: <span className="tabular-nums">{s}개</span>
                  }))}
                  value={size}
                  onChange={setSize}
                />
              </div>
            )}
          </div>
        )}

        <div className="mt-4">
          <QueryState
            isLoading={isLoading}
            isError={isError}
            onRetry={() => void refetch()}
            loadingFallback={
              <p className="text-body text-slate py-4">
                게시물을 불러오는 중입니다.
              </p>
            }
          >
            {posts.length === 0 ? empty : <PostTable posts={posts} />}
          </QueryState>
        </div>

        {totalPages > 1 && (
          <nav aria-label="페이지" className="mt-5 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page <= 0 || isFetching}
              className={PAGER}
              aria-label="이전 페이지"
            >
              <ChevronLeft aria-hidden size={18} strokeWidth={1.75} />
            </button>
            <span className="text-body text-ink tabular-nums">
              {page + 1} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1 || isFetching}
              className={PAGER}
              aria-label="다음 페이지"
            >
              <ChevronRight aria-hidden size={18} strokeWidth={1.75} />
            </button>
          </nav>
        )}
      </div>
    </div>
  );
};

export default PostList;
