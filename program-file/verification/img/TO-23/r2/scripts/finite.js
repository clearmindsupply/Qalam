// IV&V TO-23: every animation in full motion is finite and done by 7.5 s (WCAG 2.2.2), per hash.
const { chromium } = require('/home/claude/qalam/node_modules/playwright');
const FILE = 'file:///home/claude/qalam/program-file/baseline/img/TO-23/prototype.html?shot=1';
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 960 } });
  const page = await ctx.newPage();
  for (const hash of ['xp', 'xp-choose', 'streak-14', 'streak-100', 'unit', 'perfect', 'letters-all', 'complete-goal', 'wrong-word']) {
    await page.goto('about:blank'); await page.goto(FILE + '#' + hash); await page.waitForTimeout(300);
    const inf = await page.evaluate(() => document.getAnimations().filter((a) => a.effect.getComputedTiming().iterations === Infinity).map((a) => a.animationName));
    await page.waitForTimeout(7200);
    const left = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').map((a) => a.animationName));
    console.log(hash, 'infinite:', JSON.stringify(inf), 'running at 7.5 s:', JSON.stringify(left));
  }
  await browser.close();
})();
