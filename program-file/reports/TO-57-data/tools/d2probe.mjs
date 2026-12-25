import fs from 'node:fs';
// IV&V TO-54 round 2 sentence-line probe (probe.mjs of round 1 plus CASES, SHORTNEXT, REST_MS and the plans wrongbad,
// wronghalf, wrongskip). Usage:
//   node probe.mjs <app head|base|path> <WxH> <plan chain|wrongnext|wrongrest|firstrest> <pause Short|Normal|Long> <koff> <out.jsonl> <route>...
// chain: right words written on, each next word 200 ms after the last stroke of the word before (item A, measure 2).
// wrongnext: a wrong first word, then the right next word at once; then Skip word (measure 1, items B and C).
// wrongrest: a wrong first word left to rest (measure 4). firstrest: a right first word left to rest (measure 5, item E).
// k per Copy item = [1, 0.7, 1.3][(n + koff) % 3]. Items already in out.jsonl are skipped.
import { launch, penOf, PROBE_SRC, lineState, clickBtn, setSettings, appendLine, readLines, load, sleep, strip } from './d2lib.mjs';
import { INK_SRC as MY } from './myink.mjs';
const INK_SRC = MY + ';window.__ivv = window.__ivv56;';

const [appArg, size, plan, pause, koffS, out, ...routes] = process.argv.slice(2);
const APP = 'file://' + (['head','base'].includes(appArg) ? `/home/claude/qalam/program-file/reports/TO-57-data/apps/${appArg}.html` : appArg);
const [w, h] = size.split('x').map(Number);
const KS = [1, 0.7, 1.3];
const koff = Number(koffS);
const T0 = Date.now(), LIMIT = Number(process.env.LIMIT_MIN || 100) * 60e3;
const done = new Set(readLines(out).filter((r) => r.kind === 'item').map((r) => r.key));
const POOL = ['مغربية', 'أمريكي', 'جامعة', 'شارع', 'التاريخ', 'طالبة', 'كبيرة', 'زميلتي', 'شقة', 'رواية', 'كاتبة', 'مدينة', 'مكتبة', 'سيارة'];
const pickWrong = (target, words, n) => { const c = POOL.filter((x) => x !== target && !words.includes(x) && !x.startsWith(target) && !target.startsWith(x)); c.sort((a, z) => Math.abs(a.length - target.length) - Math.abs(z.length - target.length)); return c[n % Math.min(4, c.length)]; };

const { browser, page } = await launch({ w, h });
appendLine(out, { kind: 'run', app: appArg, size, plan, pause, koff, routes, at: load() });
appendLine(out, { kind: 'settings', ...(await setSettings(page, APP, pause, true)) });
const P = await penOf(page);
const evs = () => page.evaluate(() => window.__ivp.splice(0));
const now = () => page.evaluate(() => performance.now());
let inkReports = {};
async function ink(word, R, k, s, st) {
  const r = await page.evaluate(([word, W, H, F, base, R, k, s, sp]) => window.__ivv.line(word, W, H, F, base, R, k, s, sp), [word, st.W, st.H, Number(st.fl.f), Number(st.fl.baseline), R, k, s, !!process.env.INK_SPLIT]);
  inkReports[word] = r.report;
  return r;
}
const REST = process.env.REST_MS ? Number(process.env.REST_MS) : null;
const WGAP = REST != null ? REST : 200;
const CASES = process.env.CASES ? JSON.parse(process.env.CASES) : null; // [{s: sentence, n, k}]
const SHORTNEXT = process.env.SHORTNEXT ? Number(process.env.SHORTNEXT) : 0;
async function writeInk(r, st) { await P.write(r.strokes, st.x, st.y, REST); }
const tries = () => page.evaluate(() => (document.querySelector('.ex-write') || {}).dataset?.tries || null);
const slipText = () => page.evaluate(() => [...document.querySelectorAll('.slip-row, .slip h3, .checkbar h2, .checkbar h3')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).join(' | ').slice(0, 400));
const pens = (E) => E.filter((e) => e.k === 'down' || e.k === 'up').map((e) => [e.k[0], Math.round(e.t), Math.round(e.ts)]);
// wait until word index i is set (right) or a miss shows; returns { res, t }
async function judged(i, word, ms) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const s = await lineState(page);
    if (!s.flow) return { res: 'left', s };
    if (s.miss || s.btns.includes('Try again')) return { res: 'miss', s };
    if (s.words[i] && /is-set|is-right|is-done/.test(s.words[i].cls) && !/is-todo|is-current/.test(s.words[i].cls)) return { res: 'right', s };
    await sleep(50);
  }
  return { res: 'none', s: await lineState(page) };
}
async function leaveItem() {
  for (let j = 0; j < 16; j++) {
    const s = await lineState(page);
    if (s.btns.includes('Continue')) { await clickBtn(page, /^Continue$/); await sleep(600); return; }
    if (s.btns.includes('Skip word')) { await clickBtn(page, /^Skip word$/); await sleep(400); continue; }
    if (s.btns.some((b) => /^(Show answer|Next word|Finish sentence)$/.test(b))) { await clickBtn(page, /^(Show answer|Next word|Finish sentence)$/); await sleep(500); continue; }
    if (s.btns.includes('Skip')) { await clickBtn(page, /^Skip$/); await sleep(600); return; }
    await sleep(300);
  }
}
const firstOf = (E, kind, after) => E.find((e) => e.k === kind && e.t >= after);

