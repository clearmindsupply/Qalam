// TO-57 A: every course word's model at its pad layout against the font at a large size and against the
// ScriptConfig's letterDots: dot count, dot pieces and body pieces. A difference means the pad model holds a part,
// or a dot, that the font does not draw (or lacks one it draws). Usage: node modelsweep.mjs <app> <WxH> <out.jsonl> [line]
// With 'line', each word is laid out as the sentence line lays it out at that viewport (inPadSlot at the line's F).
import fs from 'node:fs';
import { launch, padSize, load } from './lib.mjs';
const [app, size, out, mode] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const { browser, page } = await launch({ w, h });
const pad = await padSize(page, app);
const res = await page.evaluate(([W, H, line, vw]) => {
  const q = window.__qalam, A = q.arabic;
  const course = q.scopeFor([]).course;
  const textDots = (t) => [...t].reduce((a, ch) => a + (A.letterDots[ch] ? A.letterDots[ch][0] : 0), 0);
  const marks = (t) => (t.match(/[\u064B-\u0652\u0670]/g) || []).length;
  const rows = [];
  for (const wd of course) {
    let L = q.layoutLine(W, H, wd, A);
    if (line) { const FL = q.flow.flowLine(vw - 32, vw <= 760, A); L = q.flow.inPadSlot(FL, FL.firstRight, wd, A); }
    const ref = q.getRefInfo(wd, L, A);
    const big = 600;
    const Wb = Math.ceil(q.textWidth(wd, A, big) * 1.3) + 124, Hb = Math.ceil(big * 2.2);
    const Lb = { ...q.layoutLine(Wb, Hb, wd, A), fontSize: big, baseline: Math.round(Hb * 0.62), centerX: Wb / 2 };
    const rb = q.getRefInfo(wd, Lb, A);
    const small = (r, LL) => r.main.filter((c) => Math.hypot(c.box.x1 - c.box.x0, c.box.y1 - c.box.y0) < 0.4 * LL.fontSize).length;
    rows.push({ w: wd, fs: +L.fontSize.toFixed(1), dc: ref.dotCount, dp: ref.dots.length, mp: ref.main.length, sm: small(ref, L),
      bdc: rb.dotCount, bdp: rb.dots.length, bmp: rb.main.length, bsm: small(rb, Lb), td: textDots(wd), hk: marks(wd) });
  }
  return { n: course.length, rows };
}, [pad.W, pad.H, mode === 'line', w]);
fs.writeFileSync(out, res.rows.map((r) => JSON.stringify(r)).join('\n') + '\n');
const diff = res.rows.filter((r) => r.dc !== r.td || r.dc !== r.bdc || r.mp !== r.bmp);
console.log(JSON.stringify({ size, pad, n: res.n, at: load(), dcVsText: res.rows.filter((r) => r.dc !== r.td).length, dcVsBig: res.rows.filter((r) => r.dc !== r.bdc).length, bigVsText: res.rows.filter((r) => r.bdc !== r.td).length, mainVsBig: res.rows.filter((r) => r.mp !== r.bmp).length, harakat: res.rows.filter((r) => r.hk).length }));
for (const r of diff.slice(0, 60)) console.log(JSON.stringify(r));
await browser.close();
