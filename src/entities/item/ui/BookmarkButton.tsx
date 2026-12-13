import { Bookmark } from 'lucide-react';
import {
  useItemBookmark,
  type ItemKind,
  type ItemRow
} from '@/entities/item/model/itemRow';

interface BookmarkButtonProps {
  row: ItemRow;
  kind: ItemKind;
  /** 자리와 테두리 같은 겉모양 */
  className?: string;
}

/** 물품 북마크 버튼. 카드와 대장의 행 링크 위에 얹힌다. */
const BookmarkButton = ({ row, kind, className = '' }: BookmarkButtonProps) => {
  const { bookmarked, toggle } = useItemBookmark(row, kind);
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={bookmarked ? `${row.name} 북마크 해제` : `${row.name} 북마크`}
      aria-pressed={bookmarked}
      className={`rounded-control hover:text-signal z-10 flex shrink-0 items-center justify-center transition-colors ${
        bookmarked ? 'text-signal' : 'text-slate'
      } ${className}`}
    >
      <Bookmark
        size={18}
        strokeWidth={1.75}
        fill={bookmarked ? 'currentColor' : 'none'}
      />
    </button>
  );
};

export default BookmarkButton;
