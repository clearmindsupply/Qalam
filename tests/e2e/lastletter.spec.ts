import { expect, test, type Page } from '@playwright/test';
import { findLesson, lessonPart } from '../../src/course';
import { open, penSession, skipItem, writeOnPad } from './helpers';

/**
 * TO-56 (R-147): a word written without its last letter does not pass. Before, the free fit scaled such ink over the
 * whole model and the shape score lost only a few points, so أصب passed as أصبح (91), المدار as المدارس (83) and الحم
 * as الحمد (93). Ink
 * that passes is now also fitted to the word without its last letter, and ink that fits that better is a miss; a trace
 * is compared in place, with the shorter word on the model's first letters. The ink here is the font's skeleton, as in
 * scorer.spec.ts, which stays unchanged.
 */

interface Scored {
  score: number;
  hints: string[];
}

async function score(page: Page, drawn: string, target: string, mode: 'copy' | 'recall' | 'trace' = 'copy', scale = 1): Promise<Scored> {
  return page.evaluate(
    ([drawn, target, mode, scale]) => {
      const W = 900,
        H = 420;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const q = (window as any).__qalam;
      const src = q.skeletonStrokes(drawn, W, H);
      const L = q.layoutLine(W, H, target, q.arabic);
      const strokes = (src.parts as { x: number; y: number }[][]).map((pp, i) => ({
        id: i + 1,
        kind: 'pen',
        points: pp
          .filter((_, j) => j % 2 === 0)
          .map((p, j) => ({ x: W / 2 + (p.x - W / 2) * scale, y: H / 2 + (p.y - H / 2) * scale, p: 0.5, t: j })),
      }));
      const r = q.scoreWriting({ strokes, text: target, layout: L, script: q.arabic, mode, names: q.names, passScore: 60 });
      return { score: r.score, hints: r.hints };
    },
    [drawn, target, mode, scale] as [string, string, string, number],
  );
}

const PASS = 60;
const CASES: [string, string, string][] = [
  // [word, the word without its last letter, the letter missing]
  ['أصبح', 'أصب', 'ح'],
  ['المدارس', 'المدار', 'س'],
  ['الحمد', 'الحم', 'د'],
  ['أنا', 'أن', 'ا'],
  ['سرير', 'سري', 'ر'],
];

test.describe('a word without its last letter does not pass', () => {
  for (const [word, shorter, letter] of CASES)
    test(`${shorter} written for ${word}`, async ({ page }) => {
      await open(page);
      for (const [mode, scale] of [
        ['copy', 1],
        ['recall', 0.7],
        ['copy', 1.3],
      ] as const) {
        const r = await score(page, shorter, word, mode, scale);
        expect(r.score, `${mode} at ${scale}: ${JSON.stringify(r)}`).toBeLessThan(PASS);
        expect(r.hints).toContain(`The last letter, ${letter}, is missing. Finish the word.`);
      }
    });

  test('the whole word still passes, with no hint about its last letter', async ({ page }) => {
    await open(page);
    for (const [word] of CASES)
      for (const scale of [0.7, 1, 1.3]) {
        const r = await score(page, word, word, 'copy', scale);
        expect(r.score, `${word} at ${scale}: ${JSON.stringify(r)}`).toBeGreaterThanOrEqual(85);
        expect(r.hints.join(' ')).not.toContain('last letter');
      }
  });
});

/** A trace of the model that stops one letter early: the shorter text's skeleton on the model's first letters. */
async function traceShort(page: Page, shorter: string, target: string): Promise<Scored> {
  return page.evaluate(
    ([shorter, target]) => {
      const W = 900,
        H = 420;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const q = (window as any).__qalam;
      const L = q.layoutLine(W, H, target, q.arabic);
      const src = q.skeletonStrokes(shorter, W, H);
      const g = L.fontSize / src.layout.fontSize;
      // the shorter text drawn at the model's size, its right edge on the model's right edge
      const shift = (q.textWidth(target, q.arabic, L.fontSize) - q.textWidth(shorter, q.arabic, L.fontSize)) / 2;
      const strokes = (src.parts as { x: number; y: number }[][]).map((pp, i) => ({
        id: i + 1,
        kind: 'pen',
        points: pp
          .filter((_, j) => j % 2 === 0)
          .map((p, j) => ({
            x: L.centerX + (p.x - src.layout.centerX) * g + shift,
            y: L.baseline + (p.y - src.layout.baseline) * g,
            p: 0.5,
            t: j,
          })),
      }));
      const r = q.scoreWriting({ strokes, text: target, layout: L, script: q.arabic, mode: 'trace', names: q.names, passScore: 60 });
      return { score: r.score, hints: r.hints };
    },
    [shorter, target] as [string, string],
  );
}

