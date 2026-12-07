import { useEffect, useRef, useState } from 'react';
import type { Exercise, ExerciseSet } from './types';
import { ChooseExercise } from './ChooseExercise';
import { IntroCard, type IntroNext } from './IntroCard';
import { LetterBuilder } from './LetterBuilder';
import { MatchPairs } from './MatchPairs';
import { advance, gradedCount, startRun } from './run';
import { WordBank } from './WordBank';
import { WritingExercise } from './WritingExercise';
import { StatsBar } from '../screens/StatsBar';
import { Icon, Mixed } from './ui';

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
  /** Called with each first-try answer (retries and intro cards are not reported) */
  onResult?: (ex: Exercise, ok: boolean) => void;
  /** Called once each time the set is finished, with graded items only (intro cards are not answers) */
  onFinish?: (firstTry: number, total: number) => void;
  /** Label for the button that leaves after finishing */
  exitLabel?: string;
  /** Optional button to move on after finishing */
  next?: { label: string; go: () => void };
}

export function Runner({ set, onExit, onResult, onFinish, exitLabel = 'Back to start', next }: RunnerProps) {
  const [run, setRun] = useState(() => startRun(set.exercises));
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
    if (report) onResult?.(cur.ex, ok);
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
    onFinish?.(firstTry, graded);
  }, [finished, firstTry, graded, onFinish]);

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
        <div className="summary">
          <p className="summary-glyph" lang="ar" aria-hidden="true">
            أحسنت
          </p>
          <h2>
            <Mixed text={set.title} /> complete
          </h2>
          <p className="ex-sub">
            {firstTry} of {graded} right on the first try.
          </p>
          <div className="summary-actions">
            <button type="button" className="btn btn-secondary" onClick={onExit}>
              {exitLabel}
            </button>
            <button
              type="button"
              className={next ? 'btn btn-secondary' : 'btn btn-primary'}
              onClick={() => setRun(startRun(set.exercises, '-again'))}
            >
              Practice again
            </button>
            {next && (
              <button type="button" className="btn btn-primary" onClick={next.go}>
                {next.label}
              </button>
            )}
          </div>
        </div>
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
