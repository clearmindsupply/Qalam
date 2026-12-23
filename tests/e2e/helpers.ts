import { expect, type CDPSession, type Locator, type Page } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const APP = pathToFileURL(resolve(process.cwd(), 'dist/index.html')).href;

export type Pt = [number, number];

/** Open the built app at a hash route and wait for the font and test hooks. */
export async function open(page: Page, route = '') {
  await page.goto(`${APP}#/${route}`);
  await page.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded');
}

/** The fake key the specs type in Settings. Every request that carries it is mocked. */
export const FAKE_KEY = 'sk-ant-test';

/**
 * Open Settings, type the key, then move to a route inside the app. The key lives in the page's
 * memory only (ruling R-54): it stays through the app's own hash routes and is gone after a reload.
 */
export async function openWithKey(page: Page, route: string, key = FAKE_KEY) {
  await open(page, 'settings');
  await page.getByPlaceholder('sk-ant-api…').fill(key);
  await page.evaluate((r) => {
    window.location.hash = `/${r}`;
  }, route);
  await page.waitForFunction((r) => window.location.hash === `#/${r}`, route);
}

export const penSession = (page: Page) => page.context().newCDPSession(page);

/** Wait until tiles have finished gliding into place, so measured positions are final. */
export const settle = (page: Page) => page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));

/** Surface Pen style input: real pointer events with pointerType "pen" and pressure. */
export async function pen(c: CDPSession, type: 'mousePressed' | 'mouseMoved' | 'mouseReleased', [x, y]: Pt, buttons?: number) {
  const down = type !== 'mouseReleased';
  await c.send('Input.dispatchMouseEvent', {
    type,
    x,
    y,
    button: 'left',
    buttons: buttons ?? (down ? 1 : 0),
    clickCount: type === 'mousePressed' ? 1 : 0,
    force: down ? 0.6 : 0,
    pointerType: 'pen',
    tiltX: 12,
    tiltY: -8,
  });
}

export async function penStroke(c: CDPSession, pts: Pt[]) {
  await pen(c, 'mousePressed', pts[0]);
  for (const p of pts.slice(1)) await pen(c, 'mouseMoved', p);
  await pen(c, 'mouseReleased', pts[pts.length - 1]);
}

export async function penDrag(c: CDPSession, from: Pt, to: Pt, steps = 14) {
  const pts: Pt[] = [];
  for (let i = 0; i <= steps; i++) pts.push([from[0] + ((to[0] - from[0]) * i) / steps, from[1] + ((to[1] - from[1]) * i) / steps]);
  await penStroke(c, pts);
}

export async function center(l: Locator): Promise<Pt> {
  const b = (await l.boundingBox())!;
  return [b.x + b.width / 2, b.y + b.height / 2];
}

interface Skeleton {
  layout: { baseline: number; fontSize: number };
  parts: { x: number; y: number }[][];
}

/** The model text as ordered pen paths, from the app's own font rendering. */
export function skeleton(page: Page, text: string, w: number, h: number) {
  return page.evaluate(
    ([t, ww, hh]) =>
      (window as unknown as { __qalam: { skeletonStrokes(t: string, w: number, h: number): Skeleton } }).__qalam.skeletonStrokes(t, ww, hh),
    [text, w, h] as [string, number, number],
  );
}

/** Write text on a pad with the pen, optionally scaled, moved, and wobbled like handwriting. */
export async function writeOnPad(
  page: Page,
  c: CDPSession,
  text: string,
  opts: { pad?: string; scale?: number; dx?: number; dy?: number; warp?: number; layout?: [number, number] } = {},
) {
  const box = (await page.locator(opts.pad ?? '.pad').boundingBox())!;
  const [lw, lh] = opts.layout ?? [Math.round(box.width), Math.round(box.height)];
  const sk = await skeleton(page, text, lw, lh);
  const s = opts.scale ?? 1,
    warp = opts.warp ?? 0;
  for (const part of sk.parts) {
    const pts = part
      .filter((_, i) => i % 3 === 0 || part.length < 6)
      .map(({ x, y }): Pt => [
        box.x + (opts.dx ?? 0) + x * s + warp * Math.sin(y / 23),
        box.y + (opts.dy ?? 0) + y * s + warp * Math.sin(x / 31),
      ]);
    await penStroke(c, pts);
  }
  return sk;
}

