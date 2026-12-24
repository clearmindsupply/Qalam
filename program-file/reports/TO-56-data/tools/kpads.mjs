// TO-56 item C.2 on the pads R-145 names: TO-54's 18 single-word Copy pads that accept another answer (k-items.json),
// checked as the pad checks them (WritingExercise check: every accepted text scored at its own layout, a pass first and
// then the higher score, then G1 on the best with the item's texts). Ink from mkink.mjs (IV&V's, the hook on a canvas
// larger than the pad): each accepted text whole (right), and each with its last letter dropped (drop-last) or cut
// with its joining form kept (cut-last), at 0.7, 1.0 and 1.3 of the model's size; a dropped text that is itself an
// accepted text is left out, as TO-54 did.
// Usage: QALAM_APP=<dist> node kpads.mjs <WxH> <out.jsonl>
import fs from 'node:fs';
import { launch, openPad, uptime, logLine } from './lib.mjs';

const [w, h] = process.argv[2].split('x').map(Number);
const out = process.argv[3];
const INK = process.env.INK || '/home/claude/to56-scratch/ink.jsonl';
const items = JSON.parse(fs.readFileSync(new URL('./k-items.json', import.meta.url))).filter((x) => x.mode === 'copy');
const need = new Set(items.flatMap((x) => x.texts));
const ink = new Map();
for (const l of fs.readFileSync(INK, 'utf8').split('\n')) {
  if (!l) continue;
  const r = JSON.parse(l);
  if (need.has(r.word)) ink.set(r.word + '|' + r.kind, r);
}
const { browser, page } = await launch({ w, h });
const pad = await openPad(page, process.env.QALAM_APP);
logLine(out, { kind: 'run', w, h, pad, app: process.env.QALAM_APP, u0: uptime() });
for (const it of items) {
  const inks = [];
  for (const t of it.texts) {
    if (ink.has(t + '|right')) inks.push({ type: 'right', from: t, it: ink.get(t + '|right') });
    for (const kind of ['drop-last', 'cut-last']) {
      const x = ink.get(t + '|' + kind);
      if (x && !it.texts.includes(x.text.replace(/\u200D/g, ''))) inks.push({ type: kind, from: t, it: x });
    }
  }
  for (const x of inks)
    for (const k of [0.7, 1, 1.3]) {
      const r = await page.evaluate(
        async ([texts, it, k, W, H]) => {
          const q = window.__qalam;
          const own = texts[0];
          const L = q.layoutLine(W, H, own, q.arabic);
          q.wordModels(q.scopeFor(texts).lesson, L, q.arabic);
          let seed = 11 + it.text.length * 131 + Math.round(k * 10);
          const rnd = () => ((seed = (seed * 16807) % 2147483647), seed / 2147483647);
          const gauss = () => {
            let u = 0, v = 0;
            while (!u) u = rnd();
            while (!v) v = rnd();
            return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
          };
          const g = L.fontSize / it.fs;
          let x0 = 1e9, x1 = -1e9;
          for (const s of it.strokes) for (let j = 0; j < s.p.length; j += 2) { x0 = Math.min(x0, s.p[j]); x1 = Math.max(x1, s.p[j]); }
          const cx = (x0 + x1) / 2;
          let t = 0;
          const strokes = it.strokes.map((s, si) => {
            const pts = [];
            for (let j = 0; j < s.p.length; j += 2)
              pts.push({ x: L.centerX + (s.p[j] - cx) * g * k + 0.3 * gauss(), y: L.baseline + (s.p[j + 1] - it.baseline) * g * k + 0.3 * gauss(), p: 0.5, t: (t += 8) });
            return { id: si + 1, kind: 'pen', points: pts };
          });
          let best = null;
          const scores = {};
          for (const text of texts) {
            const tl = text === own ? L : q.layoutLine(W, H, text, q.arabic);
            const t0 = performance.now();
            const res = q.scoreWriting({ script: q.arabic, mode: 'copy', names: q.names, passScore: 60, strokes, text, layout: tl });
            const ms = performance.now() - t0;
            if (!res) continue;
            scores[text] = res.score;
            const ok = res.score >= 60;
            if (!best || Number(ok) > Number(best.ok) || (ok === best.ok && res.score > best.res.score)) best = { text, res, ok, ms };
          }
          if (!best || !best.ok) return { scores, accepted: false, as: best && best.text, hint: best && best.res.hints[0] };
          const run = q.gatePad({ strokes, accepted: texts, target: best.text, score: best.res.score, precision: best.res.precision, recall: best.res.recall, scoreMs: best.ms, acceptedAt: performance.now(), layout: L, mode: 'copy', passScore: 60, script: q.arabic, budgetMs: 4000 });
          const gr = await run.result;
          return { scores, as: best.text, gate: gr ? gr.outcome : null, named: gr ? gr.word : null, late: gr ? gr.late : null, accepted: !(gr && gr.outcome === 'refused') };
        },
        [it.texts, x.it, k, pad.W, pad.H],
      );
      logLine(out, { kind: 'ink', item: `${it.lesson}/${it.part} ${it.at}`, texts: it.texts, ink: x.it.text, from: x.from, type: x.type, k, ...r });
    }
}
logLine(out, { kind: 'end', u1: uptime() });
await browser.close();
