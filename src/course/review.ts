import { useEffect, useState } from 'react';
import { cleanReview, readStored } from '../core/stored';
import { isGraded } from '../exercises/run';
import type { Exercise, ExerciseSet } from '../exercises/types';
import { MODULES } from '.';
import { DRILLS, drillPool } from './drills';

/**
 * Spaced review. Anything missed on the first try, in a lesson, a drill, or a review, joins
 * the review queue due right away. Each time it is then answered right it waits longer:
 * 1 day, then 3, 7, 14, and 30. After the last step it leaves the queue. Missing it again
 * starts it over. Kept in this browser only.
 */

export const REVIEW_KEY = 'qalam.review.v1';
const EVENT = 'qalam:review';
const DAY = 24 * 60 * 60 * 1000;

/** Days to wait after each correct answer in review */
export const STEPS = [1, 3, 7, 14, 30];

export interface ReviewEntry {
  /** 1 on joining; one more for each correct answer */
  step: number;
  /** When it is next due, in ms since the epoch */
  due: number;
  misses: number;
}

export type ReviewState = Record<string, ReviewEntry>;

/** A stable name for an exercise, so it can be found again after a reload. */
export function itemKey(ex: Exercise): string {
  switch (ex.kind) {
    case 'write':
      // The audio matters: two questions can share an answer.
      return `write|${ex.title ?? ex.mode}|${ex.audio ?? ''}|${ex.text}`;
    case 'wordbank':
      return `wordbank|${ex.prompt}|${ex.answers[0]?.join(' ')}`;
    case 'match':
      return `match|${ex.pairs.map((p) => `${p.a}=${p.b}`).join(',')}`;
    case 'build':
      return `build|${ex.word}`;
    case 'choose':
      // By vocabulary key, not by the answer's text: two words can share one English meaning.
      return `choose|${ex.variant}|${ex.key}`;
    case 'intro':
      // Never recorded (intro cards are not answers); named only so every kind has a key.
      return `intro|${ex.word}`;
    case 'compose':
      // Never recorded either: Write about it is marked by the learner, not graded.
      return `compose|${ex.prompt}`;
  }
}

/**
 * The stored queue, checked entry by entry (RT-02): an unsound entry is dropped, never thrown on.
 * Then checks an earlier build asked move to the word's current check (R-44 F6).
 */
export function loadReview(): ReviewState {
  return mapStaleChecks(cleanReview(readStored(REVIEW_KEY), STEPS.length + 1));
}

/**
 * R-44 F6: a New words check is named `choose|<kind>|<word>`, and each word now has one check, so
 * a check an earlier build asked (`choose|meaning|بيت` where the word is now checked as
 * `choose|heard|بيت`) moves to the word's current check with its schedule. If the current check
 * already has an entry, that one stays; of several old ones, the one due soonest moves. A key
 * whose word has no check now is kept as stored (review skips it).
 */
export function mapStaleChecks(state: ReviewState): ReviewState {
  let out: ReviewState | null = null;
  const idx = exerciseIndex();
  for (const [key, entry] of Object.entries(state)) {
    const m = /^choose\|[^|]*\|(.*)$/.exec(key);
    if (!m || idx.has(key)) continue;
    const now = currentCheck(m[1]);
    if (!now) continue;
    out ??= { ...state };
    delete out[key];
    const there = out[now];
    if (!there || (!(now in state) && entry.due < there.due)) out[now] = entry;
  }
  return out ?? state;
}

let checks: Map<string, string> | null = null;
/** The key of a word's New words check in this build, by its vocabulary key (the first in course order). */
function currentCheck(word: string): string | undefined {
  if (!checks) {
    checks = new Map();
    for (const k of exerciseIndex().keys()) {
      const m = /^choose\|[^|]*\|(.*)$/.exec(k);
      if (m && !checks.has(m[1])) checks.set(m[1], k);
    }
  }
  return checks.get(word);
}

export function saveReview(state: ReviewState) {
  try {
    localStorage.setItem(REVIEW_KEY, JSON.stringify(state));
  } catch {
    // storage full or blocked: the queue just is not kept
  }
  window.dispatchEvent(new Event(EVENT));
}

