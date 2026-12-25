// IV&V TO-56 pad sweep with IV&V's own ink (myink.mjs). Every course word on its own single-word pad, checked as the
// pad checks it: the scorer at the pad's layout (copy; recall is the same scorer), then G1 (gatePad, 4 s budget so the
// recognizer always answers) when the scorer accepts. Kinds: right (the word), drop-last (the word without its last
// letter, ended), cut-last (the same with the letter before in its joining form, ZWJ), drop-first, drop-mid (letter at
// floor(n/2)); each at 0.7, 1.0 and 1.3 of the model's size, with a seeded placement and jitter.
// Usage: node sweep.mjs <head|base> <WxH> <out.jsonl> [kinds] [from] [to]   (env LIMIT_MIN, default 9; G1=0 to skip G1)
// Resumable: words already in out are skipped. One line per word.
import fs from 'node:fs';
import { launch, padSize, APPS, append, lines, load, sleep } from './lib.mjs';
import { INK_SRC } from './myink.mjs';

const [build, size, out, kindsArg, fromA, toA] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const KINDS = (kindsArg || 'right,drop-last,cut-last,drop-first,drop-mid').split(',');
const from = Number(fromA || 0), to = Number(toA || 1e9);
const T0 = Date.now(), LIMIT = Number(process.env.LIMIT_MIN || 9) * 60e3;
const G1 = process.env.G1 !== '0';
const G1KINDS = process.env.G1KINDS ? process.env.G1KINDS.split(',') : null; // G1 only for these kinds
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const STRIDE = Number(process.env.STRIDE || 1);
const done = new Set(lines(out).filter((r) => r.w).map((r) => r.w));
const { browser, page } = await launch({ w, h });
const pad = await padSize(page, APPS[build]);
await page.evaluate(INK_SRC);
const course = await page.evaluate(() => window.__qalam.scopeFor([]).course);
if (!lines(out).some((r) => r.kind === 'run')) append(out, { kind: 'run', build, size, pad, n: course.length, kinds: KINDS, at: load() });
let n = 0;
for (let i = from; i < Math.min(to, course.length); i++) {
  // hold between words while the timing runs take the host
  while (fs.existsSync('/tmp/to57.pause')) await sleep(3000);
  if (Date.now() - T0 > LIMIT) break;
  const word = course[i];
  if (done.has(word) || (ONLY && !ONLY.has(word)) || i % STRIDE !== 0) continue;
  const res = await page.evaluate(
    async ([word, KINDS, W, H, G1, G1KINDS]) => {
      const q = window.__qalam, A = q.arabic;
      const letters = word.match(/.[\u064B-\u0652\u0670]*/gu) ?? [];
      const joins = (c) => /[بتثجحخسشصضطظعغفقكلمنهيئىـ]/.test(c);
      const texts = {
        right: word,
        'drop-last': letters.length >= 2 ? letters.slice(0, -1).join('') : null,
        'cut-last': letters.length >= 2 && joins(letters[letters.length - 2][0]) ? letters.slice(0, -1).join('') + '\u200D' : null,
        'drop-first': letters.length >= 2 ? letters.slice(1).join('') : null,
        'drop-mid': letters.length >= 3 ? letters.filter((_, j) => j !== Math.floor(letters.length / 2)).join('') : null,
      };
      const L = q.layoutLine(W, H, word, A);
      if (G1) q.wordModels(q.scopeFor([word]).lesson, L, A);
      const rows = [];
      let rep = null;
      for (const kind of KINDS) {
        const t = texts[kind];
        if (!t) continue;
        for (const k of [0.7, 1, 1.3]) {
          const ink = window.__ivv56.pad(word, t, W, H, k, Math.round(k * 10));
          if (kind === 'right') rep = ink.report;
          const t0 = performance.now();
          const r = q.scoreWriting({ script: A, mode: 'copy', names: q.names, passScore: 60, strokes: ink.strokes, text: word, layout: L });
          const ms = performance.now() - t0;
          const row = { kind, k, s: r.score, acc: r.score >= 60, P: Math.round(r.precision * 1000) / 1000, R: Math.round(r.recall * 1000) / 1000, ms: Math.round(ms) };
          if (r.dots && !r.dots.ok) row.dots = `${r.dots.got}/${r.dots.expected}`;
          if (r.hints.some((x) => x.startsWith('The last letter'))) row.last = 1;
          if (!row.acc) row.hint = (r.hints[0] || '').slice(0, 70);
          if (row.acc && G1 && (!G1KINDS || G1KINDS.includes(kind))) {
            const run = q.gatePad({ strokes: ink.strokes, accepted: [word], target: word, score: r.score, precision: r.precision, recall: r.recall, scoreMs: ms - (r.lastLetterMs || 0), acceptedAt: performance.now(), layout: L, mode: 'copy', passScore: 60, script: A, budgetMs: 4000 });
            const g = await run.result;
            row.g = g ? g.outcome : null;
            if (g && g.word) row.named = g.word;
            if (g && g.late) row.late = 1;
          }
          if (row.acc && G1 && G1KINDS && !G1KINDS.includes(kind)) row.nog1 = 1;
          row.fin = row.acc && row.g !== 'refused';
          rows.push(row);
        }
      }
      return { rows, rep };
    },
    [word, KINDS, pad.W, pad.H, G1, G1KINDS],
  );
  append(out, { w: word, i, rows: res.rows, rep: res.rep && { minCov: res.rep.minCov, repairs: res.rep.repairs.length, shortBody: res.rep.shortBody, taps: res.rep.taps, dotCount: res.rep.dotCount }, l1: load().l1 });
  n++;
}
append(out, { kind: 'chunk', from, to, words: n, at: load(), ms: Date.now() - T0, errs: page.__errs.slice(0, 5) });
const all = new Set(lines(out).filter((r) => r.w).map((r) => r.w));
if (course.every((wd, i) => i < from || i >= to || i % STRIDE !== 0 || (ONLY && !ONLY.has(wd)) || all.has(wd))) append(out, { kind: 'complete', at: load() });
console.log(JSON.stringify({ out, words: n, done: done.size + n, of: course.length }));
await browser.close();
