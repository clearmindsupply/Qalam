// IV&V TO-30D r2: body points kept by window.__qalam.skeletonStrokes at F 208, 104 and 56, scaled to 208.
import { createRequire } from 'node:module';
const require = createRequire('/home/claude/qalam/package.json');
const { chromium } = require('playwright-core');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const page = await browser.newPage({ viewport: { width: 1368, height: 912 } });
await page.goto('file:///home/claude/qalam/dist/index.html');
await page.waitForFunction(() => window.__qalam && document.fonts.status === 'loaded', null, { timeout: 20000 });
await page.waitForTimeout(500);
const r = await page.evaluate(() => {
  const q = window.__qalam;
  const words = ['اسمي', 'آدم', 'درست', 'مرحبا', 'أمريكا', 'نعم', 'طالب', 'جامعة'];
  const at = (t, F) => { const h = (F * 1.34) / 0.78; const { parts, layout } = q.skeletonStrokes(t, 6000, h); const s = 208 / layout.fontSize; const body = parts.filter((p) => p.length > 1); return { parts: parts.length, body: body.length, pts: body.reduce((a, p) => a + p.length, 0) * s }; };
  return words.map((t) => { const a = at(t, 208), b = at(t, 104), c = at(t, 56); return { t, p208: a.parts, p104: b.parts, p56: c.parts, k104: Math.round((100 * b.pts) / a.pts), k56: Math.round((100 * c.pts) / a.pts) }; });
});
console.log(JSON.stringify(r));
await browser.close();
