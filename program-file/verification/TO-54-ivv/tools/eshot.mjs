import { launch, penOf, lineState, clickBtn, setSettings, sleep } from './lib.mjs';
import { INK_SRC } from './ink.mjs';
const { browser, page } = await launch({ w: 1368, h: 912 });
const APP = 'file:///tmp/ivv54apps/head.html';
await setSettings(page, APP, 'Normal', true);
await page.goto(APP + '#/course/ak1-c8/written'); await sleep(1500);
for (let i = 0; i < 12; i++) { const s = await lineState(page); if (s.flow && s.h.includes('Copy') && s.words.map((w) => w.w).join(' ').includes('تخرجت')) break; if (!(await clickBtn(page, /^Skip$/))) await clickBtn(page, /^Continue$/); await sleep(700); }
await page.evaluate(INK_SRC);
const st = await lineState(page);
const ink = await page.evaluate(([W, H, F, b, R]) => window.__ivv.line('تخرجت', W, H, F, b, R, 1, 3), [st.W, st.H, Number(st.fl.f), Number(st.fl.baseline), Number(st.fl.nextRight)]);
const P = await penOf(page);
await P.write(ink.strokes.filter((s) => !s.mark), st.x, st.y);
await sleep(1300);
const s2 = await lineState(page);
console.log(JSON.stringify({ cue: s2.cue, note: s2.note }));
await page.screenshot({ path: process.argv[2], type: 'jpeg', quality: 55, clip: { x: 0, y: 150, width: 1368, height: 762 } });
await browser.close();
