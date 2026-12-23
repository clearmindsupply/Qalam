import { launch, APP, shot, save, logLine } from './lib.mjs';
import { click, state } from './walker.mjs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const { browser, page } = await launch({ w: 1368, h: 912, profile: '/tmp/s51/prof-badge' });
const L = (o) => logLine('F-1368-badge-repro.jsonl', o);
let ov = 0;
const skipAll = async (route, n) => { await page.goto(APP + route); await sleep(1500); let k = 0; for (; k < n; k++) {
  const st = await state(page);
  if (/See all badges|Level \d/.test(st.text) && st.btns.some((b) => b.t === 'Continue')) { ov++; await shot(page, `F-1368-overlay-${ov}`); L({ kind: 'overlay', route, k, text: st.text.slice(0, 300) }); await click(page, /^Continue$/); await sleep(600); }
  const ok = await page.locator('button:visible', { hasText: /^Skip$/ }).first().click({ timeout: 3000 }).then(() => true).catch(() => false);
  if (!ok) break; await sleep(450); } return k; };
const pen = async () => page.evaluate(() => JSON.parse(localStorage.getItem('qalam.stats.v1') || '{}'));
let k = await skipAll('#/course/ab-u2/written', 20);
await sleep(800);
let st = await state(page);
await shot(page, 'F-1368-01-u2-write-all-skipped-summary');
L({ kind: 'u2-write-skipped', skips: k, text: st.text.slice(0, 500), stats: await pen() });
await click(page, /^Next: Drag and drop$/); await sleep(1500);
await shot(page, 'F-1368-02-letters-badge-after-skipping');
st = await state(page);
L({ kind: 'after-next', text: st.text.slice(0, 400) });
k = await skipAll('#/course/ak1-c1/written', 24);
await sleep(800);
await shot(page, 'F-1368-03-ak1-write-all-skipped-summary');
L({ kind: 'ak1-write-skipped', skips: k, stats: await pen() });
// Achievements
await page.goto(APP + '#/'); await sleep(1200);
const pills = await page.$$eval('button[aria-label]', (els) => els.map((e) => e.getAttribute('aria-label')).filter((a) => /badge|Badge/.test(a)));
L({ kind: 'pills', pills });
await page.locator('button.pill-badges:visible').first().click(); await sleep(1500);
st = await state(page);
await shot(page, 'F-1368-04-achievements'); await shot(page, 'F-1368-04-achievements-full', true);
L({ kind: 'achievements', hash: st.hash, text: st.text.slice(0, 3000) });
console.log(pills, st.hash, st.text.slice(0, 1500));
await browser.close();