let n = 0;
for (const route of routes) {
  if (Date.now() - T0 > LIMIT) break;
  await page.goto(APP + '#/'); await sleep(400);
  await page.goto(APP + route); await sleep(1500);
  await page.evaluate(INK_SRC); await page.evaluate(PROBE_SRC);
  let guard = 0;
  while (guard++ < 60 && Date.now() - T0 < LIMIT) {
    while (fs.existsSync('/tmp/to57.pause')) await sleep(3000);
    await sleep(350);
    const st = await lineState(page);
    if (st.btns.includes('Back to lesson') && /complete|Finished|done/i.test(st.text)) break;
    if (!st.flow) {
      if (st.btns.includes('Continue')) { await clickBtn(page, /^Continue$/); continue; }
      if (st.btns.includes('Skip')) { await clickBtn(page, /^Skip$/); continue; }
      if (st.btns.includes('Back to lesson')) break;
      continue;
    }
    if (!st.h.includes('Copy') || !st.words.length) { if (!(await clickBtn(page, /^Skip$/))) await clickBtn(page, /^Continue$/); continue; }
    let words = st.words.map((x) => strip(x.w));
    // ALT: write another accepted answer in place of the model (the cold run's أنا pairs that TO-53 item C dropped)
    const ALT = process.env.ALT ? JSON.parse(process.env.ALT) : null;
    if (ALT) { if (!ALT[words.join(' ')]) { n++; await leaveItem(); continue; } words = ALT[words.join(' ')].split(' '); }
    if (process.env.ONLY && !new RegExp(process.env.ONLY).test(words.join(' '))) { n++; await leaveItem(); continue; }
    if (process.env.FORCE_N) n = Number(process.env.FORCE_N) - 1;
    let caseK = null;
    if (CASES) { const c = CASES.find((c) => c.s === words.join(' ')); if (!c) { n++; await leaveItem(); continue; } n = c.n - 1; caseK = c.k; }
    if (SHORTNEXT && !words.some((x, i) => i > 0 && strip(x).length <= SHORTNEXT)) { n++; await leaveItem(); continue; }
    const k = caseK != null ? caseK : process.env.FORCE_K ? Number(process.env.FORCE_K) : KS[(n + koff) % 3];
    const key = `${plan}|${route}|${words.join(' ')}|${k}`;
    n++;
    if (done.has(key) || (/^wrong(next|bad|half|skip)$/.test(plan) && words.length < 2)) { await leaveItem(); continue; }
    done.add(key);
    inkReports = {};
    await evs();
    const rec = { kind: 'item', key, route, words, k, n, steps: [], at: load() };
    const gap = 0.3 * Number(st.fl.f);
    const inset = Number(st.fl.inset || 0);
    const s0 = Number(n) * 3;
    if (plan === 'chain' || plan === 'restchain') {
      let i = 0, missed = false;
      while (i < words.length && !missed) {
        let s = await lineState(page);
        if (!s.flow) break;
        let a = await ink(words[i], Number(s.fl.nextRight), k, s0 + i, s);
        // the line lifts when the print would not fit: wait for it; ink wider than the print may still not fit
        for (let t = 0; t < 20 && a.box.x0 < inset; t++) { await sleep(150); s = await lineState(page); if (!s.flow) break; a = await ink(words[i], Number(s.fl.nextRight), k, s0 + i, s); }
        if (!s.flow) break;
        if (a.box.x0 < inset) { rec.steps.push({ type: 'noroom', word: words[i] }); break; }
        await writeInk(a, s);
        let j = i;
        for (;;) {
          if (j + 1 >= words.length || plan === 'restchain') break;
          const b = await ink(words[j + 1], a.box.x0 - gap, k, s0 + j + 1, s);
          if (b.box.x0 <= inset) break;
          await sleep(WGAP);
          const tq = await now();
          await writeInk(b, s);
          const J = await judged(j, words[j], 4500);
          const E = await evs();
          const d = firstOf(E, 'down', tq), u = firstOf(E, 'up', tq);
          const setE = E.find((e) => e.k === 'set' && strip(e.word) === words[j]);
          const missE = E.find((e) => e.k === 'cue' && /is-miss/.test(e.cls));
          const tj = (setE || missE || {}).t;
          rec.steps.push({ type: 'pair', word: words[j], next: words[j + 1], res: J.res, downToJudged: d && tj ? Math.round(tj - d.t) : null, upToJudged: u && tj ? Math.round(tj - u.t) : null, nextStrokeMs: d && u ? Math.round(u.t - d.t) : null, note: J.s.note || '' });
          if (J.res !== 'right') {
            const st2 = rec.steps[rec.steps.length - 1];
            st2.cue = J.s.miss; st2.wordInk = { l: Math.round(a.box.x0), r: Math.round(a.box.x1) }; st2.nextInk = { l: Math.round(b.box.x0), r: Math.round(b.box.x1) };
            st2.slip = await page.evaluate(() => [...document.querySelectorAll('.slip-row, .slip h3, .checkbar h2, .checkbar h3')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).join(' | ').slice(0, 400));
            if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT, type: 'jpeg', quality: 60 });
            missed = true; break;
          }
          a = b; j++;
        }
        if (missed) break;
        // the last word written is left to rest
        const tr = await now();
        const J = await judged(j, words[j], 5500);
        const E = await evs();
        if (J.res !== 'right' && process.env.SHOT) await page.screenshot({ path: process.env.SHOT, type: 'jpeg', quality: 60 });
        rec.steps.push({ type: 'rest', word: words[j], res: J.res, ...(J.res !== 'right' ? { cue: J.s.miss, note: J.s.note, btns: J.s.btns.slice(0, 8), slip: await page.evaluate(() => [...document.querySelectorAll('.slip-row')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).join(' | ').slice(0, 300)) } : {}) });
        if (J.res !== 'right') { missed = true; break; }
        i = j + 1;
        await sleep(250);
      }
    } else if (plan === 'wrongnext') {
      const wrong = pickWrong(words[0], words, n);
      const R = Number(st.fl.nextRight);
      const a = await ink(wrong, R, k, s0, st);
      const b = await ink(words[1], a.box.x0 - gap, k, s0 + 1, st);
      if (b.box.x0 <= inset) { rec.steps.push({ type: 'noroom', wrong, next: words[1] }); appendLine(out, rec); await leaveItem(); continue; }
      const ta = await now();
      await writeInk(a, st);
      await sleep(WGAP);
      const tb = await now();
      await writeInk(b, st);
      const J = await judged(0, words[0], 7000);
      // r2 concern 2: after the first miss, was the next word taken as the retry? Poll up to 4 s for a second check.
      const post = { triesAtMiss: await tries(), btnsAtMiss: J.s.btns ? J.s.btns.slice(0, 8) : [] };
      if (J.res === 'miss') {
        const t0p = Date.now();
        while (Date.now() - t0p < 4000) { const s2 = await lineState(page); post.btns = s2.btns.slice(0, 8); post.tries = await tries(); if (s2.btns.includes('Show answer') || /^[1-9]/.test(post.tries || '')) break; await sleep(100); }
        post.slip = await slipText();
        post.retrySpent = (post.btns || []).includes('Show answer');
      }
      const E = await evs();
      const aUp = E.filter((e) => e.k === 'up' && e.t < tb).pop();
      const bDown = firstOf(E, 'down', tb), bUps = E.filter((e) => e.k === 'up' && e.t >= tb), bLastUp = bUps[bUps.length - 1];
      const missE = E.find((e) => e.k === 'cue' && /is-miss/.test(e.cls));
      const setE = E.find((e) => e.k === 'set');
      const step = { type: 'wrongnext', target: words[0], wrong, next: words[1], res: J.res, accepted: J.res === 'right', rest: REST, post, pens: pens(E) };
      if (J.res === 'miss' && J.s.miss) {
        const cue = J.s.miss; // pad px, left and width
        const cueL = cue.left, cueR = cue.left + cue.width;
        step.cue = { l: Math.round(cueL), r: Math.round(cueR) };
        step.wrongInk = { l: Math.round(a.box.x0), r: Math.round(a.box.x1) };
        step.nextInk = { l: Math.round(b.box.x0), r: Math.round(b.box.x1) };
        step.tookNext = cueL < a.box.x0 - gap / 2;
        step.cutShort = (Math.min(cueR, a.box.x1) - Math.max(cueL, a.box.x0)) < (2 / 3) * (a.box.x1 - a.box.x0);
        step.missAfterNextDown = missE && bDown ? Math.round(missE.t - bDown.t) : null;
        step.missAfterNextLastUp = missE && bLastUp ? Math.round(missE.t - bLastUp.t) : null;
        step.missAfterWrongUp = missE && aUp ? Math.round(missE.t - aUp.t) : null;
        // Skip word: is the next word checked by itself, without Check word, within 4 s?
        await sleep(300);
        const tk = await now();
        const skipped = post.retrySpent ? false : await clickBtn(page, /^Skip word$/);
        step.skipped = skipped;
        if (skipped) {
          const K = await judged(1, words[1], 4500);
          const E2 = await evs();
          const set2 = E2.find((e) => e.k === 'set' && strip(e.word) === words[1]);
          step.afterSkip = K.res; // right: the next word was checked by itself and set; miss: checked and missed; none: not checked
          step.afterSkipMs = set2 ? Math.round(set2.t - tk) : null;
          step.afterSkipSet = K.s.set ? K.s.set.map((x) => x.w + (x.skipped ? '(skipped)' : '')) : [];
        }
      }
      rec.steps.push(step);
    } else if (plan === 'wrongbad' || plan === 'wronghalf' || plan === 'wrongskip') {
      // r2 concern 1. wrongbad: a wrong word, then another wrong word at once, then Skip word. wronghalf: a wrong word,
      // then the first half of the next word's strokes at once, then Skip word. wrongskip: a wrong word alone, Skip word
      // as soon as the miss shows, then the right next word. Records whether held ink is checked by itself after Skip word.
      const wrong = pickWrong(words[0], words, n);
      const R = Number(st.fl.nextRight);
      const a = await ink(wrong, R, k, s0, st);
      const nextWord = plan === 'wrongbad' ? pickWrong(words[1], [...words, wrong], n + 1) : words[1];
      let b = await ink(nextWord, a.box.x0 - gap, k, s0 + 1, st);
      if (plan === 'wronghalf') { const bodies = b.strokes.filter((x) => !x.mark); b = { ...b, strokes: bodies.slice(0, Math.max(1, Math.ceil(bodies.length / 2))) }; }
      const step = { type: plan, target: words[0], wrong, next: words[1], wroteNext: plan === 'wrongskip' ? words[1] : nextWord, nextStrokes: b.strokes.length, rest: REST };
      if (b.box.x0 <= inset) { step.noroom = true; rec.steps.push(step); appendLine(out, rec); await leaveItem(); continue; }
      await writeInk(a, st);
      if (plan !== 'wrongskip') { await sleep(WGAP); await writeInk(b, st); }
      const J = await judged(0, words[0], 7000);
      step.res = J.res; step.cue = J.s.miss ? { l: Math.round(J.s.miss.left), r: Math.round(J.s.miss.left + J.s.miss.width) } : null;
      step.wrongInk = { l: Math.round(a.box.x0), r: Math.round(a.box.x1) };
      step.cutShort = !!J.s.miss && (Math.min(J.s.miss.left + J.s.miss.width, a.box.x1) - Math.max(J.s.miss.left, a.box.x0)) < (2 / 3) * (a.box.x1 - a.box.x0);
      if (J.res === 'miss') {
        await sleep(plan === 'wrongskip' ? 900 : 300);
        step.triesBefore = await tries();
        const E0 = await evs(); step.pens = pens(E0);
        const tk = await now();
        step.skipped = await clickBtn(page, /^Skip word$/);
        if (step.skipped && plan === 'wrongskip') {
          await sleep(500);
          const s3 = await lineState(page);
          const b2 = await ink(words[1], a.box.x0 - gap, k, s0 + 1, s3);
          await writeInk(b2, s3);
        }
        const K = await judged(1, words[1], plan === 'wrongskip' ? 6000 : 4500);
        const E2 = await evs();
        step.afterSkip = K.res; // right: set; miss: checked and missed; none: not checked
        step.afterSkipCheckedMs = (() => { const e = E2.find((e) => (e.k === 'set' && strip(e.word) === words[1]) || (e.k === 'cue' && /is-miss/.test(e.cls))); return e ? Math.round(e.t - tk) : null; })();
        step.afterSkipSlip = K.res === 'miss' ? await slipText() : '';
        step.afterSkipCue = K.s.miss ? { l: Math.round(K.s.miss.left), r: Math.round(K.s.miss.left + K.s.miss.width) } : null;
        step.triesAfter = await tries();
      }
      rec.steps.push(step);
    } else if (plan === 'wrongrest' || plan === 'firstrest') {
      const target = words[0];
      const wr = plan === 'wrongrest' ? pickWrong(target, words, n) : target;
      const a = await ink(wr, Number(st.fl.nextRight), k, s0, st);
      const ta = await now();
      await writeInk(a, st);
      const J = await judged(0, target, 6500);
      const E = await evs();
      const ups = E.filter((e) => e.k === 'up'); const lastUp = ups[ups.length - 1];
      const setE = E.find((e) => e.k === 'set'); const missE = E.find((e) => e.k === 'cue' && /is-miss/.test(e.cls));
      const waitE = E.find((e) => e.k === 'cue' && /is-waiting/.test(e.cls));
      const longer = E.find((e) => e.k === 'cue' && /is-longer/.test(e.cls));
      const notes = E.filter((e) => e.k === 'note' || e.k === 'notetext').map((e) => ({ dt: lastUp ? Math.round(e.t - lastUp.t) : null, text: e.text }));
      const tj = (setE || missE || {}).t;
      rec.steps.push({ type: plan, target, wrote: wr, res: J.res, upToJudged: lastUp && tj ? Math.round(tj - lastUp.t) : null, waitShownAt: waitE && lastUp ? Math.round(waitE.t - lastUp.t) : null, longer: longer ? longer.longer : null, notes });
    }
    rec.ink = inkReports;
    if (process.env.TRACE) rec.trace = await page.evaluate(() => { const t = window.__ivt || []; window.__ivt = []; return t; });
    rec.end = load();
    appendLine(out, rec);
    await leaveItem();
  }
}
// TO-57: an end line only when every route was walked within the time limit; a run cut by LIMIT_MIN writes 'stop', so a
// resumed run carries on (items already written are skipped).
appendLine(out, { kind: Date.now() - T0 > LIMIT ? 'stop' : 'end', at: load(), errs: page.__errs.slice(0, 5) });
await browser.close();
