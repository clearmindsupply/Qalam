import { launch, shot, APP, uptime, logLine } from './lib.mjs';
import { installInk, pen, bbox, xform } from './pen.mjs';
import { state, click } from './walker.mjs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const tag = 'H2-1368';
const L = (o) => logLine(`${tag}.jsonl`, { t: new Date().toISOString(), ...o });
const { browser, page } = await launch({ w: 1368, h: 912, profile: '/tmp/s51/prof-pw1368' });
L({ kind: 'run', u0: uptime() });
await page.goto(APP + '#/course/ak1-c1/compose'); await sleep(1800);
await installInk(page);
const P = await pen(page);
const pg = await page.evaluate(() => { const p = document.querySelector('.inkpad.free-pad'); const r = p.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
const lines = [['أنا', 'طالب', 'مصري'], ['أسكن', 'في', 'واشنطن'], ['أدرس', 'العربية']];
for (let li = 0; li < lines.length; li++) {
  let right = pg.w - 70;
  for (const wd of lines[li]) {
    const raw = await page.evaluate(([w]) => window.__mk(w, 1144, 250, { s: 3 }), [wd]);
    const b = bbox(raw.strokes); const g = 62 / Math.max(b.h, 1);
    await P.write(xform(raw.strokes, (p) => ({ x: (p.x - b.x1) * g + right, y: (p.y - b.y1) * g + 120 + li * 150 })), pg.x, pg.y);
    right -= (b.w * g + 30); await sleep(120);
  }
}
let st = await state(page);
L({ kind: 'written', btns: st.btns.map((b) => b.t + (b.d ? '(off)' : '')).filter(Boolean) });
await click(page, /^Done$/); await sleep(1500);
await shot(page, `${tag}-01-after-done`); await shot(page, `${tag}-01-after-done-full`, true);
st = await state(page);
L({ kind: 'after-done', text: st.text.slice(0, 1800), btns: st.btns.map((b) => b.t).filter(Boolean), spoken: await page.evaluate(() => window.__spoken.splice(0).map((s) => s.text || 'cancel')) });
const wrote = page.locator('button:visible', { hasText: /^I wrote this$/ });
const notyet = page.locator('button:visible', { hasText: /^Not yet$/ });
const nn = await wrote.count();
for (let q = 0; q < nn; q++) { await (q < 2 ? wrote.nth(q) : notyet.nth(q)).click({ timeout: 3000 }).catch(() => {}); await sleep(250); }
await shot(page, `${tag}-02-marked`, true);
st = await state(page);
L({ kind: 'marked', n: nn, btns: st.btns.map((b) => b.t + (b.d ? '(off)' : '')).filter(Boolean).slice(-8) });
await click(page, /^Finish$/); await sleep(2500);
await shot(page, `${tag}-03-finished`);
st = await state(page);
L({ kind: 'finished', hash: st.hash, text: st.text.slice(0, 700), btns: st.btns.map((b) => b.t).filter(Boolean) });
await page.goto(APP + '#/course/ak1-c1'); await sleep(1500);
st = await state(page);
const wl = st.text.match(/Write about it[\s\S]{0,200}/g);
await shot(page, `${tag}-04-lesson-page-full`, true);
L({ kind: 'lesson-page', wl, end: uptime() });
console.log(JSON.stringify({ nn, wl }));
await browser.close();
