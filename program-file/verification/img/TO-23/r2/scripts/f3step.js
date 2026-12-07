// IV&V TO-23 r2 (F-3), deterministic pass: every CSS animation paused and stepped 0 to 3300 ms in 50 ms steps.
// At each step: documentElement scrollWidth against clientWidth, and every nuqta with opacity > 0.05 checked
// against the top bar's box (lesson) or the viewport (complete screen, perfect mark), so a clip cannot hide a cut.
const { chromium } = require('/home/claude/qalam/node_modules/playwright');
const FILE = 'file:///home/claude/qalam/program-file/baseline/img/TO-23/prototype.html?shot=1';
const CASES = [['xp', '.drawer-burst i', true], ['complete-goal', '.goal-check .fan-burst i', false], ['perfect', '.perfect-mark .fan-burst i', false]];
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome' });
  for (const [w, h] of [[360, 780], [390, 844], [1440, 960]]) for (const [hash, dotSel, inTopBar] of CASES) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const page = await ctx.newPage();
    await page.goto(FILE + '#' + hash);
    await page.waitForFunction((s) => document.querySelectorAll(s).length === 8, dotSel, { timeout: 5000 });
    const r = await page.evaluate(([dotSel, inTopBar]) => {
      const anims = document.getAnimations(); anims.forEach((a) => a.pause());
      const de = document.documentElement, out = { steps: 0, sideways: [], cut: [], maxRight: 0, visibleMax: 0 };
      for (let t = 0; t <= 3300; t += 50) {
        anims.forEach((a) => { a.currentTime = t; });
        out.steps++;
        if (de.scrollWidth !== de.clientWidth) out.sideways.push([t, de.scrollWidth, de.clientWidth]);
        const top = document.querySelector('.runner-top').getBoundingClientRect();
        let vis = 0;
        for (const d of document.querySelectorAll(dotSel)) {
          if (+getComputedStyle(d).opacity <= 0.05) continue;
          vis++;
          const b = d.getBoundingClientRect();
          out.maxRight = Math.max(out.maxRight, Math.round(b.right * 10) / 10);
          const box = inTopBar ? top : { left: 0, top: 0, right: de.clientWidth, bottom: de.clientHeight };
          if (b.left < box.left || b.right > box.right || b.top < box.top || b.bottom > box.bottom) out.cut.push([t, d.style.getPropertyValue('--a'), Math.round(b.right)]);
        }
        out.visibleMax = Math.max(out.visibleMax, vis);
      }
      return out;
    }, [dotSel, inTopBar]);
    console.log(`${w} #${hash}: steps ${r.steps} (0-3300 ms by 50), sideways ${r.sideways.length} ${JSON.stringify(r.sideways.slice(0, 3))}, nuqta outside ${inTopBar ? 'top bar' : 'viewport'} ${r.cut.length} ${JSON.stringify(r.cut.slice(0, 3))}, max right ${r.maxRight}, most visible at once ${r.visibleMax}`);
    await ctx.close();
  }
  await browser.close();
})();
