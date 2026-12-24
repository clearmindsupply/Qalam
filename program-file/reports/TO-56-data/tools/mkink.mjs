// TO-56: learner ink for every course word, and for the same word with a letter dropped, built once and kept on disk.
// The ink is IV&V's (TO-54 round 2, ink.mjs): the README hook window.__qalam.skeletonStrokes, every body part of the
// model checked and repaired (borrowed from the hook at twice the size, its own font centreline when still missing),
// one stroke per joined group right to left, dots as taps and hamzas and madda after the body. Two settings differ:
// the hook is called once per text on a fixed 1430x1280 canvas (font 395 to 745 px, larger than every pad at every
// size tested: 1144x567, 358x406 and 856x1023, so larger than the pad as R-145 asks), and a missing part is looked
// for at twice that size only (window.__ivvS = 1, __ivvFall = [2]). The ink is stored in that canvas's pixels with
// its font size and baseline; sweep.mjs maps it onto each pad's layout.
// Kinds: right (the word), drop-last (its last letter taken off; the letter before ends the word as it would alone),
// cut-last (the same with a zero-width joiner, so the letter before keeps its joining form, as in the full word),
// drop-first, drop-mid (the letter at floor(n / 2), for words of 3 letters or more).
// Usage: QALAM_APP=... INK=/home/claude/to56-scratch/ink.jsonl node mkink.mjs [from] [to]
import fs from 'node:fs';
import { launch, openPad, uptime } from './lib.mjs';
import { INK_SRC } from './ink.mjs';

const INK = process.env.INK || '/home/claude/to56-scratch/ink.jsonl';
const from = Number(process.argv[2] || 0),
  to = Number(process.argv[3] || 1e9);
const T0 = Date.now(),
  LIMIT = Number(process.env.LIMIT_MIN || 9) * 60e3;
const have = new Set();
if (fs.existsSync(INK))
  for (const l of fs.readFileSync(INK, 'utf8').split('\n'))
    if (l)
      try {
        const r = JSON.parse(l);
        have.add(r.word + '|' + r.kind);
      } catch {}
const { browser, page } = await launch({ w: 1368, h: 912 });
await openPad(page, process.env.QALAM_APP);
await page.evaluate(INK_SRC);
const course = await page.evaluate(() => window.__qalam.scopeFor([]).course);
const JOINS_NEXT = /[بتثجحخسشصضطظعغفقكلمنهيئىـ]/;
const kinds = (word) => {
  const L = word.match(/.[\u064B-\u0652\u0670]*/gu) ?? [];
  const n = L.length;
  const out = [['right', word]];
  if (n >= 2) {
    const pre = L.slice(0, -1).join('');
    out.push(['drop-last', pre]);
    if (JOINS_NEXT.test(L[n - 2][0])) out.push(['cut-last', pre + '\u200D']);
    out.push(['drop-first', L.slice(1).join('')]);
  }
  if (n >= 3) {
    const m = Math.floor(n / 2);
    out.push(['drop-mid', [...L.slice(0, m), ...L.slice(m + 1)].join('')]);
  }
  return out;
};
let made = 0;
for (let i = from; i < Math.min(to, course.length); i++) {
  if (Date.now() - T0 > LIMIT) break;
  const word = course[i];
  for (const [kind, text] of kinds(word)) {
    if (have.has(word + '|' + kind)) continue;
    const r = await page.evaluate(
      ([text]) => {
        window.__ivvS = 1;
        window.__ivvFall = [2];
        const t0 = performance.now();
        const raw = window.__ivv.raw(text, 1430, 1280, 1);
        const ms = Math.round(performance.now() - t0);
        const ref = window.__qalam.getRefInfo(text, window.__qalam.layoutLine(1430, 1280, text, window.__qalam.arabic), window.__qalam.arabic);
        const rd = (v) => Math.round(v * 10) / 10;
        return {
          fs: rd(raw.fs),
          baseline: rd(raw.baseline),
          strokes: raw.strokes.map((s) => ({ m: s.mark ? 1 : 0, t: s.tap ? 1 : 0, p: s.pts.flatMap((q) => [rd(q.x), rd(q.y)]) })),
          rep: { ...raw.report, refDots: ref.dotCount, refMain: ref.main.length },
          ms,
        };
      },
      [text],
    );
    fs.appendFileSync(INK, JSON.stringify({ i, word, kind, text, ...r }) + '\n');
    made++;
  }
}
console.log(JSON.stringify({ made, from, to, n: course.length, end: uptime(), ms: Date.now() - T0 }));
await browser.close();
