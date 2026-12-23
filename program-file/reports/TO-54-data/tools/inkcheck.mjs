// Compare the cold run's ink (the hook at pad size, TO-51 pen.mjs) with TO-54's (the hook at a larger size) on the sentence line pad.
// Usage: QALAM_APP=... node inkcheck.mjs <WxH> word...
import { launch } from './lib.mjs';
import { INK_SRC as NEW } from './pen.mjs';
import { INK_SRC as OLD } from './pen51.mjs';
const [w, h] = (process.argv[2] || '390x844').split('x').map(Number);
const words = process.argv.slice(3);
const { browser, page } = await launch({ w, h });
await page.goto('file://' + process.env.QALAM_APP + '#/course/ak1-c8/written');
await page.waitForSelector('.inkpad', { timeout: 10000 }).catch(() => {});
await new Promise((r) => setTimeout(r, 1500));
const r = await page.evaluate(([OLD, NEW, words]) => {
  eval(OLD); const oldMk = window.__mk; delete window.__mk; eval(NEW); const newMk = window.__mk;
  const pad = document.querySelector('.inkpad.is-flow') || document.querySelector('.inkpad');
  const rc = pad.getBoundingClientRect();
  return { W: rc.width, H: rc.height, rows: words.map((wd) => { const a = oldMk(wd, rc.width, rc.height); const b = newMk(wd, rc.width, rc.height); const fsP = window.__qalam.layoutLine(rc.width, rc.height, wd, window.__qalam.arabic).fontSize; return { wd, fsPad: Math.round(fsP), added: b.added, old: a.strokes.map((s) => (s.mark ? 'm' : 'b') + s.points.length).join(' '), neu: b.strokes.map((s) => (s.mark ? 'm' : 'b') + s.points.length).join(' '), sc: b.sc, missing: b.missing }; }) };
}, [OLD, NEW, words]);
console.log(JSON.stringify(r, null, 0).replace(/},{/g, '},\n{'));
await browser.close();
