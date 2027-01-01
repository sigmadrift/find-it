import { matchPath } from 'react-router-dom';
import table from './pageMeta.json';

export const SITE_NAME = '찾아줘!';

export interface PageMeta {
  title: string;
  description: string;
  index: boolean;
}

interface Entry {
  title: string;
  description?: string;
  index?: boolean;
}

const entries = Object.entries(table as Record<string, Entry>);
const home = (table as Record<string, Entry>)['/'];

// 표에 없는 주소(없는 페이지 포함)는 검색에 싣지 않는다.
export const pageMetaOf = (pathname: string): PageMeta => {
  const found = entries.find(([pattern]) => matchPath(pattern, pathname));
  if (!found) {
    return { title: SITE_NAME, description: home.description ?? '', index: false };
  }
  const [pattern, entry] = found;
  return {
    title: pattern === '/' ? entry.title : `${entry.title} - ${SITE_NAME}`,
    description: entry.description ?? home.description ?? '',
    index: entry.index === true
  };
};
