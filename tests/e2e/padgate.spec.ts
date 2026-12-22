import { expect, test, type Page } from '@playwright/test';
import { loadavg } from 'node:os';
import { FAKE_SPEECH, open, penSession, writeOnPad, writePadPaths, type Pt } from './helpers';

/**
 * Gate G1 on a single word's pad (R-113, TO-42C). When the scorer accepts, the lesson-scope recognizer
 * may still name another course word; the pad then marks the ink wrong as that word, with the scorer's
 * score, the usual retry and no XP. The grade never waits more than 400 ms past the scorer's accept: a
 * recognizer that has not answered by then leaves the scorer's grade. O-2 (R-126): أسلوبها for أسلوب.
 *
 * Items: Alif Baa unit 10's New words 1, "Copy the word for: to" (إلى), and Part Three lesson 1's New words
 * 2, "Write the word for: style" (أسلوب), for O-2. Ink: TO-42A item B's probe ink (the font's skeleton
 * taken at 260 px, laid on the pad as the pad lays out the written word), written with the pen; O-2 as
 * TO-41G's IV&V wrote it (writeOnPad).
 */

test.describe.configure({ timeout: 120_000 });

const SIZES = [
  [1368, 912],
  [390, 844],
] as const;

const bar = (page: Page) => page.locator('.checkbar');
const item = (page: Page) => page.locator('.ex-write');

/** Today's XP. */
const xpToday = (page: Page) =>
  page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('qalam.stats.v1') ?? '{"days":{}}');
    const d = new Date();
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return (s.days[k]?.xp as number) ?? 0;
  });

/** Step through a lesson part to the write item whose subtitle is `sub`, and wait for its lesson scope's models. */
async function toItem(page: Page, route: string, sub: string) {
  await open(page, route);
  for (let guard = 0; guard < 40; guard++) {
    const cur = (await page.locator('.ex-write .ex-sub').count()) ? await page.locator('.ex-write .ex-sub').textContent() : '';
    if (cur === sub) break;
    if (await page.locator('.ex-intro').count()) await page.locator('.checkbar .btn-primary').click();
    else await bar(page).getByRole('button', { name: 'Skip', exact: true }).click();
  }
  await expect(page.locator('.ex-write .ex-sub')).toHaveText(sub);
  // A build without the data-models hook (the base, to show these pins fail there) gets the idle build's time.
  const hooked = await item(page)
    .getAttribute('data-models', { timeout: 1000 })
    .then((v) => v !== null)
    .catch(() => false);
  if (hooked) await expect(item(page)).toHaveAttribute('data-models', 'ready', { timeout: 60_000 });
  else await page.waitForTimeout(8000);
}

/** Alif Baa unit 10, New words 1: "Copy the word for: to", إلى on a single word's pad. */
const toIla = (page: Page) => toItem(page, 'course/ab-u10/words-1', 'Copy the word for: to');

/**
 * TO-42A item B's probe ink of `written` on the pad (variant v1): the skeleton at 260 px, scaled to the
 * pad's own layout of the written word, right edge where its print starts, bodies then dots.
 */
async function probeInk(page: Page, written: string): Promise<Pt[][]> {
  const box = (await page.locator('.ex-write .pad').boundingBox())!;
  return page.evaluate(
    ([t, W, H]) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const q = (window as any).__qalam;
      const probe = q.layoutLine(4000, 1000, t, q.arabic).fontSize;
      const sk = q.skeletonStrokes(t, 4000, Math.round((1000 * 260) / probe));
      const F = sk.layout.fontSize;
      const pts = sk.parts as { x: number; y: number }[][];
      const maxX = Math.max(...pts.flat().map((p) => p.x));
      const bodies = pts.filter((p) => p.length > 1).sort((a, b) => Math.max(...b.map((p) => p.x)) - Math.max(...a.map((p) => p.x)));
      const dots = pts.filter((p) => p.length === 1);
      const LW = q.layoutLine(W, H, t, q.arabic);
      const right = LW.centerX + q.textWidth(t, q.arabic, LW.fontSize) / 2;
      const s = LW.fontSize / F;
      return [...bodies, ...dots].map((part) =>
        part
          .filter((_, i) => i % 3 === 0 || i === part.length - 1)
          .map((p): [number, number] => [right - (maxX - p.x) * s, LW.baseline + (p.y - sk.layout.baseline) * s]),
      );
    },
    [written, Math.round(box.width), Math.round(box.height)] as [string, number, number],
  );
}

/** The last G1 decision the app logged. */
const lastGate = (page: Page) =>
  page.evaluate(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const log = (window as any).__qalam.padGateLog;
    return log.at(-1) as
      { outcome: string; late: string | null; word: string | null; score: number; waitMs: number; extra: boolean } | undefined;
  });

/** Press Check, and the ms until the bar shows a grade. */
async function checkTimed(page: Page) {
  await expect(bar(page).getByRole('button', { name: 'Check', exact: true })).toBeEnabled();
  const ms = await page.evaluate(
    () =>
      new Promise<number>((done) => {
        const btn = [...document.querySelectorAll<HTMLButtonElement>('.checkbar button')].find((b) => b.textContent === 'Check')!;
        const t0 = performance.now();
        btn.click();
        const tick = () =>
          document.querySelector<HTMLElement>('.checkbar')?.dataset.state !== 'idle' ? done(performance.now() - t0) : setTimeout(tick, 1);
        tick();
      }),
  );
  return ms;
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
});

