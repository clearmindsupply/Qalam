import { useEffect, useState } from 'react';
import { getSettings, isDailyGoal, type DailyGoal } from '../core/settings';
import { isInt, isObj, readStored } from '../core/stored';
import { isGraded } from '../exercises/run';
import type { Exercise } from '../exercises/types';
import { findLesson, partsOf } from '.';
import { queueCelebration } from './celebrations';
import { loadProgress, type Progress } from './progress';
import { dayKey } from './today';
import { VOCAB } from './vocab';

/**
 * XP, level, daily goal and streak (gamify spec section 3), kept in this browser only. Nothing
 * about a streak is stored: it is worked out from the XP of each day. Stored values are checked
 * key by key on the way in (the TO-19 stored.ts rule), so one bad value cannot blank a screen.
 */

export const STATS_KEY = 'qalam.stats.v1';
const EVENT = 'qalam:stats';

/** A day counts toward the streak at this much XP (about one short part). */
export const STREAK_MIN_XP = 10;
/** One rest day is earned for every this many counted days. */
export const REST_EVERY = 7;
/** At most this many rest days are held at once. */
export const REST_MAX = 2;

export interface DayStat {
  xp: number;
  items: number;
  pen: number;
  /** The daily goal in force when this day last earned XP */
  goal: DailyGoal;
}

export interface KeepStats {
  /** Pen items answered in Keep writing */
  items: number;
  /** Of those, right on the first try */
  right: number;
  /** New-word recalls written right */
  words: number;
  /** Sentences (2 or more words) written right */
  sentences: number;
  sessions: number;
  /** Most right in a row in one session */
  bestCombo: number;
  /** VOCAB keys Keep writing has introduced */
  seen: string[];
}

export interface Stats {
  v: 1;
  days: Record<string, DayStat>;
  keep: KeepStats;
  /** XP for parts finished before this build, counted toward level and total only */
  backfill: number;
  /** The day the streak overlay last played */
  streakShown: string;
  /** The highest level a level-up overlay has played for */
  levelShown: number;
}

export const emptyKeep = (): KeepStats => ({ items: 0, right: 0, words: 0, sentences: 0, sessions: 0, bestCombo: 0, seen: [] });
export const emptyStats = (): Stats => ({ v: 1, days: {}, keep: emptyKeep(), backfill: 0, streakShown: '', levelShown: 1 });

// ---------- XP and level ----------

/** Words in a text, split on whitespace. */
export const wordCount = (text: string) => text.split(/\s+/).filter(Boolean).length;

/** XP for one graded item right on the first try: a tap 1, a pen item 1 plus its words, at most 6. */
export function itemXp(ex: Exercise): number {
  if (ex.kind === 'intro' || ex.kind === 'compose') return 0;
  if (ex.kind === 'write') return Math.min(6, 1 + wordCount(ex.text));
  return 1;
}

/** Bonus for finishing a part, round, or session. */
export const FINISH_XP = 5;
/** Extra for a course part with every graded item right on the first try. */
export const PERFECT_XP = 5;
/** Write about it: XP per sentence the learner marked "I wrote this". */
export const COMPOSE_SENTENCE_XP = 3;
/** Keep writing: XP each time a run reaches a multiple of 5 in a row. */
export const COMBO_XP = 2;

/** Total XP needed to reach a level: 0, 100, 250, 450, 700, ... */
export const xpForLevel = (n: number) => 25 * (n - 1) * (n + 2);

/** The level a total reaches: the largest n with xpForLevel(n) <= total. No cap. */
export function levelOf(total: number): number {
  if (!(total > 0)) return 1;
  let n = Math.max(1, Math.floor((-1 + Math.sqrt(9 + (4 * total) / 25)) / 2));
  while (xpForLevel(n + 1) <= total) n++;
  while (n > 1 && xpForLevel(n) > total) n--;
  return n;
}

/** XP across every day plus the backfill. */
export const totalXp = (s: Stats) => s.backfill + Object.values(s.days).reduce((n, d) => n + d.xp, 0);

/** Today's XP and the goal it is measured against (today's stored goal, else the setting). */
export function todayXp(s: Stats, now = new Date()): { xp: number; goal: DailyGoal } {
  const d = s.days[dayKey(now)];
  return { xp: d?.xp ?? 0, goal: getSettings().dailyGoal };
}

// ---------- streak ----------

/** The local day after a day key, across month ends and clock changes. */
export function nextDay(d: string): string {
  const [y, m, day] = d.split('-').map(Number);
  return dayKey(new Date(y, m - 1, day + 1));
}

