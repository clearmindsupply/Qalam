import { expect, test, type Page } from '@playwright/test';
import { findLesson, partSet } from '../../src/course';
import type { MatchExercise } from '../../src/exercises/types';
import { FAKE_SPEECH, open, pastCelebrations, penSession, penStroke, writeOnPad, checkWordsByHand } from './helpers';

/**
 * Scoring feedback in a lesson (MER-02 gamify addendum v2, sections 4 and 8): the XP pop and the
 * goal drawer at a right first answer, the goal crossing without sideways scroll (F-3, R-58 N-1),
 * the session XP tally (F-9), Keep writing's grant at the check (F-10), match (RT-16) and reduced
 * motion.
 */

test.describe.configure({ timeout: 90_000 });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
});

const dayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Open a route with today's XP at `xp` (goal 60) and the streak overlay already shown. */
async function openAt(page: Page, route: string, xp: number, extra: Record<string, unknown> = {}) {
  await open(page, '');
  await page.evaluate(
    ([k, x, more]) => {
      localStorage.clear();
      localStorage.setItem(
        'qalam.stats.v1',
        JSON.stringify({
          v: 1,
          days: x ? { [k]: { xp: x, items: 4, pen: 2, goal: 60 } } : {},
          keep: { items: 0, right: 0, words: 0, sentences: 0, sessions: 0, bestCombo: 0, seen: [] },
          backfill: 0,
          streakShown: k,
          levelShown: 9,
        }),
      );
      for (const [key, v] of Object.entries(more)) localStorage.setItem(key, JSON.stringify(v));
    },
    [dayKey(), xp, extra] as const,
  );
  await page.goto(page.url().replace(/#.*$/, `#/${route}`));
  await page.reload();
  await page.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded');
}

const stats = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('qalam.stats.v1') ?? '{"days":{}}'));
const dayXp = async (page: Page) => ((await stats(page)).days[dayKey()]?.xp as number) ?? 0;
const totalXp = async (page: Page) => {
  const s = await stats(page);
  return (s.backfill ?? 0) + Object.values(s.days as Record<string, { xp: number }>).reduce((n, d) => n + d.xp, 0);
};

/** Skip to the first one-word pen item of a part. */
async function toPen(page: Page) {
  for (let guard = 0; guard < 60; guard++) {
    if (await page.locator('.ex-intro').count()) await page.locator('.checkbar .btn-primary').click();
    else if ((await page.locator('.ex-write').count()) && !(await page.locator('.answer-line').count())) return;
    else await page.locator('.checkbar').getByRole('button', { name: 'Skip', exact: true }).click();
  }
  throw new Error('no pen item');
}

type Box = { x: number; y: number; width: number; height: number };
const meets = (a: Box, b: Box) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

for (const [w, h] of [
  [1440, 960],
  [390, 844],
] as const) {
  test(`at ${w}, a right first answer pops its XP and opens the goal drawer, clear of the pad and the bar`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await openAt(page, 'course/ab-u2/words-1', 20);
    const c = await penSession(page);
    await toPen(page);
    await writeOnPad(page, c, 'باب');
    await page.getByRole('button', { name: 'Check', exact: true }).click();
    const t0 = Date.now();
    await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
    await expect(page.locator('.xp-pop .xp-float')).toHaveText(/^\+\d+ XP$/);
    await expect(page.locator('.goal-drawer')).toHaveCount(1);
    // The live text says what was earned; the pop and the drawer are decorative.
    await expect(page.locator('.checkbar .result-detail .sr-only')).toContainText(/\+\d+ XP\./);
    await expect(page.locator('.xp-pop')).toHaveAttribute('aria-hidden', 'true');
    await expect(page.locator('.goal-drawer')).toHaveAttribute('aria-hidden', 'true');
    const pad = (await page.locator('.pad').boundingBox())!;
    const bar = (await page.locator('.checkbar').boundingBox())!;
    let seen = 0;
    while (Date.now() - t0 < 1250) {
      const boxes = await page.evaluate(() =>
        ['.xp-pop', '.goal-drawer'].map((s) => {
          const r = document.querySelector(s)?.getBoundingClientRect();
          return r ? { x: r.x, y: r.y, width: r.width, height: r.height } : null;
        }),
      );
      for (const b of boxes) {
        if (!b) continue;
        seen++;
        expect(meets(b, pad), 'over the pad').toBe(false);
        expect(meets(b, bar), 'over the bar').toBe(false);
      }
      await page.waitForTimeout(80);
    }
    expect(seen).toBeGreaterThan(4);
    // Both are gone by 2.5 s.
    await page.waitForTimeout(Math.max(0, 2500 - (Date.now() - t0)));
    await expect(page.locator('.xp-pop')).toHaveCount(0);
    await expect(page.locator('.goal-drawer')).toHaveCount(0);
  });
}

