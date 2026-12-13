import { Link } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { searchCommunityPosts, CommunityPost } from '@/lib/api/community';
import { useHeaderConfig } from '@/widgets/header/model/HeaderConfigContext';
import { logger } from '@/lib/utils/logger';
import PostTable from '@/widgets/community/ui/PostTable';
import EmptyState from '@/shared/ui/EmptyState';

const SearchPost = () => {
  const [inputValue, setInputValue] = useState('');
  const [data, setData] = useState<CommunityPost[]>([]);
  // 결과가 없을 때 무엇을 찾았는지 보여 주려고 검색한 낱말을 둔다.
  const [noResultFor, setNoResultFor] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const submitInput = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      if (inputValue.trim() !== '') {
        const sanitized = inputValue.trim().replace(/"/g, '\\"');
        const result = await searchCommunityPosts(sanitized);
        setData(result);
        setNoResultFor(result.length === 0 ? inputValue.trim() : null);
      } else {
        setData([]);
        setNoResultFor(null);
      }
    } catch (error) {
      logger.error('게시물 검색 통신 에러', error);
    }
  };

  useHeaderConfig(
    () => ({ isShowPrev: true, children: '게시물 검색', empty: true }),
    []
  );

  return (
    <div className="min-h-nav-safe">
      <div className="mx-auto w-full max-w-[1120px] px-4 pt-5 pb-24 md:px-6 md:pt-10">
        <h1 className="text-display text-ink mb-6 hidden font-bold md:block">
          게시물 검색
        </h1>

        <form
          role="search"
          onSubmit={submitInput}
          className="rounded-control border-line bg-paper focus-within:border-signal focus-within:ring-signal flex h-12 max-w-[760px] items-stretch border focus-within:ring-1"
        >
          <input
            ref={inputRef}
            type="search"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="검색어를 입력하세요"
            aria-label="게시물 검색어"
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

        <div className="mt-5 md:mt-6">
          {data.length > 0 ? (
            <PostTable posts={data} />
          ) : noResultFor !== null ? (
            <EmptyState
              title={`'${noResultFor}'에 맞는 게시물이 없습니다.`}
              description="다른 낱말로 검색하거나 게시판 전체를 둘러보세요."
              action={
                <Link
                  to="/postlist"
                  className="text-signal underline-offset-4 hover:underline"
                >
                  게시판으로 가기
                </Link>
              }
            />
          ) : (
            <Link
              to="/postlist"
              className="text-body text-signal underline-offset-4 hover:underline"
            >
              게시판 전체 보기
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchPost;
