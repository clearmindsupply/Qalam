// IV&V TO-23: does the pad keep its 240 px minimum when the slip holds a long sentence answer (course p90 and max)?
const { chromium } = require('/home/claude/qalam/node_modules/playwright');
const FILE = 'file:///home/claude/qalam/program-file/baseline/img/TO-23/prototype.html?shot=1';
const LONG = { en: 'I wake up at six in the morning and go to work.', say: 'أَسْتَيْقِظ السّاعَة السّادِسَة صَباحًا وَأَذْهَب إِلى العَمَل', tr: 'astayqiẓ as-sāʿa as-sādisa ṣabāḥan wa-adhhab ilā al-ʿamal' };
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (const [w, h] of [[390, 844], [1440, 960], [1368, 912], [912, 1368]]) {
    for (const variant of ['as-shipped', 'long-answer', 'long-answer+retry-banner']) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h } });
      const page = await ctx.newPage();
      await page.goto(FILE + '#wrong-pen'); await page.waitForTimeout(500);
      if (variant !== 'as-shipped') {
        await page.evaluate(({ L, banner }) => {
          const b = document.querySelector('.slip-row.is-answer .slip-body');
          b.innerHTML = `“${L.en}” is <bdi lang="ar">${L.say}</bdi> <button class="icon-btn speak"></button>(<span class="tr">${L.tr}</span>).`;
          document.querySelector('.slip-row.is-why .slip-body').innerHTML = 'Some dots are not where the model has them. Compare with the green model.';
          if (banner) document.querySelector('.write-head > div').insertAdjacentHTML('afterbegin', '<p class="retry-note">Try again. No XP for this one.</p>');
        }, { L: LONG, banner: variant.includes('banner') });
        await page.waitForTimeout(400);
      }
      const r = await page.evaluate(() => {
        const bx = (s) => { const b = document.querySelector(s).getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; };
        const pad = bx('.pad'), body = bx('.write-body'), bar = bx('.checkbar');
        const de = document.documentElement;
        return { pad, padH: pad[3] - pad[1], padVisible: Math.min(pad[3], body[3], bar[1]) - pad[1], bar, barH: bar[3] - bar[1], overlap: pad[3] > bar[1], sideways: de.scrollWidth > de.clientWidth };
      });
      console.log(w + 'x' + h, variant.padEnd(26), JSON.stringify(r));
      if (w === 390 && variant !== 'as-shipped') await page.screenshot({ path: `/tmp/ivv23/shots/ivv-slipfit-${variant}-390.png` });
      await ctx.close();
    }
  }
  await browser.close();
})();
