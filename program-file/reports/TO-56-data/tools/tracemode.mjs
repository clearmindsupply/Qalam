// TO-56: Trace, which the last-letter check leaves out. Every course word's ink (mkink.mjs) written on the model in
// place, as a Trace pad compares it: the whole word (right), and the word without its last letter written on the
// model's first letters, right edge on the model's right edge, in its own final form (drop-last) and keeping the joining
// form (cut-last). Scorer only, trace mode, at the pad's layout. Usage: QALAM_APP=<dist> node tracemode.mjs <WxH> <out>
import fs from 'node:fs';
import { launch, openPad, uptime, logLine } from './lib.mjs';
const [w, h] = process.argv[2].split('x').map(Number);
const out = process.argv[3];
const INK = process.env.INK || '/home/claude/to56-scratch/ink.jsonl';
const ink = new Map();
for (const l of fs.readFileSync(INK, 'utf8').split('\n')) {
  if (!l) continue;
  const r = JSON.parse(l);
  if (!ink.has(r.word)) ink.set(r.word, {});
  ink.get(r.word)[r.kind] = r;
}
const { browser, page } = await launch({ w, h });
const pad = await openPad(page, process.env.QALAM_APP);
logLine(out, { kind: 'run', w, h, pad, app: process.env.QALAM_APP, u0: uptime() });
const words = [...ink.keys()];
for (let i = 0; i < words.length; i += 40) {
  const batch = words.slice(i, i + 40).map((wd) => [wd, ['right', 'drop-last', 'cut-last'].map((k) => ink.get(wd)[k]).filter(Boolean)]);
  const res = await page.evaluate(
    ([batch, W, H]) => {
      const q = window.__qalam;
      const cx0 = q.layoutLine(1430, 1280, 'ب', q.arabic).centerX;
      const out = [];
      for (const [word, list] of batch) {
        const L = q.layoutLine(W, H, word, q.arabic);
        const wF = q.textWidth(word, q.arabic, L.fontSize);
        for (const it of list) {
          const g = L.fontSize / it.fs;
          const shift = it.kind === 'right' ? 0 : (wF - q.textWidth(it.text, q.arabic, L.fontSize)) / 2;
          const strokes = it.strokes.map((s, si) => {
            const pts = [];
            for (let j = 0; j < s.p.length; j += 2) pts.push({ x: L.centerX + (s.p[j] - cx0) * g + shift, y: L.baseline + (s.p[j + 1] - it.baseline) * g, p: 0.5, t: j * 4 });
            return { id: si + 1, kind: 'pen', points: pts };
          });
          const r = q.scoreWriting({ script: q.arabic, mode: 'trace', names: q.names, passScore: 60, strokes, text: word, layout: L });
          const row = { w: word, kind: it.kind, ink: it.text, s: r.score, P: Math.round(r.precision * 1000) / 1000, R: Math.round(r.recall * 1000) / 1000, acc: r.score >= 60 };
          // on a build with the check, its numbers for the whole word's trace (gap = shorter fit minus the word's)
          if (q.lastLetterFit && it.kind === 'right' && r.score >= 60) {
            const inp = { script: q.arabic, mode: 'trace', names: q.names, passScore: 60, strokes, text: word, layout: L };
            const letters = word.match(/.[\u064B-\u0652\u0670]*/gu) ?? [];
            if (letters.length >= 2) {
              const pre = letters.slice(0, -1).join('');
              for (const [key, sh] of [['la', pre], ['lj', /[بتثجحخسشصضطظعغفقكلمنهيئىـ]/.test(letters[letters.length - 2][0]) ? pre + '\u200D' : null]]) {
                if (!sh) continue;
                const f = q.lastLetterFit(inp, sh);
                row[key] = { gap: Math.round((f.fit - f.own) * 10000) / 10000, dots: f.dots };
              }
            }
          }
          out.push(row);
        }
      }
      return out;
    },
    [batch, pad.W, pad.H],
  );
  for (const r of res) logLine(out, r);
}
logLine(out, { kind: 'end', u1: uptime() });
await browser.close();
