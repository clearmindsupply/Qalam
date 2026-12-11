// IV&V TO-30D: W1 at 390x844 with the hint open (it stays open through results, spec 6.1) and the
// two-line Why the spec measured as the tallest; does the whole line stay clear of the bar (R-71 (1))?
import { createRequire } from 'node:module';
const require = createRequire('/home/claude/qalam/package.json');
const { chromium } = require('playwright-core');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto('file:///home/claude/qalam/program-file/baseline/flow/03-miss-w1-390.html');
await page.waitForTimeout(600);
await page.evaluate(() => {
  document.querySelector('.ex-sub').insertAdjacentHTML('afterend', '<p class="hint-line"><span class="hint-label">One answer:</span>“Yes, I’m a student.”</p>');
  document.querySelector('.slip-row.is-why .slip-body').insertAdjacentHTML('beforeend', '<br>Arabic is written right to left. Start this stroke on the right.');
});
await page.waitForTimeout(400);
const m = await page.evaluate(() => {
  const r = (s) => { const b = document.querySelector(s).getBoundingClientRect(); return [Math.round(b.top), Math.round(b.bottom)]; };
  const cue = document.querySelector('.flow-cue');
  return { head: r('.write-head'), pad: r('.pad'), bar: r('.checkbar'), cue: cue ? r('.flow-cue') : null };
});
console.log(JSON.stringify(m));
await page.screenshot({ path: '/tmp/ivv30/shots/w1-390-hint-long.png' });
await browser.close();
