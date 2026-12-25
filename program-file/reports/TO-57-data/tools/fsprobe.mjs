// TO-57 A: small pieces of the font's glyphs over a range of font sizes, measured as getRefInfo measures them
// (alpha >= 110 bitmap, 8-connected components, exclusive boxes). Usage: node fsprobe.mjs <app> <out.json> [texts]
import fs from 'node:fs';
import { launch, padSize, load } from './lib.mjs';
const [app, out, textsArg] = process.argv.slice(2);
const texts = (textsArg || 'ك,بك,بكب,ب,ت,ث,ن,ي,ة,ش,ق,ج,أ,إ,ء,ؤ,ئ,آ,لأ,شيء,ذلك').split(',');
const sizes = [];
for (let f = 30; f <= 120; f += 2) sizes.push(f);
for (let f = 125; f <= 400; f += 5) sizes.push(f);
for (let f = 420; f <= 800; f += 20) sizes.push(f);
const { browser, page } = await launch({ w: 1368, h: 912 });
await padSize(page, app);
const rows = await page.evaluate(([texts, sizes]) => {
  const q = window.__qalam, A = q.arabic;
  const out = [];
  for (const t of texts) for (const f of sizes) {
    const W = Math.ceil(q.textWidth(t, A, f) * 1.4) + 60, H = Math.ceil(f * 2.2) + 20;
    const L0 = q.layoutLine(W, H, t, A);
    const L = { ...L0, fontSize: f, baseline: Math.round(H * 0.62), centerX: W / 2 };
    const ref = q.getRefInfo(t, L, A);
    const small = [...ref.main.map((c) => [c, 'body']), ...ref.dots.map((c) => [c, 'dot'])].filter(([c]) => Math.hypot(c.box.x1 - c.box.x0, c.box.y1 - c.box.y0) < 0.4 * f);
    for (const [c, kind] of small) {
      const w = c.box.x1 - c.box.x0, h = c.box.y1 - c.box.y0;
      out.push({ t, f, kind, w: +(w / f).toFixed(4), h: +(h / f).toFixed(4), diag: +(Math.hypot(w, h) / f).toFixed(4), aspect: +(Math.max(w, h) / Math.max(1, Math.min(w, h))).toFixed(3),
        area: +(c.area / (f * f)).toFixed(5), fill: +(c.area / (w * h)).toFixed(3), y: +((c.cy - L.baseline) / f).toFixed(3), x: +((c.cx - L.centerX) / f).toFixed(3), dotCount: ref.dotCount });
    }
  }
  return out;
}, [texts, sizes]);
fs.writeFileSync(out, JSON.stringify({ at: load(), app, rows }));
console.log(rows.length, JSON.stringify(load()));
await browser.close();
