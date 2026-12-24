import '@fontsource/baloo-2/500.css';
import '@fontsource/baloo-2/700.css';
import '@fontsource/baloo-2/800.css';
import './styles.css';
import './engine/steady';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';

// An iPhone keeps the app asleep for days, so a new version is looked for whenever the first page comes back
// on the screen. It also starts only there, never in the middle of a lesson.
const inLesson = () => !!document.querySelector('.session');
registerSW({
  immediate: true,
  onRegisteredSW: (_url, reg) => document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && !inLesson()) reg?.update().catch(() => {});
  }),
  onNeedReload: () => {
    const start = () => { if (inLesson()) setTimeout(start, 1500); else window.location.reload(); };
    start();
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