/**
 * Pure scheduling step, for testing. A miss always (re)starts the item, due now. A right
 * answer only counts once the item is due, so getting it right in a lesson the next morning
 * does not skip a step. Returns null when the item should not be (or no longer be) queued.
 */
export function nextEntry(prev: ReviewEntry | undefined, ok: boolean, now: number): ReviewEntry | null | 'same' {
  if (!ok) return { step: 1, due: now, misses: (prev?.misses ?? 0) + 1 };
  if (!prev) return null;
  if (prev.due > now) return 'same';
  if (prev.step > STEPS.length) return null;
  return { step: prev.step + 1, due: now + STEPS[prev.step - 1] * DAY, misses: prev.misses };
}

/** Record a first-try answer. Intro cards and Write about it are never recorded. */
export function recordResult(ex: Exercise, ok: boolean, now = Date.now()) {
  if (!isGraded(ex)) return;
  const state = loadReview();
  const key = itemKey(ex);
  const next = nextEntry(state[key], ok, now);
  if (next === 'same') return;
  if (next) state[key] = next;
  else if (key in state) delete state[key];
  else return;
  saveReview(state);
}

export function resetReview() {
  try {
    localStorage.removeItem(REVIEW_KEY);
  } catch {
    // nothing to clear
  }
  window.dispatchEvent(new Event(EVENT));
}

let index: Map<string, Exercise> | null = null;
/** Every exercise the course and the drills can produce, by key. */
function exerciseIndex(): Map<string, Exercise> {
  if (index) return index;
  index = new Map();
  const add = (ex: Exercise) => {
    if (isGraded(ex) && !index!.has(itemKey(ex))) index!.set(itemKey(ex), ex);
  };
  for (const m of MODULES) for (const l of m.lessons) for (const ex of Object.values(l.parts).flat()) add(ex);
  for (const d of DRILLS) for (const ex of drillPool(d.id, 'all')) add(ex);
  return index;
}

/** The exercise a review key names, if the course or the drills can still produce it (Keep writing's due pool, TO-20 F6). */
export const exerciseFor = (key: string): Exercise | undefined => exerciseIndex().get(key);

/** Whether a review key names an item the course or the drills can still produce. */
export const isKnownItem = (key: string) => exerciseIndex().has(key);

/** Keys due now that still exist in the course, soonest first. */
export function dueKeys(state: ReviewState, now = Date.now()): string[] {
  const idx = exerciseIndex();
  return Object.entries(state)
    .filter(([k, e]) => e.due <= now && idx.has(k))
    .sort((a, b) => a[1].due - b[1].due || b[1].misses - a[1].misses)
    .map(([k]) => k);
}

/** When the next item that is not yet due comes due, or null if none. */
export function nextDue(state: ReviewState, now = Date.now()): number | null {
  const idx = exerciseIndex();
  const later = Object.entries(state)
    .filter(([k, e]) => e.due > now && idx.has(k))
    .map(([, e]) => e.due);
  return later.length ? Math.min(...later) : null;
}

/** "later today", "tomorrow", "in 3 days", counted in calendar days */
export function whenFrom(due: number, now = Date.now()): string {
  const midnight = (t: number) => new Date(t).setHours(0, 0, 0, 0);
  const days = Math.round((midnight(due) - midnight(now)) / DAY);
  return days <= 0 ? 'later today' : days === 1 ? 'tomorrow' : `in ${days} days`;
}

export const REVIEW_SIZE = 10;

/** A round of review: the items due soonest. */
export function reviewSet(state: ReviewState, now = Date.now()): ExerciseSet | null {
  const idx = exerciseIndex();
  const keys = dueKeys(state, now).slice(0, REVIEW_SIZE);
  if (!keys.length) return null;
  return { id: 'review', title: 'Review', exercises: keys.map((k) => idx.get(k)!) };
}

export function useReview(): ReviewState {
  const [s, setS] = useState(loadReview);
  useEffect(() => {
    const on = () => setS(loadReview());
    window.addEventListener(EVENT, on);
    window.addEventListener('storage', on);
    // Items come due as time passes; look again every minute.
    const t = setInterval(on, 60_000);
    return () => {
      window.removeEventListener(EVENT, on);
      window.removeEventListener('storage', on);
      clearInterval(t);
    };
  }, []);
  return s;
}
