import { expect, test, type Page } from '@playwright/test';
import { findLesson, MODULES, partsOf } from '../src/course';
import { gradedCount } from '../src/exercises/run';
import {
  AT,
  FAKE_SPEECH,
  R2_SAMPLER,
  badgesExcept,
  daysAgo,
  focusDesc,
  log,
  moduleBut,
  openWith,
  penDrag,
  penSession,
  r2Log,
  shot,
  skipToEnd,
  statsWith,
  watch,
} from './common';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
  await page.addInitScript(R2_SAMPLER);
});

const today = daysAgo(0);
const lastOf = (m: string) => {
  const mod = MODULES.find((x) => x.id === m)!;
  const lesson = mod.lessons.at(-1)!;
  return { id: lesson.id, part: partsOf(lesson).filter((p) => p.id !== 'compose').at(-1)!.id };
};
const almostWhole = (id: string, but: string) => {
  const lesson = findLesson(id)!.lesson;
  return {
    [id]: Object.fromEntries(partsOf(lesson).filter((p) => p.id !== but).map((p) => [p.id, { best: 1, total: gradedCount(lesson.parts[p.id] ?? []) || 1, at: AT }])),
  };
};
const written = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, { written: { best: 1, total: 1, at: AT } }]));

interface Case {
  name: string;
  route: string;
  store: Record<string, unknown>;
  long?: number;
}
const ab = lastOf('ab');
const ak2 = lastOf('ak2');
const CASES: Case[] = [
  { name: 'badge-ink', route: 'course/ab-u1/written', store: { 'qalam.badges.v1': badgesExcept('letters-ab-u1'), 'qalam.stats.v1': statsWith(0, 30, { shown: today }) } },
  { name: 'level', route: 'course/ab-u1/written', store: { 'qalam.badges.v1': badgesExcept(), 'qalam.stats.v1': statsWith(0, 30, { shown: today, backfill: 67, levelShown: 1 }) } },
  { name: 'streak-2', route: 'course/ab-u1/written', store: { 'qalam.badges.v1': badgesExcept(), 'qalam.stats.v1': statsWith(1, 5) } },
  { name: 'streak-14', route: 'course/ab-u1/written', store: { 'qalam.badges.v1': badgesExcept(), 'qalam.stats.v1': statsWith(13, 5) } },
  { name: 'streak-100', route: 'course/ab-u1/written', store: { 'qalam.badges.v1': badgesExcept(), 'qalam.stats.v1': statsWith(99, 5) }, long: 7200 },
  { name: 'unit', route: 'course/ak2-l1/together', store: { 'qalam.course.v1': almostWhole('ak2-l1', 'together'), 'qalam.badges.v1': badgesExcept(), 'qalam.stats.v1': statsWith(0, 30, { shown: today }) } },
  { name: 'module-ab', route: `course/${ab.id}/${ab.part}`, store: { 'qalam.course.v1': moduleBut('ab', ab.id, ab.part), 'qalam.badges.v1': badgesExcept('module-ab'), 'qalam.stats.v1': statsWith(0, 30, { shown: today }) }, long: 7200 },
  { name: 'module-ak2', route: `course/${ak2.id}/${ak2.part}`, store: { 'qalam.course.v1': moduleBut('ak2', ak2.id, ak2.part), 'qalam.badges.v1': badgesExcept('module-ak2'), 'qalam.stats.v1': statsWith(0, 30, { shown: today }) }, long: 7200 },
  { name: 'letters-all', route: 'course/ab-u8/written', store: { 'qalam.course.v1': written(['ab-u1', 'ab-u2', 'ab-u3', 'ab-u4', 'ab-u5', 'ab-u6', 'ab-u7']), 'qalam.badges.v1': badgesExcept('letters-ab-u8', 'letters-all'), 'qalam.stats.v1': statsWith(0, 30, { shown: today }) }, long: 7200 },
];

