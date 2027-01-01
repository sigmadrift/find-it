// 화면 경로가 세 곳에 적혀 있다: 라우터, Caddy 규칙, 페이지 정보 표.
// 어긋나면 새 화면이 404로 나가거나 검색에 실리지 않으므로 빌드 전에 맞춰 본다.
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const toAlt = (path) => path.replace(/^\//, '').replace(/:\w+/g, '[^/]+');

const meta = JSON.parse(read('src/shared/config/pageMeta.json'));
// 서버가 내보내는 화면은 Caddy 가 @server 로 넘기므로 @screen 에 없다.
const served = Object.keys(meta).filter((path) => meta[path].server);
const routes = [...read('src/app/router/AppRouter.tsx').matchAll(/path="([^"]+)"/g)]
  .map((m) => m[1])
  .filter((path) => path !== '*');
const router = routes.filter((path) => !served.includes(path));
const caddy = read('deploy/findit-web.caddy');

const caddyAlts = (name) => {
  const line = caddy.match(new RegExp(`@${name} (?:not )?path_regexp \\^/\\((.*)\\)/\\?\\$`));
  if (!line) {
    throw new Error(`deploy/findit-web.caddy 에 @${name} 규칙이 없습니다.`);
  }
  return line[1].split('|');
};

const problems = [];
const compare = (label, expected, actual) => {
  const missing = expected.filter((x) => !actual.includes(x));
  const extra = actual.filter((x) => !expected.includes(x));
  if (missing.length || extra.length) {
    problems.push(`${label}: 빠짐 [${missing.join(', ')}] 남음 [${extra.join(', ')}]`);
  }
};

compare('Caddy @screen 과 라우터', router.map(toAlt), caddyAlts('screen'));
compare(
  'Caddy @hidden 과 pageMeta.json 의 index',
  Object.entries(meta).filter(([, entry]) => entry.index).map(([path]) => toAlt(path)),
  caddyAlts('hidden')
);
const proxied = (caddy.match(/@server path (.*)/)?.[1] ?? '').split(/\s+/);
compare(
  'Caddy @server 와 pageMeta.json 의 server',
  served.map((path) => path.replace(/:\w+/g, '*')),
  proxied.filter((path) => path !== '/sitemap.xml')
);
const unknown = Object.keys(meta).filter((path) => !routes.includes(path));
if (unknown.length) {
  problems.push(`pageMeta.json 에만 있는 경로: ${unknown.join(', ')}`);
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`화면 경로 ${routes.length}개가 라우터, Caddy, 페이지 정보 표에서 일치합니다.`);
