import type { Exercise } from './types';

/**
 * The Runner's queue, as pure steps so the rules can be tested without a screen. Anything
 * missed on the first try comes back once at the end. Intro cards are not answers: they move
 * the bar along but never count as right or wrong, never come back, and are never reported.
 */

interface QueueItem {
  ex: Exercise;
  key: string;
  retry: boolean;
  /** The item's place in the set it came from, kept by its retry */
  index: number;
}

export interface RunState {
  queue: QueueItem[];
  pos: number;
  /** Graded items right on the first try */
  firstTry: number;
  /** Items finished, intro cards included (drives the progress bar) */
  done: number;
}

/** Whether an exercise is an answer that counts: intro cards are not, and neither is Write about it (marked by the learner). */
export const isGraded = (ex: Exercise) => ex.kind !== 'intro' && ex.kind !== 'compose';

/** Graded items in a set: the total reported when it is finished. */
export const gradedCount = (exercises: Exercise[]) => exercises.filter(isGraded).length;

export function startRun(exercises: Exercise[], tag = ''): RunState {
  return { queue: exercises.map((ex, i) => ({ ex, key: `${i}${tag}`, retry: false, index: i })), pos: 0, firstTry: 0, done: 0 };
}

/**
 * Finish the current item. `report` says whether this was a first-try answer to pass on to
 * review (never for an intro card or a retry).
 */
export function advance(s: RunState, ok: boolean): { state: RunState; report: boolean } {
  const cur = s.queue[s.pos];
  if (!cur) return { state: s, report: false };
  const next = { ...s, pos: s.pos + 1 };
  if (!isGraded(cur.ex)) return { state: { ...next, done: s.done + 1 }, report: false };
  if (ok) return { state: { ...next, done: s.done + 1, firstTry: s.firstTry + (cur.retry ? 0 : 1) }, report: !cur.retry };
  if (!cur.retry) return { state: { ...next, queue: [...s.queue, { ...cur, key: `${cur.key}r`, retry: true }] }, report: true };
  return { state: { ...next, done: s.done + 1 }, report: false };
}

/**
 * Whether an item that ends with `ok` was written with the pen and passed (TO-52 A): a writing item
 * whose answer passed, on its first appearance or on its retry. A skipped item, one filled in or
 * shown, and any tap item are not.
 */
export const passedWithPen = (ex: Exercise, ok: boolean) => ok && ex.kind === 'write';
