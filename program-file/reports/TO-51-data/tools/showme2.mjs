import { launch, shot, APP } from './lib.mjs';
import { installInk, lineInk, pen } from './pen.mjs';
import { state, click } from './walker.mjs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const { browser, page } = await launch({ w: 1368, h: 912 });
await page.goto(APP + '#/course/ak1-c1/written'); await sleep(1800);
for (let g = 0; g < 12; g++) { const st = await state(page); if (st.h[0] === 'Copy' && st.text.includes('I live in Chicago')) break; await click(page, /^Skip$/); await sleep(600); }
await installInk(page);
const P = await pen(page);
const s = await page.evaluate(() => { const r = document.querySelector('.inkpad.is-flow').getBoundingClientRect(); return { x: r.x, y: r.y, nr: Number(document.querySelector('.flow-layer').dataset.nextRight) }; });
const a = await lineInk(page, 'أنا', { rightLocal: s.nr });
await P.write(a.strokes, s.x, s.y); await sleep(4000);
const b = page.getByRole('button', { name: 'Show me this word' });
console.log('enabled', await b.isEnabled());
const bb = await b.boundingBox(); await page.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2);
for (const t of [150, 400, 800, 1300, 2000, 3000]) { await sleep(t === 150 ? 150 : 350); await shot(page, `P3-1368-showme-askun2-${t}ms`); }
await browser.close();
