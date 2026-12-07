import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, updateSettings } from '../core/settings';
import type { Exercise, WriteExercise } from '../exercises/types';
import { gradedCount } from '../exercises/run';
import { findLesson } from '.';
import { clearCelebrations, pendingCelebrations } from './celebrations';
import { recordPart, resetProgress } from './progress';
import {
  backfillOf,
  cleanStats,
  emptyStats,
  goalDays,
  grantXp,
  isDayKey,
  itemXp,
  levelOf,
  loadStats,
  maxXp,
  nextDay,
  prevDay,
  resetStats,
  saveStats,
  STATS_KEY,
  streakOf,
  totalXp,
  updateKeep,
  xpForLevel,
  type DayStat,
} from './stats';
import { dayKey } from './today';

const write = (text: string): WriteExercise => ({ kind: 'write', mode: 'recall', text, prompt: '' });
const day = (xp: number, goal: DayStat['goal'] = 60): DayStat => ({ xp, items: 1, pen: 0, goal });

/** A run of days from a start day: each number is that day's XP. */
function daysFrom(start: string, xps: number[]): Record<string, DayStat> {
  const out: Record<string, DayStat> = {};
  let d = start;
  for (const xp of xps) {
    if (xp >= 0) out[d] = day(xp);
    d = nextDay(d);
  }
  return out;
}
/** The day n days after start. */
const plus = (start: string, n: number) => {
  let d = start;
  for (let i = 0; i < n; i++) d = nextDay(d);
  return d;
};

describe('XP rules (spec 3.1)', () => {
  it('gives taps 1, pen items 1 plus their words up to 6, and intro cards and Write about it nothing', () => {
    expect(itemXp(write('ب'))).toBe(2);
    expect(itemXp(write('أنا من أمريكا'))).toBe(4);
    expect(itemXp(write('هذا بيت كبير جدا في المدينة القديمة'))).toBe(6);
    const tap: Exercise = { kind: 'choose', variant: 'meaning', prompt: '', ask: '', options: [], answer: '', key: 'k' };
    expect(itemXp(tap)).toBe(1);
    expect(itemXp({ kind: 'match', prompt: '', pairs: [], aLang: 'ar', bLang: 'en' })).toBe(1);
    expect(itemXp({ kind: 'intro', word: 'بيت', tr: '', en: '' })).toBe(0);
    expect(itemXp({ kind: 'compose', prompt: '', cues: [] })).toBe(0);
  });

  it('sums the item XP of a part over its graded items only', () => {
    const exs: Exercise[] = [{ kind: 'intro', word: 'بيت', tr: '', en: '' }, write('بيت'), write('في البيت')];
    expect(maxXp(exs)).toBe(2 + 3);
  });
});

describe('levels (spec 3.2)', () => {
  it('follows 25 (n - 1) (n + 2)', () => {
    const table: [number, number][] = [
      [1, 0],
      [2, 100],
      [3, 250],
      [4, 450],
      [5, 700],
      [6, 1000],
      [7, 1350],
      [8, 1750],
      [9, 2200],
      [10, 2700],
      [15, 5950],
      [20, 10450],
    ];
    for (const [n, xp] of table) {
      expect(xpForLevel(n)).toBe(xp);
      expect(levelOf(xp)).toBe(n);
      if (xp > 0) expect(levelOf(xp - 1)).toBe(n - 1);
    }
    expect(levelOf(0)).toBe(1);
    expect(levelOf(-5)).toBe(1);
    expect(levelOf(1_000_000)).toBeGreaterThan(190);
  });
});

