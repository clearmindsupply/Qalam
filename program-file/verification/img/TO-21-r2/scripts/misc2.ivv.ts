import { expect, test, type Page } from '@playwright/test';
import { findLesson, partsOf } from '../src/course';
import { gradedCount } from '../src/exercises/run';
import { AT, FAKE_SPEECH, R2_SAMPLER, badgesExcept, daysAgo, focusDesc, log, openWith, r2Log, shot, skipToEnd, statsWith, watch } from './common';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
  await page.addInitScript(R2_SAMPLER);
});

const lum = (c: string) => {
  const m = c.match(/[\d.]+/g)!.map(Number);
  const f = (v: number) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]);
};
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100;
};
/** Text colour and the first opaque background behind it. */
const colours = (page: Page, sel: string) =>
  page.evaluate((s) => {
    return [...document.querySelectorAll(s)].map((e) => {
      let bg = 'rgba(0, 0, 0, 0)';
      for (let p: Element | null = e; p; p = p.parentElement) {
        const b = getComputedStyle(p).backgroundColor;
        if (b && !/rgba\(\d+, \d+, \d+, 0\)/.test(b) && b !== 'transparent') {
          bg = b;
          break;
        }
      }
      if (bg === 'rgba(0, 0, 0, 0)') bg = 'rgb(255, 255, 255)';
      const cs = getComputedStyle(e);
      return { text: e.textContent!.trim().slice(0, 40), color: cs.color, bg, size: cs.fontSize, weight: cs.fontWeight };
    });
  }, sel);

const SIZES4: [number, number][] = [
  [1368, 912],
  [390, 844],
  [1024, 768],
  [1440, 900],
];

for (const [w, h] of SIZES4) {
  test(`r2 goal card, Badges pill focus, Settings headings at ${w}x${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    const done = watch(page, `r2-misc-${w}`);
    const out: Record<string, unknown> = {};
    for (const [goal, vals] of [
      [60, [10, 44, 44, 44, 40, 70, 20]],
      [120, [100, 110, 118, 119, 90, 130, 30]],
    ] as const) {
      const days: Record<string, unknown> = {};
      vals.forEach((xp, i) => (days[daysAgo(6 - i)] = { xp, items: 4, pen: 2, goal }));
      await openWith(page, 'achievements/goal', {
        'qalam.badges.v1': badgesExcept(),
        'qalam.settings.v1': { dailyGoal: goal },
        'qalam.stats.v1': { v: 1, days, keep: {}, backfill: 0, streakShown: daysAgo(0), levelShown: 30 },
      });
      await page.waitForTimeout(400);
      const card = await page.evaluate(() => {
        const h3 = document.querySelector('.ach-goal-head h3') as HTMLElement;
        const span = h3.querySelector('.nowrap') as HTMLElement | null;
        const lh = parseFloat(getComputedStyle(h3).lineHeight) || parseFloat(getComputedStyle(h3).fontSize) * 1.2;
        const line = document.querySelector('.week-goal-line') as HTMLElement | null;
        const lr = line?.getBoundingClientRect();
        const cardEl = document.querySelector('.ach-goal') as HTMLElement;
        const labels = [...document.querySelectorAll('.week-bar-xp')].map((l) => {
          const r = l.getBoundingClientRect();
          const crosses = lr ? lr.top >= r.top - 0.5 && lr.top <= r.bottom + 0.5 : false;
          let top = '';
          if (crosses && lr) {
            const el = document.elementFromPoint(r.left + r.width / 2, lr.top + 0.5);
            top = el ? (el.closest('.week-bar-xp') ? 'label' : String((el as HTMLElement).className)) : 'none';
          }
          return { text: l.textContent, crosses, top, bg: getComputedStyle(l).backgroundColor, w: Math.round(r.width) };
        });
        // What is the background right behind the labels (the card or column)?
        let cardBg = '';
        for (let p: Element | null = document.querySelector('.week-bar-xp')?.parentElement ?? null; p; p = p.parentElement) {
          const b = getComputedStyle(p).backgroundColor;
          if (!/rgba\(\d+, \d+, \d+, 0\)/.test(b)) {
            cardBg = `${b} (${String((p as HTMLElement).className).split(' ')[0]})`;
            break;
          }
        }
        return {
          heading: h3.textContent,
          headingLines: Math.round(h3.getBoundingClientRect().height / lh),
          numberRects: span ? span.getClientRects().length : null,
          changeBtn: (() => {
            const b = document.querySelector('.ach-goal-head button')!.getBoundingClientRect();
            const hb = h3.getBoundingClientRect();
            return { overlapsHeading: b.left < hb.right && hb.left < b.right && b.top < hb.bottom && hb.top < b.bottom };
          })(),
          labels,
          cardBg,
          cardW: Math.round(cardEl.getBoundingClientRect().width),
        };
      });
      out[`goal${goal}`] = card;
      await page.locator('.ach-goal').screenshot({ path: `/tmp/ivv-r2/shots/r2-goal-card-${goal}-${w}.png` });
    }

    // Badges pill from Home, and the other pills, and from Achievements itself.
    const pills: Record<string, string> = {};
    for (const p of ['badges', 'streak', 'goal', 'level']) {
      await openWith(page, '', { 'qalam.badges.v1': badgesExcept(), 'qalam.stats.v1': statsWith(3, 20, { shown: daysAgo(0) }) });
      const pill = page.locator(`#app-screen .stats-bar .pill-${p}`).first();
      if (!(await pill.count()) || !(await pill.isVisible())) {
        pills[p] = 'no pill shown';
        continue;
      }
      await pill.click();
      await page.waitForTimeout(400);
      pills[p] = `${page.url().replace(/^.*#/, '#')} focus ${await focusDesc(page)}`;
    }
    // Already on Achievements (another section), then the Badges pill.
    await openWith(page, 'achievements/streak', { 'qalam.badges.v1': badgesExcept(), 'qalam.stats.v1': statsWith(3, 20, { shown: daysAgo(0) }) });
    const bp = page.locator('#app-screen .stats-bar .pill-badges').first();
    if ((await bp.count()) && (await bp.isVisible())) {
      await bp.click();
      await page.waitForTimeout(400);
      pills['badges-from-achievements'] = `${page.url().replace(/^.*#/, '#')} focus ${await focusDesc(page)}`;
    } else pills['badges-from-achievements'] = 'no pill shown';
    await page.goto(page.url().replace(/#.*$/, '#/achievements/badge-streak'));
    await page.waitForTimeout(400);
    pills['badge-streak'] = await focusDesc(page);
    out.pills = pills;

    // Settings section headings.
    await openWith(page, 'settings', {});
    const hs = await colours(page, '.settings-body h2');
    out.settingsH2 = hs.map((x) => ({ ...x, ratio: ratio(x.color, x.bg) }));
    if (w === 1368) await shot(page, `r2-settings-${w}`);
    out.r2 = await r2Log(page);
    log({ t: 'r2-misc', w, ...out });
    expect(done()).toEqual([]);
  });
}

