import { useEffect, useId, useRef } from 'react';

interface SelectCategoryListProps {
  title: string;
  dataList: string[];
  getSelectItem: (item: string) => void;
  onClose: () => void;
}

/** 하나를 고르는 목록. 모바일은 아래에서 올라오고, 데스크톱은 가운데 뜬다. */
const SelectCategoryList = ({
  title,
  dataList,
  getSelectItem,
  onClose
}: SelectCategoryListProps) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  const handleClickItem = (item: string) => {
    getSelectItem(item);
    onClose();
  };

  // 바깥을 누르면 닫는다.
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [onClose]);

  return (
    <div className="bg-ink/40 fixed inset-0 z-[10001]">
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="rounded-t-surface border-line bg-paper md:rounded-surface absolute bottom-0 left-1/2 pb-[env(safe-area-inset-bottom)] flex max-h-[75%] w-full max-w-[440px] -translate-x-1/2 flex-col border md:top-1/2 md:bottom-auto md:max-h-[70%] md:-translate-y-1/2"
      >
        <h3
          id={titleId}
          className="border-line text-lead text-ink shrink-0 border-b px-4 py-3 font-bold"
        >
          {title}
        </h3>
        <ul className="divide-line divide-y overflow-y-auto">
          {dataList.map((item, index) => (
            <li key={index}>
              <button
                type="button"
                onClick={() => handleClickItem(item)}
                className="text-lead text-ink hover:bg-ground w-full px-4 py-3 text-left transition-colors focus-visible:-outline-offset-2"
              >
                {item}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default SelectCategoryList;
