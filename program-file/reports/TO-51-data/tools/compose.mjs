import { launch, shot, APP, OUT, uptime, logLine, save } from './lib.mjs';
import { state, click, hasBtn } from './walker.mjs';
const [w, h] = process.argv[2].split('x').map(Number);
const profile = process.argv[3], route = process.argv[4], tag = process.argv[5];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const { browser, page } = await launch({ w, h, profile });
const L = (o) => logLine(`${tag}.jsonl`, o);
L({ kind: 'run', u0: uptime() });
await page.goto(APP + route); await sleep(1800);
let st = await state(page);
await shot(page, `${tag}-01-open`);
await shot(page, `${tag}-01-open-full`, true);
L({ kind: 'open', text: st.text, btns: st.btns, spoken: await page.evaluate(() => window.__spoken.splice(0)) });
// Done with an empty page
await click(page, /^Done$/); await sleep(1200);
st = await state(page);
await shot(page, `${tag}-02-after-done`);
await shot(page, `${tag}-02-after-done-full`, true);
L({ kind: 'after-done', text: st.text, btns: st.btns.map((b) => b.t + (b.d ? '(off)' : '')) });
// mark sentences: first two I wrote this, rest Not yet
const wrote = page.locator('button:visible', { hasText: /^I wrote this$/ });
const notyet = page.locator('button:visible', { hasText: /^Not yet$/ });
const n = await wrote.count();
for (let k = 0; k < n; k++) { if (k < 2) await wrote.nth(k).click(); else await notyet.nth(k).click(); await sleep(250); }
await shot(page, `${tag}-03-marked`);
await shot(page, `${tag}-03-marked-full`, true);
st = await state(page);
L({ kind: 'marked', n, text: st.text.slice(-800), btns: st.btns.map((b) => b.t + (b.d ? '(off)' : '')), spoken: await page.evaluate(() => window.__spoken.splice(0)) });
await click(page, /^Finish$/); await sleep(1500);
st = await state(page);
await shot(page, `${tag}-04-finished`);
L({ kind: 'finished', hash: st.hash, text: st.text.slice(0, 900), btns: st.btns.map((b) => b.t) });
L({ kind: 'end', u1: uptime(), log: page.__log.slice(0, 20), claude: page.__claude });
console.log(JSON.stringify({ n, end: st.text.slice(0, 500) }));
await browser.close();