/**
 * Sample the page's width every 50 ms for `ms` in the page itself, with the opacity of every
 * drawer-burst nuqta at each sample (R-58 N-1: none shows before its start at 1100 ms). `since` is
 * the time from the grant: the start of the drawer's own animations, which begin at the check.
 */
const sample = (page: Page, ms: number) =>
  page.evaluate(
    (dur) =>
      new Promise<{ since: number | null; wide: boolean; shown: number; drawer: string }[]>((done) => {
        const t0 = performance.now();
        const out: { since: number | null; wide: boolean; shown: number; drawer: string }[] = [];
        const id = setInterval(() => {
          const d = document.documentElement;
          const shown = [...document.querySelectorAll('.drawer-burst i')].filter((i) => Number(getComputedStyle(i).opacity) > 0).length;
          const open = document.getAnimations().find((a) => (a as CSSAnimation).animationName === 'drawer-open' && a.startTime !== null);
          const now = document.timeline.currentTime as number;
          const el = document.querySelector('.goal-drawer');
          const drawer = el ? getComputedStyle(el).visibility : 'none';
          out.push({ since: open ? now - (open.startTime as number) : null, wide: d.scrollWidth !== d.clientWidth, shown, drawer });
          if (performance.now() - t0 > dur) {
            clearInterval(id);
            done(out);
          }
        }, 50);
      }),
    ms,
  );

for (const [w, h] of [
  [360, 780],
  [390, 844],
  [1440, 960],
] as const) {
  test(`at ${w}x${h}, crossing the goal bursts inside the top bar and never widens the page`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await openAt(page, 'course/ab-u2/words-1', 58);
    const c = await penSession(page);
    await toPen(page);
    await writeOnPad(page, c, 'باب');
    // Check, then sample: times are from the drawer's start, which is the check.
    await page.getByRole('button', { name: 'Check', exact: true }).click();
    await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
    const [frames] = await Promise.all([
      sample(page, 3000),
      (async () => {
        // A layer of the top bar, outside the drawer and its clip (F-3).
        await expect(page.locator('.drawer-burst')).toHaveCount(1);
        await expect(page.locator('.goal-drawer .drawer-burst')).toHaveCount(0);
        // All 8 at 1300 ms: shown, topmost at their centre (pointer events let through for the hit
        // test only), inside the top bar and the window, and clear of the drawer's number.
        const dots = await page.evaluate(async () => {
          const open = document.getAnimations().find((a) => (a as CSSAnimation).animationName === 'drawer-open')!;
          // A pending animation has no start time yet: without this wait the time below goes
          // negative and the dots are read inside their delay (R-66, FINAL F-1).
          await open.ready;
          return new Promise<{ opacity: number; topmost: boolean; inBar: boolean; right: number; overNum: boolean }[]>((done) => {
            const wait = 1300 - ((document.timeline.currentTime as number) - (open.startTime as number));
            setTimeout(
              () => {
                const box = (e: Element) => e.getBoundingClientRect();
                const top = box(document.querySelector('.runner-top')!);
                const num = box(document.querySelector('.goal-drawer .drawer-num')!);
                const layer = document.querySelector<HTMLElement>('.drawer-burst')!;
                const all = [...layer.querySelectorAll<HTMLElement>('i')];
                [layer, ...all].forEach((e) => (e.style.pointerEvents = 'auto'));
                const out = all.map((e) => {
                  const r = box(e);
                  return {
                    opacity: Number(getComputedStyle(e).opacity),
                    topmost: document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === e,
                    inBar: r.top >= top.top && r.bottom <= top.bottom,
                    right: r.right,
                    overNum: r.left < num.right && num.left < r.right && r.top < num.bottom && num.top < r.bottom,
                  };
                });
                [layer, ...all].forEach((e) => (e.style.pointerEvents = ''));
                done(out);
              },
              Math.max(0, wait),
            );
          });
        });
        expect(dots).toHaveLength(8);
        for (const d of dots) {
          expect(d.opacity).toBeGreaterThan(0);
          expect(d.topmost).toBe(true);
          expect(d.inBar).toBe(true);
          expect(d.right).toBeLessThanOrEqual(w);
          expect(d.overNum).toBe(false);
        }
      })(),
    ]);
    expect(frames.length).toBeGreaterThan(50);
    expect(frames.filter((f) => f.wide)).toEqual([]);
    // N-1: no nuqta shows before the burst starts, 1100 ms after the check (one frame of slack).
    expect(frames.filter((f) => f.since !== null && f.since < 1084 && f.shown > 0)).toEqual([]);
    expect(frames.filter((f) => f.since !== null && f.since < 1084).length).toBeGreaterThan(10);
    // IV&V UI F-10: the drawer stays hidden until it opens at 180 ms, so the pill never blanks.
    expect(frames.filter((f) => f.since !== null && f.since < 160 && f.drawer === 'visible')).toEqual([]);
    expect(frames.some((f) => f.since !== null && f.since > 200 && f.since < 1500 && f.drawer === 'visible')).toBe(true);
    expect(frames.some((f) => f.shown > 0)).toBe(true);
    expect(await dayXp(page)).toBeGreaterThanOrEqual(60);
    await expect(page.locator('.checkbar .result-detail .sr-only')).toContainText('Daily goal met.');
  });
}

