import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { LayoutGrid, List, type LucideIcon } from 'lucide-react';
import {
  ItemCardDays,
  ItemCardGridSkeleton
} from '@/entities/item/ui/ItemCard';
import ItemLedger, { ItemLedgerSkeleton } from '@/entities/item/ui/ItemLedger';
import type { ItemKind } from '@/entities/item/model/itemRow';
import QueryState from '@/shared/ui/QueryState';
import { useProgressIndicator } from '@/shared/hooks/useProgressIndicator';
import {
  useItemViewStore,
  type ItemView
} from '@/widgets/item-list/model/itemViewStore';
import type { ItemPage } from '@/types/types';

/** 목록·검색 무한 쿼리에서 이 화면이 쓰는 부분 */
export interface ItemPagesQuery {
  data?: { pages: ItemPage[] };
  fetchNextPage: () => void;
  hasNextPage?: boolean;
  isFetchingNextPage: boolean;
  isFetchNextPageError: boolean;
  isLoading: boolean;
  isError: boolean;
  refetch?: () => void;
}

const VIEWS: { view: ItemView; label: string; Icon: LucideIcon }[] = [
  { view: 'card', label: '카드형으로 보기', Icon: LayoutGrid },
  { view: 'list', label: '리스트형으로 보기', Icon: List }
];

/** 카드형·리스트형 보기 전환. 테두리 있는 사각 묶음이다. */
const ViewToggle = () => {
  const current = useItemViewStore((s) => s.view);
  const setView = useItemViewStore((s) => s.setView);
  return (
    <div
      role="group"
      aria-label="보기 방식"
      className="divide-line rounded-control border-line bg-paper ml-auto flex shrink-0 divide-x overflow-hidden border"
    >
      {VIEWS.map(({ view, label, Icon }) => {
        const selected = view === current;
        return (
          <button
            key={view}
            type="button"
            aria-label={label}
            aria-pressed={selected}
            onClick={() => setView(view)}
            className={`flex h-9 w-9 items-center justify-center transition-colors focus-visible:-outline-offset-2 ${
              selected ? 'bg-ground text-signal' : 'text-slate hover:text-ink'
            }`}
          >
            <Icon aria-hidden size={18} strokeWidth={1.75} />
          </button>
        );
      })}
    </div>
  );
};

const count = (n: number) => n.toLocaleString('ko-KR');

/** 서버가 센 전체 건수. 불러온 행 수가 아니다. */
const TotalCount = ({ total }: { total: number | null | undefined }) =>
  total == null ? null : (
    <p className="text-body text-slate">
      전체 <span className="tabular-nums">{count(total)}</span>건
    </p>
  );

/** 목록 끝의 상태. 더 있음, 불러오는 중, 실패, 끝. */
type Tail = 'more' | 'loading' | 'error' | 'end';

/** 목록 끝 문구. 전체 건수를 모르면 보이는 건수만 적는다. */
const progressText = (shown: number, total: number | null | undefined, tail: Tail) => {
  if (tail === 'end') return `${count(total ?? shown)}건을 모두 봤습니다.`;
  return total == null ? `${count(shown)}건` : `${count(total)}건 중 ${count(shown)}건`;
};

const BUTTON_LABEL: Record<Exclude<Tail, 'end'>, string> = {
  more: '더 보기',
  loading: '불러오는 중',
  error: '다시 시도'
};

const failReason = () =>
  navigator.onLine
    ? '서버에서 다음 목록을 받지 못했습니다.'
    : '인터넷에 연결되어 있지 않습니다.';

interface ItemResultsProps {
  kind: ItemKind;
  query: ItemPagesQuery;
  /** 결과가 없을 때 보일 안내 */
  empty: ReactNode;
}

/**
 * 건수 줄(보기 전환 포함), 물품 목록, 목록 끝의 "더 보기".
 * 고른 보기에 따라 카드 격자나 대장을 그린다. 습득물·분실물 목록과 검색 결과가 쓴다.
 * 다음 묶음은 버튼을 눌러야만 불러온다. 스크롤로는 요청하지 않는다.
 */
