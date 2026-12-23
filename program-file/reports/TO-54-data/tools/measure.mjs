// Sentence-line measures D.1, D.2, D.4, D.5 with the substitute ink. Usage:
// node measure.mjs <WxH> <profile> <pause Short|Normal|Long> <plan mix|first|wrongrest> <tag> <k-list e.g. 1,0.7,1.3> <route>...
import { launch, shot, APP, OUT, uptime, logLine, strip } from './lib.mjs';
import { installInk, installProbe, takeEv, lineInk, pen, bbox } from './pen.mjs';
import { state, click } from './walker.mjs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const [w, h] = process.argv[2].split('x').map(Number);
const profile = process.argv[3], pause = process.argv[4], plan = process.argv[5], tag = process.argv[6];
const ks = process.argv[7].split(',').map(Number);
const routes = process.argv.slice(8);
// TO-54: KMAP=<file> replays a cold-run file's items by sentence (TO-53 reordered the Write parts): each sentence gets
// the cold run's k, its seed (n) and the same wrong words in turn; sentences not in the map are skipped.
import fs from 'node:fs';
const KM = process.env.KMAP ? JSON.parse(fs.readFileSync(process.env.KMAP, 'utf8')) : null;
// TO-53 item C: the line now shows the model's words, so a sentence the cold run saw as أنا عملت في بنك shows عملت في بنك
// (أنا عملت still counts as another answer); such a sentence is matched with أنا in front and written as the cold run wrote it.
// KSKIP=n,n,... marks cold-run items already replayed (a second run for the rest).
if (KM && process.env.KSKIP) for (const n of process.env.KSKIP.split(',').map(Number)) KM.filter((r) => r.n === n).forEach((r) => (r.used = true));
// Sentences whose model changed (TO-53 item C) to another accepted answer: the line's words, then the cold run's.
const KALIAS = { 'سأسافر إلى مصر': 'أنا سوف أسافر إلى مصر' };
const kmTake = (words) => { for (const ws of [words, ['أنا', ...words], (KALIAS[words.join(' ')] || '').split(' ')]) { const i = KM.findIndex((r) => !r.used && r.words.join(' ') === ws.join(' ')); if (i >= 0) { KM[i].used = true; return KM[i]; } } return null; };
let seedN = 0, wq = null;
// TO-54: with a diagnostic build (window.__flowTrace), each item's boundary decisions go to <tag>-trace.jsonl
let traceN = null;
async function flushTrace(next) {
  const tr = await page.evaluate(() => { const t = window.__flowTrace || null; if (t) window.__flowTrace = []; return t; }).catch(() => null);
  if (tr && traceN !== null && tr.length) logLine(`${tag}-trace.jsonl`, { n: traceN, trace: tr });
  // TO-54 item F: the shadow gate's decisions (a build with window.__gateTrace)
  const gt = await page.evaluate(() => { const t = window.__gateTrace || null; if (t) window.__gateTrace = []; return t; }).catch(() => null);
  if (gt && traceN !== null && gt.length) logLine(`${tag}-gate.jsonl`, { n: traceN, gate: gt });
  traceN = next;
}
const T0 = Date.now();
const LIMIT = 8.3 * 60e3;
const { browser, page } = await launch({ w, h, profile });
const L = (o) => logLine(`${tag}.jsonl`, { t: new Date().toISOString(), ...o });
L({ kind: 'run', w, h, pause, plan, ks, routes, u0: uptime() });
// set the pause
await page.goto(APP + '#/settings'); await sleep(1200);
const setOk = await page.evaluate(() => { const lab = [...document.querySelectorAll('label')].find((l) => /Check words as I write/.test(l.textContent)); const cb = lab && (lab.querySelector('input[type=checkbox]') || document.getElementById(lab.htmlFor)); if (cb && !cb.checked) cb.click(); return cb ? cb.checked : null; });
await sleep(300);
await click(page, new RegExp('^' + pause + '$'));
await sleep(300);
L({ kind: 'settings', autoCheck: setOk, pause });
const pool = new Set(['مغربية', 'أمريكي', 'جامعة', 'شارع', 'التاريخ', 'طالبة', 'كبيرة', 'زميلتي', 'شقة', 'رواية', 'كاتبة', 'مدينة']);
const pickWrong = (target, sentence, n) => {
  const cands = [...pool].filter((x) => x !== target && !sentence.includes(x) && !x.startsWith(target) && !target.startsWith(x));
  cands.sort((a, b) => Math.abs(a.length - target.length) - Math.abs(b.length - target.length));
  return cands[n % Math.min(4, cands.length)];
};
let nItem = 0, nWrong = 0;
let inkNotes = [];
const pick = (t, ws, n) => (wq && wq.length ? wq.shift() : pickWrong(t, ws, n));
const lineState = async () => page.evaluate(() => { const pad = document.querySelector('.inkpad.is-flow'); if (!pad) return null; const r = pad.getBoundingClientRect(); const fl = document.querySelector('.flow-layer'); const cue = fl.querySelector('.flow-cue.is-miss'); return { x: r.x, y: r.y, W: r.width, fl: { ...fl.dataset }, words: [...document.querySelectorAll('.answer-line .aword')].map((l) => ({ w: l.innerText.trim(), cls: l.className.replace(/\s+/g, ' ').trim() })), cue: cue ? { left: parseFloat(cue.style.left), width: parseFloat(cue.style.width) } : null, btns: [...document.querySelectorAll('button')].filter((b) => b.getBoundingClientRect().width && !b.disabled).map((b) => b.innerText.trim()).filter(Boolean) }; });
const waitFor = async (pred, ms = 6000) => { const t = Date.now(); let s; while (Date.now() - t < ms) { s = await lineState(); if (s && pred(s)) return s; await sleep(60); } return s; };
const ev = async () => (await takeEv(page)).ev;
const rel = (evs, t0) => evs.map((e) => ({ ...e, t: Math.round(e.t - t0) }));

