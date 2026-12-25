// TO-57 A: shape features of the font's small pieces over font sizes 30 to 800 px, to find a dot test that holds at
// every size: box (w, h, diag, aspect), fill of the box, solidity (area over convex hull), inscribed radius (largest
// chamfer distance to the outside), all from the alpha >= 110 bitmap as getRefInfo reads it.
// Usage: node fsprobe2.mjs <app> <out.json> [texts]
import fs from 'node:fs';
import { launch, padSize, load } from './lib.mjs';
const [app, out, textsArg] = process.argv.slice(2);
const texts = (textsArg || 'ك,بك,ذلك,هناك,أ,إ,ؤ,ئ,ء,لأ,بأ,آ,ب,ت,ث,ن,ي,ة,ش,ق,ج,خ,ف,ض,غ,ظ,ز,ذ,بثب,بشب,بتب,بيب,بنب,بقب,شيء,ثلاث,بتة,يشارك,الأسلوب').split(',');
const sizes = [];
for (let f = 30; f <= 120; f += 1) sizes.push(f);
for (let f = 122; f <= 400; f += 3) sizes.push(f);
for (let f = 410; f <= 800; f += 15) sizes.push(f);
const { browser, page } = await launch({ w: 1368, h: 912 });
await padSize(page, app);
const rows = await page.evaluate(([texts, sizes]) => {
  const q = window.__qalam, A = q.arabic;
  const out = [];
  const hull = (pts) => { // monotone chain, returns area
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const p of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    const H = lo.slice(0, -1).concat(up.slice(0, -1)); let a = 0;
    for (let i = 0; i < H.length; i++) { const p = H[i], r = H[(i + 1) % H.length]; a += p[0] * r[1] - r[0] * p[1]; }
    return Math.abs(a) / 2;
  };
  for (const t of texts) for (const f of sizes) {
    const W = Math.ceil(q.textWidth(t, A, f) * 1.4) + 60, H = Math.ceil(f * 2.2) + 20;
    const L = { ...q.layoutLine(W, H, t, A), fontSize: f, baseline: Math.round(H * 0.62), centerX: W / 2 };
    const ref = q.getRefInfo(t, L, A);
    for (const [c, kind] of [...ref.main.map((c) => [c, 'body']), ...ref.dots.map((c) => [c, 'dot'])]) {
      const w = c.box.x1 - c.box.x0, h = c.box.y1 - c.box.y0;
      if (Math.hypot(w, h) >= 0.4 * f) continue;
      // corner points of every pixel for the hull; chamfer distance inside the piece
      const pts = []; const bw = w + 2, bh = h + 2; const d = new Float32Array(bw * bh);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (ref.labels[(y + c.box.y0) * ref.w + x + c.box.x0] === c.id) {
        pts.push([x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]); d[(y + 1) * bw + x + 1] = 1e6; }
      for (let y = 1; y < bh - 1; y++) for (let x = 1; x < bw - 1; x++) { const i = y * bw + x; if (!d[i]) continue; d[i] = Math.min(d[i], d[i - 1] + 1, d[i - bw] + 1, d[i - bw - 1] + 1.414, d[i - bw + 1] + 1.414); }
      let mx = 0;
      for (let y = bh - 2; y >= 1; y--) for (let x = bw - 2; x >= 1; x--) { const i = y * bw + x; if (!d[i]) continue; d[i] = Math.min(d[i], d[i + 1] + 1, d[i + bw] + 1, d[i + bw + 1] + 1.414, d[i + bw - 1] + 1.414); if (d[i] > mx) mx = d[i]; }
      out.push({ t, f, kind, x: +((c.cx - L.centerX) / f).toFixed(2), y: +((c.cy - L.baseline) / f).toFixed(2), w: +(w / f).toFixed(4), h: +(h / f).toFixed(4),
        diag: +(Math.hypot(w, h) / f).toFixed(4), aspect: +(Math.max(w, h) / Math.max(1, Math.min(w, h))).toFixed(3), area: +(c.area / (f * f)).toFixed(5),
        fill: +(c.area / (w * h)).toFixed(3), solid: +(c.area / Math.max(1, hull(pts))).toFixed(3), rin: +(mx / f).toFixed(4), rinRel: +(mx / Math.min(w, h)).toFixed(3), dotCount: ref.dotCount });
    }
  }
  return out;
}, [texts, sizes]);
fs.writeFileSync(out, JSON.stringify({ at: load(), app, texts, rows }));
console.log(rows.length, JSON.stringify(load()));
await browser.close();
