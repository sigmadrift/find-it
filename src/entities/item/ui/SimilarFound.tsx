import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import ItemCardGrid, {
  ItemCardGridSkeleton
} from '@/entities/item/ui/ItemCard';
import { searchFoundItems } from '@/features/search/api/searchItems';
import {
  SEARCH_CATEGORIES,
  toSearchString
} from '@/features/search/model/searchParams';
import EmptyState from '@/shared/ui/EmptyState';

const COUNT = 6;
const ONE_COLUMN = 'grid-cols-1';
const LINK = 'text-signal underline-offset-4 hover:underline';

/** 분실일부터 오늘까지의 날수. 서버는 이 날수만큼 거슬러 올라간 날부터 찾는다. */
const daysSince = (ymd: string): number | null => {
  if (!/^\d{8}$/.test(ymd)) return null;
  const lost = new Date(
    Number(ymd.slice(0, 4)),
    Number(ymd.slice(4, 6)) - 1,
    Number(ymd.slice(6, 8))
  );
  const diff = Math.round((Date.now() - lost.getTime()) / 86_400_000);
  return Math.max(1, diff);
};

interface SimilarFoundProps {
  /** 분실물 이름 */
  name: string;
  /** 분실물 분류("대분류 > 소분류") */
  category: string;
  /** 분실일 YYYYMMDD */
  lostYmd: string;
}

/**
 * 분실일 뒤에 들어온 습득물 가운데 이 분실물과 비슷한 것.
 * 이름 전체로 먼저 찾고, 없으면 이름의 마지막 낱말과 대분류로 넓혀 찾는다.
 */
const SimilarFound = ({ name, category, lostYmd }: SimilarFoundProps) => {
  const days = daysSince(lostYmd);
  const words = name.split(/\s+/).filter(Boolean);
  const top = category.split('>')[0].trim();
  const topCategory = SEARCH_CATEGORIES.includes(top) ? top : '';

  const { data, isLoading, isError } = useQuery({
    queryKey: ['similarFound', name, topCategory, lostYmd],
    queryFn: async () => {
      const exact = await searchFoundItems(
        { keyword: name, category: '', days },
        0,
        COUNT
      );
      if (exact.items.length > 0 || words.length < 2) {
        return { page: exact, keyword: name, category: '' };
      }
      const keyword = words[words.length - 1];
      const wide = await searchFoundItems(
        { keyword, category: topCategory, days },
        0,
        COUNT
      );
      return { page: wide, keyword, category: topCategory };
    },
    enabled: name.trim() !== '',
    staleTime: 1000 * 60 * 5,
    retry: 1
  });

  const items = data?.page.items ?? [];
  const total = data?.page.total;

  return (
    <section aria-labelledby="similar-found">
      <h2 id="similar-found" className="text-lead text-ink font-bold">
        분실일 뒤에 들어온 비슷한 습득물
      </h2>

      {isLoading ? (
        <div className="mt-3">
          <ItemCardGridSkeleton count={3} cols={ONE_COLUMN} />
        </div>
      ) : isError ? (
        <p className="text-body text-slate mt-2">
          비슷한 습득물을 불러오지 못했습니다.
        </p>
      ) : items.length === 0 ? (
        <div className="mt-3">
          <EmptyState
            title="아직 비슷한 습득물이 없습니다."
            description="키워드 알림을 등록하면 새 습득물이 들어올 때 알려 드립니다."
            action={
              <Link to="/notification" className={LINK}>
                키워드 알림 등록
              </Link>
            }
          />
        </div>
      ) : (
        <>
          <p className="text-body text-slate mt-1">
            ‘{data?.keyword}’
            {data?.category ? `, 분류 ${data.category}` : ''}
            {total != null && (
              <>
                {' '}
                <span className="tabular-nums">
                  {total.toLocaleString('ko-KR')}
                </span>
                건
              </>
            )}
          </p>
          <div className="mt-3">
            <ItemCardGrid kind="get" items={items} cols={ONE_COLUMN} />
          </div>
          {data && total != null && total > items.length && (
            <p className="text-body mt-3">
              <Link
                to={`/searchfindresult?${toSearchString({
                  keyword: data.keyword,
                  category: data.category,
                  days: null
                })}`}
                className={LINK}
              >
                습득물에서 모두 보기
              </Link>
            </p>
          )}
        </>
      )}
    </section>
  );
};

export default SimilarFound;
