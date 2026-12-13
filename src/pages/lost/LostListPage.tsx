import ItemListView from '@/widgets/item-list/ui/ItemListView';
import { useLostItemsInfinite } from '@/entities/lost/model/useLostItemsInfinite';
import { useHeaderConfig } from '@/widgets/header/model/HeaderConfigContext';

const LostList = () => {
  const query = useLostItemsInfinite({
    query: { staleTime: 1000 * 60 * 5, gcTime: 1000 * 60 * 30 }
  });

  useHeaderConfig(() => ({ children: '분실물', empty: true }), []);

  return (
    <ItemListView
      itemType="lost"
      title="분실물"
      scrollKey="lostlist"
      emptyTitle="아직 등록된 분실물이 없습니다."
      emptyDescription="잠시 후 다시 확인해 주세요."
      query={query}
    />
  );
};

export default LostList;
