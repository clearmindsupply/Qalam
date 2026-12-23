import { expect, test, type Page } from '@playwright/test';
import { appendFileSync } from 'node:fs';
import { findLesson, partSet } from '../../src/course';
import type { MatchExercise } from '../../src/exercises/types';
import { answerOne, FAKE_SPEECH, finishWith, open, pastCelebrations } from './helpers';

// IV&V TO-52 round 2 scenarios on the built dist (IVV_TREE names the tree: head ba1c095 or base 7bd95ff).
const OUT = '/home/claude/qalam/program-file/verification/TO-52-r2-ivv';
const TREE = process.env.IVV_TREE ?? 'head';
const log = (f: string, o: unknown) => appendFileSync(`${OUT}/${f}`, JSON.stringify(o) + '\n');
const shot = (page: Page, name: string) => page.screenshot({ path: `${OUT}/shots/${name}.jpg`, type: 'jpeg', quality: 60 });

test.describe.configure({ timeout: 300_000 });
test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
  await page.route(/^https?:\/\//, (r) => r.abort());
});

const AT = '2026-12-01T00:00:00.000Z';
const ready = (page: Page) => page.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded');
async function seeded(page: Page, seed: Record<string, unknown>) {
  await open(page, '');
  await page.evaluate((s) => {
    localStorage.clear();
    for (const [k, v] of Object.entries(s)) localStorage.setItem(k, JSON.stringify(v));
  }, seed);
  await page.reload();
  await ready(page);
  await pastCelebrations(page);
}
const card = (page: Page) =>
  page.evaluate(() => ({
    label: document.querySelector('.today-label')?.textContent ?? null,
    what: document.querySelector('.today-what')?.textContent ?? null,
    done: !!document.querySelector('.today-card.is-done'),
    buttons: [...document.querySelectorAll('.today-card button')].map((b) => b.textContent),
  }));
const summary = (page: Page) =>
  page.evaluate(() => ({
    heading: document.querySelector('.done h1, .done h2, .done-title')?.textContent ?? null,
    praise: document.querySelectorAll('.done-word').length,
    note: document.querySelector('.done-note')?.textContent ?? null,
    tiles: [...document.querySelectorAll('.tile-stat')].map((e) => (e.textContent ?? '').replace(/\s+/g, ' ').trim()),
  }));
const todayRec = (page: Page) =>
  page.evaluate(() => {
    const t = JSON.parse(localStorage.getItem('qalam.today.v1') ?? 'null');
    return t && { day: t.day, done: t.done, n: t.keys?.length, keys: (t.keys ?? []).join('#').length };
  });
async function skipRest(page: Page) {
  for (let g = 0; g < 80 && !(await page.locator('.done').count()); g++) {
    if (await page.locator('.ex-intro').count()) await page.locator('.checkbar .btn-primary').click();
    else if (await page.getByRole('button', { name: 'Skip', exact: true }).count()) await page.getByRole('button', { name: 'Skip', exact: true }).first().click();
    else if (await page.getByRole('button', { name: 'Continue', exact: true }).count()) await page.getByRole('button', { name: 'Continue', exact: true }).first().click();
    else await page.waitForTimeout(150);
  }
  await page.locator('.done').waitFor();
  await page.waitForTimeout(1200);
}

