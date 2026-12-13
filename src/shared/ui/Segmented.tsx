import type { ReactNode } from 'react';

export interface SegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
}

interface SegmentedProps<T extends string> {
  /** 묶음 전체의 이름(스크린 리더용) */
  label: string;
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
}

/**
 * 하나만 고르는 사각 묶음. 보기 전환(ItemResults의 ViewToggle)과 같은 모양이다.
 * 칸이 많아 넘치면 묶음이 가로로 스크롤된다.
 */
const Segmented = <T extends string>({
  label,
  options,
  value,
  onChange
}: SegmentedProps<T>) => (
  <div className="max-w-full overflow-x-auto">
    <div
      role="group"
      aria-label={label}
      className="divide-line rounded-control border-line bg-paper inline-flex divide-x overflow-hidden border"
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={`text-body h-9 shrink-0 px-3.5 whitespace-nowrap transition-colors focus-visible:-outline-offset-2 ${
              selected
                ? 'bg-ground text-signal font-semibold'
                : 'text-slate hover:text-ink'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  </div>
);

export default Segmented;
