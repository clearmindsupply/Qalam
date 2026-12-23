import { launch, shot, APP, save } from './lib.mjs';
import { installInk, installProbe, takeEv, lineInk, pen } from './pen.mjs';
import { click } from './walker.mjs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const { browser, page } = await launch({ w: 1368, h: 912 });
await page.goto(APP + '#/course/ak1-c1/written'); await sleep(2000);
await installInk(page); await installProbe(page);
const P = await pen(page);
const ls = async () => page.evaluate(() => { const r = document.querySelector('.inkpad.is-flow').getBoundingClientRect(); const fl = document.querySelector('.flow-layer'); return { x: r.x, y: r.y, fl: { ...fl.dataset }, words: [...document.querySelectorAll('.answer-line .aword')].map((l) => l.className.replace(/\s+/g, ' ').trim()), kids: [...fl.children].map((c) => c.className + (c.dataset.word ? ':' + c.dataset.word : '')), btns: [...document.querySelectorAll('button')].filter((b) => b.getBoundingClientRect().width && !b.disabled).map((b) => b.innerText.trim()).filter(Boolean).slice(-4) }; });
let s = await ls();
let ink = await lineInk(page, 'أنا', { rightLocal: Number(s.fl.nextRight) }); await P.write(ink.strokes, s.x, s.y); await sleep(2500);
s = await ls();
const t0 = await page.evaluate(() => performance.now()); await takeEv(page);
ink = await lineInk(page, 'جامعة', { rightLocal: Number(s.fl.nextRight) }); await P.write(ink.strokes, s.x, s.y); await sleep(200);
const ink2 = await lineInk(page, 'مصري', { rightLocal: ink.box.x0 - 31 }); await P.write(ink2.strokes, s.x, s.y);
const log = [];
for (const d of [300, 800, 1500]) { await sleep(d); log.push({ at: 'after next ' + d, ...(await ls()) }); }
await shot(page, 'P-skip-01-miss');
await click(page, /^Skip word$/);
for (const d of [200, 800, 1500, 2500, 4000]) { await sleep(d); log.push({ at: 'after skip word +' + d, ...(await ls()) }); if (d === 800) await shot(page, 'P-skip-02-after-skipword'); }
await shot(page, 'P-skip-03-later');
const e = (await takeEv(page)).ev.map((x) => ({ ...x, t: Math.round(x.t - t0) }));
save('P-skip-probe.json', { log, e });
for (const l of log) console.log(l.at, JSON.stringify(l.words), JSON.stringify(l.kids), JSON.stringify(l.btns), l.fl.nextRight);
console.log(JSON.stringify(e.filter((x) => x.k !== 'down' && x.k !== 'up')));
await browser.close();
