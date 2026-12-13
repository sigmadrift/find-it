import NoticeItem from '@/features/notice/ui/NoticeItem';
import { useHeaderConfig } from '@/widgets/header/model/HeaderConfigContext';

const Notice = () => {
  useHeaderConfig(
    () => ({
      isShowPrev: true,
      children: '공지사항',
      empty: true
    }),
    []
  );

  return (
    <div className="min-h-nav-safe">
      <div className="mx-auto w-full max-w-[1120px] px-4 pt-5 pb-20 md:px-6 md:pt-10">
        <h1 className="text-display text-ink mb-6 hidden font-bold md:block">
          공지사항
        </h1>
        <ul className="border-line bg-paper divide-line -mx-4 max-w-[720px] divide-y overflow-hidden border-y md:rounded-surface md:mx-0 md:border">
          <NoticeItem
            title="찾아줘! 서비스가 오픈했습니다."
            date="2023.3.15"
            bodytext="안녕하세요, 분실물 검색 서비스 찾아줘!가 오픈했습니다. 많은 사랑 부탁드립니다."
          />
        </ul>
      </div>
    </div>
  );
};

export default Notice;
