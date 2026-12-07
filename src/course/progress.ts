import { useEffect, useState } from 'react';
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
}

export type Progress = Record<string, Partial<Record<PartId, PartResult>>>;

export const PROGRESS_KEY = 'qalam.course.v1';
const EVENT = 'qalam:progress';

export function loadProgress(): Progress {
  return dropStaleWords(readProgress());
}

function readProgress(): Progress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    const p = raw ? (JSON.parse(raw) as unknown) : {};
    return p && typeof p === 'object' && !Array.isArray(p) ? (p as Progress) : {};
  } catch {
    return {};
  }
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
export function dropStaleWords(p: Progress): Progress {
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
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(p));
  } catch {
    // storage full or blocked: progress just is not kept
  }
  window.dispatchEvent(new Event(EVENT));
}

/**
 * Record a finished part. `firstTry` and `total` count graded items only (intro cards are not answers).
 * A changed total means the part itself changed, so an old best is not carried over (R-44 F5).
 */
export function recordPart(lessonId: string, part: PartId, firstTry: number, total: number, now = new Date()) {
  const p = loadProgress();
  const prev = p[lessonId]?.[part];
  const best = prev && prev.total === total ? Math.max(firstTry, prev.best) : firstTry;
  p[lessonId] = { ...p[lessonId], [part]: { best, total, at: now.toISOString() } };
  saveProgress(p);
}

export function resetProgress() {
  try {
    localStorage.removeItem(PROGRESS_KEY);
  } catch {
    // nothing to clear
  }
  window.dispatchEvent(new Event(EVENT));
}

/** Parts of a lesson finished at least once. Pass the lesson's part ids to ignore parts it no longer has. */
export const partsDone = (p: Progress, lessonId: string, ids?: readonly string[]) =>
  Object.keys(p[lessonId] ?? {}).filter((k) => !ids || ids.includes(k)).length;

export function useProgress(): Progress {
  const [p, setP] = useState(loadProgress);
  useEffect(() => {
    const on = () => setP(loadProgress());
    window.addEventListener(EVENT, on);
    window.addEventListener('storage', on);
    return () => {
      window.removeEventListener(EVENT, on);
      window.removeEventListener('storage', on);
    };
  }, []);
  return p;
}