test('r2 one full celebration sequence, sideways every 50 ms, at 1368 and 390', async ({ page }) => {
  const res: unknown[] = [];
  for (const [w, h] of [
    [1368, 912],
    [390, 844],
  ] as const) {
    await page.setViewportSize({ width: w, height: h });
    const done = watch(page, `r2-seq-${w}`);
    const lesson = findLesson('ak2-l1')!.lesson;
    const almost = { 'ak2-l1': Object.fromEntries(partsOf(lesson).filter((p) => p.id !== 'together').map((p) => [p.id, { best: 1, total: gradedCount(lesson.parts[p.id] ?? []) || 1, at: AT }])) };
    const badges = badgesExcept();
    (badges.earned as Record<string, unknown>).streak = { tier: 1, at: [AT] };
    await openWith(page, 'course/ak2-l1/together', {
      'qalam.course.v1': almost,
      'qalam.badges.v1': badges,
      'qalam.stats.v1': statsWith(13, 8, { levelShown: 1 }),
    });
    await skipToEnd(page);
    await page.waitForTimeout(3600);
    await page.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
    const seen: string[] = [];
    for (let k = 0; k < 8 && (await page.locator('.celebrate').count()); k++) {
      seen.push(`${await page.locator('.celebrate').getAttribute('class')}: ${await page.locator('.cel-h').textContent()}`);
      await page.waitForTimeout(3400);
      await page.locator('.cel-actions').getByRole('button', { name: 'Continue' }).click();
      await page.waitForTimeout(150);
    }
    await page.waitForTimeout(600);
    // Back to the path in the same document: the path node's done animation.
    await page.evaluate(() => (window.location.hash = '#/'));
    await page.waitForTimeout(2500);
    const log1 = await r2Log(page);
    res.push({ w, seen, r2: log1, url: page.url().replace(/^.*#/, '#') });
    expect(done()).toEqual([]);
  }
  log({ t: 'r2-seq', res });
});
