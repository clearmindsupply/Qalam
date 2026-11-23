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

export function recordPart(lessonId: string, part: PartId, firstTry: number, total: number, now = new Date()) {
  const p = loadProgress();
  const prev = p[lessonId]?.[part];
  p[lessonId] = { ...p[lessonId], [part]: { best: Math.max(firstTry, prev?.best ?? 0), total, at: now.toISOString() } };
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(p));
  } catch {
    // storage full or blocked: progress just is not kept
  }
  window.dispatchEvent(new Event(EVENT));
}

export function resetProgress() {
  try {
    localStorage.removeItem(PROGRESS_KEY);
  } catch {
    // nothing to clear
  }
  window.dispatchEvent(new Event(EVENT));
}

export const partsDone = (p: Progress, lessonId: string) => Object.keys(p[lessonId] ?? {}).length;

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
