import {
  useInfiniteQuery,
  UseInfiniteQueryOptions
} from '@tanstack/react-query';
import { ITEM_PAGE_SIZE, ItemPage, nextItemPageParam } from '@/types/types';
import { getLostItems } from '@/entities/lost/api/getLostItems';

export const LOST_ITEMS_QUERY_KEY = 'lostItems';

type LostItemsQueryOptions = Omit<
  UseInfiniteQueryOptions<ItemPage, Error>,
  'queryKey' | 'queryFn' | 'initialPageParam' | 'getNextPageParam' | 'select'
>;

interface UseLostItemsInfiniteOptions {
  pageSize?: number;
  query?: LostItemsQueryOptions;
}

export const useLostItemsInfinite = (
  options?: UseLostItemsInfiniteOptions
) => {
  const pageSize = options?.pageSize ?? ITEM_PAGE_SIZE;

  return useInfiniteQuery<ItemPage, Error>({
    queryKey: [LOST_ITEMS_QUERY_KEY, pageSize],
    initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      const page = typeof pageParam === 'number' ? pageParam : 0;
      return getLostItems(page, pageSize);
    },
    getNextPageParam: nextItemPageParam(pageSize),
    ...options?.query
  });
};
