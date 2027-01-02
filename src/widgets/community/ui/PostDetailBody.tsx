import { Link, useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  EyeOff,
  Flag,
  Heart,
  Pencil,
  Trash2,
  User as UserIcon
} from 'lucide-react';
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
import ReportDialog from '@/features/report/ui/ReportDialog';
import type { ReportTarget } from '@/lib/api/report';
import CommentForm from '@/widgets/community/ui/CommentForm';
import CommentItem from '@/widgets/community/ui/CommentItem';
import { logger } from '@/lib/utils/logger';
import { useProgressIndicator } from '@/shared/hooks/useProgressIndicator';
import EmptyState from '@/shared/ui/EmptyState';
import PostTagBadge from '@/shared/ui/PostTagBadge';

// 글 위에 놓는 작은 보조 버튼(글쓴이는 수정과 삭제, 다른 사람은 신고)
const SMALL =
  'rounded-control border-line bg-paper text-body hover:bg-ground inline-flex h-9 items-center gap-1.5 border px-3 font-semibold transition-colors disabled:cursor-not-allowed disabled:text-slate';

/** 답글은 같은 첫 댓글에 달린 마지막 답글 뒤에, 댓글은 맨 끝에 넣는다(서버가 주는 순서와 같다). */
const insertComment = (
  comments: CommunityComment[],
  created: CommunityComment
) => {
  const rootId = created.parent_id;
  const threadEnd = rootId
    ? comments
        .map((c) => c.id === rootId || c.parent_id === rootId)
        .lastIndexOf(true)
    : -1;
  if (threadEnd === -1) return [...comments, created];
  return [
    ...comments.slice(0, threadEnd + 1),
    created,
    ...comments.slice(threadEnd + 1)
  ];
};

