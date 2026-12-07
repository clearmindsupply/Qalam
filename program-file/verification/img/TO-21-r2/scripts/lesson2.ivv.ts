import { expect, test, type Page } from '@playwright/test';
import { findLesson, partSet } from '../src/course';
import { FAKE_SPEECH, R2_SAMPLER, badgesExcept, daysAgo, log, openWith, penDrag, penSession, r2Log, shot, statsWith, watch, writeOnPad } from './common';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
  await page.addInitScript(R2_SAMPLER);
});

/** Every animation frame for `ms`: drawer state and chip-ring / chip-dot / xp-pop boxes against the pad. */
const arm = (page: Page, ms: number) =>
  page.evaluate((dur) => {
    const w = window as unknown as { __f: unknown[] };
    w.__f = [];
    const t0 = performance.now();
    const step = () => {
      const t = performance.now() - t0;
      const pad = document.querySelector('.pad')?.getBoundingClientRect();
      const dr = document.querySelector('.goal-drawer') as HTMLElement | null;
      const open = document.getAnimations().find((a) => (a as CSSAnimation).animationName === 'drawer-open');
      const face = dr ? [...dr.querySelectorAll('.goal-drawer-face > *')].map((e) => Number(getComputedStyle(e).opacity)) : [];
      const pill = document.querySelector('.runner-top .pill-goal, .stats-bar .pill-goal') as HTMLElement | null;
      const rings = [...document.querySelectorAll('.chip-ring, .chip-dot, .xp-pop')].map((e) => {
        const r = e.getBoundingClientRect();
        return { c: String((e as HTMLElement).className).split(' ')[0], top: r.top, bottom: r.bottom, left: r.left, right: r.right, op: Number(getComputedStyle(e).opacity) };
      });
      w.__f.push({
        t: Math.round(t),
        drawer: dr ? getComputedStyle(dr).visibility : 'none',
        drawerT: open ? Math.round(Number(open.currentTime)) : null,
        clip: dr ? getComputedStyle(dr).clipPath.slice(0, 40) : null,
        faceMax: face.length ? Math.max(...face) : null,
        pillVis: pill ? getComputedStyle(pill).visibility : null,
        padTop: pad ? pad.top : null,
        padL: pad?.left,
        padR: pad?.right,
        rings,
      });
      if (t < dur) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, ms);
const frames = (page: Page) => page.evaluate(() => (window as unknown as { __f: Record<string, unknown>[] }).__f);

for (const [w, h] of [
  [1368, 912],
  [390, 844],
] as const) {
  test(`r2 lesson: drawer before it opens, chip ring at 5 in a row, score ring at ${w}x${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    const done = watch(page, `r2-lesson-${w}`);
    await openWith(page, 'course/ab-u1/written', { 'qalam.badges.v1': badgesExcept(), 'qalam.stats.v1': statsWith(0, 58, { shown: daysAgo(0) }) });
    const c = await penSession(page);
    const set = partSet(findLesson('ab-u1')!.lesson, 'written');
    let n = 0;
    for (let guard = 0; guard < 20 && !(await page.locator('.done').count()); guard++) {
      if (await page.locator('.ex-intro').count()) {
        await page.locator('.checkbar .btn-primary').click();
        continue;
      }
      const prompt = await page.locator('.ex-write .ex-sub').textContent();
      const ex = set.exercises.find((e) => e.kind === 'write' && e.prompt === prompt);
      if (ex?.kind !== 'write') throw new Error(`no item for ${prompt}`);
      const words = ex.text.split(' ');
      for (let i = 0; i < words.length; i++) {
        await writeOnPad(page, c, words[i]);
        const btn = page.getByRole('button', { name: words.length > 1 ? 'Check word' : 'Check', exact: true });
        if (await btn.isDisabled()) {
          const b = (await page.locator('.pad').boundingBox())!;
          await penDrag(c, [b.x + b.width / 2, b.y + b.height * 0.25], [b.x + b.width / 2, b.y + b.height * 0.72], 20);
        }
        if (i === words.length - 1 && (n === 0 || n === 4)) await arm(page, n === 0 ? 1600 : 900);
        await btn.click({ timeout: 15000 });
      }
      const state = await page.locator('.checkbar').getAttribute('data-state');
      if (n === 0 || n === 4) {
        await page.waitForTimeout(n === 0 ? 1700 : 1000);
        const f = await frames(page);
        if (n === 0) {
          const before = f.filter((x) => x.drawerT !== null && (x.drawerT as number) < 175);
          const visBefore = before.filter((x) => x.drawer === 'visible');
          const visAt = f.filter((x) => x.drawer === 'visible').map((x) => x.drawerT);
          const blank = f.filter((x) => x.drawer === 'visible' && (x.faceMax as number) < 0.05).map((x) => x.drawerT);
          log({ t: 'r2-drawer', w, state, framesBeforeOpen: before.length, visibleBeforeOpen: visBefore.length, firstVisibleAt: visAt[0], blankFaceVisibleAt: blank, sample: f.slice(0, 6) });
        } else {
          let depth = -1e9;
          const hits: string[] = [];
          for (const x of f) {
            for (const r of x.rings as { c: string; top: number; bottom: number; left: number; right: number; op: number }[]) {
              if (x.padTop === null || r.op < 0.02) continue;
              const horiz = r.left < (x.padR as number) && (x.padL as number) < r.right;
              const d = r.bottom - (x.padTop as number);
              if (r.c === 'chip-ring') depth = Math.max(depth, d);
              if (horiz && d > 0) hits.push(`${r.c} ${d.toFixed(1)}px at ${x.t}ms`);
            }
          }
          const ringTimes = f.filter((x) => (x.rings as { c: string; op: number }[]).some((r) => r.c === 'chip-ring' && r.op > 0.02)).map((x) => x.t);
          log({ t: 'r2-chip', w, state, combo: await page.locator('.xp-pop .combo').allTextContents(), ringClosestToPad: Math.round(depth * 10) / 10, overlaps: hits, ringVisibleFrom: ringTimes[0], ringVisibleTo: ringTimes.at(-1), frames: f.length });
          await shot(page, `r2-combo5-${w}`);
        }
      }
      // Score ring: the number against the ring, as shown and with "100".
      if (state === 'correct' && (await page.locator('.score-ring').count())) {
        const ring = await page.evaluate(() => {
          const r = document.querySelector('.score-ring') as HTMLElement;
          const s = r.querySelector('span') as HTMLElement;
          const box = r.getBoundingClientRect();
          const measure = () => {
            const b = s.getBoundingClientRect();
            const range = document.createRange();
            range.selectNodeContents(s);
            const tb = range.getBoundingClientRect();
            return { text: s.textContent, font: getComputedStyle(s).fontSize, textW: Math.round(tb.width * 10) / 10, textL: Math.round((tb.left - box.left) * 10) / 10, textR: Math.round((box.right - tb.right) * 10) / 10, spanW: Math.round(b.width * 10) / 10 };
          };
          const shown = measure();
          const old = s.textContent;
          s.textContent = '100';
          const hundred = measure();
          s.textContent = old;
          const svg = r.querySelector('svg circle');
          return { ring: Math.round(box.width), stroke: svg ? getComputedStyle(svg).strokeWidth : null, shown, hundred };
        });
        if (n === 0 || w === 390) log({ t: 'r2-score-ring', w, n, ring });
        if (n === 1 && w === 390) await page.locator('.score-ring').screenshot({ path: `/tmp/ivv-r2/shots/r2-score-ring-${w}.png` });
      }
      n++;
      await page.locator('.checkbar').getByRole('button', { name: 'Continue' }).click();
    }
    await expect(page.locator('.done')).toBeVisible();
    log({ t: 'r2-lesson-sampler', w, r2: await r2Log(page) });
    expect(done()).toEqual([]);
  });
}
