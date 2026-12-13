import { DetailData } from '@/types/types';
import { API_BASE_URL, buildHeaders } from '@/lib/api/auth';

interface LostItemDetailResponse {
  success: boolean;
  message?: string;
  data?: {
    atcId?: string;
    prdtClNm?: string;
    lstPlace?: string;
    lstYmd?: string;
    lstPrdtNm?: string;
  } | null;
}

/** 분실물 상세 (Spring 백엔드 /api/lost-items/{id}). 사진과 내용은 서버가 주지 않는다. 실패하면 던진다. */
export const lostSearchId = async (id: string): Promise<DetailData> => {
  const response = await fetch(`${API_BASE_URL}/lost-items/${id}`, {
    headers: buildHeaders()
  });
  if (!response.ok) {
    throw new Error('분실물 상세 정보를 불러오지 못했습니다.');
  }

  const json = (await response.json()) as LostItemDetailResponse;
  if (!json.success || !json.data) {
    throw new Error(json.message || '분실물 상세 정보를 불러오지 못했습니다.');
  }

  const item = json.data;
  // 물품명이 없으면 분류명 소분류를 이름으로 사용
  const subName = item.prdtClNm?.split('>').pop()?.trim();

  return {
    id: item.atcId ?? id,
    item_name: item.lstPrdtNm || subName || '이름 미상',
    image: '',
    place: item.lstPlace ?? '',
    date: item.lstYmd ?? '',
    item_type: item.prdtClNm ?? '',
    description: ''
  };
};
