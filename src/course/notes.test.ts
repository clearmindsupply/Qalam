import { describe, expect, it } from 'vitest';
import { gradedCount } from '../exercises/run';
import { ALL_LESSONS, lessonPart, partsOf } from '.';
import { countText, partCount, partNote } from './notes';
import { PARTS } from './types';
import { isWordsPartId, WORDS_NOTE } from './words';

const GENERIC = new Set([WORDS_NOTE, ...PARTS.map((p) => p.note)]);

describe('part notes (40A-14)', () => {
  const every = ALL_LESSONS.flatMap((lesson) => partsOf(lesson).map((p) => ({ lesson, part: p.id, ex: lessonPart(lesson, p.id) ?? [] })));

  it('give every part of every lesson its own line, never the general one', () => {
    expect(every.length).toBeGreaterThan(350);
    for (const { lesson, part } of every) {
      const note = partNote(lesson, part);
      expect(note, `${lesson.id} ${part}`).toMatch(/^[A-Z].*\.$/);
      expect(GENERIC.has(note), `${lesson.id} ${part}: ${note}`).toBe(false);
      expect(note, `${lesson.id} ${part}`).not.toMatch(/[\u2013\u2014]/);
    }
  });

  it('name only what the part has', () => {
    for (const { lesson, part, ex } of every) {
      const note = partNote(lesson, part);
      const where = `${lesson.id} ${part}: ${note}`;
      const has = (f: (e: (typeof ex)[number]) => boolean) => ex.some(f);
      if (isWordsPartId(part) || part === 'compose') continue;
      expect(/\btrace\b/i.test(note), where).toBe(has((e) => e.kind === 'write' && e.mode === 'trace'));
      expect(/\bcopy\b/i.test(note), where).toBe(has((e) => e.kind === 'write' && e.mode === 'copy'));
      expect(/word tiles/.test(note), where).toBe(has((e) => e.kind === 'wordbank'));
      expect(/letter tiles/.test(note), where).toBe(has((e) => e.kind === 'build'));
      expect(/\bmatch\b/i.test(note), where).toBe(has((e) => e.kind === 'match'));
      expect(/you hear/.test(note), where).toBe(has((e) => e.kind === 'write' && !!e.audio && !!e.title));
      expect(/sentences?\b/.test(note), where).toBe(
        has(
          (e) =>
            (e.kind === 'write' && /\s/.test(e.text)) ||
            (e.kind === 'wordbank' && e.answerLang === 'en') ||
            (e.kind === 'wordbank' && (e.answers[0] ?? []).length > 1),
        ),
      );
    }
  });

  it('say what unit 1 of Letters and sounds does: no new words, no sentences, letters and a word', () => {
    const ab1 = ALL_LESSONS[0];
    expect(partNote(ab1, 'written')).toBe('Trace and copy 2 letters and a word, and write a letter from memory.');
    expect(partNote(ab1, 'drag')).toBe('Match pairs 3 times and build 2 words from letter tiles.');
    expect(partNote(ab1, 'listen')).toBe('Write 3 letters and 2 words you hear.');
    expect(partNote(ab1, 'together')).toMatch(/^A mixed round: /);
  });

  it("list a New words part's own words, and Write about it gives the lesson's task", () => {
    for (const { lesson, part, ex } of every) {
      if (isWordsPartId(part)) {
        const words = ex.flatMap((e) => (e.kind === 'intro' ? [e.say ?? e.word] : []));
        expect(partNote(lesson, part), `${lesson.id} ${part}`).toContain(`${words.length} new words: ${words.join('، ')}.`);
      }
      if (part === 'compose') {
        const task = ex.find((e) => e.kind === 'compose');
        expect(partNote(lesson, part)).toBe(task?.kind === 'compose' ? task.prompt : '');
      }
    }
  });

  it('count every card a part shows, as the item counter does, and how many take an answer', () => {
    for (const { lesson, part, ex } of every) {
      const c = partCount(lesson, part);
      expect(c, `${lesson.id} ${part}`).toEqual({ items: ex.length, answered: gradedCount(ex) });
    }
    expect(countText({ items: 25, answered: 19 })).toBe('25 items, 19 to answer.');
    expect(countText({ items: 7, answered: 7 })).toBe('7 items.');
    expect(countText({ items: 1, answered: 1 })).toBe('1 item.');
  });
});
