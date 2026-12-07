import { expect, test } from '@playwright/test';
import { AT, FAKE_SPEECH, badgesExcept, log, openWith, penSession, statsWith, whole, writeOnPad } from './common';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
});

for (const [w, h] of [
  [390, 844],
  [760, 900],
] as const) {
  test(`r2 Keep writing streak toast against the pad at ${w}x${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await openWith(page, 'practice', {
      'qalam.course.v1': { 'm1-l1': whole('m1-l1'), 'm1-l2': { written: { best: 1, total: 6, at: AT } } },
      'qalam.badges.v1': badgesExcept('keep'),
      'qalam.stats.v1': statsWith(1, 8),
    });
    await page.locator('.keep-card').getByRole('button', { name: 'Keep writing' }).click();
    const c = await penSession(page);
    const out: unknown[] = [];
    for (let g = 0; g < 12 && !out.length; g++) {
      if (await page.locator('.ex-intro').count()) {
        await page.getByRole('button', { name: 'Write it' }).click();
        continue;
      }
      const text = (await page.locator('.runner-main').getAttribute('data-text'))!;
      const words = text.split(' ');
      for (const wd of words) {
        await writeOnPad(page, c, wd);
        await page.getByRole('button', { name: words.length > 1 ? 'Check word' : 'Check', exact: true }).click({ timeout: 10000 });
      }
      if ((await page.locator('.checkbar').getAttribute('data-state')) !== 'correct' || !(await page.locator('.toast').count())) {
        const cont = page.locator('.checkbar').getByRole('button', { name: 'Continue' });
        if (await cont.count()) await cont.click();
        continue;
      }
      await page.waitForTimeout(400);
      const probe = () =>
        page.evaluate(() => {
          const t = document.querySelector('.toast') as HTMLElement | null;
          const p = document.querySelector('.pad') as HTMLElement | null;
          const hd = document.querySelector('.runner-main .write-head, .runner-main .intro-head, .runner-main .ex-title') as HTMLElement | null;
          if (!t || !p) return { toast: !!t, pad: !!p };
          const tr = t.getBoundingClientRect(),
            pr = p.getBoundingClientRect();
          const x = tr.left + tr.width / 2,
            y = (Math.max(tr.top, pr.top) + Math.min(tr.bottom, pr.bottom)) / 2;
          const hit = document.elementFromPoint(x, y) as HTMLElement | null;
          return {
            text: t.textContent,
            toast: [Math.round(tr.left), Math.round(tr.top), Math.round(tr.right), Math.round(tr.bottom)],
            pad: [Math.round(pr.left), Math.round(pr.top), Math.round(pr.right), Math.round(pr.bottom)],
            head: hd ? Math.round(hd.getBoundingClientRect().bottom) : null,
            overlapPx: Math.round(Math.min(tr.bottom, pr.bottom) - Math.max(tr.top, pr.top)),
            pointerEvents: getComputedStyle(t).pointerEvents,
            hitAtOverlap: hit ? (hit.closest('.toast') ? 'toast' : hit.closest('.pad') ? 'pad' : String(hit.className)) : null,
          };
        });
      const atResult = await probe();
      await page.screenshot({ path: `/tmp/ivv-r2/shots/r2-keep-toast-result-${w}.png` });
      await page.locator('.checkbar').getByRole('button', { name: 'Continue' }).click();
      await page.waitForTimeout(250);
      const nextItem = await probe();
      await page.screenshot({ path: `/tmp/ivv-r2/shots/r2-keep-toast-next-${w}.png` });
      out.push({ atResult, nextItem });
    }
    log({ t: 'r2-toast', w, out });
    expect(out.length).toBe(1);
  });
}
