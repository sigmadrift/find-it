import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { readSearchParams } from '@/features/search/model/searchParams';
import { useSearchFindInfinite } from '@/features/search/api/useSearchFindInfinite';
import SearchResultView from '@/widgets/item-list/ui/SearchResultView';

const SearchFindResult = () => {
  const [params] = useSearchParams();
  const search = useMemo(() => readSearchParams(params), [params]);
  const query = useSearchFindInfinite(search, {
    enabled: search.keyword !== '',
    query: { retry: false, staleTime: 1000 * 60 * 5, gcTime: 1000 * 60 * 5 }
  });

  return <SearchResultView itemType="get" search={search} query={query} />;
};

export default SearchFindResult;
