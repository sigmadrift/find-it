export interface MapTarget {
  /** 지도 위 표시에 쓰는 이름 */
  place: string;
  /** 지도 검색어 */
  query: string;
  /** 보관 장소와 다른 곳을 표시할 때 그 이유 */
  note?: string;
}

const DAEJEON_METRO = '대전교통공사';
const DAEJEON_METRO_CENTER = `${DAEJEON_METRO} 유실물센터`;

/**
 * 보관 장소 글자를 지도 검색어로 바꾼다.
 * 대전교통공사 물품은 보관 장소가 "대전교통공사 용문역 역무실"처럼 와서 그대로는 검색되지 않거나
 * 엉뚱한 곳이 나온다. 역 이름이 있으면 역을, 없으면 유실물센터를 찾는다.
 */
export const mapTarget = (place: string): MapTarget => {
  if (!place.startsWith(DAEJEON_METRO)) {
    return { place, query: place };
  }
  const station = place.slice(DAEJEON_METRO.length).match(/[가-힣]+역/)?.[0];
  if (station) {
    return { place, query: `${station} 대전1호선` };
  }
  if (place === DAEJEON_METRO_CENTER) {
    return { place, query: place };
  }
  return {
    place: DAEJEON_METRO_CENTER,
    query: DAEJEON_METRO_CENTER,
    note: '보관 역이 확인되지 않아 유실물센터를 표시했습니다.'
  };
};