for (const [W, H] of SIZES) {
  test.describe(`at ${W}x${H}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: W, height: H });
    });

    test('G1: ink of على on the pad for إلى passes the scorer and is refused as على, with the retry and no XP', async ({ page }) => {
      await toIla(page);
      const c = await penSession(page);
      await writePadPaths(page, c, await probeInk(page, 'على'));
      await checkTimed(page);
      await expect(bar(page)).toHaveAttribute('data-state', 'wrong');
      await expect(item(page)).toHaveAttribute('data-gate', 'refused');
      const g = (await lastGate(page))!;
      expect(g).toMatchObject({ outcome: 'refused', word: 'على', late: null });
      // The scorer passed it, and its score stands: the ring shows it, as a miss.
      expect(g.score).toBeGreaterThanOrEqual(60);
      await expect(bar(page).locator('.score-ring')).toHaveClass(/is-bad/);
      await expect(bar(page).locator('.score-ring span')).toHaveText(String(g.score));
      await expect(bar(page).locator('.result-title')).toHaveText('Different word');
      await expect(bar(page).locator('.slip-row.is-yours')).toHaveText(/You wrote\s*عَلى \(ʿalā\), “on”\./);
      await expect(bar(page).locator('.slip-row.is-why')).toHaveText(
        /Why\s*Yours looks more like على, a different word\. Compare it with the green model and try again\./,
      );
      await expect(bar(page).locator('.slip-note')).toHaveText('Retries earn no XP.');
      await expect(bar(page).getByRole('button', { name: 'Try again' })).toBeVisible();
      expect(await xpToday(page)).toBe(0);
      expect(await page.locator('.slip').textContent()).not.toMatch(/[—–!]/);
      test
        .info()
        .annotations.push({ type: 'G1 wait', description: `${Math.round(g.waitMs)} ms past the accept, load ${loadavg()[0].toFixed(2)}` });
    });

    test('G1 live: the right word on the pad is accepted, with its XP', async ({ page }) => {
      await toIla(page);
      const c = await penSession(page);
      await writePadPaths(page, c, await probeInk(page, 'إلى'));
      await checkTimed(page);
      await expect(bar(page)).toHaveAttribute('data-state', 'correct');
      // G1 was asked: its target scored over 90 and was on the shortlist, so nothing could be named over it.
      await expect(item(page)).toHaveAttribute('data-gate', /^(sure|passed)$/);
      expect((await lastGate(page))!.word).toBeNull();
      await expect.poll(() => xpToday(page)).toBeGreaterThan(0);
    });

    for (const [written, state] of [
      ['أسلوبها', 'wrong'],
      ['أسلوب', 'correct'],
    ] as const)
      test(`O-2: ${written} on "Write the word for: style" (أسلوب) is ${state === 'wrong' ? 'refused as أسلوبها, with no XP' : 'accepted, with its XP'}`, async ({
        page,
      }) => {
        await toItem(page, 'course/ak3-l1/words-2', 'Write the word for: style');
        // Written as TO-41G's IV&V wrote it: the font's skeleton at the pad's own layout of the word.
        await writeOnPad(page, await penSession(page), written);
        await checkTimed(page);
        await expect(bar(page)).toHaveAttribute('data-state', state);
        if (state === 'wrong') {
          expect(await lastGate(page)).toMatchObject({ outcome: 'refused', word: 'أسلوبها', extra: true });
          await expect(bar(page).locator('.result-title')).toHaveText('Different word');
          await expect(bar(page).locator('.slip-row.is-yours')).toHaveText(/You wrote\s*أُسْلُوبُها \(uslūbuhā\), “her style”\./);
          await expect(bar(page).locator('.slip-row.is-why')).toHaveText(/Yours looks more like أسلوبها, a different word\./);
          expect(await xpToday(page)).toBe(0);
        } else await expect.poll(() => xpToday(page)).toBeGreaterThan(0);
      });
  });
}

test('the 400 ms budget: a recognizer that has not answered leaves the scorer’s grade (على accepted for إلى)', async ({ page }) => {
  await page.setViewportSize({ width: 1368, height: 912 });
  await toIla(page);
  // The recognizer's next step waits 3 s for its turn: it cannot answer within the budget.
  await page.evaluate(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).__qalam.stubPadGate({ yieldNow: () => new Promise((r) => setTimeout(r, 3000)) });
  });
  const c = await penSession(page);
  await writePadPaths(page, c, await probeInk(page, 'على'));
  const shownMs = await checkTimed(page);
  // The scorer's grade stands: the ink passed, so it is accepted, with its XP.
  await expect(bar(page)).toHaveAttribute('data-state', 'correct');
  await expect.poll(() => xpToday(page)).toBeGreaterThan(0);
  await expect(item(page)).toHaveAttribute('data-gate', 'late');
  const g = (await lastGate(page))!;
  expect(g).toMatchObject({ outcome: 'late', late: 'timer', word: null });
  // The wait ended at the deadline: 400 ms past the accept, give or take the timer's turn on a busy host.
  expect(g.waitMs).toBeGreaterThanOrEqual(399);
  expect(g.waitMs).toBeLessThan(1000);
  test.info().annotations.push({
    type: 'Budget',
    description: `gate wait ${Math.round(g.waitMs)} ms, Check to grade ${Math.round(shownMs)} ms, load ${loadavg()[0].toFixed(2)}`,
  });
});
