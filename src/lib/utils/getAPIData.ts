import { DetailData } from '@/types/types';
import { API_BASE_URL, buildHeaders } from '@/lib/api/auth';

interface FoundItemDetailResponse {
  success: boolean;
  message?: string;
  data?: {
    atcId?: string;
    fdPrdtNm?: string;
    prdtClNm?: string;
    /** 보관 장소. 습득 장소와 연락처는 서버가 주지 않는다. */
    depPlace?: string;
    fdYmd?: string;
    fdSbjt?: string;
    fdFilePathImg?: string | null;
  } | null;
}

/** 습득물 상세 (Spring 백엔드 /api/found-items/{id}). 실패하면 던진다. */
export const getSearchId = async (id: string): Promise<DetailData> => {
  const response = await fetch(`${API_BASE_URL}/found-items/${id}`, {
    headers: buildHeaders()
  });
  if (!response.ok) {
    throw new Error('습득물 상세 정보를 불러오지 못했습니다.');
  }

  const json = (await response.json()) as FoundItemDetailResponse;
  if (!json.success || !json.data) {
    throw new Error(json.message || '습득물 상세 정보를 불러오지 못했습니다.');
  }

  const item = json.data;
  return {
    id: item.atcId ?? id,
    item_name: item.fdPrdtNm || '이름 미상',
    image: item.fdFilePathImg ?? '',
    place: item.depPlace ?? '',
    date: item.fdYmd ?? '',
    item_type: item.prdtClNm ?? '',
    description: item.fdSbjt ?? ''
  };
};
