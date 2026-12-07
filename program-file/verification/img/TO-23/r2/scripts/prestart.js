// IV&V TO-23 r2: are the fan-burst nuqta visible before their burst starts (fill-mode `both` with a 0% keyframe at opacity 1)?
// Every animation paused at times before and after each burst start; a nuqta counts as shown when its opacity is
// above 0.05, its box has size (no scale-0 ancestor) and it is the top element at its centre.
const { chromium } = require('/home/claude/qalam/node_modules/playwright');
const FILE = 'file:///home/claude/qalam/program-file/baseline/img/TO-23/prototype.html?shot=1';
const CASES = [['xp', '.drawer-burst i', [0, 100, 300, 560, 900, 1050, 1100, 1350]], ['complete-goal', '.goal-check .fan-burst i', [0, 500, 1500, 2050, 2150, 2180]], ['perfect', '.perfect-mark .fan-burst i', [0, 500, 1200, 1500, 1650, 1700]]];
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (const [w, h] of [[390, 844], [1440, 960]]) for (const [hash, sel, times] of CASES) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const page = await ctx.newPage();
    await page.goto(FILE + '#' + hash);
    await page.waitForFunction((s) => document.querySelectorAll(s).length === 8, sel, { timeout: 5000 });
    const r = await page.evaluate(([sel, times]) => {
      const anims = document.getAnimations(); anims.forEach((a) => a.pause());
      const dots = [...document.querySelectorAll(sel)];
      dots.forEach((d) => { let e = d; for (let i = 0; i < 3 && e; i++, e = e.parentElement) e.style.pointerEvents = 'auto'; });
      return times.map((t) => {
        anims.forEach((a) => { a.currentTime = t; });
        const shown = dots.filter((d) => { const b = d.getBoundingClientRect(); return +getComputedStyle(d).opacity > 0.05 && b.width > 1 && document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2) === d; }).length;
        return `${t}:${shown}`;
      }).join(' ');
    }, [sel, times]);
    console.log(`${w} #${hash} nuqta shown at t(ms):count  ${r}`);
    await ctx.close();
  }
  await browser.close();
})();
