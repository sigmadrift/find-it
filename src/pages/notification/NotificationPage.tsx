import { useState } from 'react';
import Notice from '@/pages/notification/NoticePage';
import Setting from '@/pages/notification/SettingPage';
import { useHeaderConfig } from '@/widgets/header/model/HeaderConfigContext';
import Segmented from '@/shared/ui/Segmented';

type Tab = 'notice' | 'setting';

const TABS: { value: Tab; label: string }[] = [
  { value: 'notice', label: '받은 알림' },
  { value: 'setting', label: '키워드 관리' }
];

const Notification = () => {
  const [activeCategory, setActiveCategory] = useState<Tab>('notice');
  useHeaderConfig(
    () => ({ isShowPrev: true, children: '키워드 알림', empty: true }),
    []
  );

  return (
    <div className="min-h-nav-safe">
      <div className="mx-auto w-full max-w-[1120px] px-4 pt-5 pb-20 md:px-6 md:pt-10">
        <h1 className="text-display text-ink mb-6 hidden font-bold md:block">
          키워드 알림
        </h1>
        <div className="max-w-[720px]">
          <Segmented
            label="알림 화면"
            options={TABS}
            value={activeCategory}
            onChange={setActiveCategory}
          />
          <div className="mt-5">
            {activeCategory === 'notice' && (
              <Notice onGoSetting={() => setActiveCategory('setting')} />
            )}
            {activeCategory === 'setting' && <Setting />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Notification;