describe('streak and rest days (spec 3.4)', () => {
  const start = '2027-03-01';

  it('counts a day at 10 XP, and keeps the run alive while today is still pending', () => {
    const days = daysFrom(start, [10, 12, 30, 9]);
    const today = plus(start, 3);
    const s = streakOf(days, today);
    expect(s.current).toBe(3);
    expect(s.todayCounted).toBe(false);
    expect(streakOf({ ...days, [today]: day(10) }, today)).toMatchObject({ current: 4, todayCounted: true });
  });

  it('earns a rest day every 7 counted days, and spends it on a missed day without adding to the run', () => {
    const days = daysFrom(start, [20, 20, 20, 20, 20, 20, 20, -1]);
    const today = plus(start, 8);
    const s = streakOf({ ...days, [today]: day(20) }, today);
    expect(s.current).toBe(8);
    expect(s.rest).toEqual([plus(start, 7)]);
    expect(s.held).toBe(0);
  });

  it('holds two rest days at most, and a third missed day ends the streak', () => {
    const xps = Array(14).fill(20);
    const two = streakOf({ ...daysFrom(start, [...xps, -1, -1]), [plus(start, 16)]: day(20) }, plus(start, 16));
    expect(two.current).toBe(15);
    expect(two.rest).toHaveLength(2);
    const three = streakOf({ ...daysFrom(start, [...xps, -1, -1, -1]), [plus(start, 17)]: day(20) }, plus(start, 17));
    expect(three.current).toBe(1);
    expect(three.longest).toBe(14);
    // 21 counted days earn a third, but only two are held.
    expect(streakOf(daysFrom(start, Array(21).fill(20)), plus(start, 21)).held).toBe(2);
  });

  it('says when today earned a rest day', () => {
    const days = daysFrom(start, Array(6).fill(15));
    const today = plus(start, 6);
    expect(streakOf({ ...days, [today]: day(15) }, today)).toMatchObject({ current: 7, earnedRestToday: true, held: 1 });
    expect(streakOf(days, today).earnedRestToday).toBe(false);
  });

  it('breaks on a missed day with no rest day held, and keeps the longest run', () => {
    const s = streakOf(daysFrom(start, [20, 20, 20, -1, 20]), plus(start, 5));
    expect(s.current).toBe(1);
    expect(s.longest).toBe(3);
    expect(streakOf({}, start)).toMatchObject({ current: 0, longest: 0, held: 0 });
  });

  it('walks local days across a clock change', () => {
    expect(nextDay('2027-03-13')).toBe('2027-03-14');
    expect(nextDay('2027-03-14')).toBe('2027-03-15');
    expect(nextDay('2027-02-28')).toBe('2027-03-01');
    expect(nextDay('2028-02-28')).toBe('2028-02-29');
    expect(nextDay('2026-12-31')).toBe('2027-01-01');
    expect(prevDay('2027-01-01')).toBe('2026-12-31');
  });
});

