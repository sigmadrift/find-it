import { DetailData } from '@/types/types';
import { API_BASE_URL, buildHeaders } from '@/lib/api/auth';

interface FoundItemDetailResponse {
  success: boolean;
  message?: string;
  data?: {
    atcId?: string;
    fdPrdtNm?: string;
    prdtClNm?: string;
    /** 보관 장소 */
    depPlace?: string;
    fdYmd?: string;
    fdSbjt?: string;
    fdFilePathImg?: string | null;
    /** 출처의 상세 정보. 상세 API 가 없는 출처는 값이 모두 null 이다. */
    detail?: {
      tel?: string | null;
      orgNm?: string | null;
      fdPlace?: string | null;
      fdHor?: string | null;
      csteSteNm?: string | null;
      uniq?: string | null;
    } | null;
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
    description: item.fdSbjt ?? '',
    extra: item.detail
      ? {
          tel: item.detail.tel ?? '',
          orgName: item.detail.orgNm ?? '',
          foundPlace: item.detail.fdPlace ?? '',
          foundHour: item.detail.fdHor ?? '',
          status: item.detail.csteSteNm ?? '',
          notes: item.detail.uniq ?? ''
        }
      : undefined
  };
};
