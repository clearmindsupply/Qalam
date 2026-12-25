import { launch, padSize, APPS, load } from './lib.mjs';
import { INK_SRC } from './myink.mjs';
const out = {};
for (const [w, h] of [[1368, 912], [390, 844], [912, 1368]]) {
  const { browser, page } = await launch({ w, h });
  const pc = await padSize(page, APPS.head, 'run/copy');
  const pt = await padSize(page, APPS.head, 'run/trace');
  await page.evaluate(INK_SRC);
  const r = await page.evaluate(([W, H]) => {
    const q = window.__qalam; const course = q.scopeFor([]).course;
    let mx = 0, mw = ''; for (const wd of course) { const f = q.layoutLine(W, H, wd, q.arabic).fontSize; if (f > mx) { mx = f; mw = wd; } }
    const t0 = performance.now();
    const samples = ['هذا', 'أصبح', 'ماذا', 'آدم', 'أمريكية', 'قد', 'لا', 'إذا', 'المدارس', 'شيء'].map((wd) => { const b = window.__ivv56.build(wd); return { wd, fs: Math.round(b.fs), sw: Math.round(b.sw), n: b.strokes.length, ...b.report, repairs: b.report.repairs.length }; });
    return { n: course.length, maxPadFs: Math.round(mx), maxWord: mw, ms: Math.round(performance.now() - t0), samples, multi: course.filter((x) => /\s/.test(x)).length };
  }, [pc.W, pc.H]);
  out[`${w}x${h}`] = { pc, pt, ...r };
  await browser.close();
}
console.log(JSON.stringify(out, null, 1));
console.log(JSON.stringify(load()));