/** The local day before a day key. */
export function prevDay(d: string): string {
  const [y, m, day] = d.split('-').map(Number);
  return dayKey(new Date(y, m - 1, day - 1));
}

export interface StreakState {
  current: number;
  longest: number;
  todayCounted: boolean;
  /** Rest days held now */
  held: number;
  /** Days a rest day was used on */
  rest: string[];
  earnedRestToday: boolean;
}

const counted = (days: Record<string, DayStat>, d: string) => (days[d]?.xp ?? 0) >= STREAK_MIN_XP;

/**
 * Pure: walk every local day from the first day with an entry up to yesterday, then today
 * (gamify spec 3.4). A missed day with a rest day held keeps the run without adding to it; a
 * missed day without one ends it. Today not yet counted keeps the run alive until it ends.
 */
export function streakOf(days: Record<string, DayStat>, today: string): StreakState {
  let run = 0,
    longest = 0,
    held = 0,
    since = 0;
  const rest: string[] = [];
  const first = Object.keys(days).sort()[0];
  for (let d = first; d && d < today; d = nextDay(d)) {
    if (counted(days, d)) {
      run++;
      since++;
      if (since === REST_EVERY) {
        if (held < REST_MAX) held++;
        since = 0;
      }
    } else if (run > 0 && held > 0) {
      held--;
      rest.push(d);
    } else {
      run = 0;
      since = 0;
    }
    longest = Math.max(longest, run);
  }
  const todayCounted = counted(days, today);
  let earnedRestToday = false;
  if (todayCounted) {
    run++;
    since++;
    if (since === REST_EVERY && held < REST_MAX) {
      held++;
      earnedRestToday = true;
    }
  }
  return { current: run, longest: Math.max(longest, run), todayCounted, held, rest, earnedRestToday };
}

/** Days that met the goal in force on them. */
export const goalDays = (s: Stats) => Object.values(s.days).filter((d) => d.xp >= d.goal).length;

/** The most XP earned on one day. */
export const bestDay = (s: Stats) => Object.values(s.days).reduce((n, d) => Math.max(n, d.xp), 0);

// ---------- validation and storage ----------

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
/** A local day key that names a real date ("2026-02-30" does not). */
export const isDayKey = (v: unknown): v is string => {
  if (typeof v !== 'string' || !DAY_RE.test(v)) return false;
  const [y, m, d] = v.split('-').map(Number);
  const t = new Date(y, m - 1, d);
  return t.getFullYear() === y && t.getMonth() === m - 1 && t.getDate() === d;
};

export const MAX_DAYS = 4000;
export const MAX_SEEN = 3000;
const MAX_DAY_NUM = 100_000;
const MAX_KEEP = 10_000_000;

/** Stats with every value checked: a day with unsound numbers is dropped; other values fall back to their defaults. */
export function cleanStats(v: unknown): Stats {
  const out = emptyStats();
  if (!isObj(v)) return out;
  if (isObj(v.days)) {
    const days = Object.keys(v.days).filter(isDayKey).sort().slice(-MAX_DAYS);
    for (const k of days) {
      const d = (v.days as Record<string, unknown>)[k];
      if (!isObj(d) || !isInt(d.xp, 0, MAX_DAY_NUM) || !isInt(d.items, 0, MAX_DAY_NUM) || !isInt(d.pen, 0, MAX_DAY_NUM)) continue;
      out.days[k] = { xp: d.xp, items: d.items, pen: d.pen, goal: isDailyGoal(d.goal) ? d.goal : 60 };
    }
  }
  if (isObj(v.keep)) {
    const k = v.keep;
    for (const f of ['items', 'right', 'words', 'sentences', 'sessions', 'bestCombo'] as const)
      if (isInt(k[f], 0, MAX_KEEP)) out.keep[f] = k[f];
    if (Array.isArray(k.seen))
      out.keep.seen = [...new Set(k.seen.filter((x): x is string => typeof x === 'string' && Object.hasOwn(VOCAB, x)))].slice(0, MAX_SEEN);
  }
  if (isInt(v.backfill, 0, 1_000_000)) out.backfill = v.backfill;
  if (v.streakShown === '' || isDayKey(v.streakShown)) out.streakShown = v.streakShown as string;
  if (isInt(v.levelShown, 1, 1000)) out.levelShown = v.levelShown;
  return out;
}

/** XP a part can give: the sum of itemXp over its graded items. */
export const maxXp = (exercises: Exercise[]) => exercises.filter(isGraded).reduce((n, ex) => n + itemXp(ex), 0);

