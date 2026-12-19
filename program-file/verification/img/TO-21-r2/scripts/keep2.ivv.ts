import { expect, test, type Page } from '@playwright/test';
import { AT, FAKE_SPEECH, R2_SAMPLER, badgesExcept, log, openWith, penSession, r2Log, shot, statsWith, watch, whole, writeOnPad } from './common';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
  await page.addInitScript(R2_SAMPLER);
});

const arm = (page: Page, ms: number) =>
  page.evaluate((dur) => {
    const w = window as unknown as { __k: unknown[] };
    w.__k = [];
    const t0 = performance.now();
    const box = (s: string) => {
      const e = document.querySelector(s) as HTMLElement | null;
      if (!e || getComputedStyle(e).display === 'none') return null;
      const r = e.getBoundingClientRect();
      if (r.width < 0.5) return null;
      return { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), op: Number(getComputedStyle(e).opacity).toFixed(2), vis: getComputedStyle(e).visibility };
    };
    const step = () => {
      const t = performance.now() - t0;
      w.__k.push({
        t: Math.round(t),
        float: box('.keep-xp .xp-float'),
        counter: box('.keep-xp'),
        chip: box('.keep-top .combo'),
        drawer: box('.goal-drawer'),
        label: box('.goal-drawer .drawer-label'),
        num: box('.goal-drawer .drawer-num'),
        toast: box('.toast'),
        head: box('.runner-main .write-head') ?? box('.runner-main .ex-title'),
        title: box('.runner-main .ex-title'),
        pad: box('.pad'),
        top: box('.keep-top'),
      });
      if (t < dur) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, ms);
const frames = (page: Page) => page.evaluate(() => (window as unknown as { __k: Record<string, { l: number; t: number; r: number; b: number; op: string; vis: string } | null | number>[] }).__k);
type B = { l: number; t: number; r: number; b: number; op: string; vis: string } | null;
const meet = (a: B, b: B) => !!a && !!b && a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;

for (const [w, h] of [
  [1368, 912],
  [1024, 768],
  [390, 844],
] as const) {
  test(`r2 Keep writing float, drawer, chip and toast at ${w}x${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    const done = watch(page, `r2-keep-${w}`);
    await openWith(page, 'practice', {
      'qalam.course.v1': { 'm1-l1': whole('m1-l1'), 'm1-l2': { written: { best: 1, total: 6, at: AT } } },
      'qalam.badges.v1': badgesExcept('keep'),
      'qalam.stats.v1': statsWith(1, 8),
    });
    await page.locator('.keep-card').getByRole('button', { name: 'Keep writing' }).click();
    await expect(page).toHaveURL(/#\/keep$/);
    const c = await penSession(page);
    let right = 0;
    const results: unknown[] = [];
    for (let g = 0; g < 16 && right < 5; g++) {
      if (await page.locator('.ex-intro').count()) {
        await page.getByRole('button', { name: 'Write it' }).click();
        continue;
      }
      const text = (await page.locator('.runner-main').getAttribute('data-text'))!;
      const words = text.split(' ');
      for (let i = 0; i < words.length; i++) {
        await writeOnPad(page, c, words[i]);
        const btn = page.getByRole('button', { name: words.length > 1 ? 'Check word' : 'Check', exact: true });
        if (await btn.isDisabled()) break;
        if (i === words.length - 1) await arm(page, 1400);
        await btn.click({ timeout: 10000 });
      }
      const state = await page.locator('.checkbar').getAttribute('data-state');
      await page.waitForTimeout(1500);
      if (state === 'correct') {
        const f = await frames(page);
        const fl = f.filter((x) => x.float) as Record<string, B>[];
        const dr = f.filter((x) => x.drawer && (x.drawer as { vis: string }).vis === 'visible') as Record<string, B>[];
        const toastF = f.filter((x) => x.toast) as Record<string, B>[];
        results.push({
          right: right + 1,
          floatTopMin: fl.length ? Math.min(...fl.map((x) => x.float!.t)) : null,
          floatBottomMax: fl.length ? Math.max(...fl.map((x) => x.float!.b)) : null,
          floatOverPad: fl.filter((x) => meet(x.float, x.pad) && Number(x.float!.op) > 0.02).length,
          floatOverTitle: fl.filter((x) => meet(x.float, x.title) && Number(x.float!.op) > 0.02).map((x) => `${x.t}ms op ${x.float!.op}`).slice(0, 3),
          floatOverCounter: fl.filter((x) => meet(x.float, x.counter) && Number(x.float!.op) > 0.02).length,
          counter: fl[0]?.counter ?? f[0]?.counter,
          float0: fl[0]?.float,
          drawerFrames: dr.length,
          drawerLeftMin: dr.length ? Math.min(...dr.map((x) => x.drawer!.l)) : null,
          drawerOverCounter: dr.filter((x) => meet(x.drawer, x.counter)).length,
          drawerOverChip: dr.filter((x) => meet(x.drawer, x.chip)).length,
          drawerW: dr.length ? dr.at(-1)!.drawer!.r - dr.at(-1)!.drawer!.l : null,
          drawerLabel: dr.some((x) => x.label),
          drawerNum: dr.some((x) => x.num),
          toast: toastF[0]?.toast ?? null,
          toastHead: toastF[0]?.head ?? null,
          toastOverHead: toastF.filter((x) => meet(x.toast, x.head) && Number(x.toast!.op) > 0.02).length,
          toastOverTitle: toastF.filter((x) => meet(x.toast, x.title) && Number(x.toast!.op) > 0.02).length,
          toastOverPad: toastF.filter((x) => meet(x.toast, x.pad) && Number(x.toast!.op) > 0.02).length,
          pad: f[0]?.pad,
          top: f[0]?.top,
        });
        if (right === 0) await shot(page, `r2-keep-first-${w}`);
        if (right === 4) await shot(page, `r2-keep-combo5-${w}`);
        right++;
      } else right = 0;
      const cont = page.locator('.checkbar').getByRole('button', { name: 'Continue' });
      if (await cont.count()) await cont.click();
      else await page.getByRole('button', { name: 'Skip', exact: true }).click();
    }
    // A toast shot at its first frames for the narrow width: the next streak toast comes from a milestone; take the first-answer one above.
    log({ t: 'r2-keep', w, results, r2: await r2Log(page) });
    expect(done()).toEqual([]);
  });
}
