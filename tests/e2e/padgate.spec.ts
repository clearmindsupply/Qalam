import { expect, test, type Page } from '@playwright/test';
import { loadavg } from 'node:os';
import { findLesson, lessonPart } from '../../src/course';
import { FAKE_SPEECH, open, penSession, skipItem, writeOnPad, writePadPaths, type Pt } from './helpers';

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
/** The order's two sizes and the Surface in portrait. */
const SIZES_3 = [...SIZES, [912, 1368]] as const;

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
    else await skipItem(page);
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

/**
 * TO-42C IV&V's correct-ink styles (verification/TO-42C-ivv/tools/ivv-gate.spec.ts), for a pad of W x H:
 * - native: the font's skeleton taken at a 220 px font, laid on the pad's layout of the word, resampled every 3 px;
 * - padsk: the skeleton at the pad's own size, every third point (as writeOnPad takes it);
 * - tail and padtail: native and padsk with the leftmost body's last stroke run on 0.15 em;
 * - hand: native at 0.8x, slanted 0.18, moved left 0.1 and down 0.05 of the pad, shaky, dots off by 0.04 em;
 * - v3: native at 1.15x with a 0.03 em wobble; wob6: native with a 0.06 em wobble.
 */
const IVV_INK = (t: string, style: string, W: number, H: number): Pt[][] => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const q = (window as any).__qalam;
  type SK = { layout: { fontSize: number; baseline: number; centerX: number }; parts: { x: number; y: number }[][] };
  const L = q.layoutLine(W, H, t, q.arabic);
  const em = L.fontSize;
  const probe = q.layoutLine(4000, 1000, t, q.arabic).fontSize;
  const sk: SK = q.skeletonStrokes(t, 4000, Math.round((1000 * 220) / probe));
  const F = sk.layout.fontSize;
  const k = em / F;
  const rR = sk.layout.centerX + q.textWidth(t, q.arabic, F) / 2;
  const rP = L.centerX + q.textWidth(t, q.arabic, em) / 2;
  const base: Pt[][] = sk.parts.map((part) => {
    const pts = part.map((p): Pt => [rP - (rR - p.x) * k, L.baseline + (p.y - sk.layout.baseline) * k]);
    if (pts.length === 1) return pts;
    const out: Pt[] = [pts[0]];
    for (const p of pts.slice(1)) if (Math.hypot(p[0] - out[out.length - 1][0], p[1] - out[out.length - 1][1]) >= 3) out.push(p);
    if (out[out.length - 1] !== pts[pts.length - 1]) out.push(pts[pts.length - 1]);
    return out;
  });
  const pk: Pt[][] = (q.skeletonStrokes(t, W, H).parts as { x: number; y: number }[][]).map((part) =>
    part.filter((_, i) => i % 3 === 0 || i === part.length - 1 || part.length < 6).map((p): Pt => [p.x, p.y]),
  );
  const clamp = ([x, y]: Pt): Pt => [Math.max(2, Math.min(W - 2, x)), Math.max(2, Math.min(H - 2, y))];
  const all = base.flat();
  const cx = (Math.min(...all.map((p) => p[0])) + Math.max(...all.map((p) => p[0]))) / 2;
  const cy = (Math.min(...all.map((p) => p[1])) + Math.max(...all.map((p) => p[1]))) / 2;
  let seed = 104729 + [...t].reduce((a, c) => a + c.charCodeAt(0), 0);
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const scaled = (s: number, wob: number) =>
    base.map((part) =>
      part.map(([x, y]): Pt => {
        let X = cx + (x - cx) * s,
          Y = cy + (y - cy) * s;
        if (part.length > 1) {
          X += wob * em * Math.sin(Y / (0.22 * em));
          Y += wob * em * Math.sin(X / (0.3 * em));
        }
        return clamp([X, Y]);
      }),
    );
  const tailOf = (src: Pt[][]) => {
    const bodies = src.filter((p) => p.length > 1);
    let bi = -1,
      minX = Infinity;
    bodies.forEach((p, i) => {
      const m = Math.min(p[0][0], p[p.length - 1][0]);
      if (m < minX) {
        minX = m;
        bi = i;
      }
    });
    return src.map((part) => {
      if (bi < 0 || part !== bodies[bi] || part.length < 8) return part;
      const atEnd = part[part.length - 1][0] <= part[0][0];
      const pp = atEnd ? part : [...part].reverse();
      const a = pp[pp.length - 6],
        b = pp[pp.length - 1];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const ext: Pt[] = [];
      for (let j = 1; j <= 6; j++)
        ext.push(clamp([b[0] + ((b[0] - a[0]) / d) * 0.025 * em * j, b[1] + ((b[1] - a[1]) / d) * 0.025 * em * j]));
      const q2 = [...pp, ...ext];
      return atEnd ? q2 : q2.reverse();
    });
  };
  if (style === 'native') return base;
  if (style === 'padsk') return pk;
  if (style === 'tail') return tailOf(base);
  if (style === 'padtail') return tailOf(pk);
  // TO-42C IV&V round 2 (R2-1): the padtail ink written 0.08 em higher (z-padtail-up008 in its zpad grid).
  if (style === 'padtail-up008') return tailOf(pk).map((part) => part.map(([x, y]): Pt => clamp([x, y - 0.08 * em])));
  if (style === 'v3') return scaled(1.15, 0.03);
  if (style === 'wob6') return scaled(1, 0.06);
  if (style === 'hand')
    return base.map((part) =>
      part.map(([x, y]): Pt => {
        const u = (x - cx) * 0.8,
          v = (y - cy) * 0.8;
        let X = cx + u - 0.18 * v - 0.1 * W,
          Y = cy + v + 0.05 * H;
        if (part.length === 1) {
          X += 0.04 * em;
          Y -= 0.03 * em;
        } else {
          X += 0.025 * em * Math.sin(Y / (0.37 * em)) + (rnd() - 0.5) * 2;
          Y += 0.025 * em * Math.sin(X / (0.41 * em)) + (rnd() - 0.5) * 2;
        }
        return clamp([X, Y]);
      }),
    );
  throw new Error(`no style ${style}`);
};

