import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface NoticeItemProps {
  title: string;
  date: string;
  bodytext: string;
}

/** 공지 한 줄. 누르면 본문이 펼쳐진다. 목록 면(ul) 안에 둔다. */
const NoticeItem = ({ title, date, bodytext }: NoticeItemProps) => {
  const [isShow, setIsShow] = useState(false);
  const bodyId = useId();

  return (
    <li>
      <button
        type="button"
        aria-expanded={isShow}
        aria-controls={bodyId}
        onClick={() => setIsShow((v) => !v)}
        className="hover:bg-ground flex w-full items-center gap-3 px-4 py-3 text-left transition-colors focus-visible:-outline-offset-2"
      >
        <span className="min-w-0 flex-1">
          <span className="text-lead text-ink block font-semibold">{title}</span>
          <span className="text-caption text-slate block tabular-nums">
            {date}
          </span>
        </span>
        <ChevronDown
          aria-hidden
          size={18}
          strokeWidth={1.75}
          className={`text-slate shrink-0 ${isShow ? 'rotate-180' : ''}`}
        />
      </button>
      <p
        id={bodyId}
        hidden={!isShow}
        className="text-body text-ink px-4 pb-4"
      >
        {bodytext}
      </p>
    </li>
  );
};

export default NoticeItem;
