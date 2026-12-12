import { Component, StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { loadFonts } from './core/fonts';
import { watchMotionSetting } from './core/motion';
import { installDebug } from './debug';
import './styles.css';

/** Shown instead of a blank page when the app cannot start (TO-33 Q-06, ruling R-81). */
export const START_FAILED = 'Qalam could not start. Your progress is saved. Close this page and open it again.';

/** The start failure message, in the error screen's style. */
function StartFailed() {
  return (
    <main className="crash">
      <p className="crash-text" role="alert">
        {START_FAILED}
      </p>
    </main>
  );
}

/** Catches a render error that gets past the app's own error boundary, so the page is never left blank. */
class StartGuard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? <StartFailed /> : this.props.children;
  }
}

/** Loading the app failed (a content error thrown while the course is built, for example): say so in plain HTML. */
function showStartFailure(error: unknown) {
  console.error('Qalam could not start.', error);
  const root = document.getElementById('root');
  if (!root) return;
  const main = document.createElement('main');
  main.className = 'crash';
  const p = main.appendChild(document.createElement('p'));
  p.className = 'crash-text';
  p.setAttribute('role', 'alert');
  p.textContent = START_FAILED;
  root.replaceChildren(main);
}

installDebug();
watchMotionSetting();

loadFonts()
  .finally(async () => {
    const { App } = await import('./App');
    createRoot(document.getElementById('root')!).render(
      <StrictMode>
        <StartGuard>
          <App />
        </StartGuard>
      </StrictMode>,
    );
  })
  .catch(showStartFailure);