test('F-9: the complete screen XP earned equals the XP added to the stats', async ({ page }) => {
  await openAt(page, 'course/ab-u1/listen', 0);
  const c = await penSession(page);
  const before = await totalXp(page);
  const set = partSet(findLesson('ab-u1')!.lesson, 'listen');
  for (let guard = 0; guard < 30 && !(await page.locator('.done').count()); guard++) {
    if (await page.locator('.ex-intro').count()) await page.locator('.checkbar .btn-primary').click();
    else if (await page.locator('.ex-write').count()) {
      const prompt = await page.locator('.ex-write .ex-sub').textContent();
      const ex = set.exercises.find((e) => e.kind === 'write' && e.prompt === prompt);
      if (ex?.kind === 'write' && guard % 2 === 0) {
        await writeOnPad(page, c, ex.text);
        await page.getByRole('button', { name: 'Check', exact: true }).click();
        await page.locator('.checkbar').getByRole('button', { name: 'Continue' }).click();
      } else await page.getByRole('button', { name: 'Skip', exact: true }).click();
    } else await page.getByRole('button', { name: 'Skip', exact: true }).first().click();
  }
  await expect(page.locator('.done')).toBeVisible();
  const tile = await page.locator('.tile-stat.is-xp .sr-only').textContent();
  expect(Number(tile!.replace(/[^\d]/g, ''))).toBe((await totalXp(page)) - before);
  expect((await totalXp(page)) - before).toBeGreaterThan(5);
});

