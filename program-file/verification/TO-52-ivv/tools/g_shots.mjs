// B and G (13, 14, 15, 16, 18): reproduce on df97194, confirm on 7bd95ff, at 1368x912 and 390x844, with screenshots.
import { launch, context, open, go, ls, HEAD, BASE, shot, log, step, skipToEnd, summary, pastCelebrations, spoken, forget } from './lib.mjs';
const F = 'BG.jsonl';
const b = await launch();
for (const [tag, APP] of [['base', BASE], ['head', HEAD]])
  for (const [W, H] of [[1368, 912], [390, 844]]) {
    const ctx = await context(b, { width: W, height: H });
    await ctx.route('https://api.anthropic.com/**', (r) =>
      r.fulfill({ status: 401, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ type: 'error', error: { type: 'authentication_error', message: 'invalid x-api-key' } }) }),
    );
    const p = await ctx.newPage();
    p.setDefaultTimeout(15000);
    const N = `${tag}-${W}`;
    await open(p, APP, '');
    await p.evaluate(() => localStorage.clear());
    await open(p, APP, '');
    await p.waitForTimeout(800);
    // G14 and G18: the first screen.
    const first = await p.evaluate(() => ({
      today: document.querySelector('.today-what')?.textContent,
      pill: document.querySelector('.home-stats-narrow .pill-goal, .stats-bar .pill-goal')?.innerText?.trim(),
      pillShortVisible: (() => { const e = document.querySelector('.home-stats-narrow .pill-goal .pill-short'); return !!e && getComputedStyle(e).display !== 'none'; })(),
    }));
    await shot(p, `G-${N}-01-first-screen`);
    log(F, { N, item: 'G14 G18 first screen', ...first });

    // B: a part with every item skipped.
    await go(p, 'course/ab-u2/written');
    await skipToEnd(p);
    await p.waitForTimeout(2200);
    const s = await summary(p);
    await shot(p, `B-${N}-02-all-skipped-summary`);
    log(F, { N, item: 'B all skipped summary', summary: s });
    await p.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
    const cel = await pastCelebrations(p);
    log(F, { N, item: 'B after Back to lesson', celebrations: cel, dayXp: Object.values((await ls(p, 'qalam.stats.v1'))?.days ?? {})[0] ?? null });

    // B: a practice round with every item skipped (drill), and Today with every item skipped.
    await go(p, 'drill/match/ab/1');
    await skipToEnd(p);
    await p.waitForTimeout(1500);
    log(F, { N, item: 'B drill round all skipped', summary: await summary(p) });
    await shot(p, `B-${N}-03-drill-all-skipped`);

    // G14 in a part: the compact bar.
    await go(p, 'course/ab-u2/drag');
    await pastCelebrations(p);
    await p.waitForTimeout(700);
    log(F, { N, item: 'G14 lesson bar', pill: await p.locator('.runner-top .pill-goal').innerText().catch(() => null) });
    await shot(p, `G-${N}-04-lesson-bar`);

    // G16: Unit 2 Drag and drop, the letters-to-sounds Match.
    await forget(p);
    const col = p.locator('.ex-match .match-col').nth(1);
    const cards = await col.getByRole('button').allTextContents();
    for (const t of ['th as in think', 'b', 't']) {
      const btn = col.getByRole('button', { name: t, exact: true });
      if (await btn.count()) { await btn.click(); await p.waitForTimeout(250); }
    }
    log(F, { N, item: 'G16 sound cards tapped', cards, spoken: (await spoken(p)).map((x) => `${x.lang} ${x.text}`) });
    await shot(p, `G-${N}-05-match-sounds`);

    // G13: Part One chapter 1 Drag and drop, "I'm an Egyptian student.", a wrong answer.
    await go(p, 'course/ak1-c1/drag');
    await pastCelebrations(p);
    await step(p); // skip the match
    await p.locator('.bank').waitFor();
    const tiles = p.locator('.bank button');
    await tiles.last().click();
    await p.getByRole('button', { name: 'Check', exact: true }).click();
    await p.waitForFunction(() => document.querySelector('.checkbar')?.getAttribute('data-state') === 'wrong');
    await p.waitForTimeout(1500);
    const slip = await p.locator('.slip').innerText();
    log(F, { N, item: 'G13 slip', slip, doubleStop: /[.?!]”\./.test(slip) });
    await shot(p, `G-${N}-06-slip`);

    // G15: Settings, Test connection refused (mocked 401).
    await go(p, 'settings');
    await pastCelebrations(p);
    await p.getByPlaceholder('sk-ant-api…').fill('sk-ant-test');
    await p.getByRole('button', { name: 'Test connection' }).click();
    await p.locator('.msg-bad').waitFor();
    const msg = await p.locator('.msg-bad').innerText();
    await p.locator('.msg-bad').scrollIntoViewIfNeeded();
    await shot(p, `G-${N}-07-test-connection-401`);
    log(F, { N, item: 'G15 test connection 401', msg });

    // G14 on titled screens at 390: Achievements and Settings bars.
    for (const r of ['achievements', 'settings']) {
      await go(p, r);
      await pastCelebrations(p);
      await p.waitForTimeout(400);
      log(F, { N, item: `G14 ${r} bar`, pill: await p.locator('.pill-goal').first().innerText().catch(() => null), sideways: await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) });
    }
    // Home after XP, for the goal pill with a number.
    await go(p, '');
    await pastCelebrations(p);
    await p.waitForTimeout(500);
    log(F, { N, item: 'G14 home after a drill', pill: await p.locator('.home-stats-narrow .pill-goal, .stats-bar .pill-goal').first().innerText().catch(() => null) });
    await shot(p, `G-${N}-08-home-after`);
    await ctx.close();
  }
await b.close();
