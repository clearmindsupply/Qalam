// IV&V TO-23 r2: crops of the nuqta before their burst starts (all animations paused at t).
const { chromium } = require('/home/claude/qalam/node_modules/playwright');
const FILE = 'file:///home/claude/qalam/program-file/baseline/img/TO-23/prototype.html?shot=1';
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (const [hash, w, h, t, sel, out] of [['xp', 390, 844, 300, '.drawer-burst', 'r2-prestart-xp-390-300ms.png'], ['perfect', 1440, 960, 500, '.perfect-mark', 'r2-prestart-perfect-1440-500ms.png']]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    await page.goto(FILE + '#' + hash);
    await page.waitForFunction((s) => document.querySelector(s), sel, { timeout: 5000 });
    const b = await page.evaluate(([t, sel]) => { document.getAnimations().forEach((a) => { a.pause(); a.currentTime = t; }); const r = document.querySelector(sel).getBoundingClientRect(); return { x: r.left, y: r.top }; }, [t, sel]);
    await page.waitForTimeout(100);
    await page.screenshot({ path: '/tmp/ivv23r2/shots/' + out, clip: { x: Math.max(0, b.x - 140), y: Math.max(0, b.y - 60), width: Math.min(220, w - Math.max(0, b.x - 140)), height: 150 } });
    await ctx.close();
  }
  await browser.close();
})();
