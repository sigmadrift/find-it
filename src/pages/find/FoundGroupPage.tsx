import { Helmet } from 'react-helmet-async';
import { useParams } from 'react-router-dom';
import ItemListView from '@/widgets/item-list/ui/ItemListView';
import { useFoundItemsInfinite } from '@/entities/found/model/useFoundItemsInfinite';
import { useHeaderConfig } from '@/widgets/header/model/HeaderConfigContext';
import { SITE_NAME } from '@/shared/config/pageMeta';

interface FoundGroupProps {
  /** 보관 장소로 묶은 목록인지, 분류로 묶은 목록인지. */
  by: 'place' | 'category';
}

/**
 * 보관 장소별, 분류별 습득물 목록. 검색엔진이 읽는 HTML은 서버가 같은 주소에서 먼저 내보내고,
 * 제목 모양("이름 습득물 N건 | 찾아줘!")을 서버와 맞춘다.
 */
const FoundGroup = ({ by }: FoundGroupProps) => {
  const { name = '' } = useParams();
  const query = useFoundItemsInfinite({
    filter: { [by]: name },
    query: { staleTime: 1000 * 60 * 5, gcTime: 1000 * 60 * 30 }
  });
  const title = `${name} 습득물`;
  const total = query.data?.pages[0]?.total;

  useHeaderConfig(
    () => ({ children: title, isShowPrev: true, empty: true }),
    [title]
  );

  return (
    <>
      <Helmet>
        <title>
          {total == null
            ? `${title} | ${SITE_NAME}`
            : `${title} ${total.toLocaleString('ko-KR')}건 | ${SITE_NAME}`}
        </title>
      </Helmet>
      <ItemListView
        itemType="get"
        title={title}
        scrollKey={`${by}:${name}`}
        emptyTitle="습득물이 없습니다."
        emptyDescription="이름이 바뀌었거나 보관 기간이 끝났을 수 있습니다. 전체 습득물에서 다시 찾아보세요."
        query={query}
      />
    </>
  );
};

export default FoundGroup;