const ItemResults = ({ kind, query, empty }: ItemResultsProps) => {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    isLoading,
    isError,
    refetch
  } = query;
  const view = useItemViewStore((s) => s.view);
  const items = useMemo(
    () => data?.pages.flatMap((page) => page.items) ?? [],
    [data]
  );
  const total = data?.pages[0]?.total;
  const tail: Tail = isFetchingNextPage
    ? 'loading'
    : isFetchNextPageError
      ? 'error'
      : hasNextPage
        ? 'more'
        : 'end';

  const listRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  // 더 보기를 누른 때의 행 수. 새 묶음이 붙으면 이 자리의 항목으로 포커스를 옮긴다.
  const loadFrom = useRef<number | null>(null);
  const [announcement, setAnnouncement] = useState('');

  useProgressIndicator(isFetchingNextPage);

  useEffect(() => {
    const from = loadFrom.current;
    if (from === null || isFetchingNextPage) return;
    loadFrom.current = null;
    if (isFetchNextPageError) {
      setAnnouncement(`목록을 더 불러오지 못했습니다. ${failReason()}`);
      buttonRef.current?.focus();
      return;
    }
    setAnnouncement(
      `${count(items.length - from)}건을 더 불러왔습니다. ${progressText(items.length, total, tail)}`
    );
    // 스크롤은 그대로 두고 포커스만 옮긴다. 새 항목은 누른 버튼 자리에서 시작한다.
    listRef.current
      ?.querySelectorAll<HTMLAnchorElement>('li a')
      [from]?.focus({ preventScroll: true });
  }, [items.length, isFetchingNextPage, isFetchNextPageError, total, tail]);

  const loadMore = () => {
    if (tail === 'loading') return;
    loadFrom.current = items.length;
    fetchNextPage();
  };

  return (
    <>
      <div className="flex min-h-9 items-center gap-4">
        <TotalCount total={total} />
        <ViewToggle />
      </div>

      <div ref={listRef} className="mt-3 md:mt-4">
        <QueryState
          isLoading={isLoading}
          // 다음 묶음이나 다시 불러오기가 실패해도 이미 받은 목록은 둔다.
          isError={isError && !data}
          onRetry={refetch}
          loadingFallback={
            view === 'card' ? (
              <ItemCardGridSkeleton />
            ) : (
              <ItemLedgerSkeleton kind={kind} />
            )
          }
        >
          {items.length === 0 ? (
            empty
          ) : view === 'card' ? (
            <ItemCardDays kind={kind} items={items} />
          ) : (
            <ItemLedger kind={kind} items={items} />
          )}
        </QueryState>
      </div>

      {items.length > 0 && (
        // 버튼은 목록 왼쪽 끝에 둔다. 건수가 늘어도 버튼 자리는 그대로다.
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 md:mt-8">
          {tail === 'error' && (
            <p className="text-body text-lost w-full">{failReason()}</p>
          )}
          {tail !== 'end' && (
            <button
              ref={buttonRef}
              type="button"
              onClick={loadMore}
              // disabled를 쓰면 브라우저가 포커스를 문서 처음으로 돌린다. 포커스를 버튼에 둔다.
              aria-disabled={tail === 'loading'}
              // 이름이 바뀌어도 폭이 같아 옆 문구가 움직이지 않는다.
              className="rounded-control border-line bg-paper text-body text-ink hover:bg-ground aria-disabled:text-slate aria-disabled:hover:bg-paper h-11 min-w-28 border px-4 font-semibold transition-colors aria-disabled:cursor-not-allowed"
            >
              {BUTTON_LABEL[tail]}
            </button>
          )}
          <p className="text-body text-slate tabular-nums">
            {progressText(items.length, total, tail)}
          </p>
        </div>
      )}
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </>
  );
};

export default ItemResults;