test('a trace that stops one letter early does not pass, and a whole trace does', async ({ page }) => {
  await open(page);
  // The letter before keeps its joining form, as on the model (a zero-width joiner), or ends as in the shorter word.
  for (const [word, shorter, letter] of [
    ['أصبح', 'أصب\u200D', 'ح'],
    ['الحمد', 'الحم\u200D', 'د'],
    ['سرير', 'سري\u200D', 'ر'],
    ['أنا', 'أن\u200D', 'ا'],
    ['أصبح', 'أصب', 'ح'],
    ['الحمد', 'الحم', 'د'],
  ]) {
    const r = await traceShort(page, shorter, word);
    expect(r.score, `${shorter} traced for ${word}: ${JSON.stringify(r)}`).toBeLessThan(PASS);
    expect(r.hints).toContain(`The last letter, ${letter}, is missing. Finish the word.`);
  }
  for (const word of ['أصبح', 'الحمد', 'سرير', 'أنا']) {
    const r = await traceShort(page, word, word);
    expect(r.score, `${word} traced whole: ${JSON.stringify(r)}`).toBeGreaterThanOrEqual(85);
    expect(r.hints.join(' ')).not.toContain('last letter');
  }
});

test('on the أصبح Copy pad, أصب is a miss that names the missing letter', async ({ page }) => {
  // Skipping to the item takes about 25 s on a quiet host; leave room for a busy one.
  test.setTimeout(90_000);
  const items = lessonPart(findLesson('ak2-l9')!.lesson, 'words-4') ?? [];
  const ex = items.find((x) => x.kind === 'write' && x.mode === 'copy' && x.text === 'أصبح');
  if (ex?.kind !== 'write') throw new Error('no أصبح Copy pad');
  await open(page, 'course/ak2-l9/words-4');
  const sub = page.locator('.ex-write .ex-sub');
  for (let guard = 0; guard < 40 && !((await sub.count()) && (await sub.textContent()) === ex.prompt); guard++) {
    if (await page.locator('.ex-intro').count()) await page.locator('.checkbar .btn-primary').click();
    else await skipItem(page);
  }
  await expect(sub).toHaveText(ex.prompt);
  const c = await penSession(page);
  await writeOnPad(page, c, 'أصب');
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'wrong');
  await expect(page.locator('.slip-row.is-why')).toContainText('The last letter, ح, is missing. Finish the word.');
});

test('on the أصبح Copy pad, the whole word passes', async ({ page }) => {
  // Skipping to the item takes about 25 s on a quiet host; leave room for a busy one.
  test.setTimeout(90_000);
  const items = lessonPart(findLesson('ak2-l9')!.lesson, 'words-4') ?? [];
  const ex = items.find((x) => x.kind === 'write' && x.mode === 'copy' && x.text === 'أصبح');
  if (ex?.kind !== 'write') throw new Error('no أصبح Copy pad');
  await open(page, 'course/ak2-l9/words-4');
  const sub = page.locator('.ex-write .ex-sub');
  for (let guard = 0; guard < 40 && !((await sub.count()) && (await sub.textContent()) === ex.prompt); guard++) {
    if (await page.locator('.ex-intro').count()) await page.locator('.checkbar .btn-primary').click();
    else await skipItem(page);
  }
  await expect(sub).toHaveText(ex.prompt);
  const c = await penSession(page);
  await writeOnPad(page, c, 'أصبح');
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
});
