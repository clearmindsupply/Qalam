import type { Exercise, WriteExercise } from '../exercises/types';
import { resumeLesson, resumeLessons } from '../screens/path';
import { ALL_LESSONS, findLesson, MODULES, partsOf } from '.';
import { asMode, studiedLessons, writablesOf } from './drills';
import type { Progress } from './progress';
import { dueKeys, exerciseFor, type ReviewState } from './review';
import type { CourseLesson } from './types';
import { copyOf, introOf, isWordsPartId, lessonWords, recallOf, seeded, taughtLetters, writable } from './words';

/**
 * Keep writing (gamify spec section 6.2): an endless run of pen items that never runs out. Each slot
 * is, in order of priority: a missed item coming back, a new word's recall, a new word every 8th
 * slot, a review item that is due, or a weighted pick from what the learner has studied. Pure and
 * seeded: the same inputs always give the same session.
 */

/** Every 8th slot is a new word, so 7 practice items come between. */
export const NEW_EVERY = 8;
/** A text does not come back within this many items. */
export const COOLDOWN = 8;
/** A missed item returns after this many other items, once, in the same mode. */
export const RETRY_GAP = 3;
/** A new word's recall comes this many items after its copy. */
export const RECALL_GAP = 4;
/** Due review items asked per session, at most. */
export const MAX_DUE = 10;

type KeepSlotKind = 'retry' | 'recall' | 'new' | 'due' | 'studied';

export interface KeepSlot {
  kind: KeepSlotKind;
  /** What plays: one pen item, or a new word's intro card then its copy item */
  items: Exercise[];
  /** The text written, which the cooldown is kept by */
  text: string;
  /** The slot's place in the session, from 0 */
  index: number;
  /** A new word's VOCAB key, to add to the words Keep writing has introduced */
  newKey?: string;
}

interface Studied {
  ex: WriteExercise;
  lessonId: string;
}

interface NewWord {
  key: string;
  taught: Set<string> | null;
}

export interface KeepInput {
  progress: Progress;
  review: ReviewState;
  /** VOCAB keys Keep writing has already introduced */
  seen: readonly string[];
  /** The lesson the session was started from (the end of a part), if any */
  focus?: string;
  /** Local day key, for the seed */
  day: string;
  /** Sessions before this one, for the seed */
  sessions: number;
  /** Whether an Arabic voice is installed; without one, dictation is asked as recall */
  hasVoice: boolean;
  now?: number;
}

export interface KeepState {
  rand: () => number;
  due: WriteExercise[];
  studied: Studied[];
  newWords: NewWord[];
  focus?: string;
  recency: Map<string, number>;
  misses: Map<string, number>;
  hasVoice: boolean;
  /** Slots served so far */
  slot: number;
  /** Practice slots since the last new word */
  sinceNew: number;
  /** Texts asked, oldest first */
  recent: string[];
  lastAsked: Map<string, number>;
  retries: { ex: Exercise; at: number }[];
  recalls: { ex: WriteExercise; at: number }[];
  /** Texts missed this session */
  missed: Set<string>;
  /** Studied picks so far, for alternating recall and dictation */
  picks: number;
}

const isLetter = (text: string) => [...text].length === 1;

/** The lessons studied, or the unit Continue points into, with the session's own lesson always in. */
function scope(progress: Progress, focus?: string): CourseLesson[] {
  const lessons = studiedLessons(progress);
  const f = focus ? findLesson(focus)?.lesson : undefined;
  if (f && !lessons.includes(f)) lessons.push(f);
  if (lessons.length) return lessons;
  return [resumeLesson(progress) ?? ALL_LESSONS[0]];
}

/** Everything these lessons ask to be written, once per text, each with the first lesson that has it. */
function studiedPool(lessons: CourseLesson[]): Studied[] {
  const first = new Map<string, string>();
  for (const l of lessons) for (const ex of writablesOf([l])) if (!first.has(ex.text)) first.set(ex.text, l.id);
  return writablesOf(lessons).map((ex) => ({ ex, lessonId: first.get(ex.text) ?? lessons[0].id }));
}

