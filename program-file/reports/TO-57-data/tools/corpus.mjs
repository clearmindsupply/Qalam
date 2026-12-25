// IV&V TO-56: scorer.spec's corpus with IV&V's own ink. Each correct-writing case (the drawn word, mode and the move,
// scale, stretch, warp and jitter scorer.spec applies) on scorer.spec's 900x420 layout, 3 seeds each: the standard is
// 85 or more, dots right, no look-alike. The mistake cases (wrong letter, wrong word, missing dot) must stay under 60.
// Usage: node corpus.mjs <head|base> <out.jsonl>
import { launch, padSize, APPS, append, load } from './lib.mjs';
import { INK_SRC } from './myink.mjs';
const [build, out] = process.argv.slice(2);
const GOOD = [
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
const BAD = [
  ['ت written as ب', { drawn: 'ب', target: 'ت', mode: 'recall' }],
  ['ث written as ت', { drawn: 'ت', target: 'ث', mode: 'recall' }],
  ['خ written as ح', { drawn: 'ح', target: 'خ', mode: 'copy' }],
  ['the wrong word باب for بيت', { drawn: 'باب', target: 'بيت', mode: 'copy' }],
  ['ب for ا', { drawn: 'ب', target: 'ا', mode: 'copy' }],
  ['ج for ب', { drawn: 'ج', target: 'ب', mode: 'recall' }],
];
const { browser, page } = await launch({ w: 1368, h: 912 });
await padSize(page, APPS[build]);
await page.evaluate(INK_SRC);
const rows = await page.evaluate(([GOOD, BAD]) => {
  const q = window.__qalam, A = q.arabic, W = 900, H = 420;
  const res = [];
  const run = (name, c, s, good) => {
    const L = q.layoutLine(W, H, c.target, A);
    let seed = 42 + s;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    // IV&V's ink of the drawn word on the drawn word's own layout (trace: in place), then scorer.spec's move
    const ink = c.mode === 'trace' ? window.__ivv56.trace(c.drawn, c.drawn, W, H, s) : window.__ivv56.pad(c.drawn, c.drawn, W, H, 1, s);
    const f = (x, y) => {
      let X = W / 2 + (x - W / 2) * (c.sx ?? 1), Y = H / 2 + (y - H / 2) * (c.sy ?? 1);
      X += (c.warp ?? 0) * Math.sin(y / 23); Y += (c.warp ?? 0) * Math.sin(x / 31);
      const j = c.jitter ?? 0;
      return [X * (c.scale ?? 1) + (c.dx ?? 0) + (rnd() - 0.5) * j, Y * (c.scale ?? 1) + (c.dy ?? 0) + (rnd() - 0.5) * j];
    };
    const strokes = ink.strokes.map((st) => ({ ...st, points: st.points.map((p) => { const [x, y] = f(p.x, p.y); return { ...p, x, y }; }) }));
    const r = q.scoreWriting({ strokes, text: c.target, layout: L, script: A, mode: c.mode, names: q.names, passScore: 60 });
    const ok = good ? r.score >= 85 && (!r.dots || r.dots.ok) && !r.confusedWith : r.score < 60;
    res.push({ name, s, good, score: r.score, dots: r.dots ? r.dots.ok : null, confusedWith: r.confusedWith, ok, hint: (r.hints[0] || '').slice(0, 60) });
  };
  for (const [name, c] of GOOD) for (const s of [1, 2, 3]) run(name, c, s, true);
  for (const [name, c] of BAD) for (const s of [1, 2, 3]) run(name, c, s, false);
  return res;
}, [GOOD, BAD]);
for (const r of rows) append(out, r);
append(out, { kind: 'end', build, at: load(), errs: page.__errs.slice(0, 3) });
await browser.close();
