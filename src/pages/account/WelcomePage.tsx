import { Link } from 'react-router-dom';

const PRIMARY =
  'rounded-control bg-signal text-body hover:bg-signal/90 inline-flex h-11 items-center justify-center px-4 font-semibold text-white transition-colors';
const SECONDARY =
  'rounded-control border-line bg-paper text-body text-ink hover:bg-ground inline-flex h-11 items-center justify-center border px-4 font-semibold transition-colors';

/** 회원가입을 마친 뒤 보는 화면 */
const Welcome = () => (
  <div className="min-h-nav-safe">
    <div className="mx-auto w-full max-w-[1120px] px-4 pt-5 pb-16 md:px-6 md:pt-10">
      <div className="max-w-[440px]">
        <h1 className="text-title text-ink md:text-display font-bold">
          가입을 마쳤습니다
        </h1>
        <p className="text-body text-slate mt-2">
          이제 습득물을 북마크하고 키워드 알림을 걸어 둘 수 있습니다.
          잃어버린 물건부터 찾아보세요.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <Link to="/getlist" className={PRIMARY}>
            습득물 찾기
          </Link>
          <Link to="/" className={SECONDARY}>
            홈으로
          </Link>
        </div>
      </div>
    </div>
  </div>
);

export default Welcome;