// F-7: skip every Today item; then answer one.
for (const [w, h] of [
  [1368, 912],
  [390, 844],
] as const) {
  for (const [name, seed] of Object.entries({
    newLearner: {},
    ak1Started: { 'qalam.course.v1': { 'ak1-c1': { written: { best: 0, total: 9, at: AT } } } },
  })) {
    test(`F-7 ${TREE} ${w}x${h} ${name}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      const N = `F7-${TREE}-${w}-${name}`;
      const F = `F7-${TREE}.jsonl`;
      await seeded(page, seed);
      const before = await card(page);
      await shot(page, `${N}-1-home-before`);
      await page.getByRole('button', { name: 'Start today', exact: true }).click();
      await pastCelebrations(page);
      const count = await page.locator('.runner-count').textContent();
      const rec0 = await todayRec(page);
      await skipRest(page);
      const sumSkipped = await summary(page);
      await shot(page, `${N}-2-summary-skipped`);
      const recSkipped = await todayRec(page);
      await finishWith(page, 'Back to the course');
      const afterSkip = await card(page);
      await shot(page, `${N}-3-home-after-skip`);
      await page.reload();
      await ready(page);
      await pastCelebrations(page);
      const afterReload = await card(page);
      await shot(page, `${N}-4-home-after-reload`);
      log(F, { N, step: 'skipped', before, count, rec0, sumSkipped, recSkipped, afterSkip, afterReload });

      // Again: one answer, the rest skipped.
      await page.getByRole('button', { name: /^(Start today|Practice again)$/ }).first().click();
      await pastCelebrations(page);
      const count2 = await page.locator('.runner-count').textContent();
      const rec1 = await todayRec(page);
      const answered = await answerOne(page);
      await pastCelebrations(page);
      await skipRest(page);
      const sumOne = await summary(page);
      await shot(page, `${N}-5-summary-one-answer`);
      await finishWith(page, 'Back to the course');
      const afterOne = await card(page);
      await shot(page, `${N}-6-home-after-one`);
      await page.reload();
      await ready(page);
      await pastCelebrations(page);
      const afterOneReload = await card(page);
      const rec2 = await todayRec(page);
      await shot(page, `${N}-7-home-after-one-reload`);
      log(F, { N, step: 'one answer', count2, sameSession: JSON.stringify(rec1) === JSON.stringify({ ...rec0 }), rec1, answered, sumOne, afterOne, afterOneReload, rec2 });

      expect.soft(sumSkipped.heading).toBe('Today: every item skipped');
      expect.soft(sumSkipped.praise).toBe(0);
      expect.soft(sumSkipped.note).toBe('Every item was skipped, so there is no XP this time, and Today is not done yet.');
      expect.soft(recSkipped?.done).toBe(false);
      for (const c of [afterSkip, afterReload]) {
        expect.soft(c.done).toBe(false);
        expect.soft(c.label).toBe('Today');
        expect.soft(c.what).toBe(before.what);
        expect.soft(c.buttons).toContain('Start today');
      }
      expect.soft(count2).toBe(count);
      expect.soft(rec1).toEqual(rec0);
      expect.soft(sumOne.heading).toBe('Today complete');
      expect.soft(sumOne.praise).toBe(1);
      for (const c of [afterOne, afterOneReload]) {
        expect.soft(c.done).toBe(true);
        expect.soft(c.label).toBe('Today: done');
      }
      expect.soft(rec2?.done).toBe(true);
    });
  }
}

// F-4: the lesson bar's goal drawer at phone widths, goal 120: which form shows, and the room it has.
const dayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
test(`F-4 ${TREE} drawer widths`, async ({ page }) => {
  const ex = partSet(findLesson('ab-u2')!.lesson, 'drag').exercises[0] as MatchExercise;
  for (const [w, h] of [
    [320, 700],
    [340, 760],
    [360, 780],
    [375, 812],
    [390, 844],
    [412, 915],
  ] as const) {
    for (const xp of [40, 110]) {
      await page.setViewportSize({ width: w, height: h });
      await seeded(page, {
        'qalam.settings.v1': { dailyGoal: 120 },
        'qalam.stats.v1': {
          v: 1,
          days: { [dayKey()]: { xp, items: 4, pen: 2, goal: 120 } },
          keep: { items: 0, right: 0, words: 0, sentences: 0, sessions: 0, bestCombo: 0, seen: [] },
          backfill: 0,
          streakShown: dayKey(),
          levelShown: 9,
        },
      });
      await page.evaluate(() => (window.location.hash = '/course/ab-u2/drag'));
      await page.locator('.match-card').first().waitFor();
      for (const p of ex.pairs) {
        await page.locator('.match-card[lang="ar"]', { hasText: new RegExp(`^${p.a}$`) }).click();
        await page.locator('.match-card[lang="en"]', { hasText: new RegExp(`^${p.b}$`) }).click();
      }
      await page.locator('.goal-drawer').waitFor();
      await page.waitForTimeout(1300);
      const r = await page.evaluate(() => {
        const d = document.querySelector('.goal-drawer') as HTMLElement;
        const f = d.querySelector('.goal-drawer-face') as HTMLElement;
        const cs = getComputedStyle(f);
        const ghost = d.querySelector('.drawer-ghost') as HTMLElement | null;
        return {
          narrow: d.classList.contains('is-narrow'),
          drawer: Math.round(d.getBoundingClientRect().width),
          faceRoom: Math.round(f.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)),
          ghost: ghost ? Math.round(ghost.getBoundingClientRect().width) : null,
          ghostText: ghost?.textContent ?? null,
          text: d.querySelector('.drawer-num')?.textContent ?? null,
          overflow: f.scrollWidth - f.clientWidth,
          sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        };
      });
      log(`F4-${TREE}.jsonl`, { w, h, xp, ...r });
    }
  }
});

// F-3 in the app: a 7bd95ff-style list of places, a list of keys, and no list, for Alif Baa unit 2's Write part.
test(`F-3 ${TREE} stored lists in the app`, async ({ page }) => {
  const lesson = findLesson('ab-u2')!.lesson;
  const items = lesson.parts.written ?? [];
  const total = items.filter((e) => e.kind !== 'intro').length;
  const writes = items.flatMap((e, i) => (e.kind === 'write' ? [i] : []));
  const keyOf = (e: (typeof items)[number]) => (e.kind === 'write' ? `write|${e.title ?? e.mode}|${e.audio ?? ''}|${e.text}` : '');
  const cases: Record<string, unknown> = {
    places: writes,
    keys: writes.map((i) => keyOf(items[i])),
    none: undefined,
    mixed: [...writes.map((i) => keyOf(items[i])), 3],
  };
  for (const [name, wrote] of Object.entries(cases)) {
    await seeded(page, { 'qalam.course.v1': { 'ab-u2': { written: { best: 0, total, at: AT, ...(wrote === undefined ? {} : { wrote }) } } } });
    await page.evaluate(() => (window.location.hash = '/achievements/badges'));
    await page.locator('.badge-card').first().waitFor();
    const badge = await page.evaluate(() => {
      const b = document.querySelector('#badge-letters-ab-u2');
      return [b?.querySelector('.badge-state')?.textContent?.trim(), b?.querySelector('.badge-progress')?.textContent?.trim() ?? ''].join(' | ');
    });
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('qalam.course.v1') ?? '{}')['ab-u2']?.written);
    const earned = await page.evaluate(() => JSON.parse(localStorage.getItem('qalam.badges.v1') ?? '{}').earned?.['letters-ab-u2'] ?? null);
    log(`F3-app-${TREE}.jsonl`, { name, wrote, badge, earned, storedAfter: stored });
  }
});

// F-7 replay: Today done with one answer, then played again from the card and every item skipped.
for (const [w, h] of [
  [1368, 912],
  [390, 844],
] as const) {
  test(`F-7R ${TREE} ${w}x${h} replay of a done Today`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    const N = `F7R-${TREE}-${w}`;
    await seeded(page, { 'qalam.course.v1': { 'ak1-c1': { written: { best: 0, total: 9, at: AT } } } });
    await page.getByRole('button', { name: 'Start today', exact: true }).click();
    await pastCelebrations(page);
    await answerOne(page);
    await pastCelebrations(page);
    await skipRest(page);
    const first = await summary(page);
    await finishWith(page, 'Back to the course');
    const doneCard = await card(page);
    await page.getByRole('button', { name: 'Practice again', exact: true }).click();
    await pastCelebrations(page);
    await skipRest(page);
    const replay = await summary(page);
    await shot(page, `${N}-summary-replay-skipped`);
    await finishWith(page, 'Back to the course');
    const after = await card(page);
    await shot(page, `${N}-home-after-replay`);
    const rec = await todayRec(page);
    log(`F7R-${TREE}.jsonl`, { N, first, doneCard, replay, after, rec });
    expect.soft(after.done).toBe(true);
    expect.soft(replay.note ?? '').not.toContain('Today is not done yet');
  });
}

// F-7 replay from the summary: Today done with one answer, then the summary's Practice again, every item skipped.
test(`F-7S ${TREE} 1368x912 summary Practice again after a done Today`, async ({ page }) => {
  await page.setViewportSize({ width: 1368, height: 912 });
  await seeded(page, { 'qalam.course.v1': { 'ak1-c1': { written: { best: 0, total: 9, at: AT } } } });
  await page.getByRole('button', { name: 'Start today', exact: true }).click();
  await pastCelebrations(page);
  await answerOne(page);
  await pastCelebrations(page);
  await skipRest(page);
  const first = await summary(page);
  const recFirst = await todayRec(page);
  await page.locator('.done-foot').getByRole('button', { name: 'Practice again', exact: true }).click();
  await pastCelebrations(page);
  await skipRest(page);
  const replay = await summary(page);
  await shot(page, `F7S-${TREE}-1368-summary-replay-skipped`);
  await finishWith(page, 'Back to the course');
  const after = await card(page);
  log(`F7R-${TREE}.jsonl`, { N: `F7S-${TREE}-1368`, first, recFirst, replay, after });
  expect.soft(after.done).toBe(true);
  expect.soft(replay.note ?? '').not.toContain('Today is not done yet');
});