describe('stats storage (spec 3.6)', () => {
  beforeEach(() => {
    localStorage.clear();
    resetProgress();
    updateSettings({ ...DEFAULT_SETTINGS });
    clearCelebrations();
  });

  it('keeps sound values and drops hostile ones, key by key, without throwing', () => {
    const s = cleanStats({
      v: 1,
      days: {
        '2026-12-01': { xp: 40, items: 9, pen: 4, goal: 90 },
        '2026-12-02': { xp: 40, items: 9, pen: 4, goal: 75 },
        '2026-02-30': { xp: 10, items: 1, pen: 1, goal: 60 },
        'not-a-day': { xp: 10, items: 1, pen: 1, goal: 60 },
        '2026-12-03': { xp: -1, items: 1, pen: 1, goal: 60 },
        '2026-12-04': { xp: 1.5, items: 1, pen: 1, goal: 60 },
        '2026-12-05': { xp: 200_000, items: 1, pen: 1, goal: 60 },
        '2026-12-06': 'x',
        __proto__: { xp: 1 },
      },
      keep: { items: 5, right: 'x', words: -3, sentences: 2, sessions: 1, bestCombo: 1e12, seen: ['بيت', 'بيت', 'not a word', 3] },
      backfill: 2_000_000,
      streakShown: '2026-13-01',
      levelShown: 0,
    });
    expect(Object.keys(s.days)).toEqual(['2026-12-01', '2026-12-02']);
    expect(s.days['2026-12-02'].goal).toBe(60);
    expect(s.days['2026-12-01'].goal).toBe(90);
    expect(s.keep).toEqual({ items: 5, right: 0, words: 0, sentences: 2, sessions: 1, bestCombo: 0, seen: ['بيت'] });
    expect(s.backfill).toBe(0);
    expect(s.streakShown).toBe('');
    expect(s.levelShown).toBe(1);
    for (const bad of [null, 3, 'x', [], { days: [1, 2] }, { keep: null }]) expect(() => cleanStats(bad)).not.toThrow();
    expect(cleanStats(null)).toEqual(emptyStats());
  });

  it('drops day keys outside 2000 to 2100, so a three-digit or far-past year cannot stop the streak (IV&V F-1)', () => {
    const days = { '2026-12-05': day(20), '2026-12-06': day(20), '0100-01-01': day(20), '1000-01-01': day(20), '2101-01-01': day(20) };
    const s = cleanStats({ days });
    expect(Object.keys(s.days)).toEqual(['2026-12-05', '2026-12-06']);
    expect(streakOf(s.days, '2026-12-06')).toMatchObject({ current: 2, longest: 2 });
    expect(['0100-01-01', '1000-01-01', '1999-12-31', '2101-01-01'].map(isDayKey)).toEqual([false, false, false, false]);
    expect(['2000-01-01', '2100-12-31'].map(isDayKey)).toEqual([true, true]);
    // Day keys always have four-digit years.
    expect(dayKey(new Date(999, 0, 2))).toBe('0999-01-02');
  });

  it('keeps the newest 4000 days', () => {
    const days: Record<string, DayStat> = {};
    let d = '2010-01-01';
    for (let i = 0; i < 4100; i++) {
      days[d] = day(1);
      d = nextDay(d);
    }
    const kept = Object.keys(cleanStats({ days }).days);
    expect(kept).toHaveLength(4000);
    expect(kept[0]).toBe(plus('2010-01-01', 100));
    expect(isDayKey('2026-12-07')).toBe(true);
    expect(isDayKey('2026-1-07')).toBe(false);
  });

  it('on first run credits finished parts as backfill and starts the level there, with no level-up queued', () => {
    const lesson = findLesson('m1-l1')!.lesson;
    const total = gradedCount(lesson.parts.written);
    recordPart('m1-l1', 'written', total, total);
    recordPart('m1-l1', 'drag', 0, gradedCount(lesson.parts.drag));
    const expected = maxXp(lesson.parts.written) + 5 + 5 + 0 + 5;
    expect(backfillOf({ 'm1-l1': { written: { best: total, total, at: 'x' }, drag: { best: 0, total: 3, at: 'x' } } })).toBe(expected);
    const s = loadStats();
    expect(s.backfill).toBe(expected);
    expect(s.levelShown).toBe(levelOf(expected));
    expect(localStorage.getItem(STATS_KEY)).not.toBeNull();
    expect(totalXp(s)).toBe(expected);
    expect(pendingCelebrations()).toEqual([]);
  });

  it('grants XP to today with the goal in force, and queues the streak once a day and a level-up when passed', () => {
    resetStats();
    updateSettings({ dailyGoal: 30 });
    const now = new Date(2026, 11, 7, 10);
    let r = grantXp(6, { items: 1, pen: 1 }, now);
    expect(r).toMatchObject({ dayBefore: 0, dayAfter: 6, goal: 30, goalMet: false });
    expect(pendingCelebrations()).toEqual([]);
    expect(grantXp(5, { items: 1, pen: 0 }, now).dayAfter).toBe(11);
    expect(pendingCelebrations()).toEqual([{ kind: 'streak' }]);
    r = grantXp(20, { items: 1, pen: 0 }, now);
    expect(r.goalMet).toBe(true);
    clearCelebrations();
    grantXp(100, { items: 0, pen: 0 }, now);
    expect(pendingCelebrations()).toEqual([{ kind: 'level', from: 1, to: 2 }]);
    // The streak overlay plays once a day, even after a reload.
    clearCelebrations();
    grantXp(1, { items: 0, pen: 0 }, now);
    expect(pendingCelebrations()).toEqual([]);
    const s = loadStats();
    expect(s.days[dayKey(now)]).toEqual({ xp: 132, items: 3, pen: 1, goal: 30 });
    expect(s.streakShown).toBe(dayKey(now));
    expect(s.levelShown).toBe(2);
    expect(goalDays(s)).toBe(1);
  });

  it('saves Keep writing counters', () => {
    resetStats();
    updateKeep((k) => ({ ...k, items: k.items + 2, seen: [...k.seen, 'بيت'] }));
    expect(loadStats().keep).toMatchObject({ items: 2, seen: ['بيت'] });
    const s = loadStats();
    s.days['2026-12-01'] = day(5);
    saveStats(s);
    expect(loadStats().days['2026-12-01'].xp).toBe(5);
  });
});
