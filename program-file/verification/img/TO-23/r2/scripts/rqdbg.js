const { chromium } = require('/home/claude/qalam/node_modules/playwright');
const FILE = 'file:///home/claude/qalam/program-file/baseline/img/TO-23/prototype.html?shot=1';
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (const rq of [false, true]) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto(FILE + '#wrong-word'); await page.waitForTimeout(400);
    if (rq) await page.evaluate(() => (document.querySelector('.runner-main').style.gridTemplateRows = 'auto minmax(0, 1fr)', document.querySelector('.runner-main').insertAdjacentHTML('afterbegin', '<p class="retry-note" id="rq">Another try at one you missed.</p>')));
    await page.waitForTimeout(200);
    console.log(rq, JSON.stringify(await page.evaluate(() => Object.fromEntries(['.runner-main', '#rq', '#ex', '.write-body', '.write-head', '.answer', '.pad', '.pad-tools', '.checkbar'].map((s) => { const e = document.querySelector(s); if (!e) return [s, null]; const b = e.getBoundingClientRect(); return [s, [Math.round(b.top), Math.round(b.bottom), getComputedStyle(e).display, getComputedStyle(e).gridTemplateRows || '']]; })))));
    console.log(await page.evaluate(() => getComputedStyle(document.querySelector('.runner-main')).display + ' ' + getComputedStyle(document.querySelector('.runner-main')).gridTemplateRows + ' | ex ' + getComputedStyle(document.querySelector('#ex')).height + ' flex ' + getComputedStyle(document.querySelector('#ex')).flex));
    await ctx.close();
  }
  await browser.close();
})();
