import { expect, test, type Page } from '@playwright/test';
import { findLesson, partsOf, partSet } from '../../src/course';
import { gradedCount } from '../../src/exercises/run';
import { FAKE_SPEECH, open, penSession, writeOnPad } from './helpers';

/**
 * More celebrations (MER-02 gamify addendum v2, section 5): the unit overlay, the streak milestone
 * form, the complete screen's goal-check burst and the teacher's mark on a perfect part.
 */

test.describe.configure({ timeout: 120_000 });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
});

const AT = '2026-12-01T10:00:00.000Z';
const pad = (n: number) => String(n).padStart(2, '0');
const key = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const daysAgo = (n: number) => {
  const d = new Date();
  return key(new Date(d.getFullYear(), d.getMonth(), d.getDate() - n));
};

/** Every badge already earned at its top tier, so a flush holds only what a test is about. */
const ALL_BADGES = (() => {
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
  return {
    v: 1,
    earned: Object.fromEntries(ids.map((id) => [id, { tier: tiers[id] ?? 1, at: Array(tiers[id] ?? 1).fill(AT) }])),
    seen: AT,
  };
})();

/** Stats with `streak` counted days before today and `today` XP today (goal 60). */
const statsWith = (streak: number, today: number, shown = '') => {
  const days: Record<string, unknown> = {};
  for (let i = streak; i >= 1; i--) days[daysAgo(i)] = { xp: 40, items: 4, pen: 2, goal: 60 };
  if (today) days[daysAgo(0)] = { xp: today, items: 2, pen: 1, goal: 60 };
  return {
    v: 1,
    days,
    keep: { items: 0, right: 0, words: 0, sentences: 0, sessions: 0, bestCombo: 0, seen: [] },
    backfill: 0,
    streakShown: shown,
    levelShown: 9,
  };
};

