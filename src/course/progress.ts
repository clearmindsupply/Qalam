import { cleanProgress, createStore, readStored } from '../core/stored';
import { gradedCount } from '../exercises/run';
import { findLesson } from '.';
import type { PartId } from './types';
import { isWordsPartId } from './words';

/** Course progress, kept in this browser only. */

export interface PartResult {
  /** Items right on the first try, best run so far */
  best: number;
  total: number;
  /** ISO date of the last finish */
  at: string;
  /**
   * ISO date of the first finish (R-101 F-2). Replays leave it alone, so where Continue goes follows
   * the learner's forward progress. Progress saved before it existed has none: `firstFinish` falls
   * back to `at`.
   */
  first?: string;
  /**
   * The writing items of the part written with the pen and passed, in any run (TO-52 A), by their
   * review key (`itemKey`), sorted. Keys, not places, so a later build that reorders a part still
   * credits the same items, and an item whose text or mode changed is simply not credited (TO-52
   * IV&V F-3). A record saved before it existed has none, and then counts every writing item of the
   * part as written, as Qalam did then: what was skipped back then cannot be told (`writtenIn`).
   */
  wrote?: string[];
}

/** When a part was first finished: its `first`, or `at` for a record saved before `first` existed. */
export const firstFinish = (r: PartResult): string => r.first ?? r.at;

export type Progress = Record<string, Partial<Record<PartId, PartResult>>>;

export const PROGRESS_KEY = 'qalam.course.v1';
const storage = createStore({ key: PROGRESS_KEY, event: 'qalam:progress', load: loadProgress });

/**
 * Stored progress, checked entry by entry (RT-02): an unsound entry is dropped, never thrown on.
 * Then New words records made for other words are dropped (R-44 F6).
 */
export function loadProgress(): Progress {
  return dropStaleWords(cleanProgress(readStored(PROGRESS_KEY)));
}

/** The graded count of a lesson's New words part as the course builds it now, or undefined if it has no such part. */
function wordsTotal(lessonId: string, part: string): number | undefined {
  const exercises = findLesson(lessonId)?.lesson.parts[part as PartId];
  return exercises?.length ? gradedCount(exercises) : undefined;
}

/**
 * R-44 F6: a New words record whose total differs from the part's graded count now was made
 * for other words (test build 1 held 8 words a part, this build 6), so it is dropped on load.
 * Records of other parts, and of lessons or parts this build does not have, are kept as stored.
 */
function dropStaleWords(p: Progress): Progress {
  let out: Progress | null = null;
  for (const [lessonId, parts] of Object.entries(p)) {
    for (const [part, r] of Object.entries(parts ?? {})) {
      if (!isWordsPartId(part)) continue;
      const total = wordsTotal(lessonId, part);
      if (total === undefined || r?.total === total) continue;
      out ??= { ...p };
      const kept = { ...out[lessonId] };
      delete kept[part];
      if (Object.keys(kept).length) out[lessonId] = kept;
      else delete out[lessonId];
    }
  }
  return out ?? p;
}

/** Replace all progress (loading a backup). */
export function saveProgress(p: Progress) {
  storage.save(p);
}

/**
 * Record a finished part. `firstTry` and `total` count graded items only (intro cards are not answers).
 * A changed total means the part itself changed, so an old best is not carried over (R-44 F5).
 * The first finish is kept through every replay (R-101 F-2); a record saved before it existed takes
 * its last finish as the first, so a replay does not move Continue for it either.
 */
export function recordPart(lessonId: string, part: PartId, firstTry: number, total: number, now = new Date(), wrote?: string[]) {
  const p = loadProgress();
  const prev = p[lessonId]?.[part];
  const same = prev?.total === total;
  const best = same ? Math.max(firstTry, prev.best) : firstTry;
  const at = now.toISOString();
  // The written record is by item key, so it holds across a changed total: a replay never lowers it (R-144 N-2).
  const kept = mergeWrote(prev, wrote);
  p[lessonId] = { ...p[lessonId], [part]: { best, total, at, first: prev ? firstFinish(prev) : at, ...(kept ? { wrote: kept } : {}) } };
  saveProgress(p);
}

/**
 * The items written with the pen after a run (TO-52 A), by key: this run's added to the record's. A record
 * from before `wrote` existed counts every item, so it stays as it is: a replay never takes away
 * what it counted. Keys name items, not places, so a changed part (another total) keeps the list too,
 * where its best starts again (TO-52 IV&V N-2, R-144): an item still in the part still counts, and a
 * key of an item no longer in it matches nothing. Undefined when there is nothing to store (a record
 * from before, or a call that names none).
 */
function mergeWrote(prev: PartResult | undefined, wrote: string[] | undefined): string[] | undefined {
  if (prev && !prev.wrote) return undefined;
  if (!wrote) return prev?.wrote;
  return [...new Set([...(prev?.wrote ?? []), ...wrote])].sort();
}

export function resetProgress() {
  storage.reset();
}

/**
 * A part's stored result, for a part id held as a plain string (a key built from ids, or a stored
 * one). Any string is looked up as it is, so a part this build does not know reads as stored.
 */
export function partResult(p: Progress, lessonId: string, part: string): PartResult | undefined {
  const parts: Partial<Record<string, PartResult>> | undefined = p[lessonId];
  return parts?.[part];
}

/** Parts of a lesson finished at least once. Pass the lesson's part ids to ignore parts it no longer has. */
export const partsDone = (p: Progress, lessonId: string, ids?: readonly string[]) =>
  Object.keys(p[lessonId] ?? {}).filter((k) => !ids || ids.includes(k)).length;

export function useProgress(): Progress {
  return storage.useStore();
}
