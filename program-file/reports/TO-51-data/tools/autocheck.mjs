import { launch, shot, APP, save, logLine } from './lib.mjs';
import { state, click } from './walker.mjs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const { browser, page } = await launch({ w: 1368, h: 912, profile: '/tmp/s51/prof-ac' });
const read = async () => page.evaluate(() => { const ls = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/setting/i.test(k)) ls[k] = localStorage.getItem(k).slice(0, 600); } return ls; });
const out = [];
await page.goto(APP + '#/settings'); await sleep(1500);
out.push({ at: 'fresh settings', ls: await read() });
// one Write part of sentences, all skipped
const steps = [['#/course/ak1-c1/written', 20], ['#/course/ab-u2/written', 16]];
for (const [route, n] of steps) {
  await page.goto(APP + route); await sleep(1500);
  for (let k = 0; k < n; k++) { if (!(await click(page, /^Skip$/))) break; await sleep(500); }
  out.push({ at: 'after skipping ' + route, ls: await read() });
}
save('E-autocheck-probe.json', out);
console.log(JSON.stringify(out, null, 1));
await browser.close();
