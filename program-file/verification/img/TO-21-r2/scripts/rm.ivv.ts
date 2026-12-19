import { expect, test } from '@playwright/test';
import { findLesson, partSet } from '../src/course';
import { FAKE_SPEECH, badgesExcept, daysAgo, focusDesc, log, openWith, penDrag, penSession, statsWith, writeOnPad } from './common';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
});

for (const mode of ['os', 'setting'] as const) {
  for (const [w, h] of [
    [1368, 912],
    [390, 844],
  ] as const) {
    test(`r2 reduced motion (${mode}): the drawer shows at once at ${w}x${h}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      if (mode === 'os') await page.emulateMedia({ reducedMotion: 'reduce' });
      await openWith(page, 'course/ab-u1/written', {
        'qalam.badges.v1': badgesExcept(),
        'qalam.stats.v1': statsWith(0, 50, { shown: daysAgo(0) }),
        ...(mode === 'setting' ? { 'qalam.settings.v1': { motion: 'reduced' } } : {}),
      });
      const c = await penSession(page);
      const set = partSet(findLesson('ab-u1')!.lesson, 'written');
      for (let g = 0; g < 6; g++) {
        if (await page.locator('.ex-intro').count()) {
          await page.locator('.checkbar .btn-primary').click();
          continue;
        }
        const prompt = await page.locator('.ex-write .ex-sub').textContent();
        const ex = set.exercises.find((e) => e.kind === 'write' && e.prompt === prompt);
        if (ex?.kind !== 'write') throw new Error('no item');
        await writeOnPad(page, c, ex.text);
        const btn = page.getByRole('button', { name: 'Check', exact: true });
        if (await btn.isDisabled()) {
          const b = (await page.locator('.pad').boundingBox())!;
          await penDrag(c, [b.x + b.width / 2, b.y + b.height * 0.25], [b.x + b.width / 2, b.y + b.height * 0.72], 20);
        }
        await page.evaluate(() => {
          const w = window as unknown as { __v: string[] };
          w.__v = [];
          const t0 = performance.now();
          const step = () => {
            const d = document.querySelector('.goal-drawer');
            w.__v.push(`${Math.round(performance.now() - t0)}:${d ? getComputedStyle(d).visibility : 'none'}`);
            if (performance.now() - t0 < 400) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        });
        await btn.click();
        await page.waitForTimeout(500);
        const v = await page.evaluate(() => (window as unknown as { __v: string[] }).__v);
        const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').map((a) => (a as CSSAnimation).animationName));
        const firstDrawer = v.find((x) => !x.endsWith('none'));
        log({ t: 'r2-rm', mode, w, state: await page.locator('.checkbar').getAttribute('data-state'), firstDrawer, hidden: v.filter((x) => x.endsWith('hidden')).length, visible: v.filter((x) => x.endsWith('visible')).length, runningAt500: running, cls: await page.evaluate(() => document.documentElement.className) });
        break;
      }
    });
  }
}

for (const [w, h] of [
  [1368, 912],
  [390, 844],
] as const) {
  test(`r2 badge detail dialog: tap inside, then Escape, at ${w}x${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await openWith(page, 'achievements/badges', { 'qalam.badges.v1': badgesExcept('words') });
    const card = page.locator('.badge-card').nth(3);
    const id = await card.getAttribute('id');
    await card.click();
    const dialog = page.locator('.badge-dialog');
    await expect(dialog).toBeVisible();
    const box = (await dialog.boundingBox())!;
    const cdp = await penSession(page);
    await penDrag(cdp, [box.x + 14, box.y + 14], [box.x + 15, box.y + 14], 2);
    const afterTap = await focusDesc(page);
    await page.keyboard.press('Tab');
    const afterTab = await focusDesc(page);
    await page.mouse.click(box.x + 14, box.y + 14);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    log({ t: 'r2-dialog', w, opener: id, afterTap, afterTab, open: await dialog.count(), focusAfterEscape: await focusDesc(page) });
  });
}
