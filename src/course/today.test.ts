import { beforeEach, describe, expect, it } from 'vitest';
import type { Exercise } from '../exercises/types';
import { ALL_LESSONS, findLesson, MODULES, partsOf } from '.';
import { drillPool, writablesOf } from './drills';
import { wordsDone } from './keep';
import type { Progress } from './progress';
import { itemKey, type ReviewState } from './review';
import { currentLesson, dayKey, isPen, TODAY_CHECKS, TODAY_REVIEW, TODAY_SIZE, todaySet, todayText } from './today';
import { entry } from './vocab';
import { isWordsPartId } from './words';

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
          // Each new word is two items: its card, then its check (TO-52 C).
          expect(s.review + s.writing + 2 * s.checks, where).toBe(s.exercises.length);
          // No item twice.
          expect(new Set(s.exercises.map(itemKey)).size, where).toBe(s.exercises.length);
        }
  });

  it('runs about 12 items: Review first, then writing, then 2 new words, each card before its check', () => {
    const progress = PROGRESSES['a module'];
    const due = [...tapItems.slice(0, 2), ...penReview.slice(0, 1)];
    const s = todaySet(progress, dueOf(due), DAY)!;
    expect(s.exercises).toHaveLength(TODAY_SIZE);
    expect([s.review, s.writing, s.checks]).toEqual([3, 5, 2]);
    expect(s.exercises.slice(0, 3).map(itemKey)).toEqual(expect.arrayContaining(due.map(itemKey)));
    const writing = s.exercises.slice(3, 8);
    expect(writing.every((ex) => ex.kind === 'write' && ex.mode === 'recall')).toBe(true);
    // Writing alternates between memory (an English cue) and dictation (audio).
    expect(writing.filter((ex) => ex.kind === 'write' && ex.audio).length).toBeGreaterThanOrEqual(2);
    expect(writing.filter((ex) => ex.kind === 'write' && !ex.audio).length).toBeGreaterThanOrEqual(2);
    expect(s.exercises.slice(8, 10).every((ex) => ex.kind === 'intro')).toBe(true);
    expect(s.exercises.slice(10).every((ex) => ex.kind === 'choose')).toBe(true);
  });

  it('makes room for writing when Review holds many tap items', () => {
    const s = todaySet(PROGRESSES['a module'], dueOf(tapItems.slice(0, 5)), DAY)!;
    expect(s.exercises).toHaveLength(TODAY_SIZE);
    expect([s.review, s.writing, s.checks]).toEqual([2, 6, 2]);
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

  describe('new words (R-106)', () => {
    /** The checks of one New words part, or of all of a lesson's. */
    const checksIn = (id: string, part?: string) => {
      const lesson = findLesson(id)!.lesson;
      return partsOf(lesson)
        .filter((p) => (part ? p.id === part : isWordsPartId(p.id)))
        .flatMap((p) => lesson.parts[p.id] ?? [])
        .filter((ex) => ex.kind === 'choose');
    };
    const keysIn = (id: string, part?: string) => new Set(checksIn(id, part).map((ex) => ex.key));
    const checksOf = (progress: Progress, review: ReviewState = {}, day = DAY) =>
      todaySet(progress, review, day)!.exercises.filter((ex) => ex.kind === 'choose');
    const days = Array.from({ length: 20 }, (_, i) => new Date(2026, 11, 1 + i, 9));
    /** Every New words part of a lesson finished, and nothing else of it. */
    const wordsOnly = (id: string): [string, string[]] => [
      id,
      partsOf(findLesson(id)!.lesson)
        .filter((p) => isWordsPartId(p.id))
        .map((p) => p.id),
    ];

    it("never offers a word from a finished New words part: IV&V's learner, on any day", () => {
      // Alif Baa unit 1, chapters 1 and 2, and chapter 3's New words 1 (TO-48 IV&V; عَمِّي came from New words 1).
      const progress = progressOf([whole('ab-u1'), whole('ak1-c1'), whole('ak1-c2'), ['ak1-c3', ['words-1']]]);
      const finished = keysIn('ak1-c3', 'words-1');
      const open = new Set(['words-2', 'words-3', 'words-4'].flatMap((p) => [...keysIn('ak1-c3', p)]));
      for (const day of days) {
        const checks = checksOf(progress, {}, day);
        expect(checks, day.toDateString()).toHaveLength(TODAY_CHECKS);
        for (const ex of checks) {
          expect(finished.has(ex.key), `${day.toDateString()} ${ex.key}`).toBe(false);
          expect(open.has(ex.key), `${day.toDateString()} ${ex.key}`).toBe(true);
        }
      }
    });

    it('never offers a word from a finished New words part, in any unit with more than one', () => {
      let cases = 0;
      for (const m of MODULES)
        for (const [i, lesson] of m.lessons.entries()) {
          const words = partsOf(lesson).filter((p) => isWordsPartId(p.id));
          if (words.length < 2) continue;
          // The units before it done, and every New words part of it but the last.
          const progress = progressOf([...m.lessons.slice(0, i).map((l) => whole(l.id)), [lesson.id, words.slice(0, -1).map((p) => p.id)]]);
          expect(currentLesson(progress)?.id, lesson.id).toBe(lesson.id);
          const met = wordsDone(progress);
          for (const day of days.slice(0, 5)) {
            const s = todaySet(progress, {}, day)!;
            for (const ex of s.exercises)
              if (ex.kind === 'choose') expect(met.has(ex.key), `${lesson.id} ${day.toDateString()} ${ex.key}`).toBe(false);
            cases++;
          }
        }
      expect(cases).toBeGreaterThan(150);
    });

    it('leaves out a word met in another unit: باب and بيت, finished in Alif Baa unit 2, are not new in lesson 5', () => {
      const progress = progressOf([whole('ab-u2'), ...['m1-l1', 'm1-l2', 'm1-l3', 'm1-l4'].map(whole), ['m1-l5', ['written']]]);
      expect(currentLesson(progress)?.id).toBe('m1-l5');
      for (const day of days) for (const ex of checksOf(progress, {}, day)) expect(['باب', 'بيت']).not.toContain(ex.key);
      // Without unit 2 finished they can be offered.
      const fresh = progressOf([...['m1-l1', 'm1-l2', 'm1-l3', 'm1-l4'].map(whole), ['m1-l5', ['written']]]);
      expect(days.some((day) => checksOf(fresh, {}, day).some((ex) => ['باب', 'بيت'].includes(ex.key)))).toBe(true);
    });

    it("goes on to the next unit of the module when the current unit's New words are done", () => {
      // Chapter 3's New words all done, its Write still open: Continue stays in chapter 3.
      const progress = progressOf([whole('ak1-c1'), whole('ak1-c2'), wordsOnly('ak1-c3')]);
      expect(currentLesson(progress)?.id).toBe('ak1-c3');
      const next = keysIn('ak1-c4');
      for (const day of days) {
        const s = todaySet(progress, {}, day)!;
        const checks = s.exercises.filter((ex) => ex.kind === 'choose');
        expect(checks).toHaveLength(TODAY_CHECKS);
        for (const ex of checks) expect(next.has(ex.key), ex.key).toBe(true);
        expect(s.few).toBeNull();
        expect(todayText(s, true)).toMatch(/and 2 new words, each shown on its card, then checked\.$/);
      }
    });

    it('takes an Alif Baa learner back to an earlier unit with words left, never on to a later unit (R-114)', () => {
      // Unit 3's New words open; unit 4's done and its Write done later, so Continue is in unit 4.
      const at = (iso: string) => ({ best: 1, total: 1, at: iso });
      const progress: Progress = {
        ...progressOf([whole('ab-u1'), whole('ab-u2'), ['ab-u3', ['written']], wordsOnly('ab-u4')]),
      };
      progress['ab-u4'] = { ...progress['ab-u4'], written: at('2026-12-02T00:00:00.000Z') };
      expect(currentLesson(progress)?.id).toBe('ab-u4');
      const unit3 = keysIn('ab-u3');
      for (const day of days) {
        const checks = checksOf(progress, {}, day);
        expect(checks).toHaveLength(TODAY_CHECKS);
        for (const ex of checks) expect(unit3.has(ex.key), ex.key).toBe(true);
      }
    });

    it('says a learner who went ahead in Alif Baa waits for a later unit, not for letters they have not learned (TO-49 IV&V F-2)', () => {
      // Unit 3's Write to All together done on 25 Nov, then back to unit 2's New words on 2 Dec; unit 2's Write open.
      const at = (iso: string) => ({ best: 1, total: 1, at: iso });
      const ahead: Progress = progressOf([whole('ab-u1')]);
      ahead['ab-u3'] = Object.fromEntries(['written', 'drag', 'listen', 'together'].map((p) => [p, at('2026-11-25T10:00:00.000Z')]));
      ahead['ab-u2'] = { 'words-1': at('2026-12-02T10:00:00.000Z') };
      expect(currentLesson(ahead)?.id).toBe('ab-u2');
      const s = todaySet(ahead, {}, DAY)!;
      // The rule stands (R-114): unit 3's New words are not offered while Continue is in unit 2.
      expect(s.checks).toBe(0);
      expect(s.few).toEqual({ left: 0, module: 'Letters and sounds', letters: true });
      // The card says only where the words are, which is true here too: this learner has already written unit 3's letters.
      const text = todayText(s, true);
      expect(text).toMatch(/\. New words come in a later unit\.$/);
      expect(text).not.toMatch(/letters/);
    });

    it('says the same to an in-order learner in unit 8, though unit 9 teaches no new letters (TO-49 IV&V F-3)', () => {
      // Units 1 to 7 done, unit 8's New words done, its Write open. Unit 9 (al-) adds no letters: its words are all in letters already taught.
      const unit8 = progressOf([...['ab-u1', 'ab-u2', 'ab-u3', 'ab-u4', 'ab-u5', 'ab-u6', 'ab-u7'].map(whole), wordsOnly('ab-u8')]);
      expect(currentLesson(unit8)?.id).toBe('ab-u8');
      expect(keysIn('ab-u9').size).toBeGreaterThan(0);
      const s = todaySet(unit8, {}, DAY)!;
      expect(s.checks).toBe(0);
      expect(s.few).toEqual({ left: 0, module: 'Letters and sounds', letters: true });
      const text = todayText(s, true);
      expect(text).toMatch(/\. New words come in a later unit\.$/);
      expect(text).not.toMatch(/letters/);
    });

    it('shows what remains when fewer than 2 are left, and the card says so plainly', () => {
      const m1 = ['m1-l1', 'm1-l2', 'm1-l3', 'm1-l4', 'm1-l5'];
      // Every New words part of First conversations done; lesson 5's All together and Write about it open.
      const none = progressOf([
        ...m1.slice(0, 4).map(whole),
        [
          'm1-l5',
          partsOf(findLesson('m1-l5')!.lesson)
            .map((p) => p.id)
            .filter((p) => p !== 'together' && p !== 'compose'),
        ],
      ]);
      expect(currentLesson(none)?.id).toBe('m1-l5');
      let s = todaySet(none, {}, DAY)!;
      expect(s.checks).toBe(0);
      expect(s.few).toEqual({ left: 0, module: 'First conversations', letters: false });
      expect(todayText(s, true)).toBe(
        `${s.exercises.length} items, ${s.exercises.length} with the pen: ${s.writing} to write from what you have studied. No new words are left in First conversations.`,
      );

      // Lesson 5's New words open, with 5 of its 6 words met in Alif Baa units 2, 7, 8 and 10: 1 new word is left.
      const one = structuredClone(none);
      delete one['m1-l5']['words-1'];
      const words = checksIn('m1-l5', 'words-1');
      expect(words).toHaveLength(6);
      const lastOne: Progress = {
        ...one,
        ...progressOf([
          ['ab-u2', ['words-1']],
          ['ab-u7', ['words-1']],
          ['ab-u8', ['words-1']],
          ['ab-u10', ['words-1']],
        ]),
      };
      expect(currentLesson(lastOne)?.id).toBe('m1-l5');
      s = todaySet(lastOne, {}, DAY)!;
      expect(s.checks).toBe(1);
      expect(s.exercises.slice(s.review + s.writing + s.checks).map(itemKey)).toEqual(
        words.filter((ex) => ex.key === 'ما هذا').map(itemKey),
      );
      expect(s.few).toEqual({ left: 1, module: 'First conversations', letters: false });
      expect(todayText(s, true)).toMatch(
        /, and 1 new word, shown on its card, then checked\. No other new words are left in First conversations\.$/,
      );

      // Lesson 5's New words open, and Review asks 5 of its 6 checks today: those 5 come back as new on a later
      // day, so they are left too, and the card does not say that none are (INT-3).
      const review = dueOf(words.slice(0, 5));
      s = todaySet(one, review, DAY)!;
      expect(s.checks).toBe(1);
      // Review comes first: 4 of the 5 due, since with the new word's card the pen-half rule sets one tap item
      // aside; the new word is last, after its card.
      expect([s.review, s.writing, s.checks]).toEqual([4, 6, 1]);
      expect(s.exercises.slice(s.review + s.writing).map(itemKey)).toEqual([`intro|${words[5].key}`, itemKey(words[5])]);
      expect(s.few).toEqual({ left: 6, module: 'First conversations', letters: false });
      expect(todayText(s, true)).toBe(
        '12 items, 6 with the pen: 4 to review, 6 to write from what you have studied, and 1 new word, shown on its card, then checked.',
      );

      // Alif Baa unit 2's New words done, its Write open: unit 3's words wait for unit 3 (R-114).
      const ab = progressOf([whole('ab-u1'), wordsOnly('ab-u2')]);
      expect(currentLesson(ab)?.id).toBe('ab-u2');
      s = todaySet(ab, {}, DAY)!;
      expect(s.checks).toBe(0);
      expect(s.few).toEqual({ left: 0, module: 'Letters and sounds', letters: true });
      expect(todayText(s, true)).toMatch(/\. New words come in a later unit\.$/);

      // A new learner: unit 1 has no New words, and the later units' words wait for those units (R-114). The line
      // reads naturally before any lesson: it never says "the next new words" (cold run TO-51 item 18, TO-52 G).
      s = todaySet({}, {}, DAY)!;
      expect(s.checks).toBe(0);
      expect(s.few?.letters).toBe(true);
      expect(todayText(s, false)).toMatch(/^\d+ items, \d+ with the pen: \d+ to write from this unit\. New words come in a later unit\.$/);

      // Every part done: no module to draw from.
      s = todaySet(progressOf(ALL_LESSONS.map((l) => whole(l.id))), {}, DAY)!;
      expect(s.checks).toBe(0);
      expect(s.few).toEqual({ left: 0, module: null, letters: false });
      expect(todayText(s, true)).toMatch(/\. No new words are left\.$/);

      // When the pen rule held back a word that was left, the card does not say none are left.
      const held = { ...todaySet(lastOne, {}, DAY)!, checks: 0 };
      expect(todayText(held, true)).not.toMatch(/left/);
    });

    it("counts the words Review holds today as left: IV&V's learner in Alif Baa unit 8, on day 1 and day 2 (INT-3)", () => {
      // Units 1 to 7 done, unit 8's New words 1 and 2 done, New words 3 open, and its 4 checks missed earlier.
      const progress = progressOf([
        ...['ab-u1', 'ab-u2', 'ab-u3', 'ab-u4', 'ab-u5', 'ab-u6', 'ab-u7'].map(whole),
        ['ab-u8', ['words-1', 'words-2']],
      ]);
      expect(currentLesson(progress)?.id).toBe('ab-u8');
      const words = checksIn('ab-u8', 'words-3');
      expect(words).toHaveLength(4);
      const day1 = new Date('2026-12-21T09:00:00');
      const day2 = new Date('2026-12-22T09:00:00');
      const reviewAt = (step: number, due: number): ReviewState =>
        Object.fromEntries(words.map((ex) => [itemKey(ex), { step, due, misses: 1 }]));

      // Day 1: all 4 are due in Review, so none is new today. They are still left, in this unit.
      let s = todaySet(progress, reviewAt(1, day1.getTime() - 3_600_000), day1)!;
      expect([s.review, s.checks]).toEqual([4, 0]);
      expect(s.few).toEqual({ left: 4, module: 'Letters and sounds', letters: true });
      let text = todayText(s, true);
      expect(text).toBe(
        `${s.exercises.length} items, ${s.exercises.filter(isPen).length} with the pen: 4 to review, and ${s.writing} to write from what you have studied.`,
      );
      expect(text).not.toMatch(/later unit|left/);

      // Day 1 with 3 of the 4 due: the fourth is the 1 new word, and the 3 in Review are still left.
      s = todaySet(progress, Object.fromEntries(Object.entries(reviewAt(1, day1.getTime() - 3_600_000)).slice(0, 3)), day1)!;
      expect([s.review, s.checks]).toEqual([3, 1]);
      expect(s.few).toEqual({ left: 4, module: 'Letters and sounds', letters: true });
      expect(todayText(s, true)).toMatch(/, and 1 new word, shown on its card, then checked\.$/);

      // Answered right on day 1, the 4 are next due 3 days on. Day 2: they come back as new, from unit 8.
      s = todaySet(progress, reviewAt(2, day1.getTime() + 3 * 86_400_000), day2)!;
      expect([s.review, s.checks]).toEqual([0, 2]);
      const unit8 = keysIn('ab-u8', 'words-3');
      for (const ex of s.exercises.slice(s.writing + s.checks)) expect(ex.kind === 'choose' && unit8.has(ex.key), itemKey(ex)).toBe(true);
      expect(s.few).toBeNull();
      text = todayText(s, true);
      expect(text).toMatch(/, and 2 new words, each shown on its card, then checked\.$/);
      expect(text).not.toMatch(/later unit|left/);
    });

    it("says a later unit's words wait for it while Review holds the last of them today, never that none are left (INT-3)", () => {
      // In order to unit 9, its New words done, its Write open; unit 10's New words all done but the last part,
      // whose checks are all due in Review today. They come back as new when Continue reaches unit 10.
      const u10 = partsOf(findLesson('ab-u10')!.lesson).filter((p) => isWordsPartId(p.id));
      const last = u10.at(-1)!.id;
      const words = checksIn('ab-u10', last);
      expect(words.length).toBeGreaterThan(0);
      expect(words.length).toBeLessThanOrEqual(TODAY_REVIEW);
      const progress = progressOf([
        ...['ab-u1', 'ab-u2', 'ab-u3', 'ab-u4', 'ab-u5', 'ab-u6', 'ab-u7', 'ab-u8'].map(whole),
        wordsOnly('ab-u9'),
        ['ab-u10', u10.slice(0, -1).map((p) => p.id)],
      ]);
      // Unit 9's last New words part is the frontier, finished after the rest.
      const u9 = partsOf(findLesson('ab-u9')!.lesson).filter((p) => isWordsPartId(p.id));
      progress['ab-u9'][u9.at(-1)!.id] = { ...done, at: '2026-12-02T00:00:00.000Z' };
      expect(currentLesson(progress)?.id).toBe('ab-u9');
      const s = todaySet(progress, dueOf(words), DAY)!;
      expect(s.checks).toBe(0);
      expect(s.few).toEqual({ left: 0, module: 'Letters and sounds', letters: true });
      expect(todayText(s, true)).toMatch(/\. New words come in a later unit\.$/);
    });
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
    expect(todayText(s, true)).toBe(
      '12 items, 6 with the pen: 2 to review, 6 to write from what you have studied, and 2 new words, each shown on its card, then checked.',
    );
    const fresh = todaySet({}, {}, DAY)!;
    expect(todayText(fresh, false)).toMatch(/^\d+ items, \d+ with the pen: \d+ to write from this unit/);
  });

  /**
   * Cold run TO-51 item 5 (TO-52 C): Today's checks asked about words never shown ("What does this word
   * mean? البَرْلَمان" from a lesson not started). Each new word's card now comes first, as in New words.
   */
  it("shows each new word's card before its check, and the card is that word", () => {
    for (const [name, progress] of Object.entries(PROGRESSES)) {
      const s = todaySet(progress, {}, DAY)!;
      const checks = s.exercises.flatMap((ex, i) => (ex.kind === 'choose' ? [{ ex, i }] : []));
      expect(checks.length, name).toBe(s.checks);
      for (const { ex, i } of checks) {
        const card = s.exercises.slice(0, i).find((x) => x.kind === 'intro' && x.word === ex.key.split('|')[0]);
        expect(card, `${name}: ${ex.key}`).toBeDefined();
        expect(card?.kind === 'intro' && card.en, ex.key).toBe(entry(ex.key).en);
      }
    }
  });
});
