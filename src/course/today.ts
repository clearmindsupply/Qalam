import { shuffle } from '../core/geom';
import { isGraded } from '../exercises/run';
import type { ChooseExercise, Exercise, ExerciseSet, IntroExercise } from '../exercises/types';
import { resumeLesson, resumeLessons } from '../screens/path';
import { ALL_LESSONS, partsOf } from '.';
import { asMode, studiedLessons, writablesOf } from './drills';
import { wordsDone } from './keep';
import type { Progress } from './progress';
import type { CourseLesson } from './types';
import { itemKey, reviewSet, type ReviewState } from './review';
import { introOf, isWordsPartId, seeded } from './words';

/**
 * Today: one daily session that needs no choices. About 12 items, in this order:
 *
 * 1. up to 5 Review items that are due;
 * 2. writing from memory and from dictation, from the lessons the learner has studied (any part
 *    finished), or from the current unit before anything is finished;
 * 3. 2 new words, each shown on its card before it is checked (cold run TO-51 item 5: a check on a
 *    word never shown is a guess): the two cards, then the two checks, as a New words part has them.
 *    The checks come from New words parts not finished yet, starting at the current unit, the
 *    unit Continue points into (R-100), and going on through the rest of its module (R-106). A word
 *    whose New words part is finished, here or in another unit, is never offered as new. In a letters
 *    module the units after the current one are left out (R-114), since each unit's words and wrong
 *    options are chosen for the letters taught up to it (R-30). When fewer than 2 such words remain,
 *    Today shows what remains and its card says why.
 *
 * A card is an item in the count, as on the item counter: 12 items hold 2 cards. At least half the
 * items are pen items: when Review and the new words leave too little room, the last Review items
 * that are not writing step aside first, then a new word with its card. The same day always draws
 * the same writing and checks (seeded by the date); only Review changes as it is answered.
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
 * The unit the learner is on: the unit Continue points into (`resumeLesson`, R-100), so an Al-Kitaab
 * learner's new words come from their chapter, not from the first unfinished unit of Alif Baa, and a
 * replayed old part does not move them. Null when every part is done.
 */
export const currentLesson = (progress: Progress): CourseLesson | null => resumeLesson(progress);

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

/**
 * Why Today has fewer than TODAY_CHECKS new words: `left` is how many unmet words are left, those
 * drawn today and those Review asks today, which come back as new on a later day (INT-3). `module`
 * is the title of the module they were drawn from (null when every part of the course is done);
 * `letters` is set when, in a letters module, units after the current one still have new words,
 * which Today leaves for those units.
 */
export interface FewNewWords {
  left: number;
  module: string | null;
  letters: boolean;
}

/**
 * New words checks for Today, once per word, each unit's in a seeded order: from New words parts not
 * finished, from the current unit on through the rest of its module, in the order Continue looks
 * through them (`resumeLessons`). Never a word checked in a finished New words part (`wordsDone`),
 * nor an item Review already asks today. A letters module stops short of the units after the current
 * one (R-114). `few` is set when fewer than TODAY_CHECKS remain; a word Review holds today still
 * counts as left there, since its New words part is not finished (INT-3).
 */
function checks(progress: Progress, rand: () => number, taken: Set<string>): { items: ChooseExercise[]; few: FewNewWords | null } {
  const current = currentLesson(progress);
  const order = resumeLessons(progress);
  const k = order.findIndex((x) => x.lesson === current);
  if (!current || k < 0) return { items: [], few: { left: 0, module: null, letters: false } };
  const { module } = order[k];
  const at = module.lessons.indexOf(current);
  const met = wordsDone(progress);
  const seen = new Set<string>();
  const items: ChooseExercise[] = [];
  // Unmet words Review asks today: not offered as new today, but still left (INT-3).
  const held = new Set<string>();
  let letters = false;
  for (const { lesson } of order.slice(k).filter((x) => x.module === module)) {
    const unmet = partsOf(lesson)
      .filter((p) => isWordsPartId(p.id) && !progress[lesson.id]?.[p.id])
      .flatMap((p) => lesson.parts[p.id] ?? [])
      .filter((ex): ex is ChooseExercise => ex.kind === 'choose' && !met.has(ex.key));
    // A later unit of a letters module: its words wait for that unit (R-114).
    if (module.focus === 'letters' && module.lessons.indexOf(lesson) > at) {
      letters ||= unmet.length > 0;
      continue;
    }
    const open = unmet.filter((ex) => {
      if (!taken.has(itemKey(ex))) return true;
      held.add(ex.key);
      return false;
    });
    const pool = open.filter((ex) => !seen.has(ex.key) && seen.add(ex.key));
    items.push(...shuffle(pool, rand));
    if (items.length >= TODAY_CHECKS) return { items: items.slice(0, TODAY_CHECKS), few: null };
  }
  const waiting = [...held].filter((key) => !seen.has(key)).length;
  return { items, few: { left: items.length + waiting, module: module.title, letters } };
}

