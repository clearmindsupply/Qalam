import { expect, test } from '@playwright/test';
import { AT, FAKE_SPEECH, SIZES, badgesExcept, daysAgo, focusDesc, log, openWith, sideways, shot, statsWith, watch } from './common';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
});

const typical = () => ({
  'qalam.stats.v1': { ...statsWith(11, 40, { backfill: 0, levelShown: 4, perDay: 44 }) },
  'qalam.badges.v1': {
    v: 1,
    earned: Object.fromEntries(
      ['letters-ab-u1', 'letters-ab-u2', 'letters-ab-u3', 'letters-ab-u4', 'letters-ab-u5', 'first-words'].map((id) => [id, { tier: 1, at: [AT] }]).concat([
        ['words', { tier: 2, at: [AT, AT] }],
        ['streak', { tier: 2, at: [AT, AT] }],
        ['goal', { tier: 1, at: [AT] }],
      ] as never),
    ),
    seen: '',
  },
});

const heavy = () => ({
  'qalam.settings.v1': { dailyGoal: 120 },
  'qalam.stats.v1': { ...statsWith(364, 130, { perDay: 35, levelShown: 22, shown: daysAgo(0), keep: { bestCombo: 57, items: 3100 } }) },
  'qalam.badges.v1': { ...badgesExcept(), seen: '' },
});

for (const [w, h] of SIZES) {
  test(`screens at ${w}x${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    const done = watch(page, `screens-${w}`);
    for (const [seedName, seed] of [
      ['typical', typical()],
      ['heavy', heavy()],
    ] as const) {
      await openWith(page, '', seed);
      await page.waitForTimeout(300);
      const bar = page.locator('.stats-bar:visible').first();
      await expect(bar).toBeVisible();
      const geo = await page.evaluate(() => {
        const b = [...document.querySelectorAll('.stats-bar')].find((x) => (x as HTMLElement).offsetParent)!;
        const all = [...document.querySelectorAll('.stats-bar')].map((x) => x.className + ':' + ((x as HTMLElement).offsetParent ? 'shown' : 'hidden'));
        const r = b.getBoundingClientRect();
        const pills = [...b.querySelectorAll('.stat-pill')].map((p) => {
          const q = p.getBoundingClientRect();
          return { name: p.getAttribute('aria-label'), text: (p as HTMLElement).innerText.replace(/\s+/g, ' '), l: Math.round(q.left), r: Math.round(q.right), w: Math.round(q.width) };
        });
        const tabs = document.querySelector('.tabs')?.getBoundingClientRect();
        return {
          inTabs: !!b.closest('.tabs'),
          bar: [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)],
          tabsRight: tabs ? Math.round(tabs.right) : null,
          pills,
          all,
          vw: document.documentElement.clientWidth,
          fonts: {
            r800: document.fonts.check('800 16px "Qalam Rounded"'),
            r900: document.fonts.check('900 16px "Qalam Rounded"'),
            naskh: document.fonts.check('700 16px "Qalam Naskh"', 'ب'),
            faces: [...document.fonts].map((f) => `${f.family} ${f.weight} ${f.status}`),
          },
        };
      });
      log({ t: 'home', w, seedName, geo, sideways: await sideways(page) });
      await shot(page, `home-${seedName}-${w}`);
      await page.goto(page.url().replace(/#.*$/, '#/practice'));
      await page.waitForTimeout(300);
      log({ t: 'practice', w, seedName, sideways: await sideways(page) });
      await shot(page, `practice-${seedName}-${w}`);
      // Path end row
      await page.goto(page.url().replace(/#.*$/, '#/'));
      await page.waitForTimeout(200);
      const pk = page.locator('.path-keep');
      if (await pk.count()) {
        await pk.scrollIntoViewIfNeeded();
        await page.waitForTimeout(200);
        await shot(page, `pathend-${seedName}-${w}`);
        log({ t: 'pathkeep', w, seedName, text: await pk.innerText(), sideways: await sideways(page) });
      }

      // Achievements
      await page.goto(page.url().replace(/#.*$/, '#/achievements'));
      await page.waitForTimeout(400);
      log({ t: 'ach', w, seedName, sideways: await sideways(page), focus: await focusDesc(page) });
      await shot(page, `ach-${seedName}-${w}`);
      await page.screenshot({ path: `/tmp/ivv-ui/shots/ach-full-${seedName}-${w}.png`, fullPage: true });
      // A badge card opens its detail; Escape closes; focus returns.
      const card = page.locator('.badge-card').nth(1);
      await card.scrollIntoViewIfNeeded();
      await card.click();
      const dlg = page.locator('.badge-dialog');
      await expect(dlg).toBeVisible();
      const f1 = await focusDesc(page);
      await shot(page, `ach-detail-${seedName}-${w}`);
      await page.keyboard.press('Tab');
      const f2 = await focusDesc(page);
      await page.keyboard.press('Escape');
      await expect(dlg).toHaveCount(0);
      const f3 = await focusDesc(page);
      log({ t: 'ach-detail', w, seedName, onOpen: f1, afterTab: f2, afterEsc: f3, sideways: await sideways(page) });
      // Change goal chips
      await page.locator('#goal').scrollIntoViewIfNeeded();
      await page.locator('#goal').getByRole('button', { name: 'Change' }).click();
      await page.waitForTimeout(150);
      await shot(page, `ach-goal-change-${seedName}-${w}`);
      log({ t: 'ach-goal-change', w, seedName, sideways: await sideways(page) });

      // Section routes from the pills
      await page.goto(page.url().replace(/#.*$/, '#/'));
      await page.waitForTimeout(200);
      for (const pill of ['.pill-streak', '.pill-goal', '.pill-level', '.pill-badges']) {
        const el = page.locator(`.stats-bar:visible ${pill}`).first();
        if (!(await el.count())) continue;
        await el.click();
        await page.waitForTimeout(250);
        log({ t: 'pill-route', w, seedName, pill, url: page.url().replace(/^.*#/, '#'), focus: await focusDesc(page) });
        await page.goto(page.url().replace(/#.*$/, '#/'));
        await page.waitForTimeout(150);
      }

      // Settings
      await page.goto(page.url().replace(/#.*$/, '#/settings'));
      await page.waitForTimeout(300);
      const sec = page.getByRole('heading', { name: 'Goals and motion' });
      await sec.scrollIntoViewIfNeeded();
      await page.waitForTimeout(150);
      log({ t: 'settings', w, seedName, sideways: await sideways(page), text: await sec.locator('xpath=..').innerText() });
      await shot(page, `settings-${seedName}-${w}`);

      // Lesson overview, pen check, free write top bars
      for (const r of ['course/ab-u2', 'pen', 'free']) {
        await page.goto(page.url().replace(/#.*$/, `#/${r}`));
        await page.waitForTimeout(400);
        const sb = await page.evaluate(() => {
          const b = [...document.querySelectorAll('.stats-bar')].find((x) => (x as HTMLElement).offsetParent);
          if (!b) return null;
          const r = b.getBoundingClientRect();
          return { cls: b.className, right: Math.round(r.right), pills: b.querySelectorAll('.stat-pill').length };
        });
        log({ t: 'topbar', w, seedName, r, sb, sideways: await sideways(page) });
        await shot(page, `top-${r.replace('/', '-')}-${seedName}-${w}`);
      }
    }
    const bad = done();
    expect(bad).toEqual([]);
  });
}
