import { beforeEach, describe, expect, it } from 'vitest';
import { gradedCount } from '../exercises/run';
import { findLesson, lessonPart } from '.';
import { loadProgress, partResult, partsDone, PROGRESS_KEY, recordPart, resetProgress } from './progress';
import type { WordsPartId } from './types';

/** A New words part's graded count as the course builds it now. */
const wordsTotal = (lessonId: string, part: WordsPartId) => gradedCount(findLesson(lessonId)!.lesson.parts[part]);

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

  it("starts the best over when a part's total changes, since the part itself changed (R-44 F5)", () => {
    recordPart('m1-l1', 'written', 12, 14);
    // The part now has fewer items: the old best is not carried over, not even clamped.
    recordPart('m1-l1', 'written', 3, 8);
    expect(loadProgress()['m1-l1']?.written).toMatchObject({ best: 3, total: 8 });
    // With the same total the best is kept.
    recordPart('m1-l1', 'written', 2, 8);
    expect(loadProgress()['m1-l1']?.written).toMatchObject({ best: 3, total: 8 });
    // It grows again: the best starts over once more.
    recordPart('m1-l1', 'written', 5, 16);
    expect(loadProgress()['m1-l1']?.written).toMatchObject({ best: 5, total: 16 });
    recordPart('m1-l1', 'written', 16, 16);
    expect(loadProgress()['m1-l1']?.written).toMatchObject({ best: 16, total: 16 });
  });

  it('drops a New words record made for other words on load, and keeps one with the current total (R-44 F6)', () => {
    const at = '2026-12-01T10:00:00.000Z';
    const now = wordsTotal('ak1-c1', 'words-2');
    // A record from test build 1, when a part held up to 8 words: its total is not this part's count now.
    expect(wordsTotal('ak1-c1', 'words-1')).not.toBe(17);
    localStorage.setItem(
      PROGRESS_KEY,
      JSON.stringify({
        'ak1-c1': {
          'words-1': { best: 17, total: 17, at }, // build 1: different total, dropped
          'words-2': { best: 3, total: now, at }, // current total: kept
          written: { best: 4, total: 99, at }, // not a New words part: kept as stored
        },
        'ab-u1': { 'words-1': { best: 2, total: 2, at } }, // ab-u1 has no New words part now: kept as stored
        'no-such-lesson': { 'words-1': { best: 1, total: 1, at } }, // unknown lesson: kept
      }),
    );
    expect(loadProgress()).toEqual({
      'ak1-c1': { 'words-2': { best: 3, total: now, at }, written: { best: 4, total: 99, at } },
      'ab-u1': { 'words-1': { best: 2, total: 2, at } },
      'no-such-lesson': { 'words-1': { best: 1, total: 1, at } },
    });
    // The dropped part is not done, so the path offers it again; the next finish starts a fresh best.
    expect(partsDone(loadProgress(), 'ak1-c1', ['words-1', 'words-2'])).toBe(1);
    recordPart('ak1-c1', 'words-1', 2, wordsTotal('ak1-c1', 'words-1'));
    expect(loadProgress()['ak1-c1']?.['words-1']?.best).toBe(2);
  });

  it('drops the lesson entry when its only record was a stale New words one', () => {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify({ 'm1-l1': { 'words-1': { best: 1, total: 1, at: '2026-12-01T10:00:00.000Z' } } }));
    expect(loadProgress()).toEqual({});
  });

  it('survives damaged storage', () => {
    localStorage.setItem(PROGRESS_KEY, '{not json');
    expect(loadProgress()).toEqual({});
    localStorage.setItem(PROGRESS_KEY, '[1,2]');
    expect(loadProgress()).toEqual({});
  });

  it('reads a part by an id held as a plain string, exactly as stored (TO-33 Q-08)', () => {
    const r = { best: 1, total: 2, at: '2026-12-01T10:00:00.000Z' };
    localStorage.setItem(PROGRESS_KEY, JSON.stringify({ 'm1-l1': { written: r, 'from-a-newer-copy': r } }));
    const p = loadProgress();
    expect(partResult(p, 'm1-l1', 'written')).toEqual(r);
    expect(partResult(p, 'm1-l1', 'from-a-newer-copy')).toEqual(r);
    expect(partResult(p, 'm1-l1', 'drag')).toBeUndefined();
    expect(partResult(p, 'no-such-lesson', 'written')).toBeUndefined();
    const lesson = findLesson('m1-l1')!.lesson;
    expect(lessonPart(lesson, 'written')).toBe(lesson.parts.written);
    expect(lessonPart(lesson, 'no-such-part')).toBeUndefined();
  });

  it('can be reset', () => {
    recordPart('m1-l2', 'listen', 3, 5);
    resetProgress();
    expect(loadProgress()).toEqual({});
  });
});
