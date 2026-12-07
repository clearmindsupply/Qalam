// IV&V TO-23: recompute the addendum's other measured numbers (unit row, perfect mark, choose W1 bar, slip at 390).
const { chromium } = require('/home/claude/qalam/node_modules/playwright');
const FILE = 'file:///home/claude/qalam/program-file/baseline/img/TO-23/prototype.html?shot=1';
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (const [w, h] of [[1440, 960], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    const bx = (s) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map((v) => Math.round(v * 10) / 10); }, s);
    await page.goto(FILE + '#unit'); await page.waitForTimeout(300);
    const row = await bx('.unit-row'), cel = await page.evaluate(() => { const e = document.querySelector('.celebrate'); const cs = getComputedStyle(e); return e.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); });
    await page.goto('about:blank'); await page.goto(FILE + '#perfect'); await page.waitForTimeout(300);
    const mark = await bx('.perfect-mark'), margin = await page.evaluate(() => { const p = document.querySelector('.page'); const r = p.getBoundingClientRect(); return r.right - parseFloat(getComputedStyle(p, '::after').right); });
    await page.goto('about:blank'); await page.goto(FILE + '#wrong-choose'); await page.waitForTimeout(300);
    const bar = await bx('.checkbar'), slip = await bx('.slip'), rightOpt = await bx('.choose-opt.is-correct'), body = await bx('.ex-body');
    console.log(w, JSON.stringify({ unitRowWidth: row && Math.round(row[2] - row[0]), celContent: Math.round(cel), markRight: mark && mark[2], marginLineX: margin, chooseBar: bar, slip, rightOpt, bodyBottom: body[3] }));
    await ctx.close();
  }
  await browser.close();
})();
