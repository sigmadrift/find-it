import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface ButtonSelectItemProps {
  firstName?: string;
  secondName?: string;
  onClickFirst?: () => void;
  onClickSecond?: () => void;
  disabledSecond: boolean;
}

const FIELD =
  'rounded-control border-line bg-paper text-lead text-ink hover:bg-ground disabled:bg-ground disabled:text-slate flex h-11 min-w-0 items-center justify-between gap-2 border px-3 transition-colors disabled:cursor-not-allowed';

/** 시/도, 군/구를 차례로 고르는 두 칸. 누르면 목록(SelectCategoryList)을 연다. */
const ButtonSelectItem = ({
  firstName = '시/도',
  secondName = '군/구',
  onClickFirst,
  onClickSecond,
  disabledSecond
}: ButtonSelectItemProps) => {
  // 시/도를 한 번 고르기 전에는 군/구를 열 수 없다.
  const [isActiveFirst, setIsActiveFirst] = useState(false);

  const onFirst = () => {
    setIsActiveFirst(true);
    onClickFirst?.();
  };

  return (
    <div className="grid grid-cols-2 gap-2">
      <button type="button" onClick={onFirst} className={FIELD}>
        <span className="truncate">{firstName}</span>
        <ChevronDown
          size={16}
          strokeWidth={1.75}
          aria-hidden
          className="text-slate shrink-0"
        />
      </button>
      <button
        type="button"
        onClick={onClickSecond}
        disabled={disabledSecond && !isActiveFirst}
        className={FIELD}
      >
        <span className="truncate">{secondName}</span>
        <ChevronDown
          size={16}
          strokeWidth={1.75}
          aria-hidden
          className="text-slate shrink-0"
        />
      </button>
    </div>
  );
};

export default ButtonSelectItem;
