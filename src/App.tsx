import { useEffect, useState } from 'react';
import { findSet } from './content/sample';
import { findLesson, isPart, nextAfter, partSet } from './course';
import { recordPart } from './course/progress';
import { PARTS } from './course/types';
import { Runner } from './exercises/Runner';
import { FreeWrite } from './screens/FreeWrite';
import { Home } from './screens/Home';
import { LessonOverview } from './screens/LessonOverview';
import { PenLab } from './screens/PenLab';
import { Settings } from './screens/Settings';

/**
 * Hash routes, so the app works opened straight from a file:
 * #/, #/course/<lesson>, #/course/<lesson>/<part>, #/run/<set>, #/free, #/pen, #/settings
 */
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

  if (route.startsWith('course/')) {
    const [lessonId, part] = route.slice(7).split('/');
    const found = findLesson(lessonId);
    if (found && part && isPart(part)) {
      const next = nextAfter(lessonId, part);
      const nextLabel = next
        ? next.lessonId === lessonId
          ? `Next: ${PARTS.find((p) => p.id === next.part)!.label}`
          : `Next lesson`
        : undefined;
      return (
        <Runner
          key={route}
          set={partSet(found.lesson, part)}
          onExit={() => go(`course/${lessonId}`)}
          exitLabel="Back to lesson"
          onFinish={(firstTry, total) => recordPart(lessonId, part, firstTry, total)}
          next={
            next && nextLabel
              ? {
                  label: nextLabel,
                  go: () => go(next.lessonId === lessonId ? `course/${lessonId}/${next.part}` : `course/${next.lessonId}`),
                }
              : undefined
          }
        />
      );
    }
    if (found) return <LessonOverview key={route} lessonId={lessonId} go={go} />;
  }
  if (route.startsWith('run/')) {
    const set = findSet(route.slice(4));
    if (set) return <Runner key={route} set={set} onExit={home} />;
  }
  if (route === 'free') return <FreeWrite onExit={home} go={go} />;
  if (route === 'pen') return <PenLab onExit={home} />;
  if (route === 'settings') return <Settings onExit={home} />;
  return <Home go={go} />;
}
