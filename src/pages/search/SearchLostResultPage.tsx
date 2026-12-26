import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { readSearchParams } from '@/features/search/model/searchParams';
import { useSearchLostInfinite } from '@/features/search/api/useSearchLostInfinite';
import SearchResultView from '@/widgets/item-list/ui/SearchResultView';

const SearchLostResult = () => {
  const [params] = useSearchParams();
  const search = useMemo(() => readSearchParams(params), [params]);
  const query = useSearchLostInfinite(search, {
    enabled: search.keyword !== '',
    query: { retry: false, staleTime: 1000 * 60 * 5, gcTime: 1000 * 60 * 5 }
  });

  return <SearchResultView itemType="lost" search={search} query={query} />;
};

export default SearchLostResult;
