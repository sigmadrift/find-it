import { useRef } from 'react';
import { Lock } from 'lucide-react';
import type { CommunityComment } from '@/lib/api/community';
import { getTimeDiff } from '@/lib/utils/getTimeDiff';
import CommentForm from '@/widgets/community/ui/CommentForm';

const ACTION =
  'rounded-control text-caption text-slate shrink-0 px-1 py-0.5 transition-colors';

interface CommentItemProps {
  comment: CommunityComment;
  isMine: boolean;
  canReply: boolean;
  isReplying: boolean;
  onReplyingChange: (open: boolean) => void;
  /** 등록에 성공하면 true */
  onReply: (content: string, secret: boolean) => Promise<boolean>;
  onDelete: () => void;
  onReport: () => void;
}

/** 댓글이나 답글 한 줄. 내용을 읽을 수 없는 비밀 댓글은 자리만 보이고 답하거나 신고할 수 없다. */
const CommentItem = ({
  comment,
  isMine,
  canReply,
  isReplying,
  onReplyingChange,
  onReply,
  onDelete,
  onReport
}: CommentItemProps) => {
  const replyButtonRef = useRef<HTMLButtonElement>(null);
  const nickname = comment.author_nickname || '익명';
  const isReadable = comment.content !== null;
  const isReply = comment.parent_id !== null;
  const noun = isReply ? '답글' : '댓글';

  const closeReply = () => {
    onReplyingChange(false);
    replyButtonRef.current?.focus();
  };

  const handleReply = async (content: string, secret: boolean) => {
    const saved = await onReply(content, secret);
    if (saved) closeReply();
    return saved;
  };

  return (
    <li className={`py-3 pr-4 ${isReply ? 'pl-8 md:pl-12' : 'pl-4'}`}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-body text-ink font-semibold">{nickname}</span>
            <time
              dateTime={comment.created_at}
              className="text-caption text-slate tabular-nums"
            >
              {getTimeDiff({ createdAt: comment.created_at })}
            </time>
            {isReply && comment.reply_to_nickname && (
              <span className="text-caption text-slate">
                {comment.reply_to_nickname}님에게
              </span>
            )}
            {comment.secret && isReadable && (
              <span className="text-caption text-slate">
                <Lock
                  aria-hidden
                  size={13}
                  strokeWidth={1.75}
                  className="mr-1 inline align-[-2px]"
                />
                비밀 {noun}
              </span>
            )}
          </p>
          {isReadable ? (
            <p className="text-body text-ink mt-0.5 break-words whitespace-pre-wrap">
              {comment.content}
            </p>
          ) : (
            <p className="text-body text-slate mt-0.5 flex items-center gap-1">
              <Lock aria-hidden size={14} strokeWidth={1.75} />
              비밀 {noun}이에요
            </p>
          )}
          {comment.hidden && (
            <p className="text-caption text-lost mt-1">
              신고가 쌓여 다른 사람에게는 보이지 않는 {noun}이에요.
            </p>
          )}
          {canReply && isReadable && (
            <button
              ref={replyButtonRef}
              type="button"
              aria-expanded={isReplying}
              aria-label={`${nickname}님에게 답글 쓰기`}
              onClick={() => onReplyingChange(!isReplying)}
              className={`${ACTION} hover:text-signal mt-1 -ml-1`}
            >
              답글
            </button>
          )}
        </div>
        {isMine ? (
          <button
            type="button"
            onClick={onDelete}
            className={`${ACTION} hover:text-lost -mr-1`}
          >
            삭제
          </button>
        ) : (
          isReadable && (
            <button
              type="button"
              onClick={onReport}
              aria-label={`${nickname} ${noun} 신고`}
              className={`${ACTION} hover:text-lost -mr-1`}
            >
              신고
            </button>
          )
        )}
      </div>
      {isReplying && (
        <div className="mt-2">
          <div className="mb-2 flex items-start justify-between gap-3">
            <p className="text-body text-ink min-w-0 font-semibold">
              {nickname}님에게 답글
            </p>
            <button
              type="button"
              onClick={closeReply}
              className={`${ACTION} hover:text-ink -mr-1`}
            >
              취소
            </button>
          </div>
          <CommentForm
            inputId="reply-input"
            noun="답글"
            secretHint={`${nickname}님과 글쓴이, 관리자만 볼 수 있어요`}
            defaultSecret={comment.secret}
            focusOnMount
            onSubmit={handleReply}
          />
        </div>
      )}
    </li>
  );
};

export default CommentItem;
