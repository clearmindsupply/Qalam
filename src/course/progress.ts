import { useEffect, useState } from 'react';
import type { PartId } from './types';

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
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    const p = raw ? (JSON.parse(raw) as unknown) : {};
    return p && typeof p === 'object' && !Array.isArray(p) ? (p as Progress) : {};
  } catch {
    return {};
  }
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
 * A part can shrink when the course changes, so the best kept is never more than the new total.
 */
export function recordPart(lessonId: string, part: PartId, firstTry: number, total: number, now = new Date()) {
  const p = loadProgress();
  const prev = p[lessonId]?.[part];
  const best = Math.min(Math.max(firstTry, prev?.best ?? 0), total);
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
