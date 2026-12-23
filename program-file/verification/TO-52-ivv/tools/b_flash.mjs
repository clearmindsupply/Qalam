// B: is the praise word painted for a frame before it is hidden, on an all-skipped finish? rAF sees what the next paint shows.
import { launch, context, open, go, HEAD, BASE, log, step, pastCelebrations } from './lib.mjs';
const b = await launch();
for (const [tag, APP] of [['head', HEAD]])
  for (const route of ['course/ab-u2/written', 'drill/match/ab/1', 'keep']) {
    const ctx = await context(b);
    const p = await ctx.newPage();
    await open(p, APP, '');
    await pastCelebrations(p);
    await go(p, route);
    await pastCelebrations(p);
    await p.evaluate(() => {
      window.__frames = [];
      const tick = () => {
        const w = document.querySelector('.done-word');
        if (document.querySelector('.done')) window.__frames.push(w ? `praise:${w.textContent}` : 'none');
        if (window.__frames.length < 30) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    if (route === 'keep') {
      for (let n = 0; n < 3; ) { if (await p.locator('.ex-intro').count()) { await step(p); continue; } await p.getByRole('button', { name: 'Skip', exact: true }).click(); await p.waitForTimeout(150); n++; }
      await p.getByRole('button', { name: 'Finish' }).click();
    } else for (let g = 0; g < 40 && !(await p.locator('.done').count()); g++) await step(p);
    await p.waitForTimeout(1500);
    const frames = await p.evaluate(() => window.__frames);
    log('B-flash.jsonl', { tag, route, framesWithDone: frames.length, praiseFrames: frames.filter((f) => f !== 'none').length, first: frames.slice(0, 5) });
    await ctx.close();
  }
await b.close();
