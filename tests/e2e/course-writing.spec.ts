import { expect, test } from '@playwright/test';
import { ALL_LESSONS } from '../../src/course';
import { open } from './helpers';

/**
 * Every word and phrase the course asks learners to write must be scoreable: written from
 * the font's own skeleton with a little wobble it passes, and a different course word fails.
 */

const items = new Map<string, 'trace' | 'copy' | 'recall'>();
for (const l of ALL_LESSONS)
  for (const exs of Object.values(l.parts))
    for (const ex of exs)
      if (ex.kind === 'write') for (const t of [ex.text, ...(ex.answers ?? [])]) if (!items.has(t)) items.set(t, ex.mode);

interface Case {
  drawn: string;
  target: string;
  mode: string;
  /** Move every dot sideways and away from the letters by this much, in ems */
  dotShift?: [number, number];
}

async function scoreAll(page: import('@playwright/test').Page, cases: Case[]) {
  return page.evaluate((cases) => {
    // Roughly the writing pad's size on the Surface in landscape.
    const W = 1100,
      H = 480;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const q = (window as any).__qalam;
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    return cases.map((c) => {
      // Learners write at their own size, and copy and recall scoring ignores size, so draw
      // those larger than the pad: at pad size the font's dots in long phrases can touch and
      // thin into one blob, which no pen would produce.
      const src = c.mode === 'trace' ? q.skeletonStrokes(c.drawn, W, H) : q.skeletonStrokes(c.drawn, 1700, 600);
      const L = q.layoutLine(W, H, c.target, q.arabic);
      const em = src.layout.fontSize;
      const strokes = src.parts.map((pp: { x: number; y: number }[], i: number) => {
        const dot = pp.length <= 25;
        // Dots above move further up and dots below further down, so a moved dot never lands on a letter.
        const below = dot && pp[0].y > src.layout.baseline;
        const [sx, sy] = dot && c.dotShift ? [c.dotShift[0] * em, (below ? 1 : -1) * c.dotShift[1] * em] : [0, 0];
        return {
          id: i + 1,
          kind: 'pen',
          points: pp
            .filter((_, j) => j % 2 === 0)
            .map((p, j) => ({
              x: p.x + sx + 6 * Math.sin(p.y / 23) + (rnd() - 0.5) * 3,
              y: p.y + sy + 6 * Math.sin(p.x / 31) + (rnd() - 0.5) * 3,
              p: 0.5,
              t: j,
            })),
        };
      });
      const r = q.scoreWriting({ strokes, text: c.target, layout: L, script: q.arabic, mode: c.mode, names: q.names, passScore: 60 });
      return { ...c, score: r.score as number, dots: r.dots as { hint: string | null } | null };
    });
  }, cases);
}

test('every course word written correctly passes', async ({ page }) => {
  await open(page);
  const res = await scoreAll(
    page,
    [...items].map(([t, mode]) => ({ drawn: t, target: t, mode })),
  );
  for (const r of res) expect(r.score, `${r.mode} ${r.target} ${JSON.stringify(r.dots)}`).toBeGreaterThanOrEqual(60);
});

test('dots a little off their spot are not called misplaced', async ({ page }) => {
  await open(page);
  const words = ['بيت', 'كتاب', 'شكرا', 'بخير', 'قليلا', 'عفوا', 'الإنجليزية', 'أنا من مصر'];
  const res = await scoreAll(
    page,
    words.flatMap((t) => [0.2, -0.2].map((dx) => ({ drawn: t, target: t, mode: 'copy', dotShift: [dx, 0.1] as [number, number] }))),
  );
  // A dot nudged onto a neighbouring letter can still read as part of that letter, which the
  // dot count handles; the placement check itself must allow this much drift.
  for (const r of res) expect(r.dots?.hint ?? '', `${r.target} dots moved ${r.dotShift}`).not.toMatch(/not where the model/);
});

test('writing a different course word does not pass', async ({ page }) => {
  await open(page);
  const pairs: [string, string][] = [
    ['قلم', 'كتاب'],
    ['شكرا', 'بخير'],
    ['نعم', 'لا'],
    ['مصر', 'من'],
    ['عفوا', 'قليلا'],
    ['أنا', 'اسمي'],
    ['بيت', 'باب'],
  ];
  const res = await scoreAll(
    page,
    pairs.flatMap(([a, b]) => [
      { drawn: a, target: b, mode: 'recall' },
      { drawn: b, target: a, mode: 'recall' },
    ]),
  );
  for (const r of res) expect(r.score, `${r.drawn} for ${r.target}`).toBeLessThan(60);
});
