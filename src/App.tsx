import { useEffect, useState } from 'react';
import { findSet } from './content/sample';
import { Runner } from './exercises/Runner';
import { FreeWrite } from './screens/FreeWrite';
import { Home } from './screens/Home';
import { PenLab } from './screens/PenLab';
import { Settings } from './screens/Settings';

/** Hash routes, so the app works opened straight from a file: #/, #/run/<set>, #/pen, #/settings */
function useRoute(): [string, (r: string) => void] {
  const read = () => window.location.hash.replace(/^#\/?/, '');
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => setRoute(read());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return [route, (r: string) => (window.location.hash = `/${r}`)];
}

export function App() {
  const [route, go] = useRoute();
  const home = () => go('');

  if (route.startsWith('run/')) {
    const set = findSet(route.slice(4));
    if (set) return <Runner key={route} set={set} onExit={home} />;
  }
  if (route === 'free') return <FreeWrite onExit={home} go={go} />;
  if (route === 'pen') return <PenLab onExit={home} />;
  if (route === 'settings') return <Settings onExit={home} />;
  return <Home go={go} />;
}
