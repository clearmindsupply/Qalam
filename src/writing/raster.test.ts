import { describe, expect, it } from 'vitest';
import { apply, compose, invert, shuffle } from '../core/geom';
import { components, distanceTransform, thin, type Bitmap } from './raster';

const bitmap = (rows: string[]): Bitmap => {
  const h = rows.length,
    w = rows[0].length;
  const data = new Uint8Array(w * h);
  rows.forEach((r, y) => [...r].forEach((c, x) => (data[y * w + x] = c === '#' ? 1 : 0)));
  return { w, h, data };
};

describe('raster helpers', () => {
  it('labels separate blobs as separate components', () => {
    const { comps } = components(bitmap(['##....', '##....', '......', '....#.', '.....#']));
    expect(comps.map((c) => c.area)).toEqual([4, 2]); // the diagonal pair is 8-connected
  });

  it('thins a thick bar to a one-pixel line', () => {
    const bar = bitmap(['..........', '.########.', '.########.', '.########.', '..........']);
    const sk = thin(bar);
    const count = sk.data.reduce((a, v) => a + v, 0);
    expect(count).toBeGreaterThan(3);
    expect(count).toBeLessThan(10);
  });

  it('measures distance to the nearest ink', () => {
    const d = distanceTransform(bitmap(['#....']));
    expect(d[0]).toBe(0);
    expect(d[1]).toBeCloseTo(1);
    expect(d[4]).toBeCloseTo(4);
  });
});

describe('geometry', () => {
  it('composes and inverts similarity transforms', () => {
    const a = { s: 2, tx: 10, ty: -5 },
      b = { s: 0.5, tx: 3, ty: 4 };
    const [x, y] = apply(compose(a, b), 7, 9);
    const [bx, by] = apply(b, 7, 9);
    expect([x, y]).toEqual(apply(a, bx, by));
    expect(apply(invert(a), ...apply(a, 3, 4))).toEqual([3, 4]);
  });

  it('shuffles without losing items', () => {
    const items = [1, 2, 3, 4, 5, 6];
    expect(shuffle(items).sort()).toEqual(items);
  });
});
