// IV&V TO-53 item A with the pen: read Show me's order off the overlay, write a word in that order and the next
// word at once in its own Show me order, on the sentence line. Usage: node probeA.mjs <commit> <w> <h> [specIndex...]
import { launch, openItem, itemInfo, sleep, logTo, strip, OUT } from './lib.mjs';
import { INK_SRC, lineInk, pen, bbox } from './pen53.mjs';
import fs from 'node:fs';
const [commit, W, H, ...only] = process.argv.slice(2);
const SPECS = [
  { route: 'ak1-c1/written', sub: 'Copy “I\'m an Egyptian student', words: ['أنا', 'طالب', 'مصري', 'وأسكن', 'في', 'واشنطن'], k: 0 },
  { route: 'ak1-c1/written', sub: 'Copy “I\'m American.', words: ['أنا', 'أمريكية'], k: 0 },
  { route: 'ak1-c1/written', sub: 'Copy “I live in Chicago.”', words: ['أنا', 'أسكن', 'في', 'شيكاغو'], k: 0 },
  { route: 'm1-l4/written', sub: 'Copy “I\'m from America.”', words: ['أنا', 'من', 'أمريكا'], k: 1 },
  { route: 'ak1-c10/written', sub: 'Copy “If the weather is nice', words: ['إذا', 'كان', 'الجو', 'جميلا', 'نذهب', 'إلى', 'البحر'], k: 4 },
  { route: 'ak1-c3/written', sub: 'Copy “My father\'s family is big.”', words: ['عائلة', 'أبي', 'كبيرة'], k: 0 },
  { route: 'ak2-l6/written', sub: 'Copy “I have a hundred books.”', words: ['عندي', 'مئة', 'كتاب'], k: 0 },
  { route: 'ak3-l1/written', sub: 'Copy “She is the best-known writer', words: ['هي', 'أشهر', 'كاتبة', 'في', 'بلدها'], k: 0 },
  { route: 'ak1-c12/written', sub: 'Copy “I will work in Cairo.”', words: ['سوف', 'أعمل', 'في', 'القاهرة'], k: 0 },
  { route: 'm1-l4/written', sub: 'Copy “Hi, my name is Adam.', words: ['مرحبا', 'اسمي', 'آدم', 'أنا', 'من', 'أمريكا'], k: 2 },
];
const tag = `A-${commit}-${W}`;
const done = fs.existsSync(`${OUT}/${tag}.jsonl`) ? fs.readFileSync(`${OUT}/${tag}.jsonl`, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)).filter((r) => r.kind === 'pair').map((r) => r.spec) : [];
const cacheFile = `/root/ivv53-tools/order-cache-${commit}-${W}.json`;
const cache = fs.existsSync(cacheFile) ? JSON.parse(fs.readFileSync(cacheFile, 'utf8')) : {};
const { browser, page } = await launch(Number(W), Number(H));
const geom = () => page.evaluate(() => { const pad = document.querySelector('.inkpad.is-flow'); const r = pad.getBoundingClientRect(); return { x: r.x, y: r.y, fl: { ...document.querySelector('.flow-layer').dataset } }; });
const words = () => page.evaluate(() => [...document.querySelectorAll('.answer-line:not(.answer-measure) .aword')].map((e) => ({ t: e.textContent.trim(), set: e.classList.contains('is-set'), cur: e.classList.contains('is-current'), cls: e.className.replace(/\s+/g, ' ').trim() })));
async function waitSet(n, ms = 9000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { const w = await words(); if (w.filter((x) => x.set).length >= n) return true; await sleep(100); } return false; }
/** Press Show me this word and record, per overlay pixel, the frame its model ink first appeared in. */
async function showMeFrames() {
  return page.evaluate(() => new Promise((resolve) => {
    const pad = document.querySelector('.inkpad.is-flow');
    const cv = [...pad.querySelectorAll(':scope > canvas')][3];
    const ctx = cv.getContext('2d');
    const Wc = cv.width, Hc = cv.height;
    const first = new Int32Array(Wc * Hc).fill(-1);
    const btn = [...document.querySelectorAll('.pad-tools button')].find((b) => /Show me/.test(b.textContent));
    let frame = 0, started = false, idle = 0;
    const step = () => {
      const d = ctx.getImageData(0, 0, Wc, Hc).data;
      for (let i = 0; i < Wc * Hc; i++) if (first[i] < 0 && d[i * 4 + 3] > 60 && d[i * 4] < 150) { first[i] = frame; started = true; }
      frame++;
      if (started && !btn.disabled) idle++;
      if (idle > 3 || frame > 900) {
        const on = []; for (let i = 0; i < Wc * Hc; i++) if (first[i] >= 0) on.push([i % Wc, (i / Wc) | 0, first[i]]);
        return resolve({ W: Wc, H: Hc, cssW: cv.getBoundingClientRect().width, on, frames: frame });
      }
      requestAnimationFrame(step);
    };
    btn.click();
    requestAnimationFrame(step);
  }));
}
/** Order the ink's strokes by the frame Show me drew the model under each, after laying the ink's box over the drawing's box. */
function orderByShowMe(strokes, sm) {
  const r = sm.W / sm.cssW;
  const pts = sm.on.map(([x, y, f]) => ({ x: x / r, y: y / r, f }));
  const db = { x0: Math.min(...pts.map((p) => p.x)), x1: Math.max(...pts.map((p) => p.x)), y0: Math.min(...pts.map((p) => p.y)), y1: Math.max(...pts.map((p) => p.y)) };
  const ib = bbox(strokes);
  const grid = new Map(); for (const p of pts) { const k = `${Math.round(p.x)},${Math.round(p.y)}`; grid.set(k, Math.min(grid.get(k) ?? 1e9, p.f)); }
  const timed = strokes.map((s, i) => {
    const fs = [];
    for (const q of s.points) {
      const x = db.x0 + ((q.x - ib.x0) / Math.max(1, ib.w)) * (db.x1 - db.x0), y = db.y0 + ((q.y - ib.y0) / Math.max(1, ib.h)) * (db.y1 - db.y0);
      let best = 1e9; for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const v = grid.get(`${Math.round(x) + dx},${Math.round(y) + dy}`); if (v !== undefined && v < best) best = v; }
      if (best < 1e9) fs.push(best);
    }
    fs.sort((a, b) => a - b);
    return { s, i, f: fs.length ? fs[Math.floor(fs.length / 2)] : 1e9, hit: fs.length / s.points.length };
  });
  return timed.sort((a, b) => a.f - b.f || a.i - b.i);
}
const desc = (ordered) => ordered.map((t) => `${t.s.mark ? 'mark' : 'body'}@${t.f}${t.hit < 0.5 ? '?' : ''}`).join(' ');
async function writeWord(P, g, word, rightLocal, order /* 'learner' | strokes */) {
  const ink = await lineInk(page, word, { rightLocal, k: 1 });
  const strokes = order ? order(ink.strokes) : ink.strokes;
  await P.write(strokes, g.x, g.y);
  return { ink, strokes };
}
for (let si = 0; si < SPECS.length; si++) {
  if (only.length && !only.includes(String(si))) continue;
  if (done.includes(si)) continue;
  const sp = SPECS[si];
  const k = sp.k;
  const pair = [sp.words[k], sp.words[k + 1]];
  try {
    // Phase 1: read Show me's order for words 0..k+1, writing each in a hand's order with rests (alif first).
    const info = await openItem(page, commit, sp.route, (i) => i.sub.startsWith(sp.sub));
    await page.evaluate(INK_SRC);
    let P = pen(page);
    P = await P;
    const orders = [];
    for (let j = 0; j <= k + 1; j++) {
      const w0 = await words();
      const cur = w0.find((x) => x.cur)?.t;
      const sm = await showMeFrames();
      const g = await geom();
      const ink = await lineInk(page, sp.words[j], { rightLocal: Number(g.fl.nextRight), k: 1 });
      let ord = orderByShowMe(ink.strokes, sm);
      let from = 'here';
      if (strip(cur) !== sp.words[j]) {
        // Show me shows the item's own word here (another accepted answer's word is not drawn): use this word's
        // order read where it is the line's current word (cache from an earlier spec, as the seat's firstFrom).
        const c = cache[sp.words[j]];
        if (!c) throw new Error(`no Show me order for ${sp.words[j]} (line shows ${cur})`);
        ord = c.seq.map((i) => ({ s: ink.strokes[i], i, f: c.f[c.seq.indexOf(i)], hit: 1 }));
        from = 'cache:' + c.from;
      } else cache[sp.words[j]] = { seq: ord.map((t) => t.i), f: ord.map((t) => t.f), from: `${sp.route} ${sp.sub}` };
      fs.writeFileSync(cacheFile, JSON.stringify(cache));
      orders.push({ from, word: sp.words[j], current: cur, order: desc(ord), firstIsMark: ord[0].s.mark, markBeforeBody: ord.findIndex((t) => t.s.mark) < ord.map((t) => !t.s.mark).lastIndexOf(true), seq: ord.map((t) => t.i) });
      if (j === k + 1) break;
      await sleep(300);
      await P.write(ink.strokes, g.x, g.y);
      if (!(await waitSet(j + 1))) throw new Error(`phase1: ${sp.words[j]} not set`);
      await sleep(400);
    }
    // Phase 2: afresh; words before k with rests; then word k in its Show me order and word k+1 at once in its own.
    await openItem(page, commit, sp.route, (i) => i.sub.startsWith(sp.sub));
    await page.evaluate(INK_SRC);
    P = await pen(page);
    for (let j = 0; j < k; j++) {
      const g = await geom();
      await writeWord(P, g, sp.words[j], Number(g.fl.nextRight));
      if (!(await waitSet(j + 1))) throw new Error(`phase2: ${sp.words[j]} not set`);
      await sleep(400);
    }
    const g = await geom();
    const F = Number(g.fl.f);
    const a = await lineInk(page, pair[0], { rightLocal: Number(g.fl.nextRight), k: 1 });
    const seqA = orders[k].seq.map((i) => a.strokes[i]);
    await P.write(seqA, g.x, g.y);
    await sleep(200);
    const b = await lineInk(page, pair[1], { rightLocal: a.box.x0 - 0.3 * F, k: 1 });
    const seqB = orders[k + 1].seq.map((i) => b.strokes[i]);
    await P.write(seqB, g.x, g.y);
    await sleep(4000);
    const w = await words();
    const st = await page.evaluate(() => ({ bar: document.querySelector('.checkbar')?.getAttribute('data-state'), slip: document.querySelector('.slip-row.is-answer')?.textContent ?? '', detail: document.querySelector('.result-detail')?.textContent ?? '', miss: !!document.querySelector('.flow-cue.is-miss') }));
    const set0 = w[k]?.set && strip(w[k].t) === pair[0], set1 = w[k + 1]?.set && strip(w[k + 1].t) === pair[1];
    const ok = set0 && set1 && st.bar !== 'wrong' && !st.miss;
    const shot = `${tag}-${si}-${pair[1]}.png`;
    await page.screenshot({ path: `${OUT}/${shot}` });
    const rec = { kind: 'pair', spec: si, commit, size: `${W}x${H}`, pair, orders, set0, set1, ok, ...st, words: w.map((x) => `${x.t}${x.set ? '*' : ''}`).join(' '), shot, errors: page.__errors.splice(0) };
    logTo(`${tag}.jsonl`, rec);
    console.log(si, pair.join(' then '), ok ? 'RIGHT' : 'WRONG', '|', orders.slice(k).map((o) => `${o.word}[${o.order}]`).join(' ; '), '|', st.bar, st.slip.slice(0, 90));
  } catch (e) {
    logTo(`${tag}.jsonl`, { kind: 'error', spec: si, msg: String(e).slice(0, 300) });
    console.log(si, 'ERROR', String(e).slice(0, 200));
  }
}
await browser.close();
