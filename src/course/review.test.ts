import { beforeEach, describe, expect, it } from 'vitest';
import { ALL_LESSONS } from '.';
import {
  dueKeys,
  itemKey,
  loadReview,
  nextDue,
  nextEntry,
  recordResult,
  REVIEW_KEY,
  REVIEW_SIZE,
  reviewSet,
  STEPS,
  whenFrom,
} from './review';

const DAY = 24 * 60 * 60 * 1000;
const T0 = new Date(2026, 10, 23, 9, 0).getTime();
// Graded items, the first of each review key (intro cards are never recorded).
const seen = new Set<string>();
const exercises = ALL_LESSONS.flatMap((l) => Object.values(l.parts).flat()).filter((x) => {
  if (x.kind === 'intro' || seen.has(itemKey(x))) return false;
  seen.add(itemKey(x));
  return true;
});
const ex = exercises[0];

describe('review scheduling', () => {
  beforeEach(() => localStorage.clear());

  it('a miss joins the queue due right away; a first-try pass of a new item does nothing', () => {
    expect(nextEntry(undefined, true, T0)).toBeNull();
    expect(nextEntry(undefined, false, T0)).toEqual({ step: 1, due: T0, misses: 1 });
  });

  it('each right answer once due waits longer: 1, 3, 7, 14, then 30 days, then it leaves', () => {
    let e = nextEntry(undefined, false, T0)!;
    let now = T0;
    const waits: number[] = [];
    for (;;) {
      const n = nextEntry(e as Exclude<typeof e, 'same'>, true, now);
      if (n === null) break;
      if (n === 'same') throw new Error('should be due');
      waits.push((n.due - now) / DAY);
      now = n.due;
      e = n;
    }
    expect(waits).toEqual(STEPS);
  });

  it('a right answer before the item is due does not move it on; a miss starts it over', () => {
    const e = { step: 3, due: T0 + DAY, misses: 1 };
    expect(nextEntry(e, true, T0)).toBe('same');
    expect(nextEntry(e, false, T0)).toEqual({ step: 1, due: T0, misses: 2 });
  });

  it('records results in this browser and builds a round from what is due', () => {
    recordResult(ex, false, T0);
    expect(dueKeys(loadReview(), T0)).toEqual([itemKey(ex)]);
    const set = reviewSet(loadReview(), T0)!;
    expect(set.exercises).toEqual([ex]);
    recordResult(ex, true, T0);
    expect(dueKeys(loadReview(), T0)).toEqual([]);
    expect(nextDue(loadReview(), T0)).toBe(T0 + DAY);
    expect(dueKeys(loadReview(), T0 + DAY)).toEqual([itemKey(ex)]);
  });

  it('a round holds at most ten items, the longest waiting first', () => {
    exercises.slice(0, 15).forEach((x, i) => recordResult(x, false, T0 + i));
    const set = reviewSet(loadReview(), T0 + DAY)!;
    expect(set.exercises).toHaveLength(REVIEW_SIZE);
    expect(set.exercises[0]).toBe(exercises[0]);
  });

  it('ignores items that are no longer in the course and bad stored data', () => {
    localStorage.setItem(REVIEW_KEY, JSON.stringify({ 'write|copy||gone': { step: 1, due: 0, misses: 1 } }));
    expect(reviewSet(loadReview(), T0)).toBeNull();
    localStorage.setItem(REVIEW_KEY, '[1,2]');
    expect(loadReview()).toEqual({});
  });

  it("a check an earlier build asked moves to the word's current check and keeps its schedule (R-44 F6)", () => {
    // A word checked one way only in this build (a word taught in two lessons can have two checks).
    const variants = (w: string) => exercises.filter((x) => x.kind === 'choose' && x.key === w).length;
    const check = exercises.find((x) => x.kind === 'choose' && variants(x.key) === 1)!;
    if (check.kind !== 'choose') throw new Error('no check');
    const word = check.key;
    const now = itemKey(check);
    const [a, b] = (['meaning', 'arabic', 'heard'] as const).filter((v) => v !== check.variant).map((v) => `choose|${v}|${word}`);
    const due = T0 + 3 * DAY;
    localStorage.setItem(
      REVIEW_KEY,
      JSON.stringify({
        [a]: { step: 3, due, misses: 2 }, // the build 1 check of this word: moves, schedule kept
        [b]: { step: 2, due: due + DAY, misses: 1 }, // a second old one, due later: the sooner one wins
        'choose|meaning|no-such-word': { step: 1, due: 0, misses: 1 }, // no check for it now: kept as stored
      }),
    );
    expect(loadReview()).toEqual({
      [now]: { step: 3, due, misses: 2 },
      'choose|meaning|no-such-word': { step: 1, due: 0, misses: 1 },
    });
    expect(dueKeys(loadReview(), due)).toEqual([now]);
    expect(reviewSet(loadReview(), due)!.exercises).toEqual([check]);
    // Once a result is recorded, the moved entry is what is saved.
    recordResult(check, true, due);
    expect(Object.keys(JSON.parse(localStorage.getItem(REVIEW_KEY)!) as object).sort()).toEqual(
      [now, 'choose|meaning|no-such-word'].sort(),
    );
    // If the word's current check already has its own entry, that one stays.
    localStorage.setItem(REVIEW_KEY, JSON.stringify({ [a]: { step: 1, due: 0, misses: 4 }, [now]: { step: 5, due, misses: 1 } }));
    expect(loadReview()).toEqual({ [now]: { step: 5, due, misses: 1 } });
  });

  it('two listening questions with the same written answer are kept apart', () => {
    const base = { kind: 'write' as const, mode: 'recall' as const, text: 'أنا بخير', prompt: '', title: 'Listen and answer' };
    expect(itemKey({ ...base, audio: 'كَيْفَ حالُك' })).not.toBe(itemKey({ ...base, audio: 'كَيْفَ حالُكِ' }));
  });

  it('says when the next review is in calendar days', () => {
    expect(whenFrom(T0 + 3 * 60 * 60 * 1000, T0)).toBe('later today');
    expect(whenFrom(T0 + DAY, T0)).toBe('tomorrow');
    expect(whenFrom(T0 + 7 * DAY, T0)).toBe('in 7 days');
  });
});
