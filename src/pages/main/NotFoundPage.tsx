import { Link } from 'react-router-dom';
import EmptyState from '@/shared/ui/EmptyState';

const linkClass = 'text-signal underline-offset-4 hover:underline';

const NotFound = () => (
  <div className="mx-auto w-full max-w-[1120px] px-4 pt-5 md:px-6 md:pt-10">
    <EmptyState
      title="찾는 페이지가 없습니다."
      description="주소가 바뀌었거나 지워진 페이지입니다."
      action={
        <>
          <Link to="/" className={linkClass}>
            홈으로 가기
          </Link>
          <Link to="/getlist" className={linkClass}>
            습득물 목록 보기
          </Link>
        </>
      }
    />
  </div>
);

export default NotFound;
