import { beforeEach, describe, expect, it } from 'vitest';
import { loadProgress, partsDone, PROGRESS_KEY, recordPart, resetProgress } from './progress';

describe('course progress', () => {
  beforeEach(() => localStorage.clear());

  it('starts empty', () => {
    expect(loadProgress()).toEqual({});
    expect(partsDone(loadProgress(), 'm1-l1')).toBe(0);
  });

  it('records a finished part and keeps the best first-try count', () => {
    recordPart('m1-l1', 'written', 4, 6, new Date('2026-11-23T10:00:00Z'));
    recordPart('m1-l1', 'written', 2, 6, new Date('2026-11-24T10:00:00Z'));
    const p = loadProgress();
    expect(p['m1-l1']?.written).toEqual({ best: 4, total: 6, at: '2026-11-24T10:00:00.000Z' });
    recordPart('m1-l1', 'drag', 5, 5);
    expect(partsDone(loadProgress(), 'm1-l1')).toBe(2);
  });

  it('keeps the best within the total when a part shrinks or grows', () => {
    recordPart('m1-l1', 'words-1', 12, 14);
    // The part now has fewer items: the old best is clamped to the new total.
    recordPart('m1-l1', 'words-1', 3, 8);
    expect(loadProgress()['m1-l1']?.['words-1']).toMatchObject({ best: 8, total: 8 });
    // It grows again (a writing step added): the kept best stays, under the new total.
    recordPart('m1-l1', 'words-1', 5, 16);
    expect(loadProgress()['m1-l1']?.['words-1']).toMatchObject({ best: 8, total: 16 });
    recordPart('m1-l1', 'words-1', 16, 16);
    expect(loadProgress()['m1-l1']?.['words-1']).toMatchObject({ best: 16, total: 16 });
  });

  it('survives damaged storage', () => {
    localStorage.setItem(PROGRESS_KEY, '{not json');
    expect(loadProgress()).toEqual({});
    localStorage.setItem(PROGRESS_KEY, '[1,2]');
    expect(loadProgress()).toEqual({});
  });

  it('can be reset', () => {
    recordPart('m1-l2', 'listen', 3, 5);
    resetProgress();
    expect(loadProgress()).toEqual({});
  });
});
