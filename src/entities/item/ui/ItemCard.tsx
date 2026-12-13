import { Link } from 'react-router-dom';
import formatDisplayDate from '@/lib/utils/formatDisplayDate';
import { ItemPhoto } from '@/shared/ui/item/CategoryThumb';
import { getCategoryIcon } from '@/shared/config/categoryMeta';
import BookmarkButton from '@/entities/item/ui/BookmarkButton';
import {
  toItemRow,
  type ItemKind,
  type ItemRow
} from '@/entities/item/model/itemRow';
import { ITEM_PAGE_SIZE, type AllData } from '@/types/types';

// 기본 열 수: 모바일 2열, 태블릿 3열, 데스크톱 4열
const DEFAULT_COLS = 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4';

// 사진이 있으면 4:3 칸, 없으면 북마크 버튼이 들어갈 만큼의 낮은 띠를 둔다.
// 같은 줄의 다른 카드에 사진이 있어도 띠를 늘리지 않는다. 그래서 줄 안에서 카드 높이가 다르다.
// 카드는 줄 위쪽에 맞추고 늘이지 않는다(늘이면 사진 없는 카드 아래에 빈 흰 면이 생긴다).
const GRID = 'grid items-start gap-3 md:gap-4';
const CARD =
  'flex flex-col overflow-hidden rounded-surface border border-line bg-paper';
const STRIP = 'h-13 bg-ground';

const ItemCard = ({ row, kind }: { row: ItemRow; kind: ItemKind }) => {
  const Icon = getCategoryIcon(row.prdtClNm);
  return (
    <li
      className={`group hover:border-slate/50 has-[a:focus-visible]:outline-signal relative transition-colors has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 ${CARD}`}
    >
      <ItemPhoto image={row.image} className="bg-ground aspect-[4/3] w-full">
        <div
          aria-hidden
          className={`flex items-center justify-center ${STRIP}`}
        >
          <Icon size={22} strokeWidth={1.25} className="text-slate/50" />
        </div>
      </ItemPhoto>

      <div className="flex flex-col px-3 pt-2.5 pb-3 md:px-4 md:pt-3 md:pb-4">
        <p className="text-caption text-slate">{row.category}</p>
        {/* 카드 전체가 이 링크다(after로 카드를 덮는다). */}
        <Link
          to={row.to}
          className="text-lead text-ink mt-0.5 line-clamp-2 font-semibold outline-none after:absolute after:inset-0 after:content-['']"
        >
          {row.name}
        </Link>
        <p className="text-body text-slate mt-1 truncate">{row.place}</p>
        <p className="text-caption text-slate pt-1 tabular-nums">
          {formatDisplayDate(row.rawDate)}
        </p>
      </div>

      {/* 사진 위에서만 흰 바탕을 깐다. 빈 칸 위에서는 아이콘만 둔다. */}
      <BookmarkButton
        row={row}
        kind={kind}
        className="group-has-[img]:border-line group-has-[img]:bg-paper absolute top-2 right-2 h-9 w-9 border border-transparent"
      />
    </li>
  );
};

interface ItemCardGridProps {
  kind: ItemKind;
  items: AllData[];
  /** 열 수 클래스. 기본은 모바일 2열, 태블릿 3열, 데스크톱 4열. */
  cols?: string;
}

/** 물품 카드 격자(카드형 보기). 홈, 습득물·분실물 목록, 검색 결과가 쓴다. */
const ItemCardGrid = ({
  kind,
  items,
  cols = DEFAULT_COLS
}: ItemCardGridProps) => (
  <ul className={`${GRID} ${cols}`}>
    {items.map((item, index) => (
      <ItemCard
        key={`${item.atcId}-${index}`}
        row={toItemRow(item, kind)}
        kind={kind}
      />
    ))}
  </ul>
);

/** 불러오는 동안 카드 자리를 잡아 둔다. 대부분의 물품처럼 사진 없는 카드 모양이다. */
export const ItemCardGridSkeleton = ({
  count = ITEM_PAGE_SIZE,
  cols = DEFAULT_COLS
}: {
  count?: number;
  cols?: string;
}) => (
  <ul aria-hidden className={`${GRID} ${cols}`}>
    {Array.from({ length: count }).map((_, i) => (
      <li key={i} className={CARD}>
        <div className={STRIP} />
        <div className="space-y-2 px-3 pt-2.5 pb-3 md:px-4 md:pt-3 md:pb-4">
          <div className="rounded-control bg-ground h-3 w-1/4" />
          <div className="rounded-control bg-ground h-4 w-3/4" />
          <div className="rounded-control bg-ground h-3 w-1/2" />
          <div className="rounded-control bg-ground h-3 w-1/3" />
        </div>
      </li>
    ))}
  </ul>
);

export default ItemCardGrid;