test('F-10: in Keep writing a right first try adds its XP before Continue is pressed', async ({ page }) => {
  // Sentence words checked by Check word, as this test writes them (flow.spec covers the automatic checks).
  await checkWordsByHand(page);
  // The Surface's size (R-64): the float is checked where Cal sees it.
  await page.setViewportSize({ width: 1368, height: 912 });
  await openAt(page, 'keep', 10, {
    'qalam.course.v1': { 'ab-u2': { 'words-1': { best: 10, total: 12, at: '2026-12-01T10:00:00.000Z' } } },
  });
  const c = await penSession(page);
  for (let guard = 0; guard < 6 && !(await page.locator('.ex-write').count()); guard++)
    await page.locator('.checkbar .btn-primary').click();
  const main = page.locator('.runner-main');
  const text = (await main.getAttribute('data-text'))!;
  const x0 = await dayXp(page);
  const words = text.split(' ');
  // The session's XP float, every frame from its first until 800 ms on, so the whole 700 ms rise
  // is read, not only its first frame (TO-21 r2 N-2b).
  await page.evaluate(() => {
    const w = window as unknown as { __float: number[][]; __floatDone: boolean };
    w.__float = [];
    w.__floatDone = false;
    const tick = (t: number) => {
      const f = document.querySelector('.keep-xp .xp-float');
      if (f) w.__float.push([t, f.getBoundingClientRect().top]);
      if (!w.__float.length || t - w.__float[0][0] < 800) requestAnimationFrame(tick);
      else w.__floatDone = true;
    };
    requestAnimationFrame(tick);
  });
  for (const w of words) {
    await writeOnPad(page, c, w);
    await page.getByRole('button', { name: words.length > 1 ? 'Check word' : 'Check', exact: true }).click();
  }
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
  // IV&V UI F-4: the goal drawer stops short of the counter, and the float stays in the window.
  const boxes = await page.evaluate(() => {
    const r = (s: string) => document.querySelector(s)?.getBoundingClientRect() ?? null;
    return { counter: r('.keep-xp'), drawer: r('.goal-drawer') };
  });
  expect(boxes.drawer).not.toBeNull();
  expect(boxes.drawer!.left).toBeGreaterThanOrEqual(boxes.counter!.right);
  await page.waitForFunction(() => (window as unknown as { __floatDone: boolean }).__floatDone);
  const rise = await page.evaluate(() => (window as unknown as { __float: number[][] }).__float);
  expect(rise.at(-1)![0] - rise[0][0]).toBeGreaterThanOrEqual(600);
  expect(Math.min(...rise.map(([, top]) => top))).toBeGreaterThanOrEqual(0);
  // Granted at the check: the stats, the session counter and the result line all have it before Continue.
  await expect.poll(() => dayXp(page)).toBeGreaterThan(x0);
  await expect(page.locator('.keep-xp')).not.toHaveText(/^\+0/);
  await expect(page.locator('.result-detail')).toContainText(/\+\d+ XP/);
  await expect(page.locator('.xp-pop')).toHaveCount(0);
  const x1 = await dayXp(page);
  await page.locator('.checkbar').getByRole('button', { name: 'Continue' }).click();
  expect(await dayXp(page)).toBe(x1);
});

test('RT-16: match goes on after mistakes, offers Show answer from the second, and earns nothing', async ({ page }) => {
  await openAt(page, 'course/ab-u2/drag', 20);
  const ex = partSet(findLesson('ab-u2')!.lesson, 'drag').exercises[0] as MatchExercise;
  const a = (t: string) => page.locator('.match-card[lang="ar"]', { hasText: new RegExp(`^${t}$`) });
  const b = (t: string) => page.locator('.match-card[lang="en"]', { hasText: new RegExp(`^${t}$`) });
  const x0 = await dayXp(page);
  const items0 = (await stats(page)).days[dayKey()].items;
  const [p0, p1] = ex.pairs;
  // One mistake: the note says what both cards are; no Show answer yet.
  await a(p0.a).click();
  await b(p1.b).click();
  await expect(page.locator('.match-note')).toContainText('Not a pair.');
  await expect(page.locator('.match-note')).toHaveAttribute('role', 'status');
  await expect(page.locator('.checkbar').getByRole('button', { name: 'Show answer' })).toHaveCount(0);
  // The board keeps taking taps after 1, 2 and 5 mistakes; Show answer from the second.
  for (let m = 2; m <= 5; m++) {
    await a(p0.a).click();
    await b(p1.b).click();
    await expect(page.locator('.checkbar').getByRole('button', { name: 'Show answer' })).toBeVisible();
  }
  await a(p0.a).click();
  await b(p0.b).click();
  await expect(page.locator('.match-card.is-matched')).toHaveCount(2);
  for (const p of ex.pairs.slice(1)) {
    await a(p.a).click();
    await b(p.b).click();
  }
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
  await expect(page.locator('.result-detail')).toHaveText('5 mistakes along the way. Retries earn no XP.');
  // One answer, wrong: 0 XP, counted once.
  const s = await stats(page);
  expect(s.days[dayKey()].xp).toBe(x0);
  expect(s.days[dayKey()].items).toBe(items0 + 1);
  await expect(page.locator('.xp-pop')).toHaveCount(0);
});

