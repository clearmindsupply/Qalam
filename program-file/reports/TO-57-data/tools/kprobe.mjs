// TO-57 A: the model's components for words with ك at each pad size and at the ink tool's big size.
// For each component: dot or body, box, area, diag/fs, aspect. Usage: node kprobe.mjs <app> <out.json> words...
import fs from 'node:fs';
import { launch, padSize, load } from './lib.mjs';
const [app, out, ...words] = process.argv.slice(2);
const res = { at: load(), app, sizes: {} };
for (const [w, h] of [[1368, 912], [390, 844], [912, 1368]]) {
  const { browser, page } = await launch({ w, h });
  const pad = await padSize(page, app);
  res.sizes[`${w}x${h}`] = { pad, words: await page.evaluate(([W, H, words]) => {
    const q = window.__qalam, A = q.arabic;
    const desc = (wd, L) => {
      const ref = q.getRefInfo(wd, L, A);
      const fs = L.fontSize;
      const one = (c, kind) => ({ kind, x0: c.box.x0, y0: c.box.y0, x1: c.box.x1, y1: c.box.y1, area: c.area,
        diag: +(Math.hypot(c.box.x1 - c.box.x0, c.box.y1 - c.box.y0) / fs).toFixed(3),
        aspect: +(Math.max(c.box.x1 - c.box.x0, c.box.y1 - c.box.y0) / Math.max(1, Math.min(c.box.x1 - c.box.x0, c.box.y1 - c.box.y0))).toFixed(2),
        yRel: +((c.cy - L.baseline) / fs).toFixed(3) });
      return { fs: +fs.toFixed(1), dotCount: ref.dotCount, unit: q.layoutLine ? undefined : 0,
        comps: [...ref.main.map((c) => one(c, 'body')), ...ref.dots.map((c) => one(c, 'dot'))].sort((a, b) => b.x1 - a.x1) };
    };
    const o = {};
    for (const wd of words) {
      const L = q.layoutLine(W, H, wd, A);
      const big = 1.3 * Math.max(480, L.fontSize);
      const Hb = Math.ceil((big * 780 / q.layoutLine(100000, 1000, 'ب', A).fontSize) / 0.78) + 2;
      const Wb = Math.ceil(q.textWidth(wd, A, big) / 0.86) + 124;
      o[wd] = { pad: desc(wd, L), big: desc(wd, q.layoutLine(Wb, Hb, wd, A)) };
    }
    return o;
  }, [pad.W, pad.H, words]) };
  await browser.close();
}
fs.writeFileSync(out, JSON.stringify(res, null, 1));
for (const [sz, r] of Object.entries(res.sizes)) for (const [wd, v] of Object.entries(r.words))
  console.log(sz, wd, 'pad fs', v.pad.fs, 'dots', v.pad.dotCount, v.pad.comps.filter((c) => c.kind === 'dot').map((c) => `${c.diag}/${c.aspect}/${c.yRel}`).join(' '), '| big fs', v.big.fs, 'dots', v.big.dotCount);
