// IV&V TO-56, secondary: the scorer.spec-standard ink (the README hook as course-writing.spec draws copy ink: about
// 260 px, every second point, no parts repaired) for every course word on its Copy pad at 0.7, 1 and 1.3, scorer only.
// It is not complete ink (the hook drops pieces under 0.32 em); it shows how the check treats a word whose ink meets the
// repo's own standard on ecef2f7 but lacks a short piece. Usage: node rawhook.mjs <head|base> <WxH> <out.jsonl>
import { launch, padSize, APPS, append, load } from './lib.mjs';
const [build, size, out] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const { browser, page } = await launch({ w, h });
const pad = await padSize(page, APPS[build]);
const course = await page.evaluate(() => window.__qalam.scopeFor([]).course);
append(out, { kind: 'run', build, size, pad, at: load() });
for (let i = 0; i < course.length; i += 40) {
  const rows = await page.evaluate(([batch, W, H]) => {
    const q = window.__qalam, A = q.arabic;
    const sizes = [[2400, 840], [1700, 600], [3300, 1150], [4400, 1540], [5500, 1925]];
    return batch.map((word) => {
      const L = q.layoutLine(W, H, word, A);
      const want = q.getRefInfo(word, L, A).dotCount;
      const dotsAt = (w, h) => q.getRefInfo(word, q.layoutLine(w, h, word, A), A).dotCount;
      const fsAt = (w, h) => q.layoutLine(w, h, word, A).fontSize;
      const sz = sizes.find(([w, h]) => fsAt(w, h) >= 260 && dotsAt(w, h) === want) ?? sizes.find(([w, h]) => dotsAt(w, h) === want) ?? sizes[0];
      const src = q.skeletonStrokes(word, sz[0], sz[1]);
      const g0 = L.fontSize / src.layout.fontSize;
      let x0 = 1e9, x1 = -1e9; for (const p of src.parts.flat()) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); }
      const cx = (x0 + x1) / 2;
      return { w: word, rows: [0.7, 1, 1.3].map((k) => {
        const strokes = src.parts.map((pp, i) => ({ id: i + 1, kind: 'pen', points: pp.filter((_, j) => j % 2 === 0).map((p, j) => ({ x: L.centerX + (p.x - cx) * g0 * k, y: L.baseline + (p.y - src.layout.baseline) * g0 * k, p: 0.5, t: j })) }));
        const r = q.scoreWriting({ script: A, mode: 'copy', names: q.names, passScore: 60, strokes, text: word, layout: L });
        const row = { k, s: r.score, acc: r.score >= 60, R: Math.round(r.recall * 100) / 100 };
        if (r.hints.some((x) => x.startsWith('The last letter'))) row.last = 1;
        return row;
      }) };
    });
  }, [course.slice(i, i + 40), pad.W, pad.H]);
  for (const r of rows) append(out, r);
}
append(out, { kind: 'end', at: load(), errs: page.__errs.slice(0, 3) });
await browser.close();
