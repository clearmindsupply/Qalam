import { useEffect, useRef, useState } from 'react';
import { getSettings } from '../core/settings';
import { loadStats } from '../course/stats';
import { dayKey } from '../course/today';
import { CompleteScreen, formatTime, type StatTile } from './CompleteScreen';
import type { Exercise, ExerciseSet } from './types';
import { ChooseExercise } from './ChooseExercise';
import { IntroCard, type IntroNext } from './IntroCard';
import { LetterBuilder } from './LetterBuilder';
import { MatchPairs } from './MatchPairs';
import { advance, gradedCount, startRun } from './run';
import { WordBank } from './WordBank';
import { WritingExercise } from './WritingExercise';
import { StatsBar } from '../screens/StatsBar';
import { Icon } from './ui';

/** Where an intro card sits among the set's intro cards, and what comes next. */
interface IntroPlace {
  index: number;
  count: number;
  next: IntroNext;
}

/** What follows an intro card: another card, writing the word, or a check. */
const nextOf = (ex: Exercise | undefined): IntroNext => (ex?.kind === 'intro' ? 'card' : ex?.kind === 'write' ? 'write' : 'check');

function render(ex: Exercise, onDone: (ok: boolean) => void, intro: IntroPlace) {
  switch (ex.kind) {
    case 'intro':
      return <IntroCard ex={ex} index={intro.index} count={intro.count} next={intro.next} onDone={onDone} />;
    case 'choose':
      return <ChooseExercise ex={ex} onDone={onDone} />;
    case 'write':
      return <WritingExercise ex={ex} onDone={onDone} />;
    case 'wordbank':
      return <WordBank ex={ex} onDone={onDone} />;
    case 'match':
      return <MatchPairs ex={ex} onDone={onDone} />;
    case 'build':
      return <LetterBuilder ex={ex} onDone={onDone} />;
    case 'compose':
      // Write about it has its own screen (screens/Compose.tsx); no set the Runner plays holds one.
      return null;
  }
}

/**
 * Plays a set of exercises in order, Duolingo style: a progress bar on top, one exercise
 * at a time, and anything missed comes back once at the end.
 */
export interface RunnerProps {
  set: ExerciseSet;
  onExit: () => void;
  /** Called with each first-try answer (retries and intro cards are not reported). Returns the XP it earned. */
  onResult?: (ex: Exercise, ok: boolean) => number | void;
  /** Called once each time the set is finished, with graded items only (intro cards are not answers). Returns the XP it earned. */
  onFinish?: (firstTry: number, total: number) => number | void;
  /** Label for the button that leaves after finishing */
  exitLabel?: string;
  /** Optional button to move on after finishing */
  next?: { label: string; go: () => void };
  /** Course parts and Today offer Keep writing when they are finished */
  keep?: () => void;
}

/** Today's XP so far. */
const dayXp = () => loadStats().days[dayKey()]?.xp ?? 0;

export function Runner({ set, onExit, onResult, onFinish, exitLabel = 'Back to start', next, keep }: RunnerProps) {
  const [run, setRun] = useState(() => startRun(set.exercises));
  /** When this run started, the XP it has earned, today's XP when it started, and when it finished. */
  const [session, setSession] = useState(() => ({ start: Date.now(), xp: 0, dayStart: dayXp(), end: 0 }));
  const [hasKeys, setHasKeys] = useState(false);
  const { queue, pos, firstTry, done: doneCount } = run;
  // The bar and the counter move with every card; the score counts answers only.
  const total = set.exercises.length;
  const graded = gradedCount(set.exercises);
  const intros: Exercise[] = set.exercises.filter((ex) => ex.kind === 'intro');

  const onDone = (ok: boolean) => {
    const cur = queue[pos];
    const { state, report } = advance(run, ok);
    setRun(state);
    if (report) {
      const xp = onResult?.(cur.ex, ok);
      if (xp) setSession((s) => ({ ...s, xp: s.xp + xp }));
    }
  };

  const finished = pos >= queue.length;
  const progress = Math.min(1, doneCount / total);

  const reported = useRef(false);
  useEffect(() => {
    if (!finished) {
      reported.current = false;
      return;
    }
    if (reported.current) return;
    reported.current = true;
    const xp = onFinish?.(firstTry, graded);
    setSession((s) => ({ ...s, xp: s.xp + (xp || 0), end: Date.now() }));
  }, [finished, firstTry, graded, onFinish]);

  const again = () => {
    setRun(startRun(set.exercises, '-again'));
    setSession({ start: Date.now(), xp: 0, dayStart: dayXp(), end: 0 });
  };

  return (
    <div
      className={`runner ${hasKeys ? 'has-keys' : ''}`}
      onKeyDownCapture={() => {
        if (!hasKeys) setHasKeys(true);
      }}
    >
      <header className="runner-top">
        <button type="button" className="icon-btn" onClick={onExit} aria-label="Close lesson">
          {Icon.close()}
        </button>
        <div
          className="progress"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={doneCount}
          aria-label={set.title}
        >
          <div className="progress-fill" style={{ width: `${progress * 100}%` }} />
        </div>
        <span className="runner-count">
          {Math.min(doneCount, total)}/{total}
        </span>
        <StatsBar mode="compact" />
      </header>

      {finished ? (
        <CompleteScreen
          title={`${set.title} complete`}
          perfect={graded > 0 && firstTry === graded}
          tiles={[
            { kind: 'xp', label: 'XP earned', value: session.xp, format: (n) => `+${n}` },
            ...(graded > 0
              ? [
                  {
                    kind: 'first',
                    label: firstTry === graded ? 'Perfect' : 'First try',
                    value: Math.round((100 * firstTry) / graded),
                    format: (n: number) => `${n}%`,
                  } satisfies StatTile,
                ]
              : []),
            { kind: 'time', label: 'Time', value: Math.max(0, (session.end || Date.now()) - session.start), format: formatTime },
          ]}
          goal={{ before: session.dayStart, after: dayXp(), goal: getSettings().dailyGoal }}
          back={{ label: exitLabel, run: onExit }}
          again={{ label: 'Practice again', run: again }}
          secondary={keep ? { label: 'Keep writing', run: keep } : undefined}
          primary={next ? { label: next.label, run: next.go } : { label: 'Continue', run: onExit }}
        />
      ) : (
        <main className="runner-main" key={queue[pos].key}>
          {queue[pos].retry && <p className="retry-note">Another try at one you missed.</p>}
          {render(queue[pos].ex, onDone, {
            index: intros.indexOf(queue[pos].ex) + 1,
            count: intros.length,
            next: nextOf(queue[pos + 1]?.ex),
          })}
        </main>
      )}
    </div>
  );
}
