// TO-57 B: score a list of inks (word, kind, at, cut, k) on a build at a size, as lastink.mjs makes them, and report the
// score, whether the miss names the last letter, and lastLetterFit. Usage: node recheck.mjs <app> <WxH> <list.json>
import fs from 'node:fs';
import { launch, padSize } from './lib.mjs';
import { INK_SRC } from './myink57.mjs';
const [app, size, listF] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const list = JSON.parse(fs.readFileSync(listF, 'utf8'));
const { browser, page } = await launch({ w, h });
const pad = await padSize(page, app);
await page.evaluate(INK_SRC);
const out = await page.evaluate(([list, W, H]) => {
  const q = window.__qalam, A = q.arabic, I = window.__ivv56;
  return list.map(([word, kind, at, cut, k]) => {
    const letters = word.match(/.[\u064B-\u0652\u0670]*/gu) ?? [];
    const ink = kind === 'drop-last' ? I.pad(word, letters.slice(0, -1).join(''), W, H, k, Math.round(k * 10)) : kind === 'right' ? I.pad(word, word, W, H, k, Math.round(k * 10)) : I.padRaw(word, I.shortMid(word, at, cut), W, H, k, Math.round(k * 10));
    const inp = { script: A, mode: 'copy', names: q.names, passScore: 60, strokes: ink.strokes, text: word, layout: q.layoutLine(W, H, word, A) };
    const r = q.scoreWriting(inp); const f = q.lastLetterFit(inp);
    return [word, kind, at, cut, k, r.score, r.hints.some((x) => x.startsWith('The last letter')) ? 1 : 0, +f.fit.toFixed(3), +f.lastInk.toFixed(2)];
  });
}, [list, pad.W, pad.H]);
for (const r of out) console.log(JSON.stringify(r));
await browser.close();
