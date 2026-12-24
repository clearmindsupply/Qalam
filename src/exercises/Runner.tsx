import { useEffect, useRef, useState } from 'react';
import { getSettings } from '../core/settings';
import { MODULES } from '../course';
import { arabic } from '../script/arabic';
import { layoutLine } from '../writing/layout';
import { gateRunning } from '../writing/padGate';
import { scopeFor } from '../writing/recognize';
import { buildModelsIdle, idleSlice, type IdleBuild, type Slice } from '../writing/wordModel';
import { loadStats, type GrantResult } from '../course/stats';
import { dayKey } from '../course/today';
import { CompleteScreen, formatTime, type StatTile } from './CompleteScreen';
import type { Exercise, ExerciseSet } from './types';
import { ChooseExercise } from './ChooseExercise';
import { IntroCard, type IntroNext } from './IntroCard';
import { LetterBuilder } from './LetterBuilder';
import { MatchPairs } from './MatchPairs';
import { advance, gradedCount, isGraded, passedWithPen, startRun } from './run';
import { nextCombo, type Reward } from './tries';
import { WordBank } from './WordBank';
import { WritingExercise } from './WritingExercise';
import { StatsBar, type DrawerEvent } from '../screens/StatsBar';
import { Icon } from './ui';

/** Where an intro card sits among the set's intro cards, and what comes next. */
interface IntroPlace {
  index: number;
  count: number;
  next: IntroNext;
}

/** What follows an intro card: another card, writing the word, or a check. */
const nextOf = (ex: Exercise | undefined): IntroNext => (ex?.kind === 'intro' ? 'card' : ex?.kind === 'write' ? 'write' : 'check');

