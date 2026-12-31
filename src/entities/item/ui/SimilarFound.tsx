import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import ItemCardGrid, {
  ItemCardGridSkeleton
} from '@/entities/item/ui/ItemCard';
import { API_BASE_URL, buildHeaders } from '@/lib/api/auth';
import { toSearchString } from '@/features/search/model/searchParams';
import EmptyState from '@/shared/ui/EmptyState';
import type { AllData } from '@/types/types';

const COUNT = 6;
const ONE_COLUMN = 'grid-cols-1';
const LINK = 'text-signal underline-offset-4 hover:underline';

interface SimilarFoundDto {
  atcId: string;
  fdPrdtNm?: string;
  prdtClNm?: string;
  depPlace?: string;
  fdYmd?: string;
  fdSbjt?: string;
  fdSn?: string;
  fdFilePathImg?: string | null;
  /** 닮았다고 본 까닭. "분류", "색", 그리고 겹친 낱말들 */
  reasons?: string[];
}

interface SimilarFoundResponse {
  success: boolean;
  data?: SimilarFoundDto[];
}

/** 서버가 분류, 색, 이름의 낱말로 점수를 매겨 닮은 순으로 준다(/api/lost-items/{id}/similar-found). */
const fetchSimilarFound = async (lostId: string) => {
  const response = await fetch(
    `${API_BASE_URL}/lost-items/${encodeURIComponent(lostId)}/similar-found?size=${COUNT}`,
    { headers: buildHeaders() }
  );
  if (!response.ok) {
    throw new Error('비슷한 습득물을 불러오지 못했습니다.');
  }
  const json = (await response.json()) as SimilarFoundResponse;
  const rows = json.success && Array.isArray(json.data) ? json.data : [];
  const items: AllData[] = rows.map((item) => ({
    atcId: item.atcId,
    depPlace: item.depPlace ?? '',
    fdFilePathImg: item.fdFilePathImg ?? '',
    fdPrdtNm: item.fdPrdtNm ?? '',
    fdSbjt: item.fdSbjt ?? '',
    fdSn: item.fdSn ?? '',
    fdYmd: item.fdYmd ?? '',
    prdtClNm: item.prdtClNm ?? '',
    rnum: '',
    lstYmd: '',
    lstPlace: '',
    lstPrdtNm: ''
  }));
  const notes: Record<string, string> = {};
  for (const item of rows) {
    if (item.reasons?.length) {
      notes[item.atcId] = `${item.reasons.join(', ')} 일치`;
    }
  }
  return { items, notes };
};

interface SimilarFoundProps {
  lostId: string;
  /** 분실물 이름. 직접 검색으로 넘어갈 때 쓴다. */
  name: string;
}

/** 분실일 뒤에 들어온 습득물 가운데 이 분실물과 닮은 것. 닮은 순서로 둔다. */
const SimilarFound = ({ lostId, name }: SimilarFoundProps) => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['similarFound', lostId],
    queryFn: () => fetchSimilarFound(lostId),
    enabled: lostId !== '',
    staleTime: 1000 * 60 * 5,
    retry: 1
  });
  const items = data?.items ?? [];

  const searchLink = (
    <Link
      to={`/searchfindresult?${toSearchString({ keyword: name, category: '', days: null })}`}
      className={LINK}
    >
      이 이름으로 습득물 검색
    </Link>
  );

  return (
    <section aria-labelledby="similar-found">
      <h2 id="similar-found" className="text-lead text-ink font-bold">
        분실일 뒤에 들어온 비슷한 습득물
      </h2>
      <p className="text-body text-slate mt-1">
        분류, 색, 이름의 낱말이 많이 겹치는 순서입니다.
      </p>

      <div className="mt-3">
        {isLoading ? (
          <ItemCardGridSkeleton count={3} cols={ONE_COLUMN} />
        ) : isError ? (
          <p className="text-body text-slate">
            비슷한 습득물을 불러오지 못했습니다. {searchLink}
          </p>
        ) : items.length === 0 ? (
          <EmptyState
            title="아직 비슷한 습득물이 없습니다."
            description="키워드 알림을 등록하면 새 습득물이 들어올 때 알려 드립니다."
            action={
              <>
                <Link to="/notification" className={LINK}>
                  키워드 알림 등록
                </Link>
                {searchLink}
              </>
            }
          />
        ) : (
          <>
            <ItemCardGrid
              kind="get"
              items={items}
              cols={ONE_COLUMN}
              notes={data?.notes}
            />
            <p className="text-body mt-3">{searchLink}</p>
          </>
        )}
      </div>
    </section>
  );
};

export default SimilarFound;
