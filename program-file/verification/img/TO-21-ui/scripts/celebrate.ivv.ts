import { expect, test, type Page } from '@playwright/test';
import { findLesson, MODULES, partsOf } from '../src/course';
import { gradedCount } from '../src/exercises/run';
import {
  AT,
  FAKE_SPEECH,
  SIZES,
  badgesExcept,
  daysAgo,
  focusDesc,
  log,
  moduleBut,
  openWith,
  running,
  sample,
  shot,
  sideways,
  skipToEnd,
  statsWith,
  watch,
} from './common';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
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
  shots: number[];
}

const ab = lastOf('ab');
const ak2 = lastOf('ak2');
const CASES: Case[] = [
  { name: 'badge-ink', route: 'course/ab-u1/written', store: { 'qalam.badges.v1': badgesExcept('letters-ab-u1'), 'qalam.stats.v1': statsWith(0, 30, { shown: today }) }, shots: [200, 560, 2500] },
  { name: 'level', route: 'course/ab-u1/written', store: { 'qalam.badges.v1': badgesExcept(), 'qalam.stats.v1': statsWith(0, 30, { shown: today, backfill: 67, levelShown: 1 }) }, shots: [300, 700, 2500] },
  { name: 'streak-2', route: 'course/ab-u1/written', store: { 'qalam.badges.v1': badgesExcept(), 'qalam.stats.v1': statsWith(1, 5) }, shots: [500, 1000, 2500] },
  { name: 'streak-14', route: 'course/ab-u1/written', store: { 'qalam.badges.v1': badgesExcept(), 'qalam.stats.v1': statsWith(13, 5) }, shots: [500, 1080, 3000] },
  { name: 'streak-100', route: 'course/ab-u1/written', store: { 'qalam.badges.v1': badgesExcept(), 'qalam.stats.v1': statsWith(99, 5) }, long: 7200, shots: [500, 1080, 7000] },
  { name: 'unit', route: 'course/ak2-l1/together', store: { 'qalam.course.v1': almostWhole('ak2-l1', 'together'), 'qalam.badges.v1': badgesExcept(), 'qalam.stats.v1': statsWith(0, 30, { shown: today }) }, shots: [700, 1450, 3200] },
  { name: 'module-ab', route: `course/${ab.id}/${ab.part}`, store: { 'qalam.course.v1': moduleBut('ab', ab.id, ab.part), 'qalam.badges.v1': badgesExcept('module-ab'), 'qalam.stats.v1': statsWith(0, 30, { shown: today }) }, long: 7200, shots: [200, 900, 7000] },
  { name: 'module-ak2', route: `course/${ak2.id}/${ak2.part}`, store: { 'qalam.course.v1': moduleBut('ak2', ak2.id, ak2.part), 'qalam.badges.v1': badgesExcept('module-ak2'), 'qalam.stats.v1': statsWith(0, 30, { shown: today }) }, long: 7200, shots: [200, 900, 7000] },
  { name: 'letters-all', route: 'course/ab-u8/written', store: { 'qalam.course.v1': written(['ab-u1', 'ab-u2', 'ab-u3', 'ab-u4', 'ab-u5', 'ab-u6', 'ab-u7']), 'qalam.badges.v1': badgesExcept('letters-ab-u8', 'letters-all'), 'qalam.stats.v1': statsWith(0, 30, { shown: today }) }, long: 7200, shots: [300, 1200, 7000] },
];

async function overlayInfo(page: Page) {
  return page.evaluate(() => {
    const d = document.querySelector('.celebrate');
    if (!d) return null;
    const r = (s: string) => {
      const b = d.querySelector(s)?.getBoundingClientRect();
      return b ? [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)] : null;
    };
    const rays = d.querySelector('.cel-rays');
    return {
      cls: d.className,
      role: d.getAttribute('role'),
      modal: d.getAttribute('aria-modal'),
      label: document.getElementById(d.getAttribute('aria-labelledby') ?? '')?.textContent,
      text: (d as HTMLElement).innerText.replace(/\s+/g, ' '),
      inert: document.getElementById('app-screen')?.hasAttribute('inert'),
      stage: r('.cel-stage'),
      actions: r('.cel-actions'),
      body: r('.cel-body'),
      raysTransform: rays ? getComputedStyle(rays).transform : null,
      raysAnims: rays ? rays.getAnimations().map((a) => `${(a as CSSAnimation).animationName}:${a.playState}:${(a.effect as KeyframeEffect).getTiming().iterations}`) : null,
      canvas: document.querySelectorAll('canvas.confetti').length,
      vh: innerHeight,
      scrollH: (d as HTMLElement).scrollHeight,
      clientH: (d as HTMLElement).clientHeight,
    };
  });
}

for (const [w, h] of SIZES) {
  for (const c of CASES) {
    test(`overlay ${c.name} at ${w}x${h}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      const done = watch(page, `cel-${c.name}-${w}`);
      await openWith(page, c.route, c.store);
      await skipToEnd(page);
      await expect(page.locator('.celebrate')).toHaveCount(0);
      await page.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
      await expect(page.locator('.celebrate')).toHaveCount(1);
      let k = 0;
      const flush: unknown[] = [];
      while ((await page.locator('.celebrate').count()) && k < 4) {
        const t0 = Date.now();
        const dur = c.long ?? 3200;
        const s = sample(page, dur);
        for (const t of c.shots) {
          await page.waitForTimeout(Math.max(0, t - (Date.now() - t0)));
          await shot(page, `cel-${c.name}-${k}-${t}-${w}`);
        }
        const res = await s;
        const info = await overlayInfo(page);
        const focus0 = await focusDesc(page);
        await page.keyboard.press('Tab');
        const f1 = await focusDesc(page);
        await page.keyboard.press('Tab');
        const f2 = await focusDesc(page);
        await page.keyboard.press('Shift+Tab');
        const f3 = await focusDesc(page);
        // Click on the page outside any button, then Escape: does it still close?
        await page.mouse.click(8, Math.round(h / 2));
        const fClick = await focusDesc(page);
        const before = await page.locator('.celebrate .cel-h').textContent();
        await page.keyboard.press('Escape');
        await page.waitForTimeout(250);
        const stillSame = (await page.locator('.celebrate').count()) > 0 && (await page.locator('.celebrate .cel-h').textContent()) === before;
        if (stillSame) {
          // Escape did nothing: put focus back in the dialog and try again.
          await page.locator('.celebrate .cel-h').focus();
          await page.keyboard.press('Escape');
          await page.waitForTimeout(250);
        }
        const run = await running(page);
        flush.push({ k, res, info, focus0, f1, f2, f3, fClick, escAfterClickWorked: !stillSame, runningAfter: run });
        k++;
      }
      await page.waitForTimeout(300);
      log({ t: 'cel', w, name: c.name, flush, after: { url: page.url().replace(/^.*#/, '#'), focus: await focusDesc(page), inert: await page.evaluate(() => document.getElementById('app-screen')?.hasAttribute('inert')), sideways: await sideways(page) } });
      expect(done()).toEqual([]);
    });
  }
}
