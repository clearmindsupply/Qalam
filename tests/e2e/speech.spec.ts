import { expect, test } from '@playwright/test';
import { FAKE_SPEECH, open, penSession, spoken, writeOnPad } from './helpers';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
});

test('letters are spoken by name, transliteration is not spoken', async ({ page }) => {
  await open(page, 'run/match');
  await page.locator('.match-col').nth(0).getByRole('button', { name: 'ث', exact: true }).click();
  await page.locator('.match-col').nth(1).getByRole('button', { name: 'th', exact: true }).click();
  expect(await spoken(page)).toEqual([{ text: 'ثَاء', lang: 'ar-SA', voice: 'hamed' }]);
});

test('word tiles are spoken from vowelled text, then the full sentence after checking', async ({ page }) => {
  await open(page, 'run/wordbank');
  await page.locator('.bank').getByRole('button', { name: 'أنا', exact: true }).click();
  await page.locator('.bank').getByRole('button', { name: 'طالب', exact: true }).click();
  await page.getByRole('button', { name: 'Check' }).click();
  await expect.poll(async () => (await spoken(page)).map((s) => s.text)).toEqual(['أَنَا', 'طَالِب', 'أَنَا طَالِبٌ']);
});

test('English tiles are spoken in an English voice', async ({ page }) => {
  await open(page, 'run/wordbank');
  await page.getByRole('button', { name: 'Skip' }).click();
  await page.locator('.bank').getByRole('button', { name: 'book', exact: true }).click();
  expect(await spoken(page)).toEqual([{ text: 'book', lang: 'en-US', voice: 'aria' }]);
});

test('building a word speaks each letter name, then the word', async ({ page }) => {
  await open(page, 'run/build');
  for (const ch of ['ك', 'ت', 'ا', 'ب']) await page.locator('.bank').getByRole('button', { name: ch, exact: true }).click();
  await page.getByRole('button', { name: 'Check' }).click();
  await expect.poll(async () => (await spoken(page)).map((s) => s.text)).toEqual(['كَاف', 'تَاء', 'أَلِف', 'بَاء', 'كِتَاب']);
});

test('the writing pad says what was written after checking', async ({ page }) => {
  await open(page, 'run/trace');
  await page.getByRole('button', { name: 'Hear it' }).click();
  const c = await penSession(page);
  await writeOnPad(page, c, 'ب');
  await page.getByRole('button', { name: 'Check' }).click();
  await expect.poll(async () => (await spoken(page)).map((s) => s.text)).toEqual(['بَاء', 'بَاء']);
});

test('nothing is spoken automatically when spoken feedback is off', async ({ page }) => {
  await open(page, 'settings');
  await page.getByRole('switch', { name: /Speak what you choose and write/ }).uncheck();
  await open(page, 'run/match');
  await page.locator('.match-col').nth(0).getByRole('button', { name: 'ب', exact: true }).click();
  expect(await spoken(page)).toEqual([]);
});
