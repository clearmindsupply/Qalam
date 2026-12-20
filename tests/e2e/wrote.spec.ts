import { expect, test, type CDPSession, type Page } from '@playwright/test';
import { findLesson, lessonPart, MODULES } from '../../src/course';
import { scopeFor } from '../../src/writing/recognize';
import { FAKE_SPEECH, flowGeom, lineInk, open, penSession, writeLineWord, writeOnPad, writePadPaths, type Pt } from './helpers';

/**
 * "You wrote X" through the pad (Charter A-3 AF-9, TO-32): after a miss, the recognizer names the
 * course word the ink shows when it is confident, says nothing when it is not, and never names a
 * target the ink was just scored against. It changes nothing that is accepted, earned or reviewed.
 *
 * Ink is the font's skeleton: taken at 208 px and scaled to the line in flow writing (R-72), at the
 * pad's own layout for a single word. Speech is the fake voice. A recorder notes when each miss
 * shows, when the You wrote row appears, the recognizer's state on the item (data-wrote: running,
 * paused, named, silent, stopped), every pen event's input delay (handler time less the event's own
 * time) and every long task, so the timing can be reported.
 */

test.describe.configure({ timeout: 120_000 });

const SIZES = [
  [1368, 912],
  [390, 844],
] as const;

const RECORDER = `
  window.__w = { miss: [], rows: [], states: [], downs: [], ups: [], delays: [], long: [] };
  {
    const w = window.__w, now = () => performance.now();
    const pen = (e) => w.delays.push({ t: e.timeStamp, d: now() - e.timeStamp });
    document.addEventListener('pointerdown', (e) => { w.downs.push(e.timeStamp); pen(e); }, true);
    document.addEventListener('pointermove', pen, true);
    document.addEventListener('pointerup', (e) => { w.ups.push(e.timeStamp); pen(e); }, true);
    new PerformanceObserver((l) => { for (const e of l.getEntries()) w.long.push({ t: e.startTime, d: e.duration }); })
      .observe({ type: 'longtask', buffered: true });
    const yours = (n) => n instanceof HTMLElement && (n.matches('.slip-row.is-yours') ? n : n.querySelector('.slip-row.is-yours'));
    new MutationObserver((list) => {
      const t = now();
      for (const m of list) {
        if (m.type === 'attributes' && m.target instanceof HTMLElement) {
          const el = m.target;
          if (m.attributeName === 'data-state' && el.classList.contains('checkbar') && el.dataset.state === 'wrong' && m.oldValue !== 'wrong') w.miss.push(t);
          if (m.attributeName === 'data-wrote') w.states.push({ t, s: el.dataset.wrote });
        }
        if (m.type === 'childList')
          for (const n of m.addedNodes) {
            if (n instanceof HTMLElement && n.matches('.checkbar[data-state="wrong"]')) w.miss.push(t);
            const row = yours(n);
            if (row) w.rows.push({ t, text: row.textContent });
          }
      }
    }).observe(document, { subtree: true, childList: true, attributes: true, attributeOldValue: true, attributeFilter: ['data-state', 'data-wrote'] });
  }
`;

interface Rec {
  miss: number[];
  rows: { t: number; text: string }[];
  states: { t: number; s: string }[];
  downs: number[];
  ups: number[];
  delays: { t: number; d: number }[];
  long: { t: number; d: number }[];
}
const rec = (page: Page) => page.evaluate(() => (window as unknown as { __w: Rec }).__w);

test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
  await page.addInitScript(RECORDER);
});

const bar = (page: Page) => page.locator('.checkbar');
const row = (page: Page) => page.locator('.slip-row.is-yours');
const live = (page: Page) => page.locator('.checkbar p.sr-only[role="status"]:not(.checkbar-live)');
const typedWord = (page: Page, w: string) => page.locator(`.flow-set[data-word="${w}"]`);
const HARAKAT = /[ً-ْٰ]/g;

/** Today's stored day: XP and items. */
const today = (page: Page) =>
  page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('qalam.stats.v1') ?? '{"days":{}}');
    const d = new Date();
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return { xp: (s.days[k]?.xp as number) ?? 0, items: (s.days[k]?.items as number) ?? 0 };
  });
const storage = (page: Page) => page.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));