/** Replaces the browser voice with a recorder so tests can check exactly what would be spoken. */
export const FAKE_SPEECH = `
  window.__spoken = [];
  const voices = [
    { name: 'Microsoft Salma Online (Natural) - Arabic (Egypt)', lang: 'ar-EG', voiceURI: 'salma' },
    { name: 'Microsoft Hamed Online (Natural) - Arabic (Saudi Arabia)', lang: 'ar-SA', voiceURI: 'hamed' },
    { name: 'Microsoft Aria Online (Natural) - English (United States)', lang: 'en-US', voiceURI: 'aria' },
  ];
  window.__utterances = [];
  window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; this.lang = ''; this.voice = null; this.rate = 1; this.pitch = 1; } };
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
    getVoices: () => voices,
    speak: (u) => {
      window.__spoken.push({ text: u.text, lang: u.lang, voice: u.voice && u.voice.voiceURI });
      window.__utterances.push({ text: u.text, voice: u.voice && u.voice.voiceURI, rate: u.rate, pitch: u.pitch });
      // Finish "speaking" shortly after, like a real voice, so code that waits for the end moves on.
      setTimeout(() => u.onend && u.onend(), 20);
    },
    cancel() {}, addEventListener() {}, removeEventListener() {},
  } });
`;

export const spoken = (page: Page) =>
  page.evaluate(() => (window as unknown as { __spoken: { text: string; lang: string; voice: string }[] }).__spoken);

/** Everything spoken, with the rate and pitch each line used. */
export const utterances = (page: Page) =>
  page.evaluate(() => (window as unknown as { __utterances: { text: string; voice: string; rate: number; pitch: number }[] }).__utterances);

/**
 * Count inked pixels on one of the pad's layers: 1 is the dry ink, 3 the feedback overlay. Only the
 * pad's own four layers count, not the canvases of flow writing's typed words under the ink.
 */
export const inkPixels = (page: Page, pad = '.pad', layer = 1) =>
  page.evaluate(
    ([sel, i]) => {
      const c = document.querySelectorAll<HTMLCanvasElement>(`${sel} > canvas`)[i];
      const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
      let n = 0;
      for (let i = 3; i < d.length; i += 4) if (d[i] > 60) n++;
      return n;
    },
    [pad, layer] as const,
  );

/**
 * Celebrations play when a complete-screen button is pressed (gamify spec 5.0): press Continue on
 * each overlay until none is left. Returns how many played.
 */
export async function pastCelebrations(page: Page): Promise<number> {
  let n = 0;
  for (let i = 0; i < 12; i++) {
    await page.waitForTimeout(120);
    const dialog = page.locator('.celebrate');
    if (!(await dialog.count())) return n;
    await dialog.getByRole('button', { name: 'Continue' }).click();
    n++;
  }
  return n;
}

/** Press a complete-screen button, then go past any celebrations it plays first. */
export async function finishWith(page: Page, name: string) {
  await page.locator('.done-foot').getByRole('button', { name, exact: true }).click();
  await pastCelebrations(page);
}

/** The flow line's geometry in pad px, from the flow layer's data attributes (MER-02-flow 2.1). */
export interface FlowGeom {
  F: number;
  baseline: number;
  cue: number;
  margin: number;
  firstRight: number;
  inset: number;
  nextRight: number;
  /** The pad's box on the page */
  pad: { x: number; y: number; width: number; height: number };
}

export async function flowGeom(page: Page): Promise<FlowGeom> {
  const layer = page.locator('.pad .flow-layer');
  await layer.waitFor({ state: 'attached' });
  const d = await layer.evaluate((el) => ({ ...(el as HTMLElement).dataset }));
  const n = (k: string) => Number(d[k]);
  return {
    F: n('f'),
    baseline: n('baseline'),
    cue: n('cue'),
    margin: n('margin'),
    firstRight: n('firstRight'),
    inset: n('inset'),
    nextRight: n('nextRight'),
    pad: (await page.locator('.pad').boundingBox())!,
  };
}

/** The size the flow e2e takes skeletons at: whole letters survive it, and it is scaled down to the line (R-72, TO-30D F-9). */
export const SKELETON_PX = 208;

/**
 * A word as pen paths in pad px at the flow line's size: the font's skeleton taken at 208 px and
 * scaled to `F * scale`, its right edge at `right` and its baseline on `baseline`. Bodies come
 * first, rightmost first as a hand writes them, then one tap per dot.
 */
