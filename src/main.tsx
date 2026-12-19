import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { loadFonts } from './core/fonts';
import { watchMotionSetting } from './core/motion';
import { installDebug } from './debug';
import './styles.css';

installDebug();
watchMotionSetting();

loadFonts().finally(async () => {
  const { App } = await import('./App');
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
