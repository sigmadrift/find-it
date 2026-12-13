import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
  keyword: string;
  query: ItemPagesQuery;
}

const SearchResultView = ({
  itemType,
  keyword,
  query
}: SearchResultViewProps) => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const { label, listPath } = KIND[itemType];
  // 검색어마다 따로 기억한다. 상세에 갔다가 돌아오면 같은 자리로 온다.
  useScrollRestoration(scrollRef, `search-${itemType}-${keyword}`);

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
        </div>

        <div className="mt-2">
          <ItemResults
            kind={itemType}
            query={query}
            empty={
              <EmptyState
                title={`‘${keyword}’에 맞는 ${label}이 없습니다.`}
                description="물건 종류나 장소 이름처럼 더 짧은 낱말로 검색해 보세요."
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

export default SearchResultView;
