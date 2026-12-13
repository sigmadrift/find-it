import { ItemPage, readTotal } from '@/types/types';
import { API_BASE_URL, buildHeaders } from '@/lib/api/auth';

export interface GetLostItemsResponse {
  success: boolean;
  message?: string;
  totalElements?: number;
  data: Array<
    {
      atcId: string;
      prdtClNm: string;
      lstYmd: string;
      lstPlace: string;
      lstPrdtNm?: string;
      rnum?: string;
    } & Record<string, unknown>
  >;
}

/** 분실물 이름. 물품명이 비었으면 분류명의 소분류("지갑 > 남성용 지갑" → "남성용 지갑"), 그다음 분류명을 쓴다. */
export const lostItemName = (item: {
  lstPrdtNm?: string;
  prdtClNm?: string;
}): string =>
  item.lstPrdtNm ||
  item.prdtClNm?.split('>').pop()?.trim() ||
  item.prdtClNm ||
  '';

export const getLostItems = async (
  page: number,
  size: number
): Promise<ItemPage> => {
  const response = await fetch(
    `${API_BASE_URL}/lost-items?page=${page}&size=${size}`,
    { headers: buildHeaders() }
  );

  if (!response.ok) {
    throw new Error('분실물 목록을 불러오지 못했습니다.');
  }

  const json = (await response.json()) as GetLostItemsResponse;

  if (!json.success || !Array.isArray(json.data)) {
    throw new Error(json.message || '분실물 데이터 형식이 올바르지 않습니다.');
  }

  return {
    total: readTotal(json),
    items: json.data.map((item) => ({
      atcId: item.atcId,
      depPlace: '',
      fdFilePathImg: '',
      fdPrdtNm: '',
      fdSbjt: '',
      fdSn: '',
      fdYmd: '',
      prdtClNm: item.prdtClNm,
      rnum: item.rnum ?? '',
      lstYmd: item.lstYmd,
      lstPlace: item.lstPlace,
      lstPrdtNm: lostItemName(item)
    }))
  };
};
