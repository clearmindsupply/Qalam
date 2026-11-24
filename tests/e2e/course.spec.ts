import { expect, test } from '@playwright/test';
import { FAKE_SPEECH, open, penSession, spoken, utterances, writeOnPad } from './helpers';

// Writing a sentence with the simulated pen takes a while, more so with tests running in parallel.
test.describe.configure({ timeout: 90_000 });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
});

test('home lists the modules and their lessons, and a lesson opens to its conversation and parts', async ({ page }) => {
  await open(page);
  await expect(page.getByRole('tab', { name: /Course/ })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('heading', { name: 'Module 1: Letters and sounds' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Module 2: First conversations' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Module 3: Al-Kitaab Part One' })).toBeVisible();
  await expect(page.locator('.lesson-row')).toHaveCount(27);
  await page.locator('.lesson-row', { hasText: 'Greetings' }).click();

  await expect(page).toHaveURL(/#\/course\/m1-l1$/);
  await expect(page.getByRole('heading', { name: 'Greetings', level: 1 })).toBeVisible();
  await expect(page.locator('.dialogue .line')).toHaveCount(5);
  await expect(page.locator('.line-ar').first()).toHaveText('السَّلامُ عَلَيْكُم.');
  await expect(page.locator('.part-row')).toHaveCount(4);
  await expect(page.locator('.part-row .set-title')).toHaveText(['Write', 'Drag and drop', 'Listen and write', 'All together']);
});

test('the continue card starts at the first unfinished part', async ({ page }) => {
  await open(page);
  await expect(page.locator('.continue')).toContainText('Start here');
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await expect(page).toHaveURL(/#\/course\/ab-u2\/written$/);
  await expect(page.getByRole('heading', { name: 'Trace' })).toBeVisible();
});

test('the practice tab has a button for every practice method', async ({ page }) => {
  await open(page);
  await page.getByRole('tab', { name: /Practice/ }).click();
  await expect(page).toHaveURL(/#\/practice$/);
  await expect(page.getByRole('tab', { name: /Practice/ })).toHaveAttribute('aria-selected', 'true');
  for (const name of [
    'Trace',
    'Copy',
    'Write from memory',
    'Listen and write',
    'Listen and answer',
    'Build a sentence',
    'Match pairs',
    'Build a word',
    'Free write',
  ])
    await expect(page.locator('.drill .drill-label', { hasText: new RegExp(`^${name}$`) })).toHaveCount(1);
  await expect(page.locator('.drill:disabled')).toHaveCount(0);
});

test('a practice drill runs a round from the chosen module, then offers a new round', async ({ page }) => {
  await open(page, 'practice');
  await page.getByRole('radio', { name: 'Letters and sounds' }).click();
  await expect(page).toHaveURL(/#\/practice\/ab$/);
  await page.locator('.drill', { hasText: 'Match pairs' }).click();
  await expect(page).toHaveURL(/#\/drill\/match\/ab\/?/);
  await expect(page.locator('.runner-count')).toHaveText('0/4');
  while ((await page.locator('.summary').count()) === 0) await page.getByRole('button', { name: 'Skip' }).first().click();
  await expect(page.getByRole('heading', { name: /Match pairs complete/ })).toBeVisible();
  await page.getByRole('button', { name: 'New round' }).click();
  await expect(page).toHaveURL(/#\/drill\/match\/ab\/2$/);
  await expect(page.locator('.runner-count')).toHaveText('0/4');
  await page.getByRole('button', { name: 'Close lesson' }).click();
  await expect(page).toHaveURL(/#\/practice\/ab$/);
});

test('arrow keys move between the home tabs', async ({ page }) => {
  await open(page);
  await page.getByRole('tab', { name: /Course/ }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(/#\/practice$/);
  await expect(page.getByRole('tab', { name: /Practice/ })).toBeFocused();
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

/**
 * Long lines are drawn from a larger model and scaled to fit the pad, the way a learner
 * writes at their own size. `shift` moves the writing sideways, as a fraction of the pad.
 */
async function big(page: import('@playwright/test').Page, shift = 0) {
  const box = (await page.locator('.pad').boundingBox())!;
  const scale = Math.min(box.width / 1700, box.height / 600) * 0.9;
  return {
    layout: [1700, 600] as [number, number],
    scale,
    dx: (box.width - 1700 * scale) / 2 + shift * box.width,
    dy: (box.height - 600 * scale) / 2,
  };
}

test('listen and write: the audio plays, the sentence stays hidden, and writing it passes', async ({ page }) => {
  await open(page, 'course/m1-l1/listen');
  await expect(page.getByRole('heading', { name: 'Listen and write' })).toBeVisible();
  await expect.poll(async () => (await spoken(page)).map((s) => s.text)).toEqual(['السَّلامُ عَلَيْكُم']);
  await expect(page.locator('.model-card')).toHaveCount(0);
  await expect(page.locator('.ex-write')).not.toContainText('السلام');
  await expect(page.locator('.wslot-blank')).toHaveCount(2);

  await page.getByRole('button', { name: 'Slow' }).click();
  expect((await utterances(page)).at(-1)).toMatchObject({ text: 'السَّلامُ عَلَيْكُم', rate: 0.6 });

  const c = await penSession(page);
  await writeOnPad(page, c, 'السلام عليكم', await big(page));
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
  await expect(page.locator('.wslot.is-ok')).toHaveCount(2);
  await expect(page.locator('.reveal')).toContainText('السَّلامُ عَلَيْكُم');
  await expect(page.locator('.reveal')).toContainText('Hello.');
});

test('listen and answer accepts any of the listed answers', async ({ page }) => {
  await open(page, 'course/m1-l1/listen');
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Skip' }).click();
  await expect(page.getByRole('heading', { name: 'Listen and answer' })).toBeVisible();
  await expect.poll(async () => (await spoken(page)).at(-1)?.text).toBe('كَيْفَ حالُك');

  // The model answer is بخير الحمد لله, but بخير شكرا is also a fine reply to "how are you".
  const c = await penSession(page);
  await writeOnPad(page, c, 'بخير شكرا', await big(page));
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
  await expect(page.locator('.reveal-answer')).toContainText('بخير شكرا');
});

test('check each word as you go: it is spoken, marked, and a wrong one can be rewritten', async ({ page }) => {
  await open(page, 'course/m1-l1/written');
  await page.getByRole('button', { name: 'Skip' }).click();
  await expect(page.locator('.model-card')).toHaveText('وعليكم السلام');
  const checkWord = page.getByRole('button', { name: 'Check word' });
  await expect(checkWord).toBeDisabled();

  const c = await penSession(page);
  await writeOnPad(page, c, 'وعليكم', await big(page, 0.2));
  await checkWord.click();
  await expect(page.locator('.wslot').nth(0)).toHaveClass(/is-ok/);
  await expect(page.locator('.word-note')).toContainText('Right');
  expect((await spoken(page)).at(-1)?.text).toBe('وَعَلَيْكُمُ');
  await expect(checkWord).toBeDisabled();

  // A wrong second word: marked, the right word is spoken, and Rewrite it removes that ink.
  await writeOnPad(page, c, 'شكرا', await big(page, -0.2));
  await checkWord.click();
  await expect(page.locator('.wslot').nth(1)).toHaveClass(/is-bad/);
  expect((await spoken(page)).at(-1)?.text).toBe('السَّلام');
  await page.getByRole('button', { name: 'Rewrite it' }).click();
  await expect(page.locator('.wslot').nth(1)).toHaveClass(/is-current/);
  await expect(page.locator('.wslot').nth(0)).toHaveClass(/is-ok/);

  await writeOnPad(page, c, 'السلام', await big(page, -0.2));
  await checkWord.click();
  await expect(page.locator('.wslot').nth(1)).toHaveClass(/is-ok/);
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
  await expect.poll(async () => (await spoken(page)).at(-1)?.text).toBe('وَعَلَيْكُمُ السَّلام');
});

test('checking the whole sentence names the word that is wrong', async ({ page }) => {
  await open(page, 'course/m1-l5/written');
  await page.getByRole('button', { name: 'Skip' }).click();
  await page.getByRole('button', { name: 'Skip' }).click();
  await expect(page.locator('.model-card')).toHaveText('هذا كتاب');
  const c = await penSession(page);
  await writeOnPad(page, c, 'هذا قلم', await big(page));
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'wrong');
  await expect(page.locator('.result-title')).toHaveText('One word needs another look');
  await expect(page.locator('.wslot').nth(0)).toHaveClass(/is-ok/);
  await expect(page.locator('.wslot').nth(1)).toHaveClass(/is-bad/);
  await expect(page.locator('.hints')).toContainText('كتاب');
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
  await expect(row).toContainText('Best: 0 of 5 first try');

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
