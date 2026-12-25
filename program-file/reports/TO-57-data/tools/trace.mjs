// IV&V TO-56: every course word traced in place on its pad (trace mode, the pad's layout), with IV&V's own ink: the word
// (3 seeds: size 0.97 to 1.03, offset up to 0.03 em, jitter), and the word stopping one letter early, ended (drop-last)
// and with the letter before joined (cut-last), laid on the model's first letters. Scorer only (Trace has no G1).
// Usage: node trace.mjs <head|base> <WxH> <out.jsonl>
import fs0 from 'node:fs';
import { sleep } from './lib.mjs';
import { launch, padSize, APPS, append, lines, load } from './lib.mjs';
import { INK_SRC } from './myink.mjs';
const [build, size, out] = process.argv.slice(2);
const TKINDS = (process.env.TKINDS || 'right,drop-last,cut-last').split(',');
const [w, h] = size.split('x').map(Number);
const done = new Set(lines(out).filter((r) => r.w).map((r) => r.w));
const T0 = Date.now(), LIMIT = Number(process.env.LIMIT_MIN || 9) * 60e3;
const { browser, page } = await launch({ w, h });
const pad = await padSize(page, APPS[build], 'run/trace');
await page.evaluate(INK_SRC);
const course = await page.evaluate(() => window.__qalam.scopeFor([]).course);
if (!done.size) append(out, { kind: 'run', build, size, pad, at: load() });
for (let i = 0; i < course.length; i += 25) {
  while (fs0.existsSync('/tmp/to57.pause')) await sleep(3000);
  if (Date.now() - T0 > LIMIT) break;
  const batch = course.slice(i, i + 25).filter((x) => !done.has(x));
  if (!batch.length) continue;
  const res = await page.evaluate(([batch, W, H, TKINDS]) => {
    const q = window.__qalam, A = q.arabic;
    return batch.map((word) => {
      const letters = word.match(/.[\u064B-\u0652\u0670]*/gu) ?? [];
      const L = q.layoutLine(W, H, word, A);
      const list = [['right', word, 1], ['right', word, 2], ['right', word, 3]];
      if (letters.length >= 2) list.push(['drop-last', letters.slice(0, -1).join(''), 1]);
      if (letters.length >= 2 && /[بتثجحخسشصضطظعغفقكلمنهيئى]/.test(letters[letters.length - 2][0])) list.push(['cut-last', letters.slice(0, -1).join('') + '\u200D', 1]);
      const rows = list.filter(([kind]) => TKINDS.includes(kind)).map(([kind, t, s]) => {
        const ink = window.__ivv56.trace(word, t, W, H, s);
        const r = q.scoreWriting({ script: A, mode: 'trace', names: q.names, passScore: 60, strokes: ink.strokes, text: word, layout: L });
        const row = { kind, s: r.score, acc: r.score >= 60, P: Math.round(r.precision * 1000) / 1000, R: Math.round(r.recall * 1000) / 1000 };
        if (r.hints.some((x) => x.startsWith('The last letter'))) row.last = 1;
        if (!row.acc) row.hint = (r.hints[0] || '').slice(0, 60);
        return row;
      });
      return { w: word, rows };
    });
  }, [batch, pad.W, pad.H, TKINDS]);
  for (const r of res) append(out, r);
}
append(out, { kind: 'chunk', at: load(), ms: Date.now() - T0, errs: page.__errs.slice(0, 3) });
await browser.close();
