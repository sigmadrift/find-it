import {
  Headphones,
  Smartphone,
  Wallet,
  ShoppingBag,
  CreditCard,
  Shirt,
  Gem,
  Banknote,
  BookOpen,
  Package,
  Car,
  Music,
  type LucideIcon
} from 'lucide-react';

interface CategoryRule {
  /** prdtClNm 안에 포함되면 매칭되는 키워드 */
  keywords: string[];
  Icon: LucideIcon;
}

const RULES: CategoryRule[] = [
  { keywords: ['휴대폰', '통신', '스마트', '아이폰', '폰'], Icon: Smartphone },
  {
    keywords: ['전자', '컴퓨터', '노트북', '카메라', '이어폰', '전자기기'],
    Icon: Headphones
  },
  { keywords: ['지갑'], Icon: Wallet },
  { keywords: ['가방', '쇼핑백', '백팩'], Icon: ShoppingBag },
  {
    keywords: ['카드', '증명', '신분', '면허', '여권', '서류'],
    Icon: CreditCard
  },
  { keywords: ['의류', '옷', '신발'], Icon: Shirt },
  {
    keywords: ['귀금속', '반지', '목걸이', '시계', '악세', '액세'],
    Icon: Gem
  },
  { keywords: ['현금', '수표', '유가증권', '상품권'], Icon: Banknote },
  { keywords: ['도서', '책'], Icon: BookOpen },
  { keywords: ['자동차', '차량'], Icon: Car },
  { keywords: ['악기'], Icon: Music }
];

/** prdtClNm(품목 분류명)에 맞는 분류 아이콘을 얻는다. */
export const getCategoryIcon = (prdtClNm?: string): LucideIcon => {
  const name = (prdtClNm ?? '').replace(/\s/g, '');
  return (
    RULES.find((rule) => rule.keywords.some((k) => name.includes(k)))?.Icon ??
    Package
  );
};

/** prdtClNm("대분류 > 소분류")을 짧은 대분류 라벨로 정리한다. */
export const formatCategoryLabel = (prdtClNm?: string): string => {
  if (!prdtClNm) return '기타';
  // "지갑 > 여성용 지갑" → "지갑"
  let base = prdtClNm.split('>')[0].trim();
  if (!base) return '기타';
  // "기타물품" → "기타"
  if (base.endsWith('물품')) {
    base = base.replace(/물품$/, '');
  }
  return base || '기타';
};

/**
 * 홈 검색창 아래 분류 바로가기. 누르면 그 낱말로 서버 검색을 한다.
 * 서버 검색이 분류명(prdtClNm)도 찾기 때문에 대분류 이름을 그대로 쓴다.
 * "기타"는 "현금 > 기타"처럼 모든 대분류의 소분류에 들어 있어 좁혀 주지 못하므로 뺀다.
 */
export const CATEGORY_SHORTCUTS: string[] = [
  '지갑',
  '휴대폰',
  '카드',
  '가방',
  '전자기기',
  '의류',
  '귀금속'
];