/** Wait until the recognizer has answered for the latest miss: its state after that miss is named or silent. */
async function settled(page: Page, timeout = 15_000) {
  const h = await page.waitForFunction(
    () => {
      const w = (window as unknown as { __w: Rec }).__w;
      const miss = w.miss.at(-1);
      const s = w.states.at(-1);
      return miss !== undefined && s && s.t >= miss && (s.s === 'named' || s.s === 'silent') ? s.s : null;
    },
    null,
    { timeout },
  );
  return (await h.jsonValue()) as 'named' | 'silent';
}

/** The word the row names, without its vowels, or null when there is no row. */
const namedWord = async (page: Page) =>
  (await row(page).count()) ? ((await row(page).locator('bdi').first().textContent()) ?? '').replace(HARAKAT, '') : null;

/**
 * Timing of the latest miss, for the report: miss to row; how long the recognizer ran (from each
 * running to the next state); the longest long task (50 ms or more) that overlaps a run; the worst
 * input delay of a pen event that came while a run was going; and the worst pen input delay in the
 * whole test (idle model builds and the boundary's own pen-up scoring included).
 */
async function timing(page: Page, label: string) {
  const w = await rec(page);
  const miss = w.miss.at(-1)!;
  const r = w.rows.filter((x) => x.t >= miss).at(0);
  // A run starts in the handler that finds the miss, just before the bar shows it: count every run since the miss before.
  const from = w.miss.at(-2) ?? -Infinity;
  const runs: [number, number][] = [];
  w.states.forEach((s, i) => {
    if (s.s === 'running' && s.t > from) runs.push([s.t, w.states[i + 1]?.t ?? s.t]);
  });
  const inRun = (t0: number, t1: number) => runs.some(([a, b]) => t1 >= a && t0 <= b);
  const ms = (xs: number[]) => Math.round(Math.max(0, ...xs));
  const out = {
    label,
    missToRowMs: r ? Math.round(r.t - miss) : null,
    runMs: Math.round(runs.reduce((a, [x, y]) => a + y - x, 0)),
    longestTaskInRunMs: ms(w.long.filter((x) => inRun(x.t, x.t + x.d)).map((x) => x.d)),
    penDelayInRunMs: ms(w.delays.filter((x) => inRun(x.t, x.t)).map((x) => x.d)),
    maxPenDelayMs: ms(w.delays.map((x) => x.d)),
  };
  // Reported as a test annotation (TO-32 IV&V F-3): the list reporter and the HTML report show it.
  test.info().annotations.push({ type: 'You wrote timing', description: JSON.stringify(out) });
  return out;
}

/** Write a sentence word by word at the next slot, waiting for each to be set by the pause. */
async function writeAndSet(page: Page, c: CDPSession, words: string[]) {
  for (const w of words) {
    await writeLineWord(page, c, w);
    await expect(typedWord(page, w)).toBeAttached({ timeout: 8000 });
    await page.waitForTimeout(450);
  }
}

/** A zigzag at the next slot of the line: ink that is no word at all. */
async function scribbleOnLine(page: Page, c: CDPSession) {
  const g = await flowGeom(page);
  const pts: Pt[] = [];
  for (let i = 0; i <= 16; i++) pts.push([g.nextRight - (i * 0.9 * g.F) / 16, g.baseline - 0.25 * g.F + (i % 2 ? -0.22 : 0.22) * g.F]);
  await writePadPaths(page, c, [pts]);
}

/**
 * The word written for من in m1-l4's "أنا من مصر": أين, a word of m1-l4, the lesson that teaches
 * من and مصر, so it stays in the item's lesson scope while that lesson teaches it. These tests wrote
 * شاي until the TO-40A content fixes (1e3c77e) left Alif Baa unit 5's word list with taught words
 * only, dropping من فضلك: from then no lesson that teaches this item's words has شاي, so it is
 * rightly outside the scope the recognizer names from (TO-47).
 */
const OTHER = 'أين';
const OTHER_ROW = 'أَيْن (ayn), “where”.';
test('the word written for من is in the lesson scope of "أنا من مصر", and is not one of its targets', () => {
  const ex = (lessonPart(findLesson('m1-l4')!.lesson, 'listen') ?? []).find((e) => e.kind === 'write' && e.text === 'أنا من مصر');
  expect(ex?.kind).toBe('write');
  const targets = ex?.kind === 'write' ? [ex.text, ...(ex.answers ?? []).map((a) => a.text)] : [];
  expect(targets).toEqual(['أنا من مصر']);
  expect(scopeFor(targets, MODULES).lesson).toContain(OTHER);
});

