// TO-56 item C: every course word on its own single-word pad, as the pad checks it (the scorer at the pad's layout,
// then G1 with the lesson scope's models built), with the ink mkink.mjs made: the word itself (right), and the word
// with its last letter dropped (drop-last; cut-last keeps the joining form), its first letter dropped (drop-first)
// and a middle letter dropped (drop-mid). Each ink at 0.7, 1.0 and 1.3 of the model's size, scaled about the
// layout's centre and baseline, with 0.3 px of noise (IV&V's pad mapping). Ink that the scorer accepts is also scored
// against the word without its last letter (pre, and prej with the letter before in its joining form), to see where the last-letter check stands, and then gated (G1, a
// 4 s budget so the recognizer always answers, as TO-54 item F did).
// One line per word: { w, i, rows: [...] }; words already in the file are skipped (resume after a host restart).
// Usage: QALAM_APP=<dist> node sweep.mjs <WxH> <out.jsonl> [from] [to]
import fs from 'node:fs';
import { launch, openPad, uptime, logLine, readLines } from './lib.mjs';

const [w, h] = process.argv[2].split('x').map(Number);
const out = process.argv[3];
const from = Number(process.argv[4] || 0),
  to = Number(process.argv[5] || 1e9);
const T0 = Date.now(),
  LIMIT = Number(process.env.LIMIT_MIN || 9) * 60e3;
const INK = process.env.INK || '/home/claude/to56-scratch/ink.jsonl';
const NOPRE = !!process.env.NOPRE;
const KS = (process.env.KS || '0.7,1,1.3').split(',').map(Number); // widths
const NOLLJ = !!process.env.NOLLJ; // skip llj (the joining form's numbers), which the check does not use outside trace
const KINDS = (process.env.KINDS || 'right,drop-last,cut-last,drop-first,drop-mid').split(',');
const done = new Set(readLines(out).filter((r) => r.w).map((r) => r.w));
const ink = new Map();
for (const l of fs.readFileSync(INK, 'utf8').split('\n')) {
  if (!l) continue;
  const r = JSON.parse(l);
  if (!ink.has(r.word)) ink.set(r.word, {});
  ink.get(r.word)[r.kind] = r;
}
const { browser, page } = await launch({ w, h });
const pad = await openPad(page, process.env.QALAM_APP);
const course = await page.evaluate(() => window.__qalam.scopeFor([]).course);
if (!readLines(out).some((r) => r.kind === 'run')) logLine(out, { kind: 'run', w, h, pad, app: process.env.QALAM_APP, n: course.length, u0: uptime() });
let n = 0;
for (let i = from; i < Math.min(to, course.length); i++) {
  if (Date.now() - T0 > LIMIT) break;
  const word = course[i];
  if (done.has(word)) continue;
  // ONLY2: only words of two letters (after ba785fd, which changes the check for them alone)
  if (process.env.ONLY2 && (word.match(/.[\u064B-\u0652\u0670]*/gu) ?? []).length !== 2) continue;
  const inks = ink.get(word);
  if (!inks || !inks.right) continue;
  const list = KINDS.filter((k) => inks[k]).map((k) => inks[k]);
  const rows = await page.evaluate(
    async ([word, list, W, H, NOPRE, NOLLJ, KS]) => {
      const q = window.__qalam;
      const L = q.layoutLine(W, H, word, q.arabic);
      q.wordModels(q.scopeFor([word]).lesson, L, q.arabic);
      const letters = word.match(/.[\u064B-\u0652\u0670]*/gu) ?? [];
      const pre = letters.length >= 2 ? letters.slice(0, -1).join('') : null;
      const PL = pre && q.layoutLine(W, H, pre, q.arabic);
      // the same with the letter before keeping its joining form (a zero-width joiner), when it joins the next
      const prej = pre && /[بتثجحخسشصضطظعغفقكلمنهيئىـ]/.test(letters[letters.length - 2][0]) ? pre + '\u200D' : null;
      const PJ = prej && q.layoutLine(W, H, prej, q.arabic);
      const r3 = (v) => Math.round(v * 1000) / 1000;
      const rows = [];
      for (const it of list)
        for (const k of KS) {
          // the ink on this pad: IV&V's pad mapping, seeded per word, kind and size
          let seed = 7 + word.length * 131 + it.kind.length * 17 + Math.round(k * 10);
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
          const t0 = performance.now();
          const r = q.scoreWriting({ script: q.arabic, mode: 'copy', names: q.names, passScore: 60, strokes, text: word, layout: L });
          const ms = performance.now() - t0;
          const row = { kind: it.kind, ink: it.text, k, s: r.score, P: r3(r.precision), R: r3(r.recall), dots: r.dots ? r.dots.ok : null, acc: r.score >= 60, ms: Math.round(ms) };
          const last = r.hints.find((x) => x.startsWith('The last letter'));
          if (last) row.last = last;
          if (r.score < 60 && !last) row.hint = r.hints[0] || null;
          // where the last-letter check stands. On a build with the check (window.__qalam.lastLetterFit): its own
          // numbers, against the word without its last letter (ll) and with the letter before in its joining form
          // (llj). On a build without it, unless NOPRE: the scores against those two texts (pre, prej).
          const r4 = (v) => Math.round(v * 10000) / 10000;
          if (pre && (row.acc || last) && q.lastLetterFit) {
            const inp = { script: q.arabic, mode: 'copy', names: q.names, passScore: 60, strokes, text: word, layout: L };
            const a = q.lastLetterFit(inp);
            row.ll = { own: r4(a.own), fit: r4(a.fit), dots: a.dots };
            if (prej && !NOLLJ) {
              const b = q.lastLetterFit(inp, prej);
              row.llj = { own: r4(b.own), fit: r4(b.fit), dots: b.dots };
            }
          } else if (pre && (row.acc || last) && !NOPRE) {
            const p = q.scoreWriting({ script: q.arabic, mode: 'copy', names: q.names, passScore: 60, strokes, text: pre, layout: PL });
            row.pre = { s: p.score, P: r3(p.precision), R: r3(p.recall), dots: p.dots ? p.dots.ok : null };
            if (prej) {
              const j = q.scoreWriting({ script: q.arabic, mode: 'copy', names: q.names, passScore: 60, strokes, text: prej, layout: PJ });
              row.prej = { s: j.score, P: r3(j.precision), R: r3(j.recall), dots: j.dots ? j.dots.ok : null };
            }
          }
          if (row.acc) {
            const run = q.gatePad({ strokes, accepted: [word], target: word, score: r.score, precision: r.precision, recall: r.recall, scoreMs: ms, acceptedAt: performance.now(), layout: L, mode: 'copy', passScore: 60, script: q.arabic, budgetMs: 4000 });
            const gr = await run.result;
            row.gate = gr ? gr.outcome : null;
            if (gr && gr.word) row.named = gr.word;
            if (gr && gr.late) row.late = true;
          }
          row.fin = row.acc && row.gate !== 'refused';
          rows.push(row);
        }
      return rows;
    },
    [word, list, pad.W, pad.H, NOPRE, NOLLJ, KS],
  );
  logLine(out, { w: word, i, rows, rep: inks.right.rep, l1: uptime().load1 });
  n++;
}
logLine(out, { kind: 'chunk', from, to, words: n, u1: uptime(), ms: Date.now() - T0, errs: page.__log.slice(0, 5) });
console.log(JSON.stringify({ out, words: n, done: done.size + n, of: course.length }));
await browser.close();
