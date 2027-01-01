import {
  useInfiniteQuery,
  UseInfiniteQueryOptions
} from '@tanstack/react-query';
import { ITEM_PAGE_SIZE, ItemPage, nextItemPageParam } from '@/types/types';
import {
  getFoundItems,
  type FoundItemsFilter
} from '@/entities/found/api/getFoundItems';

export const FOUND_ITEMS_QUERY_KEY = 'foundItems';

type FoundItemsQueryOptions = Omit<
  UseInfiniteQueryOptions<ItemPage, Error>,
  'queryKey' | 'queryFn' | 'initialPageParam' | 'getNextPageParam' | 'select'
>;

interface UseFoundItemsInfiniteOptions {
  pageSize?: number;
  filter?: FoundItemsFilter;
  query?: FoundItemsQueryOptions;
}

export const useFoundItemsInfinite = (
  options?: UseFoundItemsInfiniteOptions
) => {
  const pageSize = options?.pageSize ?? ITEM_PAGE_SIZE;
  const filter = options?.filter ?? {};

  return useInfiniteQuery<ItemPage, Error>({
    queryKey: [FOUND_ITEMS_QUERY_KEY, pageSize, filter],
    initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      const page = typeof pageParam === 'number' ? pageParam : 0;
      return getFoundItems(page, pageSize, filter);
    },
    getNextPageParam: nextItemPageParam(pageSize),
    ...options?.query
  });
};