test('RT-16: Show answer matches the pairs left for you', async ({ page }) => {
  await openAt(page, 'course/ab-u2/drag', 20);
  const ex = partSet(findLesson('ab-u2')!.lesson, 'drag').exercises[0] as MatchExercise;
  const a = (t: string) => page.locator('.match-card[lang="ar"]', { hasText: new RegExp(`^${t}$`) });
  const b = (t: string) => page.locator('.match-card[lang="en"]', { hasText: new RegExp(`^${t}$`) });
  const [p0, p1] = ex.pairs;
  for (let m = 0; m < 2; m++) {
    await a(p0.a).click();
    await b(p1.b).click();
  }
  await page.locator('.checkbar').getByRole('button', { name: 'Show answer' }).click();
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
  await expect(page.locator('.match-card.is-shown')).toHaveCount(2 * ex.pairs.length);
  await expect(page.locator('.result-detail')).toHaveText('2 mistakes along the way. Retries earn no XP.');
});

for (const how of ['the OS setting', 'Settings, Motion, Reduced'] as const) {
  test(`with reduced motion from ${how}, nothing runs 100 ms after a right answer`, async ({ page }) => {
    if (how === 'the OS setting') await page.emulateMedia({ reducedMotion: 'reduce' });
    await openAt(page, 'course/ab-u2/words-1', 58, how === 'the OS setting' ? {} : { 'qalam.settings.v1': { motion: 'reduced' } });
    const c = await penSession(page);
    await toPen(page);
    await writeOnPad(page, c, 'باب');
    await page.getByRole('button', { name: 'Check', exact: true }).click();
    await page.waitForTimeout(100);
    expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length)).toBe(0);
    // The drawer shows its final values at once, and goes without moving.
    // 58 XP before, so the answer meets the goal: the day's XP stands alone, never "N of 60" (40B-15).
    const xp = await dayXp(page);
    await expect(page.locator('.goal-drawer .drawer-num')).toHaveText(xp >= 60 ? `${xp} XP` : `${xp} of 60 XP`);
    for (const i of await page.locator('.drawer-burst i').all()) await expect(i).toBeHidden();
  });
}

/** Match every pair of ab-u2's first Drag and drop item, right first time: one grant, so the goal drawer opens. */
async function matchAll(page: Page) {
  const ex = partSet(findLesson('ab-u2')!.lesson, 'drag').exercises[0] as MatchExercise;
  const a = (t: string) => page.locator('.match-card[lang="ar"]', { hasText: new RegExp(`^${t}$`) });
  const b = (t: string) => page.locator('.match-card[lang="en"]', { hasText: new RegExp(`^${t}$`) });
  for (const p of ex.pairs) {
    await a(p.a).click();
    await b(p.b).click();
  }
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
}

for (const [w, h] of [
  [390, 844],
  [1368, 912],
] as const) {
  test(`at ${w}x${h} the goal drawer stops short of the item counter, which stays in view (40A-27)`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await openAt(page, 'course/ab-u2/drag', 40);
    await matchAll(page);
    await expect(page.locator('.goal-drawer')).toBeVisible();
    // Sample while the drawer is open: never over the counter, and the counter is the topmost thing at its centre.
    for (let i = 0; i < 6; i++) {
      const r = await page.evaluate(() => {
        const box = (s: string) => document.querySelector(s)?.getBoundingClientRect() ?? null;
        const counter = box('.runner-count')!;
        const drawer = box('.goal-drawer');
        const hit = document.elementFromPoint(counter.left + counter.width / 2, counter.top + counter.height / 2);
        return { counter, drawer, top: !!hit?.closest('.runner-count'), text: document.querySelector('.runner-count')!.textContent };
      });
      expect(r.drawer, 'drawer open').not.toBeNull();
      expect(r.drawer!.left).toBeGreaterThanOrEqual(r.counter.right);
      expect(r.top, 'counter on top').toBe(true);
      expect(r.text).toMatch(/^\d+\/\d+$/);
      await page.waitForTimeout(150);
    }
    // The drawer still says the day's XP against the goal.
    await expect(page.locator('.goal-drawer .drawer-num')).toHaveText(new RegExp(`^${await dayXp(page)} of 60`));
  });
}