/** An IV&V-style ink of `t` for the pad on screen. */
async function ivvInk(page: Page, t: string, style: string): Promise<Pt[][]> {
  const box = (await page.locator('.ex-write .pad').boundingBox())!;
  return page.evaluate(([t, style, W, H, src]) => (new Function(`return (${src})`)() as typeof IVV_INK)(t, style, W, H), [
    t,
    style,
    Math.round(box.width),
    Math.round(box.height),
    IVV_INK.toString(),
  ] as [string, string, number, number, string]);
}

/** Open the Practice set with these one-word copy items (the app's "Practice from your writing" set). */
async function practice(page: Page, words: string[]) {
  await page.addInitScript((words) => {
    const exercises = words.map((text) => ({ kind: 'write', mode: 'copy', text, prompt: 'Copy this word from your writing.' }));
    localStorage.setItem('qalam.practice.v1', JSON.stringify({ id: 'practice', title: 'Practice from your writing', exercises }));
  }, words);
  await open(page, 'run/practice');
  const hooked = await item(page)
    .getAttribute('data-models', { timeout: 1000 })
    .then((v) => v !== null)
    .catch(() => false);
  if (hooked) await expect(item(page)).toHaveAttribute('data-models', 'ready', { timeout: 60_000 });
  else await page.waitForTimeout(8000);
}

