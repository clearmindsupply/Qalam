// IV&V TO-23 r2 (F-7): visible pad height in the sentence-word wrong states at 360x780 and 390x844 (and 1440x960).
// W2 and S are the prototype's #wrong-word as built. W1 is not a prototype state: it is S plus the W1 note
// "Retries earn no XP." and the W1 actions (Skip word, Try again), per addendum 3.1, 3.7 and showsAnswerRow.
// A second pass swaps in a long sentence word from the course (Answer and Why rows) to see the spread.
const { chromium } = require('/home/claude/qalam/node_modules/playwright');
const FILE = 'file:///home/claude/qalam/program-file/baseline/img/TO-23/prototype.html?shot=1';
const LONG = process.argv[2] ? JSON.parse(process.argv[2]) : null; // { ar, tr, en, dots }
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome' });
  for (const [w, h] of [[360, 780], [390, 844], [1440, 960]]) for (const variant of LONG ? ['proto', 'long'] : ['proto']) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto(FILE + '#wrong-word'); await page.waitForTimeout(400); await page.evaluate(() => (document.querySelector('.runner-main').style.gridTemplateRows = 'auto minmax(0, 1fr)', document.querySelector('.runner-main').insertAdjacentHTML('afterbegin', '<p class="retry-note" id="rq">Another try at one you missed.</p>')));
    const measure = async (state) => {
      await page.waitForTimeout(250);
      return page.evaluate((state) => {
        const bx = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map(Math.round); };
        const pad = bx('.pad'), body = bx('.write-body'), bar = bx('.checkbar');
        const banner = document.querySelector('#rq');
        return { state, padVisible: Math.min(pad[3], body[3], bar[1]) - pad[1], padBox: pad[3] - pad[1], barTop: bar[1], barH: bar[3] - bar[1],
          rows: [...document.querySelectorAll('.slip-label')].map((e) => e.textContent).join('+') + (document.querySelector('.slip-note') ? '+note' : ''),
          actions: [...document.querySelectorAll('.checkbar-actions button')].map((b) => b.textContent).join(','), bannerShown: !!banner && getComputedStyle(banner).display !== 'none',
          sideways: document.documentElement.scrollWidth > document.documentElement.clientWidth };
      }, state);
    };
    if (variant === 'long') await page.evaluate((L) => {
      window.__long = L;
      const patch = () => {
        const a = document.querySelector('.slip-row.is-answer .slip-body');
        if (a) a.innerHTML = `Word 3 is <bdi lang="ar">${L.ar}</bdi> <button type="button" class="icon-btn speak" aria-label="Hear it"></button>(<span class="tr">${L.tr}</span>), “${L.en}”.`;
        const y = document.querySelector('.slip-row.is-why .slip-body');
        if (y) y.innerHTML = `${L.hint} <br><span class="dot-map">Dots: ${L.dots}</span>`;
      };
      window.__patch = patch; patch();
    }, LONG);
    const out = [await measure('W2')];
    await page.click('#show');
    if (variant === 'long') await page.evaluate(() => window.__patch());
    out.push(await measure('S'));
    // W1: S plus the note and the W1 actions (no banner: it appears only after Try again)
    await page.evaluate(() => {
      document.querySelector('.slip').insertAdjacentHTML('beforeend', '<p class="slip-note">Retries earn no XP.</p>');
      document.querySelector('.checkbar-actions').innerHTML = '<button type="button" class="btn btn-quiet">Skip word</button><button type="button" class="btn btn-primary">Try again</button>';
      document.querySelector('.write-body .retry-note')?.remove();
    });
    out.push(await measure('W1 (built)'));
    for (const o of out) console.log(`${w}x${h} ${variant.padEnd(5)} ${o.state.padEnd(10)} padVisible ${o.padVisible} (box ${o.padBox}) barTop ${o.barTop} barH ${o.barH} rows ${o.rows} actions [${o.actions}] banner ${o.bannerShown} sideways ${o.sideways}`);
    if (variant === 'proto' && w !== 1440) await page.screenshot({ path: `/tmp/ivv23r2/shots/r2-word-requeued-w1-${w}.png` });
    await ctx.close();
  }
  await browser.close();
})();
