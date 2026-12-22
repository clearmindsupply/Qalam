import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { findLesson, partsOf } from '../../src/course';
import { VOCAB } from '../../src/course/vocab';
import type { WriteExercise } from '../../src/exercises/types';
import { FAKE_SPEECH, open, penSession, spoken, writeOnPad, finishWith, checkWordsByHand } from './helpers';

// A New words part is up to about 30 items, a dozen of them written with the pen; leave room on a busy machine.
test.describe.configure({ timeout: 90_000 });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
});

const byVoc = (voc: string) => Object.values(VOCAB).find((e) => e.voc === voc)!;
const byEn = (en: string) => Object.values(VOCAB).find((e) => e.en === en)!;

/** The text of the right option of the choose item on screen, worked out from what it asks. */
async function rightAnswer(page: Page): Promise<string> {
  const title = (await page.locator('.ex-choose .ex-title').textContent())!;
  if (title === 'What does this word mean?') return byVoc((await page.locator('.choose-prompt-ar').textContent())!).en;
  if (title.startsWith('Which word means')) return byEn((await page.locator('.choose-prompt-en').textContent())!).voc;
  // Which word did you hear? Play it and take what was said.
  await page.locator('.choose-prompt .is-big').click();
  return (await spoken(page)).at(-1)!.text;
}