const heading = (page: Page) => page.evaluate(() => document.querySelector('.celebrate .cel-h')?.textContent ?? null);
const overlayKind = (page: Page) => page.evaluate(() => document.querySelector('.celebrate')?.className ?? null);
/** Confetti canvases seen in the first `ms` of an overlay, every 50 ms. */
const confettiDuring = (page: Page, ms: number) =>
  page.evaluate(
    (dur) =>
      new Promise<number>((done) => {
        const t0 = performance.now();
        let max = 0;
        const id = setInterval(() => {
          max = Math.max(max, document.querySelectorAll('canvas.confetti').length);
          if (performance.now() - t0 > dur) {
            clearInterval(id);
            done(max);
          }
        }, 50);
      }),
    ms,
  );

for (const [w, h] of [
  [1368, 912],
  [390, 844],
] as const) {
  for (const c of CASES) {
    test(`r2 overlay ${c.name} at ${w}x${h}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      const done = watch(page, `r2-cel-${c.name}-${w}`);
      await openWith(page, c.route, c.store);
      await skipToEnd(page);
      // Press the footer while the complete screen's confetti is falling (it starts at 950 ms).
      await page.waitForTimeout(1250);
      const confettiOnComplete = await page.locator('canvas.confetti').count();
      await page.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
      await expect(page.locator('.celebrate')).toHaveCount(1);
      const flush: unknown[] = [];
      for (let k = 0; k < 6 && (await page.locator('.celebrate').count()); k++) {
        const kind = await overlayKind(page);
        const name = await heading(page);
        const conf = await confettiDuring(page, 1500);
        await page.waitForTimeout(Math.max(0, (c.long ?? 3200) - 1500));
        if (k === 0) await shot(page, `r2-cel-${c.name}-${w}`);
        // A tap on the page away from the buttons (a pen tap on the first overlay, a mouse click after).
        if (k === 0) {
          const cdp = await penSession(page);
          await penDrag(cdp, [8, Math.round(h / 2)], [9, Math.round(h / 2)], 2);
        } else await page.mouse.click(8, Math.round(h / 2));
        const fTap = await focusDesc(page);
        // Tab from the body goes into the dialog, Shift+Tab back to the last button: then tap again.
        await page.keyboard.press('Tab');
        const fTab = await focusDesc(page);
        await page.mouse.click(8, Math.round(h / 2));
        await page.keyboard.press('Escape');
        await page.waitForTimeout(300);
        const nextName = await heading(page);
        const advanced = nextName !== name || !(await page.locator('.celebrate').count());
        flush.push({ k, kind, name, confettiMax: conf, fTap, fTab, escapeAfterTap: advanced, next: nextName });
      }
      await page.waitForTimeout(400);
      const r2 = await r2Log(page);
      log({ t: 'r2-cel', w, name: c.name, confettiOnComplete, flush, r2, url: page.url().replace(/^.*#/, '#'), focusAfter: await focusDesc(page) });
      expect(done()).toEqual([]);
    });
  }

  test(`r2 confetti: footer pressed at once, and Enter at 1200 ms, at ${w}x${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    const out: unknown[] = [];
    for (const how of ['click-0', 'click-400', 'enter-1200', 'click-2000']) {
      await openWith(page, 'course/ab-u1/written', { 'qalam.badges.v1': badgesExcept(), 'qalam.stats.v1': statsWith(0, 30, { shown: today, backfill: 67, levelShown: 1 }) });
      await skipToEnd(page);
      const ms = Number(how.split('-')[1]);
      await page.waitForTimeout(ms);
      if (how.startsWith('enter')) {
        await page.keyboard.press('Enter');
      } else await page.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
      await expect(page.locator('.celebrate')).toHaveCount(1);
      const kind = await overlayKind(page);
      const conf = await confettiDuring(page, 3000);
      out.push({ how, kind, confettiMax: conf });
    }
    // Not pressed: the complete screen still has its confetti.
    await openWith(page, 'course/ab-u1/written', { 'qalam.badges.v1': badgesExcept(), 'qalam.stats.v1': statsWith(0, 30, { shown: today }) });
    await skipToEnd(page);
    const own = await confettiDuring(page, 2000);
    log({ t: 'r2-confetti', w, out, ownConfettiWhenIdle: own });
  });
}
