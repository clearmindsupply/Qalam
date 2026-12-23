import { beforeEach, describe, expect, it } from 'vitest';
import { findLesson, partsOf } from '.';
import { drillPool } from './drills';
import type { Progress } from './progress';
import { itemKey, type ReviewState } from './review';
import { todaySet, todayText } from './today';
import { cleanToday, loadToday, markTodayDone, TODAY_KEY, todayFor } from './todayStore';

/**
 * Cold run TO-51 item 7 (TO-52 D): after "Today complete" the home card still said "12 items, 10 with
 * the pen ... Start today", and later the same day "9 with the pen". The day's session is now kept for
 * the day: the same counts and items all day, and a card that says it is done.
 */

const AT = '2026-12-01T00:00:00.000Z';
const MORNING = new Date('2026-12-06T08:00:00');
const EVENING = new Date('2026-12-06T21:00:00');
const NEXT_DAY = new Date('2026-12-07T08:00:00');
const done = { best: 1, total: 1, at: AT };
const progressOf = (entries: [string, string[]][]): Progress =>
  Object.fromEntries(entries.map(([id, parts]) => [id, Object.fromEntries(parts.map((p) => [p, done]))]));
const whole = (id: string): [string, string[]] => [id, partsOf(findLesson(id)!.lesson).map((p) => p.id)];
const dueAt = (items: ReturnType<typeof drillPool>, t: number): ReviewState =>
  Object.fromEntries(items.map((ex) => [itemKey(ex), { step: 1, due: t - 3_600_000, misses: 1 }]));
const keys = (t: { exercises: { kind: string }[] } | null) => t?.exercises.map((ex) => itemKey(ex as never)) ?? [];

const PROGRESSES: Record<string, Progress> = {
  none: {},
  'one part': progressOf([['m1-l1', ['written']]]),
  'a module': progressOf(['m1-l1', 'm1-l2', 'm1-l3', 'm1-l4'].map(whole)),
  'letters unit 2': progressOf([whole('ab-u1'), ['ab-u2', ['words-1']]]),
  'part two': progressOf([whole('ak2-l1'), whole('ak2-l2'), ['ak2-l3', ['words-1', 'words-2']]]),
};

describe("the day's Today is kept for the day (TO-52 D)", () => {
  beforeEach(() => localStorage.clear());

  it('found again, it is the very session drawn, for every kind of learner', () => {
    for (const [name, progress] of Object.entries(PROGRESSES)) {
      localStorage.clear();
      const review = dueAt(drillPool('words', 'all').slice(0, 3), MORNING.getTime());
      const first = todayFor(progress, review, MORNING)!;
      expect(keys(first), name).toEqual(keys(todaySet(progress, review, MORNING)));
      const again = todayFor(progress, review, MORNING)!;
      expect(again.exercises, name).toEqual(first.exercises);
      expect([again.review, again.writing, again.checks, again.few], name).toEqual([first.review, first.writing, first.checks, first.few]);
    }
  });

  it('keeps its items and its card the same all day, however Review and the course change', () => {
    const progress = PROGRESSES['a module'];
    const review = dueAt([...drillPool('words', 'all').slice(0, 2), ...drillPool('copy', 'all').slice(0, 1)], MORNING.getTime());
    const morning = todayFor(progress, review, MORNING)!;
    const text = todayText(morning, morning.studied);
    // By evening Review is answered and a lesson more is done; a fresh draw would differ.
    const later = { ...progress, ...progressOf([whole('m1-l5')]) };
    expect(keys(todaySet(later, {}, EVENING))).not.toEqual(keys(morning));
    const evening = todayFor(later, {}, EVENING)!;
    expect(keys(evening)).toEqual(keys(morning));
    expect(evening.exercises.map((ex) => (ex.kind === 'write' ? [ex.mode, ex.prompt, ex.text] : ex.kind))).toEqual(
      morning.exercises.map((ex) => (ex.kind === 'write' ? [ex.mode, ex.prompt, ex.text] : ex.kind)),
    );
    expect(todayText(evening, evening.studied)).toBe(text);
    expect(evening.done).toBe(false);
  });

  it('says it is done once finished, all day, and draws a new session the next day', () => {
    const progress = PROGRESSES['one part'];
    const t = todayFor(progress, {}, MORNING)!;
    markTodayDone(t.day);
    const after = todayFor(progress, {}, EVENING)!;
    expect(after.done).toBe(true);
    expect(keys(after)).toEqual(keys(t));
    // A finish that belongs to another day changes nothing.
    markTodayDone('2026-12-05');
    expect(loadToday()?.day).toBe('2026-12-06');
    const next = todayFor(progress, {}, NEXT_DAY)!;
    expect(next.done).toBe(false);
    expect(next.day).toBe('2026-12-07');
    expect(loadToday()).toMatchObject({ day: '2026-12-07', done: false });
  });

  it('draws again when a stored item can no longer be found, or the stored day is not sound', () => {
    const progress = PROGRESSES['a module'];
    const t = todayFor(progress, {}, MORNING)!;
    const stored = loadToday()!;
    localStorage.setItem(TODAY_KEY, JSON.stringify({ ...stored, keys: ['write|recall||لا شيء', ...stored.keys.slice(1)], done: true }));
    const redrawn = todayFor(progress, {}, MORNING)!;
    expect(keys(redrawn)).toEqual(keys(t));
    expect(redrawn.done).toBe(false);
    for (const bad of [
      null,
      { ...stored, v: 2 },
      { ...stored, day: '2026-02-30' },
      { ...stored, review: stored.review + 1 },
      { ...stored, keys: [1, 2] },
      { ...stored, few: { left: -1, module: null, letters: false } },
      { ...stored, done: 'yes' },
    ])
      expect(cleanToday(bad), JSON.stringify(bad)?.slice(0, 60)).toBeUndefined();
    expect(cleanToday(stored)).toEqual(stored);
  });

  it('a value read before today was stored is read again, so the day is drawn and stored once', () => {
    const progress = PROGRESSES['one part'];
    const t = todayFor(progress, {}, MORNING, undefined)!;
    markTodayDone(t.day);
    // Home's hook may still hold nothing, or yesterday: the stored day wins.
    expect(todayFor(progress, {}, EVENING, undefined)!.done).toBe(true);
    expect(todayFor(progress, {}, EVENING, { ...loadToday()!, day: '2026-12-05', done: false })!.done).toBe(true);
  });
});
