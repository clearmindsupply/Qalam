import { expect, test, type Page } from '@playwright/test';
import { findLesson, partsOf } from '../../src/course';
import { gradedCount } from '../../src/exercises/run';
import { drillPool } from '../../src/course/drills';
import { itemKey } from '../../src/course/review';
import { isPen, todaySet } from '../../src/course/today';
import { answerOne, FAKE_SPEECH, finishWith, open, skipItem } from './helpers';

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
  const expected = todaySet(progress, review, new Date())!;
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
  for (let i = 0; i < 2; i++) await skipItem(page);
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
  while ((await page.locator('.done').count()) === 0) {
    const skip = page.getByRole('button', { name: 'Skip' });
    if (await skip.count()) await skip.first().click();
    else await page.getByRole('button', { name: 'Continue' }).click();
  }
  // Every item skipped: the summary does not call Today complete (R-143).
  await expect(page.getByRole('heading', { name: 'Today: every item skipped' })).toBeVisible();
  await finishWith(page, 'Back to the course');
  await expect(page).toHaveURL(/#\/$/);
  // Skipped items went to review, like any round.
  await expect(page.locator('.review-card')).toContainText('due');
});

test("Today's new words never come from a finished New words part, and the card says when fewer are left (R-106)", async ({ page }) => {
  const checksIn = (id: string, part: string) =>
    (findLesson(id)!.lesson.parts[part as 'written'] ?? []).filter((ex) => ex.kind === 'choose');
  const partsBut = (id: string, skip: string[]) => {
    const all = whole(id);
    for (const p of skip) delete all[p];
    return all;
  };
  // TO-48 IV&V's learner: Alif Baa unit 1, chapters 1 and 2, and chapter 3's New words 1.
  const progress: Progress = {
    'ab-u1': whole('ab-u1'),
    'ak1-c1': whole('ak1-c1'),
    'ak1-c2': whole('ak1-c2'),
    'ak1-c3': { 'words-1': whole('ak1-c3')['words-1'] },
  };
  const finished = new Set(checksIn('ak1-c3', 'words-1').map((ex) => ex.key));
  const expected = todaySet(progress, {}, new Date())!;
  const checks = expected.exercises.slice(expected.review + expected.writing + expected.checks);
  expect(checks).toHaveLength(2);
  for (const ex of checks) expect(ex.kind === 'choose' && !finished.has(ex.key), itemKey(ex)).toBe(true);
  // Each new word's card comes before the checks (cold run TO-51 item 5, TO-52 C).
  const cards = expected.exercises.slice(expected.review + expected.writing, expected.review + expected.writing + expected.checks);
  expect(cards.map((ex) => (ex.kind === 'intro' ? ex.word : ex.kind))).toEqual(checks.map((ex) => (ex.kind === 'choose' ? ex.key : '')));

  await openWith(page, '', progress);
  await expect(page.locator('.today-what')).toHaveText(
    new RegExp(`^${expected.exercises.length} items, .*, and 2 new words, each shown on its card, then checked\\.$`),
  );
  await page.getByRole('button', { name: 'Start today', exact: true }).click();
  await expect(page.locator('.runner-count')).toHaveText(`0/${expected.exercises.length}`);
  // Skip every item: each goes to review, so the queue shows what the session asked. The cards are shown on the way.
  const shown: string[] = [];
  while ((await page.locator('.done').count()) === 0) {
    if (await page.locator('.ex-intro').count()) {
      shown.push((await page.locator('.intro-ar').textContent())!.trim());
      await page.locator('.checkbar .btn-primary').click();
      continue;
    }
    const skip = page.getByRole('button', { name: 'Skip', exact: true });
    if (await skip.count()) await skip.first().click();
    else await page.getByRole('button', { name: 'Continue', exact: true }).click();
  }
  expect(shown).toEqual(cards.map((ex) => (ex.kind === 'intro' ? ex.word : '')));
  const asked = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('qalam.review.v1') ?? '{}') as object));
  const chosen = asked.filter((k) => k.startsWith('choose|'));
  expect(chosen.sort()).toEqual(checks.map(itemKey).sort());
  for (const k of chosen) expect(finished.has(k.slice(k.lastIndexOf('|') + 1)), k).toBe(false);

  // Every New words part of First conversations done: none are left, and the card says so.
  const m1 = ['m1-l1', 'm1-l2', 'm1-l3', 'm1-l4'];
  const none: Progress = { ...Object.fromEntries(m1.map((id) => [id, whole(id)])), 'm1-l5': partsBut('m1-l5', ['together', 'compose']) };
  let s = todaySet(none, {}, new Date())!;
  expect(s.checks).toBe(0);
  await openWith(page, '', none);
  await expect(page.locator('.today-what')).toHaveText(
    `${s.exercises.length} items, ${s.exercises.length} with the pen: ${s.writing} to write from what you have studied. No new words are left in First conversations.`,
  );

  // Lesson 5's New words open, with 5 of its 6 words met in Alif Baa: the one left is shown, and the card says it is the last.
  const one: Progress = { ...none, 'm1-l5': partsBut('m1-l5', ['words-1', 'together', 'compose']) };
  const words = checksIn('m1-l5', 'words-1');
  const met = Object.fromEntries(['ab-u2', 'ab-u7', 'ab-u8', 'ab-u10'].map((id) => [id, { 'words-1': whole(id)['words-1'] }]));
  const lastOne: Progress = { ...one, ...met };
  s = todaySet(lastOne, {}, new Date())!;
  expect(s.exercises.slice(s.review + s.writing + s.checks).map(itemKey)).toEqual(words.filter((ex) => ex.key === 'ما هذا').map(itemKey));
  await openWith(page, '', lastOne);
  await expect(page.locator('.today-what')).toHaveText(
    /, and 1 new word, shown on its card, then checked\. No other new words are left in First conversations\.$/,
  );

  // Lesson 5's New words open, with 5 of its 6 checks due in Review: the one not in Review is the new word. The 5 come
  // back as new on a later day, so the card does not say that none are left (INT-3).
  const review = Object.fromEntries(words.slice(0, 5).map((ex) => [itemKey(ex), { step: 1, due: Date.now() - 60_000, misses: 1 }]));
  s = todaySet(one, review, new Date())!;
  expect(s.exercises.slice(s.review + s.writing + s.checks).map(itemKey)).toEqual([itemKey(words[5])]);
  await openWith(page, '', one, review);
  await expect(page.locator('.today-what')).toHaveText(
    `${s.exercises.length} items, ${s.exercises.filter(isPen).length} with the pen: ${s.review} to review, ${s.writing} to write from what you have studied, and 1 new word, shown on its card, then checked.`,
  );
  await page.getByRole('button', { name: 'Start today', exact: true }).click();
  await expect(page.locator('.runner-count')).toHaveText(`0/${s.exercises.length}`);

  // IV&V's learner in Alif Baa unit 8 (INT-3): its last 4 open words all due in Review. They are not new today, and the
  // card does not send the learner to a later unit, since they come back as new in this unit.
  const unit8: Progress = {
    ...Object.fromEntries(['ab-u1', 'ab-u2', 'ab-u3', 'ab-u4', 'ab-u5', 'ab-u6', 'ab-u7'].map((id) => [id, whole(id)])),
    'ab-u8': { 'words-1': whole('ab-u8')['words-1'], 'words-2': whole('ab-u8')['words-2'] },
  };
  const held = Object.fromEntries(
    checksIn('ab-u8', 'words-3').map((ex) => [itemKey(ex), { step: 1, due: Date.now() - 60_000, misses: 1 }]),
  );
  s = todaySet(unit8, held, new Date())!;
  expect([s.review, s.checks]).toEqual([4, 0]);
  await openWith(page, '', unit8, held);
  await expect(page.locator('.today-what')).toHaveText(/: 4 to review, and \d+ to write from what you have studied\.$/);

  // A new learner: unit 1 has no New words, and the later units' words wait for those units (R-114).
  await openWith(page, '', {});
  await expect(page.locator('.today-what')).toHaveText(/ to write from this unit\. New words come in a later unit\.$/);
});

