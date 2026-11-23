import { describe, expect, it } from 'vitest';
import { MODULES } from '.';
import { DRILLS, drillPool, drillSet } from './drills';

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
