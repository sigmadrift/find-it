import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import {
  type ItemSearchParams,
  SEARCH_CATEGORIES,
  SEARCH_PERIODS,
  toSearchString
} from '@/features/search/model/searchParams';
import type { ItemKind } from '@/entities/item/model/itemRow';
import SearchBar from '@/features/search/ui/SearchBar';
import SiteFooter from '@/widgets/footer/ui/SiteFooter';
import ItemResults, {
  type ItemPagesQuery
} from '@/widgets/item-list/ui/ItemResults';
import EmptyState from '@/shared/ui/EmptyState';
import useScrollRestoration from '@/shared/hooks/useScrollRestoration';
import { useHeaderConfig } from '@/widgets/header/model/HeaderConfigContext';

const KIND = {
  get: { label: '습득물', listPath: '/getlist' },
  lost: { label: '분실물', listPath: '/lostlist' }
} as const;

interface SearchResultViewProps {
  itemType: ItemKind;
  search: ItemSearchParams;
  query: ItemPagesQuery;
}

const SearchResultView = ({
  itemType,
  search,
  query
}: SearchResultViewProps) => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const { label, listPath } = KIND[itemType];
  const { keyword } = search;
  // 검색 조건마다 따로 기억한다. 상세에 갔다가 돌아오면 같은 자리로 온다.
  useScrollRestoration(
    scrollRef,
    `search-${itemType}-${toSearchString(search)}`
  );

  // 조건을 바꿔도 뒤로 가기는 검색 전 화면으로 간다.
  const narrow = (change: Partial<ItemSearchParams>) =>
    navigate(`?${toSearchString({ ...search, ...change })}`, { replace: true });
  const filtered = search.category !== '' || search.days !== null;

  const enabled = keyword.trim() !== '';
  // 검색어 없이 들어오면(새로고침 등) 목록으로 보낸다. 목록 위에 검색창이 있다.
  useEffect(() => {
    if (!enabled) navigate(listPath, { replace: true });
  }, [enabled, listPath, navigate]);

  useHeaderConfig(
    () => ({ isShowPrev: true, empty: true, children: '검색 결과' }),
    []
  );

  const linkClass = 'text-signal underline-offset-4 hover:underline';

  return (
    <div ref={scrollRef} className="h-nav-safe overflow-auto">
      <div className="mx-auto w-full max-w-[1120px] px-4 md:px-6">
        <div className="pt-5 md:pt-10">
          <div className="md:max-w-[640px]">
            <SearchBar
              key={`${itemType}-${keyword}`}
              defaultKind={itemType}
              defaultKeyword={keyword}
            />
          </div>
          <h1 className="text-lead text-ink md:text-title mt-6 font-bold md:mt-8">
            ‘{keyword}’ {label} 검색 결과
          </h1>
          <div className="mt-3 flex flex-wrap gap-2">
            <FilterSelect
              label="분류"
              value={search.category}
              onChange={(category) => narrow({ category })}
            >
              <option value="">모든 분류</option>
              {SEARCH_CATEGORIES.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </FilterSelect>
            <FilterSelect
              label="기간"
              value={search.days ? String(search.days) : ''}
              onChange={(days) => narrow({ days: days ? Number(days) : null })}
            >
              <option value="">전체 기간</option>
              {SEARCH_PERIODS.map((period) => (
                <option key={period.days} value={period.days}>
                  {period.label}
                </option>
              ))}
            </FilterSelect>
          </div>
        </div>

        <div className="mt-2">
          <ItemResults
            kind={itemType}
            query={query}
            empty={
              <EmptyState
                title={`‘${keyword}’에 맞는 ${label}이 없습니다.`}
                description={
                  filtered
                    ? '분류나 기간을 넓혀 보세요.'
                    : '물건 종류나 장소 이름처럼 더 짧은 낱말로 검색해 보세요.'
                }
                action={
                  <>
                    <Link to={listPath} className={linkClass}>
                      {label} 전체 보기
                    </Link>
                    {itemType === 'get' && (
                      <Link to="/notification" className={linkClass}>
                        키워드 알림 등록
                      </Link>
                    )}
                  </>
                }
              />
            }
          />
        </div>

        <SiteFooter />
      </div>
    </div>
  );
};

interface FilterSelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}

/** 검색 결과를 좁히는 선택 상자. 고른 값이 있으면 테두리를 진하게 한다. */
const FilterSelect = ({
  label,
  value,
  onChange,
  children
}: FilterSelectProps) => (
  <label className="relative flex items-center">
    <span className="sr-only">{label}</span>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`rounded-control bg-paper text-body focus-visible:outline-signal h-10 cursor-pointer appearance-none border pr-8 pl-3 outline-none focus-visible:outline-2 ${
        value ? 'border-ink text-ink font-semibold' : 'border-line text-slate'
      }`}
    >
      {children}
    </select>
    <ChevronDown
      size={16}
      aria-hidden
      className="text-slate pointer-events-none absolute right-2.5"
    />
  </label>
);

export default SearchResultView;
