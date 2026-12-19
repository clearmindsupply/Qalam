// IV&V TO-23: click through the wrong-answer states (W1, R, RR, W2, S) for the choose and pen items.
const { chromium } = require('/home/claude/qalam/node_modules/playwright');
const FILE = 'file:///home/claude/qalam/program-file/baseline/img/TO-23/prototype.html?shot=1';
const state = (page) => page.evaluate(() => {
  const q = (s) => document.querySelector(s);
  return {
    title: q('.result-title')?.textContent ?? null,
    rows: [...document.querySelectorAll('.slip-label')].map((e) => e.textContent),
    note: q('.slip-note')?.textContent ?? null,
    buttons: [...document.querySelectorAll('.checkbar-actions button')].map((b) => b.textContent + (b.classList.contains('btn-primary') ? '*' : '')),
    focus: document.activeElement ? (document.activeElement.id || document.activeElement.className || document.activeElement.tagName) + ':' + (document.activeElement.textContent || '').trim().slice(0, 30) : null,
    banner: q('.retry-note')?.textContent ?? null,
    order: [...document.querySelectorAll('.choose-opt')].map((b) => b.dataset.k).join(''),
    shown: [...document.querySelectorAll('.is-shown')].length,
    pop: !!q('.xp-pop'), drawer: !!q('.goal-drawer'),
    live: [...document.querySelectorAll('.checkbar p.sr-only[role=status]')].map((p) => p.textContent),
    pill: q('#goal-pill')?.getAttribute('aria-label'),
  };
});
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 960 } });
  const page = await ctx.newPage();
  const errs = []; page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errs.push(m.text()); }); page.on('pageerror', (e) => errs.push(e.message));
  const log = (name, s) => console.log(name.padEnd(22), JSON.stringify(s));
  // Choose: W1 -> Enter -> R -> pick wrong -> W2 -> Show answer -> S
  await page.goto(FILE + '#wrong-choose'); await page.waitForTimeout(400);
  log('choose W1', await state(page));
  await page.keyboard.press('Enter'); await page.waitForTimeout(300);
  log('choose R (Enter)', await state(page));
  await page.click('.choose-opt[data-k="1"]'); await page.click('#check'); await page.waitForTimeout(300);
  log('choose W2', await state(page));
  await page.click('#show'); await page.waitForTimeout(300);
  log('choose S', await state(page));
  // Choose: W1 -> Try again -> right -> RR
  await page.goto('about:blank'); await page.goto(FILE + '#wrong-choose'); await page.waitForTimeout(400);
  await page.click('#retry'); await page.click('.choose-opt[data-k="2"]'); await page.click('#check'); await page.waitForTimeout(300);
  log('choose RR', await state(page));
  // Pen: W1 -> Try again -> ink -> check -> RR ; and retry=wrong -> W2 -> S
  for (const q of ['', '&retry=wrong']) {
    await page.goto('about:blank'); await page.goto(FILE + q + '#wrong-pen'); await page.waitForTimeout(500);
    log('pen W1' + q, await state(page));
    await page.click('#retry'); await page.waitForTimeout(200);
    log('pen R' + q, await state(page));
    const b = await page.locator('.pad canvas').boundingBox();
    await page.mouse.move(b.x + b.width * 0.6, b.y + b.height * 0.5); await page.mouse.down(); await page.mouse.move(b.x + b.width * 0.4, b.y + b.height * 0.55, { steps: 8 }); await page.mouse.up();
    await page.click('#check'); await page.waitForTimeout(300);
    log((q ? 'pen W2' : 'pen RR') + q, await state(page));
    if (q) { await page.click('#show'); await page.waitForTimeout(300); log('pen S' + q, await state(page)); }
  }
  console.log('console errors/warnings:', errs.length, errs.join(' | '));
  await browser.close();
})();