async function openWith(page: Page, route: string, store: Record<string, unknown>) {
  await open(page, '');
  await page.evaluate((s) => {
    localStorage.clear();
    for (const [k, v] of Object.entries(s)) localStorage.setItem(k, JSON.stringify(v));
  }, store);
  await page.goto(page.url().replace(/#.*$/, `#/${route}`));
  await page.reload();
  await page.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded');
}

async function skipToEnd(page: Page) {
  for (let guard = 0; guard < 80 && (await page.locator('.done').count()) === 0; guard++) {
    if (await page.locator('.ex-intro').count()) await page.locator('.checkbar .btn-primary').click();
    else await page.getByRole('button', { name: 'Skip', exact: true }).first().click();
  }
  await expect(page.locator('.done')).toBeVisible();
}

const running = (page: Page) => page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);

/** Every part of ak2-l1 done but All together, so finishing it completes the lesson. */
const almostWhole = () => {
  const lesson = findLesson('ak2-l1')!.lesson;
  const parts = partsOf(lesson).filter((p) => p.id !== 'together');
  return { 'ak2-l1': Object.fromEntries(parts.map((p) => [p.id, { best: 1, total: gradedCount(lesson.parts[p.id] ?? []) || 1, at: AT }])) };
};

test('finishing the last part of a lesson opens Unit complete after the footer action', async ({ page }) => {
  await openWith(page, 'course/ak2-l1/together', {
    'qalam.course.v1': almostWhole(),
    'qalam.badges.v1': ALL_BADGES,
    'qalam.stats.v1': statsWith(0, 30, daysAgo(0)),
  });
  await skipToEnd(page);
  await expect(page.locator('.celebrate')).toHaveCount(0);
  await page.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
  const found = findLesson('ak2-l1')!;
  const dialog = page.getByRole('dialog', { name: `${found.lesson.title} complete` });
  await expect(dialog).toBeVisible();
  await expect(page.locator('.cel-h')).toBeFocused();
  await expect(page.locator('.unit-ar')).toHaveText(found.lesson.titleAr);
  await expect(page.locator('.unit-row li')).toHaveCount(partsOf(found.lesson).length);
  await expect(page.locator('.cel-p')).toHaveText(
    `You finished every part of this lesson. 1 of ${found.module.lessons.length} lessons done in ${found.module.title}.`,
  );
  await page.waitForTimeout(2600);
  expect(await page.evaluate(() => document.documentElement.scrollWidth === document.documentElement.clientWidth)).toBe(true);
  await page.keyboard.press('Escape');
  await expect(page.locator('.celebrate')).toHaveCount(0);
  await expect(page).toHaveURL(/#\/course\/ak2-l1$/);
});

for (const how of ['the OS setting', 'Settings, Motion, Reduced'] as const) {
  test(`with reduced motion from ${how}, Unit complete is final at first paint`, async ({ page }) => {
    if (how === 'the OS setting') await page.emulateMedia({ reducedMotion: 'reduce' });
    await openWith(page, 'course/ak2-l1/together', {
      'qalam.course.v1': almostWhole(),
      'qalam.badges.v1': ALL_BADGES,
      'qalam.stats.v1': statsWith(0, 30, daysAgo(0)),
      ...(how === 'the OS setting' ? {} : { 'qalam.settings.v1': { motion: 'reduced' } }),
    });
    await skipToEnd(page);
    await page.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
    await expect(page.locator('.cel-unit')).toBeVisible();
    await page.waitForTimeout(100);
    expect(await running(page)).toBe(0);
    const node = await page
      .locator('.unit-row li')
      .last()
      .evaluate((e) => getComputedStyle(e).backgroundColor);
    expect(node).toBe('rgb(46, 125, 79)');
  });
}

test('a 14 day streak plays the milestone form; a 5 day streak does not', async ({ page }) => {
  for (const [n, line] of [
    [14, 'Two full weeks of writing.'],
    [5, null],
  ] as const) {
    await openWith(page, 'course/ab-u1/written', { 'qalam.badges.v1': ALL_BADGES, 'qalam.stats.v1': statsWith(n - 1, 8) });
    await skipToEnd(page);
    await page.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
    await expect(page.getByRole('dialog', { name: `${n} day streak` })).toBeVisible();
    if (line) {
      await expect(page.locator('.cel-streak')).toHaveClass(/is-milestone/);
      await expect(page.locator('.cel-ms')).toHaveText(line);
      await expect(page.locator('.ms-ring i')).toHaveCount(16);
      // The week strip sits above the heading in this form.
      const strip = (await page.locator('.week-strip').boundingBox())!;
      const h = (await page.locator('.cel-h').boundingBox())!;
      expect(strip.y).toBeLessThan(h.y);
    } else {
      await expect(page.locator('.cel-ms')).toHaveCount(0);
      await expect(page.locator('.ms-ring')).toHaveCount(0);
    }
    await page.keyboard.press('Escape');
  }
});

test('at 360x780, the complete screen crossing the goal bursts from its check without widening the page', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await openWith(page, 'course/ab-u1/written', { 'qalam.badges.v1': ALL_BADGES, 'qalam.stats.v1': statsWith(0, 57, daysAgo(0)) });
  await skipToEnd(page);
  const frames = await page.evaluate(
    () =>
      new Promise<boolean[]>((done) => {
        const out: boolean[] = [];
        const t0 = performance.now();
        const id = setInterval(() => {
          const d = document.documentElement;
          out.push(d.scrollWidth !== d.clientWidth);
          if (performance.now() - t0 > 3000) {
            clearInterval(id);
            done(out);
          }
        }, 50);
      }),
  );
  expect(frames.length).toBeGreaterThan(50);
  expect(frames.filter(Boolean)).toEqual([]);
  await expect(page.locator('.goal-check .fan-burst i')).toHaveCount(8);
  const right = await page
    .locator('.goal-check .fan-burst i')
    .evaluateAll((els) => Math.max(...els.map((e) => e.getBoundingClientRect().right)));
  expect(right).toBeLessThanOrEqual(360);
});

test('a perfect course part gets the teacher’s mark beside ممتاز', async ({ page }) => {
  await openWith(page, 'course/ab-u1/written', { 'qalam.badges.v1': ALL_BADGES, 'qalam.stats.v1': statsWith(0, 30, daysAgo(0)) });
  const c = await penSession(page);
  const set = partSet(findLesson('ab-u1')!.lesson, 'written');
  for (let guard = 0; guard < 20 && !(await page.locator('.done').count()); guard++) {
    if (await page.locator('.ex-intro').count()) {
      await page.locator('.checkbar .btn-primary').click();
      continue;
    }
    const prompt = await page.locator('.ex-write .ex-sub').textContent();
    const ex = set.exercises.find((e) => e.kind === 'write' && e.prompt === prompt);
    if (ex?.kind !== 'write') throw new Error(`no item for ${prompt}`);
    const words = ex.text.split(' ');
    for (const w of words) {
      await writeOnPad(page, c, w);
      await page.getByRole('button', { name: words.length > 1 ? 'Check word' : 'Check', exact: true }).click();
    }
    await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
    await page.locator('.checkbar').getByRole('button', { name: 'Continue' }).click();
  }
  await expect(page.locator('.done-word')).toHaveText('ممتاز');
  await expect(page.locator('.perfect-mark')).toHaveAttribute('aria-hidden', 'true');
  await expect(page.locator('.perfect-mark b')).toHaveText('١٠٠٪');
  await page.waitForTimeout(2300);
  const box = (await page.locator('.perfect-mark').boundingBox())!;
  expect(box.x + box.width).toBeLessThanOrEqual(1440);
  expect(await page.evaluate(() => document.documentElement.scrollWidth === document.documentElement.clientWidth)).toBe(true);
});
