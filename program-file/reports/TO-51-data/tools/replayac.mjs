import { launch, APP, OUT, logLine } from './lib.mjs';
import { walkPart, click } from './walker.mjs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const parts = process.argv.slice(3);
const { browser, page } = await launch({ w: 1368, h: 912, profile: process.argv[2] });
const read = async () => page.evaluate(() => { const s = localStorage.getItem('qalam.settings.v1'); return s ? JSON.parse(s).autoCheck : 'unset(default on)'; });
const T0 = Date.now();
for (const route of parts) {
  if (Date.now() - T0 > 7.5 * 60e3) break;
  await page.goto(APP + route); await sleep(1500);
  if (route === '#/') { await click(page, /^Start today$/); await sleep(1200); }
  const r = await walkPart(page, { tag: 'ac-replay', shots: false, deadline: Date.now() + 3 * 60e3 });
  const v = await read();
  logLine('E-autocheck-replay.jsonl', { route, last: r.events[r.events.length - 1]?.kind, autoCheck: v });
  console.log(route, r.events.length, r.events[r.events.length - 1]?.kind, 'autoCheck=', v);
}
await browser.close();
