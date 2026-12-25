// TO-57 A: on a build, every course word's model at each pad size and on the sentence line at four sub-pixel slot
// positions: does the model's count of dot pieces (dotsIn over ref.dots) equal the letters' dots, and does dotCount?
// Reports each word and place where either differs. Usage: node settlesweep.mjs <app> <out.json>
import fs from 'node:fs';
import { launch, padSize, load } from './lib.mjs';
const [app, out] = process.argv.slice(2);
const res = { at: load(), app, places: {} };
for (const [w, h] of [[390, 844], [1368, 912], [912, 1368]]) {
  const { browser, page } = await launch({ w, h });
  const pad = await padSize(page, app);
  const r = await page.evaluate(([W, H, vw]) => {
    const q = window.__qalam, A = q.arabic;
    const course = q.scopeFor([]).course;
    const letters = (t) => [...t].reduce((a, ch) => a + (A.letterDots[ch] ? A.letterDots[ch][0] : 0), 0);
    const narrow = vw <= 760; const FL = q.flow.flowLine(narrow ? 358 : W, narrow, A);
    const places = { pad: (wd) => q.layoutLine(W, H, wd, A) };
    for (const off of [0, 0.25, 0.5, 0.75]) places[`line+${off}`] = (wd) => q.flow.inPadSlot(FL, 200 + off, wd, A);
    const out = {};
    for (const [name, lay] of Object.entries(places)) {
      const bad = [];
      for (const wd of course) {
        const L = lay(wd); const ref = q.getRefInfo(wd, L, A);
        const unit = ref.dots.length ? q.singleDotArea ? 0 : 0 : 0;
        const pieces = ref.dots.reduce((a, c) => a + (c.box.x1 - c.box.x0 > 1.6 * (c.box.y1 - c.box.y0) ? 2 : 1), 0);
        const want = letters(wd);
        if (ref.dotCount !== want || pieces > want + 0 || pieces < want - 1) bad.push([wd, Math.round(L.fontSize), ref.dotCount, ref.dots.length, pieces, want]);
      }
      out[name] = { n: course.length, F: Math.round(lay('ب').fontSize), bad };
    }
    return out;
  }, [pad.W, pad.H, w]);
  res.places[`${w}x${h}`] = r;
  await browser.close();
}
fs.writeFileSync(out, JSON.stringify(res, null, 1));
for (const [sz, r] of Object.entries(res.places)) for (const [p, v] of Object.entries(r)) console.log(sz, p, 'words', v.n, 'differ', v.bad.length, JSON.stringify(v.bad.slice(0, 8)));
