import { useState } from 'react';
import { X } from 'lucide-react';
import ModalComp from '@/shared/ui/modal/ModalComp';
import EmptyState from '@/shared/ui/EmptyState';
import { useAuthStore } from '@/features/auth/model/authStore';
import { updateProfile } from '@/lib/api/profile';
import { logger } from '@/lib/utils/logger';

const Keyword = ({
  keyword,
  onDelete
}: {
  keyword: string;
  onDelete: (keyword: string) => void;
}) => (
  <li className="flex items-center gap-3 px-4 py-2">
    <span className="text-lead text-ink min-w-0 flex-1 truncate">{keyword}</span>
    <button
      type="button"
      onClick={() => onDelete(keyword)}
      aria-label={`${keyword} 삭제`}
      className="rounded-control text-body text-slate hover:bg-ground hover:text-lost -mr-2 flex h-9 shrink-0 items-center gap-1 px-2 transition-colors"
    >
      <X aria-hidden size={16} strokeWidth={1.75} />
      삭제
    </button>
  </li>
);

const Setting = () => {
  const user = useAuthStore((s) => s.user);
  const patchUser = useAuthStore((s) => s.patchUser);
  const [inputValue, setInputValue] = useState('');
  const [isCountModal, setIsCountModal] = useState(false);
  const [isDuplicate, setIsDuplicate] = useState(false);

  const keywordsArray = (user?.keywords ?? '')
    .split(/[,]\s*/)
    .filter(Boolean);

  const onClickConfirm = () => {
    setIsCountModal(false);
    setIsDuplicate(false);
  };

  const persist = async (next: string[]) => {
    if (!user) return;
    const joined = next.join(', ');
    patchUser({ keywords: joined });
    try {
      await updateProfile(user.id, { keywords: joined });
    } catch (error) {
      logger.error('키워드 저장 실패', error);
    }
  };

  const handleAddButton = () => {
    const newKeyword = inputValue.trim();
    if (!newKeyword) return;
    if (!user) {
      alert('로그인 후 이용해주세요.');
      return;
    }
    if (keywordsArray.length >= 10) {
      setIsCountModal(true);
      setInputValue('');
      return;
    }
    if (keywordsArray.includes(newKeyword)) {
      setIsDuplicate(true);
      setInputValue('');
      return;
    }
    void persist([...keywordsArray, newKeyword]);
    setInputValue('');
  };

  const handleClearButton = (keywordToDelete: string) => {
    void persist(keywordsArray.filter((k) => k !== keywordToDelete));
  };

  return (
    <div>
      <label
        htmlFor="keyword-input"
        className="text-body text-ink block font-semibold"
      >
        키워드
      </label>
      <p id="keyword-help" className="text-caption text-slate mt-0.5">
        찾는 물건의 키워드를 등록하면 새 습득물이 들어올 때 알려 드립니다.
        10개까지 등록할 수 있습니다.
      </p>
      <div className="mt-2 flex max-w-[440px] gap-2">
        <input
          id="keyword-input"
          aria-describedby="keyword-help"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleAddButton();
          }}
          placeholder="예: 에어팟, 검정 지갑"
          className="rounded-control border-line bg-paper text-lead text-ink placeholder:text-slate focus:border-signal focus:ring-signal h-11 min-w-0 flex-1 border px-3 outline-none transition-colors focus:ring-1"
        />
        <button
          type="button"
          onClick={handleAddButton}
          className="rounded-control bg-signal text-body hover:bg-signal/90 h-11 shrink-0 px-4 font-semibold text-white transition-colors"
        >
          등록
        </button>
      </div>

      <div className="mt-8 mb-3 flex items-baseline gap-2">
        <h2 className="text-lead text-ink font-bold">등록한 키워드</h2>
        <span className="text-body text-slate tabular-nums">
          {keywordsArray.length}/10
        </span>
      </div>

      {keywordsArray.length === 0 ? (
        <EmptyState
          title="등록한 키워드가 없습니다."
          description="위 입력창에 찾는 물건 이름을 넣고 등록하세요."
        />
      ) : (
        <ul className="border-line bg-paper divide-line -mx-4 divide-y overflow-hidden border-y md:rounded-surface md:mx-0 md:border">
          {keywordsArray.map((keyword, index) => (
            <Keyword key={index} keyword={keyword} onDelete={handleClearButton} />
          ))}
        </ul>
      )}

      {isCountModal && (
        <ModalComp
          children="키워드는 최대 10개 등록 가능합니다."
          confirmText="확인"
          onClickConfirm={onClickConfirm}
        />
      )}
      {isDuplicate && (
        <ModalComp
          children="이미 등록된 키워드입니다."
          confirmText="확인"
          onClickConfirm={onClickConfirm}
        />
      )}
    </div>
  );
};

export default Setting;
