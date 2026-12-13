import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getTimeDiff } from '@/lib/utils/getTimeDiff';
import { fetchMyComments, fetchMyPosts } from '@/lib/api/community';
import { useAuthStore } from '@/features/auth/model/authStore';
import { useHeaderConfig } from '@/widgets/header/model/HeaderConfigContext';
import PostTagBadge from '@/shared/ui/PostTagBadge';
import Segmented from '@/shared/ui/Segmented';
import EmptyState from '@/shared/ui/EmptyState';
import { LoadError } from '@/shared/ui/QueryState';

type Tab = 'posts' | 'comments';

// 모바일에서는 화면 끝까지 붙인다(ItemLedger의 PANEL과 같다).
const PANEL =
  'border-line bg-paper divide-line md:rounded-surface -mx-4 divide-y overflow-hidden border-y md:mx-0 md:border';
const ROW =
  'hover:bg-ground has-[a:focus-visible]:outline-signal relative px-4 py-3 transition-colors has-[a:focus-visible]:outline-2 has-[a:focus-visible]:-outline-offset-2';
// 행 전체가 이 링크다(after로 행을 덮는다).
const ROW_LINK = "outline-none after:absolute after:inset-0 after:content-['']";
const TEXT_LINK = 'text-signal underline-offset-4 hover:underline';

const MyActivity = () => {
  const userId = useAuthStore((s) => s.user?.id);
  const [tab, setTab] = useState<Tab>('posts');

  useHeaderConfig(
    () => ({ isShowPrev: true, children: '내 활동', empty: true }),
    []
  );

  const postsQuery = useQuery({
    queryKey: ['myPosts', userId],
    queryFn: () => fetchMyPosts(0, 50),
    enabled: !!userId,
    staleTime: 1000 * 30
  });

  const commentsQuery = useQuery({
    queryKey: ['myComments', userId],
    queryFn: () => fetchMyComments(),
    enabled: !!userId,
    staleTime: 1000 * 30
  });

  const posts = postsQuery.data?.items ?? [];
  const comments = commentsQuery.data ?? [];

  const postCount = postsQuery.data?.totalElements ?? 0;

  return (
    <div className="min-h-nav-safe">
      <div className="mx-auto w-full max-w-[1120px] px-4 pt-5 pb-16 md:px-6 md:pt-10">
        <h1 className="text-title text-ink md:text-display hidden font-bold md:block">
          내 활동
        </h1>

        <div className="max-w-[760px] md:mt-6">
          <Segmented
            label="보기"
            value={tab}
            onChange={setTab}
            options={[
              {
                value: 'posts',
                label: (
                  <>
                    내 글 <span className="tabular-nums">{postCount}</span>
                  </>
                )
              },
              {
                value: 'comments',
                label: (
                  <>
                    내 댓글{' '}
                    <span className="tabular-nums">{comments.length}</span>
                  </>
                )
              }
            ]}
          />

          <div className="mt-4">
            {tab === 'posts' &&
              (postsQuery.isLoading ? (
                <p className="text-body text-slate">불러오는 중입니다.</p>
              ) : postsQuery.isError ? (
                <LoadError onRetry={() => void postsQuery.refetch()} />
              ) : posts.length === 0 ? (
                <EmptyState
                  title="아직 쓴 글이 없습니다."
                  description="물건을 잃어버렸거나 주웠다면 게시판에 알리세요."
                  action={
                    <Link to="/createpost" className={TEXT_LINK}>
                      글 쓰기
                    </Link>
                  }
                />
              ) : (
                <ul className={PANEL}>
                  {posts.map((post) => (
                    <li key={post.id} className={ROW}>
                      <div className="text-caption text-slate flex items-center gap-2">
                        <PostTagBadge tag={post.tag} />
                        <span className="tabular-nums">
                          {getTimeDiff({ createdAt: post.created_at })}
                        </span>
                      </div>
                      <Link
                        to={`/postdetail/${post.id}`}
                        className={`text-lead text-ink mt-1 block truncate font-semibold ${ROW_LINK}`}
                      >
                        {post.title}
                      </Link>
                      <p className="text-body text-slate mt-0.5 line-clamp-2">
                        {post.content}
                      </p>
                    </li>
                  ))}
                </ul>
              ))}

            {tab === 'comments' &&
              (commentsQuery.isLoading ? (
                <p className="text-body text-slate">불러오는 중입니다.</p>
              ) : commentsQuery.isError ? (
                <LoadError onRetry={() => void commentsQuery.refetch()} />
              ) : comments.length === 0 ? (
                <EmptyState
                  title="아직 쓴 댓글이 없습니다."
                  description="게시판에서 다른 사람의 글에 댓글을 남길 수 있습니다."
                  action={
                    <Link to="/postlist" className={TEXT_LINK}>
                      게시판 보기
                    </Link>
                  }
                />
              ) : (
                <ul className={PANEL}>
                  {comments.map((c) => (
                    <li key={c.id} className={ROW}>
                      <Link
                        to={`/postdetail/${c.post_id}`}
                        className={`text-body text-ink block ${ROW_LINK}`}
                      >
                        {c.content}
                      </Link>
                      <p className="text-caption text-slate mt-1 flex items-baseline gap-2">
                        <span className="min-w-0 truncate">
                          원문 {c.post_title}
                        </span>
                        <span className="shrink-0 tabular-nums">
                          {getTimeDiff({ createdAt: c.created_at })}
                        </span>
                      </p>
                    </li>
                  ))}
                </ul>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyActivity;
