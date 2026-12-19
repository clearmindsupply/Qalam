import { expect, test } from '@playwright/test';
import { findLesson, partSet } from '../src/course';
import { FAKE_SPEECH, badgesExcept, daysAgo, openWith, penSession, statsWith, writeOnPad, shot, log } from './common';
import { inkPixels } from '../tests/e2e/helpers';
test.beforeEach(async ({ page }) => { await page.addInitScript(FAKE_SPEECH); });
for (const [w, h, wait] of [[1368, 912, 2900], [1368, 912, 0]] as const)
test(`dbg ${w} wait ${wait}`, async ({ page }) => {
  await page.setViewportSize({ width: w, height: h });
  await openWith(page, 'course/ab-u1/written', { 'qalam.badges.v1': badgesExcept(), 'qalam.stats.v1': statsWith(0, 58, { shown: daysAgo(0) }) });
  const c = await penSession(page);
  const set = partSet(findLesson('ab-u1')!.lesson, 'written');
  for (let n = 0; n < 8 && !(await page.locator('.done').count()); n++) {
    if (await page.locator('.ex-intro').count()) { await page.locator('.checkbar .btn-primary').click(); continue; }
    const prompt = await page.locator('.ex-write .ex-sub').textContent();
    const ex = set.exercises.find((e) => e.kind === 'write' && e.prompt === prompt)!;
    if (ex.kind !== 'write') throw new Error('x');
    await writeOnPad(page, c, ex.text);
    const ink = await inkPixels(page);
    const st = await page.evaluate(() => ({ cls: document.querySelector('.pad')?.className, locked: document.querySelector('.pad')?.getAttribute('data-locked'), check: (document.querySelector('.checkbar .btn-primary') as HTMLButtonElement)?.disabled, active: document.activeElement?.className, pop: document.querySelectorAll('.xp-pop').length, drawer: document.querySelectorAll('.goal-drawer').length, padBox: document.querySelector('.pad')?.getBoundingClientRect().toJSON(), top: document.elementFromPoint(600, 400)?.className }));
    log({ t: 'dbg', w, wait, n, prompt, ink, st });
    if (st.check) { await shot(page, `dbg-${w}-${wait}-${n}`); break; }
    await page.getByRole('button', { name: 'Check', exact: true }).click();
    await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
    await page.waitForTimeout(wait);
    await page.locator('.checkbar').getByRole('button', { name: 'Continue' }).click();
  }
});
