import { ItemPage, readTotal } from '@/types/types';
import { API_BASE_URL, buildHeaders } from '@/lib/api/auth';

export interface GetFoundItemsResponse {
  success: boolean;
  message?: string;
  totalElements?: number;
  data: Array<
    {
      atcId: string;
      depPlace: string;
      fdFilePathImg?: string | null;
      fdPrdtNm: string;
      fdSbjt?: string;
      fdSn?: string;
      fdYmd: string;
      prdtClNm: string;
    } & Record<string, unknown>
  >;
}

/** 목록을 좁히는 조건. 서버의 값과 글자까지 같아야 한다. */
export interface FoundItemsFilter {
  place?: string;
  category?: string;
}

export const getFoundItems = async (
  page: number,
  size: number,
  filter: FoundItemsFilter = {}
): Promise<ItemPage> => {
  const params = new URLSearchParams({ page: String(page), size: String(size) });
  if (filter.place) params.set('place', filter.place);
  if (filter.category) params.set('category', filter.category);
  const response = await fetch(`${API_BASE_URL}/found-items?${params}`, {
    headers: buildHeaders()
  });

  if (!response.ok) {
    throw new Error('습득물 목록을 불러오지 못했습니다.');
  }

  const json = (await response.json()) as GetFoundItemsResponse;

  if (!json.success || !Array.isArray(json.data)) {
    throw new Error(json.message || '습득물 데이터 형식이 올바르지 않습니다.');
  }

  return {
    total: readTotal(json),
    items: json.data.map((item) => ({
      atcId: item.atcId,
      depPlace: item.depPlace,
      fdFilePathImg: item.fdFilePathImg ?? '',
      fdPrdtNm: item.fdPrdtNm,
      fdSbjt: item.fdSbjt ?? '',
      fdSn: item.fdSn ?? '',
      fdYmd: item.fdYmd,
      prdtClNm: item.prdtClNm,
      rnum: '',
      lstYmd: '',
      lstPlace: '',
      lstPrdtNm: ''
    }))
  };
};
