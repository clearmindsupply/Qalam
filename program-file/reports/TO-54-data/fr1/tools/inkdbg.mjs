import { launch, sleep } from './lib.mjs';
import { INK_SRC } from './ink.mjs';
const { browser, page } = await launch({ w: 1368, h: 912 });
await page.goto('file:///tmp/to54/fr1/index.html#/'); await sleep(800);
await page.evaluate(INK_SRC);
for (const word of process.argv.slice(2)) {
  const r = await page.evaluate((t) => {
    const q = window.__qalam;
    const probe = q.layoutLine(4000, 1000, t, q.arabic).fontSize;
    const sk = q.skeletonStrokes(t, 4000, Math.round((1000 * 208) / probe));
    const iv = window.__ivv.raw(t, 700, 260, 1, false);
    return { fs: sk.layout.fontSize, parts: sk.parts.map((p) => p.map((z) => [z.x, z.y])), iv: iv.strokes.map((s) => ({ mark: s.mark, n: s.pts.length, box: (() => { const xs = s.pts.map((p) => p.x), ys = s.pts.map((p) => p.y); return [Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)].map((v) => +(v / iv.fs).toFixed(2)); })() })) };
  }, word);
  const fs = r.fs;
  const box = (p) => { const xs = p.map((z) => z[0]), ys = p.map((z) => z[1]); return [Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)].map((v) => +(v / fs).toFixed(2)); };
  console.log(word, 'fs', fs, 'skeleton parts:', r.parts.map((p) => `${p.length}:${box(p)}`).join(' | '));
  console.log('  ivv strokes:', r.iv.map((s) => `${s.mark ? 'M' : 'B'}${s.n}:${s.box}`).join(' | '));
}
await browser.close();
