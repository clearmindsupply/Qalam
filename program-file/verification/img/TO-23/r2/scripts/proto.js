// IV&V TO-23: open the prototype from disk in headless system Chrome; log console, requests, sideways scroll, overlap.
const { chromium } = require('/home/claude/qalam/node_modules/playwright');
const FILE = 'file:///home/claude/qalam/program-file/baseline/img/TO-23/prototype.html';
const OUT = '/tmp/ivv23r2/shots/';
const hashes = ['complete', 'badge', 'badge-tier', 'badge-part', 'seals', 'wrong-choose', 'choose', 'xp-choose', 'wrong-pen', 'pen', 'xp', 'streak-14', 'streak-100', 'unit', 'perfect', 'letters-all', 'wrong-word', 'complete-goal'];
const sizes = [[1440, 960], [390, 844], [360, 780]];
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome' });
  const summary = { console: [], pageerrors: [], requests: [], sideways: [] };
  for (const [w, h] of sizes) {
    for (const hash of hashes) {
      for (const q of ['?shot=1', '?shot=1&retry=wrong']) {
        if (q.includes('retry') && hash !== 'wrong-pen') continue;
        const ctx = await browser.newContext({ viewport: { width: w, height: h } });
        const page = await ctx.newPage();
        page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) summary.console.push(`${w} ${hash}${q}: ${m.type()} ${m.text()}`); });
        page.on('pageerror', (e) => summary.pageerrors.push(`${w} ${hash}: ${e.message}`));
        page.on('request', (r) => { const u = r.url(); if (!u.startsWith('file:') && !u.startsWith('data:')) summary.requests.push(`${w} ${hash}: ${u}`); });
        await page.goto(FILE + q + '#' + hash);
        await page.waitForTimeout(hash.startsWith('streak-100') || hash === 'badge-part' || hash === 'letters-all' ? 7000 : 3500);
        const sw = await page.evaluate(() => {
          const out = [];
          const de = document.documentElement;
          if (de.scrollWidth > de.clientWidth) out.push(`html ${de.scrollWidth}>${de.clientWidth}`);
          for (const el of document.querySelectorAll('*')) {
            const cs = getComputedStyle(el);
            if (/(auto|scroll)/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1) out.push(`${el.className} ${el.scrollWidth}>${el.clientWidth}`);
          }
          return out;
        });
        if (sw.length) summary.sideways.push(`${w} ${hash}${q}: ${sw.join('; ')}`);
        await page.screenshot({ path: `${OUT}ivv-${hash}${q.includes('retry') ? '-retrywrong' : ''}-${w}.png` });
        await ctx.close();
      }
    }
  }
  await browser.close();
  console.log(JSON.stringify(summary, null, 1));
})();
