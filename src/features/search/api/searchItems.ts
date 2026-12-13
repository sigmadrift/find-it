import { ItemPage, readTotal } from '@/types/types';
import { API_BASE_URL, buildHeaders } from '@/lib/api/auth';
import { lostItemName } from '@/entities/lost/api/getLostItems';

interface ApiListResponse<T> {
  success: boolean;
  message?: string;
  totalElements?: number;
  data: T[];
}

interface FoundItemDto {
  atcId: string;
  fdPrdtNm?: string;
  prdtClNm?: string;
  depPlace?: string;
  fdYmd?: string;
  fdSbjt?: string;
  fdSn?: string;
  fdFilePathImg?: string | null;
}

interface LostItemDto {
  atcId: string;
  prdtClNm?: string;
  lstPlace?: string;
  lstYmd?: string;
  lstPrdtNm?: string;
  rnum?: string;
}

const EMPTY_PAGE: ItemPage = { items: [], total: 0 };

/** 습득물 키워드 검색 (백엔드 /api/found-items/search) */
export const searchFoundItems = async (
  keyword: string,
  page: number,
  size: number
): Promise<ItemPage> => {
  const trimmed = keyword.trim();
  if (!trimmed) return EMPTY_PAGE;

  const response = await fetch(
    `${API_BASE_URL}/found-items/search?keyword=${encodeURIComponent(
      trimmed
    )}&page=${page}&size=${size}`,
    { headers: buildHeaders() }
  );
  if (!response.ok) {
    throw new Error('습득물 검색에 실패했습니다.');
  }
  const json = (await response.json()) as ApiListResponse<FoundItemDto>;
  if (!json.success || !Array.isArray(json.data)) return EMPTY_PAGE;

  return {
    total: readTotal(json),
    items: json.data.map((item) => ({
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
    }))
  };
};

/** 분실물 키워드 검색 (백엔드 /api/lost-items/search) */
export const searchLostItems = async (
  keyword: string,
  page: number,
  size: number
): Promise<ItemPage> => {
  const trimmed = keyword.trim();
  if (!trimmed) return EMPTY_PAGE;

  const response = await fetch(
    `${API_BASE_URL}/lost-items/search?keyword=${encodeURIComponent(
      trimmed
    )}&page=${page}&size=${size}`,
    { headers: buildHeaders() }
  );
  if (!response.ok) {
    throw new Error('분실물 검색에 실패했습니다.');
  }
  const json = (await response.json()) as ApiListResponse<LostItemDto>;
  if (!json.success || !Array.isArray(json.data)) return EMPTY_PAGE;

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
      prdtClNm: item.prdtClNm ?? '',
      rnum: item.rnum ?? '',
      lstYmd: item.lstYmd ?? '',
      lstPlace: item.lstPlace ?? '',
      lstPrdtNm: lostItemName(item)
    }))
  };
};
