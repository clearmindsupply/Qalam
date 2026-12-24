// TO-56 item A, first look: score full and last-letter-dropped ink of a few words against the full word and against
// the word without its last letter, with precision, recall and time per call. Usage:
//   QALAM_APP=/tmp/to56/base/index.html node explore.mjs 1368x912 word1 word2 ...
import { launch, openPad } from './lib.mjs';
import { INK_SRC } from './ink.mjs';
const [w, h] = process.argv[2].split('x').map(Number);
const words = process.argv.slice(3);
const { browser, page } = await launch({ w, h });
const pad = await openPad(page, process.env.QALAM_APP);
await page.evaluate(INK_SRC);
const out = await page.evaluate(
  ([words, W, H]) => {
    const q = window.__qalam;
    const marks = /[\u064B-\u065F\u0670]+$/;
    const drop = (t) => [...t].slice(0, -1).join('').replace(marks, '');
    const res = [];
    for (const word of words) {
      const L = q.layoutLine(W, H, word, q.arabic);
      for (const [kind, inkText] of [
        ['full', word],
        ['dropped', drop(word)],
      ])
        for (const k of [0.7, 1, 1.3]) {
          const ink = window.__ivv.pad(inkText, W, H, k, 1);
          const strokes = ink.strokes.map((s, i) => ({ id: i + 1, kind: 'pen', points: s.pts.map((p, j) => ({ x: p.x, y: p.y, p: 0.5, t: j * 4 })) }));
          const row = { word, kind, ink: inkText, k };
          for (const [lab, text] of [
            ['full', word],
            ['pre', drop(word)],
          ]) {
            const tl = q.layoutLine(W, H, text, q.arabic);
            const t0 = performance.now();
            const r = q.scoreWriting({ script: q.arabic, mode: 'copy', names: q.names, passScore: 60, strokes, text, layout: tl });
            row[lab] = { s: r.score, P: +r.precision.toFixed(3), R: +r.recall.toFixed(3), ms: Math.round(performance.now() - t0), dots: r.dots && r.dots.ok, nMiss: r.missed.length };
          }
          res.push(row);
        }
    }
    return res;
  },
  [words, pad.W, pad.H],
);
console.log(JSON.stringify(pad));
for (const r of out) console.log(JSON.stringify(r));
await browser.close();
