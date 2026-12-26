import {
  useInfiniteQuery,
  UseInfiniteQueryOptions
} from '@tanstack/react-query';
import { ITEM_PAGE_SIZE, ItemPage, nextItemPageParam } from '@/types/types';
import { searchLostItems } from '@/features/search/api/searchItems';
import type { ItemSearchParams } from '@/features/search/model/searchParams';

type SearchLostQueryOptions = Omit<
  UseInfiniteQueryOptions<ItemPage, Error>,
  'queryKey' | 'queryFn' | 'initialPageParam' | 'getNextPageParam' | 'select'
>;

interface UseSearchLostInfiniteOptions {
  enabled?: boolean;
  pageSize?: number;
  query?: SearchLostQueryOptions;
}

export const useSearchLostInfinite = (
  search: ItemSearchParams,
  options?: UseSearchLostInfiniteOptions
) => {
  const pageSize = options?.pageSize ?? ITEM_PAGE_SIZE;

  return useInfiniteQuery<ItemPage, Error>({
    queryKey: ['searchLostResult', search, pageSize],
    initialPageParam: 0,
    enabled: options?.enabled,
    queryFn: async ({ pageParam }) =>
      searchLostItems(search, typeof pageParam === 'number' ? pageParam : 0, pageSize),
    getNextPageParam: nextItemPageParam(pageSize),
    ...options?.query
  });
};
