// Pen pass extras at 1368: Check words as I write off, Write about it after Done, Free write with a mocked Claude, Achievements.
import { launch, shot, APP, uptime, logLine, OUT } from './lib.mjs';
import { installInk, installProbe, takeEv, lineInk, pen, bbox, xform } from './pen.mjs';
import { state, click } from './walker.mjs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const tag = 'H-1368';
const L = (o) => logLine(`${tag}.jsonl`, { t: new Date().toISOString(), ...o });
const { browser, context, page } = await launch({ w: 1368, h: 912, profile: '/tmp/s51/prof-pw1368', claude: 'ok' });
L({ kind: 'run', u0: uptime() });
const readAuto = () => page.evaluate(() => { const s = localStorage.getItem('qalam.settings.v1'); return s ? JSON.parse(s).autoCheck : 'unset (on)'; });
const toggle = async (want) => page.evaluate((want) => { const lab = [...document.querySelectorAll('label')].find((l) => /Check words as I write/.test(l.textContent)); const cb = lab.querySelector('input[type=checkbox]') || document.getElementById(lab.htmlFor); if (cb.checked !== want) cb.click(); return cb.checked; }, want);
await page.goto(APP + '#/settings'); await sleep(1200);
L({ kind: 'friction9-check', autoCheckStored: await readAuto() });
// 1. Check words as I write off
await toggle(false); await sleep(400);
await page.goto(APP + '#/course/ak1-c1/written'); await sleep(1800);
await installInk(page); await installProbe(page);
let P = await pen(page);
let f = await page.evaluate(() => { const r = document.querySelector('.inkpad.is-flow').getBoundingClientRect(); return { x: r.x, y: r.y, nr: Number(document.querySelector('.flow-layer').dataset.nextRight) }; });
await takeEv(page);
let ink = await lineInk(page, 'أنا', { rightLocal: f.nr });
await P.write(ink.strokes, f.x, f.y);
await sleep(200);
const ink2 = await lineInk(page, 'طالب', { rightLocal: ink.box.x0 - 31 });
await P.write(ink2.strokes, f.x, f.y);
await sleep(4000);
let e = (await takeEv(page)).ev;
await shot(page, `${tag}-01-autocheck-off-after-4s`);
const before = await page.evaluate(() => [...document.querySelectorAll('.answer-line .aword')].map((l) => l.className.replace(/\s+/g, ' ')));
const t0 = await page.evaluate(() => performance.now());
await click(page, /^Check word$/);
await sleep(1500);
e = (await takeEv(page)).ev.map((x) => ({ ...x, t: Math.round(x.t - t0) }));
const after = await page.evaluate(() => [...document.querySelectorAll('.answer-line .aword')].map((l) => l.className.replace(/\s+/g, ' ')));
await shot(page, `${tag}-02-autocheck-off-after-check-word`);
L({ kind: 'autocheck-off', before, after, ev: e.filter((x) => x.k !== 'down' && x.k !== 'up').slice(0, 12), bar: (await state(page)).text.split('Show me this word').pop().replace(/\s+/g, ' ').slice(0, 300) });
await click(page, /^Check word$/); await sleep(1500);
const after2 = await page.evaluate(() => [...document.querySelectorAll('.answer-line .aword')].map((l) => l.className.replace(/\s+/g, ' ')));
await shot(page, `${tag}-03-autocheck-off-second-check-word`);
L({ kind: 'autocheck-off-2', after2, bar: (await state(page)).text.split('Show me this word').pop().replace(/\s+/g, ' ').slice(0, 300) });
await page.goto(APP + '#/settings'); await sleep(1000);
await toggle(true); await sleep(300);
L({ kind: 'autocheck-back-on', stored: await readAuto() });
// paste a fake key for this window (requests are mocked)
await page.locator('input[type=password]').fill('sk-ant-cold-run-fake-key'); await sleep(200);
// 2. Write about it after Done
await page.goto(APP + '#/course/ak1-c1/compose'); await sleep(1800);
await installInk(page);
P = await pen(page);
const pg = await page.evaluate(() => { const p = document.querySelector('.inkpad.free-pad'); const r = p.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
const lines = [['أنا', 'طالب', 'مصري'], ['أسكن', 'في', 'واشنطن']];
for (let li = 0; li < lines.length; li++) {
  let right = pg.w - 70;
  for (const wd of lines[li]) {
    const raw = await page.evaluate(([w]) => window.__mk(w, 1144, 250, { s: 3 }), [wd]);
    const b = bbox(raw.strokes);
    const g = 62 / Math.max(b.h, 1);
    let st = xform(raw.strokes, (p) => ({ x: (p.x - b.x1) * g + right, y: (p.y - b.y1) * g + 120 + li * 150 }));
    await P.write(st, pg.x, pg.y);
    right -= (b.w * g + 30);
    await sleep(150);
  }
}
await shot(page, `${tag}-04-compose-written`);
let st = await state(page);
L({ kind: 'compose-written', btns: st.btns.map((b) => b.t + (b.d ? '(off)' : '')).filter(Boolean) });
const hasClaude = st.btns.some((b) => /Check with Claude/.test(b.t));
if (hasClaude) {
  await click(page, /^Check with Claude$/); await sleep(4000);
  await shot(page, `${tag}-05-compose-claude-mock`);
  st = await state(page);
  L({ kind: 'compose-claude', text: st.text.slice(-900), claude: page.__claude.splice(0) });
}
await click(page, /^Done$/); await sleep(1500);
await shot(page, `${tag}-06-compose-after-done`); await shot(page, `${tag}-06-compose-after-done-full`, true);
st = await state(page);
L({ kind: 'compose-after-done', text: st.text.slice(0, 1500), btns: st.btns.map((b) => b.t).filter(Boolean), spoken: await page.evaluate(() => window.__spoken.splice(0).map((s) => s.text || 'cancel')) });
const wrote = page.locator('button:visible', { hasText: /^I wrote this$/ });
const notyet = page.locator('button:visible', { hasText: /^Not yet$/ });
const nn = await wrote.count();
for (let q = 0; q < nn; q++) { await (q < 2 ? wrote.nth(q) : notyet.nth(q)).click({ timeout: 3000 }).catch(() => {}); await sleep(250); }
await shot(page, `${tag}-07-compose-marked`);
await click(page, /^Finish$/); await sleep(2000);
await shot(page, `${tag}-08-compose-finished`);
st = await state(page);
L({ kind: 'compose-finished', n: nn, hash: st.hash, text: st.text.slice(0, 600) });
// lesson page line for Write about it
await page.goto(APP + '#/'); await sleep(1000);
await page.getByRole('button', { name: 'Part One', exact: true }).click().catch(() => {}); await sleep(800);
const unit = page.locator('button:visible', { hasText: /Who you are, where you live/ }).first();
await unit.click({ timeout: 4000 }).catch(() => {}); await sleep(1500);
await shot(page, `${tag}-09-lesson-page`, true);
st = await state(page);
L({ kind: 'lesson-page', hash: st.hash, text: st.text.slice(0, 2500) });
// 3. Free write with a mocked Claude
await page.goto(APP + '#/'); await sleep(800);
await page.getByRole('tab', { name: /Practice/ }).first().click().catch(() => {}); await sleep(800);
await page.locator('button:visible', { hasText: /Free write/ }).first().click({ timeout: 4000 }).catch(() => {}); await sleep(1500);
st = await state(page);
await shot(page, `${tag}-10-freewrite-open`);
L({ kind: 'freewrite-open', hash: st.hash, text: st.text.slice(0, 700), btns: st.btns.map((b) => b.t + (b.d ? '(off)' : '')).filter(Boolean) });
const fp = await page.evaluate(() => { const p = document.querySelector('.inkpad.free-pad') || document.querySelector('.inkpad'); if (!p) return null; const r = p.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
if (fp) {
  await installInk(page); P = await pen(page);
  let right = fp.w - 70;
  for (const wd of ['أنا', 'أدرس', 'العربية']) {
    const raw = await page.evaluate(([w]) => window.__mk(w, 1144, 250, { s: 5 }), [wd]);
    const b = bbox(raw.strokes); const g = 62 / Math.max(b.h, 1);
    await P.write(xform(raw.strokes, (p) => ({ x: (p.x - b.x1) * g + right, y: (p.y - b.y1) * g + 120 })), fp.x, fp.y);
    right -= (b.w * g + 30); await sleep(150);
  }
  await shot(page, `${tag}-11-freewrite-written`);
  const ok = await click(page, /^Check with Claude$/);
  await sleep(5000);
  await shot(page, `${tag}-12-freewrite-checked-mock`);
  st = await state(page);
  L({ kind: 'freewrite-check', clicked: ok, text: st.text.slice(0, 1200), claude: page.__claude.splice(0) });
}
// 4. Achievements
await page.goto(APP + '#/'); await sleep(1000);
await page.locator('button.pill-badges:visible').first().click({ timeout: 4000 }).catch(() => {}); await sleep(1500);
st = await state(page);
await shot(page, `${tag}-13-achievements`); await shot(page, `${tag}-13-achievements-full`, true);
L({ kind: 'achievements', hash: st.hash, text: st.text.slice(0, 2500) });
L({ kind: 'end', u1: uptime(), autoCheckStored: await readAuto(), log: page.__log.slice(0, 20) });
await browser.close();
