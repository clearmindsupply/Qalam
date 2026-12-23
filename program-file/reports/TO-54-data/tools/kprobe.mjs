// TO-54 item K: scores of probe inks on a single word's pad against each accepted text, as the pad's check scores them.
// Ink: the README hook at the pad's size, with every part present (pen.mjs __mk, larger size for missing parts), at k = 1.
// Usage: QALAM_APP=... node kprobe.mjs <WxH> <target> <other> <ink>...
import { launch } from './lib.mjs';
import { INK_SRC } from './pen.mjs';
const [w, h] = process.argv[2].split('x').map(Number);
const [target, other, ...inks] = process.argv.slice(3);
const { browser, page } = await launch({ w, h });
await page.goto('file://' + process.env.QALAM_APP + '#/run/copy');
await page.waitForSelector('.inkpad', { timeout: 10000 });
await new Promise((r) => setTimeout(r, 1200));
const out = await page.evaluate(([SRC, target, other, inks]) => {
  eval(SRC);
  const q = window.__qalam;
  const pad = [...document.querySelectorAll('.inkpad')].find((e) => e.getBoundingClientRect().width > 0);
  const r = pad.getBoundingClientRect();
  const L = q.layoutLine(r.width, r.height, target, q.arabic);
  return inks.map((ink) => {
    const m = window.__mk(ink, r.width, r.height, { s: 5 });
    // as the pad lays out the word it shows: move the ink's layout onto the target's
    const Li = m.layout;
    const g = L.fontSize / Li.fontSize;
    const strokes = m.strokes.map((s) => ({ ...s, points: s.points.map((p) => ({ ...p, x: L.centerX + (p.x - Li.centerX) * g, y: L.baseline + (p.y - Li.baseline) * g })) }));
    const sc = (t) => { const res = q.scoreWriting({ script: q.arabic, mode: 'copy', names: q.names, passScore: 60, strokes, text: t, layout: t === target ? L : q.layoutLine(r.width, r.height, t, q.arabic) }); return res ? res.score : null; };
    return { ink, missing: m.missing, [target]: sc(target), [other]: sc(other) };
  });
}, [INK_SRC, target, other, inks]);
console.log(JSON.stringify(out));
await browser.close();
