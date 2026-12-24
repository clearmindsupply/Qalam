// TO-56 item A: draw ink from the ink cache over the model mapped onto it (the scorer's refToInk), for the word and for a
// shorter text, with score, precision and recall. Usage: QALAM_APP=<dist> node look.mjs <word> <kind> <shorter> <out.png>
import fs from 'node:fs';
import { launch, openPad } from './lib.mjs';
const [word, kind, pre] = process.argv.slice(2);
const INK = '/home/claude/to56-scratch/ink.jsonl';
let it = null;
for (const l of fs.readFileSync(INK, 'utf8').split('\n')) { if (!l) continue; const r = JSON.parse(l); if (r.word === word && r.kind === kind) it = r; }
const { browser, page } = await launch({ w: 1368, h: 912 });
const pad = await openPad(page, process.env.QALAM_APP);
const url = await page.evaluate(([word, it, pre, W, H]) => {
  const q = window.__qalam;
  const L = q.layoutLine(W, H, word, q.arabic);
  const g = L.fontSize / it.fs;
  let x0 = 1e9, x1 = -1e9;
  for (const s of it.strokes) for (let j = 0; j < s.p.length; j += 2) { x0 = Math.min(x0, s.p[j]); x1 = Math.max(x1, s.p[j]); }
  const cx = (x0 + x1) / 2;
  const strokes = it.strokes.map((s, si) => { const pts = []; for (let j = 0; j < s.p.length; j += 2) pts.push({ x: L.centerX + (s.p[j] - cx) * g, y: L.baseline + (s.p[j + 1] - it.baseline) * g, p: 0.5, t: j }); return { id: si + 1, kind: 'pen', points: pts }; });
  const c = document.createElement('canvas'); c.width = W; c.height = H * 2; const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, 2 * H);
  const r1 = q.scoreWriting({ script: q.arabic, mode: 'copy', passScore: 60, strokes, text: word, layout: L });
  const PL = q.layoutLine(W, H, pre, q.arabic);
  const r2 = q.scoreWriting({ script: q.arabic, mode: 'copy', passScore: 60, strokes, text: pre, layout: PL });
  for (const [r, text, LL, oy] of [[r1, word, L, 0], [r2, pre, PL, H]]) {
    ctx.save(); ctx.translate(0, oy);
    ctx.fillStyle = 'rgba(0,160,0,0.35)'; ctx.font = `${LL.fontSize}px "${q.arabic.font}"`; ctx.textAlign = 'center'; ctx.direction = 'rtl';
    // model mapped onto the ink with refToInk
    const T = r.refToInk; ctx.save(); ctx.setTransform(T.s, 0, 0, T.s, T.tx, T.ty + oy); ctx.fillText(text, LL.centerX, LL.baseline); ctx.restore();
    ctx.strokeStyle = '#c00'; ctx.lineWidth = 3;
    for (const s of strokes) { ctx.beginPath(); s.points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke(); }
    ctx.fillStyle = '#000'; ctx.font = '20px sans-serif'; ctx.direction = 'ltr'; ctx.textAlign = 'left'; ctx.fillText(`${text}: score ${r.score} P ${r.precision.toFixed(3)} R ${r.recall.toFixed(3)}`, 20, 30);
    ctx.restore();
  }
  return c.toDataURL('image/png');
}, [word, it, pre, pad.W, pad.H]);
fs.writeFileSync(process.argv[5], Buffer.from(url.split(',')[1], 'base64'));
await browser.close();
