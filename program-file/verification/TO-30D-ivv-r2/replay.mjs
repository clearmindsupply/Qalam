// IV&V TO-30D: replay the sweep, the lift and the wait line in the mockups by clicking the pad,
// sample frames, and check reduced motion (OS emulation) and the .reduce-motion class backstops.
import { createRequire } from 'node:module';
const require = createRequire('/home/claude/qalam/package.json');
const { chromium } = require('playwright-core');
const DIR = '/home/claude/qalam/program-file/baseline/flow';
const OUT = '/tmp/ivv30r2/shots';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const out = {};
for (const [f, vp] of [['02-ink-to-print-1368.html', [1368, 912]], ['04-line-full-1368.html', [1368, 912]], ['01-write-word-2-1368.html', [1368, 912]]]) {
  const ctx = await browser.newContext({ viewport: { width: vp[0], height: vp[1] } });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  page.on('console', (m) => errs.push(m.type() + ': ' + m.text()));
  await page.goto('file://' + DIR + '/' + f);
  await page.waitForTimeout(800);
  await page.click('.pad', { position: { x: 30, y: 30 } });
  const frames = [];
  for (const t of [60, 200, 330, 520]) {
    await page.waitForTimeout(t - (frames.length ? [60, 200, 330, 520][frames.length - 1] : 0));
    const st = await page.evaluate(() => {
      const anims = document.getAnimations().map((a) => ({ name: a.animationName, state: a.playState, t: Math.round(a.currentTime ?? -1) }));
      const caret = document.querySelector('.flow-caret');
      const cs = caret ? getComputedStyle(caret) : null;
      const sets = [...document.querySelectorAll('.flow-set')].map((e) => getComputedStyle(e).opacity + '/' + getComputedStyle(e).transform);
      const word = document.querySelector('.flow-set.is-sweeping .flow-word');
      return { anims, caretRight: cs?.right, caretOpacity: cs?.opacity, sets, clip: word ? getComputedStyle(word).clipPath : null };
    });
    frames.push(st);
    await page.screenshot({ path: `${OUT}/replay-${f.replace('.html', '')}-${t}.png`, clip: { x: 100, y: 230, width: 1170, height: 280 } });
  }
  out[f] = { errs, frames };
  await ctx.close();
}
// Reduced motion: OS emulation, and the root class.
for (const mode of ['os', 'class']) {
  const ctx = await browser.newContext({ viewport: { width: 1368, height: 912 }, reducedMotion: mode === 'os' ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  await page.goto('file://' + DIR + '/02-ink-to-print-1368.html');
  if (mode === 'class') await page.evaluate(() => document.documentElement.classList.add('reduce-motion'));
  await page.waitForTimeout(500);
  await page.click('.pad', { position: { x: 30, y: 30 } });
  await page.waitForTimeout(50);
  const r = await page.evaluate(() => ({
    anims: document.getAnimations().length,
    caret: document.querySelector('.flow-caret') ? getComputedStyle(document.querySelector('.flow-caret')).display : 'none-el',
    inkOut: document.querySelector('.flow-ink-out') ? getComputedStyle(document.querySelector('.flow-ink-out')).display : 'none-el',
    wordClip: getComputedStyle(document.querySelector('.flow-set .flow-word')).clipPath,
  }));
  out['reduced-' + mode] = r;
  await page.screenshot({ path: `${OUT}/reduced-${mode}-02.png`, clip: { x: 100, y: 230, width: 1170, height: 280 } });
  await ctx.close();
}
await browser.close();
console.log(JSON.stringify(out, null, 1));
