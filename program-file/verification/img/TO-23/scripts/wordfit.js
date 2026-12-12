// IV&V TO-23: a sentence-word W1 and S at 390 px (answer line above the pad, retry banner in S): does the pad keep 240 px?
const { chromium } = require('/home/claude/qalam/node_modules/playwright');
const FILE = 'file:///home/claude/qalam/program-file/baseline/img/TO-23/prototype.html?shot=1';
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (const [w, h] of [[390, 844], [360, 740]]) for (const banner of [false, true]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const page = await ctx.newPage();
    await page.goto(FILE + '#wrong-pen'); await page.waitForTimeout(500);
    await page.evaluate((banner) => {
      document.querySelector('.slip-row.is-answer .slip-body').innerHTML = 'Word 3 is <bdi lang="ar">السّادِسَة</bdi> <button class="icon-btn speak"></button>(<span class="tr">as-sādisa</span>), “sixth (woman)”.';
      document.querySelector('.slip-row.is-why .slip-body').innerHTML = 'This word has 4 dots. You wrote 2.<br><span class="dot-map">Dots: <bdi lang="ar">س</bdi> no dots, <bdi lang="ar">د</bdi> no dots, <bdi lang="ar">ة</bdi> 2 above.</span>';
      const pad = document.querySelector('.pad');
      const line = document.createElement('div'); line.style.cssText = 'height:64px;border:1px dashed #999;border-radius:12px'; line.textContent = 'answer line';
      pad.parentNode.insertBefore(line, pad);
      document.querySelector('.write-body').style.gridTemplateRows = 'auto auto minmax(0,1fr) auto';
      if (banner) document.querySelector('.write-head > div').insertAdjacentHTML('afterbegin', '<p class="retry-note">Try again. No XP for this one.</p>');
    }, banner);
    await page.waitForTimeout(300);
    const r = await page.evaluate(() => {
      const bx = (s) => { const b = document.querySelector(s).getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; };
      const pad = bx('.pad'), body = bx('.write-body'), bar = bx('.checkbar');
      return { pad, padVisible: Math.min(pad[3], body[3], bar[1]) - pad[1], barTop: bar[1], barH: bar[3] - bar[1] };
    });
    console.log(`${w}x${h} banner=${banner}`, JSON.stringify(r));
    await ctx.close();
  }
  await browser.close();
})();
