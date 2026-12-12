// IV&V TO-23 r2 (F-3): sideways scroll every frame (binned to 50 ms) through the whole goal-crossing animation,
// and the visible nuqta at the burst peak, at 360, 390 and 1440 px. Prototype from disk, headless system Chrome.
const { chromium } = require('/home/claude/qalam/node_modules/playwright');
const FILE = 'file:///home/claude/qalam/program-file/baseline/img/TO-23/prototype.html?shot=1';
const SIZES = [[360, 780], [390, 844], [1440, 960]];
// hash, selector of the element whose insertion is t0, nuqta selector, burst start (ms after t0), how long to sample
const CASES = [
  ['xp', '.goal-drawer', '.drawer-burst i', 1100, 3300],
  ['complete-goal', '.goal-check .fan-burst', '.goal-check .fan-burst i', 2180, 3300],
  ['perfect', '.perfect-mark .fan-burst', '.perfect-mark .fan-burst i', 1700, 3000],
];
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome' });
  const errors = [];
  for (const [w, h] of SIZES) for (const [hash, t0sel, dotSel, burstAt, span] of CASES) {
    // 1) real time: record every animation frame from the t0 element's insertion
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const page = await ctx.newPage();
    page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errors.push(`${w} ${hash}: ${m.text()}`); });
    page.on('pageerror', (e) => errors.push(`${w} ${hash}: ${e.message}`));
    await page.addInitScript(([t0sel, span]) => {
      window.__rec = [];
      const start = () => {
        const t0 = performance.now();
        const de = document.documentElement;
        const tick = () => {
          const t = performance.now() - t0;
          const sc = [...document.querySelectorAll('.ex-body, .runner-top, .done, main, .page, body')].filter((e) => e.scrollWidth > e.clientWidth + 1 && /(auto|scroll)/.test(getComputedStyle(e).overflowX)).map((e) => e.className || e.tagName);
          window.__rec.push({ t, sw: de.scrollWidth, cw: de.clientWidth, bsw: document.body.scrollWidth, sc });
          if (t < span) requestAnimationFrame(tick); else window.__done = true;
        };
        requestAnimationFrame(tick);
      };
      new MutationObserver((_, mo) => { if (document.querySelector(t0sel)) { mo.disconnect(); start(); } }).observe(document, { childList: true, subtree: true });
    }, [t0sel, span]);
    await page.goto(FILE + '#' + hash);
    await page.waitForFunction(() => window.__done, null, { timeout: 15000 });
    const rec = await page.evaluate(() => window.__rec);
    const bins = new Map();
    for (const r of rec) { const b = Math.floor(r.t / 50); const cur = bins.get(b); if (!cur || r.sw - r.cw > cur.sw - cur.cw) bins.set(b, r); }
    const bad = rec.filter((r) => r.sw !== r.cw || r.bsw > r.cw || r.sc.length);
    const maxGap = Math.max(...rec.slice(1).map((r, i) => r.t - rec[i].t));
    await ctx.close();

    // 2) the burst peak, deterministic: every animation paused at burstAt + 60 % of 420 ms
    const ctx2 = await browser.newContext({ viewport: { width: w, height: h } });
    const p2 = await ctx2.newPage();
    await p2.goto(FILE + '#' + hash);
    await p2.waitForFunction((s) => document.querySelectorAll(s).length === 8, dotSel, { timeout: 5000 });
    const peakAt = burstAt + 252;
    const peak = await p2.evaluate(([dotSel, at]) => {
      for (const a of document.getAnimations()) { a.pause(); a.currentTime = at; }
      const dots = [...document.querySelectorAll(dotSel)];
      dots.forEach((d) => { d.style.pointerEvents = 'auto'; d.parentElement.style.pointerEvents = 'auto'; if (d.parentElement.parentElement) d.parentElement.parentElement.style.pointerEvents = 'auto'; });
      const top = document.querySelector('.runner-top')?.getBoundingClientRect();
      const drawer = document.querySelector('.goal-drawer')?.getBoundingClientRect();
      const num = document.querySelector('.drawer-num')?.getBoundingClientRect();
      const de = document.documentElement;
      const hit = (a, b) => a && b && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      const info = dots.map((d) => {
        const b = d.getBoundingClientRect(); const op = +getComputedStyle(d).opacity;
        const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
        const onTop = document.elementFromPoint(cx, cy) === d;
        const inView = b.left >= 0 && b.right <= de.clientWidth && b.top >= 0 && b.bottom <= de.clientHeight;
        const inTop = !top || (b.left >= top.left && b.right <= top.right && b.top >= top.top && b.bottom <= top.bottom);
        return { a: d.style.getPropertyValue('--a'), box: [b.left, b.top, b.right, b.bottom].map((v) => Math.round(v * 10) / 10), op: Math.round(op * 100) / 100, onTop, inView, inTop, overDrawer: hit(b, drawer), overNumber: hit(b, num) };
      });
      return { visible: info.filter((i) => i.op > 0.5 && i.onTop && i.inView && i.inTop).length, maxRight: Math.max(...info.map((i) => i.box[2])), minTop: Math.min(...info.map((i) => i.box[1])), maxBottom: Math.max(...info.map((i) => i.box[3])),
        overNumber: info.filter((i) => i.overNumber).map((i) => i.a), top: top && [top.left, top.top, top.right, top.bottom].map(Math.round), sw: de.scrollWidth, cw: de.clientWidth, info };
    }, [dotSel, peakAt]);
    await p2.screenshot({ path: `/tmp/ivv23r2/shots/r2-peak-${hash}-${w}.png`, clip: { x: Math.max(0, peak.maxRight - 140), y: Math.max(0, peak.minTop - 30), width: Math.min(160, w - Math.max(0, peak.maxRight - 140)), height: 110 } });
    await ctx2.close();
    console.log(`${w}x${h} #${hash}: frames ${rec.length} over ${Math.round(rec[rec.length - 1].t)} ms, 50ms bins ${bins.size}, max frame gap ${Math.round(maxGap)} ms, frames with sw!=cw or inner sideways: ${bad.length}` +
      ` | peak @${peakAt} ms: visible ${peak.visible}/8, right ${peak.maxRight}, top ${peak.minTop}, bottom ${peak.maxBottom}, topbar ${JSON.stringify(peak.top)}, over number ${JSON.stringify(peak.overNumber)}, sw ${peak.sw}/${peak.cw}`);
    if (bad.length) console.log('  BAD', JSON.stringify(bad.slice(0, 5)));
    if (peak.visible < 8) console.log('  PEAK', JSON.stringify(peak.info));
  }
  console.log('console/page errors:', errors.length, errors.join(' | '));
  await browser.close();
})();