/** Open m1-l4's New words practice at "Write the word for: Alexandria" (a single word, written whole). */
async function toAlexandria(page: Page) {
  await open(page, 'course/m1-l4/words-2');
  for (let guard = 0; guard < 40; guard++) {
    const sub = (await page.locator('.ex-write .ex-sub').count()) ? await page.locator('.ex-write .ex-sub').textContent() : '';
    if (sub === 'Write the word for: Alexandria') break;
    if (await page.locator('.ex-intro').count()) await page.locator('.checkbar .btn-primary').click();
    else await bar(page).getByRole('button', { name: 'Skip', exact: true }).click();
  }
  await expect(page.locator('.ex-write .ex-sub')).toHaveText('Write the word for: Alexandria');
  await expect(page.locator('.pad.is-flow')).toHaveCount(0);
}

for (const [W, H] of SIZES) {
  test.describe(`at ${W}x${H}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: W, height: H });
    });

    test('AF-9: a flow-writing miss written as another lesson word names it, and the item is decided as any miss', async ({ page }) => {
      await open(page, 'course/m1-l4/listen');
      const c = await penSession(page);
      const t0 = await today(page);
      await writeAndSet(page, c, ['أنا']);
      // Word 2 is من; the learner writes أين, a word of the lesson that teaches this item.
      await writeLineWord(page, c, OTHER);
      await expect(bar(page)).toHaveAttribute('data-state', 'wrong');
      const before = await storage(page);
      expect(await page.locator('.ex-write').getAttribute('data-tries')).toBe('1 wrong');
      await expect(row(page)).toBeVisible({ timeout: 15_000 });
      expect(await settled(page)).toBe('named');
      await expect(row(page).locator('.slip-label')).toHaveText('You wrote');
      await expect(row(page).locator('.slip-body')).toHaveText(OTHER_ROW);
      // TO-42A C (40B-08, 40C-26): ink named as another course word gets no dot coaching.
      await expect(page.locator('.result-title')).toHaveText('Different word');
      await expect(page.locator('.slip-row.is-why .slip-body')).toHaveText(
        'That is a different word. Compare it with the green model and try again.',
      );
      await expect(page.locator('.slip')).not.toContainText(/dot/i);
      // Between the Answer row and the Why row, and read out by the live region.
      expect(await page.locator('.slip-row').evaluateAll((rs) => rs.map((r) => r.className.replace('slip-row ', '')))).toEqual([
        'is-answer',
        'is-yours',
        'is-why',
      ]);
      await expect(live(page)).toContainText(`You wrote: ${OTHER_ROW}`);
      // Never the missed word.
      expect(await namedWord(page)).not.toBe('من');
      await expect(page.locator('.slip-row.is-answer')).toContainText('Word 2 is ');
      // Naming changes nothing that is kept, earned or tried.
      expect(await storage(page)).toBe(before);
      expect(await today(page)).toEqual(t0);
      expect(await page.locator('.ex-write').getAttribute('data-tries')).toBe('1 wrong');
      await expect(bar(page).locator('.checkbar-actions .btn')).toHaveText(['Skip word', 'Try again']);
      await timing(page, `flow ${W}x${H}`);

      // Try again clears the row with the miss; the item then goes exactly as AF-3's.
      await bar(page).getByRole('button', { name: 'Try again' }).click();
      await expect(row(page)).toHaveCount(0);
      await writeAndSet(page, c, ['من']);
      await expect(page.locator('.aword').nth(1)).toHaveClass(/is-fixed/);
      await writeAndSet(page, c, ['مصر']);
      await expect(bar(page)).toHaveAttribute('data-state', 'correct');
      await expect(page.locator('.result-title')).toHaveText('Sentence done');
      await expect(page.locator('.result-detail')).toContainText('2 of 3 words right on the first try.');
      expect(await today(page)).toEqual({ xp: t0.xp, items: t0.items + 1 });
      await bar(page).getByRole('button', { name: 'Continue' }).click();
      const review = await page.evaluate(() => JSON.parse(localStorage.getItem('qalam.review.v1') ?? '{}'));
      const entry = Object.entries(review).find(([key]) => key.includes('أنا من مصر')) as [string, { misses: number }] | undefined;
      expect(entry?.[1].misses).toBe(1);
    });

    test('AF-9: a miss the recognizer is not sure of shows no row: a scribble, then a lesson word it cannot tell apart', async ({
      page,
    }) => {
      await open(page, 'course/m1-l4/listen');
      const c = await penSession(page);
      await writeAndSet(page, c, ['أنا']);
      await scribbleOnLine(page, c);
      await expect(bar(page)).toHaveAttribute('data-state', 'wrong');
      expect(await settled(page)).toBe('silent');
      await expect(row(page)).toHaveCount(0);
      await expect(live(page)).not.toContainText('You wrote:');
      // The retry: درس misses من too, and its best match is not clear enough to name.
      await bar(page).getByRole('button', { name: 'Try again' }).click();
      await writeLineWord(page, c, 'درس');
      await expect(bar(page).locator('.checkbar-actions .btn')).toHaveText(['Show answer', 'Continue']);
      expect(await settled(page)).toBe('silent');
      await expect(row(page)).toHaveCount(0);
      await expect(live(page)).not.toContainText('You wrote:');
    });

    test('AF-9: the row never names a target the ink was scored against (two targets for word 1)', async ({ page }) => {
      // "Answer that you are from America.": أنا من أمريكا or من أمريكا, so word 1 is checked against أنا and من.
      await open(page, 'course/m1-l4/listen');
      for (let i = 0; i < 3; i++) await bar(page).getByRole('button', { name: 'Skip', exact: true }).click();
      await expect(page.locator('.ex-write .ex-sub')).toHaveText('Answer that you are from America.');
      const c = await penSession(page);
      // أنا without its dot misses both targets, and أنا is its closest match: neither may be named.
      await writeLineWord(page, c, 'أنا', { dots: false });
      await expect(bar(page)).toHaveAttribute('data-state', 'wrong');
      await settled(page);
      const named = await namedWord(page);
      expect(named).not.toBe('من');
      expect(named).not.toBe('أنا');
      await expect(live(page)).not.toContainText('You wrote: مِن');
      await expect(live(page)).not.toContainText('You wrote: أَنا');
    });
  });
}

test.describe('at 1368x912', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1368, height: 912 });
  });

  test('AF-9: a miss found as the learner writes on waits for the pen to rest; no run goes on while the pen is down', async ({ page }) => {
    await open(page, 'course/m1-l4/listen');
    const c = await penSession(page);
    await writeAndSet(page, c, ['أنا']);
    // أين, then مصر started past the gap at once: the miss shows at مصر's pen-up (R-75), and the
    // strokes after it land inside the settle time, so they are held and the miss stays on show.
    const g = await flowGeom(page);
    const ink = await lineInk(page, OTHER, g.F, g.nextRight, g.baseline, 1.05);
    const left = Math.min(...[...ink.bodies, ...ink.dots].flat().map((p) => p[0]));
    const next = await lineInk(page, 'مصر', g.F, left - 0.5 * g.F, g.baseline, 1.05);
    const nx = Math.min(...next.bodies.flat().map((p) => p[0]));
    const tap = (x: number): Pt[] => [
      [x, g.baseline - 0.6 * g.F],
      [x + 3, g.baseline - 0.6 * g.F + 2],
    ];
    await writePadPaths(page, c, [...ink.bodies, ...ink.dots, ...next.bodies, tap(nx - 0.3 * g.F), tap(nx - 0.5 * g.F)]);
    await expect(bar(page)).toHaveAttribute('data-state', 'wrong');
    expect(await settled(page)).toBe('named');
    await expect(row(page).locator('.slip-body')).toHaveText(OTHER_ROW);
    const w = await rec(page);
    const miss = w.miss.at(-1)!;
    // The miss showed mid-word, so the run waited for the pen to rest: it began paused, in the handler
    // that found the miss, just before the bar showed it.
    const from = w.ups.filter((u) => u <= miss).at(-1)!;
    const after = w.states.filter((s) => s.t >= from);
    expect(after[0].s).toBe('paused');
    // No run went on while the pen was down: nothing but paused between a pen-down and its pen-up.
    const downs = w.downs.filter((t) => t > miss);
    expect(downs.length).toBeGreaterThanOrEqual(1);
    for (const d of downs) {
      const up = w.ups.find((u) => u > d)!;
      expect(after.filter((s) => s.t > d && s.t < up && s.s !== 'paused')).toEqual([]);
    }
    // It ran once the pen had rested 300 ms after the last stroke, and named the word.
    const lastUp = Math.max(...w.ups);
    const running = after.filter((s) => s.s === 'running');
    expect(running.length).toBeGreaterThanOrEqual(1);
    expect(running.at(-1)!.t - lastUp).toBeGreaterThanOrEqual(295);
    const named = after.find((s) => s.s === 'named')!;
    expect(named.t).toBeGreaterThan(running.at(-1)!.t);
    expect(w.rows.at(-1)!.t).toBeGreaterThanOrEqual(named.t);
    await timing(page, 'flow 1368x912, strokes held after a next-word miss');
  });

  test('AF-9: a pen-down while the recognizer runs stops it at once; as Try again it clears the miss, and no row comes', async ({
    page,
  }) => {
    await open(page, 'course/m1-l4/listen');
    const c = await penSession(page);
    await writeAndSet(page, c, ['أنا']);
    await writeLineWord(page, c, 'شاي');
    await expect(bar(page)).toHaveAttribute('data-state', 'wrong');
    // The retry's first stroke, as soon as the miss shows: the run (models still being built) is under way.
    const g = await flowGeom(page);
    const right = await lineInk(page, 'من', g.F, g.nextRight, g.baseline, 1.05);
    await writePadPaths(page, c, [right.bodies[0]]);
    await expect(bar(page)).toHaveAttribute('data-state', 'idle');
    expect(await page.locator('.ex-write').getAttribute('data-tries')).toBe('1 answering');
    const w = await rec(page);
    const down = w.downs.at(-1)!;
    const before = w.states.filter((s) => s.t < down).at(-1)!;
    expect(before.s).toBe('running');
    const at = w.states.find((s) => s.t >= down)!;
    expect(at.s).toBe('paused');
    // Stopped in the pen-down's own handler: the state changed before the pen-up.
    expect(at.t).toBeLessThan(w.ups.at(-1)!);
    await page.waitForTimeout(1500);
    expect((await rec(page)).states.filter((s) => s.t > at.t)).toEqual([]);
    await expect(row(page)).toHaveCount(0);
  });

  test('AF-9: with the lesson word models built, a retry missed as another lesson word is named too', async ({ page }) => {
    await open(page, 'course/m1-l4/listen');
    const c = await penSession(page);
    await writeAndSet(page, c, ['أنا']);
    await writeLineWord(page, c, OTHER);
    expect(await settled(page)).toBe('named');
    await timing(page, 'flow 1368x912, first miss of the item');
    // Every model of the scope is built by now, so the retry's run is three scorer calls.
    await bar(page).getByRole('button', { name: 'Try again' }).click();
    await writeLineWord(page, c, 'نعم');
    await expect(bar(page).locator('.checkbar-actions .btn')).toHaveText(['Show answer', 'Continue']);
    expect(await settled(page)).toBe('named');
    await expect(row(page).locator('.slip-body')).toHaveText('نَعَم (naʿam), “yes”.');
    await timing(page, 'flow 1368x912, retry missed with the models built');
    // Show answer keeps the row it has, and Next word fills the word in with no row left.
    await bar(page).getByRole('button', { name: 'Show answer' }).click();
    await expect(row(page)).toBeVisible();
    await bar(page).getByRole('button', { name: 'Next word' }).click();
    await expect(row(page)).toHaveCount(0);
    await expect(page.locator('.aword').nth(1)).toHaveClass(/is-skipped/);
  });

  test('AF-9: a single word names the word written; the pen starting the retry clears it, and a scribble names nothing', async ({
    page,
  }) => {
    await toAlexandria(page);
    const c = await penSession(page);
    const t0 = await today(page);
    // القاهرة for الإسكندرية: both are taught in this lesson.
    await writeOnPad(page, c, 'القاهرة');
    await page.getByRole('button', { name: 'Check', exact: true }).click();
    await expect(bar(page)).toHaveAttribute('data-state', 'wrong');
    const before = await storage(page);
    expect(await settled(page)).toBe('named');
    await expect(row(page).locator('.slip-body')).toHaveText('القاهِرَة (al-qāhira), “Cairo”.');
    expect(await namedWord(page)).not.toBe('الإسكندرية');
    await expect(live(page)).toContainText('You wrote: القاهِرَة (al-qāhira), “Cairo”.');
    // TO-42A C: a different word, not a dot slip.
    await expect(page.locator('.result-title')).toHaveText('Different word');
    await expect(page.locator('.slip')).not.toContainText(/dot/i);
    expect(await storage(page)).toBe(before);
    expect(await today(page)).toEqual({ xp: t0.xp, items: t0.items + 1 });
    await timing(page, 'single word 1368x912');
    // A pen-down is Try again: the miss and its row go.
    await writePadPaths(page, c, [
      [
        [200, 200],
        [260, 230],
      ],
    ]);
    await expect(bar(page)).toHaveAttribute('data-state', 'idle');
    await expect(row(page)).toHaveCount(0);
    await page.locator('.pad-tools').getByRole('button', { name: 'Clear' }).click();
    const box = (await page.locator('.pad').boundingBox())!;
    const zig: Pt[] = [];
    for (let i = 0; i <= 16; i++) zig.push([box.x + 0.3 * box.width + i * 0.025 * box.width, box.y + box.height * (i % 2 ? 0.35 : 0.6)]);
    await writePadPaths(page, c, [zig.map(([x, y]): Pt => [x - box.x, y - box.y])]);
    await page.getByRole('button', { name: 'Check', exact: true }).click();
    await expect(bar(page).locator('.checkbar-actions .btn')).toHaveText(['Show answer', 'Continue']);
    expect(await settled(page)).toBe('silent');
    await expect(row(page)).toHaveCount(0);
    // Retries earn nothing, named or not.
    expect(await today(page)).toEqual({ xp: t0.xp, items: t0.items + 1 });
  });
});

test('F-7 at 390x844, TO-32 IV&V F-2: a single word with the You wrote row keeps 240 px of pad and the whole ink in view, and the slip scrolls inside the bar', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await toAlexandria(page);
  const c = await penSession(page);
  await writeOnPad(page, c, 'القاهرة');
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  expect(await settled(page)).toBe('named');
  await expect(row(page)).toBeVisible();
  const view = await page.evaluate(() => {
    const p = document.querySelector('.pad')!.getBoundingClientRect();
    const b = document.querySelector('.write-body')!.getBoundingClientRect();
    const c = document.querySelector('.checkbar')!.getBoundingClientRect();
    const slip = document.querySelector<HTMLElement>('.checkbar .slip')!;
    return {
      pad: Math.round(Math.min(p.bottom, b.bottom, c.top) - Math.max(p.top, b.top)),
      scrolls: slip.scrollHeight > slip.clientHeight && getComputedStyle(slip).overflowY === 'auto',
    };
  });
  expect(view.pad).toBeGreaterThanOrEqual(240);
  expect(view.scrolls).toBe(true);
  // The whole ink stays in view above the bar, with its margin (the ink does not move when the pad shrinks).
  const ink = await page.evaluate(() => {
    const c = document.querySelectorAll<HTMLCanvasElement>('.pad > canvas')[1];
    const r = c.getBoundingClientRect();
    const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
    let bottom = -1;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 60) bottom = Math.max(bottom, Math.floor((i - 3) / 4 / c.width));
    const b = document.querySelector('.write-body')!.getBoundingClientRect();
    const bar = document.querySelector('.checkbar')!.getBoundingClientRect();
    return { inkBottom: r.top + ((bottom + 1) * r.height) / c.height, seen: Math.min(r.bottom, b.bottom, bar.top) };
  });
  // The pad keeps 16 px below the ink's centreline; the drawn ink is a nib's half-width lower, so at least 8 px stay clear.
  expect(ink.inkBottom + 8, JSON.stringify(ink)).toBeLessThanOrEqual(ink.seen + 1);
  // The Why row is still there, below the fold of the slip.
  await page.locator('.slip-row.is-why .slip-body').scrollIntoViewIfNeeded();
  await expect(page.locator('.slip-row.is-why .slip-body')).toBeInViewport();
});
