import { Link } from 'react-router-dom';
import { useFoundItemsInfinite } from '@/entities/found/model/useFoundItemsInfinite';
import ItemCardGrid, {
  ItemCardGridSkeleton
} from '@/entities/item/ui/ItemCard';
import SearchBar from '@/features/search/ui/SearchBar';
import { useHeaderConfig } from '@/widgets/header/model/HeaderConfigContext';
import SiteFooter from '@/widgets/footer/ui/SiteFooter';
import EmptyState from '@/shared/ui/EmptyState';
import { LoadError } from '@/shared/ui/QueryState';

const RECENT_COUNT = 9;
// 9건을 3열 3줄로 둔다. 태블릿은 2열, 모바일은 1열이다.
const RECENT_COLS = 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

const Main = () => {
  const { data, isLoading, isError, refetch } = useFoundItemsInfinite({
    pageSize: RECENT_COUNT,
    query: { staleTime: 1000 * 60 * 5, gcTime: 1000 * 60 * 30 }
  });
  const firstPage = data?.pages[0];
  const items = firstPage?.items ?? [];
  const total = firstPage?.total;

  useHeaderConfig(() => ({ isShowLogo: true }), []);

  return (
    <div className="min-h-nav-safe">
      <div className="mx-auto w-full max-w-[1120px] px-4 md:px-6">
        <section className="pt-6 md:pt-14">
          <h1 className="text-title text-ink md:text-display font-bold">
            잃어버린 물건을 전국 습득물에서 찾아보세요
          </h1>
          {total != null && (
            <p className="text-body text-slate mt-2">
              지금 습득물{' '}
              <span className="tabular-nums">
                {total.toLocaleString('ko-KR')}
              </span>
              건을 검색할 수 있습니다.
            </p>
          )}
          <div className="mt-5 max-w-[760px] md:mt-6">
            <SearchBar withShortcuts />
          </div>
        </section>

        <section className="mt-10 md:mt-14" aria-labelledby="recent-found">
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <h2
              id="recent-found"
              className="text-lead text-ink md:text-title font-bold"
            >
              최근 들어온 습득물
            </h2>
            <Link
              to="/getlist"
              className="text-body text-signal shrink-0 underline-offset-4 hover:underline"
            >
              전체 보기
            </Link>
          </div>

          {isLoading ? (
            <ItemCardGridSkeleton count={RECENT_COUNT} cols={RECENT_COLS} />
          ) : isError ? (
            <LoadError onRetry={() => void refetch()} />
          ) : items.length > 0 ? (
            <ItemCardGrid kind="get" items={items} cols={RECENT_COLS} />
          ) : (
            <EmptyState
              title="아직 들어온 습득물이 없습니다."
              description="잠시 후 다시 확인해 주세요."
            />
          )}

          <p className="text-body text-slate mt-4">
            찾는 물건이 아직 없다면 키워드를 등록해 두세요. 새 습득물이 들어오면
            알려 드립니다.{' '}
            <Link
              to="/notification"
              className="text-signal underline-offset-4 hover:underline"
            >
              키워드 알림 등록
            </Link>
          </p>
        </section>

        <SiteFooter />
      </div>
    </div>
  );
};

export default Main;