/** 3, 2, 1 for the three lessons with the latest finished part. */
function recencyOf(progress: Progress): Map<string, number> {
  const latest: [string, string][] = [];
  for (const l of ALL_LESSONS) {
    const ids = partsOf(l).map((p) => p.id as string);
    const at = Object.entries(progress[l.id] ?? {})
      .filter(([p, r]) => ids.includes(p) && r)
      .map(([, r]) => r!.at)
      .sort()
      .at(-1);
    if (at) latest.push([l.id, at]);
  }
  latest.sort((a, b) => (a[1] < b[1] ? 1 : a[1] > b[1] ? -1 : 0));
  return new Map(latest.slice(0, 3).map(([id], i) => [id, 3 - i]));
}

/**
 * How often a text has been missed, from the review queue: every write entry for the text, summed,
 * capped at 3, and doubled while any of them is recently missed (step 1 or 2). TO-20 F6 asks for
 * the matching entries to be summed and then capped at 3; the cap applies to the miss count inside
 * the spec's term, so a recent miss still weighs double.
 */
export function missesOf(review: ReviewState): Map<string, number> {
  const sum = new Map<string, { misses: number; recent: boolean }>();
  for (const [key, e] of Object.entries(review)) {
    if (!key.startsWith('write|')) continue;
    const text = key.slice(key.lastIndexOf('|') + 1);
    const had = sum.get(text) ?? { misses: 0, recent: false };
    sum.set(text, { misses: had.misses + e.misses, recent: had.recent || e.step <= 2 });
  }
  return new Map([...sum].map(([t, s]) => [t, (s.recent ? 2 : 1) * Math.min(3, s.misses)]));
}

/** VOCAB keys checked in New words parts already finished. Today's new words leave these out too. */
export function wordsDone(progress: Progress): Set<string> {
  const out = new Set<string>();
  for (const l of ALL_LESSONS)
    for (const p of partsOf(l))
      if (isWordsPartId(p.id) && progress[l.id]?.[p.id]) for (const ex of l.parts[p.id] ?? []) if (ex.kind === 'choose') out.add(ex.key);
  return out;
}

/**
 * New words not met yet, and writable where they are taught, in the order Continue looks through the
 * units (R-100): from the unit Continue points into, on through the rest of its module, then the
 * modules after it. Modules before it are left out, so an Al-Kitaab learner is never given Alif Baa
 * words as new, however much of Alif Baa is left. Units before the start in that order are complete,
 * so their words are already met.
 */
export function newWordPool(progress: Progress, seen: readonly string[]): NewWord[] {
  const order = resumeLessons(progress);
  const k = order.findIndex((x) => x.lesson === resumeLesson(progress));
  if (k < 0) return [];
  const from = MODULES.indexOf(order[k].module);
  const skip = new Set([...seen, ...wordsDone(progress)]);
  const out: NewWord[] = [];
  for (const { module: m, lesson: l } of order.slice(k).filter((x) => MODULES.indexOf(x.module) >= from)) {
    const taught = taughtLetters(l, m);
    for (const key of lessonWords(l, m)) {
      if (skip.has(key) || !writable(key, taught)) continue;
      skip.add(key);
      out.push({ key, taught });
    }
  }
  return out;
}

export function startKeep(input: KeepInput): KeepState {
  const now = input.now ?? Date.now();
  const due = dueKeys(input.review, now)
    .map(exerciseFor)
    .filter((ex): ex is WriteExercise => ex?.kind === 'write')
    .slice(0, MAX_DUE);
  return {
    rand: seeded(`keep|${input.day}|${input.sessions}`),
    due,
    studied: studiedPool(scope(input.progress, input.focus)),
    newWords: newWordPool(input.progress, input.seen),
    focus: input.focus,
    recency: recencyOf(input.progress),
    misses: missesOf(input.review),
    hasVoice: input.hasVoice,
    slot: 0,
    sinceNew: 0,
    recent: [],
    lastAsked: new Map(),
    retries: [],
    recalls: [],
    missed: new Set(),
    picks: 0,
  };
}

const textOf = (ex: Exercise) => (ex.kind === 'write' ? ex.text : '');

const cooling = (s: KeepState, text: string) => s.recent.slice(-COOLDOWN).includes(text);