test('at 390x844 the narrow goal drawer keeps its XP unit, below and past the goal, and fits (TO-42B F-3)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const face = () =>
    page.locator('.goal-drawer-face').evaluate((f) => {
      const num = f.querySelector('.drawer-num')!.getBoundingClientRect();
      const box = f.getBoundingClientRect();
      return { overflow: f.scrollWidth - f.clientWidth, numLeft: num.left, numRight: num.right, left: box.left, right: box.right };
    });
  const fits = async () => {
    const f = await face();
    expect(f.overflow).toBeLessThanOrEqual(0);
    expect(f.numLeft).toBeGreaterThanOrEqual(f.left);
    expect(f.numRight).toBeLessThanOrEqual(f.right);
  };
  // Below the goal: "41 of 60 XP", the unit shown although the bar and the label are not.
  await openAt(page, 'course/ab-u2/drag', 40);
  await matchAll(page);
  await expect(page.locator('.goal-drawer')).toHaveClass(/is-narrow/);
  await expect(page.locator('.goal-drawer .goal-bar')).toBeHidden();
  await expect(page.locator('.goal-drawer .drawer-unit')).toBeVisible();
  await expect(page.locator('.goal-drawer .drawer-num')).toHaveText(`${await dayXp(page)} of 60 XP`);
  await fits();
  // Past the goal: "101 XP".
  await openAt(page, 'course/ab-u2/drag', 100);
  await matchAll(page);
  await expect(page.locator('.goal-drawer')).toHaveClass(/is-narrow/);
  await expect(page.locator('.goal-drawer .drawer-num')).toHaveText(`${await dayXp(page)} XP`);
  await fits();
  // A three-digit goal. With the goal number on the pill at 390 (TO-52 G) the lesson bar's drawer is about
  // 170 px wide, so the long form fits: "41 of 120 XP".
  await openAt(page, 'course/ab-u2/drag', 40, { 'qalam.settings.v1': { dailyGoal: 120 } });
  await matchAll(page);
  await expect(page.locator('.goal-drawer')).toHaveClass(/is-narrow/);
  await expect(page.locator('.goal-drawer .drawer-num')).toHaveText(`${await dayXp(page)} of 120 XP`);
  await fits();
  // Where "120 of 120 XP" would not fit the face (held here to 96 px, as a narrower bar would), the short
  // form, still with its unit: "41/120 XP" (TO-52 IV&V F-4).
  await openAt(page, 'course/ab-u2/drag', 40, { 'qalam.settings.v1': { dailyGoal: 120 } });
  await page.addStyleTag({ content: '.goal-drawer-face { max-width: 96px; }' });
  await matchAll(page);
  await expect(page.locator('.goal-drawer')).toHaveClass(/is-narrow/);
  await expect(page.locator('.goal-drawer .drawer-num')).toHaveText(`${await dayXp(page)}/120 XP`);
  await fits();
});

test('past the goal the stats bar and the drawer show the day\'s XP without "of 60" (40B-15)', async ({ page }) => {
  await page.setViewportSize({ width: 1368, height: 912 });
  await openAt(page, '', 247);
  const pill = page.locator('.tabs-row .pill-goal');
  await expect(pill).toHaveAttribute('aria-label', 'Daily goal met: 247 XP today');
  await expect(pill.locator('.pill-text')).toHaveText('247 XP today');
  await expect(page.locator('body')).not.toContainText(/\b\d+ of 60 XP/);

  // In a lesson: the compact pill, and the drawer after a grant, read the day's XP alone.
  await openAt(page, 'course/ab-u2/drag', 100);
  await expect(page.locator('.runner-top .pill-goal .pill-text')).toHaveText('100 XP today');
  await matchAll(page);
  const xp = await dayXp(page);
  expect(xp).toBeGreaterThan(100);
  await expect(page.locator('.goal-drawer .drawer-num')).toHaveText(`${xp} XP`);
  await expect(page.locator('.runner-top')).not.toContainText(/ of 60/);

  // Below the goal nothing changes: "40 of 60 XP".
  await openAt(page, '', 40);
  await expect(page.locator('.tabs-row .pill-goal .pill-text')).toHaveText('40 of 60 XP');
  await expect(page.locator('.tabs-row .pill-goal')).toHaveAttribute('aria-label', 'Daily goal: 40 of 60 XP today');
});

