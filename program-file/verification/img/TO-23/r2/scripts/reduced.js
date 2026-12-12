// IV&V TO-23: reduced motion through the OS setting and through the in-app class (?rm=1).
const { chromium } = require('/home/claude/qalam/node_modules/playwright');
const FILE = 'file:///home/claude/qalam/program-file/baseline/img/TO-23/prototype.html';
const hashes = ['wrong-choose', 'xp-choose', 'wrong-pen', 'xp', 'streak-14', 'streak-100', 'unit', 'perfect', 'letters-all', 'complete', 'badge-part', 'wrong-word', 'complete-goal'];
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const out = [];
  for (const mode of (process.argv[2] || 'os,class').split(',')) {
    for (const [w, h] of [[1440, 960], [390, 844], [360, 780]]) {
      for (const hash of hashes) {
        const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: mode === 'os' ? 'reduce' : 'no-preference' });
        const page = await ctx.newPage();
        await page.goto(FILE + (mode === 'class' ? '?shot=1&rm=1' : '?shot=1') + '#' + hash);
        await page.waitForFunction(() => document.querySelector('#app').children.length > 0);
        await page.waitForTimeout(100);
        const r = await page.evaluate(() => ({
          running: document.getAnimations().filter((a) => a.playState === 'running').map((a) => a.animationName || a.constructor.name),
          canvas: document.querySelectorAll('canvas.confetti').length,
          pop: !!document.querySelector('.xp-pop'), drawer: !!document.querySelector('.goal-drawer'),
          drawerNum: document.querySelector('.drawer-num')?.textContent ?? null,
          fill: (() => { const f = document.querySelector('.goal-drawer .goal-fill'); return f ? getComputedStyle(f).width : null; })(),
          unitNodesGreen: [...document.querySelectorAll('.unit-row li')].filter((l) => getComputedStyle(l).backgroundColor === 'rgb(46, 125, 79)').length,
          streakNum: document.querySelector('.streak-num .new') ? getComputedStyle(document.querySelector('.streak-num .new')).transform : null,
        }));
        // 1 s later: the pop is still in place (reduced: removed at 900 ms) and nothing started
        await page.waitForTimeout(1000);
        const r2 = await page.evaluate(() => ({ running: document.getAnimations().filter((a) => a.playState === 'running').length, canvas: document.querySelectorAll('canvas.confetti').length, pop: !!document.querySelector('.xp-pop') }));
        out.push(`${mode} ${w} ${hash}: running@100=${JSON.stringify(r.running)} canvas=${r.canvas} pop=${r.pop} drawer=${r.drawer} num=${r.drawerNum} fill=${r.fill} unitGreen=${r.unitNodesGreen} streakNew=${r.streakNum} | @1100 running=${r2.running} canvas=${r2.canvas} pop=${r2.pop}`);
        await ctx.close();
      }
    }
  }
  await browser.close();
  console.log(out.join('\n'));
})();