/** The last G1 decision the app logged. */
const lastGate = (page: Page) =>
  page.evaluate(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const log = (window as any).__qalam.padGateLog;
    return log.at(-1) as
      | {
          outcome: string;
          late: string | null;
          word: string | null;
          score: number;
          waitMs: number;
          extra: boolean;
          held: string | null;
          best: string | null;
        }
      | undefined;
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

    // TO-54 item G (cold run friction 27): a New words part builds its lesson's word models while the learner reads
    // the first card, so the first check is gated: before, they were built only once the pad opened, and most first
    // checks came before they were ready and were graded by the shape check alone.
    test('TO-54 G: the first card of a New words part builds the word models, so its first check is gated', async ({ page }) => {
      const route = 'course/ak1-c1/words-1';
      const first = (lessonPart(findLesson('ak1-c1')!.lesson, 'words-1') ?? []).find((ex) => ex.kind === 'write');
      if (first?.kind !== 'write') throw new Error('no write item');
      await open(page, route);
      await expect(page.locator('.ex-intro')).toBeVisible();
      // On the card, before Write it: every word the first check can ask for is built.
      await expect
        .poll(
          () =>
            page.evaluate((text) => {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const q = (window as any).__qalam;
              const scope: string[] = q.scopeFor([text]).lesson;
              return scope.filter((w) => !q.cachedModel(w, q.arabic)).length;
            }, first.text),
          { timeout: 30_000, message: 'models not built while the card shows' },
        )
        .toBe(0);
      await expect(page.locator('.ex-intro')).toBeVisible();
      await page.locator('.checkbar .btn-primary').click();
      await expect(page.locator('.ex-write .ex-sub')).toHaveText(first.prompt);
      const c = await penSession(page);
      await writePadPaths(page, c, await probeInk(page, first.text));
      await checkTimed(page);
      await expect(bar(page)).toHaveAttribute('data-state', 'correct');
      const g = (await lastGate(page))!;
      expect(g.late, `outcome ${g.outcome}`).not.toBe('models');
      expect((g as { built?: number }).built).toBe(0);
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

/**
 * Fix round 1, F-1 (R-135): a right word is never refused as a word that scores under its own accept score, even
 * when the prefilter leaves it off the shortlist. أمي was refused as في and أهلهم as نعم (TO-42C IV&V).
 */
for (const [W, H] of SIZES)
  test.describe(`F-1 at ${W}x${H}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: W, height: H });
    });
    test('أمي written as the font writes it, on "Copy the word for: my mother", is accepted', async ({ page }) => {
      await toItem(page, 'course/ak1-c2/words-1', 'Copy the word for: my mother');
      await writePadPaths(page, await penSession(page), await ivvInk(page, 'أمي', 'native'));
      await checkTimed(page);
      await expect(bar(page)).toHaveAttribute('data-state', 'correct');
      await expect(item(page)).not.toHaveAttribute('data-gate', 'refused');
    });
    test('أهلهم written as the font writes it is accepted', async ({ page }) => {
      await practice(page, ['أهلهم']);
      await writePadPaths(page, await penSession(page), await ivvInk(page, 'أهلهم', 'native'));
      await checkTimed(page);
      await expect(bar(page)).toHaveAttribute('data-state', 'correct');
      await expect(item(page)).not.toHaveAttribute('data-gate', 'refused');
    });
  });

test('F-1 at 912x1368, the Surface in portrait: أحلام written at the pad’s own size, on "Copy the word for: dreams", is accepted', async ({
  page,
}) => {
  await page.setViewportSize({ width: 912, height: 1368 });
  await toItem(page, 'course/ak3-l5/words-3', 'Copy the word for: dreams');
  await writePadPaths(page, await penSession(page), await ivvInk(page, 'أحلام', 'padsk'));
  await checkTimed(page);
  await expect(bar(page)).toHaveAttribute('data-state', 'correct');
  await expect(item(page)).not.toHaveAttribute('data-gate', 'refused');
});

/**
 * F-2 and R2-1 (R-135, R-136): on a single letter's pad, G1 never names ز for ذ or ذ for ز (nor ر and د for each
 * other). A ز with its tail run on 0.15 em, on the line or written 0.08 em higher, is accepted; ذ written for ز
 * is graded by the scorer alone, as R-136 measured (G1 names ذ and keeps it back).
 */
for (const [W, H] of SIZES_3)
  for (const style of ['padtail', 'padtail-up008'] as const)
    test(`F-2 at ${W}x${H}: ز with its tail run on${style === 'padtail' ? ',' : ', written 0.08 em higher,'} on "Copy zāy" is accepted`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: W, height: H });
      await toItem(page, 'course/ab-u4/written', 'Copy zāy, the z sound.');
      await writePadPaths(page, await penSession(page), await ivvInk(page, 'ز', style));
      await checkTimed(page);
      await expect(bar(page)).toHaveAttribute('data-state', 'correct');
      await expect(item(page)).not.toHaveAttribute('data-gate', 'refused');
    });

test('F-2 at 1368x912: ذ written on "Copy zāy" is graded by the scorer alone: G1 names ذ and keeps it back', async ({ page }) => {
  await page.setViewportSize({ width: 1368, height: 912 });
  await toItem(page, 'course/ab-u4/written', 'Copy zāy, the z sound.');
  // At the pad's own size, as writeOnPad writes it.
  await writeOnPad(page, await penSession(page), 'ذ');
  await checkTimed(page);
  await expect(bar(page)).toHaveAttribute('data-state', 'correct');
  await expect(item(page)).toHaveAttribute('data-gate', 'passed');
  expect(await lastGate(page)).toMatchObject({ word: null, held: 'pair', best: 'ذ' });
});

/**
 * Fix round 1: TO-42C IV&V's 22 complete correct inks that G1 refused on e5604bf (verification/TO-42C-ivv/data/
 * summary-gate.md), each made again in its style at its size and asked of the app's own gate with no budget,
 * after the scorer accepts it as the pad does. None may be refused.
 */
const IVV_REFUSED: [string, string, string][] = [
  ['1368x912', 'padtail', 'أعمالهم'],
  ['1368x912', 'native', 'أمي'],
  ['1368x912', 'padtail', 'ز'],
  ['1368x912', 'padtail', 'أعمام'],
  ['1368x912', 'native', 'أهلهم'],
  ['1368x912', 'tail', 'أهلهم'],
  ['390x844', 'native', 'أمي'],
  ['390x844', 'padtail', 'أعمام'],
  ['390x844', 'tail', 'أعمام'],
  ['390x844', 'hand', 'أهلهم'],
  ['390x844', 'native', 'أهلهم'],
  ['390x844', 'padtail', 'أهلهم'],
  ['390x844', 'tail', 'الإعلام'],
  ['912x1368', 'native', 'أمي'],
  ['912x1368', 'padtail', 'ز'],
  ['912x1368', 'tail', 'أهلهم'],
  ['912x1368', 'wob6', 'أهلهم'],
  ['912x1368', 'padsk', 'أحلام'],
  // From IV&V's O-2 sweep: the same inks, met again there.
  ['1368x912', 'padtail', 'ز'],
  ['912x1368', 'padsk', 'أحلام'],
  ['912x1368', 'padtail', 'ز'],
  ['912x1368', 'v3', 'أحلام'],
];
test('fix round 1 regression set: none of IV&V’s 22 refused correct inks is refused', async ({ page }) => {
  test.setTimeout(240_000);
  expect(IVV_REFUSED).toHaveLength(22);
  const out: string[] = [];
  for (const size of ['1368x912', '390x844', '912x1368']) {
    const [vw, vh] = size.split('x').map(Number);
    await page.setViewportSize({ width: vw, height: vh });
    await open(page, '');
    await page.evaluate(() => {
      localStorage.setItem(
        'qalam.practice.v1',
        JSON.stringify({
          id: 'practice',
          title: 'P',
          exercises: [{ kind: 'write', mode: 'copy', text: 'باب', prompt: 'Copy this word from your writing.' }],
        }),
      );
      window.location.hash = '#/run/practice';
    });
    await page.locator('.ex-write .pad').waitFor();
    await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
    const box = (await page.locator('.ex-write .pad').boundingBox())!;
    for (const [at, style, word] of IVV_REFUSED.filter((c) => c[0] === size)) {
      const r = await page.evaluate(
        async ([word, style, W, H, src]) => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const q = (window as any).__qalam;
          const paths = (new Function(`return (${src})`)() as typeof IVV_INK)(word, style, W, H);
          const strokes = paths.map((pp, i) => ({ id: i + 1, kind: 'pen', points: pp.map(([x, y], j) => ({ x, y, p: 0.5, t: j * 8 })) }));
          const L = q.layoutLine(W, H, word, q.arabic);
          const s = q.scoreWriting({ strokes, text: word, layout: L, script: q.arabic, mode: 'copy', names: q.names, passScore: 60 });
          if (!s || s.score < 60) return { score: s?.score ?? 0, outcome: 'scorer miss', word: null, held: null };
          const g = await q.gatePad({
            strokes,
            accepted: [word],
            target: word,
            score: s.score,
            precision: s.precision,
            recall: s.recall,
            scoreMs: 50,
            acceptedAt: performance.now(),
            layout: L,
            mode: 'copy',
            passScore: 60,
            budgetMs: 1e9,
          }).result;
          return { score: s.score, outcome: g.outcome as string, word: g.word as string | null, held: g.held as string | null };
        },
        [word, style, Math.round(box.width), Math.round(box.height), IVV_INK.toString()] as [string, string, number, number, string],
      );
      out.push(`${at} ${style} ${word}: ${r.score} ${r.outcome}${r.held ? ` (held: ${r.held})` : ''}`);
      expect(r.score, `${at} ${style} ${word} passes the scorer, as it did for IV&V`).toBeGreaterThanOrEqual(60);
      expect(r.outcome, `${at} ${style} ${word}`).not.toBe('refused');
    }
  }
  test.info().annotations.push({ type: 'IV&V refused set', description: out.join('; ') });
});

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
