import { launch, shot, APP, save } from './lib.mjs';
import { state, click, timeCheck } from './walker.mjs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const [w, h] = (process.argv[2] || '1368x912').split('x').map(Number);
const tag = `C-${w}`;
const { browser, page } = await launch({ w, h });
// Show me this word on a copy item
await page.goto(APP + '#/course/ak1-c1/written'); await sleep(1500);
await click(page, /^Show me this word$/); await sleep(700);
await shot(page, `${tag}-showme-copy-0.7s`);
// wrong choice slip, watched over time
await page.goto(APP + '#/course/ak1-c1/words-1'); await sleep(1500);
for (let k = 0; k < 30; k++) {
  const st = await state(page);
  if (st.options.length) break;
  if (/New word \d+ of/.test(st.text)) await click(page, /^Write it/); else await click(page, /^Skip$/);
  await sleep(500);
}
const res = [];
for (let n = 0; n < 2; n++) {
  const st = await state(page);
  const wrong = st.options[3];
  await page.getByRole('radio', { name: wrong, exact: true }).click(); await sleep(150);
  await timeCheck(page);
  for (const d of [300, 1200, 3000]) {
    await sleep(d === 300 ? 300 : d === 1200 ? 900 : 1800);
    await shot(page, `${tag}-slip-${n}-${d}ms`);
  }
  const box = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll('.slip, [class*=slip] *, [class*=explain] *').forEach((e) => {
      if (e.lang === 'ar' || e.tagName === 'BDI') { const r = e.getBoundingClientRect(); const p = e.parentElement.getBoundingClientRect(); out.push({ t: e.innerText, w: Math.round(r.width), sw: e.scrollWidth, cw: e.clientWidth, pw: Math.round(p.width), ov: getComputedStyle(e).overflow, cls: e.className, pcls: e.parentElement.className }); }
    });
    return out;
  });
  res.push({ st: st.h[0], wrong, box });
  await click(page, /^Continue$/); await sleep(800);
  for (let k = 0; k < 5; k++) { const s2 = await state(page); if (s2.options.length) break; await sleep(400); }
}
save(`${tag}-slip-probe.json`, res);
console.log(JSON.stringify(res, null, 1).slice(0, 3000));
await browser.close();
