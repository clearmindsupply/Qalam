// IV&V TO-23 r2: one-word pen W1 visible pad at 360x780 and 390x844 (addendum 3.9: 255 and 342).
const { chromium } = require('/home/claude/qalam/node_modules/playwright');
const FILE = 'file:///home/claude/qalam/program-file/baseline/img/TO-23/prototype.html?shot=1';
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (const [w, h] of [[360, 780], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto(FILE + '#wrong-pen'); await page.waitForTimeout(500);
    console.log(w, JSON.stringify(await page.evaluate(() => { const b = (s) => document.querySelector(s).getBoundingClientRect(); const pad = b('.pad'), body = b('.write-body'), bar = b('.checkbar'); return { padVisible: Math.round(Math.min(pad.bottom, body.bottom, bar.top) - pad.top), barTop: Math.round(bar.top) }; })));
    await ctx.close();
  }
  await browser.close();
})();