/**
 * Cold run TO-51 item 7 (TO-52 D): after "Today complete" the card still said "12 items, 10 with the pen
 * ... Start today", and later that day "9 with the pen". Now the card says Today is done, with the same
 * counts, all day: after a reload, and after Review and the course have changed.
 */
test('after Today is done the card says so, and its counts stay the same all day', async ({ page }) => {
  const progress: Progress = { 'm1-l1': whole('m1-l1'), 'm1-l2': whole('m1-l2') };
  const due = drillPool('words', 'm1-l2').slice(0, 2);
  const review = Object.fromEntries(due.map((ex) => [itemKey(ex), { step: 1, due: Date.now() - 60_000, misses: 1 }]));
  await openWith(page, '', progress, review);
  const what = page.locator('.today-what');
  const text = (await what.textContent())!;
  expect(text).toMatch(/^12 items, \d+ with the pen: 2 to review, /);
  await page.getByRole('button', { name: 'Start today', exact: true }).click();
  // One answer, then skip the rest: a session with nothing answered is not done (R-143, F-7, pinned below).
  await answerOne(page);
  while ((await page.locator('.done').count()) === 0) {
    if (await page.locator('.ex-intro').count()) await page.locator('.checkbar .btn-primary').click();
    else await skipItem(page);
  }
  await finishWith(page, 'Back to the course');
  await expect(page.locator('.today-card')).toHaveClass(/is-done/);
  await expect(page.locator('.today-label')).toHaveText('Today: done');
  await expect(what).toHaveText(`Done for today. ${text}`);
  await expect(page.getByRole('button', { name: 'Practice again', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Start today', exact: true })).toHaveCount(0);
  // Later the same day: Review has changed (the skipped items are due) and a part more is finished.
  await page.evaluate(() => {
    const p = JSON.parse(localStorage.getItem('qalam.course.v1') ?? '{}');
    p['m1-l3'] = { written: { best: 1, total: 1, at: '2026-12-01T00:00:00.000Z' } };
    localStorage.setItem('qalam.course.v1', JSON.stringify(p));
  });
  await page.reload();
  await page.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded');
  await expect(what).toHaveText(`Done for today. ${text}`);
  await page.getByRole('tab', { name: /Practice/ }).click();
  await expect(page.locator('.today-what')).toHaveText(`Done for today. ${text}`);
  // Practice again plays the same session.
  await page.getByRole('button', { name: 'Practice again', exact: true }).click();
  await expect(page.locator('.runner-count')).toHaveText('0/12');
});

/**
 * TO-52 IV&V F-7 (ruling R-143): a Today session where every item was skipped is not "Done for today".
 * Its summary says nothing was answered and Today is not done, and the card keeps offering Today with
 * the same counts.
 */
test('a Today with every item skipped is not done: the card keeps offering it', async ({ page }) => {
  const progress: Progress = { 'm1-l1': whole('m1-l1'), 'm1-l2': whole('m1-l2') };
  await openWith(page, '', progress);
  const text = (await page.locator('.today-what').textContent())!;
  await page.getByRole('button', { name: 'Start today', exact: true }).click();
  while ((await page.locator('.done').count()) === 0) {
    if (await page.locator('.ex-intro').count()) await page.locator('.checkbar .btn-primary').click();
    else await skipItem(page);
  }
  await expect(page.locator('.done-word')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Today: every item skipped' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Today complete' })).toHaveCount(0);
  await expect(page.locator('.done-note')).toHaveText('Every item was skipped, so there is no XP this time, and Today is not done yet.');
  await finishWith(page, 'Back to the course');
  await expect(page.locator('.today-card')).not.toHaveClass(/is-done/);
  await expect(page.locator('.today-label')).toHaveText('Today');
  await expect(page.locator('.today-what')).toHaveText(text);
  await expect(page.getByRole('button', { name: 'Start today', exact: true })).toBeVisible();
  await page.reload();
  await page.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded');
  await expect(page.getByRole('button', { name: 'Start today', exact: true })).toBeVisible();
});

/**
 * TO-52 IV&V N-1 (ruling R-144, TO-54 item J): a Today finished earlier, played again with Practice again on its
 * summary and every item skipped, stays done: the summary must not say "not done yet" while the card says done.
 */
test('a finished Today played again and fully skipped does not say it is not done', async ({ page }) => {
  const progress: Progress = { 'm1-l1': whole('m1-l1'), 'm1-l2': whole('m1-l2') };
  await openWith(page, '', progress);
  await page.getByRole('button', { name: 'Start today', exact: true }).click();
  const skipToEnd = async () => {
    while ((await page.locator('.done').count()) === 0) {
      if (await page.locator('.ex-intro').count()) await page.locator('.checkbar .btn-primary').click();
      else await skipItem(page);
    }
  };
  await answerOne(page);
  await skipToEnd();
  await expect(page.getByRole('heading', { name: 'Today complete' })).toBeVisible();
  // Played again in place, every item skipped.
  await page.getByRole('button', { name: 'Practice again', exact: true }).click();
  await skipToEnd();
  await expect(page.getByRole('heading', { name: 'Today: every item skipped' })).toBeVisible();
  await expect(page.locator('.done-note')).toHaveText(
    'Every item was skipped, so there is no XP this time. Today stays done from earlier.',
  );
  await expect(page.locator('.done-note')).not.toContainText('not done');
  await finishWith(page, 'Back to the course');
  await expect(page.locator('.today-card')).toHaveClass(/is-done/);
  await expect(page.locator('.today-label')).toHaveText('Today: done');
  // From the card's Practice again too.
  await page.getByRole('button', { name: 'Practice again', exact: true }).click();
  await skipToEnd();
  await expect(page.locator('.done-note')).toHaveText(
    'Every item was skipped, so there is no XP this time. Today stays done from earlier.',
  );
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
  await expect(copy.locator('.drill-count')).toHaveText(`${drillPool('copy', 'studied', progress).length} to draw from`);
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

test("the Course tab's Review card keeps its text readable, and Review now clear of it, on a phone (R-106)", async ({ page }) => {
  const due = drillPool('words', 'all').slice(0, 5);
  const review = Object.fromEntries(due.map((ex) => [itemKey(ex), { step: 1, due: Date.now() - 60_000, misses: 1 }]));
  for (const [w, h] of [
    [390, 844],
    [360, 780],
    [1368, 912],
  ]) {
    await page.setViewportSize({ width: w, height: h });
    await openWith(page, '', { 'ak1-c2': whole('ak1-c2') }, review);
    const card = page.locator('.review-card');
    await expect(card).toContainText('5 items you missed are due.');
    const m = await card.evaluate((el) => {
      const box = (s: string) => el.querySelector(s)!.getBoundingClientRect();
      const what = el.querySelector('.review-what')!;
      const [c, text, btn, w] = [el.getBoundingClientRect(), box('.review-text'), box('.btn'), what.getBoundingClientRect()];
      const lineHeight = parseFloat(getComputedStyle(what).lineHeight);
      // The glyphs as laid out, which can spill past their box when it is squeezed.
      const range = document.createRange();
      range.selectNodeContents(el.querySelector('.review-text')!);
      const glyphs = [...range.getClientRects(), text];
      const hits = (r: DOMRect) => !(btn.right <= r.left || btn.left >= r.right || btn.bottom <= r.top || btn.top >= r.bottom);
      return {
        overlap: glyphs.some(hits),
        inside: btn.left >= c.left && btn.right <= c.right && btn.bottom <= c.bottom,
        lines: Math.round(w.height / lineHeight),
        textWidth: w.width,
        cardWidth: c.width,
        below: btn.top >= text.bottom,
        clipped: what.scrollWidth > what.clientWidth || el.scrollWidth > el.clientWidth,
      };
    });
    const where = `${w}x${h} ${JSON.stringify(m)}`;
    expect(m.overlap, where).toBe(false);
    expect(m.inside, where).toBe(true);
    expect(m.clipped, where).toBe(false);
    // Readable: the sentence takes at most two lines, not one word a line.
    expect(m.lines, where).toBeLessThanOrEqual(2);
    // On a phone the button takes its own row under the text; on the Surface it stays beside it.
    expect(m.below, where).toBe(w < 640);
    expect(await sideways(page), where).toBe(0);
  }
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
