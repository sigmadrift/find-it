/** 검색 조건. 주소의 쿼리스트링이 원본이라 새로고침, 뒤로 가기, 링크 공유에도 그대로 남는다. */
export interface ItemSearchParams {
  keyword: string;
  /** 대분류. 고르지 않으면 빈 문자열 */
  category: string;
  /** 최근 며칠. 전체 기간이면 null */
  days: number | null;
}

/** 수집한 자료의 대분류. 건수가 많은 순서다. */
export const SEARCH_CATEGORIES = [
  '지갑',
  '카드',
  '휴대폰',
  '전자기기',
  '가방',
  '의류',
  '증명서',
  '현금',
  '쇼핑백',
  '귀금속',
  '자동차',
  '유가증권',
  '서류',
  '스포츠용품',
  '도서용품',
  '컴퓨터',
  '산업용품',
  '악기',
  '기타물품'
];

export const SEARCH_PERIODS = [
  { days: 7, label: '최근 7일' },
  { days: 30, label: '최근 30일' },
  { days: 90, label: '최근 90일' }
];

export const readSearchParams = (params: URLSearchParams): ItemSearchParams => {
  const category = params.get('category') ?? '';
  const days = Number(params.get('days'));
  return {
    keyword: (params.get('q') ?? '').trim(),
    category: SEARCH_CATEGORIES.includes(category) ? category : '',
    days: SEARCH_PERIODS.some((p) => p.days === days) ? days : null
  };
};

export const toSearchString = (search: ItemSearchParams): string => {
  const params = new URLSearchParams({ q: search.keyword });
  if (search.category) params.set('category', search.category);
  if (search.days) params.set('days', String(search.days));
  return params.toString();
};

/** 서버에 보낼 쿼리. 기간은 오늘에서 days 일 전 날짜(yyyy-MM-dd)부터다. */
export const toApiQuery = (
  search: ItemSearchParams,
  page: number,
  size: number
): string => {
  const params = new URLSearchParams({
    keyword: search.keyword,
    page: String(page),
    size: String(size)
  });
  if (search.category) params.set('category', search.category);
  if (search.days) {
    const from = new Date();
    from.setDate(from.getDate() - search.days);
    const pad = (n: number) => String(n).padStart(2, '0');
    params.set(
      'from',
      `${from.getFullYear()}-${pad(from.getMonth() + 1)}-${pad(from.getDate())}`
    );
  }
  return params.toString();
};
