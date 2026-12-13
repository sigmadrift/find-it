import { useAuthGuard } from '@/features/auth/model/useAuthGuard';
import { useBookmarkStore } from '@/features/bookmark/model/bookmarkStore';
import { formatCategoryLabel } from '@/shared/config/categoryMeta';
import type { AllData } from '@/types/types';

export type ItemKind = 'get' | 'lost';

/** 카드와 대장이 함께 쓰는 한 물품. 습득물과 분실물의 서로 다른 필드를 같은 이름으로 맞춘다. */
export interface ItemRow {
  id: string;
  name: string;
  category: string;
  prdtClNm: string;
  place: string;
  /** 원본 YYYYMMDD */
  rawDate: string;
  image?: string;
  to: string;
}

export const toItemRow = (item: AllData, kind: ItemKind): ItemRow =>
  kind === 'get'
    ? {
        id: item.atcId,
        name: item.fdPrdtNm || '이름 미상',
        category: formatCategoryLabel(item.prdtClNm),
        prdtClNm: item.prdtClNm,
        place: item.depPlace || '장소 미상',
        rawDate: item.fdYmd,
        image: item.fdFilePathImg,
        to: `/getlist/detail/${item.atcId}`
      }
    : {
        id: item.atcId,
        name: item.lstPrdtNm || '이름 미상',
        category: formatCategoryLabel(item.prdtClNm),
        prdtClNm: item.prdtClNm,
        place: item.lstPlace || '장소 미상',
        rawDate: item.lstYmd,
        to: `/lostlist/detail/${item.atcId}`
      };

/** 물품 북마크 상태와 토글. 게스트면 로그인 페이지로 보낸다. */
export const useItemBookmark = (row: ItemRow, kind: ItemKind) => {
  const ensureAuth = useAuthGuard();
  const bookmarked = useBookmarkStore((s) => s.ids.has(row.id));
  const toggleBookmark = useBookmarkStore((s) => s.toggle);

  const toggle = () => {
    if (!ensureAuth()) return;
    void toggleBookmark({
      itemId: row.id,
      itemType: kind,
      name: row.name,
      place: row.place,
      imageUrl: row.image,
      category: row.category,
      itemDate: row.rawDate
    });
  };

  return { bookmarked, toggle };
};
