import { matchPath } from 'react-router-dom';
import table from './pageMeta.json';

export const SITE_NAME = '찾아줘!';

export interface PageMeta {
  title: string;
  description: string;
  index: boolean;
}

interface Entry {
  title?: string;
  /** 서버가 제목과 설명을 채워 내보내는 화면. 화면 쪽은 제목만 맞춰 쓴다. */
  server?: boolean;
  description?: string;
  index?: boolean;
}

const entries = Object.entries(table as Record<string, Entry>);
const home = (table as Record<string, Entry>)['/'];
const SITE_TITLE = home.title ?? SITE_NAME;

// 표에 없는 주소(없는 페이지 포함)는 검색에 싣지 않는다.
// 서버가 머리글을 채우는 화면은 null 이다.
export const pageMetaOf = (pathname: string): PageMeta | null => {
  const found = entries.find(([pattern]) => matchPath(pattern, pathname));
  if (found?.[1].server) {
    return null;
  }
  if (!found) {
    return { title: SITE_NAME, description: home.description ?? '', index: false };
  }
  const [pattern, entry] = found;
  return {
    title: pattern === '/' ? SITE_TITLE : `${entry.title} - ${SITE_NAME}`,
    description: entry.description ?? home.description ?? '',
    index: entry.index === true
  };
};
