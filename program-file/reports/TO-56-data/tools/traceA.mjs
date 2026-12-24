// TO-56 item A: why a word without its last letter scores as complete. On the diagnostic build (mkdiag.sh: ecef2f7 with
// a trace of the free fit), each word's right ink and its drop-last ink (mkink.mjs) are scored against the word on the
// 1368x912 pad at k = 1. For each: the score, precision, recall, F; the fit's scale (s0 from the box diagonals, the
// search's k), how wide the ink lands on the model against the model's width; the same ink evaluated with no search
// (k = 1) and scaled by box heights instead; and recall split into the last letter's part of the model and the rest
// (the last letter's part: the model's skeleton left of the right edge minus the width of the word without its last
// letter in its joining form, as the font draws it).
// Usage: QALAM_APP=/tmp/to56/diag/index.html node traceA.mjs <WxH> <out.jsonl> word...
import fs from 'node:fs';
import { launch, openPad, logLine, uptime } from './lib.mjs';
const [w, h] = process.argv[2].split('x').map(Number);
const out = process.argv[3];
const words = process.argv.slice(4);
const INK = process.env.INK || '/home/claude/to56-scratch/ink.jsonl';
const ink = new Map();
for (const l of fs.readFileSync(INK, 'utf8').split('\n')) {
  if (!l) continue;
  const r = JSON.parse(l);
  if (words.includes(r.word)) ink.set(r.word + '|' + r.kind, r);
}
const { browser, page } = await launch({ w, h });
const pad = await openPad(page, process.env.QALAM_APP);
logLine(out, { kind: 'run', w, h, pad, app: process.env.QALAM_APP, u0: uptime() });
for (const word of words)
  for (const kind of ['right', 'drop-last']) {
    const it = ink.get(word + '|' + kind);
    if (!it) continue;
    const r = await page.evaluate(
      ([word, it, W, H]) => {
        const q = window.__qalam;
        const L = q.layoutLine(W, H, word, q.arabic);
        const g = L.fontSize / it.fs;
        let x0 = 1e9, x1 = -1e9;
        for (const s of it.strokes) for (let j = 0; j < s.p.length; j += 2) { x0 = Math.min(x0, s.p[j]); x1 = Math.max(x1, s.p[j]); }
        const cx = (x0 + x1) / 2;
        const strokes = it.strokes.map((s, si) => {
          const pts = [];
          for (let j = 0; j < s.p.length; j += 2) pts.push({ x: L.centerX + (s.p[j] - cx) * g, y: L.baseline + (s.p[j + 1] - it.baseline) * g, p: 0.5, t: j * 4 });
          return { id: si + 1, kind: 'pen', points: pts };
        });
        window.__traceScorer = true;
        window.__scoreTrace = [];
        const res = q.scoreWriting({ script: q.arabic, mode: 'copy', names: q.names, passScore: 60, strokes, text: word, layout: L });
        window.__traceScorer = false;
        const t = window.__scoreTrace.find((x) => x.text === word);
        const letters = word.match(/.[\u064B-\u0652\u0670]*/gu);
        const pre = letters.slice(0, -1).join('');
        const joins = /[بتثجحخسشصضطظعغفقكلمنهيئىـ]/.test(letters[letters.length - 2][0]);
        const wF = q.textWidth(word, q.arabic, L.fontSize), wP = q.textWidth(joins ? pre + '\u200D' : pre, q.arabic, L.fontSize);
        const edge = (L.centerX + wF / 2 - wP) * t.G.s + t.G.tx; // grid x where the last letter ends on the right
        const inLast = t.skelX.filter((x) => x < edge).length;
        const missLast = t.missedX.filter((x) => x < edge).length;
        const r3 = (v) => Math.round(v * 1000) / 1000;
        const F = (e) => ({ P: r3(e.P), R: r3(e.R), F: r3(e.F), score: Math.round(100 * Math.pow(e.F, 0.75)) });
        return {
          score: res.score,
          hints: res.hints,
          dots: res.dots && res.dots.ok,
          fit: { s0: r3(t.s0), k: r3(t.k), dx: r3(t.dx), dy: r3(t.dy), inkW_over_refW: r3(t.inkW / t.refW), inkH_over_refH: r3(t.inkH / t.refH) },
          best: F(t.best),
          noSearch: F(t.noSearch),
          byHeight: F(t.byHeight),
          skeleton: t.skel,
          lastLetter: { share: r3(inLast / t.skel), recall: inLast ? r3(1 - missLast / inLast) : null },
          rest: { recall: r3(1 - (t.missed - missLast) / Math.max(1, t.skel - inLast)) },
        };
      },
      [word, it, pad.W, pad.H],
    );
    logLine(out, { word, kind, ink: it.text, ...r });
    console.log(word, kind, it.text, JSON.stringify(r));
  }
logLine(out, { kind: 'end', u1: uptime() });
await browser.close();
