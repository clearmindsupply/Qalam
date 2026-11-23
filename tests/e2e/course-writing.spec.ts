import { expect, test } from '@playwright/test';
import { ALL_LESSONS } from '../../src/course';
import { open } from './helpers';

/**
 * Every sentence the course asks learners to write must be scoreable: written from the
 * font's own skeleton with a little wobble it passes, word by word, and a sentence with a
 * different word in it fails on that word.
 */

const items = new Map<string, 'trace' | 'copy' | 'recall'>();
for (const l of ALL_LESSONS)
  for (const exs of Object.values(l.parts))
    for (const ex of exs)
      if (ex.kind === 'write')
        for (const t of [ex.text, ...(ex.answers ?? []).map((a) => a.text)]) if (!items.has(t)) items.set(t, ex.mode);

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
      const src = c.mode === 'trace' ? q.skeletonStrokes(c.drawn, W, H) : q.skeletonStrokes(c.drawn, 2400, 840);
      const L = q.layoutLine(W, H, c.target, q.arabic);
      const em = src.layout.fontSize;
      // The wobble is in model pixels, so scale it with the drawing size.
      const k = c.mode === 'trace' ? 1 : 1.4;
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
              x: p.x + sx + k * (6 * Math.sin(p.y / (23 * k)) + (rnd() - 0.5) * 3),
              y: p.y + sy + k * (6 * Math.sin(p.x / (31 * k)) + (rnd() - 0.5) * 3),
              p: 0.5,
              t: j,
            })),
        };
      });
      const r = q.scoreSentence({ strokes, text: c.target, layout: L, script: q.arabic, mode: c.mode, names: q.names, passScore: 60 });
      const words = r.words as { word: string; ok: boolean; result: { score: number; dots: { hint: string | null } | null } | null }[];
      return {
        ...c,
        score: r.score as number,
        words: words.map((w) => `${w.word}:${w.result?.score ?? 'none'}`).join(' '),
        bad: words.filter((w) => !w.ok).map((w) => w.word),
        dotHints: words.map((w) => w.result?.dots?.hint ?? '').join(' '),
      };
    });
  }, cases);
}

test('every course sentence written correctly passes', async ({ page }) => {
  await open(page);
  const res = await scoreAll(
    page,
    [...items].map(([t, mode]) => ({ drawn: t, target: t, mode })),
  );
  for (const r of res) expect(r.score, `${r.mode} ${r.target} (${r.words}) ${r.dotHints}`).toBeGreaterThanOrEqual(60);
});

test('dots a little off their spot are not called misplaced', async ({ page }) => {
  await open(page);
  const words = ['بيت', 'كتاب', 'شكرا', 'بخير', 'قليلا', 'عفوا', 'الإنجليزية', 'أنا من مصر', 'هل هذا بيت'];
  const res = await scoreAll(
    page,
    words.flatMap((t) => [0.2, -0.2].map((dx) => ({ drawn: t, target: t, mode: 'copy', dotShift: [dx, 0.1] as [number, number] }))),
  );
  // A dot nudged onto a neighbouring letter can still read as part of that letter, which the
  // dot count handles; the placement check itself must allow this much drift.
  for (const r of res) expect(r.dotHints, `${r.target} dots moved ${r.dotShift}`).not.toMatch(/not where the model/);
});

test('a different word does not pass', async ({ page }) => {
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
  for (const r of res) expect(r.score, `${r.drawn} for ${r.target} (${r.words}) ${r.dotHints}`).toBeLessThan(60);
});

test('one wrong word in a sentence fails that word and only that word', async ({ page }) => {
  await open(page);
  const cases: [string, string, string][] = [
    ['هذا كتاب', 'هذا قلم', 'قلم'],
    ['أنا من أمريكا', 'أنا من مصر', 'مصر'],
    ['بخير شكرا', 'عفوا شكرا', 'عفوا'],
    ['نعم هذا باب', 'نعم هذا بيت', 'بيت'],
  ];
  const res = await scoreAll(
    page,
    cases.map(([drawn, target]) => ({ drawn, target, mode: 'copy' })),
  );
  res.forEach((r, i) => {
    expect(r.score, `${r.drawn} for ${r.target} (${r.words})`).toBeLessThan(60);
    expect(r.bad, `${r.drawn} for ${r.target} (${r.words})`).toEqual([cases[i][2]]);
  });
});
