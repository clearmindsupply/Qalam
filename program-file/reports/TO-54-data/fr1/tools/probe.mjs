// IV&V TO-54 sentence-line probe. Usage:
//   node probe.mjs <app head|base|path> <WxH> <plan chain|wrongnext|wrongrest|firstrest> <pause Short|Normal|Long> <koff> <out.jsonl> <route>...
// chain: right words written on, each next word 200 ms after the last stroke of the word before (item A, measure 2).
// wrongnext: a wrong first word, then the right next word at once; then Skip word (measure 1, items B and C).
// wrongrest: a wrong first word left to rest (measure 4). firstrest: a right first word left to rest (measure 5, item E).
// k per Copy item = [1, 0.7, 1.3][(n + koff) % 3]. Items already in out.jsonl are skipped.
import { launch, penOf, PROBE_SRC, lineState, clickBtn, setSettings, appendLine, readLines, load, sleep, strip } from './lib.mjs';
import { INK_SRC } from './ink.mjs';
import { MYINK_SRC } from './myink.mjs';

const [appArg, size, plan, pause, koffS, out, ...routes] = process.argv.slice(2);
const APP = 'file://' + (appArg === 'head' ? '/tmp/to54/hfinal/index.html' : appArg === 'base' ? '/tmp/to54/base/index.html' : appArg === 'old' ? '/tmp/to54/hfin3/index.html' : appArg);
const [w, h] = size.split('x').map(Number);
const KS = [1, 0.7, 1.3];
const koff = Number(koffS);
const T0 = Date.now(), LIMIT = Number(process.env.LIMIT_MIN || 100) * 60e3;
const done = new Set(readLines(out).filter((r) => r.kind === 'item').map((r) => r.key));
// a resumed run skips an item already written at any width (its n, and so its k, can differ on resume)
const doneAny = new Set(readLines(out).filter((r) => r.kind === 'item').map((r) => r.key.replace(/\|[^|]*$/, '')));
const POOL = ['مغربية', 'أمريكي', 'جامعة', 'شارع', 'التاريخ', 'طالبة', 'كبيرة', 'زميلتي', 'شقة', 'رواية', 'كاتبة', 'مدينة', 'مكتبة', 'سيارة'];
const pickWrong = (target, words, n) => { const c = POOL.filter((x) => x !== target && !words.includes(x) && !x.startsWith(target) && !target.startsWith(x)); c.sort((a, z) => Math.abs(a.length - target.length) - Math.abs(z.length - target.length)); return c[n % Math.min(4, c.length)]; };

const { browser, page } = await launch({ w, h });
appendLine(out, { kind: 'run', app: appArg, appPath: APP, size, plan, pause, koff, routes, at: load() });
appendLine(out, { kind: 'settings', ...(await setSettings(page, APP, pause, true)) });
const P = await penOf(page);
const evs = () => page.evaluate(() => window.__ivp.splice(0));
const now = () => page.evaluate(() => performance.now());
let inkReports = {};
async function ink(word, R, k, s, st) {
  const r = process.env.INK_MY ? await page.evaluate(([word, F, base, R, k, o]) => window.__myink(word, F, base, R, k, o), [word, Number(st.fl.f), Number(st.fl.baseline), R, k, JSON.parse(process.env.INK_MY)]) : await page.evaluate(([word, W, H, F, base, R, k, s, sp]) => window.__ivv.line(word, W, H, F, base, R, k, s, sp), [word, st.W, st.H, Number(st.fl.f), Number(st.fl.baseline), R, k, s, !!process.env.INK_SPLIT]);
  inkReports[word] = r.report;
  return r;
}
async function writeInk(r, st) { await P.write(r.strokes, st.x, st.y); }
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

// a resumed run starts at the last route it reached: the routes before it were finished (items go route by route)
const seen = readLines(out).filter((r) => r.kind === 'item').map((r) => r.route);
const from = Math.max(0, ...seen.map((r) => routes.indexOf(r)));
let n = Number(process.env.N0 || 0), cut = false;
for (const route of routes.slice(from)) {
  if (Date.now() - T0 > LIMIT) { cut = true; break; }
  let finished = false;
  await page.goto(APP + '#/'); await sleep(400);
  await page.goto(APP + route); await sleep(1500);
  await page.evaluate(INK_SRC); await page.evaluate(MYINK_SRC); await page.evaluate(PROBE_SRC);
  let guard = 0;
  while (guard++ < 60 && Date.now() - T0 < LIMIT) {
    await sleep(350);
    const st = await lineState(page);
    if (st.btns.includes('Back to lesson') && /complete|Finished|done/i.test(st.text)) { finished = true; break; }
    if (!st.flow) {
      if (st.btns.includes('Continue')) { await clickBtn(page, /^Continue$/); continue; }
      if (st.btns.includes('Skip')) { await clickBtn(page, /^Skip$/); continue; }
      if (st.btns.includes('Back to lesson')) { finished = true; break; }
      continue;
    }
    if (!st.h.includes('Copy') || !st.words.length) { if (!(await clickBtn(page, /^Skip$/))) await clickBtn(page, /^Continue$/); continue; }
    let words = st.words.map((x) => strip(x.w));
    // ALT: write another accepted answer in place of the model (the cold run's أنا pairs that TO-53 item C dropped)
    const ALT = process.env.ALT ? JSON.parse(process.env.ALT) : null;
    if (ALT) { if (!ALT[words.join(' ')]) { n++; await leaveItem(); continue; } words = ALT[words.join(' ')].split(' '); }
    if (process.env.ONLY && !new RegExp(process.env.ONLY).test(words.join(' '))) { n++; await leaveItem(); continue; }
    if (process.env.FORCE_N) n = Number(process.env.FORCE_N) - 1;
    const k = process.env.FORCE_K ? Number(process.env.FORCE_K) : KS[(n + koff) % 3];
    const key = `${plan}|${route}|${words.join(' ')}|${k}`;
    n++;
    if (done.has(key) || doneAny.has(key.replace(/\|[^|]*$/, '')) || (plan !== 'chain' && words.length < 2 && plan === 'wrongnext')) { await leaveItem(); continue; }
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
          await sleep(200);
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
      await sleep(200);
      const tb = await now();
      await writeInk(b, st);
      const J = await judged(0, words[0], 7000);
      const E = await evs();
      const aUp = E.filter((e) => e.k === 'up' && e.t < tb).pop();
      const bDown = firstOf(E, 'down', tb), bUps = E.filter((e) => e.k === 'up' && e.t >= tb), bLastUp = bUps[bUps.length - 1];
      const missE = E.find((e) => e.k === 'cue' && /is-miss/.test(e.cls));
      const setE = E.find((e) => e.k === 'set');
      const step = { type: 'wrongnext', target: words[0], wrong, next: words[1], res: J.res, accepted: J.res === 'right' };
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
        const skipped = await clickBtn(page, /^Skip word$/);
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
  if (!finished && Date.now() - T0 >= LIMIT) cut = true;
}
appendLine(out, { kind: 'end', complete: !cut, at: load(), errs: page.__errs.slice(0, 5) });
await browser.close();
