import { launch, shot, APP, save } from './lib.mjs';
import { state, click } from './walker.mjs';
const route = process.argv[2], tag = process.argv[3], n = Number(process.argv[4] || 12);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const { browser, page } = await launch({ w: 1368, h: 912 });
await page.goto(APP + route); await sleep(300);
const rows = [];
for (let i = 0; i < n; i++) {
  const t0 = await page.evaluate(() => performance.now());
  await sleep(2500);
  const st = await state(page);
  const sp = await page.evaluate(() => window.__spoken.splice(0));
  const h = st.text.split('\n').map((x) => x.trim()).filter(Boolean).filter((x) => !/XP|^\d+$|^\d+\/\d+$/.test(x)).slice(0, 2).join(' / ');
  rows.push({ i, h, sp: sp.map((s) => ({ dt: Math.round(s.t - t0), text: s.text, cancel: s.cancel })) });
  if (/Listen and write/.test(h) && !sp.some((s) => s.text)) await shot(page, `${tag}-${i}-silent-listen`);
  if (!(await click(page, /^Skip$/))) { if (!(await click(page, /^Continue$/))) break; }
  await sleep(300);
  await click(page, /^Continue$/);
}
save(`${tag}.json`, rows);
for (const r of rows) console.log(r.i, r.h.slice(0, 70), JSON.stringify(r.sp));
await browser.close();
