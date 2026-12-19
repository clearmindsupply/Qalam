// IV&V TO-23: XP pop and goal drawer boxes against the pad and CheckBar over time, both widths, both items.
const { chromium } = require('/home/claude/qalam/node_modules/playwright');
const FILE = 'file:///home/claude/qalam/program-file/baseline/img/TO-23/prototype.html?shot=1';
const times = [60, 200, 300, 450, 560, 700, 900, 1100, 1250, 1420, 1700, 2000, 2300, 2700, 3100];
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const rows = [];
  for (const [w, h] of [[1440, 960], [390, 844], [768, 1024], [1024, 768], [360, 640], [360, 780]]) {
    for (const hash of ['xp', 'xp-choose']) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h } });
      const page = await ctx.newPage();
      await page.goto(FILE + '#' + hash);
      await page.waitForFunction(() => document.querySelector('.goal-drawer'), null, { timeout: 5000 }).catch(() => {});
      const t0 = Date.now();
      for (const t of times) {
        const wait = t - (Date.now() - t0);
        if (wait > 0) await page.waitForTimeout(wait);
        const r = await page.evaluate(() => {
          const box = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; };
          const hit = (a, b) => a && b && a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
          const pop = box('.xp-pop'), drawer = box('.goal-drawer'), pad = box('.pad'), bar = box('.checkbar'), opt = box('.choose-opt.is-correct'), title = box('.ex-title'), body = box('.ex-body');
          // visible part of the pop (clipped by .ex-body)
          const vis = pop && body ? [Math.max(pop[0], body[0]), Math.max(pop[1], body[1]), Math.min(pop[2], body[2]), Math.min(pop[3], body[3])] : null;
          const de = document.documentElement;
          return { pop, drawer, pad, bar, opt, title, body, popPad: hit(pop, pad), popBar: hit(pop, bar), drawerPad: hit(drawer, pad), drawerBar: hit(drawer, bar), popTitle: hit(pop, title),
            popClipped: !!(pop && vis && (vis[0] > pop[0] || vis[1] > pop[1] || vis[2] < pop[2] || vis[3] < pop[3])), sideways: de.scrollWidth > de.clientWidth,
            running: document.getAnimations().filter((a) => a.playState === 'running').length };
        });
        rows.push({ w, hash, t, ...r });
      }
      await ctx.close();
    }
  }
  await browser.close();
  const bad = rows.filter((r) => r.popPad || r.popBar || r.drawerPad || r.drawerBar || r.sideways);
  for (const r of rows) console.log(`${r.w} ${r.hash} t=${r.t} pop=${JSON.stringify(r.pop)} drawer=${JSON.stringify(r.drawer)} pad=${JSON.stringify(r.pad)} bar=${JSON.stringify(r.bar)} opt=${JSON.stringify(r.opt)} popTitle=${r.popTitle} clipped=${r.popClipped}`);
  console.log('frames', rows.length, 'with overlap or sideways scroll:', bad.length);
  for (const b of bad) console.log('BAD', JSON.stringify(b));
})();
