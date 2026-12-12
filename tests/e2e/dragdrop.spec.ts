import { expect, test } from '@playwright/test';
import { center, open, penDrag, penSession, settle } from './helpers';

test('word bank: tap one tile, drag another into place right to left', async ({ page }) => {
  await open(page, 'run/wordbank');
  const c = await penSession(page);
  await page.locator('.bank').getByRole('button', { name: 'طالب', exact: true }).click();
  await settle(page);
  const first = (await page.locator('.answer-line .tile').first().boundingBox())!;
  // In a right-to-left line, dropping on the right half of a tile places the new tile before it.
  await penDrag(c, await center(page.locator('.bank').getByRole('button', { name: 'أنا', exact: true })), [
    first.x + first.width - 8,
    first.y + first.height / 2,
  ]);
  await expect(page.locator('.answer-line .tile')).toHaveText(['أنا', 'طالب']);
  await page.getByRole('button', { name: 'Check' }).click();
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
});

test('word bank: English answer, reorder by dragging, tap to remove', async ({ page }) => {
  await open(page, 'run/wordbank');
  await page.getByRole('button', { name: 'Skip' }).click();
  const c = await penSession(page);
  const bank = page.locator('.bank');
  for (const w of ['book', 'This', 'is', 'a', 'big']) await bank.getByRole('button', { name: w, exact: true }).click();
  const line = page.locator('.answer-line .tile');
  await expect(line).toHaveText(['book', 'This', 'is', 'a', 'big']);
  await settle(page);
  const last = (await line.last().boundingBox())!;
  await penDrag(c, await center(line.first()), [last.x + last.width + 30, last.y + last.height / 2]);
  await expect(line).toHaveText(['This', 'is', 'a', 'big', 'book']);
  await line.nth(3).click(); // remove "big"
  await expect(line).toHaveText(['This', 'is', 'a', 'book']);
  await bank.getByRole('button', { name: 'big', exact: true }).click();
  await settle(page);
  await penDrag(c, await center(line.last()), await center(page.locator('.bank'))); // drag "big" back out
  await expect(line).toHaveText(['This', 'is', 'a', 'book']);
});

test('word bank: works with touch and with the keyboard', async ({ page }) => {
  await open(page, 'run/wordbank');
  const c = await penSession(page);
  const tile = page.locator('.bank').getByRole('button', { name: 'هو', exact: true });
  const [sx, sy] = await center(tile);
  const lb = (await page.locator('.answer-line').boundingBox())!;
  await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: sx, y: sy }] });
  for (let i = 1; i <= 15; i++)
    await c.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: sx + ((lb.x + lb.width - 60 - sx) * i) / 15, y: sy + ((lb.y + 30 - sy) * i) / 15 }],
    });
  await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(page.locator('.answer-line .tile')).toHaveText(['هو']);
  await page.locator('.bank').getByRole('button', { name: 'بيت', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.answer-line .tile')).toHaveText(['هو', 'بيت']);
});

test('match pairs: wrong pair counts a mistake, drag and tap complete it', async ({ page }) => {
  await open(page, 'run/match');
  const c = await penSession(page);
  const left = page.locator('.match-col').nth(0),
    right = page.locator('.match-col').nth(1);
  await left.getByRole('button', { name: 'ب', exact: true }).click();
  await right.getByRole('button', { name: 'kh', exact: true }).click();
  await penDrag(
    c,
    await center(left.getByRole('button', { name: 'ب', exact: true })),
    await center(right.getByRole('button', { name: 'b', exact: true })),
  );
  await expect(left.getByRole('button', { name: 'ب', exact: true })).toBeDisabled();
  for (const [a, b] of [
    ['ت', 't'],
    ['ث', 'th'],
    ['ج', 'j'],
    ['خ', 'kh'],
  ]) {
    await left.getByRole('button', { name: a, exact: true }).click();
    await right.getByRole('button', { name: b, exact: true }).click();
  }
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
  await expect(page.locator('.result-detail')).toHaveText('1 mistake along the way. Retries earn no XP.');
  // A match with a mistake is a miss (R-52): it comes back once at the end of the set.
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Skip' }).click();
  await expect(page.locator('.retry-note')).toHaveText('Another try at one you missed.');
  // Neither match counted as done: the first had a mistake, the second was skipped.
  await expect(page.locator('.runner-count')).toHaveText('0/2');
});

test('build a word: right only after Try again counts as a miss (R-52)', async ({ page }) => {
  await open(page, 'run/build');
  const c = await penSession(page);
  const bank = page.locator('.bank');
  for (const ch of ['ث', 'ت', 'ا', 'ب']) await bank.getByRole('button', { name: ch, exact: true }).click();
  await expect(page.locator('.build-line')).toHaveText('ثتاب');
  await page.getByRole('button', { name: 'Check' }).click();
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'wrong');
  // The slip: what the word is, what was built, and which letter is off.
  await expect(page.locator('.slip-row.is-yours')).toContainText('ثتاب');
  await expect(page.locator('.slip-row.is-why')).toHaveText('Whyث (thāʾ) is not in this word.');
  // The retry starts fresh: slots emptied, letters reshuffled, focus on the first letter.
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.locator('.build-line')).toHaveText('◌◌◌◌');
  await expect(page.locator('.retry-now')).toBeVisible();
  await expect(bank.locator('button.tile').first()).toBeFocused();
  // The retry screen still animates; read the tile's centre once it stands still (TO-21 r2 N-4).
  await settle(page);
  await penDrag(c, await center(bank.getByRole('button', { name: 'ك', exact: true })), await center(page.locator('.slot').nth(0)));
  for (const ch of ['ت', 'ا', 'ب']) await bank.getByRole('button', { name: ch, exact: true }).click();
  await expect(page.locator('.build-line')).toHaveText('كتاب');
  await page.getByRole('button', { name: 'Check' }).click();
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
  await expect(page.locator('.result-title')).toHaveText('Right on the retry');
  await page.getByRole('button', { name: 'Continue' }).click();
  // Not counted as done: the bar stays at 0 of 4, and the word comes back at the end.
  await expect(page.locator('.runner-count')).toHaveText('0/4');
});

test('build a word: letters join as they are placed', async ({ page }) => {
  await open(page, 'run/build');
  const c = await penSession(page);
  const bank = page.locator('.bank');
  await penDrag(c, await center(bank.getByRole('button', { name: 'ك', exact: true })), await center(page.locator('.slot').nth(0)));
  await penDrag(c, await center(bank.getByRole('button', { name: 'ت', exact: true })), await center(page.locator('.slot').nth(1)));
  await expect(page.locator('.build-line')).toHaveText('كت◌◌');
  await bank.getByRole('button', { name: 'ا', exact: true }).click();
  await bank.getByRole('button', { name: 'ب', exact: true }).click();
  await expect(page.locator('.build-line')).toHaveText('كتاب');
  await page.getByRole('button', { name: 'Check' }).click();
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
});

test('build a word: dropping on a filled slot swaps the letter back to the bank', async ({ page }) => {
  await open(page, 'run/build');
  const c = await penSession(page);
  const bank = page.locator('.bank');
  await bank.getByRole('button', { name: 'ث', exact: true }).click();
  await expect(page.locator('.build-line')).toHaveText('ث◌◌◌');
  await penDrag(c, await center(bank.getByRole('button', { name: 'ك', exact: true })), await center(page.locator('.slot').nth(0)));
  await expect(page.locator('.build-line')).toHaveText('ك◌◌◌');
  await expect(bank.getByRole('button', { name: 'ث', exact: true })).toBeVisible();
});
