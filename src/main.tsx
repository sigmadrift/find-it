import {createRoot} from 'react-dom/client';
import './main.css';
import App from '@/App.tsx';

// 배포 직후에는 열려 있던 화면이 사라진 조각 파일을 찾는다. 한 번 새로 받아 오고, 그래도 안 되면 오류 화면을 보인다.
const RELOADED_AT = 'chunk-reloaded-at';
window.addEventListener('vite:preloadError', (event) => {
  const last = Number(sessionStorage.getItem(RELOADED_AT));
  if (Date.now() - last < 10_000) return;
  sessionStorage.setItem(RELOADED_AT, String(Date.now()));
  event.preventDefault();
  window.location.reload();
});

createRoot(document.getElementById('root')!).render(<App/>);

