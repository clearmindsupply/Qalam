import { expect, test, type Page } from '@playwright/test';
import { findLesson, MODULES, partsOf, partSet } from '../../src/course';
import { VOCAB } from '../../src/course/vocab';
import { gradedCount } from '../../src/exercises/run';
import { answerOne, FAKE_SPEECH, open, penSession, spoken, writeAllWithPen, writeOnPad, checkWordsByHand } from './helpers';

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

/** Answer one item (a part with nothing answered earns no XP and no praise, TO-52 B), then skip the rest. */
async function skipToEnd(page: Page, { answer = true } = {}) {
  if (answer) await answerOne(page);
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
  // Sentence words checked by Check word, as this test writes them (flow.spec covers the automatic checks).
  await checkWordsByHand(page);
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

/**
 * IV&V UI F-1 (R-62): no burst piece shows before its start. In every document, every 25 ms, each
 * running burst animation still in its delay must leave its piece at opacity 0.
 */
const BURST_SAMPLER = `
  window.__burst = { bad: [], seen: {} };
  const NAMES = ['splat', 'ink-dots', 'node-dots', 'chip-ring', 'chip-dot', 'burst-out'];
  setInterval(() => {
    for (const a of document.getAnimations()) {
      if (!NAMES.includes(a.animationName) || !a.effect || !a.effect.target) continue;
      const local = a.effect.getComputedTiming().localTime;
      const delay = a.effect.getTiming().delay;
      if (local === null || local >= delay) continue;
      window.__burst.seen[a.animationName] = (window.__burst.seen[a.animationName] || 0) + 1;
      const o = Number(getComputedStyle(a.effect.target).opacity);
      if (o > 0) window.__burst.bad.push(a.animationName + ' ' + Math.round(local) + 'ms opacity ' + o);
    }
  }, 25);
`;
const burstLog = (page: Page) =>
  page.evaluate(() => (window as unknown as { __burst: { bad: string[]; seen: Record<string, number> } }).__burst);

/** Tap the overlay's page away from its buttons (focus leaves the dialog), then press Escape. */
async function tapThenEscape(page: Page) {
  await page.mouse.click(8, 8);
  expect(await page.evaluate(() => document.activeElement?.closest('button') ?? null)).toBeNull();
  await page.keyboard.press('Escape');
}

/**
 * The most confetti canvases in any 50 ms sample over `ms`, counted in the page with no retry, so
 * confetti that would end on its own later still fails the check (TO-21 r2 N-2a).
 */
const mostConfetti = (page: Page, ms: number) =>
  page.evaluate(
    (span) =>
      new Promise<number>((done) => {
        const t0 = performance.now();
        let most = 0;
        const read = () => {
          most = Math.max(most, document.querySelectorAll('canvas.confetti').length);
          if (performance.now() - t0 >= span) done(most);
          else setTimeout(read, 50);
        };
        read();
      }),
    ms,
  );

/** Walk the queued overlays: each one samples its bursts for 1.3 s, then closes by a tap and Escape. */
async function walkOverlays(page: Page): Promise<string[]> {
  const seen: string[] = [];
  for (let i = 0; i < 8; i++) {
    await page.waitForTimeout(150);
    if (!(await page.locator('.celebrate').count())) break;
    const kind = (await page.locator('.celebrate').getAttribute('class'))!.replace(/\b(celebrate|page)\b/g, '').trim();
    const name = (await page.locator('.cel-h').textContent())!;
    seen.push(`${kind}: ${name}`);
    const confetti = await mostConfetti(page, 1300);
    // No confetti from the complete screen falls over an overlay that has none of its own, at any
    // sample in those 1.3 s.
    if (/cel-level|cel-streak(?! is-milestone)/.test(kind) && !/is-milestone/.test(kind)) expect(confetti, name).toBe(0);
    await tapThenEscape(page);
    await expect(page.locator('.cel-h', { hasText: name })).toHaveCount(0);
  }
  return seen;
}

test('every overlay kind: no burst piece before its start, and Escape still closes it after a tap on the page', async ({ page }) => {
  await page.addInitScript(BURST_SAMPLER);
  // Streak 14 (milestone), Unit complete, Level and a tiered badge (Streak, level 2) in one flush.
  const badges = JSON.parse(JSON.stringify(ALL_BADGES));
  badges.earned.streak = { tier: 1, at: [AT] };
  await openWith(page, 'course/ak2-l1/together', {
    'qalam.course.v1': almostWhole(),
    'qalam.badges.v1': badges,
    'qalam.stats.v1': { ...statsWith(13, 8), levelShown: 1 },
  });
  await skipToEnd(page);
  await page.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
  const first = await walkOverlays(page);
  expect(first).toEqual([
    'cel-streak is-milestone: 14 day streak',
    `cel-unit: ${findLesson('ak2-l1')!.lesson.title} complete`,
    expect.stringMatching(/^cel-level: Level \d+$/),
    expect.stringMatching(/^cel-badge look-\w+: Streak$/),
  ]);

  // A plain streak day and a one-off letters badge.
  await openWith(page, 'course/ab-u1/written', {
    'qalam.badges.v1': {
      ...ALL_BADGES,
      earned: Object.fromEntries(Object.entries(ALL_BADGES.earned).filter(([id]) => id !== 'letters-ab-u1')),
    },
    'qalam.stats.v1': statsWith(4, 8),
  });
  // The letters badge is for writing each letter with the pen (TO-52 A).
  await writeAllWithPen(
    page,
    partSet(findLesson('ab-u1')!.lesson, 'written').exercises.flatMap((e) =>
      e.kind === 'write' ? [{ prompt: e.prompt, text: e.text }] : [],
    ),
  );
  // The footer is pressed while the complete screen's confetti is still falling (it starts at 950 ms).
  await page.waitForTimeout(1200);
  await expect(page.locator('canvas.confetti')).toHaveCount(1);
  await page.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
  // The press stops it at once: no canvas in any sample over the next 1.5 s (TO-21 r2 N-2a).
  expect(await mostConfetti(page, 1500)).toBe(0);
  const second = await walkOverlays(page);
  expect(second).toEqual(['cel-streak: 5 day streak', expect.stringMatching(/^cel-badge look-\w+: Letters/)]);

  // All 28 letters (illuminated, the wreath) and a saffron module badge with rays.
  const ab = MODULES.find((m) => m.id === 'ab')!;
  const last = ab.lessons.at(-1)!;
  const progress: Record<string, Record<string, unknown>> = {};
  for (const l of ab.lessons)
    progress[l.id] = Object.fromEntries(
      partsOf(l)
        .filter((p) => !(l === last && p.id === 'together'))
        .map((p) => [p.id, { best: 1, total: gradedCount(l.parts[p.id] ?? []) || 1, at: AT }]),
    );
  await openWith(page, `course/${last.id}/together`, {
    'qalam.course.v1': progress,
    'qalam.badges.v1': {
      ...ALL_BADGES,
      earned: Object.fromEntries(Object.entries(ALL_BADGES.earned).filter(([id]) => id !== 'letters-all' && id !== 'module-ab')),
    },
    'qalam.stats.v1': statsWith(0, 30, daysAgo(0)),
  });
  await skipToEnd(page);
  await page.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
  const third = await walkOverlays(page);
  expect(third).toEqual([
    expect.stringMatching(/cel-badge look-illuminated has-wreath: All 28 letters/),
    expect.stringMatching(/cel-badge look-saffron\s*: Letters and sounds/),
  ]);

  const log = await burstLog(page);
  expect(log.bad).toEqual([]);
  // The sampler saw the splat and the ink dots waiting in their delay.
  expect(Object.keys(log.seen)).toEqual(expect.arrayContaining(['splat', 'ink-dots']));
});

test('the badge detail dialog on Achievements closes on Escape after a tap inside it', async ({ page }) => {
  await openWith(page, 'achievements/badges', { 'qalam.badges.v1': ALL_BADGES });
  // The Badges pill's section takes focus on its heading (IV&V UI F-6).
  await expect(page.locator('#badges')).toBeFocused();
  await page.locator('.badge-card').first().click();
  const dialog = page.locator('.badge-dialog');
  await expect(dialog).toBeVisible();
  const box = (await dialog.boundingBox())!;
  await page.mouse.click(box.x + 12, box.y + 12);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
});

test('no burst piece shows before its start: the run chip at 5 in a row, the goal drawer, the path node', async ({ page }) => {
  await page.addInitScript(BURST_SAMPLER);
  // 56 XP today, so the fourth right answer crosses the goal of 60 and the drawer bursts.
  await openWith(page, 'drill/words/all/1', { 'qalam.badges.v1': ALL_BADGES, 'qalam.stats.v1': statsWith(0, 56, daysAgo(0)) });
  const byVoc = (voc: string) => Object.values(VOCAB).find((e) => e.voc === voc)!;
  const byEn = (en: string) => Object.values(VOCAB).find((e) => e.en === en)!;
  const exact = (t: string) => new RegExp(`^${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);
  for (let n = 1; n <= 5; n++) {
    const title = (await page.locator('.ex-choose .ex-title').textContent())!;
    let right: string;
    if (title === 'What does this word mean?') right = byVoc((await page.locator('.choose-prompt-ar').textContent())!).en;
    else if (title.startsWith('Which word means')) right = byEn((await page.locator('.choose-prompt-en').textContent())!).voc;
    else {
      await page.locator('.choose-prompt .is-big').click();
      right = (await spoken(page)).at(-1)!.text;
    }
    await page.locator('.choose-opt', { has: page.locator('.choose-text', { hasText: exact(right) }) }).click();
    await page.getByRole('button', { name: 'Check', exact: true }).click();
    await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
    if (n === 5) {
      await expect(page.locator('.xp-pop .combo')).toHaveText(/5 in a row/);
      await page.waitForTimeout(700);
    }
    await page.locator('.checkbar').getByRole('button', { name: 'Continue' }).click();
  }
  const drill = await burstLog(page);
  expect(drill.bad).toEqual([]);
  expect(Object.keys(drill.seen)).toEqual(expect.arrayContaining(['chip-ring', 'chip-dot', 'burst-out']));
  // A finished part brings the path node's done animation on the Course tab.
  await openWith(page, 'course/ab-u1/written', { 'qalam.badges.v1': ALL_BADGES, 'qalam.stats.v1': statsWith(0, 30, daysAgo(0)) });
  await skipToEnd(page);
  await page.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
  await page.goto(page.url().replace(/#.*$/, '#/'));
  await page.waitForTimeout(900);
  // The log is per document: the drill's part was read before leaving it.
  const log = await burstLog(page);
  expect(log.bad).toEqual([]);
  expect(Object.keys(log.seen)).toEqual(expect.arrayContaining(['node-dots']));
});

/**
 * Cold run TO-51 item 6 (TO-52 E): a level, badge or goal page over the first item of a part (here
 * reached as the cold run did, by moving to the part while the page is open, as Edge's back and
 * forward do) played the item's opening audio under the page, and the item was silent after
 * Continue. The audio now waits for the page to close, then plays once.
 */
test('an item that opens under a level page speaks only once the page is closed', async ({ page }) => {
  await openWith(page, 'course/ab-u1/written', {
    'qalam.badges.v1': ALL_BADGES,
    // 300 XP from before stats were kept, and no level page played yet: the first grant queues Level 3.
    'qalam.stats.v1': { ...statsWith(0, 0), backfill: 300, levelShown: 1 },
  });
  await page.getByRole('button', { name: 'Skip', exact: true }).click();
  await page.evaluate(() => (window.location.hash = '/'));
  const dialog = page.getByRole('dialog', { name: /Level 3/ });
  await expect(dialog).toBeVisible();
  await page.evaluate(() => (window.location.hash = '/course/ab-u1/listen'));
  await expect(page.locator('.ex-write')).toBeAttached();
  await page.waitForTimeout(1500);
  expect(await spoken(page), 'nothing plays under the page').toEqual([]);
  await dialog.getByRole('button', { name: 'Continue' }).click();
  await expect(page.locator('.celebrate')).toHaveCount(0);
  await expect.poll(async () => (await spoken(page)).length).toBe(1);
  await page.waitForTimeout(800);
  expect((await spoken(page)).length, 'played once').toBe(1);
});
