import { shuffle } from '../core/geom';
import { isGraded } from '../exercises/run';
import type { ChooseExercise, Exercise, ExerciseSet } from '../exercises/types';
import { nextNode } from '../screens/path';
import { ALL_LESSONS, partsOf } from '.';
import { asMode, studiedLessons, writablesOf } from './drills';
import type { Progress } from './progress';
import type { CourseLesson } from './types';
import { itemKey, reviewSet, type ReviewState } from './review';
import { seeded } from './words';

/**
 * Today: one daily session that needs no choices. About 12 items, in this order:
 *
 * 1. up to 5 Review items that are due;
 * 2. writing from memory and from dictation, from the lessons the learner has studied (any part
 *    finished), or from the current unit before anything is finished;
 * 3. 2 New words checks from the current unit: the lesson the learner finished a part of most
 *    recently, or the lesson after it once that one is complete (the learner studies out of
 *    order, so this is not the first unfinished part of the course).
 *
 * At least half the items are pen items: when Review and the checks leave too little room, the
 * last Review items that are not writing step aside first, then the checks. The same day always
 * draws the same writing and checks (seeded by the date); only Review changes as it is answered.
 */

export const TODAY_SIZE = 12;
export const TODAY_REVIEW = 5;
export const TODAY_CHECKS = 2;

/** A pen item: anything written on the pad. */
export const isPen = (ex: Exercise) => ex.kind === 'write';

/** The day a session belongs to, in local time: "2026-12-06". */
export function dayKey(d: Date = new Date()): string {
  const pad = (n: number, w = 2) => String(n).padStart(w, '0');
  return `${pad(d.getFullYear(), 4)}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/**
 * The unit the learner is on: the lesson of the part finished most recently (the later lesson on a
 * tie), or the next lesson when every part of it is done. With no progress, the first unfinished
 * lesson of the course.
 */
export function currentLesson(progress: Progress): CourseLesson | null {
  let at = '';
  let k = -1;
  ALL_LESSONS.forEach((l, i) => {
    const ids = partsOf(l).map((p) => p.id as string);
    for (const [part, r] of Object.entries(progress[l.id] ?? {}))
      if (ids.includes(part) && r && r.at >= at) {
        at = r.at;
        k = i;
      }
  });
  if (k < 0) return nextNode(progress)?.lesson ?? null;
  const lesson = ALL_LESSONS[k];
  const complete = partsOf(lesson).every((p) => progress[lesson.id]?.[p.id]);
  return complete ? (ALL_LESSONS[k + 1] ?? null) : lesson;
}

/** The lessons Today writes from: those with progress, else the current unit. */
export function todayLessons(progress: Progress): CourseLesson[] {
  const studied = studiedLessons(progress);
  if (studied.length) return studied;
  return [currentLesson(progress) ?? ALL_LESSONS[0]];
}

/**
 * Writing items from these lessons, in a seeded order: each item written from memory or from
 * dictation, alternating, never the same text twice, and never an item already in `taken`.
 */
function penItems(progress: Progress, rand: () => number, taken: Set<string>): Exercise[] {
  const out: Exercise[] = [];
  const texts = new Set<string>();
  shuffle(writablesOf(todayLessons(progress)), rand).forEach((ex) => {
    if (texts.has(ex.text)) return;
    // Alternate: memory, dictation, memory, ... Dictation needs audio, so without it the item is from memory.
    const item = out.length % 2 === 1 && ex.say ? asMode(ex, 'dictation') : asMode(ex, 'recall');
    if (taken.has(itemKey(item))) return;
    texts.add(ex.text);
    out.push(item);
  });
  return out;
}

/** New words checks of the current unit, once per word, in a seeded order. Falls back to the latest studied lesson with checks. */
function checks(progress: Progress, rand: () => number, taken: Set<string>): ChooseExercise[] {
  const current = currentLesson(progress);
  const candidates = [...(current ? [current] : []), ...studiedLessons(progress).reverse()];
  for (const lesson of candidates) {
    const seen = new Set<string>();
    const pool: ChooseExercise[] = [];
    for (const ex of Object.values(lesson.parts).flat())
      if (ex.kind === 'choose' && !seen.has(ex.key) && !taken.has(itemKey(ex))) {
        seen.add(ex.key);
        pool.push(ex);
      }
    if (pool.length) return shuffle(pool, rand).slice(0, TODAY_CHECKS);
  }
  return [];
}

/** A Today session: its items in order, and how many came from each source. */
export interface TodaySession extends ExerciseSet {
  review: number;
  writing: number;
  checks: number;
}

/** Today's session, or null when there is nothing to draw from. `now` sets both the day and what Review has due. */
export function todaySet(progress: Progress, review: ReviewState, now: Date = new Date()): TodaySession | null {
  const rand = seeded(`today|${dayKey(now)}`);
  const due = (reviewSet(review, now.getTime())?.exercises ?? []).filter(isGraded).slice(0, TODAY_REVIEW);
  const taken = new Set(due.map(itemKey));
  const pen = penItems(progress, rand, taken);
  const words = checks(progress, rand, taken);

  const reviewItems = [...due];
  for (;;) {
    const room = Math.max(0, TODAY_SIZE - reviewItems.length - words.length);
    const writing = pen.slice(0, room);
    const penCount = writing.length + reviewItems.filter(isPen).length;
    const other = reviewItems.length + words.length - reviewItems.filter(isPen).length;
    if (penCount >= other) {
      const exercises = [...reviewItems, ...writing, ...words];
      if (!exercises.length) return null;
      return { id: 'today', title: 'Today', exercises, review: reviewItems.length, writing: writing.length, checks: words.length };
    }
    // Too few pen items: the last Review item that is not writing steps aside, then a check.
    const k = reviewItems.map(isPen).lastIndexOf(false);
    if (k >= 0) reviewItems.splice(k, 1);
    else words.pop();
  }
}

const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** What the Today card says: "12 items, 8 with the pen: 2 to review, 8 to write from what you have studied, and 2 new words." */
export function todayText(s: TodaySession, studied: boolean): string {
  const pen = s.exercises.filter(isPen).length;
  const parts = [
    ...(s.review ? [`${s.review} to review`] : []),
    ...(s.writing ? [`${s.writing} to write from ${studied ? 'what you have studied' : 'this unit'}`] : []),
    ...(s.checks ? [count(s.checks, 'new word')] : []),
  ];
  const list = parts.length > 1 ? `${parts.slice(0, -1).join(', ')}, and ${parts.at(-1)}` : parts[0];
  return `${count(s.exercises.length, 'item')}, ${pen} with the pen: ${list}.`;
}
