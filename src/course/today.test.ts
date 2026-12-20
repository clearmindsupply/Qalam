import { beforeEach, describe, expect, it } from 'vitest';
import type { Exercise } from '../exercises/types';
import { ALL_LESSONS, findLesson, partsOf } from '.';
import { drillPool, writablesOf } from './drills';
import type { Progress } from './progress';
import { itemKey, type ReviewState } from './review';
import { currentLesson, dayKey, isPen, TODAY_CHECKS, TODAY_REVIEW, TODAY_SIZE, todaySet, todayText } from './today';

const AT = '2026-12-01T00:00:00.000Z';
const DAY = new Date('2026-12-06T09:00:00');
const done = { best: 1, total: 1, at: AT };

/** Progress with these parts of these lessons finished. */
function progressOf(entries: [string, string[]][]): Progress {
  return Object.fromEntries(entries.map(([id, parts]) => [id, Object.fromEntries(parts.map((p) => [p, done]))]));
}

/** Every part of a lesson finished. */
const whole = (id: string): [string, string[]] => [id, partsOf(findLesson(id)!.lesson).map((p) => p.id)];

/** A review queue with these items due an hour before DAY. */
function dueOf(items: Exercise[]): ReviewState {
  return Object.fromEntries(items.map((ex) => [itemKey(ex), { step: 1, due: DAY.getTime() - 3_600_000, misses: 1 }]));
}

/** Review items that are not pen work: Word quiz checks and match pairs from the whole course. */
const tapItems = [...drillPool('words', 'all').slice(0, 4), ...drillPool('match', 'all').slice(0, 4)];
const penReview = drillPool('copy', 'all').slice(0, 4);

const PROGRESSES: Record<string, Progress> = {
  none: {},
  'one part': progressOf([['m1-l1', ['written']]]),
  'a module': progressOf(['m1-l1', 'm1-l2', 'm1-l3', 'm1-l4', 'm1-l5'].map(whole)),
  'letters unit 2': progressOf([whole('ab-u1'), ['ab-u2', ['words-1']]]),
  'part two': progressOf([whole('ak2-l1'), whole('ak2-l2'), ['ak2-l3', ['words-1', 'words-2']]]),
};

