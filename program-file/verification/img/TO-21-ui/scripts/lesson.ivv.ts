import { expect, test, type Page } from '@playwright/test';
import { findLesson, partSet } from '../src/course';
import { VOCAB } from '../src/course/vocab';
import {
  FAKE_SPEECH,
  SIZES,
  badgesExcept,
  daysAgo,
  focusDesc,
  log,
  openWith,
  penDrag,
  penSession,
  sample,
  shot,
  sideways,
  skipToEnd,
  statsWith,
  watch,
  writeOnPad,
} from './common';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
});

const byVoc = (voc: string) => Object.values(VOCAB).find((e) => e.voc === voc)!;
const byEn = (en: string) => Object.values(VOCAB).find((e) => e.en === en)!;
const exact = (t: string) => new RegExp(`^${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);
const option = (page: Page, text: string) => page.locator('.choose-opt', { has: page.locator('.choose-text', { hasText: exact(text) }) });

async function rightAnswer(page: Page): Promise<string> {
  const title = (await page.locator('.ex-choose .ex-title').textContent())!;
  if (title === 'What does this word mean?') return byVoc((await page.locator('.choose-prompt-ar').textContent())!).en;
  if (title.startsWith('Which word means')) return byEn((await page.locator('.choose-prompt-en').textContent())!).voc;
  await page.locator('.choose-prompt .is-big').click();
  const sp = await page.evaluate(() => (window as unknown as { __spoken: { text: string }[] }).__spoken);
  return sp.at(-1)!.text;
}
async function toChoose(page: Page) {
  for (let guard = 0; guard < 60; guard++) {
    if (await page.locator('.ex-intro').count()) await page.locator('.checkbar .btn-primary').click();
    else if (await page.locator('.ex-choose').count()) return;
    else await page.locator('.checkbar').getByRole('button', { name: 'Skip', exact: true }).click();
  }
  throw new Error('no choose item');
}
async function toPen(page: Page) {
  for (let guard = 0; guard < 60; guard++) {
    if (await page.locator('.ex-intro').count()) await page.locator('.checkbar .btn-primary').click();
    else if ((await page.locator('.ex-write').count()) && !(await page.locator('.answer-line').count())) return;
    else await page.locator('.checkbar').getByRole('button', { name: 'Skip', exact: true }).click();
  }
  throw new Error('no pen item');
}
async function scribble(page: Page, c: Awaited<ReturnType<typeof penSession>>) {
  const b = (await page.locator('.pad').boundingBox())!;
  await penDrag(c, [b.x + b.width * 0.45, b.y + b.height * 0.5], [b.x + b.width * 0.55, b.y + b.height * 0.52]);
}
/** Visible pad: the pad box cut by its scroller and the CheckBar's top. */
const visiblePad = (page: Page) =>
  page.evaluate(() => {
    const pad = document.querySelector('.pad')?.getBoundingClientRect();
    const bar = document.querySelector('.checkbar')?.getBoundingClientRect();
    const body = document.querySelector('.write-body, .ex-body')?.getBoundingClientRect();
    if (!pad || !bar) return null;
    const top = Math.max(pad.top, body?.top ?? 0);
    const bottom = Math.min(pad.bottom, bar.top, body?.bottom ?? 1e9);
    return Math.round(bottom - top);
  });
const boxes = (page: Page) =>
  page.evaluate(() =>
    Object.fromEntries(
      ['.pad', '.checkbar', '.slip', '.checkbar-actions', '.runner-top', '.retry-now', '.ex-title'].map((s) => {
        const r = document.querySelector(s)?.getBoundingClientRect();
        return [s, r ? [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)] : null];
      }),
    ),
  );

const today = daysAgo(0);

for (const [w, h] of SIZES) {
  test(`lesson with right answers, XP pop, goal drawer crossing, complete screen at ${w}x${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    const done = watch(page, `lesson-${w}`);
    await openWith(page, 'course/ab-u1/written', { 'qalam.badges.v1': badgesExcept(), 'qalam.stats.v1': statsWith(0, 58, { shown: today }) });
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
          // The test helper's skeleton of a lone alif can come out empty at some pad sizes: draw the stroke by hand.
          const b = (await page.locator('.pad').boundingBox())!;
          await penDrag(c, [b.x + b.width / 2, b.y + b.height * 0.25], [b.x + b.width / 2, b.y + b.height * 0.72], 20);
          log({ t: 'alif-fallback', w, prompt });
        }
        await btn.click({ timeout: 15000 });
      }
      await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
      const s = sample(page, n === 0 ? 2900 : 2000);
      if (n === 0) {
        await page.waitForTimeout(450);
        await shot(page, `xp-pop-${w}`);
        await page.waitForTimeout(700);
        await shot(page, `xp-cross-${w}`);
      }
      const res = await s;
      log({ t: 'xp-sample', w, n, res, focus: await focusDesc(page), live: await page.locator('.checkbar p.sr-only[role=status], .checkbar [role=status]').allTextContents() });
      n++;
      await page.locator('.checkbar').getByRole('button', { name: 'Continue' }).click();
    }
    await expect(page.locator('.done')).toBeVisible();
    const s = sample(page, 3600);
    await page.waitForTimeout(500);
    await shot(page, `complete-writing-${w}`);
    await page.waitForTimeout(950);
    await shot(page, `complete-confetti-${w}`);
    const res = await s;
    await shot(page, `complete-final-${w}`);
    const geo = await page.evaluate(() => {
      const r = (s: string) => {
        const b = document.querySelector(s)?.getBoundingClientRect();
        return b ? [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)] : null;
      };
      const page = document.querySelector('.done-main')!;
      const after = getComputedStyle(page, '::after');
      const pr = page.getBoundingClientRect();
      return {
        word: document.querySelector('.done-word')?.textContent,
        title: document.querySelector('.done-title')?.textContent,
        tiles: [...document.querySelectorAll('.tile-stat')].map((t) => (t as HTMLElement).innerText.replace(/\s+/g, ' ')),
        goal: (document.querySelector('.done-goal') as HTMLElement)?.innerText.replace(/\s+/g, ' '),
        goalLabel: document.querySelector('.done-goal .goal-bar')?.getAttribute('aria-label'),
        margin: { right: after.right, z: after.zIndex, pe: after.pointerEvents, x: Math.round(pr.right - parseFloat(after.right) - 2) },
        mark: r('.perfect-mark'),
        tilesBox: r('.done-tiles'),
        foot: [...document.querySelectorAll('.done-foot .btn')].map((b) => (b as HTMLElement).innerText + ' ' + JSON.stringify(b.getBoundingClientRect().toJSON ? [Math.round(b.getBoundingClientRect().left), Math.round(b.getBoundingClientRect().right)] : [])),
        goalBox: r('.done-goal'),
      };
    });
    log({ t: 'complete', w, res, geo, focus: await focusDesc(page), sideways: await sideways(page) });
    expect(done()).toEqual([]);
  });

  test(`wrong answers on a choose item and a pen item at ${w}x${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    const done = watch(page, `wrong-${w}`);
    await openWith(page, 'course/m1-l1/words-1', { 'qalam.badges.v1': badgesExcept(), 'qalam.stats.v1': statsWith(0, 20, { shown: today }) });
    await toChoose(page);
    const right = await rightAnswer(page);
    const wrong = (await page.locator('.choose-text').allTextContents()).find((t) => t !== right)!;
    const bar = page.locator('.checkbar');
    await option(page, wrong).click();
    await page.getByRole('button', { name: 'Check', exact: true }).click();
    await expect(bar).toHaveAttribute('data-state', 'wrong');
    const s1 = sample(page, 1200);
    await page.waitForTimeout(700);
    await shot(page, `choose-w1-${w}`);
    log({ t: 'choose-w1', w, res: await s1, focus: await focusDesc(page), boxes: await boxes(page), slip: await page.locator('.slip').innerText(), actions: await bar.locator('.checkbar-actions .btn').allTextContents() });
    await page.keyboard.press('Enter');
    await expect(bar).toHaveAttribute('data-state', 'idle');
    await page.waitForTimeout(300);
    log({ t: 'choose-R', w, focus: await focusDesc(page), banner: await page.locator('.retry-now').allTextContents() });
    await shot(page, `choose-R-${w}`);
    const again = (await page.locator('.choose-text').allTextContents()).find((t) => t !== right)!;
    await option(page, again).click();
    await page.getByRole('button', { name: 'Check', exact: true }).click();
    await page.waitForTimeout(500);
    log({ t: 'choose-W2', w, focus: await focusDesc(page), actions: await bar.locator('.checkbar-actions .btn').allTextContents(), sideways: await sideways(page) });
    await shot(page, `choose-w2-${w}`);
    await bar.getByRole('button', { name: 'Show answer' }).click();
    await page.waitForTimeout(500);
    log({ t: 'choose-S', w, focus: await focusDesc(page), actions: await bar.locator('.checkbar-actions .btn').allTextContents(), sideways: await sideways(page), shownInView: await page.locator('.choose-opt.is-shown').evaluate((e) => { const r = e.getBoundingClientRect(); const b = document.querySelector('.checkbar')!.getBoundingClientRect(); return r.bottom <= b.top + 1; }) });
    await shot(page, `choose-S-${w}`);

    // Pen
    await openWith(page, 'course/ab-u2/words-1', { 'qalam.badges.v1': badgesExcept(), 'qalam.stats.v1': statsWith(0, 20, { shown: today }) });
    const c = await penSession(page);
    await toPen(page);
    await scribble(page, c);
    await page.getByRole('button', { name: 'Check', exact: true }).click();
    await expect(bar).toHaveAttribute('data-state', 'wrong');
    const s2 = sample(page, 1200);
    await page.waitForTimeout(800);
    await shot(page, `pen-w1-${w}`);
    log({ t: 'pen-w1', w, res: await s2, focus: await focusDesc(page), boxes: await boxes(page), pad: await visiblePad(page), slip: await page.locator('.slip').innerText(), actions: await bar.locator('.checkbar-actions .btn').allTextContents() });
    await bar.getByRole('button', { name: 'Try again' }).click();
    await page.waitForTimeout(300);
    log({ t: 'pen-R', w, focus: await focusDesc(page), boxes: await boxes(page) });
    await shot(page, `pen-R-${w}`);
    await scribble(page, c);
    await page.getByRole('button', { name: 'Check', exact: true }).click();
    await page.waitForTimeout(600);
    log({ t: 'pen-W2', w, focus: await focusDesc(page), pad: await visiblePad(page), actions: await bar.locator('.checkbar-actions .btn').allTextContents(), sideways: await sideways(page) });
    await shot(page, `pen-w2-${w}`);
    await bar.getByRole('button', { name: 'Show answer' }).click();
    await page.waitForTimeout(3000);
    log({ t: 'pen-S', w, focus: await focusDesc(page), pad: await visiblePad(page), actions: await bar.locator('.checkbar-actions .btn').allTextContents(), sideways: await sideways(page) });
    await shot(page, `pen-S-${w}`);
    expect(done()).toEqual([]);
  });

  test(`complete screen crossing the goal at ${w}x${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    const done = watch(page, `cross-${w}`);
    await openWith(page, 'course/ab-u1/written', { 'qalam.badges.v1': badgesExcept(), 'qalam.stats.v1': statsWith(0, 57, { shown: today }) });
    await skipToEnd(page);
    const s = sample(page, 3200);
    await page.waitForTimeout(2330);
    await shot(page, `complete-cross-burst-${w}`);
    const res = await s;
    await shot(page, `complete-cross-final-${w}`);
    log({ t: 'complete-cross', w, res, goal: await page.locator('.done-goal').innerText(), focus: await focusDesc(page) });
    // Enter runs the primary from the heading
    expect(done()).toEqual([]);
  });
}
