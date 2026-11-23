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
});
