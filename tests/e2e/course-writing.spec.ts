import { expect, test } from '@playwright/test';
import { MODULES } from '../../src/course';
import { open } from './helpers';

/**
 * Every sentence the course asks learners to write must be scoreable: written from the
 * font's own skeleton with a little wobble it passes, word by word, and a sentence with a
 * different word in it fails on that word.
 */

/** Everything a module asks learners to write, with the mode it is first asked in. */
function itemsOf(lessons: (typeof MODULES)[number]['lessons']) {
  const items = new Map<string, 'trace' | 'copy' | 'recall'>();
  for (const l of lessons)
    for (const exs of Object.values(l.parts))
      for (const ex of exs)
        if (ex.kind === 'write')
          for (const t of [ex.text, ...(ex.answers ?? []).map((a) => a.text)]) if (!items.has(t)) items.set(t, ex.mode);
  return items;
}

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
      // Font renderers differ in when a dot touches its letter at a given size, so pick a
      // drawing size where the model shows as many dots as it does on the pad: the synthetic
      // writer should write every dot, as a person does.
      const dotsAt = (w: number, h: number) => q.getRefInfo(c.drawn, q.layoutLine(w, h, c.drawn, q.arabic), q.arabic).dotCount;
      const want = dotsAt(W, H);
      // Draw at a size where the letters are large (about 260 px), since thinning a long line
      // at a small size breaks letters into fragments no pen would make.
      const fsAt = (w: number, h: number) => q.layoutLine(w, h, c.drawn, q.arabic).fontSize;
      const sizes = [
        [2400, 840],
        [1700, 600],
        [3300, 1150],
        [4400, 1540],
        [5500, 1925],
      ];
      const size =
        c.mode === 'trace'
          ? [W, H]
          : (sizes.find(([w, h]) => fsAt(w, h) >= 260 && dotsAt(w, h) === want) ?? sizes.find(([w, h]) => dotsAt(w, h) === want) ?? [W, H]);
      const src = q.skeletonStrokes(c.drawn, size[0], size[1]);
      const L = q.layoutLine(W, H, c.target, q.arabic);
      const em = src.layout.fontSize;
      // The wobble is in model pixels, so scale it with the drawing size.
      const k = c.mode === 'trace' ? 1 : size[0] / 1700;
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
      // Diagnostics for a failing word: where each small stroke sits relative to the model's dots.
      const diag = words
        .filter((w) => !w.ok && w.result)
        .map((w) => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const ww = w as any;
          const ref = q.getRefInfo(w.word, ww.layout, q.arabic);
          const T = ww.result.refToInk;
          const fs = ww.layout.fontSize;
          const dots = ref.dots.map((d: { cx: number; cy: number; box: { x0: number; x1: number; y0: number; y1: number } }) => [
            Math.round(d.cx),
            Math.round(d.cy),
            d.box.x1 - d.box.x0,
            d.box.y1 - d.box.y0,
          ]);
          const small = strokes
            .filter((st: { id: number }) => ww.strokeIds.includes(st.id))
            .map((st: { id: number; points: { x: number; y: number }[] }) => {
              const xs = st.points.map((p) => p.x),
                ys = st.points.map((p) => p.y);
              const cx = ((Math.min(...xs) + Math.max(...xs)) / 2 - T.tx) / T.s,
                cy = ((Math.min(...ys) + Math.max(...ys)) / 2 - T.ty) / T.s;
              const size = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / T.s / fs;
              const near = Math.min(...ref.dots.map((d: { cx: number; cy: number }) => Math.hypot(d.cx - cx, d.cy - cy))) / fs;
              return [st.id, st.points.length, Math.round(cx), Math.round(cy), size.toFixed(2), near.toFixed(2)];
            })
            .filter((x: unknown[]) => Number(x[4]) < 0.3);
          // Every stroke in the word, as [id, points, x0, y0, x1, y1] in model coordinates.
          const all = strokes
            .filter((st: { id: number }) => ww.strokeIds.includes(st.id))
            .map((st: { id: number; points: { x: number; y: number }[] }) => {
              const xs = st.points.map((p) => (p.x - T.tx) / T.s),
                ys = st.points.map((p) => (p.y - T.ty) / T.s);
              return [st.id, st.points.length, ...[Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)].map(Math.round)];
            });
          const mb = ref.mainBox;
          // What the synthetic writer drew: its taps and the model dots it drew them from.
          const gref = q.getRefInfo(c.drawn, src.layout, q.arabic);
          const taps = src.parts
            .map((pp: { x: number; y: number }[], i: number) => [i + 1, pp.length, Math.round(pp[0].x), Math.round(pp[0].y)])
            .filter((x: number[]) => x[1] <= 2);
          const gdots = gref.dots.map(
            (d: { cx: number; cy: number; box: { x0: number; x1: number; y0: number; y1: number }; area: number }) => [
              Math.round(d.cx),
              Math.round(d.cy),
              d.box.x1 - d.box.x0,
              d.box.y1 - d.box.y0,
              d.area,
            ],
          );
          return JSON.stringify({
            gen: { fs: Math.round(src.layout.fontSize), dotCount: gref.dotCount, gdots, taps },
            word: w.word,
            fs: Math.round(fs),
            size,
            T: [T.s.toFixed(3), Math.round(T.tx), Math.round(T.ty)],
            P: ww.result.precision.toFixed(2),
            R: ww.result.recall.toFixed(2),
            model: [mb.x0, mb.y0, mb.x1, mb.y1].map(Math.round),
            dots,
            small,
            all,
          });
        })
        .join(' ');
      return {
        ...c,
        diag,
        score: r.score as number,
        words: words.map((w) => `${w.word}:${w.result?.score ?? 'none'}`).join(' '),
        bad: words.filter((w) => !w.ok).map((w) => w.word),
        dotHints: words.map((w) => w.result?.dots?.hint ?? '').join(' '),
      };
    });
  }, cases);
}

for (const m of MODULES)
  test(`everything in ${m.title} passes when written correctly`, async ({ page }) => {
    test.setTimeout(180_000);
    await open(page);
    const res = await scoreAll(
      page,
      [...itemsOf(m.lessons)].map(([t, mode]) => ({ drawn: t, target: t, mode })),
    );
    for (const r of res) expect(r.score, `${r.mode} ${r.target} (${r.words}) ${r.dotHints} ${r.diag}`).toBeGreaterThanOrEqual(60);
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
