import { expect, test, type Page } from '@playwright/test';
import { findLesson, MODULES, partSet, partsOf } from '../src/course';
import { FAKE_SPEECH, badgesExcept, daysAgo, log, moduleBut, openWith, penSession, running, shot, skipToEnd, statsWith, watch, writeOnPad, penDrag } from './common';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
});

const today = daysAgo(0);
const lastOf = (m: string) => {
  const lesson = MODULES.find((x) => x.id === m)!.lessons.at(-1)!;
  return { id: lesson.id, part: partsOf(lesson).filter((p) => p.id !== 'compose').at(-1)!.id };
};
const ak2 = lastOf('ak2');

/** Running animations, confetti canvases and the burst pieces shown, 100 ms after `t0`. */
async function at100(page: Page, label: string, mode: string, w: number) {
  await page.waitForTimeout(100);
  const r = await running(page);
  const st = await page.evaluate(() => {
    const vis = (s: string) =>
      [...document.querySelectorAll(s)].filter((e) => {
        const cs = getComputedStyle(e);
        const b = e.getBoundingClientRect();
        return cs.display !== 'none' && parseFloat(cs.opacity) > 0.02 && b.width > 0.5;
      }).length;
    const rays = document.querySelector('.cel-rays');
    return {
      canvas: document.querySelectorAll('canvas.confetti').length,
      splat: vis('.cel-splat'),
      dots: vis('.cel-dots i'),
      shine: document.querySelector('.cel-shine') ? getComputedStyle(document.querySelector('.cel-shine')!, '::before').left : null,
      fan: vis('.fan-burst i'),
      chip: vis('.chip-dot, .chip-ring'),
      rays: rays ? `${getComputedStyle(rays).opacity}/${getComputedStyle(rays).transform}` : null,
      ring: vis('.ms-ring i'),
      wreath: vis('.wreath b'),
      unitNodes: [...document.querySelectorAll('.unit-row li')].map((e) => getComputedStyle(e).backgroundColor).filter((c) => c !== 'rgb(46, 125, 79)').length,
      seal: document.querySelector('.cel-seal') ? getComputedStyle(document.querySelector('.cel-seal')!).transform : null,
      odo: document.querySelector('.odo-new') ? getComputedStyle(document.querySelector('.odo-new')!).transform : null,
      tiles: [...document.querySelectorAll('.tile-stat-value [aria-hidden]')].map((e) => e.textContent),
      goalFill: document.querySelector('.done .goal-fill') ? getComputedStyle(document.querySelector('.done .goal-fill')!).width : null,
      drawer: document.querySelector('.goal-drawer') ? getComputedStyle(document.querySelector('.goal-drawer')!).clipPath : null,
      pop: vis('.xp-pop'),
      word: document.querySelector('.done-word') ? getComputedStyle(document.querySelector('.done-word')!).clipPath : null,
    };
  });
  log({ t: 'rm', mode, w, label, running: r, st });
  await shot(page, `rm-${mode}-${label}-${w}`);
  return r;
}

