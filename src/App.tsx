import { useEffect, useMemo, useRef, useState } from 'react';
import { findSet } from './content/sample';
import { findLesson, isPart, nextAfter, partLabel, partSet, unitLabelOf } from './course';
import { drillSet, findDrill, type DrillId } from './course/drills';
import { completesUnit } from './course/badges';
import { queueCelebration } from './course/celebrations';
import { loadProgress, recordPart } from './course/progress';
import { dueKeys, itemKey, loadReview, recordResult, reviewSet, useReview } from './course/review';
import { rewardAnswer, rewardFinish } from './course/rewards';
import { markTodayDone, todayFor, useToday } from './course/todayStore';
import type { Exercise } from './exercises/types';
import { KeepRunner } from './exercises/KeepRunner';
import { Runner, TODAY_NOT_DONE, TODAY_STILL_DONE, type FinishedRun } from './exercises/Runner';
import { Compose } from './screens/Compose';
import { FreeWrite } from './screens/FreeWrite';
import { Home } from './screens/Home';
import { LessonOverview } from './screens/LessonOverview';
import { Achievements } from './screens/Achievements';
import { CelebrateHost } from './screens/Celebrate';
import { markJustDone } from './screens/path';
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

/** The app: every screen sits inside one error boundary (R-40); celebrations play over it. */
export function App() {
  return (
    <ErrorBoundary>
      <div id="app-screen">
        <Screen />
      </div>
      <CelebrateHost />
    </ErrorBoundary>
  );
}

/** A first answer, at its check: XP for it (gamify spec 3.5, addendum 0.2 item 1). Returns the XP and the grant. */
const granted = (ex: Exercise, ok: boolean) => rewardAnswer(ex, ok);

/** A first-try answer, when the item is finished: the review queue as before. */
const answered = (ex: Exercise, ok: boolean) => recordResult(ex, ok);

/** A finished drill round, review round or Today session: +5, unless every item was skipped. */
const roundDone = (firstTry: number, total: number, run: FinishedRun) => rewardFinish('round', firstTry, total, new Date(), run.answered);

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

  // Today is the day's session, kept for the day; finishing it records each answer to review like any
  // round, and, when anything was answered, the home card then says it is done (TO-52 D).
  const today = useMemo(() => (route === 'today' ? todayFor(loadProgress(), loadReview()) : null), [route]);
  // Whether the day's Today is done now, from the live store: the session above was drawn before this run,
  // and Practice again replays it in place (TO-52 IV&V N-1, R-144).
  const stored = useToday();
  if (today) {
    const doneNow = stored?.day === today.day && stored.done;
    return (
      <Runner
        key={route}
        set={today}
        onExit={() => go(homeTab.current)}
        onAnswer={granted}
        onResult={answered}
        onFinish={(firstTry, total, run) => {
          // A session with every item skipped is not done: the card keeps offering it (TO-52 IV&V F-7, R-143).
          if (run.answered > 0) markTodayDone(today.day);
          return roundDone(firstTry, total, run);
        }}
        keep={() => go('keep')}
        skipped={doneNow ? TODAY_STILL_DONE : TODAY_NOT_DONE}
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
        onAnswer={granted}
        onResult={answered}
        onFinish={roundDone}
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
        onAnswer={granted}
        onResult={answered}
        onFinish={roundDone}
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
      // Into another lesson: "Next chapter", "Next unit" or "Next lesson", as that lesson's module names it (40B-14).
      const nextModule = next ? findLesson(next.lessonId)?.module : undefined;
      const nextLabel = next
        ? next.lessonId === lessonId
          ? `Next: ${partLabel(found.lesson, next.part)}`
          : `Next ${nextModule ? unitLabelOf(nextModule).toLowerCase() : 'lesson'}`
        : undefined;
      return (
        <Runner
          key={route}
          set={partSet(found.lesson, part)}
          onExit={() => go(`course/${lessonId}`)}
          exitLabel="Back to lesson"
          part
          onAnswer={granted}
          onResult={answered}
          onFinish={(firstTry, total, run) => {
            const before = loadProgress();
            // Written items by key, so a part reordered by a later build still credits the same items.
            const exercises = partSet(found.lesson, part).exercises;
            recordPart(
              lessonId,
              part,
              firstTry,
              total,
              new Date(),
              run.wrote.map((i) => itemKey(exercises[i])),
            );
            // The unit moment (addendum 5.3): this part finished the lesson.
            if (completesUnit(before, loadProgress(), lessonId)) queueCelebration({ kind: 'moment', id: `unit:${lessonId}` });
            markJustDone(lessonId, part);
            return rewardFinish('part', firstTry, total, new Date(), run.answered);
          }}
          keep={() => go(`keep/${lessonId}`)}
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
  // Keep writing: from the Practice tab or the path's end (#/keep), or from the end of a lesson part (#/keep/<lesson>).
  if (route === 'keep' || route.startsWith('keep/')) {
    const focus = route.slice(5);
    const lessonId = focus && findLesson(focus) ? focus : undefined;
    return <KeepRunner key={route} focus={lessonId} onExit={() => go(lessonId ? `course/${lessonId}` : homeTab.current)} />;
  }
  if (route.startsWith('run/')) {
    const set = findSet(route.slice(4));
    if (set) return <Runner key={route} set={set} onExit={home} />;
  }
  if (route === 'achievements' || route.startsWith('achievements/'))
    return <Achievements key={route} section={route.split('/')[1]} go={go} />;
  if (route === 'free') return <FreeWrite onExit={() => go('practice')} go={go} />;
  if (route === 'pen') return <PenLab onExit={home} />;
  if (route === 'settings') return <Settings onExit={home} />;
  if (route === 'practice' || route.startsWith('practice/')) return <Home go={go} tab="practice" scope={route.split('/')[1]} />;
  // A review link with nothing due lands on the practice tab, which says when the next one is.
  if (route === 'review' || route.startsWith('review/')) return <Home go={go} tab="practice" />;
  return <Home go={go} tab="course" />;
}
