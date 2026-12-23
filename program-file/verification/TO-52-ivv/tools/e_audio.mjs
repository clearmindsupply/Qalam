// E: an item that opens under a level, badge or goal page: does its opening audio play under the page, and once it closes?
import { launch, context, open, go, ls, HEAD, BASE, shot, log, step, pastCelebrations, spoken, forget } from './lib.mjs';
const F = 'E.jsonl';
const b = await launch();
const today = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();
const keep = { items: 0, right: 0, words: 0, sentences: 0, sessions: 0, bestCombo: 0, seen: [] };
const AT = '2026-12-01T00:00:00.000Z';
const cases = {
  // Level 3 queued by the next grant (300 XP from before stats were kept).
  level: { 'qalam.stats.v1': { v: 1, days: {}, keep, backfill: 300, streakShown: today, levelShown: 1 } },
  // Sentences written badge queued by the next grant: Part One chapter 1 Write finished before `wrote` existed (9 sentences) plus Listen and write (7).
  badge: {
    'qalam.stats.v1': { v: 1, days: {}, keep, backfill: 0, streakShown: today, levelShown: 50 },
    'qalam.course.v1': { 'ak1-c1': { written: { best: 0, total: 9, at: AT }, listen: { best: 0, total: 7, at: AT } } },
    'qalam.badges.v1': { v: 1, earned: {}, seen: '' },
  },
  // Daily goal: 59 of 60 XP today, so the next right answer meets it (the goal badge page).
  goal: { 'qalam.stats.v1': { v: 1, days: { [today]: { xp: 60, items: 5, pen: 2, goal: 60 } }, keep, backfill: 0, streakShown: today, levelShown: 50 }, 'qalam.badges.v1': { v: 1, earned: {}, seen: '' } },
};
// Items whose opening audio plays when they open: a dictation (Listen and write), a New words card.
const targets = { dictation: 'course/ak1-c2/listen', card: 'course/ak1-c1/words-4' };

for (const [tag, APP] of [['base', BASE], ['head', HEAD]])
  for (const [W, H] of [[1368, 912], [390, 844]])
    for (const [cname, seed] of Object.entries(cases))
      for (const [tname, troute] of Object.entries(targets)) {
        if (W === 390 && tname === 'card') continue;
        const ctx = await context(b, { width: W, height: H });
        const p = await ctx.newPage();
        p.setDefaultTimeout(15000);
        const N = `${tag}-${W}-${cname}-${tname}`;
        await open(p, APP, '');
        await p.evaluate((s) => { localStorage.clear(); for (const [k, v] of Object.entries(s)) localStorage.setItem(k, JSON.stringify(v)); }, seed);
        // A grant: one item skipped (level, badge) or answered right (goal) in a part with no opening audio.
        await open(p, APP, 'course/ab-u2/drag');
        await step(p);
        await forget(p);
        await go(p, '');
        const dialog = p.locator('.celebrate');
        const opened = await dialog.waitFor({ timeout: 4000 }).then(() => true).catch(() => false);
        const pageText = opened ? (await dialog.innerText()).replace(/\s+/g, ' ').slice(0, 80) : null;
        await go(p, troute);
        await p.waitForTimeout(1800);
        const under = await spoken(p);
        if (W === 1368 || tname === 'dictation') await shot(p, `E-${N}-page-over-item`);
        let after = null;
        if (opened) {
          const n = await pastCelebrations(p);
          await p.waitForTimeout(1500);
          after = await spoken(p);
          if (W === 1368 || tname === 'dictation') await shot(p, `E-${N}-after-continue`);
        }
        log(F, { N, pageOpened: opened, pageText, spokenUnderPage: under.map((x) => `${x.overlay ? 'UNDER' : 'clear'} ${x.text}`), spokenAfterClose: after?.slice(under.length).map((x) => `${x.overlay ? 'UNDER' : 'clear'} ${x.text}`) ?? null });
        await ctx.close();
      }
await b.close();
