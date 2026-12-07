import { expect, test, type Page } from '@playwright/test';
import { contrastAudit } from './audit';
import { AT, FAKE_SPEECH, SIZES, badgesExcept, focusDesc, log, openWith, penSession, sample, shot, sideways, statsWith, watch, whole, writeOnPad } from './common';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
});

const topBar = (page: Page) =>
  page.evaluate(() => {
    const t = document.querySelector('.keep-top');
    if (!t) return null;
    const r = t.getBoundingClientRect();
    const kids = [...t.children].map((c) => {
      const b = c.getBoundingClientRect();
      const vis = getComputedStyle(c).display !== 'none' && b.width > 0;
      return vis ? `${String(c.className).split(' ')[0] || c.tagName}:${Math.round(b.left)}-${Math.round(b.right)}` : `${String(c.className).split(' ')[0]}:hidden`;
    });
    return { box: [Math.round(r.left), Math.round(r.right)], scrollW: (t as HTMLElement).scrollWidth, clientW: (t as HTMLElement).clientWidth, kids };
  });

for (const [w, h] of SIZES) {
  test(`Keep writing past 20 items at ${w}x${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    const done = watch(page, `keep-${w}`);
    await openWith(page, 'practice', {
      'qalam.course.v1': { 'm1-l1': whole('m1-l1'), 'm1-l2': { written: { best: 1, total: 6, at: AT } } },
      'qalam.badges.v1': badgesExcept('keep'),
      'qalam.stats.v1': statsWith(1, 8),
    });
    await page.locator('.keep-card').getByRole('button', { name: 'Keep writing' }).click();
    await expect(page).toHaveURL(/#\/keep$/);
    const c = await penSession(page);
    // Right answers until a run of 5 (combo chip and its burst), the first one with the streak toast.
    let right = 0;
    for (let g = 0; g < 14 && right < 5; g++) {
      if (await page.locator('.ex-intro').count()) {
        await page.getByRole('button', { name: 'Write it' }).click();
        continue;
      }
      const text = (await page.locator('.runner-main').getAttribute('data-text'))!;
      const words = text.split(' ');
      for (const wd of words) {
        await writeOnPad(page, c, wd);
        const btn = page.getByRole('button', { name: words.length > 1 ? 'Check word' : 'Check', exact: true });
        if (await btn.isDisabled()) break;
        await btn.click({ timeout: 10000 });
      }
      const state = await page.locator('.checkbar').getAttribute('data-state');
      if (right === 0) {
        const fl = await page.evaluate(
          () =>
            new Promise((done) => {
              const out: unknown[] = [];
              const t0 = performance.now();
              const r = (s: string) => {
                const e = document.querySelector(s);
                if (!e) return null;
                const b = e.getBoundingClientRect();
                return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom), Number(getComputedStyle(e).opacity).toFixed(2)];
              };
              const id = setInterval(() => {
                out.push({ t: Math.round(performance.now() - t0), xp: r('.keep-xp'), float: r('.keep-xp .xp-float'), drawer: r('.goal-drawer'), clip: document.querySelector('.goal-drawer') ? getComputedStyle(document.querySelector('.goal-drawer')!).clipPath : null });
                if (performance.now() - t0 > 900) {
                  clearInterval(id);
                  done(out);
                }
              }, 50);
            }),
        );
        log({ t: 'keep-float', w, fl });
      }
      const s = sample(page, right === 0 || right === 4 ? 2800 : 600);
      if (right === 0) {
        await page.waitForTimeout(350);
        await shot(page, `keep-toast-float-${w}`);
        log({ t: 'keep-first', w, state, toast: await page.locator('.toast').allTextContents(), toastBox: (await page.locator('.toast').count()) ? await page.locator('.toast').boundingBox() : null, pad: await page.locator('.pad').boundingBox(), top: await topBar(page) });
      }
      if (right === 4) {
        await page.waitForTimeout(150);
        await shot(page, `keep-combo5-${w}`);
      }
      const res = await s;
      log({ t: 'keep-right', w, right, state, res, detail: await page.locator('.checkbar .result-detail').allTextContents(), focus: await focusDesc(page) });
      if (state === 'correct') right++;
      else right = 0;
      const cont = page.locator('.checkbar').getByRole('button', { name: 'Continue' });
      if (await cont.count()) await cont.click();
      else await page.getByRole('button', { name: 'Skip', exact: true }).click();
    }
    // Then skip past 20 items, watching the toasts and the top bar.
    let written = 0;
    const toasts: string[] = [];
    for (let g = 0; g < 40 && written < 24; g++) {
      if (await page.locator('.ex-intro').count()) {
        await page.getByRole('button', { name: 'Write it' }).click();
        continue;
      }
      await page.getByRole('button', { name: 'Skip', exact: true }).click();
      written++;
      const t = await page.locator('.toast').allTextContents();
      if (t.length) {
        toasts.push(`${written}:${t.join('|')}`);
        if (!toasts.some((x) => x.startsWith('shot'))) {
          await shot(page, `keep-toast-milestone-${w}`);
          const tb = await page.locator('.toast').boundingBox();
          const pb = await page.locator('.pad').boundingBox();
          toasts.push(`shot toast ${JSON.stringify(tb)} pad ${JSON.stringify(pb)}`);
        }
      }
    }
    log({ t: 'keep-skip', w, toasts, sideways: await sideways(page), top: await topBar(page) });
    await shot(page, `keep-session-${w}`);
    await page.getByRole('button', { name: 'Finish' }).click();
    await expect(page.locator('.done')).toBeVisible();
    await page.waitForTimeout(3000);
    log({ t: 'keep-summary', w, focus: await focusDesc(page), title: await page.locator('.done-title').textContent(), tiles: await page.locator('.tile-stat').allInnerTexts(), missed: await page.locator('.keep-missed li').count(), sideways: await sideways(page) });
    await shot(page, `keep-summary-${w}`);
    await page.screenshot({ path: `/tmp/ivv-ui/shots/keep-summary-full-${w}.png`, fullPage: true });
    if (w === 1368) log({ t: 'contrast', w, ...(await contrastAudit(page, 'keep-summary')) });
    await page.getByRole('button', { name: 'Keep going' }).click();
    await page.waitForTimeout(300);
    const ovGoing = (await page.locator('.celebrate').count()) ? await page.locator('.cel-h').textContent() : null;
    const focusGoing = await focusDesc(page);
    for (let i = 0; i < 4 && (await page.locator('.celebrate').count()); i++) await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    log({ t: 'keep-going', w, overlay: ovGoing, focusOnOverlay: focusGoing, focusAfter: await focusDesc(page) });
    await expect(page.locator('.ex-write, .ex-intro')).toBeVisible();
    await page.getByRole('button', { name: 'Finish' }).click();
    await page.locator('.done-foot').getByRole('button', { name: 'Done' }).click();
    // The Keep writing badge overlay waits for the summary.
    const ov = await page.locator('.celebrate').count();
    log({ t: 'keep-done', w, overlay: ov, label: ov ? await page.locator('.cel-h').textContent() : null });
    for (let i = 0; i < 4 && (await page.locator('.celebrate').count()); i++) await page.keyboard.press('Escape');
    await expect(page).toHaveURL(/#\/practice$/);
    expect(done()).toEqual([]);
  });
}
