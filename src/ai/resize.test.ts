import { describe, expect, it } from 'vitest';
import { countImageTokens, resizedSize } from './resize';

// Expected values come from the examples in Claude's vision docs.
describe('resizedSize', () => {
  it('matches the documented standard-tier A4 example', () => {
    expect(resizedSize(1075, 1520, 1568, 1568)).toEqual([924, 1307]);
  });

  it('matches the documented 1920x1080 example on the standard tier', () => {
    expect(resizedSize(1920, 1080, 1568, 1568)).toEqual([1456, 819]);
  });

  it('leaves 1920x1080 alone on the high-resolution tier', () => {
    expect(resizedSize(1920, 1080)).toEqual([1920, 1080]);
  });

  it('downsizes 4K to the documented high-resolution size', () => {
    expect(resizedSize(3840, 2160)).toEqual([2576, 1449]);
  });

  it('handles tall images by symmetry', () => {
    const [w, h] = resizedSize(1080, 1920, 1568, 1568);
    expect([w, h]).toEqual([819, 1456]);
  });

  it('never exceeds the token budget it is given', () => {
    for (const [w, h] of [
      [3000, 900],
      [1200, 1200],
      [5000, 400],
    ]) {
      const [rw, rh] = resizedSize(w, h, 2576, 2400);
      expect(countImageTokens(rw, rh)).toBeLessThanOrEqual(2400);
    }
  });
});
