import {
  useInfiniteQuery,
  UseInfiniteQueryOptions
} from '@tanstack/react-query';
import { ITEM_PAGE_SIZE, ItemPage, nextItemPageParam } from '@/types/types';
import { searchFoundItems } from '@/features/search/api/searchItems';
import type { ItemSearchParams } from '@/features/search/model/searchParams';

type SearchFindQueryOptions = Omit<
  UseInfiniteQueryOptions<ItemPage, Error>,
  'queryKey' | 'queryFn' | 'initialPageParam' | 'getNextPageParam' | 'select'
>;

interface UseSearchFindInfiniteOptions {
  enabled?: boolean;
  pageSize?: number;
  query?: SearchFindQueryOptions;
}

export const useSearchFindInfinite = (
  search: ItemSearchParams,
  options?: UseSearchFindInfiniteOptions
) => {
  const pageSize = options?.pageSize ?? ITEM_PAGE_SIZE;

  return useInfiniteQuery<ItemPage, Error>({
    queryKey: ['searchFindResult', search, pageSize],
    initialPageParam: 0,
    enabled: options?.enabled,
    queryFn: async ({ pageParam }) =>
      searchFoundItems(search, typeof pageParam === 'number' ? pageParam : 0, pageSize),
    getNextPageParam: nextItemPageParam(pageSize),
    ...options?.query
  });
};
