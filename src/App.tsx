import { useEffect, useMemo, useState } from 'react';
import { findSet } from './content/sample';
import { findLesson, isPart, nextAfter, partSet } from './course';
import { drillSet, findDrill, type DrillId } from './course/drills';
import { recordPart } from './course/progress';
import { dueKeys, loadReview, recordResult, reviewSet, useReview } from './course/review';
import { PARTS } from './course/types';
import { Runner } from './exercises/Runner';
import { FreeWrite } from './screens/FreeWrite';
import { Home } from './screens/Home';
import { LessonOverview } from './screens/LessonOverview';
import { PenLab } from './screens/PenLab';
import { Settings } from './screens/Settings';

/**
 * Hash routes, so the app works opened straight from a file:
 * #/ (course tab), #/practice[/<module>] (practice tab), #/drill/<drill>/<scope>/<round>, #/review/<round>,
 * #/course/<lesson>, #/course/<lesson>/<part>, #/run/<set>, #/free, #/pen, #/settings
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

  // A drill round is drawn once per route; "New round" moves to the next round number.
  const drill = useMemo(() => {
    if (!route.startsWith('drill/')) return null;
    const [id, scope = 'all', round = '1'] = route.slice(6).split('/');
    const set = findDrill(id) ? drillSet(id as DrillId, scope) : null;
    return set ? { id, scope, round: Number(round) || 1, set } : null;
  }, [route]);

  // A review round is the items due when it opens; finishing it reschedules them.
  const reviewState = useReview();
  const review = useMemo(() => {
    if (route !== 'review' && !route.startsWith('review/')) return null;
    const set = reviewSet(loadReview());
    return set ? { round: Number(route.split('/')[1]) || 1, set } : null;
  }, [route]);

  if (review) {
    const more = dueKeys(reviewState).length;
    return (
      <Runner
        key={route}
        set={review.set}
        onExit={() => go('practice')}
        onResult={recordResult}
        exitLabel="Back to practice"
        next={more ? { label: 'Next round', go: () => go(`review/${review.round + 1}`) } : undefined}
      />
    );
  }

  if (drill) {
    const back = drill.scope === 'all' ? 'practice' : `practice/${drill.scope}`;
    return (
      <Runner
        key={route}
        set={drill.set}
        onExit={() => go(back)}
        onResult={recordResult}
        exitLabel="Back to practice"
        next={{ label: 'New round', go: () => go(`drill/${drill.id}/${drill.scope}/${drill.round + 1}`) }}
      />
    );
  }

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
          onResult={recordResult}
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
  if (route === 'free') return <FreeWrite onExit={() => go('practice')} go={go} />;
  if (route === 'pen') return <PenLab onExit={home} />;
  if (route === 'settings') return <Settings onExit={home} />;
  if (route === 'practice' || route.startsWith('practice/')) return <Home go={go} tab="practice" scope={route.split('/')[1] ?? 'all'} />;
  // A review link with nothing due lands on the practice tab, which says when the next one is.
  if (route === 'review' || route.startsWith('review/')) return <Home go={go} tab="practice" scope="all" />;
  return <Home go={go} tab="course" />;
}
