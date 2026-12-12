import { test } from '@playwright/test';
import { FAKE_SPEECH, R2_SAMPLER, badgesExcept, daysAgo, log, openWith, r2Log, shot, skipToEnd, statsWith } from './common';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
  await page.addInitScript(R2_SAMPLER);
});
for (const [w, h] of [
  [1368, 912],
  [390, 844],
] as const) {
  test(`r2 path node done at ${w}x${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await openWith(page, 'course/ab-u1/written', { 'qalam.badges.v1': badgesExcept(), 'qalam.stats.v1': statsWith(0, 30, { shown: daysAgo(0) }) });
    await skipToEnd(page);
    await page.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
    await page.goto(page.url().replace(/#.*$/, '#/'));
    await page.waitForTimeout(250);
    await shot(page, `r2-node-250-${w}`);
    await page.waitForTimeout(1200);
    const x = await r2Log(page);
    log({ t: 'r2-node', w, seen: x?.seen, earlyNames: x?.earlyNames, side: x?.sideFrames, frames: x?.frames, justDone: await page.locator('.is-just-done').count() });
  });
}
