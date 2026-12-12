// IV&V TO-30D r2: computed styles for the new rules: filled-in slot delay, banner margin in the bar.
import { createRequire } from 'node:module';
const require = createRequire('/home/claude/qalam/package.json');
const { chromium } = require('playwright-core');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const out = {};
for (const rm of ['no-preference', 'reduce']) {
  const page = await browser.newPage({ viewport: { width: 1368, height: 912 } });
  await page.emulateMedia({ reducedMotion: rm });
  await page.goto('file:///home/claude/qalam/program-file/baseline/flow/07-retry-1368.html');
  await page.waitForTimeout(400);
  out[rm] = await page.evaluate(() => {
    const ol = document.querySelector('.answer-line');
    const a = document.createElement('li'); a.className = 'aword is-skipped is-new'; ol.appendChild(a);
    const b = document.createElement('li'); b.className = 'aword is-set is-new'; ol.appendChild(b);
    const ca = getComputedStyle(a), cb = getComputedStyle(b);
    const note = document.querySelector('.checkbar .retry-note'); const skip = document.querySelector('.checkbar .btn-quiet');
    const nr = note.getBoundingClientRect(), sr = skip.getBoundingClientRect();
    return { skipped: [ca.animationName, ca.animationDelay], set: [cb.animationName, cb.animationDelay], bannerMargin: getComputedStyle(note).marginLeft + ' ' + getComputedStyle(note).marginRight, gapSkipToBanner: Math.round(nr.left - sr.right) };
  });
  await page.close();
}
await browser.close();
console.log(JSON.stringify(out));
