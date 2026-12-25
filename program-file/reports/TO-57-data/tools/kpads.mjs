// IV&V TO-56: TO-54's K pads (the 18 single-word Copy pads that take another answer, reports/TO-54-data/tools/k-items.json)
// checked as WritingExercise.check does: every accepted text scored at its layout on the pad, the best kept (a pass first,
// then the higher score), then G1 with the accepted texts (4 s budget). IV&V's own ink of each accepted text (right), and
// of each text without its last letter, ended (drop-last) and with the letter before joined (cut-last); 0.7, 1, 1.3.
// Usage: node kpads.mjs <head|base> <WxH> <out.jsonl>
import fs from 'node:fs';
import fs0 from 'node:fs';
import { sleep } from './lib.mjs';
import { launch, padSize, APPS, append, load } from './lib.mjs';
import { INK_SRC } from './myink.mjs';
const [build, size, out] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const items = JSON.parse(fs.readFileSync('/home/claude/qalam/program-file/reports/TO-54-data/tools/k-items.json', 'utf8')).filter((x) => x.mode === 'copy');
const { browser, page } = await launch({ w, h });
const pad = await padSize(page, APPS[build]);
await page.evaluate(INK_SRC);
append(out, { kind: 'run', build, size, pad, items: items.length, at: load() });
for (const it of items) {
  while (fs0.existsSync('/tmp/to57.pause')) await sleep(3000);
  const rows = await page.evaluate(
    async ([texts, W, H]) => {
      const q = window.__qalam, A = q.arabic;
      const own = texts[0];
      const L1 = q.layoutLine(W, H, own, A);
      q.wordModels(q.scopeFor(texts).lesson, L1, A);
      const rows = [];
      for (const t of texts) {
        const letters = t.match(/.[\u064B-\u0652\u0670]*/gu) ?? [];
        const kinds = { right: t, 'drop-last': letters.slice(0, -1).join('') };
        if (/[بتثجحخسشصضطظعغفقكلمنهيئى]/.test(letters[letters.length - 2][0])) kinds['cut-last'] = letters.slice(0, -1).join('') + '\u200D';
        for (const [kind, ink0] of Object.entries(kinds))
          for (const k of [0.7, 1, 1.3]) {
            // ink of the text drawn at the size of its own model on this pad (the pad shows the item's own word)
            const ink = window.__ivv56.pad(own, ink0, W, H, k * (q.layoutLine(W, H, t, A).fontSize / L1.fontSize), Math.round(k * 10));
            let best = null, bestMs = 0;
            for (const tg of texts) {
              const tl = tg === own ? L1 : q.layoutLine(W, H, tg, A);
              const t0 = performance.now();
              const r = q.scoreWriting({ script: A, mode: 'copy', names: q.names, passScore: 60, strokes: ink.strokes, text: tg, layout: tl });
              const ms = performance.now() - t0 - (r.lastLetterMs || 0);
              const ok = r.score >= 60;
              if (!best || Number(ok) > Number(best.ok) || (ok === best.ok && r.score > best.r.score)) { best = { tg, r, ok }; bestMs = ms; }
            }
            const row = { text: t, kind, k, as: best.tg, s: best.r.score, acc: best.ok };
            if (best.r.hints.some((x) => x.startsWith('The last letter'))) row.last = 1;
            if (best.ok) {
              const g = await q.gatePad({ strokes: ink.strokes, accepted: texts, target: best.tg, score: best.r.score, precision: best.r.precision, recall: best.r.recall, scoreMs: bestMs, acceptedAt: performance.now(), layout: L1, mode: 'copy', passScore: 60, script: A, budgetMs: 4000 }).result;
              row.g = g ? g.outcome : null;
              if (g && g.word) row.named = g.word;
            }
            row.fin = row.acc && row.g !== 'refused';
            rows.push(row);
          }
      }
      return rows;
    },
    [it.texts, pad.W, pad.H],
  );
  append(out, { item: `${it.lesson}/${it.part}#${it.at}`, texts: it.texts, rows, l1: load().l1 });
}
append(out, { kind: 'end', at: load(), errs: page.__errs.slice(0, 3) });
await browser.close();
