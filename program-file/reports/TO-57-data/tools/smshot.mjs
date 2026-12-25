// TO-57 B: pictures of shortMid inks (red body, blue marks) over the model (grey) at the ink's big layout.
// Usage: node smshot.mjs <out.png> <word:i:cut> ...
import { launch, padSize, APPS } from './lib.mjs';
import { INK_SRC } from './myink57.mjs';
const [out, ...specs] = process.argv.slice(2);
const { browser, page } = await launch({ w: 1368, h: 912 });
await padSize(page, APPS.head);
await page.evaluate(INK_SRC);
await page.evaluate((specs) => {
  const q = window.__qalam, I = window.__ivv56;
  const cw = 300, ch = 170;
  const cv = document.createElement('canvas'); cv.width = cw * 2; cv.height = ch * Math.ceil(specs.length / 2); cv.id = 'sheet';
  const ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
  specs.forEach((sp, n) => {
    const [word, i, cut] = sp.split(':');
    const raw = i === '-' ? I.raw(word) : I.shortMid(word, Number(i), Number(cut));
    const all = raw.strokes.flatMap((s) => s.pts);
    let x0 = Math.min(...all.map((p) => p.x)), x1 = Math.max(...all.map((p) => p.x)), y0 = Math.min(...all.map((p) => p.y)), y1 = Math.max(...all.map((p) => p.y));
    x0 -= 0.2 * raw.fs; x1 += 0.2 * raw.fs; y0 -= 0.2 * raw.fs; y1 += 0.2 * raw.fs;
    const s = Math.min((cw - 10) / (x1 - x0), (ch - 24) / (y1 - y0));
    const ox = (n % 2) * cw + 5 - x0 * s, oy = Math.floor(n / 2) * ch + 5 - y0 * s;
    ctx.font = `${raw.fs * s}px "${q.arabic.font}"`; ctx.textAlign = 'center'; ctx.direction = 'rtl'; ctx.fillStyle = '#ddd';
    ctx.fillText(word, ox + raw.centerX * s, oy + raw.baseline * s);
    raw.strokes.forEach((st) => { ctx.strokeStyle = st.mark ? '#00f' : '#d00'; ctx.lineWidth = 2; ctx.beginPath(); st.pts.forEach((p, j) => (j ? ctx.lineTo(ox + p.x * s, oy + p.y * s) : ctx.moveTo(ox + p.x * s, oy + p.y * s))); if (st.pts.length === 1) ctx.arc(ox + st.pts[0].x * s, oy + st.pts[0].y * s, 2, 0, 7); ctx.stroke(); });
    ctx.fillStyle = '#000'; ctx.font = '12px sans-serif'; ctx.textAlign = 'left'; ctx.direction = 'ltr';
    ctx.fillText(`${sp}${raw.cut ? ` share ${raw.cut.share.toFixed(2)} closed ${raw.cut.closed}` : ''}`, (n % 2) * cw + 6, Math.floor(n / 2) * ch + ch - 6);
  });
  document.body.innerHTML = ''; document.body.appendChild(cv);
}, specs);
await page.locator('#sheet').screenshot({ path: out });
await browser.close();
