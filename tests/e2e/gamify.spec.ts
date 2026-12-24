import { expect, test, type Page } from '@playwright/test';
import { findLesson, partsOf } from '../../src/course';
import { COOLDOWN } from '../../src/course/keep';
import { itemKey } from '../../src/course/review';
import { gradedCount } from '../../src/exercises/run';
import {
  answerOne,
  FAKE_SPEECH,
  open,
  pastCelebrations,
  penSession,
  skipItem,
  writeAllWithPen,
  writeLineWord,
  writeOnPad,
} from './helpers';

/** MER-02-gamify: Keep writing, badge unlocks, the streak over days, reduced motion, and the 390px budget (TO-20 F1). */

test.describe.configure({ timeout: 120_000 });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
});

const AT = '2026-12-01T10:00:00.000Z';
const ready = (page: Page) => page.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded');

/** Open a route with these values in storage, the way earlier sessions would have left them. */
async function openWith(page: Page, route: string, store: Record<string, unknown>) {
  await open(page, route);
  await page.evaluate((s) => {
    localStorage.clear();
    for (const [k, v] of Object.entries(s)) localStorage.setItem(k, JSON.stringify(v));
  }, store);
  await page.reload();
  await ready(page);
}

const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const running = (page: Page) => page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
const stored = (page: Page, key: string) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), key);

/** Every part of a lesson done, each New words record with its real total. */
const whole = (id: string) => {
  const lesson = findLesson(id)!.lesson;
  return Object.fromEntries(partsOf(lesson).map((p) => [p.id, { best: 1, total: gradedCount(lesson.parts[p.id] ?? []) || 1, at: AT }]));
};

/** A part's writing items, by the prompt each shows. */
const writeItems = (id: string, part: string) =>
  (findLesson(id)!.lesson.parts[part as 'written'] ?? []).flatMap((e) => (e.kind === 'write' ? [{ prompt: e.prompt, text: e.text }] : []));

/** Skip through a run until its complete screen. */
async function skipToEnd(page: Page) {
  for (let guard = 0; guard < 80 && (await page.locator('.done').count()) === 0; guard++) {
    if (await page.locator('.ex-intro').count()) await page.locator('.checkbar .btn-primary').click();
    else await skipItem(page);
  }
  await expect(page.locator('.done')).toBeVisible();
}

