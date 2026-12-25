// Small contact sheet: the model in grey, IV&V ink in red (bodies) and blue (marks), at the big layout, scaled down.
import { launch, padSize, APPS } from './lib.mjs';
import { INK_SRC } from './myink.mjs';
const words = process.argv[3].split(',');
const { browser, page } = await launch({ w: 1368, h: 912 });
await padSize(page, APPS.head);
await page.evaluate(INK_SRC);
const data = await page.evaluate((words) => {
  const cw = 260, ch = 150, cols = 4, rows = Math.ceil(words.length / cols);
  const cv = document.createElement('canvas'); cv.width = cw * cols; cv.height = ch * rows; cv.id = 'sheet';
  const ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
  const q = window.__qalam;
  words.forEach((wd, i) => {
    const b = window.__ivv56.build(wd);
    const ref = q.getRefInfo(wd, q.layoutLine(Math.ceil(q.textWidth(wd, q.arabic, b.fs) / 0.86) + 124, Math.ceil((b.fs * 780 / q.layoutLine(100000, 1000, 'ب', q.arabic).fontSize) / 0.78) + 2, wd, q.arabic), q.arabic);
    const s = Math.min((cw - 10) / (ref.box.x1 - ref.box.x0), (ch - 10) / (ref.box.y1 - ref.box.y0));
    const ox = (i % cols) * cw + 5 - ref.box.x0 * s, oy = Math.floor(i / cols) * ch + 5 - ref.box.y0 * s;
    ctx.fillStyle = '#ccc';
    for (let y = ref.box.y0; y <= ref.box.y1; y += 2) for (let x = ref.box.x0; x <= ref.box.x1; x += 2) if (ref.labels[y * ref.w + x]) ctx.fillRect(ox + x * s, oy + y * s, Math.max(1, 2 * s), Math.max(1, 2 * s));
    b.strokes.forEach((st, k) => { ctx.strokeStyle = st.mark ? '#00f' : ['#d00', '#080', '#a50', '#909'][k % 4]; ctx.lineWidth = 1.5; ctx.beginPath(); st.pts.forEach((p, j) => (j ? ctx.lineTo(ox + p.x * s, oy + p.y * s) : ctx.moveTo(ox + p.x * s, oy + p.y * s))); if (st.pts.length === 1) ctx.arc(ox + st.pts[0].x * s, oy + st.pts[0].y * s, 2, 0, 7); ctx.stroke(); });
    ctx.fillStyle = '#000'; ctx.font = '11px sans-serif'; ctx.fillText(`${i + 1} cov ${b.report.minCov} rep ${b.report.repairs.length}`, (i % cols) * cw + 4, Math.floor(i / cols) * ch + ch - 4);
  });
  document.body.innerHTML = ''; document.body.appendChild(cv);
  return true;
}, words);
await page.locator('#sheet').screenshot({ path: process.argv[2], type: 'jpeg', quality: 70 });
await browser.close();
