// E extras on head and base: two pages queued over an item; a heard check under a page; an item with no page (timing); B: does the praise word flash before it is hidden?
import { launch, context, open, go, HEAD, BASE, log, step, pastCelebrations, spoken, forget } from './lib.mjs';
const F = 'E-more.jsonl';
const b = await launch();
const today = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();
const keep = { items: 0, right: 0, words: 0, sentences: 0, sessions: 0, bestCombo: 0, seen: [] };
const AT = '2026-12-01T00:00:00.000Z';
const both = {
  'qalam.stats.v1': { v: 1, days: {}, keep, backfill: 300, streakShown: today, levelShown: 1 },
  'qalam.course.v1': { 'ak1-c1': { written: { best: 0, total: 9, at: AT }, listen: { best: 0, total: 7, at: AT } } },
  'qalam.badges.v1': { v: 1, earned: {}, seen: '' },
};
for (const [tag, APP] of [['base', BASE], ['head', HEAD]]) {
  // 1. Level and badge pages queued; a dictation opens under them.
  for (const [tname, route] of [['dictation', 'course/ak1-c2/listen'], ['card', 'course/ak1-c2/words-1']]) {
    const ctx = await context(b);
    const p = await ctx.newPage();
    p.setDefaultTimeout(15000);
    await open(p, APP, '');
    await p.evaluate((s) => { localStorage.clear(); for (const [k, v] of Object.entries(s)) localStorage.setItem(k, JSON.stringify(v)); }, both);
    let target = route;
    if (!target) {
      // A New words part whose first check is "Which word did you hear?": find it by walking a part to its first heard check.
      target = 'course/ak1-c2/words-1';
    }
    await open(p, APP, 'course/ab-u2/drag');
    await step(p);
    await forget(p);
    await go(p, '');
    await p.locator('.celebrate').waitFor({ timeout: 4000 }).catch(() => {});
    if (tname === 'heard-check') {
      // Move to the part; skip its cards and items under the page is not possible (inert), so open the part at a heard check by its index.
      await go(p, target);
    } else await go(p, target);
    await p.waitForTimeout(1500);
    const under = await spoken(p);
    const pages = [];
    const afterEach = [];
    for (let i = 0; i < 6 && (await p.locator('.celebrate').count()); i++) {
      pages.push((await p.locator('.celebrate').innerText()).replace(/\s+/g, ' ').slice(0, 40));
      await p.locator('.celebrate').getByRole('button', { name: 'Continue' }).click();
      await p.waitForTimeout(900);
      afterEach.push((await spoken(p)).length);
    }
    await p.waitForTimeout(800);
    const all = await spoken(p);
    log(F, { tag, case: `two pages queued, ${tname}`, route: target, pages, spokenUnder: under.map((x) => x.text), spokenCountAfterEachClose: afterEach, spokenAll: all.map((x) => `${x.overlay ? 'UNDER' : 'clear'} ${x.text}`) });
    await ctx.close();
  }
  // 2. No page: the item speaks on its own, about 350 ms after it opens.
  {
    const ctx = await context(b);
    const p = await ctx.newPage();
    await open(p, APP, '');
    await p.evaluate(() => localStorage.clear());
    await open(p, APP, '');
    await pastCelebrations(p);
    await forget(p);
    const t0 = await p.evaluate(() => Date.now());
    await go(p, 'course/ak1-c2/listen');
    await p.waitForTimeout(1500);
    const s = await spoken(p);
    log(F, { tag, case: 'no page: a dictation opens', spoken: s.map((x) => `${x.t - t0} ms ${x.text}`) });
    // 3. B: watch for the praise word at the moment a skipped part finishes.
    await p.evaluate(() => {
      window.__praiseSeen = 0;
      new MutationObserver(() => { if (document.querySelector('.done-word')) window.__praiseSeen++; }).observe(document.body, { childList: true, subtree: true });
    });
    await go(p, 'course/ab-u2/written');
    for (let g = 0; g < 40 && !(await p.locator('.done').count()); g++) await step(p);
    await p.waitForTimeout(1500);
    log(F, { tag, case: 'B: praise word in the DOM at any moment after an all-skipped finish', praiseSeenMutations: await p.evaluate(() => window.__praiseSeen) });
    await ctx.close();
  }
}
await b.close();
