import { Link } from 'react-router-dom';
import formatDisplayDate from '@/lib/utils/formatDisplayDate';
import { ItemPhoto } from '@/shared/ui/item/CategoryThumb';
import BookmarkButton from '@/entities/item/ui/BookmarkButton';
import {
  toItemRow,
  type ItemKind,
  type ItemRow
} from '@/entities/item/model/itemRow';
import { ITEM_PAGE_SIZE, type AllData } from '@/types/types';

// 데스크톱 열: (사진), 물품명, 분류, 장소, 날짜, 북마크.
// 분실물 API는 사진을 주지 않으므로 분실물 대장에는 사진 열이 없다.
const COLUMNS: Record<
  ItemKind,
  { place: string; date: string; photo: boolean; grid: string }
> = {
  get: {
    place: '보관 장소',
    date: '습득일',
    photo: true,
    grid: 'md:grid md:grid-cols-[40px_minmax(0,1.2fr)_88px_minmax(0,1fr)_88px_40px] md:gap-x-5'
  },
  lost: {
    place: '분실 장소',
    date: '분실일',
    photo: false,
    grid: 'md:grid md:grid-cols-[minmax(0,1.2fr)_88px_minmax(0,1fr)_88px_40px] md:gap-x-5'
  }
};

// 모바일에서는 화면 끝까지 붙인다. 쓰는 곳의 좌우 여백(px-4)을 상쇄한다.
const PANEL =
  '-mx-4 overflow-hidden border-y border-line bg-paper md:mx-0 md:rounded-surface md:border';

// 사진 칸. 사진이 없으면 빈 자리만 남겨 열을 맞춘다.
const THUMB = 'h-10 w-10 shrink-0 rounded-control';

const LedgerItem = ({ row, kind }: { row: ItemRow; kind: ItemKind }) => (
  <li
    className={`hover:bg-ground has-[a:focus-visible]:outline-signal relative flex items-center gap-3 px-4 py-1.5 transition-colors has-[a:focus-visible]:outline-2 has-[a:focus-visible]:-outline-offset-2 md:py-2 ${COLUMNS[kind].grid}`}
  >
    {COLUMNS[kind].photo && (
      <ItemPhoto image={row.image} className={`border-line border ${THUMB}`}>
        <span aria-hidden className={THUMB} />
      </ItemPhoto>
    )}

    <div className="min-w-0 flex-1 md:contents">
      {/* 행 전체가 이 링크다(after로 행을 덮는다). */}
      <Link
        to={row.to}
        className="text-lead text-ink block truncate font-semibold outline-none after:absolute after:inset-0 after:content-['']"
      >
        {row.name}
      </Link>

      <div className="text-caption md:text-body flex items-baseline gap-x-3 md:contents">
        <span className="text-slate shrink-0">{row.category}</span>
        <span className="text-ink min-w-0 truncate">{row.place}</span>
        <span className="text-slate ml-auto shrink-0 tabular-nums md:ml-0">
          {formatDisplayDate(row.rawDate)}
        </span>
      </div>
    </div>

    <BookmarkButton
      row={row}
      kind={kind}
      className="relative -mr-2 h-10 w-10 md:mr-0"
    />
  </li>
);

interface ItemLedgerProps {
  kind: ItemKind;
  items: AllData[];
}

/** 물품 대장(리스트형 보기). 습득물·분실물 목록과 검색 결과가 쓴다. */
const ItemLedger = ({ kind, items }: ItemLedgerProps) => {
  const columns = COLUMNS[kind];
  return (
    <div className={PANEL}>
      <div
        aria-hidden
        className={`border-line text-caption text-slate hidden border-b px-4 py-2.5 ${columns.grid}`}
      >
        {columns.photo && <span />}
        <span>물품명</span>
        <span>분류</span>
        <span>{columns.place}</span>
        <span>{columns.date}</span>
        <span />
      </div>
      <ul className="divide-line divide-y">
        {items.map((item, index) => (
          <LedgerItem
            key={`${item.atcId}-${index}`}
            row={toItemRow(item, kind)}
            kind={kind}
          />
        ))}
      </ul>
    </div>
  );
};

/** 불러오는 동안 대장 자리를 잡아 둔다. 움직이지 않는다. */
export const ItemLedgerSkeleton = ({
  kind,
  rows = ITEM_PAGE_SIZE
}: {
  kind: ItemKind;
  rows?: number;
}) => (
  <div aria-hidden className={PANEL}>
    <ul className="divide-line divide-y">
      {Array.from({ length: rows }).map((_, i) => (
        <li key={i} className="flex items-center gap-3 px-4 py-2.5 md:py-2">
          {COLUMNS[kind].photo && <div className={`bg-ground ${THUMB}`} />}
          <div className="flex-1 space-y-2">
            <div className="rounded-control bg-ground h-4 w-2/5" />
            <div className="rounded-control bg-ground h-3 w-3/5 md:hidden" />
          </div>
        </li>
      ))}
    </ul>
  </div>
);

export default ItemLedger;
