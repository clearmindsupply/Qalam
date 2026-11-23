import { expect, test } from '@playwright/test';
import { open } from './helpers';

/**
 * Calibration checks for the handwriting scorer. Strokes are generated from the font's own
 * skeleton, then moved, scaled, warped, or swapped for a different letter, and scored in a
 * real browser canvas. These pin the behaviour so scorer changes cannot silently regress.
 */

interface Case {
  drawn: string;
  target: string;
  mode: 'trace' | 'copy' | 'recall';
  scale?: number;
  dx?: number;
  dy?: number;
  sx?: number;
  sy?: number;
  warp?: number;
  jitter?: number;
  reverse?: boolean;
  dropDots?: boolean;
  scribble?: boolean;
}

interface Scored {
  score: number;
  hints: string[];
  confusedWith: string | null;
  dots: { expected: number; got: number; ok: boolean } | null;
}

async function score(page: import('@playwright/test').Page, c: Case): Promise<Scored> {
  return page.evaluate((c) => {
    const W = 900,
      H = 420;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const q = (window as any).__qalam;
    let seed = 42;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const src = q.skeletonStrokes(c.drawn, W, H);
    const L = q.layoutLine(W, H, c.target, q.arabic);
    let parts: { x: number; y: number }[][] = src.parts;
    if (c.reverse) parts = parts.map((p) => p.slice().reverse());
    if (c.dropDots) parts = parts.filter((p) => p.length > 25);
    const f = (x: number, y: number) => {
      let X = W / 2 + (x - W / 2) * (c.sx ?? 1),
        Y = H / 2 + (y - H / 2) * (c.sy ?? 1);
      X += (c.warp ?? 0) * Math.sin(y / 23);
      Y += (c.warp ?? 0) * Math.sin(x / 31);
      const j = c.jitter ?? 0;
      return [X * (c.scale ?? 1) + (c.dx ?? 0) + (rnd() - 0.5) * j, Y * (c.scale ?? 1) + (c.dy ?? 0) + (rnd() - 0.5) * j];
    };
    let strokes = parts.map((pp, i) => ({
      id: i + 1,
      kind: 'pen',
      points: pp
        .filter((_, j) => j % 2 === 0)
        .map((p, j) => {
          const [x, y] = f(p.x, p.y);
          return { x, y, p: 0.5, t: j };
        }),
    }));
    if (c.scribble)
      strokes = [
        {
          id: 1,
          kind: 'pen',
          points: Array.from({ length: 60 }, (_, i) => ({
            x: 300 + Math.sin(i * 0.7) * 120 + i * 3,
            y: 200 + Math.cos(i * 1.3) * 80,
            p: 0.5,
            t: i,
          })),
        },
      ];
    const r = q.scoreWriting({ strokes, text: c.target, layout: L, script: q.arabic, mode: c.mode, names: q.names, passScore: 60 });
    return { score: r.score, hints: r.hints, confusedWith: r.confusedWith, dots: r.dots };
  }, c);
}

const PASS = 60;

test.describe('correct writing passes', () => {
  const good: [string, Case][] = [
    ['trace ب', { drawn: 'ب', target: 'ب', mode: 'trace' }],
    ['trace ب with wobble', { drawn: 'ب', target: 'ب', mode: 'trace', warp: 10, jitter: 4 }],
    ['copy ب smaller and moved', { drawn: 'ب', target: 'ب', mode: 'copy', scale: 0.55, dx: 60, dy: 40, jitter: 4 }],
    ['copy ب stretched wide', { drawn: 'ب', target: 'ب', mode: 'copy', sx: 1.4, jitter: 4 }],
    ['copy ت', { drawn: 'ت', target: 'ت', mode: 'copy' }],
    ['copy ث', { drawn: 'ث', target: 'ث', mode: 'copy' }],
    ['copy ج narrow and warped', { drawn: 'ج', target: 'ج', mode: 'copy', warp: 10, sx: 0.8, jitter: 4 }],
    ['copy ا', { drawn: 'ا', target: 'ا', mode: 'copy', jitter: 4 }],
    ['copy س warped', { drawn: 'س', target: 'س', mode: 'copy', warp: 10, jitter: 4 }],
    ['copy باب', { drawn: 'باب', target: 'باب', mode: 'copy', jitter: 4 }],
    ['copy بيت warped', { drawn: 'بيت', target: 'بيت', mode: 'copy', warp: 10, jitter: 4 }],
  ];
  for (const [name, c] of good)
    test(name, async ({ page }) => {
      await open(page);
      const r = await score(page, c);
      expect(r.score, JSON.stringify(r)).toBeGreaterThanOrEqual(85);
      expect(r.dots?.ok).toBe(true);
      expect(r.confusedWith).toBeNull();
    });
});

test.describe('mistakes are caught', () => {
  test('ت written as ب is called a different letter', async ({ page }) => {
    await open(page);
    const r = await score(page, { drawn: 'ب', target: 'ت', mode: 'recall' });
    expect(r.confusedWith).toBe('ب');
    expect(r.score).toBeLessThan(PASS);
  });

  test('ث written as ت is called a different letter', async ({ page }) => {
    await open(page);
    const r = await score(page, { drawn: 'ت', target: 'ث', mode: 'recall' });
    expect(r.confusedWith).toBe('ت');
    expect(r.score).toBeLessThan(PASS);
  });

  test('خ written as ح is called a different letter', async ({ page }) => {
    await open(page);
    const r = await score(page, { drawn: 'ح', target: 'خ', mode: 'copy' });
    expect(r.confusedWith).toBe('ح');
  });

  test('a missing dot cannot pass', async ({ page }) => {
    await open(page);
    const r = await score(page, { drawn: 'ب', target: 'ب', mode: 'recall', dropDots: true });
    expect(r.dots?.ok).toBe(false);
    expect(r.score).toBeLessThan(PASS);
    expect(r.hints.join(' ')).toContain('Add the dot below');
  });

  test('the wrong word fails on its dots', async ({ page }) => {
    await open(page);
    const r = await score(page, { drawn: 'باب', target: 'بيت', mode: 'copy' });
    expect(r.score).toBeLessThan(PASS);
  });

  test('a different letter shape fails', async ({ page }) => {
    await open(page);
    expect((await score(page, { drawn: 'ب', target: 'ا', mode: 'copy' })).score).toBeLessThan(PASS);
    expect((await score(page, { drawn: 'ج', target: 'ب', mode: 'recall' })).score).toBeLessThan(PASS);
  });

  test('scribbling over the area scores near zero', async ({ page }) => {
    await open(page);
    expect((await score(page, { drawn: 'ب', target: 'ب', mode: 'recall', scribble: true })).score).toBeLessThan(30);
  });

  test('a stroke written left to right gets a direction hint', async ({ page }) => {
    await open(page);
    const r = await score(page, { drawn: 'ب', target: 'ب', mode: 'recall', reverse: true });
    expect(r.hints.join(' ')).toContain('right to left');
  });
});