for (const mode of ['os', 'setting'] as const) {
  for (const [w, h] of [
    [1368, 912],
    [390, 844],
  ] as const) {
    test(`reduced motion (${mode}) at ${w}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      if (mode === 'os') await page.emulateMedia({ reducedMotion: 'reduce' });
      const set = mode === 'setting' ? { 'qalam.settings.v1': { motion: 'reduced' } } : {};
      const done = watch(page, `rm-${mode}-${w}`);
      const bad: string[] = [];
      const chk = (label: string, r: string[]) => r.length && bad.push(`${label}: ${r.join(',')}`);

      // XP pop and drawer, crossing the goal
      await openWith(page, 'course/ab-u1/written', { ...set, 'qalam.badges.v1': badgesExcept(), 'qalam.stats.v1': statsWith(0, 58, { shown: today }) });
      if (mode === 'setting') expect(await page.evaluate(() => document.documentElement.classList.contains('reduce-motion'))).toBe(true);
      const c = await penSession(page);
      const prompt = await page.locator('.ex-write .ex-sub').textContent();
      const item = partSet(findLesson('ab-u1')!.lesson, 'written').exercises.find((e) => e.kind === 'write' && e.prompt === prompt);
      if (item?.kind === 'write') await writeOnPad(page, c, item.text);
      await page.getByRole('button', { name: 'Check', exact: true }).click();
      await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
      chk('xp', await at100(page, 'xp', mode, w));
      await page.waitForTimeout(2600);
      log({ t: 'rm-xp-later', mode, w, drawer: await page.locator('.goal-drawer').count(), pop: await page.locator('.xp-pop').count() });

      // Wrong answer slip
      await page.locator('.checkbar').getByRole('button', { name: 'Continue' }).click();
      const b = (await page.locator('.pad').boundingBox())!;
      await penDrag(c, [b.x + b.width * 0.45, b.y + b.height * 0.5], [b.x + b.width * 0.55, b.y + b.height * 0.52]);
      await page.getByRole('button', { name: 'Check', exact: true }).click();
      await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'wrong');
      chk('slip', await at100(page, 'slip', mode, w));

      // Complete screen crossing the goal
      await openWith(page, 'course/ab-u1/written', { ...set, 'qalam.badges.v1': badgesExcept('letters-ab-u1'), 'qalam.stats.v1': statsWith(99, 5) });
      await skipToEnd(page);
      chk('complete', await at100(page, 'complete', mode, w));
      // Overlays: streak 100 (rays), then the badge
      await page.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
      await expect(page.locator('.cel-streak')).toBeVisible();
      chk('streak100', await at100(page, 'streak100', mode, w));
      await page.keyboard.press('Escape');
      await expect(page.locator('.cel-badge')).toBeVisible();
      chk('badge', await at100(page, 'badge', mode, w));
      await page.keyboard.press('Escape');
      // Path node done on the Course tab
      await page.goto(page.url().replace(/#.*$/, '#/'));
      await page.waitForSelector('.is-just-done', { timeout: 3000 }).catch(() => null);
      chk('path', await at100(page, 'path', mode, w));

      // Level up
      await openWith(page, 'course/ab-u1/written', { ...set, 'qalam.badges.v1': badgesExcept(), 'qalam.stats.v1': statsWith(0, 30, { shown: today, backfill: 67, levelShown: 1 }) });
      await skipToEnd(page);
      await page.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
      await expect(page.locator('.cel-level')).toBeVisible();
      chk('level', await at100(page, 'level', mode, w));
      await page.keyboard.press('Escape');

      // Unit and module (illuminated)
      await openWith(page, `course/${ak2.id}/${ak2.part}`, { ...set, 'qalam.course.v1': moduleBut('ak2', ak2.id, ak2.part), 'qalam.badges.v1': badgesExcept('module-ak2'), 'qalam.stats.v1': statsWith(0, 30, { shown: today }) });
      await skipToEnd(page);
      await page.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
      await expect(page.locator('.cel-badge')).toBeVisible();
      chk('module-ak2', await at100(page, 'module-ak2', mode, w));
      await page.keyboard.press('Escape');

      // All 28 letters
      const wr = Object.fromEntries(['ab-u1', 'ab-u2', 'ab-u3', 'ab-u4', 'ab-u5', 'ab-u6', 'ab-u7'].map((id) => [id, { written: { best: 1, total: 1, at: '2026-12-01T10:00:00.000Z' } }]));
      await openWith(page, 'course/ab-u8/written', { ...set, 'qalam.course.v1': wr, 'qalam.badges.v1': badgesExcept('letters-ab-u8', 'letters-all'), 'qalam.stats.v1': statsWith(0, 30, { shown: today }) });
      await skipToEnd(page);
      await page.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
      await page.keyboard.press('Escape');
      await expect(page.locator('.has-wreath')).toBeVisible();
      chk('wreath', await at100(page, 'wreath', mode, w));
      await page.keyboard.press('Escape');

      // Keep writing: streak toast and float
      await openWith(page, 'keep', { ...set, 'qalam.course.v1': { 'ab-u2': { 'words-1': { best: 10, total: 12, at: '2026-12-01T10:00:00.000Z' } } }, 'qalam.badges.v1': badgesExcept(), 'qalam.stats.v1': statsWith(1, 5) });
      for (let g = 0; g < 6 && !(await page.locator('.ex-write').count()); g++) await page.locator('.checkbar .btn-primary').click();
      const text = (await page.locator('.runner-main').getAttribute('data-text'))!;
      const words = text.split(' ');
      for (const wd of words) {
        await writeOnPad(page, c, wd);
        await page.getByRole('button', { name: words.length > 1 ? 'Check word' : 'Check', exact: true }).click();
      }
      chk('keep', await at100(page, 'keep', mode, w));
      log({ t: 'rm-keep', mode, w, toast: await page.locator('.toast').allTextContents(), state: await page.locator('.checkbar').getAttribute('data-state') });
      log({ t: 'rm-bad', mode, w, bad });
      expect(done()).toEqual([]);
    });
  }
}
