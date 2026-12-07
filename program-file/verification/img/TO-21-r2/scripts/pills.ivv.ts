import { test } from '@playwright/test';
import { FAKE_SPEECH, badgesExcept, daysAgo, focusDesc, log, openWith, statsWith } from './common';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
});
for (const [w, h] of [
  [1368, 912],
  [390, 844],
  [1024, 768],
] as const) {
  test(`r2 pills focus at ${w}x${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    const out: Record<string, string> = {};
    for (const route of ['', 'achievements/streak', 'settings']) {
      for (const p of ['badges', 'streak', 'goal', 'level']) {
        await openWith(page, route, { 'qalam.badges.v1': badgesExcept(), 'qalam.stats.v1': statsWith(3, 20, { shown: daysAgo(0) }) });
        const pill = page.locator(`.pill-${p}:visible`).first();
        if (!(await pill.count())) {
          out[`${route || 'home'}:${p}`] = 'no visible pill';
          continue;
        }
        await pill.click();
        await page.waitForTimeout(400);
        out[`${route || 'home'}:${p}`] = `${page.url().replace(/^.*#/, '#')} focus ${(await focusDesc(page)).slice(0, 40)}`;
      }
    }
    log({ t: 'r2-pills', w, out });
  });
}
