import { Link, useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Heart, Pencil, Trash2, User as UserIcon } from 'lucide-react';
import { getTimeDiff } from '@/lib/utils/getTimeDiff';
import {
  CommunityComment,
  CommunityPost,
  createComment,
  deleteComment,
  deleteCommunityPost,
  fetchComments,
  fetchCommunityPostById,
  likePost,
  unlikePost
} from '@/lib/api/community';
import { fetchProfileById } from '@/lib/api/profile';
import { useAuthStore } from '@/features/auth/model/authStore';
import { useAuthGuard } from '@/features/auth/model/useAuthGuard';
import { logger } from '@/lib/utils/logger';
import { useProgressIndicator } from '@/shared/hooks/useProgressIndicator';
import EmptyState from '@/shared/ui/EmptyState';
import PostTagBadge from '@/shared/ui/PostTagBadge';

// 글쓴이만 보는 작은 보조 버튼(수정, 삭제)
const SMALL =
  'rounded-control border-line bg-paper text-body hover:bg-ground inline-flex h-9 items-center gap-1.5 border px-3 font-semibold transition-colors disabled:cursor-not-allowed disabled:text-slate';

const PostDetailBody: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const ensureAuth = useAuthGuard();

  const [thisData, setThisData] = useState<CommunityPost | null>(null);
  const [authorAvatar, setAuthorAvatar] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [likeBusy, setLikeBusy] = useState(false);
  const [comments, setComments] = useState<CommunityComment[]>([]);
  const [commentInput, setCommentInput] = useState('');
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [deletingPost, setDeletingPost] = useState(false);
  useProgressIndicator(isLoading);

  useEffect(() => {
    let canceled = false;
    (async () => {
      try {
        if (!id) return;
        const [record, commentList] = await Promise.all([
          fetchCommunityPostById(id),
          fetchComments(id).catch(() => [])
        ]);
        if (canceled) return;
        setThisData(record);
        setComments(commentList);
        if (record) {
          setLiked(record.liked);
          setLikeCount(record.like_count);
        }
        if (record?.author_id) {
          const profileData = await fetchProfileById(record.author_id);
          if (!canceled) setAuthorAvatar(profileData?.avatar_url ?? '');
        }
      } catch (error) {
        logger.error('자유게시판 글을 불러오지 못했습니다.', error);
      } finally {
        if (!canceled) setIsLoading(false);
      }
    })();
    return () => {
      canceled = true;
    };
  }, [id]);

  const toggleLike = async () => {
    if (!id || likeBusy) return;
    if (!ensureAuth()) return; // 게스트면 로그인 페이지로
    setLikeBusy(true);
    const wasLiked = liked;
    try {
      const res = wasLiked ? await unlikePost(id) : await likePost(id);
      setLiked(res.liked);
      setLikeCount(res.likeCount);
    } catch (error) {
      logger.error('좋아요 처리 실패', error);
      alert('좋아요 처리에 실패했습니다.');
    } finally {
      setLikeBusy(false);
    }
  };

  const handleAddComment = async () => {
    const text = commentInput.trim();
    if (!text || commentSubmitting || !id) return;
    if (!ensureAuth()) return; // 게스트면 로그인 페이지로
    setCommentSubmitting(true);
    try {
      const nickname = user?.nickname || user?.email?.split('@')[0] || '익명';
      const created = await createComment(id, text, nickname);
      setComments((prev) => [...prev, created]);
      setCommentInput('');
    } catch (error) {
      logger.error('댓글 등록 실패', error);
      alert('댓글 등록에 실패했습니다. 다시 시도해 주세요.');
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!window.confirm('댓글을 삭제할까요?')) return;
    try {
      await deleteComment(commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch (error) {
      logger.error('댓글 삭제 실패', error);
      alert('댓글 삭제에 실패했습니다.');
    }
  };

  const handleEditPost = () => {
    if (id) navigate(`/createpost/${id}`);
  };

  const handleDeletePost = async () => {
    if (!id || deletingPost) return;
    if (!window.confirm('이 게시글을 삭제할까요? 되돌릴 수 없습니다.')) return;
    setDeletingPost(true);
    try {
      await deleteCommunityPost(id);
      navigate('/postlist', { replace: true });
    } catch (error) {
      logger.error('게시글 삭제 실패', error);
      alert('게시글 삭제에 실패했습니다.');
      setDeletingPost(false);
    }
  };

  if (isLoading) return null;
  if (!thisData)
    return (
      <div className="mx-auto w-full max-w-[1120px] px-4 pt-5 md:px-6 md:pt-10">
        <EmptyState
          title="게시글을 찾을 수 없습니다."
          description="삭제되었거나 주소가 잘못되었습니다."
          action={
            <Link
              to="/postlist"
              className="text-signal underline-offset-4 hover:underline"
            >
              게시판으로 가기
            </Link>
          }
        />
      </div>
    );

  const { title, content, tag, author_id, author_nickname, created_at, image_urls } =
    thisData;
  const isPostOwner = Boolean(user?.id && author_id && user.id === author_id);

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 pt-5 pb-32 md:px-6 md:pt-10 md:pb-12">
      <article className="max-w-[720px]">
        <div className="flex min-h-9 items-center justify-between gap-2">
          <PostTagBadge tag={tag} />
          {isPostOwner && (
            <div className="ml-auto flex shrink-0 items-center gap-2">
              <button type="button" onClick={handleEditPost} className={`${SMALL} text-ink`}>
                <Pencil aria-hidden size={16} strokeWidth={1.75} />
                수정
              </button>
              <button
                type="button"
                onClick={handleDeletePost}
                disabled={deletingPost}
                className={`${SMALL} text-lost`}
              >
                <Trash2 aria-hidden size={16} strokeWidth={1.75} />
                삭제
              </button>
            </div>
          )}
        </div>
        <h1 className="text-title text-ink md:text-display mt-3 font-bold">
          {title}
        </h1>
        <div className="mt-4 flex items-center gap-2.5">
          <span className="rounded-control border-line bg-ground flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden border">
            {authorAvatar ? (
              <img src={authorAvatar} alt="" className="h-full w-full object-cover" />
            ) : (
              <UserIcon aria-hidden size={18} strokeWidth={1.75} className="text-slate" />
            )}
          </span>
          <div>
            <p className="text-body text-ink font-semibold">
              {author_nickname || '익명'}
            </p>
            <time
              dateTime={created_at}
              className="text-caption text-slate block tabular-nums"
            >
              {getTimeDiff({ createdAt: created_at })}
            </time>
          </div>
        </div>

        <hr className="border-line my-5" />

        <p className="text-lead text-ink leading-7 whitespace-pre-wrap">{content}</p>

        {image_urls.length > 0 && (
          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {image_urls.map((url) => (
              <a
                key={url}
                href={url}
                target="_blank"
                rel="noreferrer"
                className="rounded-control border-line block overflow-hidden border"
              >
                <img
                  src={url}
                  alt="첨부 이미지"
                  loading="lazy"
                  className="aspect-square w-full object-cover"
                />
              </a>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={toggleLike}
          aria-pressed={liked}
          className={`rounded-control text-body mt-6 inline-flex h-10 items-center gap-2 border px-4 font-semibold transition-colors ${
            liked
              ? 'border-signal bg-paper text-signal'
              : 'border-line bg-paper text-ink hover:bg-ground'
          }`}
        >
          <Heart
            aria-hidden
            size={18}
            strokeWidth={1.75}
            fill={liked ? 'currentColor' : 'none'}
          />
          공감 <span className="tabular-nums">{likeCount}</span>
        </button>

        <hr className="border-line my-6" />

        <h2 className="text-lead text-ink font-bold">
          댓글 <span className="tabular-nums">{comments.length}</span>
        </h2>
        {comments.length === 0 ? (
          <p className="text-body text-slate mt-2">
            아직 댓글이 없습니다. 아래 입력창에 첫 댓글을 남겨 보세요.
          </p>
        ) : (
          <ul className="rounded-surface border-line bg-paper divide-line mt-3 divide-y border">
            {comments.map((c) => {
              const isMine = Boolean(user?.id && c.author_id && user.id === c.author_id);
              return (
                <li key={c.id} className="flex items-start gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="flex items-baseline gap-2">
                      <span className="text-body text-ink font-semibold">
                        {c.author_nickname || '익명'}
                      </span>
                      <time
                        dateTime={c.created_at}
                        className="text-caption text-slate tabular-nums"
                      >
                        {getTimeDiff({ createdAt: c.created_at })}
                      </time>
                    </p>
                    <p className="text-body text-ink mt-0.5 whitespace-pre-wrap">
                      {c.content}
                    </p>
                  </div>
                  {isMine && (
                    <button
                      type="button"
                      onClick={() => handleDeleteComment(c.id)}
                      className="rounded-control text-caption text-slate hover:text-lost -mr-1 shrink-0 px-1 py-0.5 transition-colors"
                    >
                      삭제
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {/* 댓글 입력 바: 모바일은 아래 내비 위에 붙는다. */}
        <div className="border-line bg-paper fixed right-0 bottom-16 left-0 z-40 border-t px-4 py-3 md:static md:mt-4 md:border-0 md:bg-transparent md:p-0">
          <div className="flex items-center gap-2">
            <label htmlFor="comment-input" className="sr-only">
              댓글
            </label>
            <input
              id="comment-input"
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAddComment();
              }}
              placeholder="댓글을 입력하세요"
              className="rounded-control border-line bg-paper text-lead text-ink placeholder:text-slate focus:border-signal focus:ring-signal h-11 min-w-0 flex-1 border px-3 outline-none transition-colors focus:ring-1"
            />
            <button
              type="button"
              onClick={handleAddComment}
              disabled={!commentInput.trim() || commentSubmitting}
              className="rounded-control bg-signal text-body hover:bg-signal/90 disabled:border-line disabled:bg-ground disabled:text-slate disabled:hover:bg-ground h-11 shrink-0 px-4 font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:border"
            >
              댓글 등록
            </button>
          </div>
        </div>
      </article>
    </div>
  );
};

export default PostDetailBody;
