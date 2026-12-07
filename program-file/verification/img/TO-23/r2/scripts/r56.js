// IV&V TO-23 r2 (R-56, F-3 backstops): unit row geometry at 360, 390, 1440; perfect mark and complete-screen
// goal check not cut by the new `.done { overflow-x: clip }`; burst hidden under reduced motion.
const { chromium } = require('/home/claude/qalam/node_modules/playwright');
const FILE = 'file:///home/claude/qalam/program-file/baseline/img/TO-23/prototype.html?shot=1';
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome' });
  for (const [w, h] of [[360, 780], [390, 844], [1440, 960]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto(FILE + '#unit'); await page.waitForTimeout(300);
    const unit = await page.evaluate(() => {
      const row = document.querySelector('.unit-row'), lis = [...row.querySelectorAll('li')];
      const r = row.getBoundingClientRect(), cel = document.querySelector('.celebrate'), cs = getComputedStyle(cel);
      const nodes = lis.map((l) => { const b = (l.querySelector('.node, span, i') || l).getBoundingClientRect(); return b; });
      const sizes = lis.map((l) => Math.round(l.getBoundingClientRect().width));
      const gaps = lis.slice(1).map((l, i) => Math.round(l.getBoundingClientRect().left - lis[i].getBoundingClientRect().right));
      const de = document.documentElement;
      return { n: lis.length, rowW: Math.round(r.width), content: Math.round(cel.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)), sizes: [...new Set(sizes)], gaps: [...new Set(gaps)], left: Math.round(r.left), right: Math.round(r.right), sideways: de.scrollWidth > de.clientWidth };
    });
    await page.goto('about:blank'); await page.goto(FILE + '#perfect'); await page.waitForTimeout(300);
    const perfect = await page.evaluate(() => {
      const m = document.querySelector('.perfect-mark').getBoundingClientRect(), d = document.querySelector('.done').getBoundingClientRect();
      const p = document.querySelector('.page'); const line = p.getBoundingClientRect().right - parseFloat(getComputedStyle(p, '::after').right);
      return { mark: [m.left, m.top, m.right, m.bottom].map(Math.round), done: [d.left, d.right].map(Math.round), insideDone: m.left >= d.left && m.right <= d.right, marginLine: Math.round(line) };
    });
    await page.goto('about:blank'); await page.goto(FILE + '#complete-goal'); await page.waitForTimeout(300);
    const goal = await page.evaluate(() => {
      const c = document.querySelector('.goal-check').getBoundingClientRect(), d = document.querySelector('.done').getBoundingClientRect();
      const dots = [...document.querySelectorAll('.fan-burst i')].filter((i) => getComputedStyle(i).display !== 'none' && getComputedStyle(i.parentElement).display !== 'none').length;
      return { check: [c.left, c.right].map(Math.round), done: [d.left, d.right].map(Math.round), insideDone: c.left >= d.left && c.right <= d.right, burstShownReduced: dots };
    });
    await page.goto('about:blank'); await page.goto(FILE + '#xp'); await page.waitForTimeout(300);
    const xp = await page.evaluate(() => ({ drawerBurst: document.querySelectorAll('.drawer-burst').length, shown: [...document.querySelectorAll('.fan-burst i')].filter((i) => getComputedStyle(i.parentElement).display !== 'none' && +getComputedStyle(i).opacity > 0).length }));
    console.log(`${w}x${h}`, JSON.stringify({ unit, perfect, goal, xpReduced: xp }));
    await ctx.close();
  }
  await browser.close();
})();