/**
 * XP for parts finished before this build (gamify spec 3.6): for each finished part, its share of
 * the item XP by its best first-try count, plus the finish bonus, plus the perfect bonus.
 */
export function backfillOf(progress: Progress): number {
  let xp = 0;
  for (const [lessonId, parts] of Object.entries(progress)) {
    const lesson = findLesson(lessonId)?.lesson;
    if (!lesson) continue;
    const ids = partsOf(lesson).map((p) => p.id as string);
    for (const [part, r] of Object.entries(parts ?? {})) {
      if (!r || !ids.includes(part)) continue;
      const max = maxXp(lesson.parts[part as keyof typeof lesson.parts] ?? []);
      xp += (r.total > 0 ? Math.round((max * r.best) / r.total) : 0) + FINISH_XP + (r.best === r.total && r.total > 0 ? PERFECT_XP : 0);
    }
  }
  return xp;
}

function write(s: Stats) {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(s));
  } catch {
    // storage full or blocked: stats just are not kept
  }
}

/**
 * Stored stats, checked. The first run of the build that ships this (nothing stored yet) credits
 * parts already finished as backfill and starts the level there, so no level-up plays for old progress.
 */
export function loadStats(): Stats {
  const raw = readStored(STATS_KEY);
  if (raw !== undefined) return cleanStats(raw);
  const s = emptyStats();
  s.backfill = backfillOf(loadProgress());
  s.levelShown = levelOf(s.backfill);
  write(s);
  return s;
}

export function saveStats(s: Stats) {
  write(s);
  window.dispatchEvent(new Event(EVENT));
}

export function resetStats() {
  try {
    localStorage.removeItem(STATS_KEY);
  } catch {
    // nothing to clear
  }
  window.dispatchEvent(new Event(EVENT));
}

export interface GrantResult {
  totalBefore: number;
  totalAfter: number;
  dayBefore: number;
  dayAfter: number;
  goal: DailyGoal;
  goalMet: boolean;
}

/**
 * Add XP to today (gamify spec 3.5). Queues the streak overlay the first time today reaches 10 XP,
 * and a level-up when the total passes a new level. Badges are synced by the caller (rewards.ts).
 */
export function grantXp(xp: number, counts: { items: number; pen: number }, now = new Date()): GrantResult {
  const s = loadStats();
  const day = dayKey(now);
  const goal = getSettings().dailyGoal;
  const totalBefore = totalXp(s);
  const prev = s.days[day] ?? { xp: 0, items: 0, pen: 0, goal };
  const dayBefore = prev.xp;
  const add = Math.max(0, Math.round(xp));
  s.days[day] = {
    xp: Math.min(MAX_DAY_NUM, prev.xp + add),
    items: Math.min(MAX_DAY_NUM, prev.items + counts.items),
    pen: Math.min(MAX_DAY_NUM, prev.pen + counts.pen),
    goal,
  };
  const dayAfter = s.days[day].xp;
  const totalAfter = totalBefore + (dayAfter - dayBefore);
  if (dayBefore < STREAK_MIN_XP && dayAfter >= STREAK_MIN_XP && s.streakShown !== day) {
    queueCelebration({ kind: 'streak' });
    s.streakShown = day;
  }
  const level = levelOf(totalAfter);
  if (level > s.levelShown) {
    queueCelebration({ kind: 'level', from: s.levelShown, to: level });
    s.levelShown = level;
  }
  saveStats(s);
  return { totalBefore, totalAfter, dayBefore, dayAfter, goal, goalMet: dayBefore < goal && dayAfter >= goal };
}

/** Change the Keep writing counters and save. */
export function updateKeep(f: (k: KeepStats) => KeepStats) {
  const s = loadStats();
  s.keep = f({ ...s.keep, seen: [...s.keep.seen] });
  if (s.keep.seen.length > MAX_SEEN) s.keep.seen = s.keep.seen.slice(-MAX_SEEN);
  saveStats(s);
}

/** Replace all stats (loading a backup). */
export function replaceStats(s: Stats) {
  saveStats(cleanStats(s));
}

export function useStats(): Stats {
  const [s, setS] = useState(loadStats);
  useEffect(() => {
    const on = () => setS(loadStats());
    window.addEventListener(EVENT, on);
    window.addEventListener('storage', on);
    // A new day can start while the app is open.
    const t = setInterval(on, 60_000);
    return () => {
      window.removeEventListener(EVENT, on);
      window.removeEventListener('storage', on);
      clearInterval(t);
    };
  }, []);
  return s;
}
