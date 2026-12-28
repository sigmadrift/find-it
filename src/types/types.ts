export interface AllData {
  atcId: string;
  depPlace: string;
  fdFilePathImg: string;
  fdPrdtNm: string;
  fdSbjt: string;
  fdSn: string;
  fdYmd: string;
  prdtClNm: string;
  rnum: string;
  lstYmd: string;
  lstPlace: string;
  lstPrdtNm: string;
}

/** 목록·검색 한 페이지의 물품 수. 4열·3열·2열 격자의 줄을 모두 채운다. */
export const ITEM_PAGE_SIZE = 24;

/**
 * 목록·검색 API의 한 페이지.
 * total은 서버가 센 전체 건수(totalElements)이고, 응답에 없으면 null이다.
 * 불러온 행 수(items.length)를 전체 건수로 쓰지 않는다.
 */
export interface ItemPage {
  items: AllData[];
  total: number | null;
}

/**
 * 무한 쿼리의 다음 페이지 번호. 마지막 페이지가 덜 찼거나 전체 건수만큼 불러왔으면 없다.
 * 전체 건수를 보면 마지막 페이지가 꽉 찼을 때 빈 페이지를 한 번 더 요청하지 않는다.
 */
export const nextItemPageParam =
  (pageSize: number) => (lastPage: ItemPage, allPages: ItemPage[]) => {
    if (lastPage.items.length < pageSize) return undefined;
    const loaded = allPages.reduce((sum, page) => sum + page.items.length, 0);
    if (lastPage.total != null && loaded >= lastPage.total) return undefined;
    return allPages.length;
  };

/** 목록 응답에서 전체 건수를 읽는다. */
export const readTotal = (json: { totalElements?: unknown }): number | null =>
  typeof json.totalElements === 'number' ? json.totalElements : null;

/** 물품 상세 한 건. 습득물·분실물 응답을 같은 이름으로 맞춘다. */
export interface DetailData {
  id: string;
  item_name: string;
  /** 사진 주소. 없으면 빈 문자열 */
  image: string;
  /** 습득물은 보관 장소, 분실물은 분실 장소 */
  place: string;
  /** 원본 YYYYMMDD */
  date: string;
  item_type: string;
  description: string;
  /** 보관 기관이 올린 상세 정보. 출처가 주지 않으면 없다. */
  extra?: ItemDetailExtra;
}

/** 값이 없는 항목은 빈 문자열이다. */
export interface ItemDetailExtra {
  /** 보관 기관 전화번호 */
  tel: string;
  /** 보관 기관 이름 */
  orgName: string;
  /** 습득 장소 */
  foundPlace: string;
  /** 습득 시각(시, 0~23) */
  foundHour: string;
  /** 보관 상태. 예: 보관중 */
  status: string;
  /** 기관이 적은 안내와 특이사항 */
  notes: string;
}
