// IV&V TO-30D: the W1 page at 390x844 and 360x780, as delivered and with a longer Why (one more line,
// as in today's W1 for a stroke-direction miss), measuring whether the line clears the bar.
import { createRequire } from 'node:module';
const require = createRequire('/home/claude/qalam/package.json');
const { chromium } = require('playwright-core');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const out = [];
for (const [w, h] of [[390, 844], [360, 780]]) for (const longer of [false, true]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto('file:///home/claude/qalam/program-file/baseline/flow/03-miss-w1-390.html');
  await page.waitForTimeout(600);
  if (longer) await page.evaluate(() => {
    const b = document.querySelector('.slip-row.is-why .slip-body');
    b.insertAdjacentHTML('beforeend', '<br>Arabic is written right to left. Start this stroke on the right.');
  });
  await page.waitForTimeout(200);
  const m = await page.evaluate(() => {
    const r = (s) => { const e = document.querySelector(s); const b = e.getBoundingClientRect(); return [Math.round(b.top), Math.round(b.bottom)]; };
    const se = document.scrollingElement;
    return { pad: r('.pad'), bar: r('.checkbar'), side: se.scrollWidth > se.clientWidth };
  });
  out.push({ w, h, longer, ...m, clears: m.bar[0] >= m.pad[1] });
  await page.screenshot({ path: `/tmp/ivv30/shots/w1-${w}x${h}-${longer ? 'long' : 'asis'}.png` });
  await page.close();
}
await browser.close();
console.log(JSON.stringify(out));
