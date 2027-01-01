import { Link } from 'react-router-dom';
import formatDisplayDate from '@/lib/utils/formatDisplayDate';
import { ItemPhoto } from '@/shared/ui/item/CategoryThumb';
import { getCategoryIcon, getCategoryTone } from '@/shared/config/categoryMeta';
import BookmarkButton from '@/entities/item/ui/BookmarkButton';
import {
  toItemRow,
  type ItemKind,
  type ItemRow
} from '@/entities/item/model/itemRow';
import { ITEM_PAGE_SIZE, type AllData } from '@/types/types';

// 기본 열 수: 모바일 1열, 태블릿 2열, 데스크톱 3열
const DEFAULT_COLS = 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

// 물품 대부분은 사진이 없다. 사진이 있든 없든 타일 모양과 높이가 같도록
// 왼쪽에 작은 정사각 칸을 두고, 사진이 없으면 그 칸에 분류 아이콘을 둔다.
// 출처 사진은 작은 썸네일이라 이 크기에서 뭉개지지 않는다.
const GRID = 'grid gap-2 md:gap-3';
const CARD =
  'flex items-center gap-3 rounded-surface border border-line bg-paper p-3 md:gap-4';
const THUMB = 'h-[72px] w-[72px] shrink-0 rounded-control';

interface ItemCardProps {
  row: ItemRow;
  kind: ItemKind;
  /** 날짜별 묶음 안에서는 날짜를 되풀이하지 않는다. */
  hideDate?: boolean;
  /** 분류 자리에 대신 적을 말. 닮은 습득물에서 닮은 까닭을 적는다. */
  note?: string;
}

const ItemCard = ({ row, kind, hideDate = false, note }: ItemCardProps) => {
  const Icon = getCategoryIcon(row.prdtClNm);
  return (
    <li
      className={`group hover:border-slate/50 has-[a:focus-visible]:outline-signal relative transition-colors has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 ${CARD}`}
    >
      <ItemPhoto image={row.image} className={`border-line border ${THUMB}`}>
        <div
          aria-hidden
          className={`flex items-center justify-center ${THUMB} ${getCategoryTone(row.prdtClNm)}`}
        >
          <Icon size={26} strokeWidth={1.5} />
        </div>
      </ItemPhoto>

      <div className="min-w-0 flex-1">
        {/* 타일 전체가 이 링크다(after로 타일을 덮는다). */}
        <Link
          to={row.to}
          className="text-lead text-ink block truncate pr-8 font-semibold outline-none after:absolute after:inset-0 after:content-['']"
        >
          {row.name}
        </Link>
        <p className="text-body text-slate mt-0.5 truncate">{row.place}</p>
        <p className="text-caption text-slate mt-1 flex items-baseline gap-3">
          <span className={`truncate ${note ? 'text-signal' : ''}`}>
            {note ?? row.category}
          </span>
          {!hideDate && (
            <span className="ml-auto shrink-0 tabular-nums">
              {formatDisplayDate(row.rawDate)}
            </span>
          )}
        </p>
      </div>

      <BookmarkButton
        row={row}
        kind={kind}
        className="absolute top-1.5 right-1.5 h-9 w-9"
      />
    </li>
  );
};

interface ItemCardGridProps {
  kind: ItemKind;
  items: AllData[];
  /** 열 수 클래스. 기본은 모바일 1열, 태블릿 2열, 데스크톱 3열. */
  cols?: string;
  hideDate?: boolean;
  /** 물품 id별로 분류 자리에 대신 적을 말 */
  notes?: Record<string, string>;
}

/** 물품 타일 격자(카드형 보기). 홈, 습득물·분실물 목록, 검색 결과가 쓴다. */
const ItemCardGrid = ({
  kind,
  items,
  cols = DEFAULT_COLS,
  hideDate,
  notes
}: ItemCardGridProps) => (
  <ul className={`${GRID} ${cols}`}>
    {items.map((item, index) => (
      <ItemCard
        key={`${item.atcId}-${index}`}
        row={toItemRow(item, kind)}
        kind={kind}
        hideDate={hideDate}
        note={notes?.[item.atcId]}
      />
    ))}
  </ul>
);

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

const toDate = (ymd: string) =>
  new Date(
    Number(ymd.slice(0, 4)),
    Number(ymd.slice(4, 6)) - 1,
    Number(ymd.slice(6, 8))
  );

/** 묶음 머리글에 쓰는 날짜. 올해가 아니면 연도를 붙인다. */
const dayHeading = (ymd: string): { label: string; relative: string } => {
  if (!/^\d{8}$/.test(ymd)) return { label: '날짜 미상', relative: '' };
  const day = toDate(ymd);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((today.getTime() - day.getTime()) / 86_400_000);
  const year =
    day.getFullYear() === today.getFullYear() ? '' : `${day.getFullYear()}년 `;
  return {
    label: `${year}${day.getMonth() + 1}월 ${day.getDate()}일 ${WEEKDAYS[day.getDay()]}요일`,
    relative: diff === 0 ? '오늘' : diff === 1 ? '어제' : ''
  };
};

/** 이어지는 같은 날짜끼리 묶는다. 목록은 날짜 내림차순으로 온다. */
const groupByDay = (items: AllData[], kind: ItemKind) => {
  const groups: { ymd: string; items: AllData[] }[] = [];
  for (const item of items) {
    const ymd = kind === 'get' ? item.fdYmd : item.lstYmd;
    const last = groups[groups.length - 1];
    if (last && last.ymd === ymd) last.items.push(item);
    else groups.push({ ymd, items: [item] });
  }
  return groups;
};

/** 날짜별로 묶은 타일 격자. 습득물·분실물 목록과 검색 결과가 쓴다. */
export const ItemCardDays = ({
  kind,
  items
}: {
  kind: ItemKind;
  items: AllData[];
}) => (
  <div className="space-y-5 md:space-y-7">
    {groupByDay(items, kind).map((group, index) => {
      const { label, relative } = dayHeading(group.ymd);
      return (
        <section key={`${group.ymd}-${index}`}>
          <h2 className="text-body text-ink bg-ground sticky top-0 z-20 flex items-baseline gap-2 py-2 font-semibold">
            {relative && <span className="text-signal">{relative}</span>}
            <span className="tabular-nums">{label}</span>
          </h2>
          <ItemCardGrid kind={kind} items={group.items} hideDate />
        </section>
      );
    })}
  </div>
);

/** 불러오는 동안 타일 자리를 잡아 둔다. */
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
        <div className={`bg-ground ${THUMB}`} />
        <div className="flex-1 space-y-2">
          <div className="rounded-control bg-ground h-4 w-3/5" />
          <div className="rounded-control bg-ground h-3 w-4/5" />
          <div className="rounded-control bg-ground h-3 w-1/4" />
        </div>
      </li>
    ))}
  </ul>
);

export default ItemCardGrid;
