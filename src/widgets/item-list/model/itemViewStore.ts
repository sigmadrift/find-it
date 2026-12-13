import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** 물품 목록 보기 방식. 카드형이 기본이다. */
export type ItemView = 'card' | 'list';

const DEFAULT_VIEW: ItemView = 'card';

const isItemView = (value: unknown): value is ItemView =>
  value === 'card' || value === 'list';

interface ItemViewState {
  view: ItemView;
  setView: (view: ItemView) => void;
}

/** 고른 보기는 localStorage에 남아 새로고침과 다른 목록 화면에서도 유지된다. */
export const useItemViewStore = create<ItemViewState>()(
  persist(
    (set) => ({
      view: DEFAULT_VIEW,
      setView: (view) => set({ view })
    }),
    {
      name: 'item-view',
      partialize: ({ view }) => ({ view }),
      // 저장값이 없거나 알 수 없는 값이면 카드형으로 둔다.
      merge: (persisted, current) => {
        const view = (persisted as { view?: unknown } | undefined)?.view;
        return { ...current, view: isItemView(view) ? view : DEFAULT_VIEW };
      }
    }
  )
);
