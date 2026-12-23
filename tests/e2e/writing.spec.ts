import { expect, test } from '@playwright/test';
import { findLesson, lessonPart } from '../../src/course';
import { inkPixels, open, pen, penSession, penStroke, skipItem, writeOnPad } from './helpers';

test('tracing ب with the pen passes and shows the model', async ({ page }) => {
  await open(page, 'run/trace');
  const c = await penSession(page);
  await writeOnPad(page, c, 'ب', { warp: 5 });
  await page.getByRole('button', { name: 'Check' }).click();
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
  await expect(page.locator('.result-title')).toHaveText('Excellent');
});

test('copying ث as ت is flagged as a different letter', async ({ page }) => {
  await open(page, 'run/copy');
  const c = await penSession(page);
  await writeOnPad(page, c, 'ت', { warp: 4 });
  await page.getByRole('button', { name: 'Check' }).click();
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'wrong');
  await expect(page.locator('.result-title')).toHaveText('Different letter');
  // The Why row names the letter written, with its sound and dots (addendum 3.6).
  await expect(page.locator('.slip-row.is-why')).toContainText('Yours looks more like ت (tāʾ, t), with 2 dots above.');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'idle');
  expect(await inkPixels(page)).toBe(0);
});

test('Show me animates and the next stroke clears it', async ({ page }) => {
  await open(page, 'run/copy');
  const showMe = page.getByRole('button', { name: 'Show me' });
  await showMe.click();
  await expect(showMe).toBeDisabled();
  await expect(showMe).toBeEnabled({ timeout: 8000 });
  const c = await penSession(page);
  const box = (await page.locator('.pad').boundingBox())!;
  await penStroke(c, [
    [box.x + 300, box.y + 200],
    [box.x + 400, box.y + 210],
  ]);
  const overlay = await page.evaluate(() => {
    const cv = document.querySelectorAll<HTMLCanvasElement>('.pad canvas')[3];
    return cv
      .getContext('2d')!
      .getImageData(0, 0, cv.width, cv.height)
      .data.some((v, i) => i % 4 === 3 && v > 0);
  });
  expect(overlay).toBe(false);
});

test('pen check: eraser, undo, and palm rejection', async ({ page }) => {
  await open(page, 'pen');
  const c = await penSession(page);
  const box = (await page.locator('.lab-pad').boundingBox())!;
  const line = (y: number) => Array.from({ length: 60 }, (_, i): [number, number] => [box.x + 150 + i * 5, box.y + y]);
  await penStroke(c, line(150));
  await penStroke(c, line(300));
  const two = await inkPixels(page, '.lab-pad');
  await expect(page.locator('.lab-read')).toContainText('pen');

  await page.locator('.lab-tools').getByRole('button', { name: 'Eraser' }).click();
  await penStroke(
    c,
    Array.from({ length: 25 }, (_, i): [number, number] => [box.x + 300, box.y + 100 + i * 5]),
  );
  const one = await inkPixels(page, '.lab-pad');
  expect(one).toBeLessThan(two * 0.7);

  await page.locator('.lab-tools').getByRole('button', { name: 'Undo' }).click();
  expect(await inkPixels(page, '.lab-pad')).toBe(two);

  // After the pen has been used, a finger or palm on the pad does not draw.
  await page.locator('.lab-tools').getByRole('button', { name: 'Eraser' }).click();
  await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x + 150, y: box.y + 450 }] });
  for (let i = 0; i < 20; i++)
    await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: box.x + 150 + i * 10, y: box.y + 450 }] });
  await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  expect(await inkPixels(page, '.lab-pad')).toBe(two);
  await pen(c, 'mouseMoved', [box.x + 10, box.y + 10], 0);
});

/**
 * TO-54 item K (R-145, TO-53 IV&V MINOR-3): a single-word Copy pad that also accepts another answer explains a miss
 * against its own word, the one it shows, never against the other answer the ink fits better. The الشاي pad, which
 * also takes شاي, said "Answer شَاي" for ink closer to شاي.
 */
test('a Copy pad that takes another answer explains a miss against its own word (الشاي, not شاي)', async ({ page }) => {
  const items = lessonPart(findLesson('ak1-c4')!.lesson, 'words-4') ?? [];
  const at = items.findIndex((ex) => ex.kind === 'write' && ex.mode === 'copy' && ex.text === 'الشاي');
  const ex = items[at];
  if (ex?.kind !== 'write') throw new Error('no الشاي Copy pad');
  expect((ex.answers ?? []).map((a) => a.text)).toContain('شاي');
  await open(page, 'course/ak1-c4/words-4');
  const sub = page.locator('.ex-write .ex-sub');
  for (let guard = 0; guard < 40 && !((await sub.count()) && (await sub.textContent()) === ex.prompt); guard++) {
    if (await page.locator('.ex-intro').count()) await page.locator('.checkbar .btn-primary').click();
    else await skipItem(page);
  }
  await expect(page.locator('.ex-write .ex-sub')).toHaveText(ex.prompt);
  const c = await penSession(page);
  // شاي without its last letter: closer to شاي than to الشاي (45 against 39 at 1368), and a miss against both.
  await writeOnPad(page, c, 'شا');
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'wrong');
  const answer = (await page.locator('.slip-row.is-answer').textContent()) ?? '';
  expect(answer.replace(/[\u064B-\u0652\u0670]/g, '')).toContain('الشاي');
});
