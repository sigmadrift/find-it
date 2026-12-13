import { Link } from 'react-router-dom';
import { getTimeDiff } from '@/lib/utils/getTimeDiff';
import type { CommunityPost } from '@/lib/api/community';
import PostTagBadge from '@/shared/ui/PostTagBadge';

// 데스크톱 열: 분류, 제목, 글쓴이, 작성, 공감.
// 칸마다 자리를 못박는다. 모바일에서는 제목이 먼저 오고 나머지가 한 줄로 따라온다.
const GRID =
  'md:grid md:grid-cols-[56px_minmax(0,1fr)_140px_72px_48px] md:items-center md:gap-x-5';

// 모바일에서는 화면 끝까지 붙인다. 쓰는 곳의 좌우 여백(px-4)을 상쇄한다.
const PANEL =
  '-mx-4 overflow-hidden border-y border-line bg-paper md:mx-0 md:rounded-surface md:border';

const PostRow = ({ post }: { post: CommunityPost }) => (
  <li
    className={`hover:bg-ground has-[a:focus-visible]:outline-signal relative px-4 py-3 transition-colors has-[a:focus-visible]:outline-2 has-[a:focus-visible]:-outline-offset-2 ${GRID}`}
  >
    {/* 행 전체가 이 링크다(after로 행을 덮는다). */}
    <Link
      to={`/postdetail/${post.id}`}
      className="text-lead text-ink block truncate font-semibold outline-none after:absolute after:inset-0 after:content-[''] md:col-start-2 md:row-start-1"
    >
      {post.title}
    </Link>

    <div className="text-caption text-slate md:text-body mt-1 flex items-center gap-x-3 md:contents">
      <span className="empty:hidden md:col-start-1 md:row-start-1">
        <PostTagBadge tag={post.tag} />
      </span>
      <span className="text-ink min-w-0 truncate md:col-start-3 md:row-start-1">
        {post.author_nickname || '익명'}
      </span>
      <time
        dateTime={post.created_at}
        className="shrink-0 tabular-nums md:col-start-4 md:row-start-1"
      >
        {getTimeDiff({ createdAt: post.created_at })}
      </time>
      <span className="ml-auto shrink-0 tabular-nums md:col-start-5 md:row-start-1 md:ml-0 md:text-right">
        <span className="md:sr-only">공감 </span>
        {post.like_count.toLocaleString('ko-KR')}
      </span>
    </div>
  </li>
);

/** 게시물 목록 면. 게시판 목록과 게시물 검색 결과가 쓴다. */
const PostTable = ({ posts }: { posts: CommunityPost[] }) => (
  <div className={PANEL}>
    <div
      aria-hidden
      className={`border-line text-caption text-slate hidden border-b px-4 py-2.5 ${GRID}`}
    >
      <span>분류</span>
      <span>제목</span>
      <span>글쓴이</span>
      <span>작성</span>
      <span className="text-right">공감</span>
    </div>
    <ul className="divide-line divide-y">
      {posts.map((post) => (
        <PostRow key={post.id} post={post} />
      ))}
    </ul>
  </div>
);

export default PostTable;
