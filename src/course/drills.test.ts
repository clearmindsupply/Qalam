import { describe, expect, it } from 'vitest';
import { MODULES } from '.';
import { defaultScope, DRILLS, drillPool, drillSet, isScope, scopeLessons, studiedLessons } from './drills';
import { PROGRESS_KEY } from './progress';

describe('practice drills', () => {
  it('every drill has material in the whole course and in each module that teaches it', () => {
    for (const d of DRILLS) expect(drillPool(d.id, 'all').length, d.id).toBeGreaterThanOrEqual(d.size);
    for (const m of MODULES)
      for (const id of ['trace', 'copy', 'recall', 'dictation', 'match'] as const) {
        expect(drillPool(id, m.id).length, `${m.id} ${id}`).toBeGreaterThan(0);
      }
  });

  it('writing drills turn every course item into the drill mode, once each', () => {
    const trace = drillPool('trace', 'all');
    expect(trace.every((ex) => ex.kind === 'write' && ex.mode === 'trace')).toBe(true);
    const texts = trace.map((ex) => (ex.kind === 'write' ? ex.text : ''));
    expect(new Set(texts).size).toBe(texts.length);
    expect(texts).toContain('ب');
    expect(texts).toContain('أنا طالب مصري');
  });

  it('dictation plays the vowelled form and hides the text', () => {
    for (const ex of drillPool('dictation', 'ab')) {
      if (ex.kind !== 'write') continue;
      expect(ex.audio).toBeTruthy();
      expect(ex.prompt).not.toContain(ex.text);
    }
  });

  it('a module scope only draws from that module', () => {
    const ab = drillPool('copy', 'ab').map((ex) => (ex.kind === 'write' ? ex.text : ''));
    expect(ab).toContain('باب');
    expect(ab).not.toContain('أسكن في شيكاغو');
  });

  it('a round is a shuffled handful of the drill size', () => {
    let seed = 1;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const set = drillSet('copy', 'all', rand)!;
    expect(set.exercises).toHaveLength(DRILLS.find((d) => d.id === 'copy')!.size);
    expect(set.title).toBe('Copy');
    expect(drillSet('respond', 'nope')).toBeNull();
  });
});

describe('practice scopes', () => {
  const done = { best: 1, total: 1, at: '2026-12-01T00:00:00.000Z' };
  const progress = { 'm1-l2': { written: done }, 'ak1-c3': { 'words-1': done }, 'no-such-lesson': { written: done } };

  it('"What I have studied" is every lesson with a finished part, and the default once there is progress', () => {
    expect(studiedLessons(progress).map((l) => l.id)).toEqual(['m1-l2', 'ak1-c3']);
    expect(studiedLessons({ 'm1-l2': { 'words-9': done } } as never)).toEqual([]);
    expect(defaultScope(progress)).toBe('studied');
    expect(defaultScope({})).toBe('all');
    expect(isScope('studied', progress)).toBe(true);
    expect(isScope('studied', {})).toBe(false);
  });

  it('draws only from the studied lessons', () => {
    const studied = drillPool('copy', 'studied', progress).map((ex) => (ex.kind === 'write' ? ex.text : ''));
    const own = [...drillPool('copy', 'm1-l2'), ...drillPool('copy', 'ak1-c3')].map((ex) => (ex.kind === 'write' ? ex.text : ''));
    expect(studied.length).toBeGreaterThan(0);
    expect(new Set(studied)).toEqual(new Set(own));
    expect(drillPool('words', 'studied', progress).length).toBeGreaterThan(0);
  });

  it('reads saved progress when none is given', () => {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    expect(scopeLessons('studied').map((l) => l.id)).toEqual(['m1-l2', 'ak1-c3']);
    localStorage.clear();
    expect(scopeLessons('studied')).toEqual([]);
  });

  it('a lesson scope draws from that lesson only, a part of its module', () => {
    for (const m of MODULES)
      for (const l of m.lessons) {
        expect(isScope(l.id), l.id).toBe(true);
        expect(scopeLessons(l.id), l.id).toEqual([l]);
        const lesson = drillPool('copy', l.id).map((ex) => (ex.kind === 'write' ? ex.text : ''));
        const module = new Set(drillPool('copy', m.id).map((ex) => (ex.kind === 'write' ? ex.text : '')));
        expect(lesson.length, l.id).toBeGreaterThan(0);
        for (const t of lesson) expect(module.has(t), `${l.id} ${t}`).toBe(true);
      }
    expect(drillPool('copy', 'm1-l1').map((ex) => (ex.kind === 'write' ? ex.text : ''))).not.toContain('أسكن في شيكاغو');
  });

  it('keeps the whole course and module scopes, and rejects unknown ones', () => {
    expect(isScope('all')).toBe(true);
    for (const m of MODULES) expect(isScope(m.id), m.id).toBe(true);
    expect(isScope('nope')).toBe(false);
    expect(scopeLessons('all')).toHaveLength(MODULES.reduce((n, m) => n + m.lessons.length, 0));
  });
});
