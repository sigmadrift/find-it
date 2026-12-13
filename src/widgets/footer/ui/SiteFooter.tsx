import { Link } from 'react-router-dom';

const SOURCES = ['경찰청', '경기데이터드림', '대전교통공사'];

const LINKS = [
  { label: '게시판', to: '/postlist' },
  { label: '알림', to: '/notification' }
];

/** 데이터 출처와 보조 링크. 운영 주체·연락처처럼 확인되지 않은 정보는 두지 않는다. */
const SiteFooter = () => (
  <footer className="mt-12 border-t border-line pt-6 pb-8 text-caption text-slate">
    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
      <div className="space-y-1.5">
        <p>
          <span className="font-semibold text-ink">데이터 출처</span>
          <span className="ml-3">{SOURCES.join(', ')}</span>
        </p>
        <p>
          물건을 찾으러 가기 전에 보관 장소에 연락해 보관 중인지 확인하세요.
        </p>
      </div>
      <ul className="flex gap-x-5">
        {LINKS.map((link) => (
          <li key={link.to}>
            <Link
              to={link.to}
              className="text-slate underline-offset-4 hover:text-ink hover:underline"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  </footer>
);

export default SiteFooter;
