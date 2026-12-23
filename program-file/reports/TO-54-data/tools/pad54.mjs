// D.3: single-word pads. Check to grade, and checks right after a part opens. Usage: node pad54.mjs <WxH> <profile> <tag> <perPart> <route>...
// TO-54 item G: as TO-51's pad.mjs, plus the opening times: route to the first card's Write it button (openMs), Write it
// to the pad on screen (padMs), and the item's model state at Check (data-models, data-models-ms on .ex-write).
import { launch, shot, APP, uptime, logLine } from './lib.mjs';
import { installInk, padInk, pen } from './pen.mjs';
import { state, click } from './walker.mjs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const [w, h] = process.argv[2].split('x').map(Number);
const profile = process.argv[3], tag = process.argv[4], per = Number(process.argv[5]);
const routes = process.argv.slice(6);
const T0 = Date.now();
const { browser, page } = await launch({ w, h, profile });
const L = (o) => logLine(`${tag}.jsonl`, { t: new Date().toISOString(), ...o });
L({ kind: 'run', w, h, u0: uptime() });
const ks = [1, 0.7, 1.3];
let n = 0;
const timeCheck = () => page.evaluate(async () => {
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const b = [...document.querySelectorAll('button')].filter(vis).find((x) => /^Check$/.test(x.innerText.trim()) && !x.disabled);
  if (!b) return { dt: null };
  const getLog = () => { const l = window.__qalam.padGateLog; return typeof l === 'function' ? l() : (l || []); };
  const before = getLog().length;
  const t0 = performance.now(); b.click();
  const done = () => [...document.querySelectorAll('button')].filter(vis).some((x) => /^(Continue|Try again|Show answer)$/.test(x.innerText.trim()));
  while (!done() && performance.now() - t0 < 8000) await new Promise((r) => requestAnimationFrame(r));
  const dt = performance.now() - t0;
  const log = getLog();
  const g = log.length > before ? log[log.length - 1] : null;
  const ring = (document.querySelector('.check-bar, .feedback, [class*=bar]') || document.body).innerText.slice(0, 200);
  return { dt: Math.round(dt), gate: g ? { outcome: g.outcome, late: g.late, built: g.built, waitMs: Math.round(g.waitMs ?? -1), scoreMs: g.scoreMs, score: g.score, word: g.word, target: g.target, held: g.held, calls: g.calls } : null };
});
for (const route of routes) {
  if (Date.now() - T0 > 8 * 60e3) break;
  await page.goto(APP + '#/'); await sleep(400);
  const tOpen = Date.now();
  const p0 = await page.evaluate(() => performance.now());
  await page.goto(APP + route);
  await page.waitForSelector('button:has-text("Write it")', { timeout: 8000 }).catch(() => {});
  const openMs = Math.round((await page.evaluate(() => performance.now())) - p0);
  await installInk(page);
  const P = await pen(page);
  for (let j = 0; j < per; j++) {
    let st = await state(page);
    for (let g = 0; g < 4 && /See all badges|day streak|Come back tomorrow|Level \d+ (of|is at)|You have \d+ XP/.test(st.text) && st.btns.some((b) => b.t === 'Continue'); g++) { await shot(page, `${tag}-overlay-${n}-${g}`); await click(page, /^Continue$/); await sleep(600); st = await state(page); }
    for (let g = 0; g < 4 && !(/New word \d+ of/.test(st.text)); g++) { if (/See all badges|streak|Level \d/.test(st.text)) await click(page, /^Continue$/); await sleep(400); st = await state(page); }
    const word = st.text.split('\n').map((x) => x.trim()).filter(Boolean)[st.text.split('\n').map((x) => x.trim()).filter(Boolean).findIndex((x) => /^New word \d+ of \d+$/.test(x)) + 1];
    const sinceOpen0 = Date.now() - tOpen;
    const w0 = await page.evaluate(() => performance.now());
    await click(page, /^Write it/);
    await page.waitForSelector('.inkpad:not(.is-flow)', { timeout: 4000 }).catch(() => {});
    const padMs = Math.round((await page.evaluate(() => performance.now())) - w0);
    const k = ks[n % 3];
    let hasPad = false;
    for (let q = 0; q < 6 && !hasPad; q++) { await sleep(q ? 300 : 0); hasPad = await page.evaluate(() => [...document.querySelectorAll('.inkpad')].some((e) => !e.classList.contains('is-flow') && !e.classList.contains('free-pad') && e.getBoundingClientRect().width > 0)); }
    if (!hasPad) { L({ kind: 'pad-phrase-skipped', route, j, word }); await click(page, /^Skip$/); await sleep(600); continue; }
    const ink = await padInk(page, word, { k, s: n + 3 });
    await P.write(ink.strokes, ink.pad.x, ink.pad.y);
    const sinceOpen = Date.now() - tOpen;
    const models = await page.evaluate(() => { const e = document.querySelector('.ex-write'); return e ? { state: e.dataset.models || null, ms: e.dataset.modelsMs ? Number(e.dataset.modelsMs) : null } : null; });
    const r = await timeCheck();
    await sleep(500);
    const after = await state(page);
    const fb = after.text.split(/\nShow me\n/).pop().replace(/\s+/g, ' ').slice(0, 200);
    n++;
    L({ kind: 'pad', route, j, first: j === 0, word, k, sinceOpenMs: sinceOpen, beforeWriteMs: sinceOpen0, openMs: j === 0 ? openMs : null, padMs, models, checkToGradeMs: r.dt, gate: r.gate, fb });
    if (j === 0) await shot(page, `${tag}-${String(n).padStart(3, '0')}-first-graded`);
    if (/Try again/.test(fb)) { await shot(page, `${tag}-${String(n).padStart(3, '0')}-miss`); await click(page, /^Try again$/); await sleep(400); const ink2 = await padInk(page, word, { k: 1, s: n + 11 }); await P.write(ink2.strokes, ink2.pad.x, ink2.pad.y); const r2 = await timeCheck(); await sleep(400); L({ kind: 'pad-retry', word, checkToGradeMs: r2.dt, gate: r2.gate, fb: (await state(page)).text.split(/\nShow me\n/).pop().replace(/\s+/g, ' ').slice(0, 160) }); if (!(await click(page, /^Continue$/))) { await click(page, /^Show answer$/); await sleep(500); await click(page, /^Continue$/); } }
    else await click(page, /^Continue$/);
    await sleep(500);
  }
}
L({ kind: 'end', u1: uptime(), n, log: page.__log.slice(0, 10) });
console.log('pads', n);
await browser.close();
