// IV&V TO-30D: read Qalam Naskh's guide metrics from the built app (window.__qalam.layoutLine),
// and the line geometry the spec derives from them.
import { createRequire } from 'node:module';
const require = createRequire('/home/claude/qalam/package.json');
const { chromium } = require('playwright-core');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const page = await browser.newPage({ viewport: { width: 1368, height: 912 } });
const errs = [];
page.on('pageerror', (e) => errs.push(String(e)));
await page.goto('file:///home/claude/qalam/dist/index.html');
await page.waitForFunction(() => window.__qalam && document.fonts.status === 'loaded', null, { timeout: 20000 });
await page.waitForTimeout(500);
const r = await page.evaluate(() => {
  const L = window.__qalam.layoutLine(1144, 497, 'ب', window.__qalam.arabic);
  const fs = L.fontSize;
  return { ascent: (L.baseline - L.ascender) / fs, descent: (L.descender - L.baseline) / fs, body: (L.baseline - L.body) / fs, fs };
});
console.log(JSON.stringify({ r, errs }));
await browser.close();
