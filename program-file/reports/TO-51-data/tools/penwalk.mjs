// Pen walk: like the earlier walk, but pen items are written with the substitute ink. Usage:
// node penwalk.mjs <WxH> <profile> <tag=route=wrongcsv>...
import { launch, shot, APP, OUT, uptime, logLine, strip } from './lib.mjs';
import { walkPart, state, click, know } from './walker.mjs';
import { installInk, installProbe, takeEv, lineInk, padInk, pen } from './pen.mjs';
import fs from 'node:fs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const [w, h] = process.argv[2].split('x').map(Number);
const profile = process.argv[3];
const parts = process.argv.slice(4);
const T0 = Date.now();
const { browser, page } = await launch({ w, h, profile });
const POOL = ['مغربية', 'جامعة', 'شارع', 'كبيرة', 'شقة', 'رواية', 'كاتبة', 'بيت', 'باب', 'توت'];
const wrongFor = (t) => POOL.find((x) => x !== t && !x.startsWith(t) && !t.startsWith(x) && Math.abs(x.length - t.length) <= 2) || 'مدينة';
let P = null;
const bar = async () => (await state(page)).text.split(/\nShow me( this word)?\n/).pop().replace(/\s+/g, ' ').trim().slice(0, 400);
async function checkPad() {
  return page.evaluate(async () => {
    const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const b = [...document.querySelectorAll('button')].filter(vis).find((x) => /^Check$/.test(x.innerText.trim()) && !x.disabled);
    if (!b) return null; const t0 = performance.now(); b.click();
    const done = () => [...document.querySelectorAll('button')].filter(vis).some((x) => /^(Continue|Try again|Show answer)$/.test(x.innerText.trim()));
    while (!done() && performance.now() - t0 < 8000) await new Promise((r) => requestAnimationFrame(r));
    return Math.round(performance.now() - t0);
  });
}
const flowInfo = () => page.evaluate(() => { const pad = document.querySelector('.inkpad.is-flow'); if (!pad) return null; const r = pad.getBoundingClientRect(); const fl = document.querySelector('.flow-layer'); return { x: r.x, y: r.y, nr: Number(fl.dataset.nextRight), words: [...document.querySelectorAll('.answer-line .aword')].map((l) => l.className), btns: [...document.querySelectorAll('button')].filter((b) => b.getBoundingClientRect().width && !b.disabled).map((b) => b.innerText.trim()).filter(Boolean) }; });
async function writeLineWord(word, k) {
  // wait for the line to settle: the diamond back in place and the next position steady (the line lifts after a full line)
  let f = await flowInfo();
  for (let q = 0; q < 12; q++) { await sleep(250); const g = await flowInfo(); const here = await page.evaluate(() => !!document.querySelector('.flow-layer .flow-here')); if (g && here && Math.abs(g.nr - f.nr) < 0.5) { f = g; break; } f = g; }
  const ink = await lineInk(page, word, { k, rightLocal: f.nr });
  await P.write(ink.strokes, f.x, f.y);
  // rest and wait for a judgment
  const t = Date.now();
  let r = 'none';
  while (Date.now() - t < 7000) {
    await sleep(120);
    const g = await flowInfo();
    if (!g) { r = 'left'; break; }
    if (g.btns.includes('Try again') || g.btns.includes('Show answer') || g.btns.includes('Next word') || g.btns.includes('Finish sentence')) { r = 'miss'; break; }
    const cur = g.words.findIndex((c) => /is-current/.test(c));
    const before = f.words.findIndex((c) => /is-current/.test(c));
    if (cur !== before || g.btns.includes('Continue') || g.btns.includes('Done')) { r = 'set'; break; }
  }
  return r;
}
async function handler(page_, st, ctx) {
  const k = [1, 0.7, 1.3][ctx.i % 3];
  if (!P) { await installInk(page); await installProbe(page); P = await pen(page); }
  await installInk(page);
  const said = ctx.said.filter(Boolean);
  const head = st.h[0] || '';
  const prompt = st.text.split('\n').map((x) => x.trim()).filter(Boolean).filter((x) => !/XP|^\d+$|^\d+\/\d+$|^Level/.test(x)).slice(0, 3).join(' / ');
  if (st.pad) {
    const aria = st.pad.aria || '';
    let target = (aria.match(/^Writing pad\. (?:Trace|Copy|Write from memory|Write)\s+([\u0600-\u06FF].*)$/) || [])[1];
    if (!target && said.length) target = strip(said[said.length - 1]);
    if (!target) return false;
    const wrong = ctx.wrongAt.has(ctx.item);
    const first = wrong ? wrongFor(target) : target;
    let ink = await padInk(page, first, { k, s: ctx.i });
    await P.write(ink.strokes, ink.pad.x, ink.pad.y);
    const ms = await checkPad(); await sleep(500);
    let fb = await bar();
    await ctx.S('pen-pad-graded');
    const rec = { kind: 'pen-pad', head, prompt, aria, target, wrote: first, k, wrong, checkMs: ms, fb };
    if (/Try again/.test(fb)) {
      await click(page, /^Try again$/); await sleep(500);
      ink = await padInk(page, target, { k: 1, s: ctx.i + 9 });
      await P.write(ink.strokes, ink.pad.x, ink.pad.y);
      await checkPad(); await sleep(500);
      rec.retry = await bar();
      await ctx.S('pen-pad-retry');
      if (/Show answer/.test(rec.retry)) { await click(page, /^Show answer$/); await sleep(800); rec.shown = await bar(); await ctx.S('pen-pad-shown'); }
    }
    ctx.L(rec);
    await click(page, /^Continue$/); await sleep(400);
    return 'advanced';
  }
  // sentence line
  const rec0 = {};
  let words = st.answerLine.filter(Boolean).map(strip);
  let source = 'model';
  if (!words.length || /Listen and write/.test(head)) { if (said.length) { words = strip(said[said.length - 1]).replace(/[؟،.!]/g, '').split(/\s+/); source = 'heard'; } }
  if (/Write from memory/.test(head)) { const en = (st.text.match(/[“"]([^”"]+)[”"]/) || [])[1]; const v = en && (know.en2ar[en] || Object.entries(know.en2ar).find(([e]) => e.replace(/[.?!]$/, '') === en.replace(/[.?!]$/, ''))?.[1]); if (v) { words = v.split(' '); source = 'memory'; } else words = []; }
  if (/Listen and answer/.test(head)) { const key = Object.keys(ctx.answers || {}).find((x) => st.text.includes(x)); words = key ? ctx.answers[key].split(' ') : []; source = 'answer'; rec0.answerKey = key; }
  const em = st.text.match(/(?:Copy|Trace)\s+[“"]([^”"]+)[”"]/);
  if (em && st.answerLine.length) { know.en2ar[em[1]] = st.answerLine.join(' '); }
  if (!words.length) return false;
  const rec = { kind: 'pen-line', head, prompt, source, words, k, steps: [], ...rec0 };
  const wrongIdx = ctx.wrongAt.has(ctx.item) ? Math.min(1, words.length - 1) : -1;
  for (let j = 0; j < words.length; j++) {
    const g = await flowInfo(); if (!g) break;
    if (g.btns.includes('Continue')) break;
    const first = j === wrongIdx ? wrongFor(words[j]) : words[j];
    let r = await writeLineWord(first, k);
    const step = { j, target: words[j], wrote: first, r };
    if (r === 'miss') {
      await sleep(400); step.fb = await bar(); await ctx.S(`pen-line-w${j}-miss`);
      const g2 = await flowInfo();
      if (g2.btns.includes('Try again')) { await click(page, /^Try again$/); await sleep(500); r = await writeLineWord(words[j], 1); step.retry = r; if (r === 'miss') { await sleep(300); step.retryFb = await bar(); await ctx.S(`pen-line-w${j}-retry-miss`); } }
      const g3 = await flowInfo();
      if (g3 && (g3.btns.includes('Show answer'))) { await click(page, /^Show answer$/); await sleep(600); }
      const g4 = await flowInfo();
      if (g4 && (g4.btns.includes('Next word') || g4.btns.includes('Finish sentence'))) { await click(page, /^(Next word|Finish sentence)$/); await sleep(600); }
      if (g4 && g4.btns.includes('Skip word')) { await click(page, /^Skip word$/); await sleep(600); }
    }
    rec.steps.push(step);
  }
  await sleep(1500);
  const end = await bar();
  rec.end = end;
  await ctx.S('pen-line-end');
  ctx.L(rec);
  const s2 = await state(page);
  if (s2.btns.some((b) => b.t === 'Done')) { await click(page, /^Done$/); await sleep(600); }
  if (!(await click(page, /^Continue$/))) await click(page, /^Skip$/);
  await sleep(500);
  return 'advanced';
}
for (const p of parts) {
  const [tag, route, wr, ans] = p.split('=');
  const f = `${OUT}/${tag}.jsonl`;
  if (fs.existsSync(f) && /"kind":"(summary|free)"/.test(fs.readFileSync(f, 'utf8'))) { console.log('skip done', tag); continue; }
  if (Date.now() - T0 > 6.5 * 60e3) { console.log('out of time before', tag); break; }
  if (fs.existsSync(f)) fs.unlinkSync(f);
  const u0 = uptime();
  await page.goto(APP + '#/'); await sleep(500);
  await page.goto(APP + route); await sleep(1800);
  P = null;
  const answers = ans ? JSON.parse(fs.readFileSync(ans, 'utf8')) : {};
  const r = await walkPart(page, { tag, wrongAt: new Set((wr || '').split(',').filter(Boolean).map(Number)), logFile: `${tag}.jsonl`, deadline: T0 + 9 * 60e3, penHandler: (pg, st, ctx) => handler(pg, st, { ...ctx, answers }) });
  logLine(`${tag}.jsonl`, { kind: 'run', route, w, h, u0, u1: uptime(), log: page.__log.splice(0).slice(0, 20), claude: page.__claude.splice(0) });
  const last = r.events[r.events.length - 1];
  console.log(tag, r.events.length, 'last:', last.kind);
}
await browser.close();