/** A Today session: its items in order, how many came from each source, and why it has fewer new words, if it does. */
export interface TodaySession extends ExerciseSet {
  review: number;
  writing: number;
  /** New words: each is two items, its card and then its check */
  checks: number;
  few: FewNewWords | null;
}

/** A new word's card, shown before its check: the word, its vowelled form, transliteration and meaning. */
export const cardFor = (check: ChooseExercise): IntroExercise => introOf(check.key);

/** Today's session, or null when there is nothing to draw from. `now` sets both the day and what Review has due. */
export function todaySet(progress: Progress, review: ReviewState, now: Date = new Date()): TodaySession | null {
  const rand = seeded(`today|${dayKey(now)}`);
  const due = (reviewSet(review, now.getTime())?.exercises ?? []).filter(isGraded).slice(0, TODAY_REVIEW);
  const taken = new Set(due.map(itemKey));
  const pen = penItems(progress, rand, taken);
  const { items: words, few } = checks(progress, rand, taken);

  const reviewItems = [...due];
  for (;;) {
    // Each new word takes two items: its card and its check.
    const room = Math.max(0, TODAY_SIZE - reviewItems.length - 2 * words.length);
    const writing = pen.slice(0, room);
    const penCount = writing.length + reviewItems.filter(isPen).length;
    const other = reviewItems.length + 2 * words.length - reviewItems.filter(isPen).length;
    if (penCount >= other) {
      const exercises = [...reviewItems, ...writing, ...words.map(cardFor), ...words];
      if (!exercises.length) return null;
      return { id: 'today', title: 'Today', exercises, review: reviewItems.length, writing: writing.length, checks: words.length, few };
    }
    // Too few pen items: the last Review item that is not writing steps aside, then a check.
    const k = reviewItems.map(isPen).lastIndexOf(false);
    if (k >= 0) reviewItems.splice(k, 1);
    else words.pop();
  }
}

const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/**
 * Why there are fewer new words, when the session shows every one that remains (R-106): "No other new
 * words are left in Al-Kitaab Part One." When the pen rule held one back, or Review asks one today
 * that will come back as new (INT-3), nothing is said.
 */
function fewText(s: TodaySession): string {
  const few = s.few;
  if (few?.left !== s.checks) return '';
  // It names only where the words are, which holds in every case: a learner may have gone ahead and
  // written a later unit's letters (TO-49 IV&V F-2), and a later unit may teach no letters, as unit 9 (F-3).
  // It reads as well before any lesson as after one, so it never says "next" (cold run TO-51 item 18).
  if (few.letters) return 'New words come in a later unit.';
  const where = few.module ? ` in ${few.module}` : '';
  return s.checks ? `No other new words are left${where}.` : `No new words are left${where}.`;
}

/**
 * What the Today card says: "12 items, 6 with the pen: 2 to review, 6 to write from what you have
 * studied, and 2 new words, each shown on its card, then checked." With fewer new words left, a
 * second sentence says so.
 */
export function todayText(s: TodaySession, studied: boolean): string {
  const pen = s.exercises.filter(isPen).length;
  const parts = [
    ...(s.review ? [`${s.review} to review`] : []),
    ...(s.writing ? [`${s.writing} to write from ${studied ? 'what you have studied' : 'this unit'}`] : []),
    ...(s.checks
      ? [`${count(s.checks, 'new word')}, ${s.checks === 1 ? 'shown on its card' : 'each shown on its card'}, then checked`]
      : []),
  ];
  const list = parts.length > 1 ? `${parts.slice(0, -1).join(', ')}, and ${parts.at(-1)}` : parts[0];
  const text = `${count(s.exercises.length, 'item')}, ${pen} with the pen: ${list}.`;
  const few = fewText(s);
  return few ? `${text} ${few}` : text;
}