export async function lineInk(page: Page, text: string, F: number, right: number, baseline: number, scale = 1) {
  const sk = await page.evaluate(
    ([t, px]) => {
      const q = (
        window as unknown as {
          __qalam: {
            arabic: unknown;
            layoutLine(w: number, h: number, t: string, s: unknown): { fontSize: number };
            skeletonStrokes(t: string, w: number, h: number): Skeleton;
          };
        }
      ).__qalam;
      const probe = q.layoutLine(4000, 1000, t, q.arabic).fontSize;
      return q.skeletonStrokes(t, 4000, Math.round((1000 * px) / probe));
    },
    [text, SKELETON_PX] as [string, number],
  );
  const s = (F * scale) / sk.layout.fontSize;
  const maxX = Math.max(...sk.parts.flat().map((p) => p.x));
  const step = Math.max(1, Math.round(4 / s));
  const at = (p: { x: number; y: number }): Pt => [right - (maxX - p.x) * s, baseline + (p.y - sk.layout.baseline) * s];
  const bodies = sk.parts.filter((p) => p.length > 1).sort((a, b) => Math.max(...b.map((p) => p.x)) - Math.max(...a.map((p) => p.x)));
  const dots = sk.parts.filter((p) => p.length === 1);
  return {
    bodies: bodies.map((part) => part.filter((_, i) => i % step === 0 || i === part.length - 1).map(at)),
    dots: dots.map((part) => part.map(at)),
    fontSize: sk.layout.fontSize,
  };
}

/** Pen paths in pad px, written on the pad with the pen, with an optional rest between strokes. */
export async function writePadPaths(page: Page, c: CDPSession, paths: Pt[][], opts: { pad?: string; gapMs?: number } = {}) {
  const box = (await page.locator(opts.pad ?? '.pad').boundingBox())!;
  for (const [i, path] of paths.entries()) {
    if (i && opts.gapMs) await page.waitForTimeout(opts.gapMs);
    await penStroke(
      c,
      path.map(([x, y]): Pt => [box.x + x, box.y + y]),
    );
  }
}

/**
 * Write one word on the flow line at line size (R-72): its right edge at `right` (pad px; the next
 * slot by default) and on the line's baseline. `dots: false` leaves its dots out. Returns the
 * paths written and the geometry used.
 */
export async function writeLineWord(
  page: Page,
  c: CDPSession,
  text: string,
  opts: { right?: number; scale?: number; dots?: boolean; gapMs?: number; geom?: FlowGeom } = {},
) {
  const g = opts.geom ?? (await flowGeom(page));
  const right = opts.right ?? g.nextRight;
  const ink = await lineInk(page, text, g.F, right, g.baseline, opts.scale ?? 1.05);
  const paths = [...ink.bodies, ...(opts.dots === false ? [] : ink.dots)];
  await writePadPaths(page, c, paths, { gapMs: opts.gapMs });
  const xs = paths.flat().map((p) => p[0]);
  return { paths, left: Math.min(...xs), right: Math.max(...xs), geom: g };
}

/**
 * Sentence words are checked only when Check word is pressed (Settings, Check words as I write, off).
 * For specs that write sentences with writeOnPad, whose strokes come in the font's scan order rather
 * than a hand's, and that test the Check word path as build 4 had it. Flow writing's own checks are
 * in flow.spec.ts. Call before the page opens.
 */
export const checkWordsByHand = (page: Page) =>
  page.addInitScript(() => {
    const k = 'qalam.settings.v1';
    let cur: Record<string, unknown> = {};
    try {
      cur = JSON.parse(localStorage.getItem(k) ?? '{}');
    } catch {
      /* keep the defaults */
    }
    localStorage.setItem(k, JSON.stringify({ ...cur, autoCheck: false }));
  });

/**
 * Skip the item on screen. An item that plays its Arabic (Listen and write, Listen and answer) first
 * shows what was said and what it means, with Continue (TO-53 item F): that is pressed too, so the next
 * item is on screen when this returns.
 */
export async function skipItem(page: Page) {
  const bar = page.locator('.checkbar');
  await bar.getByRole('button', { name: 'Skip', exact: true }).first().click();
  // count() does not wait: after the last item there is no bar at all.
  if (await bar.locator('.result-title', { hasText: /^Skipped$/ }).count())
    await bar.getByRole('button', { name: 'Continue', exact: true }).click();
}

