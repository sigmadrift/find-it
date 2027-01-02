import { Lock } from 'lucide-react';
import type { CommunityComment } from '@/lib/api/community';
import { getTimeDiff } from '@/lib/utils/getTimeDiff';

const ACTION =
  'rounded-control text-caption text-slate hover:text-lost -mr-1 shrink-0 px-1 py-0.5 transition-colors';

interface CommentItemProps {
  comment: CommunityComment;
  isMine: boolean;
  onDelete: () => void;
  onReport: () => void;
}

/** 댓글 한 줄. 내용을 읽을 수 없는 비밀 댓글은 자리만 보이고 신고할 수 없다. */
const CommentItem = ({
  comment,
  isMine,
  onDelete,
  onReport
}: CommentItemProps) => {
  const nickname = comment.author_nickname || '익명';
  const isReadable = comment.content !== null;

  return (
    <li className="flex items-start gap-3 px-4 py-3">
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-body text-ink font-semibold">{nickname}</span>
          <time
            dateTime={comment.created_at}
            className="text-caption text-slate tabular-nums"
          >
            {getTimeDiff({ createdAt: comment.created_at })}
          </time>
          {comment.secret && isReadable && (
            <span className="text-caption text-slate">
              <Lock
                aria-hidden
                size={13}
                strokeWidth={1.75}
                className="mr-1 inline align-[-2px]"
              />
              비밀 댓글
            </span>
          )}
        </p>
        {isReadable ? (
          <p className="text-body text-ink mt-0.5 whitespace-pre-wrap">
            {comment.content}
          </p>
        ) : (
          <p className="text-body text-slate mt-0.5 flex items-center gap-1">
            <Lock aria-hidden size={14} strokeWidth={1.75} />
            비밀 댓글이에요
          </p>
        )}
        {comment.hidden && (
          <p className="text-caption text-lost mt-1">
            신고가 쌓여 다른 사람에게는 보이지 않는 댓글이에요.
          </p>
        )}
      </div>
      {isMine ? (
        <button type="button" onClick={onDelete} className={ACTION}>
          삭제
        </button>
      ) : (
        isReadable && (
          <button
            type="button"
            onClick={onReport}
            aria-label={`${nickname} 댓글 신고`}
            className={ACTION}
          >
            신고
          </button>
        )
      )}
    </li>
  );
};

export default CommentItem;
