import { useState } from 'react';
import type { Exercise, ExerciseSet } from './types';
import { LetterBuilder } from './LetterBuilder';
import { MatchPairs } from './MatchPairs';
import { WordBank } from './WordBank';
import { WritingExercise } from './WritingExercise';
import { Icon } from './ui';

function render(ex: Exercise, onDone: (ok: boolean) => void) {
  switch (ex.kind) {
    case 'write':
      return <WritingExercise ex={ex} onDone={onDone} />;
    case 'wordbank':
      return <WordBank ex={ex} onDone={onDone} />;
    case 'match':
      return <MatchPairs ex={ex} onDone={onDone} />;
    case 'build':
      return <LetterBuilder ex={ex} onDone={onDone} />;
  }
}

/**
 * Plays a set of exercises in order, Duolingo style: a progress bar on top, one exercise
 * at a time, and anything missed comes back once at the end.
 */
export function Runner({ set, onExit }: { set: ExerciseSet; onExit: () => void }) {
  const [queue, setQueue] = useState(() => set.exercises.map((ex, i) => ({ ex, key: `${i}`, retry: false })));
  const [pos, setPos] = useState(0);
  const [firstTry, setFirstTry] = useState(0);
  const [doneCount, setDoneCount] = useState(0);
  const total = set.exercises.length;

  const onDone = (ok: boolean) => {
    const cur = queue[pos];
    if (ok) {
      setDoneCount((n) => n + 1);
      if (!cur.retry) setFirstTry((n) => n + 1);
    } else if (!cur.retry) {
      setQueue((q) => [...q, { ...cur, key: `${cur.key}r`, retry: true }]);
    } else {
      setDoneCount((n) => n + 1);
    }
    setPos((p) => p + 1);
  };

  const finished = pos >= queue.length;
  const progress = Math.min(1, doneCount / total);

  return (
    <div className="runner">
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
          <div className="progress-fill" style={{ transform: `scaleX(${progress})` }} />
        </div>
        <span className="runner-count">
          {Math.min(doneCount, total)}/{total}
        </span>
      </header>

      {finished ? (
        <div className="summary">
          <p className="summary-glyph" lang="ar" aria-hidden="true">
            أحسنت
          </p>
          <h2>{set.title} complete</h2>
          <p className="ex-sub">
            {firstTry} of {total} right on the first try.
          </p>
          <div className="summary-actions">
            <button type="button" className="btn btn-secondary" onClick={onExit}>
              Back to start
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setQueue(set.exercises.map((ex, i) => ({ ex, key: `${i}-again`, retry: false })));
                setPos(0);
                setFirstTry(0);
                setDoneCount(0);
              }}
            >
              Practice again
            </button>
          </div>
        </div>
      ) : (
        <main className="runner-main" key={queue[pos].key}>
          {queue[pos].retry && <p className="retry-note">Another try at one you missed.</p>}
          {render(queue[pos].ex, onDone)}
        </main>
      )}
    </div>
  );
}
