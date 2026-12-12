// IV&V TO-30D: open each mockup page at its size in the system Chrome, record console messages,
// page errors, failed or network requests, sideways scroll, fonts, and screenshot to compare with the PNG.
import { createRequire } from 'node:module';
const require = createRequire('/home/claude/qalam/package.json');
const { chromium } = require('playwright-core');
import { readdirSync } from 'node:fs';
const DIR = '/home/claude/qalam/program-file/baseline/flow';
const OUT = '/tmp/ivv30r2/shots';
const pages = readdirSync(DIR).filter((f) => /^0\d-.*\.html$/.test(f)).sort();
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--force-color-profile=srgb'] });
const results = [];
for (const f of pages) {
  const narrow = f.includes('-390');
  const viewport = narrow ? { width: 390, height: 844 } : { width: 1368, height: 912 };
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const msgs = [], errors = [], reqs = [], failed = [];
  page.on('console', (m) => msgs.push(`${m.type()}: ${m.text()}`));
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('request', (r) => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:')) reqs.push(r.url()); });
  page.on('requestfailed', (r) => failed.push(r.url()));
  await page.goto('file://' + DIR + '/' + f);
  await page.waitForTimeout(1200);
  const m = await page.evaluate(() => {
    const se = document.scrollingElement;
    const box = (sel) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; };
    return {
      sideScroll: se.scrollWidth > se.clientWidth,
      scrollW: se.scrollWidth, clientW: se.clientWidth,
      vScroll: se.scrollHeight > se.clientHeight,
      naskh: document.fonts.check('40px "Qalam Naskh"', 'مرحبا'),
      rounded: document.fonts.check('800 16px "Qalam Rounded"', 'Done'),
      head: box('.write-head'), answer: box('.answer'), pad: box('.pad'), tools: box('.pad-tools'), bar: box('.checkbar'),
      wbOverflow: (() => { const w = document.querySelector('.write-body'); return w ? w.scrollHeight > w.clientHeight + 1 : null; })(),
      emdash: document.body.innerText.includes('—'),
      text: document.querySelector('.checkbar')?.innerText.replace(/\s+/g, ' ').trim(),
      hint: document.querySelector('.hint-line')?.innerText,
      flowSet: document.querySelectorAll('.flow-set').length,
      layer: !!document.querySelector('.flow-layer'),
      hasFlow: !!document.querySelector('.write-body.has-flow'),
    };
  });
  await page.screenshot({ path: `${OUT}/${f.replace('.html', '.png')}` });
  results.push({ f, viewport, msgs, errors, reqs, failed, ...m });
  await ctx.close();
}
await browser.close();
console.log(JSON.stringify(results, null, 1));
