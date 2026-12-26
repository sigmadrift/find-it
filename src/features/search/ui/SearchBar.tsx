import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { toSearchString } from '@/features/search/model/searchParams';
import { CATEGORY_SHORTCUTS } from '@/shared/config/categoryMeta';
import type { ItemKind } from '@/entities/item/model/itemRow';

const KINDS: Record<
  ItemKind,
  { label: string; placeholder: string; resultPath: string }
> = {
  get: {
    label: '습득물',
    placeholder: '물건 이름, 보관 장소',
    resultPath: '/searchfindresult'
  },
  lost: {
    label: '분실물',
    placeholder: '물건 이름, 분실 장소',
    resultPath: '/searchlostresult'
  }
};

interface SearchBarProps {
  defaultKind?: ItemKind;
  defaultKeyword?: string;
  /** 검색창 아래에 분류 바로가기 줄을 둔다. */
  withShortcuts?: boolean;
}

/** 습득물·분실물 검색 창구. 서버가 받는 조건(대상, 낱말)만 둔다. */
const SearchBar = ({
  defaultKind = 'get',
  defaultKeyword = '',
  withShortcuts = false
}: SearchBarProps) => {
  const navigate = useNavigate();
  const [kind, setKind] = useState<ItemKind>(defaultKind);
  const [input, setInput] = useState(defaultKeyword);

  const search = (term: string) => {
    const keyword = term.trim();
    if (!keyword) return;
    // 새 검색어는 분류와 기간을 비우고 시작한다.
    navigate(
      `${KINDS[kind].resultPath}?${toSearchString({ keyword, category: '', days: null })}`
    );
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    search(input);
  };

  return (
    <div>
      <form
        role="search"
        onSubmit={onSubmit}
        className="rounded-control border-line bg-paper focus-within:border-signal focus-within:ring-signal flex h-12 items-stretch border focus-within:ring-1"
      >
        <label className="border-line relative flex shrink-0 items-center border-r">
          <span className="sr-only">찾을 대상</span>
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as ItemKind)}
            className="rounded-l-control text-body text-ink focus-visible:outline-signal h-full cursor-pointer appearance-none bg-transparent pr-8 pl-3 font-semibold outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 md:pl-4"
          >
            {(Object.keys(KINDS) as ItemKind[]).map((k) => (
              <option key={k} value={k}>
                {KINDS[k].label}
              </option>
            ))}
          </select>
          <ChevronDown
            size={16}
            aria-hidden
            className="text-slate pointer-events-none absolute right-2.5"
          />
        </label>
        <input
          type="search"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={KINDS[kind].placeholder}
          aria-label={`${KINDS[kind].label} 검색어`}
          enterKeyHint="search"
          className="text-lead text-ink placeholder:text-slate min-w-0 flex-1 bg-transparent px-3 outline-none md:px-4"
        />
        <button
          type="submit"
          className="rounded-r-control bg-signal text-body hover:bg-signal/90 -my-px -mr-px shrink-0 px-5 font-semibold text-white transition-colors md:px-7"
        >
          검색
        </button>
      </form>

      {withShortcuts && (
        <nav aria-label="분류로 검색" className="mt-3 overflow-x-auto">
          <ul className="flex gap-x-4 whitespace-nowrap md:gap-x-5">
            {CATEGORY_SHORTCUTS.map((label) => (
              <li key={label}>
                <button
                  type="button"
                  onClick={() => search(label)}
                  className="text-body text-slate hover:text-ink py-1 underline-offset-4 transition-colors hover:underline"
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
};

export default SearchBar;