/** A studied item's weight (spec 6.2). */
export function weightOf(s: KeepState, x: Studied): number {
  const t = x.ex.text;
  return 1 + (s.misses.get(t) ?? 0) + (s.missed.has(t) ? 4 : 0) + (s.recency.get(x.lessonId) ?? 0) + (s.focus === x.lessonId ? 3 : 0);
}

/** A studied pick, asked alternately from memory and from dictation; letters and items without audio always from memory. */
function modeFor(s: KeepState, ex: WriteExercise): WriteExercise {
  const dictation = s.picks % 2 === 1 && !!ex.say && !isLetter(ex.text) && s.hasVoice;
  s.picks++;
  return asMode(ex, dictation ? 'dictation' : 'recall');
}

function pickStudied(s: KeepState): WriteExercise {
  const open = s.studied.filter((x) => !cooling(s, x.ex.text));
  if (!open.length) {
    // Every item is cooling down (a pool of 8 or fewer): the one asked longest ago.
    const least = [...s.studied].sort((a, b) => (s.lastAsked.get(a.ex.text) ?? -1) - (s.lastAsked.get(b.ex.text) ?? -1))[0];
    return modeFor(s, least.ex);
  }
  const weights = open.map((x) => weightOf(s, x));
  let r = s.rand() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < open.length; i++) {
    r -= weights[i];
    if (r < 0) return modeFor(s, open[i].ex);
  }
  return modeFor(s, open[open.length - 1].ex);
}

/** Whether a new word is left to introduce (the meter hides when not). */
export const hasNewWords = (s: KeepState) => s.newWords.length > 0;

/** The new-word meter: practice items since the last new word, out of 7. */
export const meterOf = (s: KeepState) => Math.min(NEW_EVERY - 1, s.sinceNew);

/** The next slot. Changes the state: call once per slot. */
export function nextSlot(s: KeepState): KeepSlot {
  const index = s.slot;
  let slot: KeepSlot;
  const retry = s.retries.findIndex((r) => r.at <= index);
  const recall = s.recalls.findIndex((r) => r.at <= index);
  const dueAt = s.due.findIndex((ex) => !cooling(s, ex.text));
  // A new word from the current unit can be a text just practised there (R-100): it waits out the cooldown too.
  const fresh = s.sinceNew >= NEW_EVERY - 1 ? s.newWords.findIndex((w) => !cooling(s, copyOf(w.key).text)) : -1;
  if (retry >= 0) {
    const [r] = s.retries.splice(retry, 1);
    slot = { kind: 'retry', items: [r.ex], text: textOf(r.ex), index };
  } else if (recall >= 0) {
    const [r] = s.recalls.splice(recall, 1);
    slot = { kind: 'recall', items: [r.ex], text: r.ex.text, index };
  } else if (fresh >= 0) {
    const [w] = s.newWords.splice(fresh, 1);
    const copy = copyOf(w.key);
    s.recalls.push({ ex: recallOf(w.key, w.taught), at: index + RECALL_GAP });
    slot = { kind: 'new', items: [introOf(w.key), copy], text: copy.text, index, newKey: w.key };
  } else if (dueAt >= 0) {
    const [ex] = s.due.splice(dueAt, 1);
    slot = { kind: 'due', items: [ex], text: ex.text, index };
  } else {
    const ex = pickStudied(s);
    slot = { kind: 'studied', items: [ex], text: ex.text, index };
  }
  s.sinceNew = slot.kind === 'new' ? 0 : s.sinceNew + 1;
  s.slot++;
  s.recent.push(slot.text);
  if (s.recent.length > 4 * COOLDOWN) s.recent.splice(0, s.recent.length - 4 * COOLDOWN);
  s.lastAsked.set(slot.text, index);
  return slot;
}

/** A graded pen item of a slot was answered. A first miss comes back once, after RETRY_GAP other items. */
export function answerKeep(s: KeepState, slot: KeepSlot, ex: Exercise, ok: boolean) {
  if (ok || ex.kind !== 'write') return;
  s.missed.add(ex.text);
  if (slot.kind !== 'retry') s.retries.push({ ex, at: slot.index + RETRY_GAP + 1 });
}