const exact = (t: string) => new RegExp(`^${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);
const option = (page: Page, text: string) => page.locator('.choose-opt', { has: page.locator('.choose-text', { hasText: exact(text) }) });

const forget = (page: Page) => page.evaluate(() => ((window as unknown as { __spoken: unknown[] }).__spoken = []));

/**
 * Write an item's text with the pen, word by word for a phrase, and pass it.
 */
async function writeItem(page: Page, c: Awaited<ReturnType<typeof penSession>>, text: string) {
  const words = text.split(' ');
  for (const w of words) {
    await writeOnPad(page, c, w);
    await page.getByRole('button', { name: words.length > 1 ? 'Check word' : 'Check', exact: true }).click();
  }
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
  await page.getByRole('button', { name: 'Continue' }).click();
}

/**
 * Move through a part, Next on intro cards and Skip on writing items and checks, until the n-th
 * check is on screen. What was said is forgotten just before each step, so afterwards the record
 * holds only what was said since the last step opened the current item.
 */
async function toCheck(page: Page, n: number) {
  for (let seen = 0, guard = 0; guard < 60; guard++) {
    if (await page.locator('.ex-intro').count()) {
      await forget(page);
      await page.locator('.checkbar .btn-primary').click();
    } else if ((await page.locator('.ex-choose').count()) && ++seen === n) return;
    else {
      await forget(page);
      await page.getByRole('button', { name: 'Skip' }).click();
      await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'idle');
    }
  }
}

/**
 * New words, driven through ak1-c1 New words 1 (TO-41I, item E). The one test that did all of it wrote twelve words
 * with the simulated pen, about 10 s a word on a quiet machine, and took 4.8 of its 5 minutes at load 8, so it runs as
 * seven parts. Every part walks the same part from its start with the same steps: Next on each card, the checks
 * answered (the first right, the second wrong, the rest right), the match skipped. Parts 1 to 6 each write two of the
 * twelve writing items with the pen and skip the others, so together they write every Copy and every Write from memory
 * item once, as the one test did:
 *
 * - part 1: the first card in full (forms, speech, focus, Play audio, the item count), Write it, and the Copy items
 *   for words 1 and 2;
 * - parts 2 and 3: the Copy items for words 3 and 4, then 5 and 6;
 * - part 4: the checks in full (the right one says what the word means, the wrong one names the answer and the
 *   pick), and Write from memory for words 1 and 2;
 * - parts 5 and 6: Write from memory for words 3 and 4, then 5 and 6;
 * - part 7: the part's end, with the Copy item for word 1 written with the pen and the other writing items skipped:
 *   every card counted, every word copied and recalled, the first-try score, where the word passed with the pen
 *   counts as right and each skipped item as a miss (TO-41I IV&V F-2), Review, the parts list and the lesson row.
 */
const NEW_WORDS = 'course/ak1-c1/words-1';

interface Walk {
  /** Writing items (by their place among the part's writing items) to write with the pen; the rest are skipped */
  pen: number[];
  /** Stop when this is on screen; otherwise walk to the end of the part */
  stop?: (page: Page) => Promise<boolean>;
}

interface Tally {
  intros: number;
  graded: number;
  misses: number;
  checks: number;
  /** Write from memory items seen, first appearances */
  recalls: number;
  /** Writing items passed with the pen, by their place among the part's writing items */
  penned: number[];
}

/** The part's items, its writing items, how many cards, and how many items in all. */
function newWords() {
  const lesson = findLesson('ak1-c1')!.lesson;
  const items = lesson.parts['words-1'];
  const writes = items.filter((x): x is WriteExercise => x.kind === 'write');
  return { lesson, items, writes, count: items.filter((x) => x.kind === 'intro').length, total: items.length };
}

/**
 * Walk ak1-c1 New words 1 from where it is: Next on cards; each writing item passed with the pen if `pen` names it,
 * otherwise skipped (it comes back once at the end, and is skipped again); the first check right, the second wrong and
 * the rest right; the match skipped. A Copy item shows its model; Write from memory shows none, keeps the word off the
 * screen, and plays the word as it opens.
 */
async function walk(page: Page, c: Awaited<ReturnType<typeof penSession>>, t: Tally, w: Walk) {
  const { writes } = newWords();
  for (let guard = 0; guard < 80 && (await page.locator('.done').count()) === 0; guard++) {
    if (w.stop && (await w.stop(page))) return;
    const retry = (await page.locator('.retry-note').count()) > 0;
    if (await page.locator('.ex-intro').count()) {
      t.intros++;
      await page.locator('.checkbar .btn-primary').click();
    } else if (await page.locator('.ex-write').count()) {
      const prompt = (await page.locator('.ex-write .ex-sub').textContent())!;
      const ex = writes.find((x) => x.prompt === prompt)!;
      expect(ex, prompt).toBeTruthy();
      const n = writes.indexOf(ex);
      if (!retry) t.graded++;
      if (ex.mode === 'copy') {
        await expect(page.getByRole('heading', { name: 'Copy' })).toBeVisible();
        await expect(page.locator('.model-card')).toHaveText(ex.text);
      } else {
        // From memory: no model, the English on screen, and the word played as the item opens.
        if (!retry) t.recalls++;
        await expect(page.getByRole('heading', { name: 'Write from memory' })).toBeVisible();
        await expect(page.locator('.model-card')).toHaveCount(0);
        await expect(page.locator('.ex-write')).not.toContainText(ex.text);
        await expect.poll(async () => (await spoken(page)).at(-1)?.text).toBe(ex.audio);
      }
      if (!retry && w.pen.includes(n)) {
        await writeItem(page, c, ex.text);
        t.penned.push(n);
      } else {
        if (!retry) t.misses++;
        await page.getByRole('button', { name: 'Skip' }).click();
        await expect(page.locator('.ex-write .ex-sub', { hasText: exact(prompt) })).toHaveCount(0);
      }
    } else if (await page.locator('.ex-choose').count()) {
      if (!retry) {
        t.graded++;
        t.checks++;
      }
      const right = await rightAnswer(page);
      if (t.checks === 2 && !retry) {
        // Second check: wrong. The right one is shown and spoken.
        t.misses++;
        const texts = await page.locator('.choose-text').allTextContents();
        const wrong = texts.find((x) => x !== right)!;
        await option(page, wrong).click();
        await page.getByRole('button', { name: 'Check', exact: true }).click();
        await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'wrong');
        await expect(page.locator('.result-title')).toHaveText('Not quite');
        // The slip names the answer and the pick (addendum 3.5).
        await expect(page.locator('.slip-row.is-answer')).toContainText(right);
        await expect(page.locator('.slip-row.is-yours')).toContainText(wrong);
        await expect(page.locator('.choose-opt.is-correct')).toHaveAttribute('aria-label', `${right}, correct answer`);
        await expect(page.locator('.choose-opt.is-wrong')).toHaveAttribute('aria-label', `${wrong}, your answer, not correct`);
        const said = (await spoken(page)).at(-1)!.text;
        expect(Object.values(VOCAB).some((v) => v.voc === said)).toBe(true);
      } else {
        await option(page, right).click();
        await page.getByRole('button', { name: 'Check', exact: true }).click();
        await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
        if (t.checks === 1) await expect(page.locator('.result-detail')).toContainText(' means ');
      }
      await page.getByRole('button', { name: 'Continue' }).click();
    } else {
      // The match: skipped, so it comes back once at the end (not counted again).
      if (!retry) {
        t.graded++;
        t.misses++;
      }
      await page.getByRole('button', { name: 'Skip' }).click();
    }
  }
  expect(w.stop, 'the walk reached the end of the part before its stop').toBeUndefined();
}

const tally = (): Tally => ({ intros: 0, graded: 0, misses: 0, checks: 0, recalls: 0, penned: [] });
/** The n-th card (1-based) is on screen. */
const atCard = (n: number) => async (page: Page) =>
  (await page.locator('.ex-intro').count()) > 0 &&
  (await page.locator('.ex-intro .ex-title').textContent())!.startsWith(`New word ${n} of`);
/** The writing item with this place among the part's writing items is on screen. */
const atWrite = (n: number) => async (page: Page) =>
  (await page.locator('.ex-write').count()) > 0 && (await page.locator('.ex-write .ex-sub').textContent()) === newWords().writes[n].prompt;

// Ten words written with the simulated pen, one CDP event at a time, took about 80 s on a quiet 2-core machine and
// 4.8 minutes at load 8; each part writes two at most. Phrases are checked by Check word, as these parts write them
// (flow.spec covers the automatic checks).
test.describe('New words: each word is shown, spoken, and copied, checks are graded, every word is written from memory, and the part is marked done', () => {
  test.beforeEach(async ({ page }) => {
    await checkWordsByHand(page);
    test.setTimeout(300_000);
  });

  test('part 1: the first card is shown and spoken, Copy follows it, and words 1 and 2 are copied with the pen', async ({ page }) => {
    const { items, writes, count, total } = newWords();
    await open(page, NEW_WORDS);

    // The first intro card: stored forms, spoken from the vowelled form through speech.ts.
    await expect(page.getByRole('heading', { name: /^New word 1 of \d$/ })).toBeVisible();
    expect(Number((await page.locator('.ex-intro .ex-title').textContent())!.match(/of (\d)/)![1])).toBe(count);
    const word = (await page.locator('.intro-ar').textContent())!;
    const e = VOCAB[word];
    expect(e).toBeTruthy();
    await expect(page.locator('.intro-voc')).toHaveText(e.voc);
    await expect(page.locator('.intro-tr')).toHaveText(e.tr);
    await expect(page.locator('.intro-en')).toHaveText(e.en);
    await expect.poll(async () => (await spoken(page)).map((s) => s.text)).toEqual([e.voc]);
    await expect(page.locator('.ex-intro .ex-title')).toBeFocused();
    await page.getByRole('button', { name: 'Play audio' }).click();
    expect((await spoken(page)).at(-1)?.text).toBe(e.voc);
    // The bar counts intro cards too.
    expect(Number((await page.locator('.runner-count').textContent())!.split('/')[1])).toBe(total);
    expect(total).toBe(items.length);

    // The card leads straight to writing the word while it is shown (R-33).
    await page.getByRole('button', { name: 'Write it' }).click();
    await expect(page.getByRole('heading', { name: 'Copy' })).toBeVisible();
    await expect(page.locator('.ex-write .ex-sub')).toHaveText(`Copy the word for: ${e.en}`);
    await expect(page.locator('.model-card')).toHaveText(word);
    await expect(page.locator('.runner-count')).toHaveText(`1/${total}`);
    expect(writes[0].text).toBe(word);
    const c = await penSession(page);
    await writeItem(page, c, word);
    await expect(page.getByRole('heading', { name: `New word 2 of ${count}` })).toBeVisible();
    await expect(page.locator('.runner-count')).toHaveText(`2/${total}`);

    // Card 2 and its Copy item, with the pen; stop at card 3.
    const t = { ...tally(), intros: 1, graded: 1, penned: [0] };
    await walk(page, c, t, { pen: [1], stop: atCard(3) });
    expect(t.penned).toEqual([0, 1]);
    expect(t.intros).toBe(2);
  });

  for (const [part, from] of [
    [2, 2],
    [3, 4],
  ] as const)
    test(`part ${part}: words ${from + 1} and ${from + 2} are copied with the pen`, async ({ page }) => {
      const { writes, count } = newWords();
      await open(page, NEW_WORDS);
      const c = await penSession(page);
      const t = tally();
      // The cards from the first, the Copy items before these two skipped; stop at the next card, or at the first check.
      const stop = from + 2 < count ? atCard(from + 3) : async (p: Page) => (await p.locator('.ex-choose').count()) > 0;
      await walk(page, c, t, { pen: [from, from + 1], stop });
      expect(t.penned).toEqual([from, from + 1]);
      expect(writes.slice(from, from + 2).every((x) => x.mode === 'copy')).toBe(true);
    });

  test('part 4: checks are graded, a wrong one names the answer and the pick, and words 1 and 2 are written from memory', async ({
    page,
  }) => {
    const { writes, count } = newWords();
    await open(page, NEW_WORDS);
    const c = await penSession(page);
    const t = tally();
    // The Copy items skipped, the checks and the match as in the full walk; stop at Write from memory for word 3.
    await walk(page, c, t, { pen: [count, count + 1], stop: atWrite(count + 2) });
    expect(t.checks).toBe(count);
    expect(t.penned).toEqual([count, count + 1]);
    expect(writes.slice(count, count + 2).every((x) => x.mode === 'recall')).toBe(true);
  });

  for (const [part, from, stop] of [
    [5, 2, atWrite],
    [6, 4, null],
  ] as const)
    test(`part ${part}: words ${from + 1} and ${from + 2} are written from memory`, async ({ page }) => {
      const { writes, count } = newWords();
      await open(page, NEW_WORDS);
      const c = await penSession(page);
      const t = tally();
      // Stop at the next Write from memory item, or after the last, where the items missed come back.
      const until = stop ? stop(count + from + 2) : async (p: Page) => (await p.locator('.retry-note').count()) > 0;
      await walk(page, c, t, { pen: [count + from, count + from + 1], stop: until });
      expect(t.penned).toEqual([count + from, count + from + 1]);
      expect(writes.slice(count + from, count + from + 2).every((x) => x.mode === 'recall')).toBe(true);
    });

  test('part 7: the part is scored and marked done, a word passed with the pen counts, and Review holds its misses', async ({ page }) => {
    const { lesson, writes, count, total } = newWords();
    await open(page, NEW_WORDS);
    const c = await penSession(page);
    const t = tally();
    await walk(page, c, t, { pen: [0] });
    expect(t.penned).toEqual([0]);
    expect(t.intros).toBe(count);
    expect(t.intros + t.graded).toBe(total);
    // Right on the first try: the Copy item passed with the pen and every check but the second (6 of 19 here). The
    // wrong check, the match and the eleven skipped writing items are misses. Were the pen's word not counted, the
    // score and Best below would be one lower.
    const firstTry = t.penned.length + t.checks - 1;
    expect(t.graded - t.misses).toBe(firstTry);
    // Every word was copied and then written from memory at the end; parts 1 to 6 write each of them with the pen.
    expect(writes.filter((x) => x.mode === 'copy')).toHaveLength(count);
    expect(t.recalls).toBe(count);
    expect(writes.slice(count).every((x) => x.mode === 'recall')).toBe(true);
    // Intro cards are not answers: the score counts checks and writing.
    await expect(page.locator('.tile-stat.is-first .sr-only')).toHaveText(`${Math.round((100 * firstTry) / t.graded)}%`);
    const review = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('qalam.review.v1') ?? '{}')));
    expect(review.some((k) => k.startsWith('choose|'))).toBe(true);
    expect(review.some((k) => k.startsWith('intro|'))).toBe(false);

    // The lesson's parts, as many New words parts as its word list makes, then the four practice parts.
    const parts = partsOf(lesson).map((p) => p.label);
    expect(parts.slice(0, 2)).toEqual(['New words 1', 'New words 2']);
    await expect(page.getByRole('button', { name: `Next: ${parts[1]}` })).toBeVisible();
    await finishWith(page, 'Back to lesson');
    await expect(page).toHaveURL(/#\/course\/ak1-c1$/);
    const row = page.locator('.part-row', { hasText: 'New words 1' });
    await expect(row).toHaveClass(/is-done/);
    await expect(row).toContainText(`Best: ${firstTry} of ${t.graded} first try`);
    // The row counts what the item counter in the part counts, every card (40A-14), and says how many
    // take an answer, the total of "Best".
    await expect(row).toContainText(` ${total} items, ${t.graded} to answer.`);
    await expect(page.locator('.part-row .set-title')).toHaveText(parts);
  });
});

test('a choose item works from the keyboard: number keys pick, Enter checks, Enter continues', async ({ page }) => {
  await open(page, 'course/m1-l1/words-1');
  // Enter on an intro card moves on, here to copying the word.
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Copy' })).toBeVisible();
  await toCheck(page, 1);
  await expect(page.locator('.ex-choose')).toBeVisible();
  await expect(page.locator('.choose-opt').first()).toBeFocused();
  // Keycaps show once the keyboard is in use.
  await expect(page.locator('.choose-key').first()).toBeVisible();
  await page.keyboard.press('2');
  await expect(page.locator('.choose-opt').nth(1)).toHaveAttribute('aria-checked', 'true');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.choose-opt').nth(2)).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('.choose-opt').nth(2)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('.checkbar')).not.toHaveAttribute('data-state', 'idle');
  await page.keyboard.press('Enter');
  // On to the next check, nothing picked yet.
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'idle');
  await expect(page.locator('.choose-opt[aria-checked="true"]')).toHaveCount(0);
});

test('a hearing item plays its word, and with no Arabic voice it asks by meaning instead', async ({ page }) => {
  // The third check of a part is a hearing item: variants rotate meaning, arabic, heard.
  await open(page, 'course/m1-l1/words-1');
  await toCheck(page, 3);
  // The item says its word by itself shortly after it opens (the record was cleared before the step that opened it).
  await expect(page.getByRole('heading', { name: 'Which word did you hear?' })).toBeVisible();
  const options = await page.locator('.choose-text').allTextContents();
  await expect.poll(async () => options.includes((await spoken(page)).at(-1)?.text ?? '')).toBe(true);
  const heard = (await spoken(page)).at(-1)!.text;
  expect(Object.values(VOCAB).some((v) => v.voc === heard)).toBe(true);
  await expect(page.locator('.choose-text', { hasText: exact(heard) })).toHaveCount(1);

  // Picking an option says nothing before Check, so the item cannot be matched by ear alone.
  await forget(page);
  const other = options.find((t) => t !== heard)!;
  await option(page, other).click();
  await expect(option(page, other)).toHaveAttribute('aria-checked', 'true');
  await page.waitForTimeout(300);
  expect(await spoken(page)).toEqual([]);
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'wrong');
  expect((await spoken(page)).map((x) => x.text)).toEqual([heard]);

  const silent = await page.context().newPage();
  await silent.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: { getVoices: () => [], speak() {}, cancel() {}, addEventListener() {}, removeEventListener() {} },
    });
  });
  await open(silent, 'course/m1-l1/words-1');
  await toCheck(silent, 3);
  await expect(silent.locator('.ex-choose .ex-title')).toHaveText(/^Which word means '.+'\?$/);
  await expect(silent.locator('.choose-prompt .is-big')).toHaveCount(0);
  await expect(silent.locator('.choose-opt.is-ar')).toHaveCount(4);
  await silent.close();
});

test('the Word quiz drill runs a round of choose items', async ({ page }) => {
  await open(page, 'practice');
  const drill = page.locator('.drill', { hasText: 'Word quiz' });
  await expect(drill).toBeEnabled();
  await drill.click();
  await expect(page).toHaveURL(/#\/drill\/words\/all/);
  await expect(page.locator('.runner-count')).toHaveText('0/10');
  await expect(page.locator('.ex-choose .ex-title')).toHaveText(
    /^(What does this word mean\?|Which word means '.+'\?|Which word did you hear\?)$/,
  );
  await option(page, await rightAnswer(page)).click();
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
  await page.getByRole('button', { name: 'Continue' }).click();
  while ((await page.locator('.done').count()) === 0) await page.getByRole('button', { name: 'Skip' }).click();
  await expect(page.getByRole('heading', { name: 'Word quiz complete' })).toBeVisible();
  await expect(page.locator('.tile-stat.is-first .sr-only')).toHaveText('10%');
});

/** The fingerprint vite.config.ts computes: SHA-256 over the sorted paths and contents of src/** and package.json. */
function fingerprint(): string {
  const under = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? under(`${dir}/${d.name}`) : [`${dir}/${d.name}`]));
  const h = createHash('sha256');
  for (const f of [...under('src'), 'package.json'].sort()) {
    h.update(`${f}\n`);
    h.update(readFileSync(join(process.cwd(), f), 'utf8').replace(/\r\n/g, '\n'));
    h.update('\n');
  }
  return h.digest('hex').slice(0, 7);
}

test('Settings shows the version and the source fingerprint', async ({ page }) => {
  await open(page, 'settings');
  const version = JSON.parse(readFileSync('package.json', 'utf8')).version as string;
  expect(version).toBe('0.2.0');
  await expect(page.locator('.version-line')).toHaveText(`Version ${version}, source ${fingerprint()}`);
});

test('progress saves to a file and loads back, and the Claude key is never in the file', async ({ page }) => {
  const KEY = 'sk-ant-api03-e2e-secret';
  // Saved data is written once the page has loaded, then the page reloads to read it. Chrome can
  // drop what an init script writes at document start by the next reload (3 to 5 runs in 20 on the
  // build host), which brought the progress back after it was removed below.
  await open(page, 'settings');
  await page.evaluate(() => {
    localStorage.setItem(
      'qalam.course.v1',
      JSON.stringify({
        'm1-l1': {
          'words-1': { best: 9, total: 13, at: '2026-12-01T10:00:00.000Z' },
          written: { best: 4, total: 6, at: '2026-12-01T11:00:00.000Z' },
        },
      }),
    );
    localStorage.setItem('qalam.review.v1', JSON.stringify({ 'build|بيت': { step: 2, due: 1, misses: 1 } }));
    localStorage.setItem('qalam.claude.v1', JSON.stringify({ workspaceId: '', model: 'claude-opus-5-5', effort: 'high' }));
  });
  await page.reload();
  await page.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded');
  // The key lives in memory only (ruling R-54).
  const field = page.getByPlaceholder('sk-ant-api…');
  await field.fill(KEY);
  const before = await page.evaluate(() => [localStorage.getItem('qalam.course.v1'), localStorage.getItem('qalam.review.v1')]);

  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save my progress' }).click()]);
  expect(download.suggestedFilename()).toMatch(/^qalam-progress-\d{4}-\d{2}-\d{2}\.json$/);
  const file = await download.path();
  const text = readFileSync(file, 'utf8');
  expect(text).not.toContain(KEY);
  expect(text).not.toContain('apiKey');
  expect(JSON.parse(text)).toMatchObject({ format: 'qalam-progress', version: 2, app: '0.2.0' });
  // Version 2 carries XP stats and badges (R-36).
  expect(JSON.parse(text).stats).toMatchObject({ v: 1, keep: { items: 0 } });
  expect(JSON.parse(text).badges).toMatchObject({ v: 1, earned: {} });
  await expect(page.getByRole('status')).toContainText('Saved 2 finished parts and 1 review item');

  // Lose the progress, as a new copy of the app would.
  await page.evaluate(() => {
    localStorage.removeItem('qalam.course.v1');
    localStorage.removeItem('qalam.review.v1');
  });
  await page.reload();
  await page.waitForFunction(() => '__qalam' in window);
  // A reload forgets the key, so it is pasted again; loading a file leaves it as it is.
  await expect(field).toHaveValue('');
  await field.fill(KEY);

  await page
    .locator('input[type=file]')
    .setInputFiles({ name: 'qalam-progress-test.json', mimeType: 'application/json', buffer: Buffer.from(text) });
  const confirm = page.getByRole('group', { name: 'Load qalam-progress-test.json?' });
  await expect(confirm).toContainText('0 finished parts and 0 review items become 2 finished parts and 1 review item');
  await expect(confirm).toContainText('Your Claude key stays as it is.');
  await confirm.getByRole('button', { name: 'Replace my progress' }).click();
  await expect(page.getByRole('status')).toContainText('Loaded 2 finished parts and 1 review item');

  const after = await page.evaluate(() => [localStorage.getItem('qalam.course.v1'), localStorage.getItem('qalam.review.v1')]);
  expect(after.map((s) => JSON.parse(s!))).toEqual(before.map((s) => JSON.parse(s!)));
  await expect(field).toHaveValue(KEY);
  const stored = await page.evaluate(() =>
    [localStorage, sessionStorage].flatMap((st) => Object.keys(st).map((k) => `${k}=${st.getItem(k)}`)).join('\n'),
  );
  expect(stored).not.toContain(KEY);

  // Entries this copy of Qalam has no lesson or item for are left out, and the confirm says so.
  const partial = JSON.parse(text);
  partial.progress['no-such-lesson'] = { written: { best: 1, total: 2, at: '2026-12-01T10:00:00.000Z' } };
  await page
    .locator('input[type=file]')
    .setInputFiles({ name: 'partial.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(partial)) });
  const confirmPartial = page.getByRole('group', { name: 'Load partial.json?' });
  await expect(confirmPartial).toContainText('become 2 finished parts and 1 review item');
  await expect(confirmPartial).toContainText(
    '1 entry in the file is left out, because this copy of Qalam has no such lesson or item, or the values are not valid.',
  );
  await confirmPartial.getByRole('button', { name: 'Cancel' }).click();
  await expect(confirmPartial).toHaveCount(0);

  // A file that is not a progress file changes nothing.
  await page
    .locator('input[type=file]')
    .setInputFiles({ name: 'notes.json', mimeType: 'application/json', buffer: Buffer.from('{"hello":1}') });
  await expect(page.getByRole('status')).toHaveText('That file is not a Qalam progress file.');
  await expect(page.getByRole('button', { name: 'Replace my progress' })).toHaveCount(0);
});

test('a progress file the browser cannot read says so, changes nothing and leaves no unhandled error (Q-06)', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // A file moved or deleted after it was picked: reading it rejects, as Blob.text() does then.
  await page.addInitScript(() => {
    const text = Blob.prototype.text;
    Blob.prototype.text = function (this: Blob) {
      return this instanceof File && this.name === 'gone.json'
        ? Promise.reject(new DOMException('The file could not be read.', 'NotReadableError'))
        : text.call(this);
    };
  });
  await open(page, 'settings');
  const before = await page.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));
  await page.locator('input[type=file]').setInputFiles({ name: 'gone.json', mimeType: 'application/json', buffer: Buffer.from('{}') });
  await expect(page.getByRole('status')).toHaveText('That file could not be read, so nothing was changed.');
  await expect(page.getByRole('button', { name: 'Replace my progress' })).toHaveCount(0);
  expect(await page.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()))).toBe(before);
  expect(errors).toEqual([]);
});