/**
 * Give one answer in a part, right or wrong, skipping what comes before it: a stroke checked on a
 * single item's pad, word bank or letter tiles, a word check's first option, or a match played out. A part where nothing was
 * answered earns no finish XP and no praise word (TO-52 B), so specs that need those answer once
 * and then skip. Returns the kind answered.
 */
export async function answerOne(page: Page): Promise<string> {
  const bar = page.locator('.checkbar');
  for (let guard = 0; guard < 40; guard++) {
    if (await page.locator('.done').count())
      throw new Error(`the part ended before anything could be answered (${page.url().split('#')[1]}, try ${guard})`);
    if (await page.locator('.ex-intro').count()) {
      await bar.locator('.btn-primary').click();
      continue;
    }
    let kind = '';
    if ((await page.locator('.ex-write').count()) && !(await page.locator('.answer-line').count())) {
      const c = await page.context().newCDPSession(page);
      const check = bar.getByRole('button', { name: 'Check', exact: true });
      // The pad takes ink once it is laid out; a stroke that lands before that is drawn again.
      for (let i = 0; i < 5 && (await check.isDisabled()); i++) {
        await page.waitForTimeout(300);
        const box = (await page.locator('.pad').boundingBox())!;
        await penStroke(c, [
          [box.x + box.width * 0.3, box.y + box.height * 0.3],
          [box.x + box.width * 0.36, box.y + box.height * 0.33],
          [box.x + box.width * 0.42, box.y + box.height * 0.3],
        ]);
        await check.isEnabled({ timeout: 1500 }).catch(() => false);
      }
      kind = 'pad';
    } else if (await page.locator('.bank button').count()) {
      // A word bank checks one tile; a word to build checks once every slot is filled.
      const check = bar.getByRole('button', { name: 'Check', exact: true });
      for (let i = 0; i < 10 && (await check.isDisabled()) && (await page.locator('.bank button').count()); i++)
        await page.locator('.bank button').first().click();
      kind = 'tiles';
    } else if (await page.locator('.choose-opt').count()) {
      await page.locator('.choose-opt').first().click();
      kind = 'choose';
    }
    if (!kind && (await page.locator('.ex-match').count())) {
      // Pair the first open card with the last open one until the board is done or Show answer is offered.
      const open = (col: number) => page.locator('.ex-match .match-col').nth(col).locator('button:not([disabled])');
      for (let i = 0; i < 20 && (await bar.getAttribute('data-state')) !== 'correct'; i++) {
        const show = page.getByRole('button', { name: 'Show answer' });
        if (await show.count()) {
          await show.first().click();
          continue;
        }
        await open(0).first().click();
        await open(1).last().click();
        await page.waitForTimeout(80);
      }
      await bar.getByRole('button', { name: 'Continue' }).click();
      return 'match';
    }
    if (!kind) {
      // A listening item's Skip shows what was said first (TO-53 F); skipItem presses its Continue too.
      await skipItem(page);
      continue;
    }
    await bar.getByRole('button', { name: 'Check', exact: true }).click();
    await page.waitForFunction(() => /^(wrong|correct)$/.test(document.querySelector('.checkbar')?.getAttribute('data-state') ?? ''));
    await bar.getByRole('button', { name: 'Continue' }).click();
    return kind;
  }
  throw new Error('nothing to answer');
}

/**
 * Write every item of a part of letters and single words with the pen, each right on its first check,
 * to the complete screen. `items` are the part's writing items, found by their prompt on screen.
 */
export async function writeAllWithPen(page: Page, items: { prompt: string; text: string }[]) {
  const c = await page.context().newCDPSession(page);
  for (let guard = 0; guard < 30 && !(await page.locator('.done').count()); guard++) {
    if (await page.locator('.ex-intro').count()) {
      await page.locator('.checkbar .btn-primary').click();
      continue;
    }
    await page.locator('.ex-write .ex-sub').waitFor();
    const prompt = await page.locator('.ex-write .ex-sub').textContent();
    const ex = items.find((e) => e.prompt === prompt);
    if (!ex) throw new Error(`no item for ${prompt}`);
    await page.waitForTimeout(150);
    await writeOnPad(page, c, ex.text);
    await page.getByRole('button', { name: 'Check', exact: true }).click();
    await expect(page.locator('.checkbar')).toHaveAttribute('data-state', 'correct');
    await page.locator('.checkbar').getByRole('button', { name: 'Continue' }).click();
  }
  await expect(page.locator('.done')).toBeVisible();
}
