import { useEffect, useMemo, useRef, useState } from 'react';
import { findSet } from './content/sample';
import { findLesson, isPart, nextAfter, partLabel, partSet } from './course';
import { drillSet, findDrill, type DrillId } from './course/drills';
import { loadProgress, recordPart } from './course/progress';
import { dueKeys, loadReview, recordResult, reviewSet, useReview } from './course/review';
import { todaySet } from './course/today';
import { Runner } from './exercises/Runner';
import { Compose } from './screens/Compose';
import { FreeWrite } from './screens/FreeWrite';
import { Home } from './screens/Home';
import { LessonOverview } from './screens/LessonOverview';
import { ErrorBoundary } from './screens/ErrorBoundary';
import { PenLab } from './screens/PenLab';
import { Settings } from './screens/Settings';

/**
 * Hash routes, so the app works opened straight from a file:
 * #/ (course tab), #/practice[/<scope>] (practice tab), #/drill/<drill>/<scope>/<round>, #/review/<round>,
 * #/today, #/course/<lesson>, #/course/<lesson>/<part>, #/run/<set>, #/free, #/pen, #/settings.
 * A scope is all, studied, a module id, or a lesson id; plain #/practice opens on the default scope.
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

/** The app: every screen sits inside one error boundary (R-40). */
export function App() {
  return (
    <ErrorBoundary>
      <Screen />
    </ErrorBoundary>
  );
}

/** The screen for the current route. */
function Screen() {
  const [route, go] = useRoute();
  const home = () => go('');
  // The home tab last shown, so leaving Today goes back to the tab it was started from.
  const homeTab = useRef('');
  if (route === '' || route === 'practice' || route.startsWith('practice/')) homeTab.current = route;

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

  // Today is drawn once per visit; finishing it records each answer to review like any round.
  const today = useMemo(() => (route === 'today' ? todaySet(loadProgress(), loadReview()) : null), [route]);
  if (today) {
    return (
      <Runner
        key={route}
        set={today}
        onExit={() => go(homeTab.current)}
        onResult={recordResult}
        exitLabel={homeTab.current.startsWith('practice') ? 'Back to practice' : 'Back to the course'}
      />
    );
  }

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
    const back = `practice/${drill.scope}`;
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
    if (found && part === 'compose' && isPart(part, found.lesson)) return <Compose key={route} lessonId={lessonId} go={go} />;
    if (found && part && isPart(part, found.lesson)) {
      const next = nextAfter(lessonId, part);
      const nextLabel = next ? (next.lessonId === lessonId ? `Next: ${partLabel(found.lesson, next.part)}` : `Next lesson`) : undefined;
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
  if (route === 'practice' || route.startsWith('practice/')) return <Home go={go} tab="practice" scope={route.split('/')[1]} />;
  // A review link with nothing due lands on the practice tab, which says when the next one is.
  if (route === 'review' || route.startsWith('review/')) return <Home go={go} tab="practice" />;
  return <Home go={go} tab="course" />;
}
