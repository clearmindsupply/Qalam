// TO-57 A: a small picture of the model against the font. For each word, at its 390x844 pad layout, the model's pieces
// as getRefInfo splits them: body grey, dots red, with the dot count; one picture per app.
// Usage: node kshot.mjs <app> <out.png> <label> words...
import { launch, padSize } from './lib.mjs';
const [app, out, label, ...words] = process.argv.slice(2);
const { browser, page } = await launch({ w: 390, h: 844 });
const pad = await padSize(page, app);
await page.evaluate(([W, H, words, label]) => {
  const q = window.__qalam, A = q.arabic;
  const cw = 250, ch = 150;
  const cv = document.createElement('canvas'); cv.width = cw * words.length; cv.height = ch + 18; cv.id = 'shot';
  const ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.fillStyle = '#000'; ctx.font = '12px sans-serif'; ctx.fillText(label, 4, 13);
  words.forEach((wd, i) => {
    const L = q.layoutLine(W, H, wd, A);
    const ref = q.getRefInfo(wd, L, A);
    const dotIds = new Set(ref.dots.map((c) => c.id));
    const s = Math.min((cw - 12) / (ref.box.x1 - ref.box.x0), (ch - 26) / (ref.box.y1 - ref.box.y0));
    const ox = i * cw + 6 - ref.box.x0 * s, oy = 18 - ref.box.y0 * s;
    for (let y = ref.box.y0; y < ref.box.y1; y++) for (let x = ref.box.x0; x < ref.box.x1; x++) {
      const l = ref.labels[y * ref.w + x]; if (!l) continue;
      ctx.fillStyle = dotIds.has(l) ? '#d00' : '#888';
      ctx.fillRect(ox + x * s, oy + y * s, Math.ceil(s), Math.ceil(s));
    }
    ctx.fillStyle = '#000'; ctx.font = '12px sans-serif';
    ctx.fillText(`${Math.round(L.fontSize)} px, ${ref.dotCount} dot${ref.dotCount === 1 ? '' : 's'}`, i * cw + 6, ch + 14);
  });
  document.body.innerHTML = ''; document.body.appendChild(cv);
}, [pad.W, pad.H, words, label]);
await page.locator('#shot').screenshot({ path: out });
await browser.close();
