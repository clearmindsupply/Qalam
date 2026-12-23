import { useEffect, useState } from 'react';
import type { PartResult, Progress } from '../course/progress';
import type { ReviewEntry, ReviewState } from '../course/review';

/**
 * Checks for values read back from storage or a progress file (red team RT-02). Every HTML file
 * opened from disk in the same Edge profile shares Qalam's storage and can write to it, and an
 * older copy of Qalam can read what a newer one saved. So nothing read back is trusted: each
 * loader keeps the entries that pass and drops or defaults the rest, one key at a time, so one
 * bad value cannot blank a screen.
 *
 * Apart from React, this module imports types only, so any loader can use it without an import cycle.
 */

export const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
export const isInt = (v: unknown, min: number, max: number): v is number =>
  Number.isInteger(v) && (v as number) >= min && (v as number) <= max;
export const isBool = (v: unknown): v is boolean => typeof v === 'boolean';
/** Control characters (CR, LF, NUL, ...) never belong in a stored value. */
const hasControl = (s: string) => [...s].some((c) => c.charCodeAt(0) < 32 || c.charCodeAt(0) === 127);
export const isDate = (v: unknown): v is string => typeof v === 'string' && v.length <= 40 && !Number.isNaN(Date.parse(v));
/** A short plain string: at most `max` characters, no control characters. */
export const isText = (v: unknown, max: number): v is string => typeof v === 'string' && v.length <= max && !hasControl(v);
/** The latest time a Date can hold, in ms. */
const MAX_TIME = 8.64e15;

/** Object keys that could reach a prototype when copied, or that no Qalam id uses. */
const isSafeKey = (k: string, max = 200) =>
  k.length > 0 && k.length <= max && !hasControl(k) && k !== '__proto__' && k !== 'constructor' && k !== 'prototype';

/** The parsed JSON at a storage key, or undefined when it is missing, unreadable, or storage is blocked. */
export function readStored(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? undefined : (JSON.parse(raw) as unknown);
  } catch {
    return undefined;
  }
}

export interface StoreOptions<T> {
  key: string;
  /** The window event sent on every save and reset, so open screens read the value again */
  event: string;
  /** Reads and checks the stored value; each module keeps its own rules and fallbacks */
  load: () => T;
  /** While a hook is mounted, read again this often in ms, for values that change as time passes */
  refreshMs?: number;
}

export interface Store<T> {
  /** Store the value without telling the app (a first-run value) */
  write: (v: T) => void;
  /** Store the value and tell the app */
  save: (v: T) => void;
  /** Remove the value and tell the app */
  reset: () => void;
  /** The value, read again on the store's event, on a storage event from another tab, and every `refreshMs` */
  useStore: () => T;
}

/**
 * One value kept as JSON at a storage key (TO-33 Q-03). Writes never throw: with storage full or
 * blocked the value just is not kept, and the app is still told, so screens read what is there.
 */
export function createStore<T>({ key, event, load, refreshMs }: StoreOptions<T>): Store<T> {
  const notify = () => window.dispatchEvent(new Event(event));
  const write = (v: T) => {
    try {
      localStorage.setItem(key, JSON.stringify(v));
    } catch {
      // storage full or blocked: the value just is not kept
    }
  };
  return {
    write,
    save(v) {
      write(v);
      notify();
    },
    reset() {
      try {
        localStorage.removeItem(key);
      } catch {
        // nothing to clear
      }
      notify();
    },
    useStore() {
      const [v, setV] = useState(load);
      useEffect(() => {
        const on = () => setV(load());
        window.addEventListener(event, on);
        window.addEventListener('storage', on);
        const t = refreshMs ? setInterval(on, refreshMs) : undefined;
        return () => {
          window.removeEventListener(event, on);
          window.removeEventListener('storage', on);
          clearInterval(t);
        };
      }, []);
      return v;
    },
  };
}

/**
 * A part's first-finish time (R-101 F-2), when it is a date no later than its last finish. Anything
 * else is left out, and the record falls back to its last finish, as progress saved before TO-48 does.
 */
export const cleanFirst = (first: unknown, at: string): { first?: string } =>
  isDate(first) && Date.parse(first) <= Date.parse(at) ? { first } : {};

/** A part result with sound numbers, or null. A best above the total is clamped, as a loaded file is. */
function cleanPart(r: unknown): PartResult | null {
  if (!isObj(r) || !isInt(r.total, 0, 10_000) || !isInt(r.best, 0, 10_000) || !isDate(r.at)) return null;
  return { best: Math.min(r.best, r.total), total: r.total, at: r.at, ...cleanFirst(r.first, r.at), ...cleanWrote(r.wrote) };
}

/** A part holds a few dozen items; a review key is at most a few hundred characters (a match item). */
const MAX_WROTE = 1000;
const MAX_WROTE_KEY = 4000;

/**
 * A part's writing items written with the pen (TO-52 A): review keys, each once, sorted. No list at
 * all is a record saved before Qalam kept one, which counts every writing item as written. A list
 * that is there but not sound (hostile data, or the places an unreleased build stored, TO-52 IV&V
 * F-3) is read as nothing written: it never credits an item it cannot name.
 */
export function cleanWrote(v: unknown): { wrote?: string[] } {
  if (v === undefined) return {};
  if (!Array.isArray(v) || v.length > MAX_WROTE || !v.every((x) => isText(x, MAX_WROTE_KEY) && x.length > 0)) return { wrote: [] };
  return { wrote: [...new Set(v as string[])].sort() };
}

/**
 * Stored course progress, shape only. Lessons and parts this copy does not know are kept, so an
 * older copy does not erase a newer one's progress; entries with unsound values are dropped.
 */
export function cleanProgress(v: unknown): Progress {
  const out: Progress = {};
  if (!isObj(v)) return out;
  for (const [lessonId, parts] of Object.entries(v)) {
    if (!isSafeKey(lessonId) || !isObj(parts)) continue;
    const kept: Record<string, PartResult> = {};
    for (const [part, r] of Object.entries(parts)) {
      const ok = isSafeKey(part, 40) ? cleanPart(r) : null;
      if (ok) kept[part] = ok;
    }
    if (Object.keys(kept).length) out[lessonId] = kept;
  }
  return out;
}

/** A review entry with sound numbers, or null. */
export function cleanReviewEntry(e: unknown, maxStep: number): ReviewEntry | null {
  if (!isObj(e) || !isInt(e.step, 1, maxStep) || !isInt(e.misses, 0, 100_000)) return null;
  if (typeof e.due !== 'number' || !Number.isFinite(e.due) || e.due < 0 || e.due > MAX_TIME) return null;
  return { step: e.step, due: e.due, misses: e.misses };
}

/** The longest review key the course makes is a few hundred characters (a match item). */
const MAX_REVIEW_KEY = 4000;

/**
 * The stored review queue, shape only. Keys the course no longer has are kept (review skips
 * them), so an older copy does not erase a newer one's queue; unsound entries are dropped.
 */
export function cleanReview(v: unknown, maxStep: number): ReviewState {
  const out: ReviewState = {};
  if (!isObj(v)) return out;
  for (const [key, e] of Object.entries(v)) {
    const ok = isSafeKey(key, MAX_REVIEW_KEY) ? cleanReviewEntry(e, maxStep) : null;
    if (ok) out[key] = ok;
  }
  return out;
}