function render(ex: Exercise, onDone: (ok: boolean) => void, onAnswer: (ok: boolean) => Reward | null, intro: IntroPlace) {
  switch (ex.kind) {
    case 'intro':
      return <IntroCard ex={ex} index={intro.index} count={intro.count} next={intro.next} onDone={onDone} />;
    case 'choose':
      return <ChooseExercise ex={ex} onDone={onDone} onAnswer={onAnswer} />;
    case 'write':
      return <WritingExercise ex={ex} onDone={onDone} onAnswer={onAnswer} />;
    case 'wordbank':
      return <WordBank ex={ex} onDone={onDone} onAnswer={onAnswer} />;
    case 'match':
      return <MatchPairs ex={ex} onDone={onDone} onAnswer={onAnswer} />;
    case 'build':
      return <LetterBuilder ex={ex} onDone={onDone} onAnswer={onAnswer} />;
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
  /**
   * Called once per first appearance of a graded item, at its first answer's check (addendum 4.1),
   * or with false when the item ends without one. Grants the XP; returns it with the grant.
   */
  onAnswer?: (ex: Exercise, ok: boolean) => { xp: number; grant: GrantResult } | null;
  /** Called with each first-try answer when the item is finished (retries and intro cards are not reported): review. */
  onResult?: (ex: Exercise, ok: boolean) => void;
  /**
   * Called once each time the set is finished, with graded items only (intro cards are not answers),
   * and what the run holds: `answered`, the answers the learner gave, right or wrong (a Skip is none).
   * Returns the XP it earned.
   */
  onFinish?: (firstTry: number, total: number, run: FinishedRun) => number | void;
  /** Label for the button that leaves after finishing */
  exitLabel?: string;
  /** Optional button to move on after finishing */
  next?: { label: string; go: () => void };
  /** Course parts and Today offer Keep writing when they are finished */
  keep?: () => void;
  /** A course part: a perfect one gets the teacher's mark (addendum 5.6) */
  part?: boolean;
  /** The summary's heading and note when every item was skipped, in place of "<title> complete" and NOTHING_ANSWERED (Today) */
  skipped?: { title: string; note: string };
}

/** What a finished run holds, beyond its first-try count. */
export interface FinishedRun {
  /** Answers the learner gave (a check, a finished match), right or wrong, retries included; a Skip is not one */
  answered: number;
  /** Places in the set of the writing items written with the pen and passed in this run (TO-52 A) */
  wrote: number[];
}

/** What the summary says when every item was skipped: no praise word, no XP (cold run TO-51 item 12). */
export const NOTHING_ANSWERED = 'Every item was skipped, so there is no XP this time.';

/** Today's summary when every item was skipped: Today is not done, so it does not say "complete" (TO-52 IV&V F-7, R-143). */
export const TODAY_NOT_DONE = {
  title: 'Today: every item skipped',
  note: 'Every item was skipped, so there is no XP this time, and Today is not done yet.',
};

/**
 * The same for a Today already done earlier in the day and played again with every item skipped: it stays done, as
 * the home card says (TO-52 IV&V N-1, R-144).
 */
export const TODAY_STILL_DONE = {
  title: 'Today: every item skipped',
  note: 'Every item was skipped, so there is no XP this time. Today stays done from earlier.',
};

/** Today's XP so far. */
const dayXp = () => loadStats().days[dayKey()]?.xp ?? 0;

/**
 * The words whose recognizer models the set's writing items will ask for: each writing item's lesson scope
 * (scopeFor, as WritingExercise and the pad gate take it), in item order, each word once.
 */
export function setScope(exercises: readonly Exercise[]): string[] {
  const out: string[] = [],
    seen = new Set<string>();
  for (const ex of exercises) {
    if (ex.kind !== 'write') continue;
    for (const w of scopeFor([ex.text, ...(ex.answers ?? []).map((a) => a.text)], MODULES).lesson)
      if (!seen.has(w)) {
        seen.add(w);
        out.push(w);
      }
  }
  return out;
}

/**
 * Build the set's word models in idle time from the moment it opens (TO-54 item G, cold run friction 27). Each writing
 * item builds its own lesson scope as it opens, but a New words part's first pad opens a moment before the learner
 * writes and checks, so most first checks came before the models were built and were graded by the shape check alone.
 * Started here, the models are built while the learner reads the word's card. One word per idle slice, never while a
 * pen or finger is down, as the item's own build does; models are cached by word, so the item's build then finds them.
 * The layout only sets each model's dot count, which the font gives the same at any pad size.
 */
function useSetModels(exercises: readonly Exercise[]) {
  // The set by its writing items' texts: cheap to compare, and the scope itself is worked out in idle time, not here,
  // so opening the set's first item does not wait for it (the course index is built on the first call).
  const key = exercises.map((ex) => (ex.kind === 'write' ? ex.text : '')).join('|');
  useEffect(() => {
    let down = false;
    const press = () => (down = true),
      lift = () => (down = false);
    document.addEventListener('pointerdown', press, true);
    document.addEventListener('pointerup', lift, true);
    document.addEventListener('pointercancel', lift, true);
    const slice: Slice = (fn) => {
      let stop = () => {};
      const tick = () => {
        // Not while a pen or finger is down, nor while a pad's gate is deciding (TO-54 IV&V F-5).
        if (!down && !gateRunning()) return fn();
        const h = setTimeout(() => (stop = idleSlice(tick)), 100);
        stop = () => clearTimeout(h);
      };
      stop = idleSlice(tick);
      return () => stop();
    };
    let build: IdleBuild | null = null;
    const stopScope = slice(() => {
      const words = setScope(exercises);
      if (words.length) build = buildModelsIdle(words, (t) => layoutLine(PREBUILD_PAD.w, PREBUILD_PAD.h, t, arabic), arabic, slice);
    });
    return () => {
      stopScope();
      build?.cancel();
      document.removeEventListener('pointerdown', press, true);
      document.removeEventListener('pointerup', lift, true);
      document.removeEventListener('pointercancel', lift, true);
    };
    // The set's writing items, by their texts: a new set object with the same items keeps the build going.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

/** A single word pad's size at 1368 px, for the models' dot counts (TO-54 item G). */
const PREBUILD_PAD = { w: 700, h: 260 };

export function Runner({ set, onExit, onAnswer, onResult, onFinish, exitLabel = 'Back to start', next, keep, part, skipped }: RunnerProps) {
  const [run, setRun] = useState(() => startRun(set.exercises));
  useSetModels(set.exercises);
  /** When this run started, the XP it has earned, today's XP when it started, and when it finished. */
  const [session, setSession] = useState(() => ({ start: Date.now(), xp: 0, dayStart: dayXp(), end: 0 }));
  const [hasKeys, setHasKeys] = useState(false);
  /** Right first answers in a row (addendum 4.1): first appearances only; visual, no XP. */
  const combo = useRef(0);
  /** The appearance whose first answer has been taken (its queue key) */
  const answeredKey = useRef<string | null>(null);
  /** Answers the learner gave in this run: an exercise's own check, never the miss a Skip stands for */
  const answers = useRef(0);
  /** The same count for rendering, so the summary knows at its first frame whether anything was answered */
  const [answeredN, setAnswered] = useState(0);
  /** Writing items written with the pen and passed in this run, by their place in the set */
  const wrote = useRef(new Set<number>());
  const [drawer, setDrawer] = useState<DrawerEvent | null>(null);
  const { queue, pos, firstTry, done: doneCount } = run;
  // The bar and the counter move with every card; the score counts answers only.
  const total = set.exercises.length;
  const graded = gradedCount(set.exercises);
  const intros: Exercise[] = set.exercises.filter((ex) => ex.kind === 'intro');

  /**
   * The first answer of an appearance (RT-6): only a first appearance of a graded item is granted,
   * once; a retry or a re-queued item earns nothing and leaves the run of right answers alone.
   */
  const answer = (ok: boolean): Reward | null => {
    const cur = queue[pos];
    if (!cur || cur.retry || !isGraded(cur.ex) || answeredKey.current === cur.key) return null;
    answeredKey.current = cur.key;
    const got = onAnswer?.(cur.ex, ok) ?? null;
    combo.current = nextCombo(combo.current, ok);
    const xp = got?.xp ?? 0;
    // The complete screen's XP earned is what was granted (F-9).
    if (xp) setSession((s) => ({ ...s, xp: s.xp + xp }));
    const g = got?.grant;
    if (g && g.dayAfter > g.dayBefore) setDrawer({ before: g.dayBefore, after: g.dayAfter, goal: g.goal, at: Date.now() });
    return { xp, combo: combo.current, goalMet: g?.goalMet };
  };

  /** An exercise reports an answer the learner gave. */
  const given = (ok: boolean): Reward | null => {
    answers.current++;
    setAnswered((n) => n + 1);
    return answer(ok);
  };

  const onDone = (ok: boolean) => {
    const cur = queue[pos];
    // An item ended without an answer (Skip) still has its first answer: a miss.
    if (cur && !cur.retry && isGraded(cur.ex) && answeredKey.current !== cur.key) answer(false);
    if (cur && passedWithPen(cur.ex, ok)) wrote.current.add(cur.index);
    const { state, report } = advance(run, ok);
    setRun(state);
    if (report) onResult?.(cur.ex, ok);
  };

  const finished = pos >= queue.length;
  // Nothing was answered: every graded item was skipped (cold run TO-51 item 12).
  const skippedAll = finished && graded > 0 && answeredN === 0;
  const progress = Math.min(1, doneCount / total);

  const reported = useRef(false);
  useEffect(() => {
    if (!finished) {
      reported.current = false;
      return;
    }
    if (reported.current) return;
    reported.current = true;
    const xp = onFinish?.(firstTry, graded, { answered: answers.current, wrote: [...wrote.current].sort((a, b) => a - b) });
    setSession((s) => ({ ...s, xp: s.xp + (xp || 0), end: Date.now() }));
  }, [finished, firstTry, graded, onFinish]);

  const again = () => {
    combo.current = 0;
    answers.current = 0;
    setAnswered(0);
    wrote.current = new Set();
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
        <StatsBar mode="compact" drawer={drawer} />
      </header>

      {finished ? (
        <CompleteScreen
          title={skippedAll && skipped ? skipped.title : `${set.title} complete`}
          perfect={graded > 0 && firstTry === graded}
          praise={!skippedAll}
          note={skippedAll ? (skipped?.note ?? NOTHING_ANSWERED) : undefined}
          mark={part}
          tiles={[
            { kind: 'xp', label: 'XP earned', value: session.xp, format: (n) => `+${n}` },
            ...(graded > 0 && !skippedAll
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
          {render(queue[pos].ex, onDone, given, {
            index: intros.indexOf(queue[pos].ex) + 1,
            count: intros.length,
            next: nextOf(queue[pos + 1]?.ex),
          })}
        </main>
      )}
    </div>
  );
}
