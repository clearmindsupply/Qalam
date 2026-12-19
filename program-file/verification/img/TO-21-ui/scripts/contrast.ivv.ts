import { expect, test, type Page } from '@playwright/test';
import { findLesson, partSet } from '../src/course';
import { contrastAudit } from './audit';
import { AT, FAKE_SPEECH, badgesExcept, daysAgo, log, openWith, penDrag, penSession, skipToEnd, statsWith, writeOnPad } from './common';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
});
const today = daysAgo(0);
const rec = async (page: Page, where: string) => log({ t: 'contrast', w: 1368, ...(await contrastAudit(page, where)) });

test('contrast audit of every gamify surface at 1368', async ({ page }) => {
  await page.setViewportSize({ width: 1368, height: 912 });
  const seed = {
    'qalam.stats.v1': statsWith(11, 40, { levelShown: 4, perDay: 44 }),
    'qalam.badges.v1': { ...badgesExcept('words', 'sentences', 'module-ak3', 'in-a-row'), seen: '' },
    'qalam.course.v1': { 'ab-u1': { written: { best: 1, total: 1, at: AT } } },
  };
  await openWith(page, '', seed);
  await page.waitForTimeout(400);
  await rec(page, 'home');
  await page.goto(page.url().replace(/#.*$/, '#/practice'));
  await page.waitForTimeout(300);
  await rec(page, 'practice');
  await page.goto(page.url().replace(/#.*$/, '#/achievements/level'));
  await page.waitForTimeout(400);
  await page.locator('#goal').getByRole('button', { name: 'Change' }).click();
  await rec(page, 'ach-top');
  for (const y of [700, 1400, 2100]) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(150);
    await rec(page, `ach-${y}`);
  }
  await page.locator('.badge-card').first().click();
  await page.waitForTimeout(200);
  await rec(page, 'ach-detail');
  await page.keyboard.press('Escape');
  await page.goto(page.url().replace(/#.*$/, '#/settings'));
  await page.getByRole('heading', { name: 'Goals and motion' }).scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  await rec(page, 'settings');

  // Lesson: choose W1 and S; pen W1; right answer with pop and drawer; complete screen.
  await openWith(page, 'course/m1-l1/words-1', { 'qalam.badges.v1': badgesExcept(), 'qalam.stats.v1': statsWith(0, 20, { shown: today }) });
  for (let g = 0; g < 30 && !(await page.locator('.ex-choose').count()); g++) {
    if (await page.locator('.ex-intro').count()) await page.locator('.checkbar .btn-primary').click();
    else await page.locator('.checkbar').getByRole('button', { name: 'Skip', exact: true }).click();
  }
  await page.locator('.choose-opt').first().click();
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await page.waitForTimeout(900);
  await rec(page, `choose-${await page.locator('.checkbar').getAttribute('data-state')}`);

  await openWith(page, 'course/ab-u1/written', { 'qalam.badges.v1': badgesExcept(), 'qalam.stats.v1': statsWith(4, 58, { shown: today }) });
  const c = await penSession(page);
  const set = partSet(findLesson('ab-u1')!.lesson, 'written');
  let i = 0;
  for (let g = 0; g < 20 && !(await page.locator('.done').count()); g++) {
    if (await page.locator('.ex-intro').count()) {
      await page.locator('.checkbar .btn-primary').click();
      continue;
    }
    if (i === 1) {
      const b = (await page.locator('.pad').boundingBox())!;
      await penDrag(c, [b.x + b.width * 0.45, b.y + b.height * 0.5], [b.x + b.width * 0.55, b.y + b.height * 0.52]);
      await page.getByRole('button', { name: 'Check', exact: true }).click();
      await page.waitForTimeout(900);
      await rec(page, 'pen-w1');
      await page.locator('.checkbar').getByRole('button', { name: 'Continue' }).click();
      i++;
      continue;
    }
    const prompt = await page.locator('.ex-write .ex-sub').textContent();
    const ex = set.exercises.find((e) => e.kind === 'write' && e.prompt === prompt);
    if (ex?.kind !== 'write') throw new Error('no item');
    await writeOnPad(page, c, ex.text);
    const btn = page.getByRole('button', { name: 'Check', exact: true });
    if (await btn.isDisabled()) {
      await page.getByRole('button', { name: 'Skip', exact: true }).click();
      continue;
    }
    await btn.click();
    if (i === 0) {
      await page.waitForTimeout(600);
      await rec(page, 'xp-pop');
      await page.waitForTimeout(600);
      await rec(page, 'xp-drawer-crossed');
    }
    i++;
    await page.locator('.checkbar').getByRole('button', { name: 'Continue' }).click();
  }
  await expect(page.locator('.done')).toBeVisible();
  await page.waitForTimeout(3200);
  await rec(page, 'complete');

  // Overlays: streak 5 (week strip with a rest day?), a tiered slate badge, a green badge.
  await openWith(page, 'course/ab-u1/written', { 'qalam.badges.v1': badgesExcept('letters-ab-u1', 'first-words'), 'qalam.stats.v1': statsWith(4, 5) });
  await skipToEnd(page);
  await page.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
  for (let k = 0; k < 4 && (await page.locator('.celebrate').count()); k++) {
    await page.waitForTimeout(3000);
    await rec(page, `overlay-${await page.locator('.cel-h').textContent()}`);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
  }
});
