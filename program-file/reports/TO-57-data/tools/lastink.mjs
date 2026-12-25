// TO-57 B: how much ink lies over the last letter's place, and whether a miss names the last letter, for complete words,
// drop-last inks and short-middle inks (a middle letter with a tail or foot written short: myink57 shortMid), on every
// course word's own single-word pad (also drop-first and drop-mid, as IV&V's sweep makes them), at 0.7, 1 and 1.3 of the model's size, ink placed as IV&V's pad() places it.
// Usage: node lastink.mjs <head|base> <WxH> <out.jsonl> [kinds]   env: HOOK=1 (call lastLetterFit; head only), STRIDE,
// ONLY, TAILS (letters to cut, default دذرزومع), CUTS (shares of the letter's width cut from its left, default 0.35,0.6), LIMIT_MIN
// (default 9). Resumable: words already in out are skipped.
import fs from 'node:fs';
import { launch, padSize, APPS, append, lines, load, sleep } from './lib.mjs';
import { INK_SRC } from './myink57.mjs';

const [build, size, out, kindsArg] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const KINDS = (kindsArg || 'right,drop-last,short-mid').split(',');
const T0 = Date.now(), LIMIT = Number(process.env.LIMIT_MIN || 9) * 60e3;
const HOOK = process.env.HOOK === '1';
const STRIDE = Number(process.env.STRIDE || 1);
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const TAILS = process.env.TAILS || 'دذرزومع';
const CUTS = (process.env.CUTS || '0.35,0.6').split(',').map(Number);
const done = new Set(lines(out).filter((r) => r.w).map((r) => r.w));
const { browser, page } = await launch({ w, h });
const APP = process.env.APP || APPS[build];
const pad = await padSize(page, APP);
await page.evaluate(INK_SRC);
const course = await page.evaluate(() => window.__qalam.scopeFor([]).course);
if (!lines(out).some((r) => r.kind === 'run')) append(out, { kind: 'run', build, size, pad, n: course.length, kinds: KINDS, hook: HOOK, stride: STRIDE, at: load() });
let n = 0;
for (let i = 0; i < course.length; i++) {
  while (fs.existsSync('/tmp/to57.pause')) await sleep(3000);
  if (Date.now() - T0 > LIMIT) break;
  const word = course[i];
  if (done.has(word) || (ONLY && !ONLY.has(word)) || i % STRIDE !== 0) continue;
  const rows = await page.evaluate(
    ([word, KINDS, W, H, HOOK, TAILS, CUTS]) => {
      const q = window.__qalam, A = q.arabic, I = window.__ivv56;
      const letters = word.match(/.[\u064B-\u0652\u0670]*/gu) ?? [];
      const L = q.layoutLine(W, H, word, A);
      const inks = [];
      for (const kind of KINDS) {
        if (kind === 'right') inks.push({ kind, make: (k) => I.pad(word, word, W, H, k, Math.round(k * 10)) });
        if (kind === 'drop-last' && letters.length >= 2) { const t = letters.slice(0, -1).join(''); inks.push({ kind, make: (k) => I.pad(word, t, W, H, k, Math.round(k * 10)) }); }
        if (kind === 'drop-first' && letters.length >= 2) { const t = letters.slice(1).join(''); inks.push({ kind, make: (k) => I.pad(word, t, W, H, k, Math.round(k * 10)) }); }
        if (kind === 'drop-mid' && letters.length >= 3) { const t = letters.filter((_, j) => j !== Math.floor(letters.length / 2)).join(''); inks.push({ kind, make: (k) => I.pad(word, t, W, H, k, Math.round(k * 10)) }); }
        if (kind === 'short-mid')
          for (let j = 0; j < letters.length - 1; j++) {
            if (!TAILS.includes(letters[j][0])) continue;
            for (const cut of CUTS) {
              const raw = I.shortMid(word, j, cut);
              if (!raw) continue;
              inks.push({ kind, at: j, letter: letters[j][0], cut, share: Math.round(raw.cut.share * 1000) / 1000, closed: raw.cut.closed, make: (k) => I.padRaw(word, raw, W, H, k, Math.round(k * 10)) });
            }
          }
      }
      const rows = [];
      for (const ink of inks)
        for (const k of [0.7, 1, 1.3]) {
          const strokes = ink.make(k).strokes;
          const inp = { script: A, mode: 'copy', names: q.names, passScore: 60, strokes, text: word, layout: L };
          const r = q.scoreWriting(inp);
          const row = { kind: ink.kind, k, s: r.score, acc: r.score >= 60, named: r.hints.some((x) => x.startsWith('The last letter')) ? 1 : 0, hint: (r.hints[0] || '').slice(0, 60) };
          if (ink.at !== undefined) Object.assign(row, { at: ink.at, letter: ink.letter, cut: ink.cut, share: ink.share, closed: ink.closed });
          if (r.dots && !r.dots.ok) row.dots = `${r.dots.got}/${r.dots.expected}`;
          if (HOOK) {
            const f = q.lastLetterFit(inp);
            if (f) Object.assign(row, { own: Math.round(f.own * 1000) / 1000, fit: Math.round(f.fit * 1000) / 1000, sdots: f.dots ? 1 : 0, lastInk: f.lastInk === undefined ? null : Math.round(f.lastInk * 1000) / 1000, tight: f.lastInkTight === undefined ? null : Math.round(f.lastInkTight * 1000) / 1000, ...(f.pr ? { pr: f.pr.map((v) => Math.round(v * 1000) / 1000), cS: Math.round(f.lastInkS * 1000) / 1000, dev: f.dev.map((v) => Math.round(v * 1000) / 1000) } : {}), ...(f.lastInkBy ? { by: f.lastInkBy.map((v) => Math.round(v * 1000) / 1000) } : {}) });
          }
          rows.push(row);
        }
      return rows;
    },
    [word, KINDS, pad.W, pad.H, HOOK, TAILS, CUTS],
  );
  append(out, { w: word, i, rows, l1: load().l1 });
  n++;
}
append(out, { kind: 'chunk', words: n, at: load(), ms: Date.now() - T0, errs: page.__errs.slice(0, 5) });
const all = new Set(lines(out).filter((r) => r.w).map((r) => r.w));
if (course.every((wd, i) => i % STRIDE !== 0 || (ONLY && !ONLY.has(wd)) || all.has(wd))) append(out, { kind: 'complete', at: load() });
console.log(JSON.stringify({ out, words: n, done: all.size, of: course.length }));
await browser.close();
