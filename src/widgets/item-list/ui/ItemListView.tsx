import { useRef } from 'react';
import type { ItemKind } from '@/entities/item/model/itemRow';
import SearchBar from '@/features/search/ui/SearchBar';
import SiteFooter from '@/widgets/footer/ui/SiteFooter';
import ItemResults, {
  type ItemPagesQuery
} from '@/widgets/item-list/ui/ItemResults';
import EmptyState from '@/shared/ui/EmptyState';
import useScrollRestoration from '@/shared/hooks/useScrollRestoration';

interface ItemListViewProps {
  itemType: ItemKind;
  title: string;
  scrollKey: string;
  emptyTitle: string;
  emptyDescription: string;
  query: ItemPagesQuery;
}

const ItemListView = ({
  itemType,
  title,
  scrollKey,
  emptyTitle,
  emptyDescription,
  query
}: ItemListViewProps) => {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  useScrollRestoration(scrollContainerRef, scrollKey);

  return (
    <div ref={scrollContainerRef} className="h-nav-safe overflow-auto">
      <div className="mx-auto w-full max-w-[1120px] px-4 md:px-6">
        <div className="flex flex-col gap-4 pt-5 md:flex-row md:items-end md:justify-between md:gap-8 md:pt-10">
          <h1 className="text-display text-ink hidden font-bold md:block">
            {title}
          </h1>
          <div className="w-full md:max-w-[520px]">
            <SearchBar defaultKind={itemType} />
          </div>
        </div>

        <div className="mt-4 md:mt-6">
          <ItemResults
            kind={itemType}
            query={query}
            empty={
              <EmptyState title={emptyTitle} description={emptyDescription} />
            }
          />
        </div>

        <SiteFooter />
      </div>
    </div>
  );
};

export default ItemListView;
