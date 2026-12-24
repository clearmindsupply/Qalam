import { launch, sleep } from './lib.mjs';
import { INK_SRC } from './ink.mjs';
const words = process.argv.slice(3);
const { browser, page } = await launch({ w: 900, h: 700 });
await page.goto('file:///tmp/ivv54apps/head.html#/'); await sleep(1500);
await page.evaluate(INK_SRC);
const rep = await page.evaluate((words) => {
  const c = document.createElement('canvas'); c.width = 880; c.height = 120 * Math.ceil(words.length / 3); c.style = 'position:fixed;left:0;top:0;background:#fff;z-index:99999'; document.body.appendChild(c);
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); const reps = [];
  words.forEach((w, i) => { const R = 280 * (i % 3) + 270, base = 120 * Math.floor(i / 3) + 80;
    const r = window.__ivv.line(w, 390, 300, 56, base, R, 1, 3); reps.push([w, r.report]);
    x.font = '56px "Noto Naskh Arabic"'; x.fillStyle = '#ddd'; x.textAlign = 'right'; x.direction = 'rtl'; x.fillText(w, R, base);
    r.strokes.forEach((s, j) => { x.strokeStyle = s.mark ? '#c00' : ['#000', '#06c', '#080', '#a50'][j % 4]; x.lineWidth = 2.5; x.beginPath(); s.pts.forEach((p, k) => (k ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y))); if (s.pts.length === 1) x.arc(s.pts[0].x, s.pts[0].y, 2, 0, 7); x.stroke(); x.fillStyle = '#c00'; x.fillRect(s.pts[0].x - 2, s.pts[0].y - 2, 4, 4); });
  });
  return reps;
}, words);
console.log(JSON.stringify(rep));
await page.screenshot({ path: process.argv[2], type: 'jpeg', quality: 70, clip: { x: 0, y: 0, width: 880, height: 120 * Math.ceil(words.length / 3) } });
await browser.close();