test('the part summary says the goal as the stats bar does, past the goal and below it (R-100, TO-42A I)', async ({ page }) => {
  await page.setViewportSize({ width: 1368, height: 912 });
  const toSummary = async () => {
    for (let guard = 0; guard < 80 && (await page.locator('.done').count()) === 0; guard++) {
      if (await page.locator('.ex-intro').count()) await page.locator('.checkbar .btn-primary').click();
      else await page.getByRole('button', { name: 'Skip', exact: true }).first().click();
    }
    await expect(page.locator('.done')).toBeVisible();
  };
  // Past the goal: "257 XP today", never "257 of 60 XP" (the part's finish bonus is in the day's XP).
  await openAt(page, 'course/ab-u2/drag', 252);
  await toSummary();
  const past = await dayXp(page);
  expect(past).toBeGreaterThanOrEqual(252);
  await expect(page.locator('.done-goal-num')).toHaveText(`${past} XP today`);
  await expect(page.locator('.done-goal .goal-bar')).toHaveAttribute('aria-label', `Daily goal met: ${past} XP today`);
  await expect(page.locator('.done')).not.toContainText(/ of 60 XP/);
  // Below the goal: "45 of 60 XP".
  await openAt(page, 'course/ab-u2/drag', 40);
  await toSummary();
  const below = await dayXp(page);
  expect(below).toBeLessThan(60);
  await expect(page.locator('.done-goal-num')).toHaveText(`${below} of 60 XP`);
  await expect(page.locator('.done-goal .goal-bar')).toHaveAttribute('aria-label', `Daily goal: ${below} of 60 XP today`);
});

/**
 * Cold run TO-51 item 12 (TO-52 B): a part where every item was skipped said أحسنت, "+5 XP" and
 * "First try 0%". Nothing answered: no praise word and no XP, and the summary says why. One answer,
 * even a wrong one, brings the praise word and the finish bonus back.
 */
test('a part with every item skipped gets no praise and no XP; one answer brings them back', async ({ page }) => {
  await openAt(page, 'course/ab-u1/written', 0);
  const skipAll = async () => {
    for (let guard = 0; guard < 30 && !(await page.locator('.done').count()); guard++)
      await page.locator('.checkbar').getByRole('button', { name: 'Skip', exact: true }).click();
    await expect(page.locator('.done')).toBeVisible();
  };
  await skipAll();
  await expect(page.locator('.done-word')).toHaveCount(0);
  await expect(page.locator('.done-underline')).toHaveCount(0);
  await expect(page.locator('.done-note')).toHaveText('Every item was skipped, so there is no XP this time.');
  await expect(page.locator('.tile-stat.is-xp .sr-only')).toHaveText('+0');
  await expect(page.locator('.tile-stat.is-first')).toHaveCount(0);
  expect(await dayXp(page)).toBe(0);
  await page.waitForTimeout(1300);
  await expect(page.locator('canvas.confetti')).toHaveCount(0);

  // Practice again: one wrong answer, then skip the rest.
  await page.locator('.done-foot').getByRole('button', { name: 'Practice again' }).click();
  await pastCelebrations(page);
  const c = await penSession(page);
  const box = (await page.locator('.pad').boundingBox())!;
  await penStroke(c, [
    [box.x + box.width * 0.3, box.y + box.height * 0.3],
    [box.x + box.width * 0.35, box.y + box.height * 0.32],
    [box.x + box.width * 0.4, box.y + box.height * 0.3],
  ]);
  await page.locator('.checkbar').getByRole('button', { name: 'Check', exact: true }).click();
  await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'wrong');
  await page.locator('.checkbar').getByRole('button', { name: 'Continue' }).click();
  await skipAll();
  await expect(page.locator('.done-word')).toHaveText('أحسنت');
  await expect(page.locator('.done-note')).toHaveCount(0);
  await expect(page.locator('.tile-stat.is-xp .sr-only')).toHaveText('+5');
  await expect(page.locator('.tile-stat.is-first .sr-only')).toHaveText('0%');
  expect(await dayXp(page)).toBe(5);
});
