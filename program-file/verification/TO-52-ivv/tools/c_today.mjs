// C and D: Today's new-word checks against the cards shown, its size, and the done card through the day.
import { launch, context, open, go, ls, HEAD, BASE, shot, log, step, pastCelebrations, summary } from './lib.mjs';
const which = process.argv[2] ?? 'head';
const APP = which === 'base' ? BASE : HEAD;
const W = +(process.argv[3] ?? 1368), H = +(process.argv[4] ?? 912);
const F = `CD-${which}-${W}.jsonl`;
const AT = '2026-12-01T00:00:00.000Z';
const b = await launch();

const seeds = {
  newLearner: {},
  // One part of Part One chapter 1 done: its New words parts are not.
  ak1Started: { 'ak1-c1': { written: { best: 0, total: 9, at: AT } } },
  // Like the cold run: Alif Baa Unit 2, chapter 1 and Part Three lesson 1 walked (New words included), and Review due.
  coldRun: null,
};

async function walkToday(p, N) {
  const home = await p.evaluate(() => ({ label: document.querySelector('.today-label')?.textContent, what: document.querySelector('.today-what')?.textContent }));
  await shot(p, `CD-${N}-home-before`);
  await p.getByRole('button', { name: 'Start today', exact: true }).click();
  await pastCelebrations(p);
  const count = await p.locator('.runner-count').textContent();
  const seq = [];
  const shownCards = [];
  let n = 0;
  for (let g = 0; g < 60 && !(await p.locator('.done').count()); g++) {
    if (await p.locator('.ex-intro').count()) {
      const w = (await p.locator('.intro-ar').first().textContent())?.trim();
      shownCards.push(w);
      seq.push(`card ${w}`);
      if (shownCards.length === 1) await shot(p, `CD-${N}-card`);
      await step(p);
      continue;
    }
    if (await p.locator('.ex-choose').count()) {
      const t = (await p.locator('.ex-choose').innerText()).replace(/\s+/g, ' ').slice(0, 110);
      seq.push(`check ${t}`);
      if (!seq.some((s) => s.startsWith('shot-check'))) { await shot(p, `CD-${N}-check`); seq.push('shot-check'); }
    } else if (await p.locator('.ex-write').count()) seq.push('write');
    else seq.push('other');
    await step(p);
    n++;
  }
  await p.waitForTimeout(1200);
  const sum = await summary(p);
  await shot(p, `CD-${N}-today-summary`);
  const review = Object.keys((await ls(p, 'qalam.review.v1')) ?? {});
  return { home, count, seq: seq.filter((s) => s !== 'shot-check'), shownCards, summary: sum, reviewChooseKeys: review.filter((k) => k.startsWith('choose|')) };
}

for (const [name, seed] of Object.entries(seeds)) {
  const ctx = await context(b, { width: W, height: H });
  const p = await ctx.newPage();
  p.setDefaultTimeout(15000);
  const N = `${which}-${W}-${name}`;
  await open(p, APP, '');
  await p.evaluate(() => localStorage.clear());
  if (seed) await p.evaluate((s) => localStorage.setItem('qalam.course.v1', JSON.stringify(s)), seed);
  else {
    // Cold-run-like: walk parts by skipping (New words included), then make every review item due now.
    await open(p, APP, '');
    for (const r of ['course/ab-u2/words-1', 'course/ab-u2/written', 'course/ak1-c1/words-1', 'course/ak1-c1/written', 'course/ak1-c1/drag', 'course/ak3-l1/words-1']) {
      await go(p, r);
      await pastCelebrations(p);
      for (let g = 0; g < 120 && !(await p.locator('.done').count()); g++) await step(p);
      await p.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
      await pastCelebrations(p);
    }
    await p.evaluate(() => {
      const r = JSON.parse(localStorage.getItem('qalam.review.v1') ?? '{}');
      for (const k of Object.keys(r)) r[k].due = Date.now() - 60_000;
      localStorage.setItem('qalam.review.v1', JSON.stringify(r));
      localStorage.removeItem('qalam.today.v1');
    });
  }
  const before = Object.keys((await ls(p, 'qalam.review.v1')) ?? {});
  await open(p, APP, '');
  await pastCelebrations(p);
  const res = await walkToday(p, N);
  // Checks asked today: review keys that are choose items and were not in review before.
  const asked = res.reviewChooseKeys.filter((k) => !before.includes(k));
  log(F, { N, ...res, askedNewChecks: asked });

  // D: back home; the card after Today is done, then after more work and a reload, and on the Practice tab.
  await p.locator('.done-foot').getByRole('button').first().click();
  await pastCelebrations(p);
  await go(p, '');
  await pastCelebrations(p);
  const card = async () => p.evaluate(() => ({ label: document.querySelector('.today-label')?.textContent, what: document.querySelector('.today-what')?.textContent, buttons: [...document.querySelectorAll('.today-card button')].map((x) => x.textContent) }));
  const d1 = await card();
  await shot(p, `CD-${N}-home-after-today`);
  await go(p, 'course/ak1-c1/listen');
  await pastCelebrations(p);
  for (let g = 0; g < 120 && !(await p.locator('.done').count()); g++) await step(p);
  await p.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
  await pastCelebrations(p);
  await open(p, APP, '');
  await pastCelebrations(p);
  const d2 = await card();
  await p.getByRole('tab', { name: /Practice/ }).click();
  const d3 = await card();
  // The next day (the clock moved on a day).
  await p.clock.setSystemTime(new Date(Date.now() + 86_400_000));
  await open(p, APP, '');
  await pastCelebrations(p);
  const d4 = await card();
  let d5 = null;
  if (name === 'coldRun') {
    // Left open across midnight: the clock moves on another day while Home stays open.
    await p.getByRole('tab', { name: /Course/ }).click().catch(() => {});
    const before = await card();
    await p.clock.setSystemTime(new Date(Date.now() + 2 * 86_400_000));
    await p.waitForTimeout(62_000);
    d5 = { before, after62s: await card() };
  }
  log(F, { N, item: 'D', afterToday: d1, afterMoreWorkAndReload: d2, practiceTab: d3, nextDayReload: d4, leftOpenNextDay: d5 });
  await ctx.close();
}
await b.close();