async function writeWord(word, rightLocal, k, opts = {}) {
  const s = await lineState();
  const ink = await lineInk(page, word, { k, rightLocal, s: nWrong + seedN * 3 + word.length, order: opts.order || 'learner' });
  if (ink.added || ink.missing) inkNotes.push({ word, sc: ink.sc, added: ink.added, missing: ink.missing });
  await P.write(ink.strokes, s.x, s.y);
  return ink;
}
let P;
async function leaveItem() {
  for (let j = 0; j < 14; j++) {
    const st = await state(page);
    if (st.btns.some((b) => /^Continue$/.test(b.t))) { await click(page, /^Continue$/); await sleep(700); return 'continue'; }
    if (st.btns.some((b) => /^Skip word$/.test(b.t))) { await click(page, /^Skip word$/); await sleep(500); continue; }
    if (st.btns.some((b) => /^(Show answer|Next word|Finish sentence)$/.test(b.t))) { await click(page, /^(Show answer|Next word|Finish sentence)$/); await sleep(600); continue; }
    if (st.btns.some((b) => /^Skip$/.test(b.t))) { await click(page, /^Skip$/); await sleep(700); return 'skip'; }
    await sleep(400);
  }
  return 'stuck';
}
for (const route of routes) {
  if (Date.now() - T0 > LIMIT) break;
  await page.goto(APP + '#/'); await sleep(500);
  await page.goto(APP + route); await sleep(1800);
  await installInk(page); await installProbe(page);
  P = await pen(page);
  for (let guard = 0; guard < 40 && Date.now() - T0 < LIMIT; guard++) {
    await sleep(500);
    const st = await state(page);
    if (/See all badges|New badge|Level \d+ of|Level \d+ is at|You have \d+ XP|day streak|Come back tomorrow|rest day/.test(st.text) && st.btns.some((b) => /^Continue$/.test(b.t))) { await shot(page, `${tag}-overlay-${nItem}`); L({ kind: 'overlay', text: st.text.slice(-200) }); await click(page, /^Continue$/); await sleep(600); continue; }
    if (/complete/.test(st.text) && st.btns.some((b) => /^Back to lesson$/.test(b.t))) { L({ kind: 'part-done', route }); break; }
    if (st.btns.some((b) => /^Continue$/.test(b.t)) && !st.flow) { await click(page, /^Continue$/); continue; }
    if (!st.flow || st.h[0] !== 'Copy') { if (!(await click(page, /^Skip$/))) await click(page, /^Continue$/); continue; }
    // a copy sentence
    nItem++;
    await flushTrace(nItem);
    let words = st.answerLine.map(strip);
    words.forEach((x) => pool.add(x));
    const km = KM ? kmTake(words) : null;
    if (KM && !km) { L({ kind: 'item-not-in-map', words }); await leaveItem(); continue; }
    if (km && km.words.length !== words.length) { L({ kind: 'item-matched-with-ana', words, cold: km.words }); words = km.words; }
    seedN = km ? km.n : nItem;
    if (km) { nWrong = km.nw0; wq = km.wrong.map((x) => x.wrote); } else wq = null;
    const k = km ? km.k : ks[nItem % ks.length];
    inkNotes = [];
    const rec = { kind: 'item', route, n: nItem, cold: km ? km.n : undefined, words, k, steps: [], ink: inkNotes };
    await ev();
    let s0 = await lineState();
    const gapPx = Number(s0.fl.f) * 0.3;
    let i = 0;
    if (plan === 'wrongfirst' || plan === 'rightfirst') {
      if (words.length < 2) { await leaveItem(); continue; }
      const RF = plan === 'rightfirst';
      const wr = RF ? words[0] : pick(words[0], words, nWrong++);
      const t0 = await page.evaluate(() => performance.now());
      const ink1 = await writeWord(wr, Number(s0.fl.nextRight), k);
      const nextW = (await lineInk(page, words[1], { k, rightLocal: 1000 })).box.w;
      const inset = Number(s0.fl.inset || 24);
      if (ink1.box.x0 - gapPx - nextW <= inset) { rec.steps.push({ type: 'D1-noroom', target: words[0], wrote: wr, next: words[1], room: Math.round(ink1.box.x0 - gapPx - inset), nextW: Math.round(nextW) }); L(rec); await sleep(2500); await click(page, /^Skip$/); continue; }
      await sleep(200);
      const ink2 = await writeWord(words[1], ink1.box.x0 - gapPx, k);
      const s2 = await waitFor((x) => x.words[0].cls.includes('is-set') || x.cue || x.btns.includes('Try again'), 7000);
      await sleep(1200);
      const e = rel(await ev(), t0);
      const downs = e.filter((x) => x.k === 'down'), ups = e.filter((x) => x.k === 'up');
      const n1 = ink1.strokes.length;
      const nextDown = downs[n1] ? downs[n1].t : null, nextUp = ups[n1] ? ups[n1].t : null;
      const set = e.find((x) => x.k === 'aword' && x.idx === 0 && /is-set/.test(x.cls));
      const miss = e.find((x) => x.k === 'add' && /is-miss/.test(x.cls));
      const s3 = await lineState();
      const cue = (s2 && s2.cue) || (s3 && s3.cue);
      const x0 = ink1.box.x0 - 1, x1 = ink1.box.x1 - 1;
      const cl = cue ? cue.left : null, cr = cue ? cue.left + cue.width : null;
      const split = cue ? (cl < x0 - 0.5 * gapPx ? 'took next word' : cl > x0 + 0.35 * ink1.box.w ? 'cut short' : 'clean') : null;
      if (RF) { const ups0 = ups[n1 - 1] ? ups[n1 - 1].t : null; rec.steps.push({ type: 'D2-right-then-next', pos: 'first', word: words[0], next: words[1], judged: set ? 'right' : miss ? 'miss' : 'none', nextDownToJudged: set && nextDown != null ? set.t - nextDown : miss && nextDown != null ? miss.t - nextDown : null, nextFirstUpToJudged: set && nextUp != null ? set.t - nextUp : null, wordLastUpToJudged: set && ups0 != null ? set.t - ups0 : null, nextStrokeMs: nextDown != null && nextUp != null ? nextUp - nextDown : null }); if (!set) await shot(page, `${tag}-${String(nItem).padStart(3, '0')}-w0-right-next-miss`); L(rec); await sleep(1500); await leaveItem(); continue; }
      const step = { type: 'D1-wrong-then-next', pos: 'first', target: words[0], wrote: wr, next: words[1], accepted: !!set && !miss, miss: !!miss, nextDownToMiss: miss && nextDown != null ? miss.t - nextDown : null, nextUpToMiss: miss && nextUp != null ? miss.t - nextUp : null, cue: cue ? [Math.round(cl), Math.round(cr)] : null, wrongInk: [Math.round(x0), Math.round(x1)], nextInkRight: Math.round(ink2.box.x1 - 1), split };
      await shot(page, `${tag}-${String(nItem).padStart(3, '0')}-w0-wrong-next`);
      if (miss) { await click(page, /^Skip word$/); let s4 = await waitFor((x) => (x.words[1] && x.words[1].cls.includes('is-set')) || x.btns.includes('Try again') || !!x.cue, 2500); const auto = !!(s4 && ((s4.words[1] && s4.words[1].cls.includes('is-set')) || s4.btns.includes('Try again') || !!s4.cue)); step.nextAutoChecked = auto; if (!auto) { await click(page, /^Check word$/); await waitFor((x) => (x.words[1] && x.words[1].cls.includes('is-set')) || x.btns.includes('Try again') || !!x.cue, 5000); } await sleep(300); const e2 = await ev(); step.nextAfterSkip = e2.find((x) => x.k === 'aword' && x.idx === 1 && /is-set/.test(x.cls)) ? 'right' : e2.find((x) => x.k === 'add' && /is-miss/.test(x.cls)) ? 'miss' : 'unchecked'; }
      rec.steps.push(step); L(rec);
      await sleep(500); rec.left = await leaveItem();
      continue;
    }
    // word 1
    if (plan === 'wrongrest') {
      const wr = pick(words[0], words, nWrong++);
      const t0 = await page.evaluate(() => performance.now());
      const ink = await writeWord(wr, Number(s0.fl.nextRight), k);
      const s1 = await waitFor((s) => s.cue || s.words[0].cls.includes('is-set') || s.btns.includes('Try again'), 9000);
      const e = rel(await ev(), t0);
      const ups = e.filter((x) => x.k === 'up'); const lastUp = ups.length ? ups[ups.length - 1].t : null;
      const miss = e.find((x) => x.k === 'add' && /is-miss/.test(x.cls));
      const set0 = e.find((x) => x.k === 'aword' && x.idx === 0 && /is-set/.test(x.cls));
      rec.steps.push({ type: 'D4-wrong-rest', target: words[0], wrote: wr, lastUp, missAt: miss ? miss.t : null, accepted: !!set0 && !miss, upToMiss: miss && lastUp != null ? miss.t - lastUp : null, cue: s1 && s1.cue, ink: [Math.round(ink.box.x0), Math.round(ink.box.x1)] });
      await sleep(1500);
      await shot(page, `${tag}-${String(nItem).padStart(3, '0')}-wrongrest`);
      L(rec);
      await leaveItem();
      continue;
    }
    {
      const t0 = await page.evaluate(() => performance.now());
      await writeWord(words[0], Number(s0.fl.nextRight), k);
      const s1 = await waitFor((s) => s.words[0].cls.includes('is-set') || s.cue || s.btns.includes('Try again'), 9000);
      const e = rel(await ev(), t0);
      const ups = e.filter((x) => x.k === 'up'); const lastUp = ups.length ? ups[ups.length - 1].t : null;
      const cue = e.find((x) => x.k === 'add' && /is-waiting/.test(x.cls));
      const set = e.find((x) => x.k === 'aword' && x.idx === 0 && /is-set/.test(x.cls));
      const miss = e.find((x) => x.k === 'add' && /is-miss/.test(x.cls));
      rec.steps.push({ type: 'D5-first', word: words[0], lastUp, cueAt: cue ? cue.t : null, setAt: set ? set.t : null, upToSet: set && lastUp != null ? set.t - lastUp : null, miss: !!miss });
      if (miss || !set) { await sleep(800); await shot(page, `${tag}-${String(nItem).padStart(3, '0')}-first-miss`); L(rec); await leaveItem(); continue; }
      i = 1;
    }
    if (plan === 'first') { L(rec); await sleep(400); await leaveItem(); continue; }
    // the rest: alternate (wrong i + right i+1 at once) and (right i + right i+1 at once)
    let mode = plan === 'wrong' ? 0 : plan === 'right' ? 1 : nItem % 2; // 0: wrong pair, 1: right pair
    const flip = () => { if (plan === 'mix') mode = 1 - mode; };
    while (i < words.length && Date.now() - T0 < LIMIT) {
      let s = await waitFor((x) => !!x, 1000);
      { const ci = s.words.findIndex((x) => /is-current/.test(x.cls)); if (ci < 0) break; if (ci !== i) { rec.steps.push({ type: 'resync', from: i, to: ci }); i = ci; } }
      let right = Number(s.fl.nextRight);
      const inset = Number(s.fl.inset || 24);
      const pairOk = i + 1 < words.length;
      const isWrong = pairOk && mode === 0;
      const first = isWrong ? pick(words[i], words, nWrong++) : words[i];
      const t0 = await page.evaluate(() => performance.now());
      const ink1 = await writeWord(first, right, k);
      // room for the next word at once?
      const pb = ink1.box;
      const nextW = pairOk ? (await lineInk(page, words[i + 1], { k, rightLocal: 1000 })).box.w : 0;
      const room = pairOk && pb.x0 - gapPx - nextW > inset;
      if (!pairOk || !room) {
        // rest and let it be checked
        const s2 = await waitFor((x) => x.words[i].cls.includes('is-set') || x.cue || x.btns.includes('Try again'), 9000);
        const e = rel(await ev(), t0);
        const miss = e.find((x) => x.k === 'add' && /is-miss/.test(x.cls));
        const ups = e.filter((x) => x.k === 'up'); const lastUp = ups.length ? ups[ups.length - 1].t : null;
        const set = e.find((x) => x.k === 'aword' && x.idx === i && /is-set/.test(x.cls));
        rec.steps.push({ type: isWrong ? 'wrong-rest-noroom' : 'right-rest', word: first, target: words[i], upToSet: set && lastUp != null ? set.t - lastUp : null, upToMiss: miss && lastUp != null ? miss.t - lastUp : null, accepted: isWrong ? !!set && !miss : undefined, miss: !!miss });
        if (miss) { await sleep(700); await click(page, /^Skip word$/); await sleep(600); }
        else await waitFor((x) => Number(x.fl.nextRight) !== right || x.words[i].cls.includes('is-set'), 3000);
        await sleep(400);
        i++;
        flip();
        continue;
      }
      await sleep(200); // pen travels to the next word
      const ink2 = await writeWord(words[i + 1], pb.x0 - gapPx, k);
      // let things settle: a miss shows the cue at once; the faint strokes wait 0.6 s
      const s2 = await waitFor((x) => x.words[i].cls.includes('is-set') || x.cue || x.btns.includes('Try again'), 7000);
      await sleep(isWrong ? 1200 : 200);
      const e = rel(await ev(), t0);
      const downs = e.filter((x) => x.k === 'down');
      const ups = e.filter((x) => x.k === 'up');
      const n1 = ink1.strokes.length;
      const nextDown = downs[n1] ? downs[n1].t : null;
      const nextUp = ups[n1] ? ups[n1].t : null;
      const firstEndUp = ups[n1 - 1] ? ups[n1 - 1].t : null;
      const set = e.find((x) => x.k === 'aword' && x.idx === i && /is-set/.test(x.cls));
      const miss = e.find((x) => x.k === 'add' && /is-miss/.test(x.cls));
      const s3 = await lineState();
      const cue = (s2 && s2.cue) || (s3 && s3.cue);
      if (isWrong) {
        const cl = cue ? cue.left : null, cr = cue ? cue.left + cue.width : null;
        const off = 1; // flow layer sits 1 px inside the pad
        const x0 = ink1.box.x0 - off, x1 = ink1.box.x1 - off, n0 = ink2.box.x1 - off;
        const split = cue ? (cl < x0 - 0.5 * gapPx ? 'took next word' : cl > x0 + 0.35 * ink1.box.w ? 'cut short' : 'clean') : null;
        const step = { type: 'D1-wrong-then-next', target: words[i], wrote: first, next: words[i + 1], accepted: !!set && !miss, miss: !!miss, nextDownToMiss: miss && nextDown != null ? miss.t - nextDown : null, nextUpToMiss: miss && nextUp != null ? miss.t - nextUp : null, cue: cue ? [Math.round(cl), Math.round(cr)] : null, wrongInk: [Math.round(x0), Math.round(x1)], nextInkRight: Math.round(n0), split };
        await shot(page, `${tag}-${String(nItem).padStart(3, '0')}-w${i}-wrong-next`);
        if (miss) {
          await click(page, /^Skip word$/);
          // faint strokes become the next word: does it get checked by itself?
          let s4 = await waitFor((x) => (x.words[i + 1] && (x.words[i + 1].cls.includes('is-set'))) || x.btns.includes('Try again') || !!x.cue, 2500);
          const auto = !!(s4 && ((x) => (x.words[i + 1] && x.words[i + 1].cls.includes('is-set')) || x.btns.includes('Try again') || !!x.cue)(s4));
          step.nextAutoChecked = auto;
          if (!auto) { await click(page, /^Check word$/); s4 = await waitFor((x) => (x.words[i + 1] && (x.words[i + 1].cls.includes('is-set'))) || x.btns.includes('Try again') || !!x.cue, 5000); }
          await sleep(300);
          const e2 = await ev();
          const set2 = e2.find((x) => x.k === 'aword' && x.idx === i + 1 && /is-set/.test(x.cls));
          const miss2 = e2.find((x) => x.k === 'add' && /is-miss/.test(x.cls));
          step.nextAfterSkip = set2 ? 'right' : miss2 ? 'miss' : 'unchecked';
          if (step.nextAfterSkip !== 'right') { await shot(page, `${tag}-${String(nItem).padStart(3, '0')}-w${i + 1}-after-skip`); if (miss2) { await sleep(700); await click(page, /^Skip word$/); await sleep(500); } }
        } else {
          step.nextAfterSkip = 'n/a';
          if (set) { await shot(page, `${tag}-${String(nItem).padStart(3, '0')}-w${i}-wrong-accepted`); }
        }
        rec.steps.push(step);
      } else {
        const step = { type: 'D2-right-then-next', word: words[i], next: words[i + 1], judged: set ? 'right' : miss ? 'miss' : 'none', nextDownToJudged: set && nextDown != null ? set.t - nextDown : miss && nextDown != null ? miss.t - nextDown : null, nextFirstUpToJudged: set && nextUp != null ? set.t - nextUp : null, wordLastUpToJudged: set && firstEndUp != null ? set.t - firstEndUp : null, nextStrokeMs: nextDown != null && nextUp != null ? nextUp - nextDown : null };
        if (!set) { await shot(page, `${tag}-${String(nItem).padStart(3, '0')}-w${i}-right-next-miss`); if (miss) { await sleep(700); await click(page, /^Skip word$/); await sleep(500); } }
        rec.steps.push(step);
        // word i+1 is still pending: let it rest and be checked
        const s5 = await waitFor((x) => (x.words[i + 1] && x.words[i + 1].cls.includes('is-set')) || x.btns.includes('Try again') || !!x.cue, 6000);
        const e3 = await ev();
        const m3 = e3.find((x) => x.k === 'add' && /is-miss/.test(x.cls));
        if (m3) { step.nextAtRest = 'miss'; await shot(page, `${tag}-${String(nItem).padStart(3, '0')}-w${i + 1}-rest-miss`); await sleep(700); await click(page, /^Skip word$/); await sleep(500); } else step.nextAtRest = s5 && s5.words[i + 1] && s5.words[i + 1].cls.includes('is-set') ? 'right' : 'unchecked';
      }
      await sleep(500);
      i += 2;
      flip();
    }
    L(rec);
    await sleep(1200);
    await shot(page, `${tag}-${String(nItem).padStart(3, '0')}-end`);
    { const le = await lineState(); if (le && le.words.some((x) => /is-current/.test(x.cls))) { L({ kind: 'item-unfinished', n: nItem, words: le.words }); await leaveItem(); continue; } }
    const fin = await state(page);
    if (fin.btns.some((b) => /^Continue$/.test(b.t))) await click(page, /^Continue$/);
    else if (fin.btns.some((b) => /^(Finish sentence|Next word|Show answer)$/.test(b.t))) { await click(page, /^(Show answer|Finish sentence|Next word)$/); await sleep(600); await click(page, /^(Finish sentence|Next word|Continue)$/); await sleep(600); await click(page, /^Continue$/); }
    else if (fin.btns.some((b) => /^Done$/.test(b.t))) { await click(page, /^Done$/); await sleep(600); await click(page, /^Continue$/); }
  }
}
await flushTrace(null);
L({ kind: 'end', u1: uptime(), items: nItem, log: page.__log.slice(0, 15), claude: page.__claude });
console.log('items', nItem, 'elapsed', Math.round((Date.now() - T0) / 1000));
await browser.close();