test('Keep writing runs past 20 items without asking a text again inside its cooldown, then sums up', async ({ page }) => {
  await openWith(page, 'practice', { 'qalam.course.v1': { 'm1-l1': whole('m1-l1'), 'm1-l2': { written: { best: 1, total: 6, at: AT } } } });
  const card = page.locator('.keep-card');
  await expect(card).toContainText('Write from memory for as long as you like. Mistakes come back, and a new word joins every 8 items.');
  await card.getByRole('button', { name: 'Keep writing' }).click();
  await expect(page).toHaveURL(/#\/keep$/);
  await expect(page.getByRole('img', { name: /^New word (in \d|next)$/ })).toBeVisible();

  const slots: { kind: string; text: string }[] = [];
  let written = 0;
  while (written < 24) {
    const main = page.locator('main.runner-main');
    slots.push({ kind: (await main.getAttribute('data-kind'))!, text: (await main.getAttribute('data-text'))! });
    if (await page.locator('.ex-intro').count()) {
      await expect(page.getByRole('heading', { name: 'New word' })).toBeVisible();
      await page.getByRole('button', { name: 'Write it' }).click();
    }
    await expect(page.locator('.ex-write')).toBeVisible();
    await skipItem(page);
    written++;
  }
  expect(slots.length).toBeGreaterThan(20);
  // A new word every 8th slot at most, and missed items come back as retries.
  expect(slots.some((s) => s.kind === 'new')).toBe(true);
  expect(slots.some((s) => s.kind === 'retry')).toBe(true);
  slots.forEach((s, i) => {
    if (s.kind !== 'studied' && s.kind !== 'due') return;
    const before = slots.slice(Math.max(0, i - COOLDOWN), i).map((x) => x.text);
    expect(before, `item ${i} "${s.text}" came back inside its cooldown`).not.toContain(s.text);
  });
  expect(await sideways(page)).toBe(0);

  await page.getByRole('button', { name: 'Finish' }).click();
  // Skipped items are not written (cold run TO-51 item 1, TO-52 A): "0 written", and the Keep writing badge's count stays.
  expect(written).toBe(24);
  await expect(page.getByRole('heading', { name: 'Keep writing: 0 written' })).toBeVisible();
  await expect(page.locator('.tile-stat.is-first .sr-only')).toHaveText('0%');
  // Every item skipped: no praise word (cold run TO-51 item 12, TO-52 B).
  await expect(page.locator('.done-word')).toHaveCount(0);
  await expect(page.locator('.done-note')).toHaveText('Every item was skipped, so there is no XP this time.');
  await expect(page.getByRole('heading', { name: 'To practice again' })).toBeVisible();
  await expect(page.locator('.keep-missed li')).toHaveCount(8);
  const stats = await stored(page, 'qalam.stats.v1');
  expect(stats.keep).toMatchObject({ items: 0, right: 0, sentences: 0, sessions: 1 });
  expect(stats.keep.seen.length).toBeGreaterThan(0);
  // Keep going picks the same session up again. One item written with the pen and passed is written
  // (TO-52 IV&V F-1): "1 written" and keep.items 1. Sentence items are skipped on the way to a word's pad.
  await page.getByRole('button', { name: 'Keep going' }).click();
  await expect(page.locator('.ex-write, .ex-intro')).toBeVisible();
  const c = await penSession(page);
  let wrote = '';
  for (let guard = 0; guard < 30 && !wrote; guard++) {
    if (await page.locator('.ex-intro').count()) await page.getByRole('button', { name: 'Write it' }).click();
    await expect(page.locator('.ex-write')).toBeVisible();
    const text = (await page.locator('main.runner-main').getAttribute('data-text'))!;
    if ((await page.locator('.answer-line').count()) || text.includes(' ')) {
      // A dictation's Skip shows what was said, then Continue (TO-53 F).
      await skipItem(page);
      continue;
    }
    await page.waitForTimeout(200);
    await writeOnPad(page, c, text);
    await page.getByRole('button', { name: 'Check', exact: true }).click();
    await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
    await page.locator('.checkbar').getByRole('button', { name: 'Continue' }).click();
    wrote = text;
  }
  expect(wrote).not.toBe('');
  await page.getByRole('button', { name: 'Finish' }).click();
  await expect(page.getByRole('heading', { name: 'Keep writing: 1 written' })).toBeVisible();
  await expect(page.locator('.done-word')).toBeVisible();
  expect((await stored(page, 'qalam.stats.v1')).keep).toMatchObject({ items: 1 });
  // Done goes back to Practice.
  await page.locator('.done-foot').getByRole('button', { name: 'Done' }).click();
  await pastCelebrations(page);
  await expect(page).toHaveURL(/#\/practice$/);
});

/**
 * Cold run TO-51 item 1 (TO-52 A): "Letters ب ت ث. New badge. You wrote every letter in this group."
 * came after a Write part with every item skipped. Skipped: no badge, and the part's record says
 * nothing was written. Written with the pen: the badge.
 */
test('skipping every item of Write earns no letters badge; writing each letter with the pen does', async ({ page }) => {
  await openWith(page, 'course/ab-u1', { 'qalam.badges.v1': { v: 1, earned: {}, seen: '' } });
  await page.goto(page.url().replace(/#.*$/, '#/course/ab-u1/written'));
  await skipToEnd(page);
  await page.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
  await page.waitForTimeout(300);
  await expect(page.locator('.celebrate')).toHaveCount(0);
  await expect(page).toHaveURL(/#\/course\/ab-u1$/);
  expect((await stored(page, 'qalam.course.v1'))['ab-u1'].written).toMatchObject({ best: 0, wrote: [] });
  expect((await stored(page, 'qalam.badges.v1')).earned['letters-ab-u1']).toBeUndefined();
  await page.goto(page.url().replace(/#.*$/, '#/achievements/badges'));
  await page.getByRole('button', { name: /^Letters ا و ي/ }).click();
  await expect(page.getByRole('dialog', { name: 'Letters ا و ي' })).toContainText(
    'Write each of these letters with the pen in the Write part of Unit 1.',
  );
});

test('a badge unlock opens a dialog that takes focus, keeps Tab inside, and closes on Escape', async ({ page }) => {
  // The streak and level pages already played today, so the badge comes first.
  const d = new Date();
  const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const keep = { items: 0, right: 0, words: 0, sentences: 0, sessions: 0, bestCombo: 0, seen: [] };
  // Perfect parts is already earned, so the letters badge is the one page.
  await openWith(page, 'course/ab-u1', {
    'qalam.badges.v1': { v: 1, earned: { perfect: { tier: 1, at: [AT] } }, seen: '' },
    'qalam.stats.v1': { v: 1, days: {}, keep, backfill: 0, streakShown: today, levelShown: 50 },
  });
  await page.goto(page.url().replace(/#.*$/, '#/course/ab-u1/written'));
  // The letters badge is for writing each letter with the pen (TO-52 A).
  await writeAllWithPen(page, writeItems('ab-u1', 'written'));
  await expect(page.locator('.celebrate')).toHaveCount(0);
  // The badge plays after a footer button, before the button's own action.
  await page.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
  const dialog = page.getByRole('dialog', { name: 'Letters ا و ي' });
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAttribute('aria-modal', 'true');
  await expect(dialog).toContainText('New badge. You wrote every letter in this group.');
  await expect(page.locator('#app-screen')).toHaveAttribute('inert', '');
  expect(await page.evaluate(() => document.activeElement?.id)).toBe('cel-h');
  await expect(page).toHaveURL(/#\/course\/ab-u1\/written$/);
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: 'See all badges' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: 'Continue' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: 'See all badges' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('button', { name: 'Continue' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('.celebrate')).toHaveCount(0);
  await expect(page.locator('#app-screen')).not.toHaveAttribute('inert', '');
  await expect(page).toHaveURL(/#\/course\/ab-u1$/);

  // The badge is stored, with the new-badge dot until Achievements is opened (Perfect parts was there before).
  expect((await stored(page, 'qalam.badges.v1')).earned['letters-ab-u1']).toMatchObject({ tier: 1 });
  // Each of the part's writing items is on its record as written with the pen.
  // By review key (TO-52 IV&V F-3), so a later build that reorders the part still credits the same items.
  expect((await stored(page, 'qalam.course.v1'))['ab-u1'].written.wrote).toEqual(
    (findLesson('ab-u1')!.lesson.parts.written ?? []).map((e) => itemKey(e)).sort(),
  );
  await expect(page.getByRole('button', { name: 'Badges: 2 earned, new' })).toBeVisible();
  await page.getByRole('button', { name: 'Badges: 2 earned, new' }).click();
  await expect(page).toHaveURL(/#\/achievements\/badges$/);
  const seal = page.getByRole('button', { name: /^Letters ا و ي, earned \d{1,2} [A-Z][a-z]{2} \d{4}$/ });
  await expect(seal).toBeVisible();
  await expect(page.getByRole('button', { name: 'Badges: 2 earned' })).toBeVisible();
  // A seal opens its detail; Escape closes it and focus goes back to the seal.
  await seal.click();
  const detail = page.getByRole('dialog', { name: 'Letters ا و ي' });
  await expect(detail).toContainText('You have every level of this badge.');
  await page.keyboard.press('Escape');
  await expect(detail).toHaveCount(0);
  await expect(seal).toBeFocused();
  expect(await sideways(page)).toBe(0);
});

/**
 * TO-55 IV&V MINOR-1 (ruling R-146, TO-54 item L): the written record names the items written, by review key, through
 * the app's mapping from the Runner's places to the part's items (App.tsx). Only ak1-c1's Trace, the first item of its
 * Write part since TO-53 item E, is written with the pen; every other item is skipped. A reversed mapping would credit
 * the part's last item instead.
 */
test("writing only ak1-c1's Trace with the pen records exactly that item, and 1 of 10 sentences", async ({ page }) => {
  await openWith(page, 'course/ak1-c1/written', {});
  const part = findLesson('ak1-c1')!.lesson.parts.written ?? [];
  const trace = part[0];
  expect(trace.kind === 'write' && trace.mode === 'trace', 'Write starts with its Trace').toBe(true);
  if (trace.kind !== 'write') return;
  await expect(page.locator('.ex-sub')).toHaveText(trace.prompt);
  const c = await penSession(page);
  // Word by word on the line, each set by the pause before the next.
  const words = trace.text.split(' ');
  for (const w of words) {
    await writeLineWord(page, c, w);
    await expect(page.locator(`.aword.is-set:has-text("${w}")`).first()).toBeAttached({ timeout: 8000 });
    await page.waitForTimeout(450);
  }
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
  await page.locator('.checkbar').getByRole('button', { name: 'Continue' }).click();
  await skipToEnd(page);
  expect((await stored(page, 'qalam.course.v1'))['ak1-c1'].written.wrote).toEqual([itemKey(trace)]);
  await page.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
  await pastCelebrations(page);
  await page.goto(page.url().replace(/#.*$/, '#/achievements/badges'));
  await expect(page.locator('#badge-sentences .badge-progress')).toHaveText('1 of 10 sentences');
});

test('the streak counts a day at 10 XP, carries into the next day, and ends after a missed day', async ({ page }) => {
  const day = (d: number, h = 10) => new Date(2027, 2, d, h, 0, 0);
  await page.clock.setFixedTime(day(10));
  await openWith(page, '', {});
  await expect(page.getByRole('button', { name: 'No streak yet. Earn 10 XP today to start one.' })).toBeVisible();

  // Two drill rounds: 5 XP each for finishing. The second reaches 10 XP and the day counts.
  const round = async () => {
    // From Practice first: "Back to practice" and this route change can land in one render, which would
    // leave the last round's complete screen up under the same route.
    await page.goto(page.url().replace(/#.*$/, '#/practice'));
    await expect(page.locator('.done')).toHaveCount(0);
    await page.goto(page.url().replace(/#.*$/, '#/drill/match/ab/1'));
    await expect(page.locator('.runner-count')).toHaveText(/^0\//);
    // A round with nothing answered earns no finish XP (TO-52 B): one match is played out, missed.
    await answerOne(page);
    await skipToEnd(page);
  };
  await round();
  await page.locator('.done-foot').getByRole('button', { name: 'Back to practice' }).click();
  await expect(page.locator('.celebrate')).toHaveCount(0);
  await round();
  await page.locator('.done-foot').getByRole('button', { name: 'Back to practice' }).click();
  await expect(page.getByRole('dialog', { name: '1 day streak' })).toBeVisible();
  await expect(page.getByRole('dialog')).toContainText('Come back tomorrow to make it 2.');
  await expect(page.getByRole('img', { name: 'Last 7 days: 1 counted, 0 rest days, 6 missed' })).toBeVisible();
  await pastCelebrations(page);
  await expect(page.getByRole('button', { name: 'Streak: 1 day. Today counts.' }).first()).toBeVisible();

  // The next day: the streak is alive but today has not counted yet.
  await page.clock.setFixedTime(day(11));
  await page.reload();
  await ready(page);
  await expect(page.getByRole('button', { name: 'Streak: 1 day. Earn 10 XP today to keep it.' }).first()).toBeVisible();
  await round();
  await page.locator('.done-foot').getByRole('button', { name: 'Back to practice' }).click();
  await round();
  await page.locator('.done-foot').getByRole('button', { name: 'Back to practice' }).click();
  await expect(page.getByRole('dialog', { name: '2 day streak' })).toBeVisible();
  await pastCelebrations(page);
  await expect(page.getByRole('button', { name: 'Streak: 2 days. Today counts.' }).first()).toBeVisible();
  expect(Object.keys((await stored(page, 'qalam.stats.v1')).days)).toEqual(['2027-03-10', '2027-03-11']);

  // A missed day with no rest day held ends it; the longest run stays on Achievements.
  await page.clock.setFixedTime(day(13));
  await page.reload();
  await ready(page);
  await expect(page.getByRole('button', { name: 'No streak yet. Earn 10 XP today to start one.' }).first()).toBeVisible();
  await page.goto(page.url().replace(/#.*$/, '#/achievements/streak'));
  await expect(page.locator('#streak')).toContainText('No streak yet');
  await expect(page.locator('.records')).toContainText('2 days');
});

for (const how of ['the OS setting', 'Settings, Motion, Reduced'] as const) {
  test(`with reduced motion from ${how}, the complete screen and a badge show their final state at once`, async ({ page }) => {
    if (how === 'the OS setting') await page.emulateMedia({ reducedMotion: 'reduce' });
    // Every other part of Unit 1 done, none perfect: finishing Write completes the unit (Units complete).
    const ab1 = Object.fromEntries(
      Object.entries(whole('ab-u1'))
        .filter(([id]) => id !== 'written')
        .map(([id, r]) => [id, { ...r, best: 0 }]),
    );
    await openWith(page, '', {
      'qalam.badges.v1': { v: 1, earned: {}, seen: '' },
      'qalam.course.v1': { 'ab-u1': ab1 },
      ...(how === 'the OS setting' ? {} : { 'qalam.settings.v1': { motion: 'reduced' } }),
    });
    if (how !== 'the OS setting') await expect(page.locator('html')).toHaveClass(/reduce-motion/);
    await page.goto(page.url().replace(/#.*$/, '#/course/ab-u1/written'));
    // One answer: a part with nothing answered has no praise word or XP (TO-52 B).
    await answerOne(page);
    await skipToEnd(page);
    await page.waitForTimeout(100);
    expect(await running(page)).toBe(0);
    await expect(page.locator('canvas.confetti')).toHaveCount(0);
    // Final values at once: XP and time already counted, the underline drawn, the goal bar full width.
    await expect(page.locator('.tile-stat.is-xp [aria-hidden="true"]')).toHaveText('+5');
    const offset = await page.locator('.done-underline path').evaluate((p) => getComputedStyle(p).strokeDashoffset);
    expect(offset).toMatch(/^0(px)?$/);
    await page.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
    // A skipped Write part earns no letters badge (TO-52 A); the unit's badge plays.
    await expect(page.getByRole('dialog', { name: 'Units complete' })).toBeVisible();
    await page.waitForTimeout(100);
    expect(await running(page)).toBe(0);
    await expect(page.locator('canvas.confetti')).toHaveCount(0);
    const seal = await page.locator('.cel-seal').evaluate((el) => [getComputedStyle(el).transform, getComputedStyle(el).opacity]);
    expect(seal).toEqual(['none', '1']);
  });
}

test('at 390 by 844, a long streak, a met 120 XP goal, level 22 and 24 badges fit without sideways scroll (TO-20 F1)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  await page.evaluate(() => {
    const pad = (n: number) => String(n).padStart(2, '0');
    const key = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const now = new Date();
    const days: Record<string, unknown> = {};
    for (let i = 364; i >= 1; i--)
      days[key(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i))] = { xp: 20, items: 4, pen: 2, goal: 120 };
    days[key(now)] = { xp: 130, items: 20, pen: 12, goal: 120 };
    localStorage.clear();
    localStorage.setItem(
      'qalam.stats.v1',
      JSON.stringify({
        v: 1,
        days,
        keep: { items: 3100, right: 2900, words: 300, sentences: 900, sessions: 90, bestCombo: 55, seen: [] },
        backfill: 5300,
        streakShown: key(now),
        levelShown: 22,
      }),
    );
    localStorage.setItem('qalam.settings.v1', JSON.stringify({ dailyGoal: 120 }));
    const tiers: Record<string, number> = {
      words: 5,
      sentences: 5,
      compose: 3,
      units: 4,
      perfect: 4,
      streak: 5,
      goal: 4,
      keep: 5,
      'in-a-row': 3,
    };
    const ids = [
      ...Array.from({ length: 8 }, (_, i) => `letters-ab-u${i + 1}`),
      ...['letters-all', 'first-words', 'words', 'sentences', 'compose', 'units', 'perfect'],
      ...['module-ab', 'module-m1', 'module-ak1', 'module-ak2', 'module-ak3', 'streak', 'goal', 'keep', 'in-a-row'],
    ];
    const at = new Date(now.getTime() - 86_400_000).toISOString();
    const earned = Object.fromEntries(ids.map((id) => [id, { tier: tiers[id] ?? 1, at: Array(tiers[id] ?? 1).fill(at) }]));
    localStorage.setItem('qalam.badges.v1', JSON.stringify({ v: 1, earned, seen: '' }));
  });
  await page.reload();
  await ready(page);
  await expect(page.getByRole('button', { name: 'Streak: 365 days. Today counts.' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Daily goal met: 130 XP today' })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Level 22, \d+ XP to level 23$/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Badges: 24 earned, new' })).toBeVisible();
  await expect(page.locator('.home-stats-narrow .pill-level .pill-narrow')).toBeVisible();
  await expect(page.locator('.home-stats-narrow .pill-level .pill-narrow')).toHaveText('Lv 22');
  await expect(page.locator('.home-stats-narrow .pill-level .pill-wide')).toBeHidden();
  await expect(page.locator('.home-stats-narrow .pill-goal .pill-text')).toBeHidden();
  // The goal pill shows its number beside the ring (cold run TO-51 item 14, TO-52 G).
  await expect(page.locator('.home-stats-narrow .pill-goal .pill-short')).toBeVisible();
  await expect(page.locator('.home-stats-narrow .pill-goal .pill-short')).toHaveText('130 XP');
  expect(await sideways(page), 'Home').toBe(0);

  for (const route of ['course/ab-u1/written', 'keep', 'achievements']) {
    await page.goto(page.url().replace(/#.*$/, `#/${route}`));
    await ready(page);
    await expect(page.locator('.runner-top')).toBeVisible();
    expect(await sideways(page), route).toBe(0);
    const top = await page.locator('.runner-top').evaluate((el) => [el.scrollWidth, el.clientWidth]);
    expect(top[0], `${route} top bar`).toBeLessThanOrEqual(top[1]);
  }
  await expect(page.getByRole('heading', { name: 'Achievements', level: 1 })).toBeVisible();
  await expect(page.locator('.letters-row li')).toHaveCount(9);
});

// Cold run TO-51 item 14 (TO-52 G): on the phone, before any XP, the goal pill was an empty ring with no number.
test('at 390 by 844, the daily goal pill shows its number beside the ring, on Home and in a part', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  const pill = page.locator('.home-stats-narrow .pill-goal');
  await expect(pill.locator('.pill-short')).toBeVisible();
  await expect(pill.locator('.pill-short')).toHaveText('0/60');
  await expect(pill).toHaveAttribute('aria-label', 'Daily goal: 0 of 60 XP today');
  await page.goto(page.url().replace(/#.*$/, '#/course/ab-u2/drag'));
  await ready(page);
  await expect(page.locator('.runner-top .pill-goal .pill-short')).toHaveText('0/60');
  const top = await page.locator('.runner-top').evaluate((el) => [el.scrollWidth, el.clientWidth]);
  expect(top[0]).toBeLessThanOrEqual(top[1]);
  expect(await sideways(page)).toBe(0);
});
