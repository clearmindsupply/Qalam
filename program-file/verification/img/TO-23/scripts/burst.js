// IV&V TO-23: is the drawer check's nuqta burst visible, or cut off by the drawer's own clip-path?
const { chromium } = require('/home/claude/qalam/node_modules/playwright');
const FILE = 'file:///home/claude/qalam/program-file/baseline/img/TO-23/prototype.html?shot=1';
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (const [w, h] of [[1440, 960], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    await page.goto(FILE + '#xp');
    await page.waitForFunction(() => document.querySelector('.goal-drawer'));
    // pause every animation at 1200 ms of the drawer timeline
    await page.evaluate(() => document.getAnimations().forEach((a) => { a.pause(); a.currentTime = 1200; }));
    const r = await page.evaluate(() => {
      const d = document.querySelector('.goal-drawer').getBoundingClientRect();
      const dots = [...document.querySelectorAll('.drawer-check .combo-burst i')].map((i) => i.getBoundingClientRect());
      const inside = dots.filter((b) => b.left >= d.left && b.right <= d.right && b.top >= d.top && b.bottom <= d.bottom).length;
      return { drawer: [d.left, d.top, d.right, d.bottom].map(Math.round), dots: dots.length, fullyInsideDrawer: inside, clip: getComputedStyle(document.querySelector('.goal-drawer')).clipPath };
    });
    console.log(w, JSON.stringify(r));
    const d = r.drawer;
    await page.screenshot({ path: `/tmp/ivv23/shots/ivv-burst-${w}.png`, clip: { x: Math.max(0, d[0] - 10), y: 0, width: Math.min(w - Math.max(0, d[0] - 10), d[2] - d[0] + 50), height: 90 } });
    await ctx.close();
  }
  await browser.close();
})();