describe('Today', () => {
  beforeEach(() => localStorage.clear());

  it('is at least half pen items, whatever is due and whatever has been studied', () => {
    for (const [name, progress] of Object.entries(PROGRESSES))
      for (let taps = 0; taps <= 8; taps++)
        for (let pens = 0; pens <= 3; pens++) {
          const s = todaySet(progress, dueOf([...tapItems.slice(0, taps), ...penReview.slice(0, pens)]), DAY)!;
          const where = `${name}, ${taps} tap and ${pens} pen items due`;
          expect(s, where).not.toBeNull();
          const pen = s.exercises.filter(isPen).length;
          expect(pen * 2, where).toBeGreaterThanOrEqual(s.exercises.length);
          expect(s.exercises.length, where).toBeLessThanOrEqual(TODAY_SIZE);
          expect(s.review, where).toBeLessThanOrEqual(TODAY_REVIEW);
          expect(s.checks, where).toBeLessThanOrEqual(TODAY_CHECKS);
          expect(s.review + s.writing + s.checks, where).toBe(s.exercises.length);
          // No item twice.
          expect(new Set(s.exercises.map(itemKey)).size, where).toBe(s.exercises.length);
        }
  });

  it('runs about 12 items: Review first, then writing, then 2 New words checks', () => {
    const progress = PROGRESSES['a module'];
    const due = [...tapItems.slice(0, 2), ...penReview.slice(0, 1)];
    const s = todaySet(progress, dueOf(due), DAY)!;
    expect(s.exercises).toHaveLength(TODAY_SIZE);
    expect([s.review, s.writing, s.checks]).toEqual([3, 7, 2]);
    expect(s.exercises.slice(0, 3).map(itemKey)).toEqual(expect.arrayContaining(due.map(itemKey)));
    const writing = s.exercises.slice(3, 10);
    expect(writing.every((ex) => ex.kind === 'write' && ex.mode === 'recall')).toBe(true);
    // Writing alternates between memory (an English cue) and dictation (audio).
    expect(writing.filter((ex) => ex.kind === 'write' && ex.audio).length).toBeGreaterThanOrEqual(3);
    expect(writing.filter((ex) => ex.kind === 'write' && !ex.audio).length).toBeGreaterThanOrEqual(3);
    expect(s.exercises.slice(10).every((ex) => ex.kind === 'choose')).toBe(true);
  });

  it('makes room for writing when Review holds many tap items', () => {
    const s = todaySet(PROGRESSES['a module'], dueOf(tapItems.slice(0, 5)), DAY)!;
    expect(s.exercises).toHaveLength(TODAY_SIZE);
    expect([s.review, s.writing, s.checks]).toEqual([4, 6, 2]);
  });

  it('writes only from lessons with progress, and takes the checks from the current unit', () => {
    const progress = PROGRESSES['part two'];
    const s = todaySet(progress, {}, DAY)!;
    const studied = new Set(writablesOf(['ak2-l1', 'ak2-l2', 'ak2-l3'].map((id) => findLesson(id)!.lesson)).map((ex) => ex.text));
    for (const ex of s.exercises.filter(isPen)) expect(ex.kind === 'write' && studied.has(ex.text), JSON.stringify(ex)).toBe(true);
    const current = currentLesson(progress)!;
    expect(current.id).toBe('ak2-l3');
    const keys = new Set(Object.values(current.parts).flat().map(itemKey));
    const checks = s.exercises.filter((ex) => ex.kind === 'choose');
    expect(checks).toHaveLength(2);
    for (const ex of checks) expect(keys.has(itemKey(ex))).toBe(true);
  });

  it('finds the current unit where Continue points, even out of course order', () => {
    expect(currentLesson({})?.id).toBe(ALL_LESSONS[0].id);
    const at = (iso: string) => ({ best: 1, total: 1, at: iso });
    // Part Two last: the unit is there, not back at the first unfinished part of Letters and sounds.
    expect(
      currentLesson({ 'ab-u3': { written: at('2026-12-01T00:00:00Z') }, 'ak2-l5': { 'words-1': at('2026-12-02T00:00:00Z') } })?.id,
    ).toBe('ak2-l5');
    // A finished module moves the current unit on to the next module.
    expect(currentLesson(PROGRESSES['a module'])?.id).toBe('ak1-c1');
    // A finished unit moves it on to the next unit of the same module; every part done, and there is none.
    expect(currentLesson(progressOf([whole('ab-u4')]))?.id).toBe('ab-u5');
    expect(currentLesson(progressOf(ALL_LESSONS.map((l) => whole(l.id))))).toBeNull();
  });

  it("takes an Al-Kitaab learner's new words from their chapter, and an Alif Baa learner's from their unit (R-100)", () => {
    const checksOf = (progress: Progress) => todaySet(progress, {}, DAY)!.exercises.filter((ex) => ex.kind === 'choose');
    const keysOf = (id: string) => new Set(Object.values(findLesson(id)!.lesson.parts).flat().map(itemKey));
    const lettersAndConversations = new Set(
      ['ab', 'm1'].flatMap((m) => ALL_LESSONS.filter((l) => l.id.startsWith(`${m}-`)).map((l) => l.id)).flatMap((id) => [...keysOf(id)]),
    );
    // Al-Kitaab: chapter 1 done, then chapter 2's first New words part, with all of Alif Baa still open.
    const ak = progressOf([whole('ak1-c1'), ['ak1-c2', ['words-1']]]);
    expect(currentLesson(ak)?.id).toBe('ak1-c2');
    let checks = checksOf(ak);
    expect(checks).toHaveLength(TODAY_CHECKS);
    for (const ex of checks) {
      expect(keysOf('ak1-c2').has(itemKey(ex)), itemKey(ex)).toBe(true);
      expect(lettersAndConversations.has(itemKey(ex)), itemKey(ex)).toBe(false);
    }
    // A replay of an Alif Baa unit today keeps its first finish, so the new words stay in chapter 2 (R-101 F-2).
    const replay = { best: 1, total: 1, at: '2026-12-06T08:00:00.000Z', first: '2026-11-01T00:00:00.000Z' };
    const akReplay: Progress = { ...ak, 'ab-u1': { written: replay } };
    expect(currentLesson(akReplay)?.id).toBe('ak1-c2');
    for (const ex of checksOf(akReplay)) expect(keysOf('ak1-c2').has(itemKey(ex)), itemKey(ex)).toBe(true);
    // Alif Baa: unit 1 done, then unit 2's Write.
    const ab = progressOf([whole('ab-u1'), ['ab-u2', ['written']]]);
    expect(currentLesson(ab)?.id).toBe('ab-u2');
    checks = checksOf(ab);
    expect(checks).toHaveLength(TODAY_CHECKS);
    for (const ex of checks) expect(keysOf('ab-u2').has(itemKey(ex)), itemKey(ex)).toBe(true);
  });

  it('starts a new learner on the first unit', () => {
    const s = todaySet({}, {}, DAY)!;
    const first = new Set(writablesOf([ALL_LESSONS[0]]).map((ex) => ex.text));
    expect(s.exercises.length).toBeGreaterThan(0);
    for (const ex of s.exercises.filter(isPen)) expect(ex.kind === 'write' && first.has(ex.text)).toBe(true);
  });

  it('is the same all day and different the next day', () => {
    const progress = PROGRESSES['a module'];
    const morning = todaySet(progress, {}, new Date('2026-12-06T07:00:00'))!;
    const evening = todaySet(progress, {}, new Date('2026-12-06T22:00:00'))!;
    const tomorrow = todaySet(progress, {}, new Date('2026-12-07T07:00:00'))!;
    expect(evening.exercises).toEqual(morning.exercises);
    expect(tomorrow.exercises.map(itemKey)).not.toEqual(morning.exercises.map(itemKey));
    expect(dayKey(new Date('2026-12-06T23:59:00'))).toBe('2026-12-06');
  });

  it('describes itself on the card', () => {
    const s = todaySet(PROGRESSES['a module'], dueOf(tapItems.slice(0, 2)), DAY)!;
    expect(todayText(s, true)).toBe('12 items, 8 with the pen: 2 to review, 8 to write from what you have studied, and 2 new words.');
    const fresh = todaySet({}, {}, DAY)!;
    expect(todayText(fresh, false)).toMatch(/^\d+ items, \d+ with the pen: \d+ to write from this unit/);
  });
});
