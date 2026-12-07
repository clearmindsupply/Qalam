import { expect, test, type Page } from '@playwright/test';
import { findLesson, partsOf } from '../../src/course';
import { gradedCount } from '../../src/exercises/run';
import { drillPool } from '../../src/course/drills';
import { itemKey } from '../../src/course/review';
import { isPen, todaySet } from '../../src/course/today';
import { FAKE_SPEECH, open } from './helpers';

/** Home: the Today session on both tabs, Practice scopes, one h1, and a phone-width window. */

test.describe.configure({ timeout: 90_000 });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
});

type Progress = Record<string, Record<string, { best: number; total: number; at: string }>>;
const AT = '2026-12-01T00:00:00.000Z';
/** Every part of a lesson done. A New words record carries the part's real total, or loading drops it (R-44 F6). */
const whole = (id: string) => {
  const lesson = findLesson(id)!.lesson;
  return Object.fromEntries(partsOf(lesson).map((p) => [p.id, { best: 1, total: gradedCount(lesson.parts[p.id] ?? []) || 1, at: AT }]));
};

/** Open the app at a route with this progress and review queue saved, the way it would be after earlier sessions. */
async function openWith(page: Page, route: string, progress: Progress, review: Record<string, unknown> = {}) {
  await open(page, route);
  await page.evaluate(
    ([p, r]) => {
      localStorage.clear();
      localStorage.setItem('qalam.course.v1', JSON.stringify(p));
      localStorage.setItem('qalam.review.v1', JSON.stringify(r));
    },
    [progress, review] as const,
  );
  await page.reload();
  await page.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded');
}

const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test('Today sits on top of both tabs and runs about 12 items, at least half with the pen', async ({ page }) => {
  const progress: Progress = { 'm1-l1': whole('m1-l1'), 'm1-l2': whole('m1-l2'), 'm1-l3': { written: { best: 1, total: 1, at: AT } } };
  // Two missed Word quiz checks are due, so the session opens with them.
  const due = drillPool('words', 'm1-l2').slice(0, 2);
  const review = Object.fromEntries(due.map((ex) => [itemKey(ex), { step: 1, due: Date.now() - 60_000, misses: 1 }]));
  const expected = todaySet(progress as never, review as never, new Date())!;
  const pen = expected.exercises.filter(isPen).length;
  expect(expected.exercises.length).toBe(12);
  expect(pen * 2).toBeGreaterThanOrEqual(expected.exercises.length);

  await openWith(page, '', progress, review);
  const card = page.locator('.today-card');
  await expect(card).toBeVisible();
  await expect(card).toContainText(`12 items, ${pen} with the pen: 2 to review`);
  await page.getByRole('tab', { name: /Practice/ }).click();
  await expect(page.locator('.today-card')).toContainText(`12 items, ${pen} with the pen`);

  await page.getByRole('button', { name: 'Start today' }).click();
  await expect(page).toHaveURL(/#\/today$/);
  await expect(page.locator('.runner-count')).toHaveText('0/12');
  // Review first: the two due checks, then writing.
  await expect(page.locator('.choose-opt').first()).toBeVisible();
  for (let i = 0; i < 2; i++) await page.getByRole('button', { name: 'Skip' }).first().click();
  await expect(page.locator('.pad')).toBeVisible();
  // Leaving goes back to the tab Today was started from.
  await page.getByRole('button', { name: 'Close lesson' }).click();
  await expect(page).toHaveURL(/#\/practice$/);
});

test('a new learner gets Today from the first unit, and can finish it', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Start today' }).click();
  const n = todaySet({}, {}, new Date())!.exercises.length;
  await expect(page.locator('.runner-count')).toHaveText(`0/${n}`);
  while ((await page.locator('.summary').count()) === 0) {
    const skip = page.getByRole('button', { name: 'Skip' });
    if (await skip.count()) await skip.first().click();
    else await page.getByRole('button', { name: 'Continue' }).click();
  }
  await expect(page.getByRole('heading', { name: 'Today complete' })).toBeVisible();
  await page.getByRole('button', { name: 'Back to the course' }).click();
  await expect(page).toHaveURL(/#\/$/);
  // Skipped items went to review, like any round.
  await expect(page.locator('.review-card')).toContainText('due');
});

test('Practice opens on what the learner has studied, and a lesson can be picked within a module', async ({ page }) => {
  // Without progress there is nothing studied: the whole course is the default.
  await open(page, 'practice');
  await expect(page.getByRole('radio', { name: 'What I have studied' })).toHaveCount(0);
  await expect(page.getByRole('radio', { name: 'Whole course' })).toHaveAttribute('aria-checked', 'true');

  const progress: Progress = { 'm1-l2': { written: { best: 1, total: 1, at: AT } }, 'm1-l4': whole('m1-l4') };
  await openWith(page, 'practice', progress);
  const studied = page.getByRole('radio', { name: 'What I have studied' });
  await expect(studied).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByRole('radio', { name: 'Whole course' })).toHaveAttribute('aria-checked', 'false');
  const copy = page.locator('.drill', { hasText: 'Copy' }).first();
  await expect(copy.locator('.drill-count')).toHaveText(`${drillPool('copy', 'studied', progress as never).length} to draw from`);
  await copy.click();
  await expect(page).toHaveURL(/#\/drill\/copy\/studied$/);
  await page.getByRole('button', { name: 'Close lesson' }).click();
  await expect(page).toHaveURL(/#\/practice\/studied$/);

  // The whole course is still there, and stays chosen.
  await page.getByRole('radio', { name: 'Whole course' }).click();
  await expect(page).toHaveURL(/#\/practice\/all$/);
  await expect(copy.locator('.drill-count')).toHaveText(`${drillPool('copy', 'all').length} to draw from`);

  // A module, then one lesson of it.
  await page.getByRole('radio', { name: 'First conversations' }).click();
  await expect(page).toHaveURL(/#\/practice\/m1$/);
  const picker = page.getByRole('combobox', { name: 'Lesson' });
  await expect(picker).toHaveValue('');
  await picker.selectOption('m1-l3');
  await expect(page).toHaveURL(/#\/practice\/m1-l3$/);
  await expect(page.getByRole('radio', { name: 'First conversations' })).toHaveAttribute('aria-checked', 'true');
  await expect(copy.locator('.drill-count')).toHaveText(`${drillPool('copy', 'm1-l3').length} to draw from`);
  await page.locator('.drill', { hasText: 'Write from memory' }).click();
  await expect(page).toHaveURL(/#\/drill\/recall\/m1-l3$/);
  const texts = new Set(drillPool('recall', 'm1-l3').map((ex) => (ex.kind === 'write' ? ex.prompt : '')));
  expect(texts.has((await page.locator('.ex-sub').first().textContent())!.trim())).toBe(true);
  await page.getByRole('button', { name: 'Close lesson' }).click();
  await expect(page).toHaveURL(/#\/practice\/m1-l3$/);
  await expect(picker).toHaveValue('m1-l3');
  await picker.selectOption('');
  await expect(page).toHaveURL(/#\/practice\/m1$/);
});

test('Home has one h1, the app name, and no sideways scroll on a phone', async ({ page }) => {
  await open(page);
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('Qalam');
  await page.getByRole('tab', { name: /Practice/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);

  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ['', 'practice', 'practice/ak1']) {
    await openWith(page, route, { 'ak1-c2': whole('ak1-c2') });
    await expect(page.locator('.today-card')).toBeVisible();
    expect(await sideways(page), route || 'course').toBe(0);
    await expect(page.getByRole('button', { name: 'Settings' })).toBeInViewport();
  }
});
