// IV&V TO-23: find what makes the document wider than the viewport during the goal-crossing drawer.
const { chromium } = require('/home/claude/qalam/node_modules/playwright');
const FILE = 'file:///home/claude/qalam/program-file/baseline/img/TO-23/prototype.html?shot=1';
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (const [w, h] of [[390, 844], [1440, 960]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const page = await ctx.newPage();
    await page.goto(FILE + '#xp');
    await page.waitForFunction(() => document.querySelector('.goal-drawer'));
    const t0 = Date.now();
    for (const t of [900, 1150, 1300, 1600, 2200, 2800, 3000]) {
      const wait = t - (Date.now() - t0); if (wait > 0) await page.waitForTimeout(wait);
      const r = await page.evaluate(() => {
        const de = document.documentElement;
        const wide = [...document.querySelectorAll('body *')].map((e) => [e, e.getBoundingClientRect()]).filter(([, b]) => b.right > de.clientWidth + 0.5 && b.width > 0)
          .map(([e, b]) => `${e.tagName.toLowerCase()}.${e.className && e.className.baseVal === undefined ? e.className : ''} right=${b.right.toFixed(1)} op=${getComputedStyle(e).opacity}`);
        return { sw: de.scrollWidth, cw: de.clientWidth, sx: (scrollTo(9999, 0), scrollX), wide };
      });
      await page.evaluate(() => scrollTo(0, 0));
      console.log(w, 't=' + t, JSON.stringify(r));
    }
    await ctx.close();
  }
  await browser.close();
})();
