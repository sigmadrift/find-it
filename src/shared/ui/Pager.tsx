import { ChevronLeft, ChevronRight } from 'lucide-react';

const BUTTON =
  'rounded-control border-line bg-paper text-ink hover:bg-ground disabled:bg-ground disabled:text-slate flex h-9 w-9 items-center justify-center border transition-colors disabled:cursor-not-allowed';

interface PagerProps {
  /** 0부터 센 지금 쪽 */
  page: number;
  totalPages: number;
  /** 다음 쪽을 불러오는 중이면 누르지 못하게 한다. */
  busy: boolean;
  onChange: (page: number) => void;
}

/** 앞뒤 쪽으로 넘기는 단추. 한 쪽뿐이면 아무것도 그리지 않는다. */
const Pager = ({ page, totalPages, busy, onChange }: PagerProps) => {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="페이지" className="mt-5 flex items-center gap-3">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 0 || busy}
        className={BUTTON}
        aria-label="이전 페이지"
      >
        <ChevronLeft aria-hidden size={18} strokeWidth={1.75} />
      </button>
      <span className="text-body text-ink tabular-nums">
        {page + 1} / {totalPages}
      </span>
      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages - 1 || busy}
        className={BUTTON}
        aria-label="다음 페이지"
      >
        <ChevronRight aria-hidden size={18} strokeWidth={1.75} />
      </button>
    </nav>
  );
};

export default Pager;
