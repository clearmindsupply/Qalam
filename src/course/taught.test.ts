import { describe, expect, it } from 'vitest';
import { ALL_LESSONS, MODULES, partsOf, partSet, partTitle, taughtWords, titled } from '.';
import type { CourseLesson } from './types';
import { isWordsPartId, lessonWords } from './words';

/** Every key a lesson's New words parts check, from the parts themselves. */
const checkedIn = (l: CourseLesson) =>
  new Set(
    partsOf(l)
      .filter((p) => isWordsPartId(p.id))
      .flatMap((p) => (l.parts[p.id] ?? []).flatMap((ex) => (ex.kind === 'choose' ? [ex.key] : []))),
  );

describe('the words a unit teaches (40A-14)', () => {
  it('are exactly the words its New words parts check, in every unit of the course, once each', () => {
    for (const l of ALL_LESSONS) {
      const taught = taughtWords(l);
      expect(new Set(taught), l.id).toEqual(checkedIn(l));
      expect(new Set(taught).size, l.id).toBe(taught.length);
      // In the lesson's own order, and the same words the New words parts are built from.
      const m = MODULES.find((x) => x.lessons.includes(l))!;
      expect(taught, l.id).toEqual(lessonWords(l, m));
    }
  });

  it('are none in a unit without a New words part, whatever its word list holds', () => {
    const bare = ALL_LESSONS.filter((l) => !partsOf(l).some((p) => isWordsPartId(p.id)));
    expect(bare.map((l) => l.id)).toContain('ab-u1');
    for (const l of bare) expect(taughtWords(l), l.id).toEqual([]);
    // Alif Baa unit 1 lists words it cannot teach yet: none of them is counted.
    expect(ALL_LESSONS.find((l) => l.id === 'ab-u1')!.words.length).toBeGreaterThan(0);
  });

  it('never count a word the unit does not teach: the letters units drop words in letters not taught yet', () => {
    const dropped = ALL_LESSONS.filter((l) => new Set(l.words).size > taughtWords(l).length);
    expect(dropped.length).toBeGreaterThan(0);
    for (const l of dropped) for (const k of taughtWords(l)) expect(checkedIn(l).has(k), `${l.id} ${k}`).toBe(true);
  });
});

describe('part headings (40A-27)', () => {
  it('join a title and a part with a colon, and drop the colon after a title that ends in its own mark', () => {
    expect(titled('Food and drink', 'New words 2')).toBe('Food and drink: New words 2');
    expect(titled('Where are you from?', 'New words 2')).toBe('Where are you from? New words 2');
    expect(titled("What's this?", 'Write')).toBe("What's this? Write");
    expect(titled('Welcome!', 'Write')).toBe('Welcome! Write');
  });

  it('read cleanly for every part of every lesson: never "?:" or "!:"', () => {
    for (const l of ALL_LESSONS)
      for (const p of partsOf(l)) {
        expect(partTitle(l, p.id), `${l.id} ${p.id}`).not.toMatch(/[?!.]:/);
        expect(partSet(l, p.id).title).toBe(partTitle(l, p.id));
      }
    const l = ALL_LESSONS.find((x) => x.id === 'm1-l4')!;
    expect(partSet(l, 'words-2').title).toBe('Where are you from? New words 2');
  });
});
