// IV&V TO-55: the Today skipped summary screenshot after its entrance animation.
import { chromium } from '/home/claude/wt/FLOW/node_modules/playwright-core/index.mjs';
const APP = 'file:///tmp/ivv55/dist/index.html';
const OUT = '/home/claude/qalam/program-file/verification/TO-55-ivv';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const [W, H] = process.argv.slice(2).map(Number);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--allow-file-access-from-files'] });
const page = await (await browser.newContext({ viewport: { width: W, height: H } })).newPage();
const AT = '2026-12-01T00:00:00.000Z';
const whole = (parts) => Object.fromEntries(parts.map((p) => [p, { best: 1, total: 1, at: AT }]));
await page.goto(APP + '#/');
await page.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded');
await page.evaluate((s) => { localStorage.clear(); for (const [k, v] of Object.entries(s)) localStorage.setItem(k, JSON.stringify(v)); }, { 'qalam.course.v1': { 'm1-l1': whole(['words', 'written', 'drag', 'listen', 'together', 'compose']), 'm1-l2': whole(['words', 'written', 'drag', 'listen', 'together', 'compose']) } });
await page.reload();
await page.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded');
await page.getByRole('button', { name: 'Start today', exact: true }).click();
for (let g = 0; g < 60 && !(await page.locator('.done').count()); g++) {
  if (await page.locator('.ex-intro').count()) { await page.locator('.checkbar .btn-primary').click(); await sleep(150); continue; }
  await page.locator('.checkbar').getByRole('button', { name: 'Skip', exact: true }).first().click();
  await sleep(200);
  if (await page.locator('.checkbar .result-title', { hasText: /^Skipped$/ }).count()) await page.locator('.checkbar').getByRole('button', { name: 'Continue', exact: true }).click();
}
await sleep(2500);
await page.screenshot({ path: `${OUT}/today-skipped-summary-${W}.jpg`, type: 'jpeg', quality: 45 });
console.log(await page.locator('.done').innerText());
await browser.close();
