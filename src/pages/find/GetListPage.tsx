import ItemListView from '@/widgets/item-list/ui/ItemListView';
import { useFoundItemsInfinite } from '@/entities/found/model/useFoundItemsInfinite';
import { useHeaderConfig } from '@/widgets/header/model/HeaderConfigContext';

const GetList = () => {
  const query = useFoundItemsInfinite({
    query: { staleTime: 1000 * 60 * 5, gcTime: 1000 * 60 * 30 }
  });

  useHeaderConfig(() => ({ children: '습득물', empty: true }), []);

  return (
    <ItemListView
      itemType="get"
      title="습득물"
      scrollKey="getlist"
      emptyTitle="아직 등록된 습득물이 없습니다."
      emptyDescription="잠시 후 다시 확인해 주세요."
      query={query}
    />
  );
};

export default GetList;
