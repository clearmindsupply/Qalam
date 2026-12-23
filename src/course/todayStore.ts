import { createStore, isBool, isInt, isObj, isText, readStored } from '../core/stored';
import type { ChooseExercise, Exercise } from '../exercises/types';
import { ALL_LESSONS, partsOf } from '.';
import { asMode, studiedLessons, writablesOf } from './drills';
import type { Progress } from './progress';
import { exerciseFor, itemKey, type ReviewState } from './review';
import { isDayKey } from './stats';
import { cardFor, dayKey, todayLessons, todaySet, type FewNewWords, type TodaySession } from './today';
import { isWordsPartId } from './words';

/**
 * The day's Today session, kept for the day (cold run TO-51 item 7, TO-52 D). It is drawn the first
 * time Today is looked at on a day and stored, so the home card's counts and the session it starts
 * stay the same all day, however Review and the course change; once it is finished the card says so.
 * Only the items' names are stored; the items are found again in the course, and if one cannot be
 * (another build of Qalam) the day is drawn again.
 */

export const TODAY_KEY = 'qalam.today.v1';
const storage = createStore({ key: TODAY_KEY, event: 'qalam:today', load: () => loadToday(), refreshMs: 60_000 });

export interface StoredToday {
  v: 1;
  day: string;
  /** The graded items in order, by review key: Review, writing, then the new words' checks */
  keys: string[];
  review: number;
  writing: number;
  checks: number;
  few: FewNewWords | null;
  /** Whether the learner had studied anything when it was drawn (the card's wording) */
  studied: boolean;
  /** Finished once today */
  done: boolean;
}

/** The day's session, with the day it belongs to, how the card words it, and whether it is done. */
export interface TodayOfDay extends TodaySession {
  day: string;
  studied: boolean;
  done: boolean;
}

const MAX_KEYS = 40;
const MAX_KEY = 4000;

function cleanFew(v: unknown): FewNewWords | null | undefined {
  if (v === null) return null;
  if (!isObj(v) || !isInt(v.left, 0, 10_000) || !isBool(v.letters)) return undefined;
  if (v.module !== null && !isText(v.module, 200)) return undefined;
  return { left: v.left, module: v.module, letters: v.letters };
}

/** A stored day with every value checked, or undefined. */
export function cleanToday(v: unknown): StoredToday | undefined {
  if (!isObj(v) || v.v !== 1 || !isDayKey(v.day) || !Array.isArray(v.keys) || v.keys.length > MAX_KEYS) return undefined;
  if (!v.keys.every((k) => isText(k, MAX_KEY))) return undefined;
  const n = (x: unknown) => (isInt(x, 0, MAX_KEYS) ? x : -1);
  const [review, writing, checks] = [n(v.review), n(v.writing), n(v.checks)];
  if (review < 0 || writing < 0 || checks < 0 || review + writing + checks !== v.keys.length) return undefined;
  const few = cleanFew(v.few);
  if (few === undefined || !isBool(v.studied) || !isBool(v.done)) return undefined;
  return { v: 1, day: v.day, keys: v.keys, review, writing, checks, few, studied: v.studied, done: v.done };
}

export function loadToday(): StoredToday | undefined {
  return cleanToday(readStored(TODAY_KEY));
}

/** Every New words check of the course, by review key. */
let checksByKey: Map<string, ChooseExercise> | null = null;
function courseCheck(key: string): ChooseExercise | undefined {
  if (!checksByKey) {
    checksByKey = new Map();
    for (const l of ALL_LESSONS)
      for (const p of partsOf(l))
        if (isWordsPartId(p.id)) for (const ex of l.parts[p.id] ?? []) if (ex.kind === 'choose') checksByKey.set(itemKey(ex), ex);
  }
  return checksByKey.get(key);
}

/**
 * The items a stored day names, found again: in today's own draw first, then as Today writes them from
 * the lessons studied (or the whole course), then among the course's checks and every item review can
 * name. Null when any is gone.
 */
function rebuild(s: StoredToday, fresh: TodaySession | null, progress: Progress): Exercise[] | null {
  const byKey = new Map<string, Exercise>((fresh?.exercises ?? []).map((ex) => [itemKey(ex), ex]));
  let pens: Map<string, Exercise> | null = null;
  const penItem = (key: string) => {
    if (!pens) {
      pens = new Map();
      for (const lessons of [todayLessons(progress), ALL_LESSONS])
        for (const w of writablesOf(lessons))
          for (const ex of [asMode(w, 'recall'), ...(w.say ? [asMode(w, 'dictation')] : [])])
            if (!pens.has(itemKey(ex))) pens.set(itemKey(ex), ex);
    }
    return pens.get(key);
  };
  const items: Exercise[] = [];
  s.keys.forEach((key, i) => {
    const inWriting = i >= s.review && i < s.review + s.writing;
    const ex = byKey.get(key) ?? (inWriting ? penItem(key) : undefined) ?? courseCheck(key) ?? exerciseFor(key);
    if (ex) items.push(ex);
  });
  if (items.length !== s.keys.length) return null;
  const checks = items.slice(s.review + s.writing);
  if (!checks.every((ex) => ex.kind === 'choose')) return null;
  return [...items.slice(0, s.review + s.writing), ...checks.map(cardFor), ...checks];
}

const toStored = (t: TodaySession, day: string, studied: boolean): StoredToday => {
  const graded = t.exercises.filter((ex) => ex.kind !== 'intro');
  return { v: 1, day, keys: graded.map(itemKey), review: t.review, writing: t.writing, checks: t.checks, few: t.few, studied, done: false };
};

/**
 * The day's Today: the stored one when it is today's and its items are all found, else a fresh draw,
 * stored for the rest of the day. Null when there is nothing to draw from. `stored` is what the caller
 * last read (Home's hook); anything but today's is read again from storage.
 */
export function todayFor(
  progress: Progress,
  review: ReviewState,
  now: Date = new Date(),
  stored: StoredToday | undefined = loadToday(),
): TodayOfDay | null {
  const day = dayKey(now);
  const fresh = todaySet(progress, review, now);
  // A value read before today's was stored (or on another day) is read again, so a draw is never stored twice.
  const s = stored?.day === day ? stored : loadToday();
  if (s?.day === day) {
    const exercises = rebuild(s, fresh, progress);
    if (exercises)
      return {
        id: 'today',
        title: 'Today',
        exercises,
        review: s.review,
        writing: s.writing,
        checks: s.checks,
        few: s.few,
        day,
        studied: s.studied,
        done: s.done,
      };
  }
  if (!fresh) return null;
  const studied = studiedLessons(progress).length > 0;
  storage.write(toStored(fresh, day, studied));
  return { ...fresh, day, studied, done: false };
}

/** Today was finished: the card says so for the rest of the day. */
export function markTodayDone(day: string) {
  const s = loadToday();
  if (s?.day !== day || s.done) return;
  storage.save({ ...s, done: true });
}

/** The stored day, read again when it changes, from another window too, and every minute (a new day). */
export function useToday(): StoredToday | undefined {
  return storage.useStore();
}
