import { expect, test } from '@playwright/test';
import { FAKE_SPEECH, flowGeom, lineInk, open, penSession, spoken, writeOnPad, writePadPaths } from './helpers';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
});

test('letters are spoken by name, transliteration is not spoken', async ({ page }) => {
  await open(page, 'run/match');
  await page.locator('.match-col').nth(0).getByRole('button', { name: 'ث', exact: true }).click();
  await page.locator('.match-col').nth(1).getByRole('button', { name: 'th', exact: true }).click();
  expect(await spoken(page)).toEqual([{ text: 'ثَاء', lang: 'ar-SA', voice: 'hamed' }]);
});

// Cold run TO-51 item 16 (TO-52 G): a sound card with vowels in it ("th as in think", "long a") was read
// aloud in English, while "b" and "t" stayed silent. Sound and transliteration cards stay silent;
// a meaning card is still spoken in English.
test('Match cards that say a sound, such as "th as in think", are not spoken; meanings are', async ({ page }) => {
  await open(page, 'course/ab-u2/drag');
  const match = page.locator('.ex-match');
  await expect(match).toBeVisible();
  for (const sound of ['th as in think', 'long a', 'b'])
    await match.locator('.match-col').nth(1).getByRole('button', { name: sound, exact: true }).click();
  await page.waitForTimeout(150);
  expect((await spoken(page)).filter((s) => s.lang.startsWith('en'))).toEqual([]);
  // A match of Arabic words with their English meanings: a meaning card is spoken in English.
  await open(page, 'run/match');
  await page.getByRole('button', { name: 'Skip', exact: true }).click();
  await page.locator('.ex-match .match-col').nth(1).getByRole('button').first().click();
  await expect.poll(async () => (await spoken(page)).at(-1)?.lang).toBe('en-US');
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

test('a word said after a check never talks over the next item, however soon Continue comes', async ({ page }) => {
  // A checked word is said 400 ms after the check, and the next item plays its own word 350 ms
  // after it opens. The clock stands still from the check to Continue, as on a fast machine, so
  // without a guard the old word lands last and the learner hears it in place of the new one.
  await page.clock.install();
  await open(page, 'course/ak1-c1/words-1');
  const first = (await page.locator('.intro-ar').textContent())!;
  await page.getByRole('button', { name: 'Write it' }).click();
  await writeOnPad(page, await penSession(page), first);
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);
  await page.evaluate(() => ((window as unknown as { __spoken: unknown[] }).__spoken = []));
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: /^New word 2 of \d$/ })).toBeVisible();
  const second = (await page.locator('.intro-voc').textContent())!;
  await page.clock.runFor(2000);
  expect((await spoken(page)).map((s) => s.text)).toEqual([second]);
});

/**
 * A voice that takes 1.5 s per line and is cut off by cancel, like a real one, noting when each line
 * starts and ends (40A-25 and 40C-23 need lines that last long enough to be cut off).
 */
const SLOW_SPEECH = `
  window.__lines = [];
  let current = null;
  const end = (u) => { const l = window.__lines.find((x) => x.u === u); if (l && l.end === undefined) l.end = performance.now(); u.onend && u.onend(); };
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
    getVoices: () => [{ name: 'Microsoft Salma Online (Natural) - Arabic (Egypt)', lang: 'ar-EG', voiceURI: 'salma' }],
    speak: (u) => {
      if (current) { const c = current; current = null; end(c); }
      current = u;
      window.__lines.push({ u, text: u.text, start: performance.now() });
      setTimeout(() => { if (current === u) { current = null; end(u); } }, 1500);
    },
    cancel() { if (current) { const c = current; current = null; end(c); } }, addEventListener() {}, removeEventListener() {},
  } });
`;
const lines = (page: import('@playwright/test').Page) =>
  page.evaluate(() =>
    (window as unknown as { __lines: { text: string; start: number; end?: number }[] }).__lines.map(({ text, start, end }) => ({
      text,
      start,
      end,
    })),
  );
const BARE = /[\u064B-\u0652\u0670]/g;

test('40A-25: Continue pressed just after the last word still gets the whole sentence spoken in full, before the next item plays', async ({
  page,
}) => {
  await page.addInitScript(SLOW_SPEECH);
  await page.addInitScript(() => localStorage.setItem('qalam.settings.v1', JSON.stringify({ checkPause: 'short' })));
  await open(page, 'course/m1-l4/listen');
  const c = await penSession(page);
  for (const w of ['أنا', 'من', 'مصر']) {
    const g = await flowGeom(page);
    const ink = await lineInk(page, w, g.F, g.nextRight, g.baseline, 1.05);
    await writePadPaths(page, c, [...ink.bodies, ...ink.dots]);
    await expect(page.locator(`.flow-set[data-word="${w}"]`)).toBeAttached({ timeout: 8000 });
  }
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
  // Continue at once, well before the sentence is due (1.1 s after the last word).
  await page.locator('.checkbar').getByRole('button', { name: 'Continue' }).click();
  await expect(page.locator('.ex-write .ex-sub')).not.toHaveText('');
  await expect.poll(async () => (await lines(page)).map((l) => l.text.replace(BARE, '')), { timeout: 8000 }).toContain('أنا من مصر');
  // The next item (Listen and write) plays its audio only once the sentence has finished.
  await expect
    .poll(async () => (await lines(page)).length, { timeout: 8000 })
    .toBeGreaterThan((await lines(page)).findIndex((l) => l.text.replace(BARE, '') === 'أنا من مصر') + 1);
  const all = await lines(page);
  const i = all.findIndex((l) => l.text.replace(BARE, '') === 'أنا من مصر');
  const sentence = all[i];
  const next = all[i + 1];
  expect(sentence.end! - sentence.start, 'the sentence was not cut off').toBeGreaterThanOrEqual(1400);
  expect(next.start).toBeGreaterThanOrEqual(sentence.end! - 5);
});

test('40C-23: drag and drop, Continue pressed at once after Check still speaks the whole sentence', async ({ page }) => {
  await page.addInitScript(SLOW_SPEECH);
  await open(page, 'run/wordbank');
  await page.locator('.bank').getByRole('button', { name: 'أنا', exact: true }).click();
  await page.locator('.bank').getByRole('button', { name: 'طالب', exact: true }).click();
  await page.getByRole('button', { name: 'Check' }).click();
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
  // Well inside the 450 ms before the sentence is due.
  await page.locator('.checkbar').getByRole('button', { name: 'Continue' }).click();
  await expect.poll(async () => (await lines(page)).map((l) => l.text), { timeout: 5000 }).toContain('أَنَا طَالِبٌ');
  await expect.poll(async () => (await lines(page)).find((l) => l.text === 'أَنَا طَالِبٌ')?.end, { timeout: 5000 }).toBeDefined();
  const s = (await lines(page)).find((l) => l.text === 'أَنَا طَالِبٌ')!;
  expect(s.end! - s.start, 'the sentence was not cut off').toBeGreaterThanOrEqual(1400);
});
