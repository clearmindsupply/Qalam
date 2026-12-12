import { expect, test, type Page } from '@playwright/test';
import { VOCAB } from '../../src/course/vocab';
import { FAKE_SPEECH, inkPixels, open, openWithKey, penDrag, penSession, spoken, writeOnPad, checkWordsByHand } from './helpers';

/**
 * Wrong answers (MER-02 gamify addendum v2, section 8): the explanation slip, one retry that earns
 * nothing, Show answer, and the match exception. The day's XP is read from qalam.stats.v1.
 */

test.describe.configure({ timeout: 90_000 });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
});

const byVoc = (voc: string) => Object.values(VOCAB).find((e) => e.voc === voc)!;
const byEn = (en: string) => Object.values(VOCAB).find((e) => e.en === en)!;
const exact = (t: string) => new RegExp(`^${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);
const option = (page: Page, text: string) => page.locator('.choose-opt', { has: page.locator('.choose-text', { hasText: exact(text) }) });

/** Today's XP, from the stored stats. */
export const dayXp = (page: Page) =>
  page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('qalam.stats.v1') ?? '{"days":{}}');
    const d = new Date();
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return (s.days[k]?.xp as number) ?? 0;
  });

/** The text of the right option of the choose item on screen (a meaning or an Arabic item). */
async function rightAnswer(page: Page): Promise<string> {
  const title = (await page.locator('.ex-choose .ex-title').textContent())!;
  if (title === 'What does this word mean?') return byVoc((await page.locator('.choose-prompt-ar').textContent())!).en;
  if (title.startsWith('Which word means')) return byEn((await page.locator('.choose-prompt-en').textContent())!).voc;
  await page.locator('.choose-prompt .is-big').click();
  return (await spoken(page)).at(-1)!.text;
}

/** Skip through a part until the n-th choose item is on screen. */
async function toChoose(page: Page, n = 1) {
  for (let seen = 0, guard = 0; guard < 60; guard++) {
    if (await page.locator('.ex-intro').count()) await page.locator('.checkbar .btn-primary').click();
    else if ((await page.locator('.ex-choose').count()) && ++seen === n) return;
    else await page.locator('.checkbar').getByRole('button', { name: 'Skip', exact: true }).click();
  }
  throw new Error('no choose item');
}

const texts = (page: Page) => page.locator('.choose-text').allTextContents();

test('a wrong choice explains itself, the retry earns nothing, and the item still comes back', async ({ page }) => {
  await open(page, 'course/m1-l1/words-1');
  await toChoose(page, 1);
  const prompt = await page.locator('.ex-choose .ex-title').textContent();
  const ask = await page.locator('.choose-prompt').textContent();
  const right = await rightAnswer(page);
  const before = await texts(page);
  const wrong = before.find((t) => t !== right)!;
  const xp0 = await dayXp(page);

  // W1: the slip says what the answer is and what the pick is; Try again leads.
  await option(page, wrong).click();
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  const bar = page.locator('.checkbar');
  await expect(bar).toHaveAttribute('data-state', 'wrong');
  await expect(bar).toHaveClass(/is-explain/);
  await expect(page.locator('.slip-row.is-answer .slip-label')).toHaveText('Answer');
  await expect(page.locator('.slip-row.is-yours .slip-label')).toHaveText('You chose');
  await expect(page.locator('.slip-row.is-answer')).toContainText(right);
  await expect(page.locator('.slip-row.is-yours')).toContainText(wrong);
  await expect(page.locator('.slip-note')).toHaveText('Retries earn no XP.');
  await expect(page.locator('.choose-opt.is-correct')).toHaveAttribute('aria-label', `${right}, correct answer`);
  await expect(page.locator('.choose-opt.is-wrong')).toHaveAttribute('aria-label', `${wrong}, your answer, not correct`);
  await expect(bar.getByRole('button', { name: 'Try again' })).toBeFocused();
  await expect(bar.locator('.checkbar-actions .btn')).toHaveText(['Continue', 'Try again']);
  await expect(bar.locator('p.sr-only[role="status"]')).toContainText('Answer: ');
  await expect(bar.locator('p.sr-only[role="status"]')).toContainText('Retries earn no XP. Try again, or continue.');
  expect(await dayXp(page)).toBe(xp0);

  // R: Enter is Try again. The options come back rotated by one place, with the banner; focus on the first.
  await page.keyboard.press('Enter');
  await expect(bar).toHaveAttribute('data-state', 'idle');
  await expect(page.locator('.retry-now')).toHaveText('Try again. No XP for this one.');
  const after = await texts(page);
  expect(after).toEqual(before.map((_, i) => before[(i + before.length - 1) % before.length]));
  expect(after.indexOf(right)).not.toBe(before.indexOf(right));
  await expect(page.locator('.choose-opt').first()).toBeFocused();

  // RR: right on the retry, no XP, no pop.
  await option(page, right).click();
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(bar).toHaveAttribute('data-state', 'correct');
  await expect(page.locator('.result-title')).toHaveText('Right on the retry');
  await expect(page.locator('.result-detail')).toContainText('Retries earn no XP.');
  await expect(page.locator('.xp-pop')).toHaveCount(0);
  expect(await dayXp(page)).toBe(xp0);
  await page.getByRole('button', { name: 'Continue' }).click();

  // The item comes back at the end, as a miss would.
  for (let guard = 0; guard < 60; guard++) {
    if ((await page.locator('.runner-main > .retry-note').count()) && (await page.locator('.ex-choose').count())) {
      if ((await page.locator('.choose-prompt').textContent()) === ask) break;
    }
    if (await page.locator('.done').count()) throw new Error('the missed item did not come back');
    if (await page.locator('.ex-intro').count()) await page.locator('.checkbar .btn-primary').click();
    else await page.locator('.checkbar').getByRole('button', { name: 'Skip', exact: true }).click();
  }
  await expect(page.locator('.runner-main > .retry-note')).toHaveText('Another try at one you missed.');
  await expect(page.locator('.ex-choose .ex-title')).toHaveText(prompt!);
  const review = await page.evaluate(() => JSON.parse(localStorage.getItem('qalam.review.v1') ?? '{}'));
  const entry = Object.entries(review).find(([k]) => k.startsWith('choose|')) as [string, { misses: number }] | undefined;
  expect(entry?.[1].misses).toBe(1);
});

test('a retry missed offers Show answer, which marks the answer and brings the Answer row back', async ({ page }) => {
  await open(page, 'course/m1-l1/words-1');
  await toChoose(page, 1);
  const right = await rightAnswer(page);
  const wrong = (await texts(page)).find((t) => t !== right)!;
  const bar = page.locator('.checkbar');
  await option(page, wrong).click();
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await bar.getByRole('button', { name: 'Try again' }).click();
  const again = (await texts(page)).find((t) => t !== right)!;
  await option(page, again).click();
  await page.getByRole('button', { name: 'Check', exact: true }).click();

  // W2: your answer only; Show answer and Continue, no Try again.
  await expect(bar).toHaveAttribute('data-state', 'wrong');
  await expect(bar.locator('.checkbar-actions .btn')).toHaveText(['Show answer', 'Continue']);
  await expect(page.locator('.slip-row.is-answer')).toHaveCount(0);
  await expect(page.locator('.slip-row.is-yours')).toContainText(again);
  await expect(page.locator('.slip-note')).toHaveCount(0);
  await expect(page.locator('.choose-opt.is-correct')).toHaveCount(0);
  await expect(bar.getByRole('button', { name: 'Continue' })).toBeFocused();
  await expect(bar.locator('p.sr-only[role="status"]')).toContainText('Show answer, or continue.');

  // S: the right option shown dashed, the Answer row back, Continue only.
  await bar.getByRole('button', { name: 'Show answer' }).click();
  await expect(page.locator('.choose-opt.is-shown')).toHaveAttribute('aria-label', `${right}, correct answer, shown`);
  await expect(page.locator('.slip-row.is-answer')).toContainText(right);
  await expect(bar.locator('.checkbar-actions .btn')).toHaveText(['Continue']);
  await expect(bar.getByRole('button', { name: 'Continue' })).toBeFocused();
});

test('RT-15: a wrong answer through every state makes no request to the Claude API, with a key set', async ({ page }) => {
  let calls = 0;
  await page.route('https://api.anthropic.com/**', (route) => {
    calls++;
    return route.fulfill({ status: 200, contentType: 'application/json', body: '{"content":[{"type":"text","text":"{}"}]}' });
  });
  // The key is typed into Settings, as a learner would (it lives in memory only, R-54).
  await openWithKey(page, 'course/m1-l1/words-1');
  await toChoose(page, 1);
  const right = await rightAnswer(page);
  const bar = page.locator('.checkbar');
  for (let i = 0; i < 2; i++) {
    await option(
      page,
      (await texts(page)).find((t) => t !== right)!,
    ).click();
    await page.getByRole('button', { name: 'Check', exact: true }).click();
    await expect(page.locator('.slip')).toBeVisible();
    if (i === 0) await bar.getByRole('button', { name: 'Try again' }).click();
  }
  await bar.getByRole('button', { name: 'Show answer' }).click();
  await expect(page.locator('.choose-opt.is-shown')).toBeVisible();
  await page.waitForTimeout(500);
  expect(calls).toBe(0);
});

/** Skip to the first pen item of a part that is not a sentence. */
async function toPen(page: Page) {
  for (let guard = 0; guard < 60; guard++) {
    if (await page.locator('.ex-intro').count()) await page.locator('.checkbar .btn-primary').click();
    else if ((await page.locator('.ex-write').count()) && !(await page.locator('.answer-line').count())) return;
    else await page.locator('.checkbar').getByRole('button', { name: 'Skip', exact: true }).click();
  }
  throw new Error('no pen item');
}

/** A short wrong scribble across the middle of the pad. */
async function scribble(page: Page, c: Awaited<ReturnType<typeof penSession>>) {
  const b = (await page.locator('.pad').boundingBox())!;
  await penDrag(c, [b.x + b.width * 0.45, b.y + b.height * 0.5], [b.x + b.width * 0.55, b.y + b.height * 0.52]);
}

test('a wrong pen answer shows Why, the retry clears the pad, and Show answer draws the model', async ({ page }) => {
  await open(page, 'course/ab-u2/words-1');
  const c = await penSession(page);
  await toPen(page);
  const xp0 = await dayXp(page);
  const bar = page.locator('.checkbar');
  await scribble(page, c);
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(bar).toHaveAttribute('data-state', 'wrong');
  await expect(page.locator('.slip-row.is-why')).toBeVisible();
  await expect(page.locator('.slip-row.is-answer')).toBeVisible();
  await expect(bar.locator('.checkbar-actions .btn')).toHaveText(['Continue', 'Try again']);
  await bar.getByRole('button', { name: 'Try again' }).click();
  await expect(bar).toHaveAttribute('data-state', 'idle');
  expect(await inkPixels(page)).toBe(0);
  await expect(page.locator('.retry-now')).toBeFocused();

  await scribble(page, c);
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(bar.locator('.checkbar-actions .btn')).toHaveText(['Show answer', 'Continue']);
  await expect(page.locator('.slip-row.is-answer')).toHaveCount(0);
  await expect(page.locator('.slip-row.is-why')).toBeVisible();
  await expect(page.locator('.slip-row.is-why')).not.toContainText('try again');
  await bar.getByRole('button', { name: 'Show answer' }).click();
  await expect(page.locator('.slip-row.is-answer')).toBeVisible();
  await expect.poll(() => inkPixels(page, '.pad', 3), { timeout: 8000 }).toBeGreaterThan(200);
  await expect(bar.locator('.checkbar-actions .btn')).toHaveText(['Continue']);
  expect(await dayXp(page)).toBe(xp0);
});

test('at the first miss a pen-down on the pad is Try again, and the stroke starts the retry', async ({ page }) => {
  await open(page, 'course/ab-u2/words-1');
  const c = await penSession(page);
  await toPen(page);
  await scribble(page, c);
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'wrong');
  // A mouse must press the button: a mouse stroke on the locked pad does nothing.
  const b = (await page.locator('.pad').boundingBox())!;
  await page.mouse.move(b.x + 40, b.y + 40);
  await page.mouse.down();
  await page.mouse.move(b.x + 90, b.y + 60);
  await page.mouse.up();
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'wrong');
  // A pen-down clears the pad and its stroke is the retry's first.
  await scribble(page, c);
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'idle');
  await expect(page.locator('.retry-now')).toBeVisible();
  expect(await inkPixels(page)).toBeGreaterThan(0);
  await expect(page.getByRole('button', { name: 'Check', exact: true })).toBeEnabled();
});

/** Today's stored day: XP and items. */
const today = (page: Page) =>
  page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('qalam.stats.v1') ?? '{"days":{}}');
    const d = new Date();
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return { xp: (s.days[k]?.xp as number) ?? 0, items: (s.days[k]?.items as number) ?? 0 };
  });

test('RT-14: a sentence with a word fixed on its retry earns nothing, once, and comes back', async ({ page }) => {
  // Sentence words checked by Check word, as this test writes them (flow.spec covers the automatic checks).
  await checkWordsByHand(page);
  // "أنا من مصر", heard and written word by word.
  await open(page, 'course/m1-l4/listen');
  const c = await penSession(page);
  const bar = page.locator('.checkbar');
  const t0 = await today(page);
  await writeOnPad(page, c, 'أنا');
  await page.getByRole('button', { name: 'Check word' }).click();
  await expect(page.locator('.aword').first()).toHaveClass(/is-set/);
  // Word 2: missed, then right on its retry. Nothing is granted for a word.
  await scribble(page, c);
  await page.getByRole('button', { name: 'Check word' }).click();
  await expect(bar).toHaveAttribute('data-state', 'wrong');
  await expect(page.locator('.slip-row.is-answer')).toContainText('Word 2 is ');
  await expect(bar.locator('.checkbar-actions .btn')).toHaveText(['Skip word', 'Try again']);
  await bar.getByRole('button', { name: 'Try again' }).click();
  await writeOnPad(page, c, 'من');
  await page.getByRole('button', { name: 'Check word' }).click();
  await expect(page.locator('.aword').nth(1)).toHaveClass(/is-fixed/);
  expect(await today(page)).toEqual(t0);
  await writeOnPad(page, c, 'مصر');
  await page.getByRole('button', { name: 'Check word' }).click();
  // The sentence is decided once, at its last word: a miss, 0 XP, one answer counted.
  await expect(bar).toHaveAttribute('data-state', 'correct');
  await expect(page.locator('.result-title')).toHaveText('Sentence done');
  await expect(page.locator('.result-detail')).toContainText('2 of 3 words right on the first try.');
  await expect(page.locator('.xp-pop')).toHaveCount(0);
  await expect(page.locator('.goal-drawer')).toHaveCount(0);
  expect(await today(page)).toEqual({ xp: t0.xp, items: t0.items + 1 });
  await expect(bar.locator('.checkbar-actions .btn')).toHaveText(['Continue']);
  await bar.getByRole('button', { name: 'Continue' }).click();
  expect(await today(page)).toEqual({ xp: t0.xp, items: t0.items + 1 });
  const review = await page.evaluate(() => JSON.parse(localStorage.getItem('qalam.review.v1') ?? '{}'));
  const entry = Object.entries(review).find(([k]) => k.includes('أنا من مصر')) as [string, { misses: number }] | undefined;
  expect(entry?.[1].misses).toBe(1);
  // It comes back at the end.
  for (let guard = 0; guard < 30 && !(await page.locator('.runner-main > .retry-note').count()); guard++) {
    if (await page.locator('.ex-intro').count()) await page.locator('.checkbar .btn-primary').click();
    else await bar.getByRole('button', { name: 'Skip', exact: true }).click();
  }
  await expect(page.locator('.runner-main > .retry-note')).toHaveText('Another try at one you missed.');
});

/** The pad's visible height: its box cut by the write body and by the CheckBar's top. */
const visiblePad = (page: Page) =>
  page.evaluate(() => {
    const p = document.querySelector('.pad')!.getBoundingClientRect();
    const b = document.querySelector('.write-body')!.getBoundingClientRect();
    const c = document.querySelector('.checkbar')!.getBoundingClientRect();
    return Math.round(Math.min(p.bottom, b.bottom, c.top) - Math.max(p.top, b.top));
  });

/** How far the write body is scrolled (the pad is brought into view in W1 and S). */
const bodyScroll = (page: Page) => page.evaluate(() => Math.round(document.querySelector('.write-body')!.scrollTop));

/** The pad's top and full height, page px. */
const padBox = (page: Page) =>
  page.evaluate(() => {
    const p = document.querySelector('.pad')!.getBoundingClientRect();
    return { top: Math.round(p.top), height: Math.round(p.height) };
  });

/**
 * F-7 and R-58 N-2, as R-71 (1) replaces it for sentence items in flow writing: the pad is the
 * writing line, and in W1, W2 and S at 390x844 the whole line stays visible and its top does not
 * move from idle. A long word (المواطنين, word 4 of "لا فرق بين المواطنين أمام القانون", a Listen and
 * write item with no Hint) and the re-queue note shown. 360x780 is a stated limit (R-61): measured only.
 */
for (const [w, h, strict] of [
  [390, 844, true],
  [360, 780, false],
] as const) {
  test(`F-7 (R-71): a sentence word keeps the whole writing line in place in W1, W2 and S at ${w}x${h}`, async ({ page }) => {
    // Sentence words checked by Check word, as this test writes them (flow.spec covers the automatic checks).
    await checkWordsByHand(page);
    await page.setViewportSize({ width: w, height: h });
    await open(page, 'course/ak3-l9/together');
    const c = await penSession(page);
    const bar = page.locator('.checkbar');
    // Skip to the end so the item comes back with "Another try at one you missed."
    for (let guard = 0; guard < 40; guard++) {
      const back = await page.locator('.runner-main > .retry-note').count();
      const sub = (await page.locator('.ex-write .ex-sub').count()) ? await page.locator('.ex-write .ex-sub').textContent() : '';
      if (
        back &&
        (await page.locator('.answer-line').count()) &&
        (await page.locator('.aword').count()) === 6 &&
        /citizens/i.test(sub ?? '')
      )
        break;
      if (await page.locator('.ex-intro').count()) await page.locator('.checkbar .btn-primary').click();
      else await bar.getByRole('button', { name: 'Skip', exact: true }).click();
    }
    await expect(page.locator('.runner-main > .retry-note')).toBeVisible();
    await expect(page.locator('.hint-btn')).toHaveCount(0);
    for (const word of ['لا', 'فرق', 'بين']) {
      await writeOnPad(page, c, word);
      await page.getByRole('button', { name: 'Check word' }).click();
    }
    await expect(page.locator('.aword.is-current')).toHaveCount(1);
    const idle = await padBox(page);
    const seen: Record<string, { visible: number; top: number; height: number }> = {};
    const look = async (k: string) => {
      await page.waitForTimeout(400);
      seen[k] = { visible: await visiblePad(page), ...(await padBox(page)) };
      seen[`${k}scroll`] = { visible: await bodyScroll(page), top: 0, height: 0 };
    };
    await scribble(page, c);
    await page.getByRole('button', { name: 'Check word' }).click();
    await expect(bar.locator('.checkbar-actions .btn')).toHaveText(['Skip word', 'Try again']);
    await look('W1');
    await bar.getByRole('button', { name: 'Try again' }).click();
    await scribble(page, c);
    await page.getByRole('button', { name: 'Check word' }).click();
    await expect(bar.locator('.checkbar-actions .btn')).toHaveText(['Show answer', 'Continue']);
    await look('W2');
    await bar.getByRole('button', { name: 'Show answer' }).click();
    await expect(page.locator('.slip-row.is-answer')).toContainText('Word 4 is ');
    await look('S');
    console.log(`writing line at ${w}x${h}`, JSON.stringify({ idle, ...seen }));
    expect(await page.evaluate(() => document.documentElement.scrollWidth === document.documentElement.clientWidth)).toBe(true);
    if (strict)
      for (const k of ['W1', 'W2', 'S']) {
        expect(seen[k].visible, `${k}: the whole line is visible`).toBe(idle.height);
        expect(seen[k].height).toBe(idle.height);
        expect(seen[k].top, `${k}: the line does not move`).toBe(idle.top);
      }
    // Continue fills the word in; the sentence goes on.
    await bar.getByRole('button', { name: 'Continue' }).click();
    await expect(page.locator('.aword').nth(3)).toHaveClass(/is-skipped/);
  });
}

/** F-7 for single words, unchanged by R-71: a long single word keeps 240 px of pad in W1, W2 and S at 390x844. */
test('F-7: a single long word keeps 240 px of pad in W1, W2 and S at 390x844', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, 'course/m1-l4/words-2');
  const c = await penSession(page);
  const bar = page.locator('.checkbar');
  for (let guard = 0; guard < 40; guard++) {
    const sub = (await page.locator('.ex-write .ex-sub').count()) ? await page.locator('.ex-write .ex-sub').textContent() : '';
    if (sub === 'Write the word for: Alexandria') break;
    if (await page.locator('.ex-intro').count()) await page.locator('.checkbar .btn-primary').click();
    else await bar.getByRole('button', { name: 'Skip', exact: true }).click();
  }
  await expect(page.locator('.ex-write .ex-sub')).toHaveText('Write the word for: Alexandria');
  await expect(page.locator('.pad.is-flow')).toHaveCount(0);
  const heights: Record<string, number> = {};
  await scribble(page, c);
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(bar.locator('.checkbar-actions .btn')).toHaveText(['Continue', 'Try again']);
  await page.waitForTimeout(400);
  heights.W1 = await visiblePad(page);
  await bar.getByRole('button', { name: 'Try again' }).click();
  await scribble(page, c);
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(bar.locator('.checkbar-actions .btn')).toHaveText(['Show answer', 'Continue']);
  await page.waitForTimeout(400);
  heights.W2 = await visiblePad(page);
  await bar.getByRole('button', { name: 'Show answer' }).click();
  await page.waitForTimeout(400);
  heights.S = await visiblePad(page);
  console.log('visible single-word pad at 390x844', JSON.stringify(heights));
  for (const k of ['W1', 'W2', 'S']) expect(heights[k]).toBeGreaterThanOrEqual(240);
});

test('RT-6: an item skipped before any answer counts one answer, a miss, and earns nothing', async ({ page }) => {
  await open(page, 'course/m1-l1/words-1');
  await toChoose(page, 1);
  const t0 = await today(page);
  await page.locator('.checkbar').getByRole('button', { name: 'Skip', exact: true }).click();
  await expect.poll(async () => (await today(page)).items).toBe(t0.items + 1);
  expect(await today(page)).toEqual({ xp: t0.xp, items: t0.items + 1 });
});

test('RT-7: a re-queued appearance gets its own retry, and earns nothing either way', async ({ page }) => {
  await open(page, 'course/m1-l1/words-1');
  const bar = page.locator('.checkbar');
  // Skip every first appearance, so the graded items come back at the end.
  for (let guard = 0; guard < 60 && !(await page.locator('.runner-main > .retry-note').count()); guard++) {
    if (await page.locator('.ex-intro').count()) await bar.locator('.btn-primary').click();
    else await bar.getByRole('button', { name: 'Skip', exact: true }).click();
  }
  let withRetry = false,
    rightFirst = false;
  for (let guard = 0; guard < 40 && !(await page.locator('.done').count()) && !(withRetry && rightFirst); guard++) {
    if (!(await page.locator('.ex-choose').count())) {
      await bar.getByRole('button', { name: 'Skip', exact: true }).click();
      continue;
    }
    await expect(page.locator('.runner-main > .retry-note')).toHaveText('Another try at one you missed.');
    const t0 = await today(page);
    const right = await rightAnswer(page);
    if (!withRetry) {
      // Wrong, then the immediate retry right: no XP, no answer counted, no pop.
      await option(
        page,
        (await texts(page)).find((t) => t !== right)!,
      ).click();
      await page.getByRole('button', { name: 'Check', exact: true }).click();
      await expect(bar.locator('.checkbar-actions .btn')).toHaveText(['Continue', 'Try again']);
      await bar.getByRole('button', { name: 'Try again' }).click();
      await option(page, right).click();
      await page.getByRole('button', { name: 'Check', exact: true }).click();
      await expect(page.locator('.result-title')).toHaveText('Right on the retry');
      withRetry = true;
    } else {
      // Right at once: still nothing, and no pop or drawer.
      await option(page, right).click();
      await page.getByRole('button', { name: 'Check', exact: true }).click();
      await expect(bar).toHaveAttribute('data-state', 'correct');
      rightFirst = true;
    }
    await expect(page.locator('.xp-pop')).toHaveCount(0);
    await expect(page.locator('.goal-drawer')).toHaveCount(0);
    expect(await today(page)).toEqual(t0);
    await bar.getByRole('button', { name: 'Continue' }).click();
    expect(await today(page)).toEqual(t0);
  }
  expect([withRetry, rightFirst]).toEqual([true, true]);
});
