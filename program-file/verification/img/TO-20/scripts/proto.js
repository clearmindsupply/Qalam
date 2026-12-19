const { chromium } = require('/home/claude/qalam/node_modules/playwright');
const URL = 'file:///home/claude/qalam/program-file/baseline/img/TO-20/prototype.html';
const OUT = '/tmp/ivv20/shots/';
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const results = {};
  async function page(vp, rm) {
    const ctx = await browser.newContext({ viewport: vp, reducedMotion: rm ? 'reduce' : 'no-preference' });
    const p = await ctx.newPage();
    const errs = []; p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push(String(e)));
    const reqs = []; p.on('request', r => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:')) reqs.push(r.url()); });
    return { ctx, p, errs, reqs };
  }
  // Full motion, each hash, mid and final
  for (const [vp, tag] of [[{ width: 1440, height: 960 }, '1440'], [{ width: 390, height: 844 }, '390']]) {
    for (const h of ['complete', 'badge', 'badge-tier', 'badge-part', 'seals']) {
      const { ctx, p, errs, reqs } = await page(vp, false);
      await p.goto(URL + '?shot=1#' + h);
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(500);
      await p.screenshot({ path: `${OUT}full-${tag}-${h}-500ms.png` });
      await p.waitForTimeout(3500);
      await p.screenshot({ path: `${OUT}full-${tag}-${h}-final.png` });
      const m = await p.evaluate(() => ({
        sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
        sh: document.documentElement.scrollHeight, ch: document.documentElement.clientHeight,
        active: document.activeElement && (document.activeElement.id || document.activeElement.tagName),
        fonts: [...document.fonts].map(f => `${f.family} ${f.weight} ${f.status}`),
        anims: document.getAnimations().map(a => `${a.animationName || a.constructor.name}:${a.playState}`),
        canvas: document.querySelectorAll('canvas.confetti').length,
      }));
      results[`full-${tag}-${h}`] = { ...m, errs, reqs };
      await ctx.close();
    }
  }
  // Reduced motion: OS emulation and the class
  for (const mode of ['emulate', 'class']) {
    for (const h of ['complete', 'badge', 'badge-part']) {
      const { ctx, p, errs } = await page({ width: 1440, height: 960 }, mode === 'emulate');
      await p.goto(URL + '?shot=1' + (mode === 'class' ? '&rm=1' : '') + '#' + h);
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(100);
      await p.screenshot({ path: `${OUT}rm-${mode}-${h}-100ms.png` });
      const m = await p.evaluate(() => {
        const q = (s) => document.querySelector(s);
        const cs = (s, prop) => q(s) ? getComputedStyle(q(s))[prop] : null;
        return {
          running: document.getAnimations().map(a => `${a.animationName}:${a.playState}`),
          canvas: document.querySelectorAll('canvas.confetti').length,
          word_clip: cs('.done-word', 'clipPath'), title_op: cs('.done-title', 'opacity'),
          tiles_op: [...document.querySelectorAll('.tile-stat')].map(e => getComputedStyle(e).opacity),
          vals: [...document.querySelectorAll('.tile-stat-value')].map(e => e.textContent),
          underline: cs('.done-underline path', 'strokeDashoffset'),
          goal_w: q('.goal-fill') ? q('.goal-fill').getBoundingClientRect().width / q('.goal-bar').getBoundingClientRect().width : null,
          seal_t: cs('.cel-stage .seal', 'transform'), seal_op: cs('.cel-stage .seal', 'opacity'),
          splat_op: cs('.cel-splat', 'opacity'), rays_op: cs('.cel-rays', 'opacity'), rays_t: cs('.cel-rays', 'transform'),
          h_op: cs('.cel-h', 'opacity'), btn_op: cs('.cel-actions', 'opacity'),
          dots_op: [...document.querySelectorAll('.cel-dots i')].slice(0, 2).map(e => getComputedStyle(e).opacity),
        };
      });
      await p.waitForTimeout(1200);
      m.canvas_after = await p.evaluate(() => document.querySelectorAll('canvas.confetti').length);
      m.rays_t_after = await p.evaluate(() => { const e = document.querySelector('.cel-rays'); return e ? getComputedStyle(e).transform : null; });
      m.errs = errs;
      results[`rm-${mode}-${h}`] = m;
      await ctx.close();
    }
  }
  // Rays rotation still going after 10 s in full motion?
  {
    const { ctx, p } = await page({ width: 1440, height: 960 }, false);
    await p.goto(URL + '?shot=1#badge-part'); await p.waitForTimeout(6000);
    const a = await p.evaluate(() => getComputedStyle(document.querySelector('.cel-rays')).transform);
    await p.waitForTimeout(1000);
    const b = await p.evaluate(() => getComputedStyle(document.querySelector('.cel-rays')).transform);
    results.rays_6s = { a, b, moving: a !== b };
    await ctx.close();
  }
  // Tabular figures
  {
    const { ctx, p } = await page({ width: 1440, height: 960 }, false);
    await p.goto(URL + '?shot=1#complete'); await p.evaluate(() => document.fonts.ready);
    results.tnum = await p.evaluate(() => {
      const m = (txt, tab, w) => { const s = document.createElement('span'); s.style.font = `${w} 40px 'Qalam Rounded'`; if (tab) s.style.fontVariantNumeric = 'tabular-nums'; s.textContent = txt; document.body.appendChild(s); const r = s.getBoundingClientRect().width; s.remove(); return r; };
      return { tab800: [m('1111', 1, 800), m('0000', 1, 800)], prop800: [m('1111', 0, 800), m('0000', 0, 800)], tab900: [m('1111', 1, 900), m('0000', 1, 900)] };
    });
    await ctx.close();
  }
  await browser.close();
  console.log(JSON.stringify(results, null, 1));
})();