const PostDetailBody: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const isAuthPending = useAuthStore(
    (s) => s.status === 'idle' || s.status === 'loading'
  );
  const ensureAuth = useAuthGuard();

  const [thisData, setThisData] = useState<CommunityPost | null>(null);
  const [authorAvatar, setAuthorAvatar] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [likeBusy, setLikeBusy] = useState(false);
  const [comments, setComments] = useState<CommunityComment[]>([]);
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [deletingPost, setDeletingPost] = useState(false);
  const [reportTarget, setReportTarget] = useState<ReportTarget | null>(null);
  useProgressIndicator(isLoading);

  // 숨긴 글과 비밀 댓글은 누가 묻는지에 따라 응답이 다르다. 만료된 토큰은 비로그인으로 처리되므로
  // 세션 복원(토큰 재발급 포함)이 끝난 뒤에 부르고, 로그인한 사람이 바뀌면 다시 부른다.
  useEffect(() => {
    if (isAuthPending) return;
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
  }, [id, isAuthPending, user?.id]);

  const isPostOwner = Boolean(user?.id && user.id === thisData?.author_id);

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

  const openReport = (target: ReportTarget) => {
    if (!ensureAuth()) return; // 게스트면 로그인 페이지로
    setReportTarget(target);
  };

  /** 등록에 성공하면 true */
  const submitComment = async (
    content: string,
    secret: boolean,
    parentId?: string
  ) => {
    if (!id || !ensureAuth()) return false; // 게스트면 로그인 페이지로
    try {
      const created = await createComment(id, { content, secret, parentId });
      setComments((prev) => insertComment(prev, created));
      return true;
    } catch (error) {
      logger.error('댓글 등록 실패', error);
      alert(
        `${parentId ? '답글' : '댓글'} 등록에 실패했습니다. 다시 시도해 주세요.`
      );
      return false;
    }
  };

  const handleDeleteComment = async (target: CommunityComment) => {
    const noun = target.parent_id ? '답글' : '댓글';
    const hasReplies = comments.some((c) => c.parent_id === target.id);
    if (
      !window.confirm(
        `${noun}을 삭제할까요?${hasReplies ? ' 답글도 함께 지워져요.' : ''}`
      )
    )
      return;
    try {
      await deleteComment(target.id);
      setComments((prev) =>
        prev.filter((c) => c.id !== target.id && c.parent_id !== target.id)
      );
    } catch (error) {
      logger.error('댓글 삭제 실패', error);
      alert(`${noun} 삭제에 실패했습니다.`);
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
      // 목록과 내 글 목록이 옛 상태로 남지 않게 한다.
      void queryClient.invalidateQueries({ queryKey: ['communityPage'] });
      void queryClient.invalidateQueries({ queryKey: ['myPosts'] });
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

  const isReplying = comments.some((c) => c.id === replyingToId);
  // 숨겨진 댓글과 그 답글에는 볼 수 있는 작성자와 관리자도 답할 수 없다(서버가 404로 답한다).
  const isLocked = (c: CommunityComment) =>
    c.hidden || comments.some((p) => p.id === c.parent_id && p.hidden);

  const { title, content, tag, author_nickname, created_at, image_urls } =
    thisData;

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 pt-5 pb-44 md:px-6 md:pt-10 md:pb-12">
      <article className="max-w-[720px]">
        {thisData.hidden && (
          <p className="rounded-surface border-line bg-paper text-body text-ink mb-4 flex items-start gap-2 border px-4 py-3">
            <EyeOff
              aria-hidden
              size={18}
              strokeWidth={1.75}
              className="text-lost mt-0.5 shrink-0"
            />
            신고가 쌓여 다른 사람에게는 보이지 않는 글이에요. 관리자가 확인하고
            있어요.
          </p>
        )}
        <div className="flex min-h-9 items-center justify-between gap-2">
          <PostTagBadge tag={tag} />
          {isPostOwner ? (
            <div className="ml-auto flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={handleEditPost}
                className={`${SMALL} text-ink`}
              >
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
          ) : (
            <button
              type="button"
              onClick={() => openReport({ type: 'POST', id: thisData.id })}
              className={`${SMALL} text-ink ml-auto shrink-0`}
            >
              <Flag aria-hidden size={16} strokeWidth={1.75} />
              신고
            </button>
          )}
        </div>
        <h1 className="text-title text-ink md:text-display mt-3 font-bold">
          {title}
        </h1>
        <div className="mt-4 flex items-center gap-2.5">
          <span className="rounded-control border-line bg-ground flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden border">
            {authorAvatar ? (
              <img
                src={authorAvatar}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <UserIcon
                aria-hidden
                size={18}
                strokeWidth={1.75}
                className="text-slate"
              />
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

        <p className="text-lead text-ink leading-7 whitespace-pre-wrap">
          {content}
        </p>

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
            {comments.map((c) => (
              <CommentItem
                key={c.id}
                comment={c}
                isMine={Boolean(user?.id && user.id === c.author_id)}
                canReply={Boolean(user) && !isLocked(c)}
                isReplying={c.id === replyingToId}
                onReplyingChange={(open) => setReplyingToId(open ? c.id : null)}
                onReply={(content, secret) =>
                  submitComment(content, secret, c.id)
                }
                onDelete={() => handleDeleteComment(c)}
                onReport={() => openReport({ type: 'COMMENT', id: c.id })}
              />
            ))}
          </ul>
        )}

        {!isPostOwner && (
          <p className="text-body text-slate mt-4">
            전화번호 같은 연락처는 비밀 댓글로 남겨 주세요.
          </p>
        )}

        {/* 댓글 입력 바: 모바일은 아래 내비 위에 붙고, 답글을 쓰는 동안은 입력창이 둘이 되지 않게 숨긴다. */}
        <div
          className={`border-line bg-paper fixed right-0 bottom-16 left-0 z-40 border-t px-4 py-3 md:static md:mt-3 md:border-0 md:bg-transparent md:p-0 ${
            isReplying ? 'max-md:hidden' : ''
          }`}
        >
          {/* 글쓴이가 쓴 비밀 댓글은 본인만 읽을 수 있어 답장이 되지 못하므로 글쓴이에게는 두지 않는다. */}
          <CommentForm
            inputId="comment-input"
            noun="댓글"
            secretHint={
              isPostOwner ? undefined : '글쓴이와 나, 관리자만 볼 수 있어요'
            }
            onSubmit={submitComment}
          />
        </div>
      </article>

      {reportTarget && (
        <ReportDialog
          target={reportTarget}
          onClose={() => setReportTarget(null)}
        />
      )}
    </div>
  );
};

export default PostDetailBody;
