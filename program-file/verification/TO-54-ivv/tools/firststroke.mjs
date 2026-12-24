import { launch, sleep } from './lib.mjs';
import { INK_SRC } from './ink.mjs';
const words = process.argv.slice(2);
const { browser, page } = await launch({ w: 390, h: 844 });
await page.goto('file:///tmp/ivv54apps/head.html#/course/ak1-c8/written'); await sleep(1800);
for (let i = 0; i < 6; i++) { if (await page.evaluate(() => !!document.querySelector('.inkpad.is-flow'))) break; await page.locator('button:visible', { hasText: /^Skip$/ }).first().click().catch(() => {}); await sleep(600); }
await page.evaluate(INK_SRC);
const r = await page.evaluate((words) => { const pad = document.querySelector('.inkpad.is-flow').getBoundingClientRect(); const fl = document.querySelector('.flow-layer').dataset; const F = Number(fl.f), base = Number(fl.baseline);
  return words.map((w) => { const out = {}; for (const k of [0.7, 1]) { const ink = window.__ivv.line(w, pad.width, pad.height, F, base, 300, k, 3); const s = ink.strokes[0]; const xs = s.pts.map((p) => p.x), ys = s.pts.map((p) => p.y); const bw = Math.max(...xs) - Math.min(...xs), bh = Math.max(...ys) - Math.min(...ys); const y1 = Math.max(...ys); out[k] = { em: +(Math.max(bw, bh) / F).toFixed(2), dot: Math.max(bw, bh) < 0.3 * F, small: Math.max(bw, bh) < 0.3 * F && Math.max(bw, bh) >= 0.15 * F && y1 >= base - 0.12 * F }; } return [w, out]; }); }, words);
for (const x of r) console.log(JSON.stringify(x));
await browser.close();
