import { expect, test } from '@playwright/test';
import { findLesson, partSet } from '../src/course';
import { FAKE_SPEECH, badgesExcept, daysAgo, focusDesc, log, openWith, penDrag, penSession, sample, shot, sideways, skipToEnd, statsWith, watch, writeOnPad } from './common';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
});
const today = daysAgo(0);

for (const [w, h] of [
  [1368, 912],
  [390, 844],
] as const) {
  test(`path node done, Enter on the complete screen, combo burst depth at ${w}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    const done = watch(page, `final-${w}`);
    // Enter on the complete screen runs the primary (focus is on the heading).
    await openWith(page, 'course/ab-u1/written', { 'qalam.badges.v1': badgesExcept(), 'qalam.stats.v1': statsWith(0, 30, { shown: today }) });
    await skipToEnd(page);
    const f0 = await focusDesc(page);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(300);
    log({ t: 'enter-primary', w, focusBefore: f0, url: page.url().replace(/^.*#/, '#') });
    // Path node done on the Course tab.
    await page.goto(page.url().replace(/#.*$/, '#/'));
    const s = sample(page, 1600);
    await page.waitForTimeout(380);
    await shot(page, `path-node-done-${w}`);
    const res = await s;
    log({ t: 'path-done', w, res, justDone: await page.locator('.is-just-done').count(), focus: await focusDesc(page), sideways: await sideways(page) });

    // Five right in a row in a lesson: where the chip's burst goes relative to the pad.
    await openWith(page, 'course/ab-u1/written', { 'qalam.badges.v1': badgesExcept(), 'qalam.stats.v1': statsWith(0, 30, { shown: today }) });
    const c = await penSession(page);
    const set = partSet(findLesson('ab-u1')!.lesson, 'written');
    let n = 0;
    for (let g = 0; g < 12 && n < 5; g++) {
      if (await page.locator('.ex-intro').count()) {
        await page.locator('.checkbar .btn-primary').click();
        continue;
      }
      const prompt = await page.locator('.ex-write .ex-sub').textContent();
      const ex = set.exercises.find((e) => e.kind === 'write' && e.prompt === prompt);
      if (ex?.kind !== 'write') throw new Error('no item');
      await writeOnPad(page, c, ex.text);
      const btn = page.getByRole('button', { name: 'Check', exact: true });
      if (await btn.isDisabled()) {
        const b = (await page.locator('.pad').boundingBox())!;
        await penDrag(c, [b.x + b.width / 2, b.y + b.height * 0.25], [b.x + b.width / 2, b.y + b.height * 0.72], 20);
      }
      await btn.click({ timeout: 10000 });
      n++;
      if (n === 5) {
        const depth = await page.evaluate(
          () =>
            new Promise((done) => {
              const t0 = performance.now();
              let max = -1e9;
              let at = 0;
              const id = setInterval(() => {
                const pad = document.querySelector('.pad')!.getBoundingClientRect();
                for (const e of document.querySelectorAll('.xp-pop, .combo-burst i')) {
                  const r = e.getBoundingClientRect();
                  if (r.width < 0.5 || parseFloat(getComputedStyle(e).opacity) < 0.02) continue;
                  if (r.bottom - pad.top > max) {
                    max = r.bottom - pad.top;
                    at = performance.now() - t0;
                  }
                }
                if (performance.now() - t0 > 700) {
                  clearInterval(id);
                  done({ maxIntoPad: Math.round(max * 10) / 10, at: Math.round(at) });
                }
              }, 16);
            }),
        );
        await shot(page, `combo5-lesson-${w}`);
        log({ t: 'combo-depth', w, depth });
      }
      await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
      await page.locator('.checkbar').getByRole('button', { name: 'Continue' }).click();
    }
    expect(done()).toEqual([]);
  });
}
