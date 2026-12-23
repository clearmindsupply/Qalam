import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PROGRESS_KEY } from '../course/progress';
import { REVIEW_KEY, STEPS } from '../course/review';
import { cleanProgress, cleanReview, readStored } from './stored';
import { cleanSettings, DEFAULT_SETTINGS } from './settings';

/**
 * Red team RT-02: any HTML file opened from disk in the same Edge profile can write Qalam's
 * storage, and an older copy can read a newer one's data. These values come from the red team's
 * crash cases and from wrong types for every field.
 */
const at = '2026-12-01T10:00:00.000Z';
const JUNK: unknown[] = [null, 5, 'x', true, [], [1, 2], { a: null }, { a: [] }];

describe('stored values are checked one entry at a time (RT-02)', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('readStored gives undefined for missing or unreadable values', () => {
    expect(readStored('nope')).toBeUndefined();
    localStorage.setItem('bad', '{"cut off');
    expect(readStored('bad')).toBeUndefined();
    localStorage.setItem('ok', '{"a":1}');
    expect(readStored('ok')).toEqual({ a: 1 });
  });

  it('progress keeps sound entries, even for lessons this copy does not know, and drops the rest', () => {
    for (const v of JUNK) expect(cleanProgress(v), JSON.stringify(v)).toEqual({});
    const v = JSON.parse(
      JSON.stringify({
        'm1-l1': {
          written: { best: 3, total: 5, at },
          drag: null,
          listen: { best: '3', total: 5, at },
          together: { best: 1, total: 2, at: 'yesterday' },
          'words-1': { best: 9, total: 4, at },
        },
        'from-a-newer-copy': { written: { best: 1, total: 2, at } },
        'm1-l2': null,
        'm1-l3': [],
        'm1-l4': { written: { best: -1, total: 2, at } },
      }),
    );
    // An own "__proto__" key, as JSON.parse makes one.
    const p = cleanProgress({ ...v, ...JSON.parse(`{"__proto__":{"written":{"best":1,"total":2,"at":"${at}"}}}`) });
    expect(p).toEqual({
      'm1-l1': { written: { best: 3, total: 5, at }, 'words-1': { best: 4, total: 4, at } },
      'from-a-newer-copy': { written: { best: 1, total: 2, at } },
    });
    expect(Object.getPrototypeOf(p)).toBe(Object.prototype);
  });

  it('the review queue drops the entries that blanked Home and Practice', () => {
    for (const v of JUNK) expect(cleanReview(v, STEPS.length + 1), JSON.stringify(v)).toEqual({});
    const max = STEPS.length + 1;
    const q = cleanReview(
      {
        'write|x||ا': null, // the red team's crash case
        'build|بيت': { step: 2, due: 5, misses: 1 },
        'build|باب': { step: 2, due: '5', misses: 1 },
        'build|نور': { step: 0, due: 5, misses: 1 },
        'build|دار': { step: max + 1, due: 5, misses: 1 },
        'build|ثوب': { step: 1, due: Infinity, misses: 1 },
        'build|سرير': { step: 1, due: -1, misses: 1 },
        'build|ورد': { step: 1, due: 5, misses: 1.5 },
        'from|a|newer|copy': { step: 1, due: 0, misses: 0 },
      },
      max,
    );
    expect(q).toEqual({ 'build|بيت': { step: 2, due: 5, misses: 1 }, 'from|a|newer|copy': { step: 1, due: 0, misses: 0 } });
  });

  it('each setting falls back on its own, so one bad value does not reset the others', () => {
    for (const v of JUNK) expect(cleanSettings(v)).toEqual(DEFAULT_SETTINGS);
    expect(cleanSettings({ nibSize: 12, sounds: 'yes', penStyle: 'brush', passScore: 75, voiceURI: 'a\nb', extra: 1 })).toEqual({
      ...DEFAULT_SETTINGS,
      nibSize: 12,
      passScore: 75,
    });
  });

  it('every loader starts cleanly over hostile storage', async () => {
    const hostile: Record<string, string> = {
      [PROGRESS_KEY]: JSON.stringify({ 'm1-l1': { written: null }, x: 5 }),
      [REVIEW_KEY]: JSON.stringify({ 'write|x||ا': null, 'build|بيت': 7 }),
      'qalam.settings.v1': JSON.stringify({ nibSize: 'big', penStyle: null, voiceURI: 5, passScore: 1e308 }),
      'qalam.claude.v1': JSON.stringify({ apiKey: 5, workspaceId: 'a\r\nb', model: null, effort: [], remember: 'x' }),
      'qalam.writingProfile.v1': JSON.stringify({ sessions: -3, patterns: null, history: 'x' }),
      'qalam.practice.v1': JSON.stringify({ id: 'practice', exercises: [null, { kind: 'match' }, 5] }),
    };
    for (const values of [hostile, Object.fromEntries(Object.keys(hostile).map((k) => [k, '{not json']))]) {
      localStorage.clear();
      for (const [k, v] of Object.entries(values)) localStorage.setItem(k, v);
      vi.resetModules();
      const settings = await import('./settings');
      const claude = await import('../ai/claude');
      const profile = await import('../ai/profile');
      const practice = await import('../ai/practice');
      const progress = await import('../course/progress');
      const review = await import('../course/review');
      expect(settings.getSettings()).toEqual(DEFAULT_SETTINGS);
      expect(claude.getClaude()).toEqual({ apiKey: '', workspaceId: '', model: 'claude-sonnet-5-5', effort: 'medium' });
      expect(profile.topPatterns()).toEqual([]);
      expect(profile.recurringForPrompt()).toEqual([]);
      expect(practice.loadPracticeSet()).toBeUndefined();
      expect(progress.loadProgress()).toEqual({});
      expect(review.loadReview()).toEqual({});
      // What Home and Practice compute from the queue (the red team's crash was in dueKeys).
      expect(review.dueKeys(review.loadReview())).toEqual([]);
      expect(review.nextDue(review.loadReview())).toBeNull();
    }
  });
});

// TO-52 A: a part's record keeps which writing items were written with the pen and passed, by review key.
describe('the written items on a part record', () => {
  const rec = (wrote: unknown) =>
    cleanProgress({
      'm1-l1': { written: { best: 1, total: 6, at: '2026-12-01T00:00:00.000Z', ...(wrote === undefined ? {} : { wrote }) } },
    });
  it('keeps a sound list of keys, each once and sorted', () => {
    expect(rec(['write|recall||مرحبا', 'write|copy||أنا', 'write|copy||أنا'])['m1-l1']?.written?.wrote).toEqual([
      'write|copy||أنا',
      'write|recall||مرحبا',
    ]);
    expect(rec([])['m1-l1']?.written?.wrote).toEqual([]);
  });
  it('reads an unsound list, places included (TO-52 IV&V F-3), as nothing written, and keeps the record', () => {
    for (const bad of ['a,b', [1, 2], [''], ['ok', 3], ['x\n'], { 0: 'a' }, null, Array(1001).fill('k')]) {
      const r = rec(bad)['m1-l1']?.written;
      expect(r, JSON.stringify(bad)).toBeDefined();
      expect(r?.wrote, JSON.stringify(bad)).toEqual([]);
    }
  });
  it('a record with no list is one saved before Qalam kept it', () => {
    expect(rec(undefined)['m1-l1']?.written).not.toHaveProperty('wrote');
  });
});
