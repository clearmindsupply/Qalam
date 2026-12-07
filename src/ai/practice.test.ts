import { describe, expect, it } from 'vitest';
import { loadPracticeSet, makePracticeSet } from './practice';

describe('practice sets', () => {
  it('makes a copy and a recall item per letter and a copy item per word', () => {
    const set = makePracticeSet(['ت'], [{ text: 'بيت', vocalized: 'بَيْت' }]);
    expect(set.id).toBe('practice');
    expect(set.exercises).toEqual([
      { kind: 'write', mode: 'copy', text: 'ت', prompt: 'Copy tāʾ.' },
      { kind: 'write', mode: 'recall', text: 'ت', prompt: 'Write tāʾ from memory.' },
      { kind: 'write', mode: 'copy', text: 'بيت', prompt: 'Copy this word from your writing.', say: 'بَيْت' },
    ]);
  });

  it('stores the set so the lesson route can load it', () => {
    makePracticeSet(['ث'], []);
    expect(loadPracticeSet()?.exercises[0]).toMatchObject({ text: 'ث' });
  });

  it('loads only sound write items from storage (RT-02)', () => {
    const good = { kind: 'write', mode: 'copy', text: 'بيت', prompt: 'Copy this word from your writing.', say: 'بَيْت' };
    for (const v of ['{not json', 'null', '[]', '{"exercises":null}', '{"exercises":[null,5,"x"]}']) {
      localStorage.setItem('qalam.practice.v1', v);
      expect(loadPracticeSet(), v).toBeUndefined();
    }
    localStorage.setItem(
      'qalam.practice.v1',
      JSON.stringify({
        id: 'evil',
        title: 'x'.repeat(10_000),
        exercises: [
          good,
          { ...good, kind: 'match' },
          { ...good, mode: 'trace' },
          { ...good, text: 'abc' },
          { ...good, text: 'ب'.repeat(61) },
          { ...good, prompt: 'x\ny' },
          { ...good, prompt: 5 },
          { ...good, say: 'not arabic', extra: 1 },
          ...Array.from({ length: 50 }, () => good),
        ],
      }),
    );
    const set = loadPracticeSet()!;
    expect(set.id).toBe('practice');
    expect(set.title).toBe('Practice from your writing');
    expect(set.exercises[0]).toEqual(good);
    expect(set.exercises[1]).toEqual({ kind: 'write', mode: 'copy', text: 'بيت', prompt: 'Copy this word from your writing.' });
    expect(set.exercises).toHaveLength(40 - 6);
  });
});
