import { expect, test } from '@playwright/test';
import { FAKE_SPEECH, open, penSession, spoken, utterances, writeOnPad } from './helpers';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
});

test('home lists the module and its lessons, and a lesson opens to its conversation and parts', async ({ page }) => {
  await open(page);
  await expect(page.getByRole('heading', { name: 'Module 1: First conversations' })).toBeVisible();
  await expect(page.locator('.lesson-row')).toHaveCount(5);
  await page.locator('.lesson-row', { hasText: 'Greetings' }).click();

  await expect(page).toHaveURL(/#\/course\/m1-l1$/);
  await expect(page.getByRole('heading', { name: 'Greetings', level: 1 })).toBeVisible();
  await expect(page.locator('.dialogue .line')).toHaveCount(5);
  await expect(page.locator('.line-ar').first()).toHaveText('السَّلامُ عَلَيْكُم.');
  await expect(page.locator('.part-row')).toHaveCount(4);
  await expect(page.locator('.part-row .set-title')).toHaveText(['Write', 'Drag and drop', 'Listen and write', 'All together']);
});

test('the conversation plays line by line in a man’s and a woman’s voice', async ({ page }) => {
  await open(page, 'course/m1-l1');
  await page.getByRole('button', { name: 'Play conversation' }).click();
  await expect
    .poll(async () => (await spoken(page)).map((s) => [s.text, s.voice]), { timeout: 10_000 })
    .toEqual([
      ['السَّلامُ عَلَيْكُم.', 'hamed'],
      ['وَعَلَيْكُمُ السَّلام.', 'salma'],
      ['كَيْفَ حالُكِ؟', 'hamed'],
      ['بِخَيْر، الحَمْدُ لِلّه. وَأَنْتَ؟', 'salma'],
      ['بِخَيْر، شُكْرًا.', 'hamed'],
    ]);
  await expect(page.getByRole('button', { name: 'Play conversation' })).toBeVisible();
});

test('transliteration and English can be hidden', async ({ page }) => {
  await open(page, 'course/m1-l2');
  await expect(page.locator('.line-tr')).toHaveCount(5);
  await page.getByRole('button', { name: 'Transliteration' }).click();
  await expect(page.locator('.line-tr')).toHaveCount(0);
  await page.getByRole('button', { name: 'English' }).click();
  await expect(page.locator('.line-en')).toHaveCount(0);
  await expect(page.locator('.line-ar')).toHaveCount(5);
});

test('a new word plays from its vowelled form', async ({ page }) => {
  await open(page, 'course/m1-l1');
  await page.getByRole('button', { name: /Hear shukran/ }).click();
  expect((await spoken(page)).map((s) => s.text)).toEqual(['شُكْرًا']);
});

test('listen and write: the audio plays, the answer stays hidden, and writing it passes', async ({ page }) => {
  await open(page, 'course/m1-l1/listen');
  await expect(page.getByRole('heading', { name: 'Listen and write' })).toBeVisible();
  await expect.poll(async () => (await spoken(page)).map((s) => s.text)).toEqual(['شُكْرًا']);
  await expect(page.locator('.model-card')).toHaveCount(0);
  await expect(page.locator('.ex-write')).not.toContainText('شكرا');

  await page.getByRole('button', { name: 'Slow' }).click();
  expect((await utterances(page)).at(-1)).toMatchObject({ text: 'شُكْرًا', rate: 0.6 });

  const c = await penSession(page);
  await writeOnPad(page, c, 'شكرا');
  await page.getByRole('button', { name: 'Check' }).click();
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
  await expect(page.locator('.reveal')).toContainText('شُكْرًا');
  await expect(page.locator('.reveal')).toContainText('thanks');
});

test('listen and answer accepts any of the listed answers', async ({ page }) => {
  await open(page, 'course/m1-l1/listen');
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Skip' }).click();
  await expect(page.getByRole('heading', { name: 'Listen and answer' })).toBeVisible();
  await expect.poll(async () => (await spoken(page)).at(-1)?.text).toBe('كَيْفَ حالُك');

  // The model answer is بخير, but الحمد لله is also a fine reply to "how are you".
  const c = await penSession(page);
  await writeOnPad(page, c, 'الحمد لله');
  await page.getByRole('button', { name: 'Check' }).click();
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
  await expect(page.locator('.reveal-answer')).toContainText('الحمد لله');
});

test('finishing a part marks it done on the lesson and on the home screen', async ({ page }) => {
  await open(page, 'course/m1-l3/listen');
  const skip = page.getByRole('button', { name: 'Skip' });
  // Every skipped item comes back once at the end, so skip each twice.
  while ((await page.locator('.summary').count()) === 0) await skip.click();
  await expect(page.getByRole('heading', { name: /Listen and write complete/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Next: All together' })).toBeVisible();
  await page.getByRole('button', { name: 'Back to lesson' }).click();

  await expect(page).toHaveURL(/#\/course\/m1-l3$/);
  const row = page.locator('.part-row', { hasText: 'Listen and write' });
  await expect(row).toHaveClass(/is-done/);
  await expect(row).toContainText('Best: 0 of 6 first try');

  await page.getByRole('button', { name: 'Course' }).click();
  await expect(page.locator('.lesson-row', { hasText: 'Do you speak Arabic?' })).toContainText('1 of 4 parts done.');
});

test('the last part of a lesson leads to the next lesson', async ({ page }) => {
  await open(page, 'course/m1-l1/together');
  while ((await page.locator('.summary').count()) === 0) {
    const skip = page.getByRole('button', { name: 'Skip' });
    if (await skip.count()) await skip.first().click();
    else await page.getByRole('button', { name: 'Continue' }).click();
  }
  await page.getByRole('button', { name: 'Next lesson' }).click();
  await expect(page).toHaveURL(/#\/course\/m1-l2$/);
  await expect(page.getByRole('heading', { name: 'Names', level: 1 })).toBeVisible();
});
