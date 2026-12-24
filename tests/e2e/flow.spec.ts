import { expect, test, type CDPSession, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { findLesson, lessonPart } from '../../src/course';
import { todaySet } from '../../src/course/today';
import type { WriteExercise } from '../../src/exercises/types';
import { splitWords } from '../../src/writing/sentence';
import {
  FAKE_SPEECH,
  flowGeom,
  inkPixels,
  lineInk,
  open,
  pen,
  penSession,
  penStroke,
  skipItem,
  spoken,
  writeLineWord,
  writePadPaths,
  type Pt,
} from './helpers';

/**
 * Flow writing (MER-02-flow section 14, TO-30): a sentence written on one line that types itself.
 * Ink is the font's skeleton taken at 208 px and scaled to the line (R-72). Speech is the fake
 * voice. Times are measured in the page: a recorder notes every pen-up, every typed word, every
 * lift and every wait line as the DOM changes.
 */

const SIZES = [
  [1368, 912],
  [390, 844],
] as const;

const PAUSE = { short: 700, normal: 1200, long: 2000 } as const;
const FLOW_SETTLE = 600;

/** Settings for the page before the app loads (the Settings screen writes the same key). */
async function withSettings(page: Page, patch: Record<string, unknown>) {
  await page.addInitScript((p) => {
    const k = 'qalam.settings.v1';
    const cur = JSON.parse(localStorage.getItem(k) ?? '{}');
    localStorage.setItem(k, JSON.stringify({ ...cur, ...p }));
  }, patch);
}

/** Notes pen-ups, typed words, lifts and wait lines with their times, and the animations 50 ms after each set. */
const RECORDER = `
  window.__flow = { ups: [], downs: [], sets: [], leaves: [], waits: [], heres: [], inkOut: 0, anims: [], cues: [] };
  document.addEventListener('pointerup', (e) => window.__flow.ups.push(e.timeStamp), true);
  document.addEventListener('pointerdown', (e) => window.__flow.downs.push(e.timeStamp), true);
  new MutationObserver((list) => {
    const f = window.__flow, t = performance.now();
    for (const m of list) {
      if (m.type === 'childList')
        for (const n of m.addedNodes) {
          if (!(n instanceof HTMLElement)) continue;
          if (n.classList.contains('flow-set')) {
            const lefts = [...document.querySelectorAll('.flow-set:not(.is-leaving)')].map((e) => Number(e.dataset.printLeft));
            f.sets.push({ word: n.dataset.word, t, sweeping: n.classList.contains('is-sweeping'), lefts });
            setTimeout(() => f.anims.push(document.getAnimations().length), 50);
          }
          if (n.classList.contains('flow-cue') && n.classList.contains('is-waiting')) f.waits.push(t);
          if (n.classList.contains('flow-here')) f.heres.push({ t, left: parseFloat(n.style.left) });
          if (n.querySelector && n.querySelector('.flow-ink-out, .flow-caret')) f.inkOut++;
          if (n.classList.contains('flow-ink-out') || n.classList.contains('flow-caret')) f.inkOut++;
        }
      if (m.type === 'attributes' && m.target instanceof HTMLElement) {
        const e = m.target;
        if (e.classList.contains('flow-set') && e.classList.contains('is-leaving') && !(m.oldValue || '').includes('is-leaving'))
          f.leaves.push({ word: e.dataset.word, t });
        if (e.classList.contains('flow-here') && m.attributeName === 'style') f.heres.push({ t, left: parseFloat(e.style.left) });
        if (e.classList.contains('flow-cue') && e.classList.contains('is-waiting') && !(m.oldValue || '').includes('is-waiting')) f.waits.push(t);
        if (e.classList.contains('is-cued') && !(m.oldValue || '').includes('is-cued')) f.cues.push(t);
      }
    }
  }).observe(document, { subtree: true, childList: true, attributes: true, attributeOldValue: true, attributeFilter: ['class', 'style'] });
`;

interface Rec {
  ups: number[];
  downs: number[];
  /** Each typed word as it appeared, with the print-left of every word then on the line */
  sets: { word: string; t: number; sweeping: boolean; lefts: number[] }[];
  leaves: { word: string; t: number }[];
  waits: number[];
  heres: { t: number; left: number }[];
  inkOut: number;
  anims: number[];
  /** When Check word was cued (R-91) */
  cues: number[];
}
const rec = (page: Page) => page.evaluate(() => (window as unknown as { __flow: Rec }).__flow);
const now = (page: Page) => page.evaluate(() => performance.now());
/** Wait, within a frame, until the recorder has seen more than `n` typed words; returns the newest. */
const nextSet = async (page: Page, n: number) => {
  await page.waitForFunction((k) => (window as unknown as { __flow: Rec }).__flow.sets.length > k, n, { polling: 'raf', timeout: 8000 });
  return (await rec(page)).sets[n];
};
/** The print width of a word at F, as the line measures it (needsLift, 2.5). */
const printWidth = (page: Page, word: string, F: number) =>
  page.evaluate(
    ([t, px]) => {
      const ctx = document.createElement('canvas').getContext('2d')!;
      ctx.font = `400 ${px}px "Qalam Naskh"`;
      ctx.direction = 'rtl';
      return ctx.measureText(t).width;
    },
    [word, F] as [string, number],
  );

test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
  await page.addInitScript(RECORDER);
});

/** Today's stored day: XP and items. */
const today = (page: Page) =>
  page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('qalam.stats.v1') ?? '{"days":{}}');
    const d = new Date();
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return { xp: (s.days[k]?.xp as number) ?? 0, items: (s.days[k]?.items as number) ?? 0 };
  });

const bar = (page: Page) => page.locator('.checkbar');
const tries = (page: Page) => page.locator('.ex-write').getAttribute('data-tries');
const typedWord = (page: Page, w: string) => page.locator(`.flow-set[data-word="${w}"]`);
const HARAKAT = /[ً-ْٰ]/g;

/** Skip items until the write item whose prompt or title matches is on screen. */
async function skipTo(page: Page, n: number) {
  for (let i = 0; i < n; i++) await skipItem(page);
}

/** A lesson part's write item chosen by its own text or prompt, from the course data, never by its position. */
function itemOf(route: string, pick: (ex: WriteExercise) => boolean): { at: number; ex: WriteExercise } {
  const [, lessonId, part] = route.split('/');
  const found = findLesson(lessonId);
  const items = found ? (lessonPart(found.lesson, part) ?? []) : [];
  const at = items.findIndex((ex) => ex.kind === 'write' && pick(ex));
  if (at < 0) throw new Error(`${route}: no write item found`);
  return { at, ex: items[at] as WriteExercise };
}
const withText = (text: string) => (ex: WriteExercise) => ex.text === text;
const withPrompt = (prompt: string) => (ex: WriteExercise) => ex.prompt === prompt;
/** How many items to skip to reach that item. */
const itemAt = (route: string, pick: (ex: WriteExercise) => boolean) => itemOf(route, pick).at;
/**
 * What the first word of an item is checked against: the first word of its text and of every
 * accepted answer. The pause waits longer while any of them has marks still unwritten (boundary.ts),
 * so a pin on the promised wait needs an item whose only first word is the pinned word.
 */
const firstTargets = (route: string, text: string) => {
  const { ex } = itemOf(route, withText(text));
  return [...new Set([ex.text, ...(ex.answers ?? []).map((a) => a.text)].map((t) => splitWords(t)[0]))];
};

/** Where a typed word's print sits, read from its canvas: the rightmost inked column and the ink rows, pad px. */
const printInk = (page: Page, w: string) =>
  page.locator(`.flow-set[data-word="${w}"]`).evaluate((el) => {
    const set = el as HTMLElement;
    const c = set.querySelector<HTMLCanvasElement>('canvas.flow-word')!;
    const r = c.width / set.offsetWidth;
    const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
    let right = -1,
      top = Infinity,
      bottom = -1;
    for (let y = 0; y < c.height; y++)
      for (let x = 0; x < c.width; x++)
        if (d[(y * c.width + x) * 4 + 3] > 60) {
          right = Math.max(right, x);
          top = Math.min(top, y);
          bottom = Math.max(bottom, y);
        }
    return { right: set.offsetLeft + (right + 1) / r, top: set.offsetTop + top / r, bottom: set.offsetTop + (bottom + 1) / r };
  });

/** The same word's ink rows when the font draws it with its baseline at y = 0, px at size F. */
const fontRows = (page: Page, w: string, F: number) =>
  page.evaluate(
    ([word, px]) => {
      const c = document.createElement('canvas');
      c.width = Math.ceil(px * 6);
      c.height = Math.ceil(px * 3);
      const ctx = c.getContext('2d')!;
      ctx.font = `400 ${px}px "Qalam Naskh"`;
      ctx.direction = 'rtl';
      ctx.textAlign = 'center';
      const base = Math.round(px * 1.6);
      ctx.fillText(word, c.width / 2, base);
      const d = ctx.getImageData(0, 0, c.width, c.height).data;
      let top = Infinity,
        bottom = -1;
      for (let y = 0; y < c.height; y++)
        for (let x = 0; x < c.width; x++)
          if (d[(y * c.width + x) * 4 + 3] > 60) {
            top = Math.min(top, y);
            bottom = Math.max(bottom, y);
          }
      return { top: top - base, bottom: bottom + 1 - base };
    },
    [w, F] as [string, number],
  );

/** The most opaque pixel of the dry ink inside a box of pad px (0 to 255). */
const dryAlpha = (page: Page, b: { x0: number; x1: number; y0: number; y1: number }) =>
  page.evaluate((box) => {
    const c = document.querySelectorAll<HTMLCanvasElement>('.pad > canvas')[1];
    const r = c.width / c.getBoundingClientRect().width;
    const x0 = Math.max(0, Math.floor(box.x0 * r)),
      y0 = Math.max(0, Math.floor(box.y0 * r));
    const w = Math.max(1, Math.min(c.width, Math.ceil(box.x1 * r)) - x0),
      h = Math.max(1, Math.min(c.height, Math.ceil(box.y1 * r)) - y0);
    const d = c.getContext('2d')!.getImageData(x0, y0, w, h).data;
    let m = 0;
    for (let i = 3; i < d.length; i += 4) m = Math.max(m, d[i]);
    return m;
  }, b);

const boxOf = (paths: Pt[][]) => {
  const xs = paths.flat().map((p) => p[0]),
    ys = paths.flat().map((p) => p[1]);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
};

/**
 * A hand's strokes from the skeleton's pieces: pieces that touch (an end within `tol` of another piece) are one joined
 * group, written as one pen stroke from its rightmost end, each next piece the one whose end is nearest. Groups are
 * returned right to left.
 */
function joinedStrokes(pieces: Pt[][], tol: number): Pt[][] {
  const near = (a: Pt[], b: Pt[]) =>
    [a[0], a[a.length - 1]].some((e) => b.some((q) => Math.hypot(q[0] - e[0], q[1] - e[1]) <= tol)) ||
    [b[0], b[b.length - 1]].some((e) => a.some((q) => Math.hypot(q[0] - e[0], q[1] - e[1]) <= tol));
  const root = pieces.map((_, i) => i);
  const find = (i: number): number => (root[i] === i ? i : (root[i] = find(root[i])));
  for (let i = 0; i < pieces.length; i++)
    for (let j = i + 1; j < pieces.length; j++) if (near(pieces[i], pieces[j])) root[find(i)] = find(j);
  const groups = new Map<number, Pt[][]>();
  pieces.forEach((p, i) => groups.set(find(i), [...(groups.get(find(i)) ?? []), p.slice()]));
  const out = [...groups.values()].map((rest) => {
    rest.sort((a, b) => Math.max(b[0][0], b[b.length - 1][0]) - Math.max(a[0][0], a[a.length - 1][0]));
    let cur = rest.shift()!;
    if (cur[0][0] < cur[cur.length - 1][0]) cur = cur.reverse();
    while (rest.length) {
      const e = cur[cur.length - 1];
      let k = 0,
        d = Infinity,
        rev = false;
      rest.forEach((p, i) => {
        const a = Math.hypot(p[0][0] - e[0], p[0][1] - e[1]),
          z = Math.hypot(p[p.length - 1][0] - e[0], p[p.length - 1][1] - e[1]);
        if (a < d) [d, k, rev] = [a, i, false];
        if (z < d) [d, k, rev] = [z, i, true];
      });
      const p = rest.splice(k, 1)[0];
      cur = cur.concat(rev ? p.reverse() : p);
    }
    return cur;
  });
  return out.sort((a, b) => boxOf([b]).x1 - boxOf([a]).x1);
}

/**
 * A word's ink on the line as a hand writes it: one stroke per joined group, every body first, right to left, then the
 * hamza and the dots. Its right edge at `right`, at `scale` times the line's size.
 */
async function bodyFirstInk(page: Page, word: string, g: { F: number; baseline: number }, right: number, scale: number) {
  const ink = await lineInk(page, word, g.F, right, g.baseline, scale);
  const groups = joinedStrokes(ink.bodies, 0.06 * g.F);
  const small = (q: Pt[]) => {
    const b = boxOf([q]);
    return Math.max(b.x1 - b.x0, b.y1 - b.y0) < 0.3 * g.F;
  };
  return [...groups.filter((q) => !small(q)), ...groups.filter(small), ...ink.dots];
}

/** A part of the model as Show me drew it: its box in pad px and the frames in which its ink first and last appeared. */
interface ShownPart {
  box: { x0: number; x1: number; y0: number; y1: number };
  area: number;
  first: number;
  last: number;
}

/**
 * Press Show me (this word) and watch the pad's overlay frame by frame until it ends: the parts of what it
 * drew, each with the frame its ink started and finished in, in the order they started. The pen tip is
 * not ink: it is left out by its colour.
 */
async function showMeParts(page: Page): Promise<ShownPart[]> {
  await expect(page.getByRole('button', { name: /^Show me/ })).toBeEnabled();
  return page.evaluate(
    () =>
      new Promise<ShownPart[]>((resolve) => {
        const cv = document.querySelectorAll<HTMLCanvasElement>('.pad > canvas')[3];
        const ctx = cv.getContext('2d')!;
        const W = cv.width,
          H = cv.height,
          r = W / cv.getBoundingClientRect().width;
        const first = new Int32Array(W * H).fill(-1),
          last = new Int32Array(W * H).fill(-1);
        let frame = 0,
          started = false,
          ended = 0;
        let now = new Uint8Array(W * H);
        const btn = [...document.querySelectorAll<HTMLButtonElement>('.pad-tools button')].find((b) =>
          /Show me/.test(b.textContent ?? ''),
        )!;
        const step = () => {
          const d = ctx.getImageData(0, 0, W, H).data;
          now = new Uint8Array(W * H);
          // The model's ink is dark; the saffron pen tip riding its edge is not counted.
          for (let i = 0; i < W * H; i++)
            if (d[i * 4 + 3] > 60 && d[i * 4] < 120) {
              now[i] = 1;
              if (first[i] < 0) first[i] = frame;
              started = true;
            }
          for (let i = 0; i < W * H; i++) if (now[i] && last[i] < 0) last[i] = frame;
          frame++;
          if (started && !btn.disabled) ended++;
          if (ended > 2 || frame > 1500) return done();
          requestAnimationFrame(step);
        };
        // Parts of the final drawing, 8-connected.
        const done = () => {
          const seen = new Uint8Array(W * H);
          const parts: ShownPart[] = [];
          for (let i = 0; i < W * H; i++) {
            if (!now[i] || seen[i]) continue;
            const stack = [i];
            seen[i] = 1;
            let x0 = W,
              x1 = 0,
              y0 = H,
              y1 = 0,
              area = 0,
              f = Infinity,
              l = 0;
            while (stack.length) {
              const j = stack.pop()!;
              const x = j % W,
                y = (j - x) / W;
              area++;
              x0 = Math.min(x0, x);
              x1 = Math.max(x1, x);
              y0 = Math.min(y0, y);
              y1 = Math.max(y1, y);
              f = Math.min(f, first[j]);
              l = Math.max(l, last[j]);
              for (let dy = -1; dy <= 1; dy++)
                for (let dx = -1; dx <= 1; dx++) {
                  const nx = x + dx,
                    ny = y + dy;
                  if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
                  const k = ny * W + nx;
                  if (now[k] && !seen[k]) {
                    seen[k] = 1;
                    stack.push(k);
                  }
                }
            }
            if (area * 4 < r * r) continue;
            parts.push({ box: { x0: x0 / r, x1: (x1 + 1) / r, y0: y0 / r, y1: (y1 + 1) / r }, area: area / (r * r), first: f, last: l });
          }
          resolve(parts.sort((a, b) => a.first - b.first || b.box.x1 - a.box.x1));
        };
        btn.click();
        requestAnimationFrame(step);
      }),
  );
}

/**
 * Pen paths of a word in the order Show me drew its parts: each path goes with the part it lands on once
 * the ink's box is laid over the drawing's box, and paths keep their own order within a part.
 */
function inPartsOrder(paths: Pt[][], parts: ShownPart[]): Pt[][] {
  const ib = boxOf(paths);
  const pb = {
    x0: Math.min(...parts.map((p) => p.box.x0)),
    x1: Math.max(...parts.map((p) => p.box.x1)),
    y0: Math.min(...parts.map((p) => p.box.y0)),
    y1: Math.max(...parts.map((p) => p.box.y1)),
  };
  const sx = (pb.x1 - pb.x0) / Math.max(1, ib.x1 - ib.x0),
    sy = (pb.y1 - pb.y0) / Math.max(1, ib.y1 - ib.y0);
  const partOf = (q: Pt[]) => {
    const b = boxOf([q]);
    const x = pb.x0 + ((b.x0 + b.x1) / 2 - ib.x0) * sx,
      y = pb.y0 + ((b.y0 + b.y1) / 2 - ib.y0) * sy;
    const away = (p: ShownPart) => Math.hypot(Math.max(0, p.box.x0 - x, x - p.box.x1), Math.max(0, p.box.y0 - y, y - p.box.y1));
    return parts.reduce((best, p) => (away(p) < away(best) ? p : best));
  };
  return paths
    .map((q, i) => ({ q, i, at: partOf(q).first }))
    .sort((a, b) => a.at - b.at || a.i - b.i)
    .map((x) => x.q);
}

/**
 * A word's pen paths in a hand's order: each body part right to left, a mark such as hamza right after
 * the part it sits on, then the dots. (lineInk orders bodies by their right edge, which puts the hamza
 * of أ before its alif.)
 */
function handOrder(ink: { bodies: Pt[][]; dots: Pt[][] }, F: number): Pt[][] {
  const small = (q: Pt[]) => {
    const b = boxOf([q]);
    return Math.max(b.x1 - b.x0, b.y1 - b.y0) < 0.3 * F;
  };
  const marks = ink.bodies.filter(small);
  const out: Pt[][] = [];
  for (const m of ink.bodies.filter((q) => !small(q))) {
    out.push(m);
    const b = boxOf([m]);
    for (const k of [...marks]) {
      const kb = boxOf([k]);
      const cx = (kb.x0 + kb.x1) / 2;
      if (cx >= b.x0 - 0.05 * F && cx <= b.x1 + 0.05 * F) out.push(...marks.splice(marks.indexOf(k), 1));
    }
  }
  return [...out, ...marks, ...ink.dots];
}

/** Open an item afresh: a new page load, so the recorder starts empty, with nothing stored but the settings. */
async function openFresh(page: Page, route: string, skip = 0) {
  if (page.url().startsWith('file:'))
    await page.evaluate(() => {
      const k = 'qalam.settings.v1';
      const keep = localStorage.getItem(k);
      localStorage.clear();
      if (keep) localStorage.setItem(k, keep);
    });
  await page.goto('about:blank');
  await open(page, route);
  await skipTo(page, skip);
  await expect(page.locator('.pad.is-flow')).toBeVisible();
}

/** Write a sentence word by word at the next slot, waiting for each to be set by the pause. */
async function writeAndSet(page: Page, c: CDPSession, words: string[]) {
  for (const w of words) {
    await writeLineWord(page, c, w);
    await expect(
      typedWord(page, w)
        .or(page.locator(`.aword.is-set:has-text("${w}")`))
        .first(),
    ).toBeAttached({ timeout: 8000 });
    await page.waitForTimeout(450);
  }
}

for (const [W, H] of SIZES) {
  test.describe(`at ${W}x${H}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: W, height: H });
    });

    test('AF-1, AF-2: a whole sentence is written with no Check press, typed in place, spoken, and set in the answer line', async ({
      page,
    }) => {
      await withSettings(page, { checkPause: 'short' });
      // "أنا من مصر", heard and written word by word.
      await open(page, 'course/m1-l4/listen');
      await expect(page.locator('.pad.is-flow')).toBeVisible();
      const c = await penSession(page);
      const t0 = await today(page);
      // The item's audio plays as it opens.
      await expect.poll(async () => (await spoken(page)).length).toBe(1);
      const words = ['أنا', 'من', 'مصر'];
      let prevLeft: number | undefined;
      for (const [i, w] of words.entries()) {
        const before = (await spoken(page)).length;
        const g = await flowGeom(page);
        if (i === 0) expect(g.nextRight).toBe(g.firstRight);
        const ink = await writeLineWord(page, c, w, { geom: g });
        await expect(typedWord(page, w)).toBeAttached({ timeout: 6000 });
        // The print starts where the learner began the word, never over the margin or near the word before (3.1).
        const pr = Number(await typedWord(page, w).getAttribute('data-print-right'));
        const lifted = (await page.locator('.flow-set').count()) === 1 && i > 0;
        const expected = Math.min(ink.right, g.margin - 8, prevLeft === undefined || lifted ? Infinity : prevLeft - 0.3 * g.F);
        expect(Math.abs(pr - expected)).toBeLessThanOrEqual(2);
        // Spoken from its vowelled form as it is set.
        await expect.poll(async () => (await spoken(page)).length).toBeGreaterThan(before);
        const said = (await spoken(page)).slice(before).map((s) => s.text);
        expect(said[0].replace(HARAKAT, '')).toBe(w);
        expect(said[0]).toMatch(HARAKAT);
        // The answer line takes it.
        await expect(page.locator('.aword').nth(i)).toHaveClass(/is-set/);
        await expect(page.locator('.aword').nth(i)).toHaveText(w);
        await page.waitForTimeout(500);
        await expect(page.locator('.flow-ink-out')).toHaveCount(0);
        if (i < words.length - 1) {
          // Its ink left the pad; its print is on the line's baseline, ending where data-print-right says.
          expect(await inkPixels(page)).toBe(0);
          if (await typedWord(page, w).count()) {
            const p = await printInk(page, w);
            expect(Math.abs(p.right - pr)).toBeLessThanOrEqual(3);
            const f = await fontRows(page, w, g.F);
            expect(Math.abs(p.top - (g.baseline + f.top))).toBeLessThanOrEqual(2);
            expect(Math.abs(p.bottom - (g.baseline + f.bottom))).toBeLessThanOrEqual(2);
          }
          prevLeft = Number(await page.locator('.flow-set').last().getAttribute('data-print-left'));
        }
      }
      await expect(bar(page)).toHaveAttribute('data-state', 'correct');
      // XP and the day's items move exactly as for a first-try right item (build 4's rule): the result line says what it earned.
      const earned = Number((await page.locator('.result-detail').textContent())!.match(/\+(\d+) XP/)![1]);
      expect(earned).toBeGreaterThan(0);
      expect(await today(page)).toEqual({ xp: t0.xp + earned, items: t0.items + 1 });
      await expect(page.locator('.result-detail')).toContainText('Every word right on the first try.');
      await expect(page.getByRole('button', { name: 'Check word' })).toHaveCount(0);
      // The whole sentence is spoken after the last word, as in build 4.
      await expect.poll(async () => (await spoken(page)).at(-1)?.text.replace(HARAKAT, '')).toBe('أنا من مصر');
      await bar(page).getByRole('button', { name: 'Continue' }).click();
      const review = await page.evaluate(() => JSON.parse(localStorage.getItem('qalam.review.v1') ?? '{}'));
      const entry = Object.entries(review).find(([key]) => key.includes('أنا من مصر')) as [string, { misses: number }] | undefined;
      expect(entry?.[1].misses ?? 0).toBe(0);
    });

    test("AF-1: a stroke started past the gap to the left sets the word at that stroke's pen-up, not after the pause", async ({ page }) => {
      await withSettings(page, { checkPause: 'long' });
      await open(page, 'course/m1-l4/listen');
      const c = await penSession(page);
      const g = await flowGeom(page);
      // Both words' ink first, so word 2's first stroke comes down well inside the 2 s pause.
      const one = await lineInk(page, 'أنا', g.F, g.nextRight, g.baseline, 1.05);
      const left = Math.min(...[...one.bodies, ...one.dots].flat().map((p) => p[0]));
      const ink = await lineInk(page, 'من', g.F, left - 0.8 * g.F, g.baseline, 1.05);
      await writePadPaths(page, c, [...one.bodies, ...one.dots]);
      // Word 2's first stroke 0.8F to the left: nothing is checked while it is down (R-75: decided at its pen-up).
      const [p0, ...rest] = ink.bodies[0];
      await pen(c, 'mousePressed', [g.pad.x + p0[0], g.pad.y + p0[1]]);
      for (const p of rest) await pen(c, 'mouseMoved', [g.pad.x + p[0], g.pad.y + p[1]]);
      await page.waitForTimeout(100);
      await expect(page.locator('.flow-set')).toHaveCount(0);
      await pen(c, 'mouseReleased', [g.pad.x + rest.at(-1)![0], g.pad.y + rest.at(-1)![1]]);
      // At its pen-up the word before it is set at once. The pen came down before the pause could run
      // out, and a pause needs the pen up for 2 s, so only the next-word rule can have set it.
      const set = await nextSet(page, 0);
      const r = await rec(page);
      expect(set.word).toBe('أنا');
      expect(r.downs.at(-1)! - r.ups.at(-2)!).toBeLessThan(PAUSE.long);
      expect(set.t - r.ups.at(-1)!).toBeLessThan(400);
      await expect(page.locator('.aword').nth(0)).toHaveClass(/is-set/);
      // The stroke is the start of word 2, which goes on as unchecked ink and is set in its turn.
      await expect(page.getByRole('button', { name: 'Check word' })).toBeEnabled();
      await writePadPaths(page, c, [...ink.bodies.slice(1), ...ink.dots]);
      await expect(typedWord(page, 'من')).toBeAttached({ timeout: 6000 });
      await expect(page.locator('.aword').nth(1)).toHaveClass(/is-set/);
    });

    /** Two words' ink computed first, so nothing slows the pen between them; the second `gapF` to the left of the first. */
    async function twoWords(page: Page, first: string, second: string, gapF: number) {
      const g = await flowGeom(page);
      const one = await lineInk(page, first, g.F, g.nextRight, g.baseline, 1.05);
      const left = Math.min(...[...one.bodies, ...one.dots].flat().map((p) => p[0]));
      const two = await lineInk(page, second, g.F, left - gapF * g.F, g.baseline, 1.05);
      return { g, one, two };
    }

    test('F-2 e: two words spaced like print (0.39F), written without a pause, are told apart at once', async ({ page }) => {
      await withSettings(page, { checkPause: 'long' });
      await open(page, 'course/m1-l4/listen');
      const c = await penSession(page);
      const { one, two } = await twoWords(page, 'أنا', 'من', 0.39);
      await writePadPaths(page, c, [...one.bodies, ...one.dots, two.bodies[0]]);
      // At the pen-up of the next word's first stroke: set, long before the 2 s pause.
      const a = await nextSet(page, 0);
      expect(a.word).toBe('أنا');
      expect(a.t - (await rec(page)).ups.at(-1)!).toBeLessThan(400);
      await writePadPaths(page, c, [...two.bodies.slice(1), ...two.dots]);
      const b = await nextSet(page, 1);
      expect(b.word).toBe('من');
      await expect(page.locator('.aword').nth(0)).toHaveClass(/is-set/);
      await expect(page.locator('.aword').nth(1)).toHaveClass(/is-set/);
    });

    test('R-77 F-11 (stated limit): a next word started less than 0.25F away joins the word and is checked with it at the pause', async ({
      page,
    }) => {
      await withSettings(page, { checkPause: 'short' });
      await open(page, 'course/m1-l4/listen');
      const c = await penSession(page);
      const { one, two } = await twoWords(page, 'أنا', 'من', 0.15);
      await writePadPaths(page, c, [...one.bodies, ...one.dots, ...two.bodies, ...two.dots]);
      await expect(bar(page)).toHaveAttribute('data-state', 'wrong', { timeout: 6000 });
      // One check, after the pause, of both words as the first: a miss, and every stroke is the missed word.
      expect((await rec(page)).sets.length).toBe(0);
      expect(await dryAlpha(page, boxOf(two.bodies))).toBeGreaterThan(200);
      expect(await dryAlpha(page, boxOf(one.bodies))).toBeGreaterThan(200);
      await expect(page.locator('.slip-row.is-answer')).toContainText('Word 1 is ');
    });

    for (const setting of ['short', 'normal', 'long'] as const)
      test(`AF-5: the ${setting} pause sets a word ${PAUSE[setting]} ms after the pen-up, with the wait line from 40 percent`, async ({
        page,
      }) => {
        await withSettings(page, { checkPause: setting });
        // "السلام عليكم": السلام has no dots, so no dot grace applies.
        await open(page, 'course/m1-l1/listen');
        const c = await penSession(page);
        await writeLineWord(page, c, 'السلام');
        await expect(typedWord(page, 'السلام')).toBeAttached({ timeout: 6000 });
        const r = await rec(page);
        const up = r.ups.at(-1)!;
        const set = r.sets.find((s) => s.word === 'السلام')!.t;
        const P = PAUSE[setting];
        expect(set - up).toBeGreaterThanOrEqual(P - 5);
        expect(set - up).toBeLessThan(P + 450);
        const wait = r.waits.filter((t) => t > up);
        expect(wait.length).toBe(1);
        expect(wait[0] - up).toBeGreaterThanOrEqual(0.4 * P - 5);
        expect(wait[0] - up).toBeLessThan(0.4 * P + 400);
      });

    test('AF-4: never while the pen is down, never a dot alone, and dots added after the body are not cut off', async ({ page }) => {
      await withSettings(page, { checkPause: 'normal' });
      await open(page, 'course/m1-l4/listen');
      const c = await penSession(page);
      const g = await flowGeom(page);
      // A dot alone: no wait line, no check, however long.
      await writePadPaths(page, c, [[[g.firstRight - 20, g.baseline - 40]]]);
      await page.waitForTimeout(3 * PAUSE.normal);
      expect((await rec(page)).waits).toEqual([]);
      await expect(page.locator('.flow-set')).toHaveCount(0);
      expect(await tries(page)).toBe('0 answering');
      await page.getByRole('button', { name: 'Clear' }).click();

      // The pen held down on the word for three pauses: nothing is checked until it lifts.
      const word = await writeLineWord(page, c, 'أنا', { geom: g });
      const [x, y] = word.paths[0][0];
      await pen(c, 'mousePressed', [g.pad.x + x, g.pad.y + y]);
      for (let i = 0; i < 36; i++) {
        await page.waitForTimeout(100);
        await pen(c, 'mouseMoved', [g.pad.x + x + (i % 2), g.pad.y + y + 1]);
      }
      await expect(page.locator('.flow-set')).toHaveCount(0);
      expect((await rec(page)).waits).toEqual([]);
      await pen(c, 'mouseReleased', [g.pad.x + x, g.pad.y + y + 1]);
      await expect(typedWord(page, 'أنا')).toBeAttached({ timeout: 4000 });

      // Word 2, من: the body, a pause shorter than P, then its dot. One check, after the dot, and it passes.
      const g2 = await flowGeom(page);
      const ink = await lineInk(page, 'من', g2.F, g2.nextRight, g2.baseline, 1.05);
      await writePadPaths(page, c, ink.bodies);
      await page.waitForTimeout(0.5 * PAUSE.normal);
      await expect(page.locator('.flow-set')).toHaveCount(1);
      await writePadPaths(page, c, ink.dots);
      await expect(typedWord(page, 'من')).toBeAttached({ timeout: 4000 });
      await expect(page.locator('.aword').nth(1)).toHaveClass(/is-set/);
      await expect(bar(page)).toHaveAttribute('data-state', 'idle');
    });

    /** Write paths, look away for `ms`, write the rest: the word must be checked once, after the rest, and pass. */
    async function lookThenFinish(page: Page, c: CDPSession, word: string, before: Pt[][], after: Pt[][], ms: number) {
      const box = (await page.locator('.pad').boundingBox())!;
      const onPage = (paths: Pt[][]) => paths.map((p) => p.map(([x, y]): Pt => [box.x + x, box.y + y]));
      const rest = onPage(after);
      await writePadPaths(page, c, before);
      await page.waitForTimeout(ms);
      // Nothing between the look and the rest of the word but this one read.
      const seen = (await rec(page)).sets.length;
      for (const p of rest) await penStroke(c, p);
      expect(seen, `${word} is not cut before the rest`).toBe(0);
      const set = await nextSet(page, 0);
      expect(set.word).toBe(word);
      expect(set.t).toBeGreaterThan((await rec(page)).ups.at(-1)! + PAUSE.normal - 5);
      await expect(page.locator('.aword').nth(0)).toHaveClass(/is-set/);
      expect(await inkPixels(page)).toBe(0);
    }
    /** Write the paths and return the one typed word that follows, checking nothing was set before the last stroke. */
    async function lookThenFinishOnce(page: Page, c: CDPSession, paths: Pt[][]) {
      await writePadPaths(page, c, paths);
      const set = await nextSet(page, 0);
      expect(set.t).toBeGreaterThan((await rec(page)).ups.at(-1)! + PAUSE.normal - 5);
      return set;
    }
    /** Split a pen path into `n` strokes along its length, as a learner writing letter by letter lifts the pen. */
    const pieces = (path: Pt[], n: number) =>
      Array.from({ length: n }, (_, k) =>
        path.slice(Math.floor((k * path.length) / n), Math.floor(((k + 1) * path.length) / n) + 1),
      ).filter((x) => x.length > 1);
    /** Pen paths grouped into a word's parts along the line, rightmost first: paths whose spans come within `join` are one part. */
    const groups = (paths: Pt[][], join: number) => {
      const out: { x0: number; x1: number; paths: Pt[][] }[] = [];
      for (const p of [...paths].sort((a, b) => boxOf([b]).x1 - boxOf([a]).x1)) {
        const b = boxOf([p]);
        const g = out.find((o) => b.x0 <= o.x1 + join && b.x1 >= o.x0 - join);
        if (g) {
          g.x0 = Math.min(g.x0, b.x0);
          g.x1 = Math.max(g.x1, b.x1);
          g.paths.push(p);
        } else out.push({ x0: b.x0, x1: b.x1, paths: [p] });
      }
      return out.map((o) => o.paths);
    };
    const isMark = (path: Pt[], F: number) => {
      const b = boxOf([path]);
      return Math.max(b.x1 - b.x0, b.y1 - b.y0) < 0.3 * F;
    };

    test('AF-4, TO-28 F-1 a: a part written letter by letter, then a 1.5 s look before the last part, is not cut', async ({ page }) => {
      await withSettings(page, { checkPause: 'normal' });
      // "السلام عليكم": ا, then لسلا letter by letter, a look, then م.
      await open(page, 'course/m1-l1/listen');
      const c = await penSession(page);
      const g = await flowGeom(page);
      const ink = await lineInk(page, 'السلام', g.F, g.nextRight, g.baseline, 1.05);
      // The word's parts, from its body paths grouped along the line (right to left): ا, لسلا, م.
      const parts = groups(ink.bodies, 0.05 * g.F);
      expect(parts.length, JSON.stringify(parts.map((p) => boxOf(p)))).toBe(3);
      const [alif, middle, mim] = parts;
      // لسلا as one connected run of ink, then cut into three strokes that meet end to end, as a learner
      // lifting the pen between letters writes it.
      const letters = pieces(middle.flat(), 3);
      await lookThenFinish(page, c, 'السلام', [...alif, ...letters], [...mim, ...ink.dots], 1500);
    });

    test('AF-4, TO-28 F-1 b and d: أفهم with نعم also possible, its dot 1.5 s after the body and hamza, is not cut', async ({ page }) => {
      await withSettings(page, { checkPause: 'normal' });
      // m1-l3, "Answer that you understand a little.": the first word can be أفهم, نعم, قليلا or أنا.
      await open(page, 'course/m1-l3/listen');
      await skipTo(page, 3);
      await expect(page.locator('.ex-sub')).toHaveText('Answer that you understand a little.');
      const c = await penSession(page);
      const g = await flowGeom(page);
      const ink = await lineInk(page, 'أفهم', g.F, g.nextRight, g.baseline, 1.05);
      expect(ink.dots.length).toBe(1);
      await lookThenFinish(page, c, 'أفهم', ink.bodies, ink.dots, 1500);
    });

    test('AF-4, TO-28 F-1 d: the hamza written last, after a 1.5 s look, is not cut off', async ({ page }) => {
      await withSettings(page, { checkPause: 'normal' });
      await open(page, 'course/m1-l4/listen');
      const c = await penSession(page);
      const g = await flowGeom(page);
      const ink = await lineInk(page, 'أنا', g.F, g.nextRight, g.baseline, 1.05);
      const hamza = ink.bodies.filter((p) => isMark(p, g.F));
      expect(hamza.length).toBe(1);
      await lookThenFinish(page, c, 'أنا', [...ink.bodies.filter((p) => !hamza.includes(p)), ...ink.dots], hamza, 1500);
    });

    // TO-53 item A (cold run item 2): Show me this word draws the order the README asks for on the line,
    // the letter's body first and a hamza after it (أ starts with its alif), dots last. Read off the pad's
    // overlay as it plays, so the order is the one a learner sees.
    test('TO-53 A: Show me this word draws أنا alif first, its hamza after the alif, and the dot last', async ({ page }) => {
      await openFresh(page, 'course/ak1-c1/written', itemAt('course/ak1-c1/written', withText('أنا أمريكية')));
      const parts = await showMeParts(page);
      // Alif, hamza, نا, the dot of ن: four parts, the first a tall stroke, the hamza next, above it.
      expect(parts.length, JSON.stringify(parts)).toBe(4);
      const [alif, hamza, rest, dot] = parts;
      expect(alif.box.y1 - alif.box.y0, 'the first part drawn is the alif').toBeGreaterThan(1.6 * (alif.box.x1 - alif.box.x0));
      expect(hamza.box.y1, 'the hamza sits above the alif').toBeLessThanOrEqual(alif.box.y0 + 2);
      expect(hamza.first, 'the hamza starts once the alif is drawn').toBeGreaterThanOrEqual(alif.last);
      expect(rest.box.x1, 'then the piece to its left').toBeLessThan(alif.box.x0);
      expect(dot.first, 'the dot comes last').toBeGreaterThanOrEqual(rest.last);
    });

    // And a learner who copies that order, writing on without resting the pen, is not marked wrong on the
    // next word. Each word's order comes from Show me itself; the second word's Show me is read once the
    // first word is set, then the item opens afresh and both words are written at once, the next 0.39F to
    // the left. أسكن (R-140, pen pass friction 22) is the second word of an answer the Copy item "I live in
    // Chicago." also accepts, so أنا's order there is read where أنا is a model's first word.
    for (const s of [
      { route: 'course/ak1-c1/written', text: 'أنا طالب مصري وأسكن في واشنطن', words: ['أنا', 'طالب'] },
      { route: 'course/ak1-c1/written', text: 'أنا أمريكية', words: ['أنا', 'أمريكية'] },
      { route: 'course/ak1-c1/written', text: 'أسكن في شيكاغو', words: ['أنا', 'أسكن'], firstFrom: 'أنا أمريكية' },
    ])
      test(`TO-53 A: ${s.words.join(' then ')} copied in Show me's order, written on at once, are both right on the first try`, async ({
        page,
      }) => {
        test.setTimeout(90_000);
        const skip = itemAt(s.route, withText(s.text));
        // The second word's Show me, read where it plays once the first word is set.
        await openFresh(page, s.route, skip);
        let c = await penSession(page);
        await writeLineWord(page, c, s.words[0]);
        await expect(typedWord(page, s.words[0])).toBeAttached({ timeout: 8000 });
        await page.waitForTimeout(500);
        const second = await showMeParts(page);
        // The first word's Show me, where it is the word to write first.
        let first: ShownPart[] | undefined;
        if (s.firstFrom) {
          await openFresh(page, s.route, itemAt(s.route, withText(s.firstFrom)));
          first = await showMeParts(page);
        }
        // Now afresh: Show me for the first word, then both words in Show me's order, at once.
        await openFresh(page, s.route, skip);
        c = await penSession(page);
        const g = await flowGeom(page);
        first ??= await showMeParts(page);
        const a = await lineInk(page, s.words[0], g.F, g.nextRight, g.baseline, 1.05);
        const one = inPartsOrder([...a.bodies, ...a.dots], first);
        const b = await lineInk(page, s.words[1], g.F, boxOf(one).x0 - 0.39 * g.F, g.baseline, 1.05);
        const two = inPartsOrder([...b.bodies, ...b.dots], second);
        if (/^[أإآ]/.test(s.words[1])) {
          // What Show me asks: the alif before its hamza, so the next word never starts with a mark.
          const hamzaAt = two.findIndex((q) => boxOf([q]).y1 < boxOf([two[0]]).y0 + 2);
          expect.soft(hamzaAt, `${s.words[1]}: the hamza comes after the alif`).toBeGreaterThan(0);
        }
        await writePadPaths(page, c, [...one, ...two]);
        expect((await nextSet(page, 0)).word).toBe(s.words[0]);
        expect((await nextSet(page, 1)).word).toBe(s.words[1]);
        await expect(page.locator('.aword').nth(0)).toHaveClass(/is-set/);
        await expect(page.locator('.aword').nth(1)).toHaveClass(/is-set/);
        expect((await rec(page)).sets.map((x) => x.word)).toEqual(s.words);
        await expect(bar(page)).not.toHaveAttribute('data-state', 'wrong');
        if ((await page.locator('.aword').count()) === 2)
          await expect(page.locator('.result-detail')).toContainText('Every word right on the first try.');
      });

    test('AF-4, TO-28 F-1 c: a wide gap inside one word: the last part joins because it raises the score', async ({ page }) => {
      await withSettings(page, { checkPause: 'normal' });
      await open(page, 'course/m1-l1/listen');
      const c = await penSession(page);
      const g = await flowGeom(page);
      const ink = await lineInk(page, 'السلام', g.F, g.nextRight, g.baseline, 1.05);
      // م, the last part, moved 0.6F further left than print puts it, written straight after the rest.
      const last = ink.bodies.at(-1)!;
      const shifted = last.map(([x, y]): Pt => [x - 0.6 * g.F, y]);
      await writePadPaths(page, c, [...ink.bodies.slice(0, -1), shifted, ...ink.dots]);
      await page.waitForTimeout(300);
      expect((await rec(page)).sets.length).toBe(0);
      await expect(bar(page)).toHaveAttribute('data-state', 'idle');
      // At the pause it is one word, set whole.
      const set = await nextSet(page, 0);
      expect(set.word).toBe('السلام');
      expect(await inkPixels(page)).toBe(0);
    });

    test('AF-4, R-77 F-13: a last letter drawn from its far end stays in the word', async ({ page }) => {
      await withSettings(page, { checkPause: 'normal' });
      await open(page, 'course/m1-l1/listen');
      const c = await penSession(page);
      const g = await flowGeom(page);
      const ink = await lineInk(page, 'السلام', g.F, g.nextRight, g.baseline, 1.05);
      const parts = groups(ink.bodies, 0.05 * g.F);
      // م drawn from its far (left) end: the pen goes down well left of the word, the stroke comes back to it.
      const mim = parts
        .at(-1)!
        .flat()
        .sort((p, q) => p[0] - q[0]);
      const rest = await lookThenFinishOnce(page, c, [...parts.slice(0, -1).flat(), mim, ...ink.dots]);
      expect(rest.word).toBe('السلام');
    });

    test('AF-4, IV&V Probe M: ما written right, then the next word 0.6F to its left at once, with نعم possible: ما is set right at once', async ({
      page,
    }) => {
      await withSettings(page, { checkPause: 'long' });
      // ak2-l9, "ما زال أخي طالبا": the first word can be ما, نعم or أخي; ما has no dot, نعم one.
      await open(page, 'course/ak2-l9/listen');
      await skipTo(page, 5);
      await expect(page.locator('.ex-sub')).toContainText('still');
      const c = await penSession(page);
      const { one, two } = await twoWords(page, 'ما', 'زال', 0.6);
      await writePadPaths(page, c, [...one.bodies, ...one.dots]);
      await page.waitForTimeout(300);
      await writePadPaths(page, c, [two.bodies[0]]);
      const a = await nextSet(page, 0);
      expect(a.word).toBe('ما');
      expect(a.t - (await rec(page)).ups.at(-1)!).toBeLessThan(400);
      await expect(page.locator('.aword').nth(0)).toHaveClass(/is-set/);
      await expect(bar(page)).toHaveAttribute('data-state', 'idle');
      expect(await tries(page)).toBe('0 answering');
    });

    test('AF-4, IV&V Probe H2: آلاف with the alif apart and a flat madda, a 1.5 s look before the ف dot, is not cut', async ({ page }) => {
      await withSettings(page, { checkPause: 'normal' });
      // ak2-l6, copy "يهاجر آلاف الناس كل عام": word 2 is آلاف (madda, لا, ف with its dot).
      await open(page, 'course/ak2-l6/written');
      await skipTo(page, 2);
      await expect(page.locator('.aword')).toHaveText(['يهاجر', 'آلاف', 'الناس', 'كل', 'عام']);
      const c = await penSession(page);
      await writeAndSet(page, c, ['يهاجر']);
      const g = await flowGeom(page);
      const ink = await lineInk(page, 'آلاف', g.F, g.nextRight, g.baseline, 1.05);
      // The skeleton drops the thin madda, so it is drawn as a learner draws it: a flat stroke over the alif.
      const alif = groups(ink.bodies, 0.05 * g.F)[0].flat();
      const ax = (Math.min(...alif.map((p) => p[0])) + Math.max(...alif.map((p) => p[0]))) / 2;
      const top = Math.min(...alif.map((p) => p[1])) - 0.08 * g.F;
      const madda: Pt[] = Array.from({ length: 8 }, (_, k): Pt => [ax + 0.13 * g.F - k * 0.037 * g.F, top + (k % 2 ? 1 : -1)]);
      expect(isMark(madda, g.F)).toBe(true);
      const box = (await page.locator('.pad').boundingBox())!;
      await writePadPaths(page, c, [...ink.bodies, madda]);
      await page.waitForTimeout(1500);
      const before = (await rec(page)).sets.length;
      for (const d of ink.dots)
        await penStroke(
          c,
          d.map(([x, y]): Pt => [box.x + x, box.y + y]),
        );
      expect(before, 'not cut before the ف dot').toBe(1);
      const set = await nextSet(page, 1);
      expect(set.word).toBe('آلاف');
      await expect(page.locator('.aword').nth(1)).toHaveClass(/is-set/);
    });

    for (const [pause, cut] of [
      ['normal', true],
      ['long', false],
    ] as const)
      test(`AF-4, IV&V Probe B3: لسلا letter by letter with 0.09F joins, a 1.5 s look before م: ${cut ? "cut on Normal (TO-28's stated residual)" : 'kept on Long'}`, async ({
        page,
      }) => {
        await withSettings(page, { checkPause: pause });
        await open(page, 'course/m1-l1/listen');
        const c = await penSession(page);
        const g = await flowGeom(page);
        const ink = await lineInk(page, 'السلام', g.F, g.nextRight, g.baseline, 1.05);
        const [alif, middle, mim] = groups(ink.bodies, 0.05 * g.F);
        // Three letters, each moved left so that 0.09F of paper lies between it and the one before.
        const letters = pieces(middle.flat(), 3);
        let shift = 0;
        const apart = letters.map((p, k) => {
          if (k) shift += Math.max(...p.map((q) => q[0])) - Math.min(...letters[k - 1].map((q) => q[0])) + 0.09 * g.F;
          return p.map(([x, y]): Pt => [x - shift, y]);
        });
        const after = [...mim, ...ink.dots].map((p) => p.map(([x, y]): Pt => [x - shift, y]));
        const box = (await page.locator('.pad').boundingBox())!;
        await writePadPaths(page, c, [...alif, ...apart]);
        await page.waitForTimeout(1500);
        const seen = (await rec(page)).sets.length + ((await bar(page).getAttribute('data-state')) === 'wrong' ? 1 : 0);
        for (const p of after)
          await penStroke(
            c,
            p.map(([x, y]): Pt => [box.x + x, box.y + y]),
          );
        if (cut) expect(seen, 'cut before م').toBe(1);
        else {
          expect(seen, 'kept until م').toBe(0);
          await expect(page.locator('.flow-set').or(page.locator('.checkbar[data-state="wrong"]')).first()).toBeAttached({ timeout: 6000 });
          // One check with every stroke: nothing is left on the line as unchecked ink.
          if (await page.locator('.flow-set').count()) await expect(page.getByRole('button', { name: 'Check word' })).toBeDisabled();
          else expect(await dryAlpha(page, boxOf(after))).toBeGreaterThan(200);
        }
      });

    // R-87 part 1 (TO-30 IV&V F-1): the size floor is 0.6 of the narrowest live target's centreline, not
    // of its print advance. R-90: a pass ends a word under the floor only at the next-word split. R-91:
    // the pause never checks a word under the floor; if it passes, Check word is cued instead. The
    // shortest course words at three hand sizes, by the pause and at the next word's first stroke, on the
    // default Normal pause. The second word is written as a hand writes it (handOrder), 0.39F to the left.
    // Each item is found by its Arabic text, and its first word is checked against the pinned word
    // alone, so the wait promised is P as when the pins were measured (TO-47). Since the answer pool
    // (TO-44), the copy items "لا أفهم" and "لم أسافر إلى مصر" also take أنا, whose hamza and dot keep
    // the grace on, so لا is pinned on the same sentence written from dictation in the same lesson,
    // and لم on the chapter's dictation "لم أجد عملا في القاهرة".
    const SHORT = [
      // IV&V P2: "لا أفهم". At 0.75x the skeleton ink of لا is under the floor at both sizes.
      { w: 'لا', next: 'أفهم', route: 'course/m1-l3/together', text: 'لا أفهم', underFloorAt: [0.75] },
      // IV&V B2: "ما اسمك", from memory.
      { w: 'ما', next: 'اسمك', route: 'course/m1-l2/written', text: 'ما اسمك', underFloorAt: [] },
      { w: 'لم', next: 'أجد', route: 'course/ak1-c13/listen', text: 'لم أجد عملا في القاهرة', underFloorAt: [] },
      { w: 'أنا', next: 'من', route: 'course/m1-l4/listen', text: 'أنا من مصر', underFloorAt: [] },
      // The skeleton ink of لقد drops a piece of the ق, so at 0.75x it is under the floor too.
      { w: 'لقد', next: 'فازت', route: 'course/ak3-l1/written', text: 'لقد فازت روايتها بجائزة كبيرة', underFloorAt: [0.75] },
      { w: 'في', next: 'وقت', route: 'course/ak1-c6/written', text: 'في وقت الفراغ أحب القراءة والسباحة', underFloorAt: [] },
    ];
    for (const s of SHORT)
      test(`R-87, R-90, R-91, IV&V F-1: ${s.w} at 0.75x, 1x and 1.3x is set right by the pause${s.underFloorAt.length ? ' (under the floor: by the cued Check word)' : ''} and by the next word's first stroke`, async ({
        page,
      }) => {
        test.setTimeout(150_000);
        expect(firstTargets(s.route, s.text), `${s.route} "${s.text}": word 1 is checked against ${s.w} alone`).toEqual([s.w]);
        const skip = itemAt(s.route, withText(s.text));
        for (const scale of [0.75, 1, 1.3])
          for (const how of ['pause', 'next'] as const) {
            const at = `${s.w} ${scale}x by ${how}`;
            const under = s.underFloorAt.includes(scale);
            await openFresh(page, s.route, skip);
            const c = await penSession(page);
            const g = await flowGeom(page);
            const floor = Number(await page.locator('.flow-layer').getAttribute('data-floor'));
            const one = handOrder(await lineInk(page, s.w, g.F, g.nextRight, g.baseline, scale), g.F);
            const b1 = boxOf(one);
            expect(b1.x1 - b1.x0 < floor, `${at}: ink ${((b1.x1 - b1.x0) / g.F).toFixed(3)}F, floor ${(floor / g.F).toFixed(3)}F`).toBe(
              under,
            );
            const two = handOrder(await lineInk(page, s.next, g.F, b1.x0 - 0.39 * g.F, g.baseline, 1.05), g.F);
            if (how === 'pause' && under) {
              // Under the floor it passes, so after the pause Check word is cued: nothing is checked, no wait line.
              await writePadPaths(page, c, one);
              const check = page.getByRole('button', { name: 'Check word' });
              await expect(check, at).toHaveClass(/is-cued/, { timeout: 6000 });
              const r = await rec(page);
              expect(r.cues[0] - r.ups.at(-1)!, at).toBeGreaterThan(PAUSE.normal - 5);
              expect(r.cues[0] - r.ups.at(-1)!, at).toBeLessThan(PAUSE.normal * 1.75 + 600);
              expect(r.sets, at).toEqual([]);
              expect(r.waits, at).toEqual([]);
              expect(await tries(page), at).toBe('0 answering');
              await expect(page.locator('.checkbar-live'), at).toHaveText('Tap Check word to check this word.');
              // The pulse runs (no reduced motion here).
              expect(await check.evaluate((b) => b.getAnimations().length), at).toBeGreaterThan(0);
              await check.click();
              expect((await nextSet(page, 0)).word, at).toBe(s.w);
              await expect(page.locator('.checkbar-live'), at).toHaveText('');
              await page.waitForTimeout(450);
              await writePadPaths(page, c, two);
            } else if (how === 'pause') {
              await writePadPaths(page, c, one);
              const set = await nextSet(page, 0);
              const up = (await rec(page)).ups.at(-1)!;
              expect(set.word, at).toBe(s.w);
              // Set by the pause: P after the pen-up, or P plus the grace while another target's marks are pending.
              expect(set.t - up, at).toBeGreaterThan(PAUSE.normal - 5);
              expect(set.t - up, at).toBeLessThan(PAUSE.normal * 1.75 + 600);
              expect((await rec(page)).cues, at).toEqual([]);
              await page.waitForTimeout(450);
              await writePadPaths(page, c, two);
            } else {
              // Skip's clicks are pen-ups too: count from here.
              const n0 = (await rec(page)).ups.length;
              await writePadPaths(page, c, [...one, ...two]);
              const set = await nextSet(page, 0);
              const r = await rec(page);
              expect(set.word, at).toBe(s.w);
              // At the pen-up of the next word's first stroke, long before a pause, under the floor or not (R-90).
              expect(set.t - r.ups[n0 + one.length], at).toBeLessThan(400);
            }
            expect((await nextSet(page, 1)).word, at).toBe(s.next);
            await expect(page.locator('.aword').nth(0), at).toHaveClass(/is-set/);
            await expect(page.locator('.aword').nth(1), at).toHaveClass(/is-set/);
            // No miss: every try so far was a first try, right.
            expect(
              (await rec(page)).sets.map((x) => x.word),
              at,
            ).toEqual([s.w, s.next]);
            await expect(bar(page), at).not.toHaveAttribute('data-state', 'wrong');
            if ((await page.locator('.aword').count()) === 2) {
              await expect(bar(page), at).toHaveAttribute('data-state', 'correct');
              await expect(page.locator('.result-detail'), at).toContainText('Every word right on the first try.');
            }
          }
      });

    // TO-42A item A (40A-01, 40C-01): the piece after a letter that does not join (the final alif of هذا
    // and جدا) is part of its word, at the font's own shape and spacing (the skeleton ink, R-72), with
    // its dot written after the alif or before it, at 0.8x, 1x and 1.3x: set right on the first try by
    // the pause, and by the next word's first stroke written 0.39F to its left at once.
    const NONJOIN = [
      { w: 'هذا', route: 'course/m1-l5/written', text: 'هذا كتاب' },
      { w: 'جدا', route: 'course/ak1-c5/written', text: 'الشتاء بارد جدا' },
    ];
    for (const n of NONJOIN)
      for (const order of ['dot after the alif', 'dot before the alif'] as const)
        test(`TO-42A A, 40A-01: ${n.w} with the ${order}, at 0.8x, 1x and 1.3x, is one word, right on the first try`, async ({ page }) => {
          test.setTimeout(240_000);
          await withSettings(page, { checkPause: 'normal' });
          const { ex } = itemOf(n.route, withText(n.text));
          expect(ex.answers ?? [], `${n.route} "${n.text}" has one answer`).toEqual([]);
          const words = splitWords(n.text);
          const k = words.indexOf(n.w);
          const next = words[k + 1];
          const skip = itemAt(n.route, withText(n.text));
          for (const scale of [0.8, 1, 1.3])
            for (const how of ['pause', 'next'] as const) {
              const at = `${n.w} ${order} ${scale}x by ${how}`;
              await openFresh(page, n.route, skip);
              const c = await penSession(page);
              await writeAndSet(page, c, words.slice(0, k));
              const g = await flowGeom(page);
              const ink = await lineInk(page, n.w, g.F, g.nextRight, g.baseline, scale);
              // lineInk gives the bodies right to left: the alif is the last body.
              expect(ink.dots.length, at).toBe(1);
              const paths =
                order === 'dot after the alif'
                  ? [...ink.bodies, ...ink.dots]
                  : [...ink.bodies.slice(0, -1), ...ink.dots, ink.bodies.at(-1)!];
              const left = boxOf(paths).x0;
              const after = next ? await lineInk(page, next, g.F, left - 0.39 * g.F, g.baseline, 1.05) : null;
              if (how === 'pause' || !after) {
                const n0 = (await rec(page)).ups.length;
                await writePadPaths(page, c, paths);
                const set = await nextSet(page, k);
                expect(set.word, at).toBe(n.w);
                // Set by the pause, not at the alif's pen-up. A word cut before its alif is set at once,
                // even where the rest passes as the word: on 5114e65, جد with its dot passes as جدا, is set
                // 50 to 80 ms after the alif's pen-up and the alif is dropped (1x at both sizes).
                expect(set.t - (await rec(page)).ups[n0 + paths.length - 1], at).toBeGreaterThan(PAUSE.normal / 2);
                if (after) {
                  await page.waitForTimeout(450);
                  await writePadPaths(page, c, [...after.bodies, ...after.dots]);
                }
              } else {
                const n0 = (await rec(page)).ups.length;
                await writePadPaths(page, c, [...paths, ...after.bodies, ...after.dots]);
                const set = await nextSet(page, k);
                expect(set.word, at).toBe(n.w);
                // Set at the pen-up of the next word's first stroke, not before it (the alif is not cut off).
                expect(set.t, at).toBeGreaterThan((await rec(page)).ups[n0 + paths.length - 1]);
              }
              if (next) expect((await nextSet(page, k + 1)).word, at).toBe(next);
              await expect(page.locator('.aword').nth(k), at).toHaveClass(/is-set/);
              expect(
                (await rec(page)).sets.map((x) => x.word),
                at,
              ).toEqual(words.slice(0, next ? k + 2 : k + 1));
              await expect(bar(page), at).not.toHaveAttribute('data-state', 'wrong');
            }
        });

    test('R-98: a stroke cancelled mid-word on the line is erased and never checked; the strokes before it stay', async ({ page }) => {
      await withSettings(page, { checkPause: 'normal' });
      await open(page, 'course/m1-l4/listen');
      await page.evaluate(() =>
        document.addEventListener('pointerdown', (e) => ((window as unknown as { __pid: number }).__pid = e.pointerId), true),
      );
      const c = await penSession(page);
      const g = await flowGeom(page);
      const ink = await lineInk(page, 'أنا', g.F, g.nextRight, g.baseline, 1.05);
      const paths = handOrder(ink, g.F);
      await writePadPaths(page, c, paths.slice(0, 1));
      // A stroke 0.8F to the left, where the next word would start, taken by the system halfway (a palm, a gesture).
      const x0 = boxOf(paths).x0 - 0.8 * g.F;
      const stray: Pt[] = Array.from({ length: 10 }, (_, k): Pt => [x0 - k * 0.05 * g.F, g.baseline - 0.1 * g.F]);
      await pen(c, 'mousePressed', [g.pad.x + stray[0][0], g.pad.y + stray[0][1]]);
      for (const p of stray.slice(1, 6)) await pen(c, 'mouseMoved', [g.pad.x + p[0], g.pad.y + p[1]]);
      await page.evaluate(() =>
        document.querySelector('.pad')!.dispatchEvent(
          new PointerEvent('pointercancel', {
            pointerId: (window as unknown as { __pid: number }).__pid,
            pointerType: 'pen',
            bubbles: true,
          }),
        ),
      );
      await pen(c, 'mouseReleased', [g.pad.x + stray[5][0], g.pad.y + stray[5][1]]);
      // Erased: no ink where it was; the stroke before it is still there; nothing was checked or set.
      expect(await dryAlpha(page, boxOf([stray.slice(0, 6)]))).toBe(0);
      expect(await dryAlpha(page, boxOf(paths.slice(0, 1)))).toBeGreaterThan(200);
      expect((await rec(page)).sets).toEqual([]);
      expect(await tries(page)).toBe('0 answering');
      await expect(page.getByRole('button', { name: 'Check word' })).toBeEnabled();
      // The word goes on from the stroke before it and is set right, on its first try.
      await writePadPaths(page, c, paths.slice(1));
      expect((await nextSet(page, 0)).word).toBe('أنا');
      await expect(page.locator('.aword').nth(0)).toHaveClass(/is-set/);
      await expect(bar(page)).not.toHaveAttribute('data-state', 'wrong');
    });

    // TO-42A item J (40C-02, 40C-03): items whose answers start with different words take every
    // accepted answer, word by word, on the first try (answers.spec checks every such item course-wide).
    const MULTI = [
      // 40C-02: هذا was set as سوء, the first word of the shorter answer, and every later word missed.
      { route: 'course/ak2-l5/together', text: 'هذا سوء تفاهم بسيط' },
      // 40C-02: هذا was set as لا, the first word of another answer.
      { route: 'course/ak2-l9/listen', text: 'هذا ليس خبرا سياسيا' },
      // 40C-03: عندي missed 6 of 6, though it passes where it is the only answer.
      { route: 'course/ak2-l1/listen', text: 'عندي سيارة' },
      { route: 'course/ak2-l6/listen', text: 'عندي جواز سفر' },
      { route: 'course/ak2-l6/listen', text: 'عندي تأشيرة' },
    ];
    for (const mi of MULTI)
      test(`TO-42A J, 40C-02 and 40C-03: ${mi.route} "${mi.text}" takes every accepted answer, word by word`, async ({ page }) => {
        test.setTimeout(300_000);
        await withSettings(page, { checkPause: 'short' });
        const { ex } = itemOf(mi.route, withText(mi.text));
        const answers = [ex.text, ...(ex.answers ?? []).map((a) => a.text)];
        expect(
          new Set(answers.map((a) => splitWords(a)[0])).size,
          `${mi.route} "${mi.text}": answers start with different words`,
        ).toBeGreaterThan(1);
        const skip = itemAt(mi.route, withText(mi.text));
        for (const answer of answers) {
          const words = splitWords(answer);
          await openFresh(page, mi.route, skip);
          const c = await penSession(page);
          await writeAndSet(page, c, words);
          // A full answer that a longer one starts with waits for Done.
          if (await page.locator('.flow-done').count()) await page.locator('.flow-done').click();
          await expect(bar(page), answer).toHaveAttribute('data-state', 'correct');
          await expect(page.locator('.result-detail'), answer).toContainText('Every word right on the first try.');
          expect(
            (await rec(page)).sets.map((x) => x.word),
            answer,
          ).toEqual(words);
          await expect(page.locator('.reveal-answer'), answer).toHaveText(`Answer: ${answer}`);
        }
      });

    test('R-91: with reduced motion the cue is a still ring on Check word, with no pulse', async ({ page }) => {
      await withSettings(page, { motion: 'reduced' });
      await open(page, 'course/m1-l3/written');
      await skipTo(page, 3);
      const c = await penSession(page);
      const g = await flowGeom(page);
      await writePadPaths(page, c, handOrder(await lineInk(page, 'لا', g.F, g.nextRight, g.baseline, 0.75), g.F));
      const check = page.getByRole('button', { name: 'Check word' });
      await expect(check).toHaveClass(/is-cued/, { timeout: 6000 });
      expect(await check.evaluate((b) => b.getAnimations().length)).toBe(0);
      expect(await check.evaluate((b) => getComputedStyle(b).outlineStyle)).toBe('solid');
      await expect(page.locator('.checkbar-live')).toHaveText('Tap Check word to check this word.');
      // More ink takes the cue away until the boundary is asked again.
      await writePadPaths(page, c, [[[g.nextRight - 0.05 * g.F, g.baseline - 0.9 * g.F]]]);
      await expect(check).not.toHaveClass(/is-cued/);
    });

    test('R-87, IV&V P3: m1-l5 "Answer no: this is a book." with لا هذا كتاب written at once, each word set right', async ({ page }) => {
      await open(page, 'course/m1-l5/listen');
      await skipTo(page, itemAt('course/m1-l5/listen', withPrompt('Answer no: this is a book.')));
      await expect(page.locator('.ex-sub')).toContainText('Answer no');
      const c = await penSession(page);
      const g = await flowGeom(page);
      const la = handOrder(await lineInk(page, 'لا', g.F, g.nextRight, g.baseline, 1), g.F);
      const ink = await lineInk(page, 'هذا', g.F, boxOf(la).x0 - 0.39 * g.F, g.baseline, 1.05);
      // The skeleton drops the tail of ذ, which leaves its alif 0.4F away where print has 0.09F, past the
      // 0.25F gap (TO-28 F-1 c). A hand writes the tail, which ends near the alif: write it along the line from
      // the foot of ذ to 0.12F short of the alif. (Moving the alif onto the tail's place instead, as before
      // TO-56, made ink that fits هذ better than هذا, which the last-letter check refuses.)
      const alif = ink.bodies.reduce((a, q) => (boxOf([q]).x1 < boxOf([a]).x1 ? q : a));
      const dhal = ink.bodies.filter((q) => q !== alif).reduce((a, q) => (boxOf([q]).x0 < boxOf([a]).x0 ? q : a));
      const foot = dhal.reduce((a, p) => (p[1] > a[1] || (p[1] === a[1] && p[0] < a[0]) ? p : a));
      const tail: Pt[] = [foot];
      for (let x = foot[0] - 3; x > boxOf([alif]).x1 + 0.12 * g.F; x -= 3) tail.push([x, foot[1]]);
      const hadha = handOrder({ bodies: ink.bodies.flatMap((q) => (q === dhal ? [q, tail] : [q])), dots: ink.dots }, g.F);
      const n0 = (await rec(page)).ups.length;
      await writePadPaths(page, c, [...la, ...hadha]);
      const a = await nextSet(page, 0);
      expect(a.word).toBe('لا');
      expect(a.t - (await rec(page)).ups[n0 + la.length]).toBeLessThan(400);
      expect((await nextSet(page, 1)).word).toBe('هذا');
      await page.waitForTimeout(450);
      await writeLineWord(page, c, 'كتاب');
      expect((await nextSet(page, 2)).word).toBe('كتاب');
      await expect(bar(page)).toHaveAttribute('data-state', 'correct');
      await expect(page.locator('.result-detail')).toContainText('Every word right on the first try.');
      expect(await inkPixels(page)).toBe(0);
    });

    // The stated residual (R-90, R-91; fix round 2's slow-writer probe): a word written stroke by stroke
    // with a look longer than the wait the rules promise (P, or P + 0.75P while marks or parts are
    // pending) is checked at the pause once the part already written is over the floor. In 16 of these
    // 20 runs (10 here at each size) the part passes as the word and is set, the rest left as unchecked
    // ink; in 4 it is a miss: لقد at both sizes, and since TO-56 لم at 390x844, whose part before the look
    // (every body stroke but the last) fits لم without its last letter better than لم, so the last-letter
    // check refuses it instead of setting it. The Long pause covers a look up to its pause (2 s), and up to 3.5 s
    // while marks or parts are pending. The items are the SHORT pins' items, found by their Arabic text,
    // each with the pinned word as its only first word, so the promised wait is P (TO-47).
    const RESIDUAL = {
      la: { w: 'لا', route: 'course/m1-l3/together', text: 'لا أفهم', split: (k: Pt[][]) => [k.slice(0, 1), k.slice(1)] },
      ma: { w: 'ما', route: 'course/m1-l2/written', text: 'ما اسمك', split: (k: Pt[][]) => [k.slice(0, 1), k.slice(1)] },
      lam: { w: 'لم', route: 'course/ak1-c13/listen', text: 'لم أجد عملا في القاهرة', split: (k: Pt[][]) => [k.slice(0, -1), k.slice(-1)] },
      ana: { w: 'أنا', route: 'course/m1-l4/listen', text: 'أنا من مصر', split: null },
      laqad: {
        w: 'لقد',
        route: 'course/ak3-l1/written',
        text: 'لقد فازت روايتها بجائزة كبيرة',
        split: (k: Pt[][]) => [k.slice(0, -1), k.slice(-1)],
      },
    } as const;
    /** Open a RESIDUAL item afresh, after checking that its first word is checked against the pinned word alone. */
    async function openResidual(page: Page, key: keyof typeof RESIDUAL) {
      const r = RESIDUAL[key];
      expect(firstTargets(r.route, r.text), `${r.route} "${r.text}": word 1 is checked against ${r.w} alone`).toEqual([r.w]);
      await openFresh(page, r.route, itemAt(r.route, withText(r.text)));
    }
    const RESIDUAL_RUNS: [keyof typeof RESIDUAL, number, number, 'set' | 'miss'][] = [
      ['la', 1, 1500, 'set'],
      ['la', 1, 2500, 'set'],
      ['la', 1.3, 1500, 'set'],
      ['la', 1.3, 2500, 'set'],
      ['ma', 1.3, 1500, 'set'],
      ['ma', 1.3, 2500, 'set'],
      ['lam', 0.75, 1500, W === 390 ? 'miss' : 'set'],
      ['lam', 0.75, 2500, W === 390 ? 'miss' : 'set'],
      ['ana', 0.75, 2500, 'set'],
      ['laqad', 1.3, 2500, 'miss'],
    ];
    /** The strokes before the look and after it, in pad px: a body part, or for أنا everything but the hamza. */
    async function lookSplit(page: Page, key: keyof typeof RESIDUAL, scale: number) {
      const r = RESIDUAL[key];
      const g = await flowGeom(page);
      const ink = await lineInk(page, r.w, g.F, g.nextRight, g.baseline, scale);
      if (!r.split) {
        const hamza = ink.bodies.filter((q) => isMark(q, g.F));
        expect(hamza.length).toBe(1);
        return { before: [...ink.bodies.filter((q) => !hamza.includes(q)), ...ink.dots], after: hamza };
      }
      const [before, after] = r.split(ink.bodies);
      return { before, after: [...after, ...ink.dots] };
    }
    async function lookAndRest(page: Page, key: keyof typeof RESIDUAL, scale: number, look: number) {
      await openResidual(page, key);
      const c = await penSession(page);
      const { before, after } = await lookSplit(page, key, scale);
      const box = (await page.locator('.pad').boundingBox())!;
      await writePadPaths(page, c, before);
      await page.waitForTimeout(look);
      const seen = (await rec(page)).sets.map((x) => x.word);
      const missed = (await bar(page).getAttribute('data-state')) === 'wrong';
      for (const q of after)
        await penStroke(
          c,
          q.map(([x, y]): Pt => [box.x + x, box.y + y]),
        );
      return { seen, missed };
    }
    test('R-104 concern 2 (TO-47 IV&V F-2): on the m1-l3 copy "لا أفهم", which also takes أنا, the first word waits P + 0.75P', async ({
      page,
    }) => {
      // The pool (TO-44) gave this copy item أنا لا أفهم too, so word 1 is checked against لا and أنا, and
      // أنا's hamza and dot keep the dot grace on while the ink of لا has no marks: 1200 + 900 ms on Normal.
      const route = 'course/m1-l3/written';
      expect(firstTargets(route, 'لا أفهم').sort()).toEqual(['أنا', 'لا'].sort());
      await withSettings(page, { checkPause: 'normal' });
      await open(page, route);
      await skipTo(page, itemAt(route, withText('لا أفهم')));
      await expect(page.locator('.pad.is-flow')).toBeVisible();
      const c = await penSession(page);
      const g = await flowGeom(page);
      await writePadPaths(page, c, handOrder(await lineInk(page, 'لا', g.F, g.nextRight, g.baseline, 1), g.F));
      const set = await nextSet(page, 0);
      const up = (await rec(page)).ups.at(-1)!;
      expect(set.word).toBe('لا');
      expect(set.t - up).toBeGreaterThan(PAUSE.normal * 1.75 - 5);
      expect(set.t - up).toBeLessThan(PAUSE.normal * 1.75 + 600);
    });

    test('R-90 (stated residual): a look longer than the promised wait checks the part already written, on Normal', async ({ page }) => {
      test.setTimeout(180_000);
      for (const [key, scale, look, then] of RESIDUAL_RUNS) {
        const at = `${RESIDUAL[key].w} ${scale}x, ${look} ms look`;
        const { seen, missed } = await lookAndRest(page, key, scale, look);
        if (then === 'set') {
          // The part passes as the word: set before the rest was written, which stays as unchecked ink.
          expect(seen, at).toEqual([RESIDUAL[key].w]);
          expect(missed, at).toBe(false);
          await expect(page.getByRole('button', { name: 'Check word' }), at).toBeEnabled();
        } else {
          expect(seen, at).toEqual([]);
          expect(missed, at).toBe(true);
        }
      }
    });
    test('R-90 (stated residual): the Long pause keeps the same words whole', async ({ page }) => {
      test.setTimeout(120_000);
      await withSettings(page, { checkPause: 'long' });
      for (const [key, scale, look] of [
        ['la', 1, 1500],
        ['ma', 1.3, 1500],
        ['lam', 0.75, 1500],
        ['ana', 0.75, 2500],
        ['laqad', 1.3, 2500],
      ] as const) {
        const at = `${RESIDUAL[key].w} ${scale}x, ${look} ms look, Long`;
        const { seen, missed } = await lookAndRest(page, key, scale, look);
        expect(seen, at).toEqual([]);
        expect(missed, at).toBe(false);
        expect((await nextSet(page, 0)).word, at).toBe(RESIDUAL[key].w);
        await expect(page.getByRole('button', { name: 'Check word' }), at).toBeDisabled();
      }
    });

    // The cue's side of the same residual (R-91; TO-30 IV&V round 2, R2-1): the first stroke of لا or ما
    // at 0.75x is under the floor and passes as the whole word, so after a look longer than the pause
    // Check word is cued, and pressing it sets the word from that one stroke. The rest of the word,
    // written after, is left as unchecked ink for the next check. 12 of the 88 slow-writer runs.
    test('R-91 (stated residual): the first stroke of لا or ما at 0.75x with a 2.5 s look cues Check word, which sets the word from that stroke', async ({
      page,
    }) => {
      test.setTimeout(120_000);
      for (const key of ['la', 'ma'] as const) {
        const w = RESIDUAL[key].w;
        const at = `${w} 0.75x, first stroke, 2500 ms look`;
        await openResidual(page, key);
        const c = await penSession(page);
        const { before, after } = await lookSplit(page, key, 0.75);
        expect(before.length, at).toBe(1);
        await writePadPaths(page, c, before);
        await page.waitForTimeout(2500);
        const check = page.getByRole('button', { name: 'Check word' });
        await expect(check, at).toHaveClass(/is-cued/);
        const r = await rec(page);
        expect(r.cues.length, at).toBe(1);
        expect(r.cues[0] - r.ups.at(-1)!, at).toBeGreaterThan(PAUSE.normal - 5);
        expect(r.sets, at).toEqual([]);
        expect(await tries(page), at).toBe('0 answering');
        await expect(page.locator('.checkbar-live'), at).toHaveText('Tap Check word to check this word.');
        await check.click();
        expect((await nextSet(page, 0)).word, at).toBe(w);
        await expect(bar(page), at).not.toHaveAttribute('data-state', 'wrong');
        await expect(page.locator('.aword').nth(0), at).toHaveClass(/is-set/);
        // The rest of the word comes after it is set: unchecked ink, not part of the word.
        await page.waitForTimeout(450);
        await writePadPaths(page, c, after);
        await expect(check, at).toBeEnabled();
        expect(
          (await rec(page)).sets.map((x) => x.word),
          at,
        ).toEqual([w]);
      }
    });

    test('AF-3, RT-14: a miss in place, the retry by pen right with no XP, decided once at the end, and back in review', async ({
      page,
    }) => {
      // Normal: the retry's first stroke is checked on screen before the rest of the word is written.
      await withSettings(page, { checkPause: 'normal' });
      await open(page, 'course/m1-l4/listen');
      const c = await penSession(page);
      const t0 = await today(page);
      await writeAndSet(page, c, ['أنا']);
      // Word 2 without its dot: checked by the pause, a miss marked in place.
      const missed = await writeLineWord(page, c, 'من', { dots: false });
      await expect(bar(page)).toHaveAttribute('data-state', 'wrong');
      await expect(bar(page).locator('.checkbar-actions .btn')).toHaveText(['Skip word', 'Try again']);
      await expect(page.locator('.slip-row.is-answer')).toContainText('Word 2 is ');
      await expect(page.locator('.flow-cue.is-miss')).toBeVisible();
      await expect.poll(() => inkPixels(page, '.pad', 3)).toBeGreaterThan(0);
      expect(await dryAlpha(page, boxOf(missed.paths))).toBeGreaterThan(200);
      // Word 1's print stays.
      await expect(typedWord(page, 'أنا')).toBeAttached();
      expect(await tries(page)).toBe('1 wrong');
      // A W1 from the pause: the first pen-down is Try again, and its stroke starts the retry.
      const g = await flowGeom(page);
      const right = await lineInk(page, 'من', g.F, g.nextRight, g.baseline, 1.05);
      await writePadPaths(page, c, [right.bodies[0]]);
      await expect(bar(page)).toHaveAttribute('data-state', 'idle');
      await expect(bar(page).locator('.retry-note')).toHaveText('Try again. No XP for this one.');
      await expect(page.locator('.flow-cue.is-miss')).toHaveCount(0);
      expect(await inkPixels(page, '.pad', 3)).toBe(0);
      expect(await tries(page)).toBe('1 answering');
      await writePadPaths(page, c, [...right.bodies.slice(1), ...right.dots]);
      await expect(typedWord(page, 'من')).toBeAttached({ timeout: 6000 });
      await expect(typedWord(page, 'من').locator('.flow-cue.is-fixed')).toBeAttached();
      await expect(page.locator('.aword').nth(1)).toHaveClass(/is-fixed/);
      await expect(bar(page).locator('.retry-note')).toHaveCount(0);
      expect(await today(page)).toEqual(t0);
      await writeAndSet(page, c, ['مصر']);
      // Decided once, at its last word: a miss, 0 XP, one answer counted.
      await expect(bar(page)).toHaveAttribute('data-state', 'correct');
      await expect(page.locator('.result-title')).toHaveText('Sentence done');
      await expect(page.locator('.result-detail')).toContainText('2 of 3 words right on the first try.');
      // 40C-21: the ring agrees with the count, never 100 beside it.
      await expect(bar(page).locator('.score-ring')).toHaveText('67');
      await expect(bar(page).locator('.score-ring')).toHaveAttribute('aria-label', '2 of 3 words right on the first try');
      await expect(page.locator('.xp-pop')).toHaveCount(0);
      expect(await today(page)).toEqual({ xp: t0.xp, items: t0.items + 1 });
      await bar(page).getByRole('button', { name: 'Continue' }).click();
      const review = await page.evaluate(() => JSON.parse(localStorage.getItem('qalam.review.v1') ?? '{}'));
      const entry = Object.entries(review).find(([key]) => key.includes('أنا من مصر')) as [string, { misses: number }] | undefined;
      expect(entry?.[1].misses).toBe(1);
      for (let guard = 0; guard < 30 && !(await page.locator('.runner-main > .retry-note').count()); guard++) await skipItem(page);
      await expect(page.locator('.runner-main > .retry-note')).toHaveText('Another try at one you missed.');
    });

    test('AF-3: a retry missed gives W2, Show answer gives S, and Continue fills the word in red with no sweep', async ({ page }) => {
      await withSettings(page, { checkPause: 'short' });
      await open(page, 'course/m1-l4/listen');
      const c = await penSession(page);
      await writeAndSet(page, c, ['أنا']);
      await writeLineWord(page, c, 'من', { dots: false });
      await expect(bar(page).locator('.checkbar-actions .btn')).toHaveText(['Skip word', 'Try again']);
      await bar(page).getByRole('button', { name: 'Try again' }).click();
      // By the button: the banner in the bar takes focus.
      await expect(bar(page).locator('.retry-note')).toBeFocused();
      await writeLineWord(page, c, 'من', { dots: false });
      await expect(bar(page).locator('.checkbar-actions .btn')).toHaveText(['Show answer', 'Continue']);
      await expect(page.locator('.flow-cue.is-miss')).toBeVisible();
      await expect(page.locator('.aword').nth(1)).not.toHaveClass(/is-shown/);
      await bar(page).getByRole('button', { name: 'Show answer' }).click();
      // 40C-22: the missed word fills its slot in the answer line, and the one button says what it does.
      await expect(bar(page).locator('.checkbar-actions .btn')).toHaveText(['Next word']);
      await expect(page.locator('.aword').nth(1)).toHaveClass(/is-shown/);
      await expect(page.locator('.aword').nth(1)).toHaveText('من');
      await expect(page.locator('.slip-row.is-answer')).toContainText('Word 2 is ');
      const before = (await rec(page)).sets.length;
      await bar(page).getByRole('button', { name: 'Next word' }).click();
      await expect(page.locator('.flow-set.is-skipped')).toBeAttached();
      const set = (await rec(page)).sets[before];
      expect(set).toMatchObject({ word: 'من', sweeping: false });
      expect(await page.locator('.flow-set.is-sweeping').count()).toBe(0);
      await expect(page.locator('.aword').nth(1)).toHaveClass(/is-skipped/);
      expect(
        await page
          .locator('.aword')
          .nth(1)
          .evaluate((e) => getComputedStyle(e).animationDelay),
      ).toBe('0s');
      await expect(page.locator('.flow-cue.is-miss')).toHaveCount(0);
      await expect(bar(page)).toHaveAttribute('data-state', 'idle');
    });

    /** Word 2 written without its dot, then word 3's first stroke started 0.8F to its left: the check at that stroke's pen-up misses. */
    async function missAtNextWord(page: Page, c: CDPSession) {
      await writeAndSet(page, c, ['أنا']);
      const missed = await writeLineWord(page, c, 'من', { dots: false });
      const g = missed.geom;
      const next = await lineInk(page, 'مصر', g.F, missed.left - 0.8 * g.F, g.baseline, 1.05);
      return { missed, g, s1: next.bodies[0] };
    }

    /** Check word pressed while the pen is down (Enter here): the other way a check can fire mid-stroke. */
    async function missMidStroke(page: Page, c: CDPSession) {
      const m = await missAtNextWord(page, c);
      const { g, s1 } = m;
      const half = Math.floor(s1.length / 2);
      await pen(c, 'mousePressed', [g.pad.x + s1[0][0], g.pad.y + s1[0][1]]);
      for (const p of s1.slice(1, half)) await pen(c, 'mouseMoved', [g.pad.x + p[0], g.pad.y + p[1]]);
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
      await page.keyboard.press('Enter');
      return { ...m, half };
    }

    /** Sample the pad's, the head's and the answer line's boxes, and the bar, every frame while a pointer is down. */
    const startSampler = (page: Page) =>
      page.evaluate(() => {
        const w = window as unknown as { __samples: string[]; __sampling: boolean };
        w.__samples = [];
        w.__sampling = false;
        const r = (s: string) => JSON.stringify(document.querySelector(s)?.getBoundingClientRect());
        const tick = () => {
          if (w.__sampling)
            w.__samples.push(
              `${r('.pad')}|${r('.write-head')}|${r('.answer')}|${document.querySelector('.checkbar')?.getAttribute('data-state')}`,
            );
          requestAnimationFrame(tick);
        };
        tick();
        document.addEventListener('pointerdown', () => ((w.__samples = []), (w.__sampling = true)), true);
        document.addEventListener('pointerup', () => (w.__sampling = false), true);
      });
    const samples = (page: Page) => page.evaluate(() => (window as unknown as { __samples: string[] }).__samples.slice());

    /** After W1 with one held stroke `s1`: a second stroke 200 ms later is held too, and resting FLOW_SETTLE makes a pen-down Try again. */
    async function settleThenRetry(
      page: Page,
      c: CDPSession,
      m: { missed: { paths: Pt[][] }; g: Awaited<ReturnType<typeof flowGeom>>; s1: Pt[] },
    ) {
      const { missed, g, s1 } = m;
      const x2 = Math.min(...s1.map((p) => p[0])) - 0.6 * g.F;
      const s2: Pt[] = Array.from({ length: 8 }, (_, k): Pt => [x2 - k * 0.06 * g.F, g.baseline - 0.2 * g.F]);
      const onPage = s2.map(([x, y]): Pt => [g.pad.x + x, g.pad.y + y]);
      // 200 ms after the pen-up that showed W1.
      const gap = await page.evaluate(() => 200 - (performance.now() - (window as unknown as { __flow: Rec }).__flow.ups.at(-1)!));
      if (gap > 0) await page.waitForTimeout(gap);
      await penStroke(c, onPage);
      const r1 = await rec(page);
      expect(r1.downs.at(-1)! - r1.ups.at(-2)!).toBeLessThan(FLOW_SETTLE);
      await page.waitForTimeout(50);
      // Still W1 with the same slip; both strokes held at 35 percent; the marks kept (N-1); the retry not spent.
      await expect(bar(page)).toHaveAttribute('data-state', 'wrong');
      await expect(bar(page).locator('.checkbar-actions .btn')).toHaveText(['Skip word', 'Try again']);
      await expect(page.locator('.slip-row.is-answer')).toContainText('Word 2 is ');
      await expect(page.locator('.slip-row.is-why')).toContainText('dot');
      expect(await inkPixels(page, '.pad', 3)).toBeGreaterThan(0);
      for (const held of [s1, s2]) {
        expect(await dryAlpha(page, boxOf([held]))).toBeLessThan(110);
        expect(await dryAlpha(page, boxOf([held]))).toBeGreaterThan(60);
      }
      expect(await dryAlpha(page, boxOf(missed.paths))).toBeGreaterThan(200);
      expect(await tries(page)).toBe('1 wrong');
      // Rested for the settle time, the next pen-down is Try again: missed word and held strokes clear.
      await page.waitForTimeout(FLOW_SETTLE + 100);
      const g2 = await flowGeom(page);
      const retry = await lineInk(page, 'من', g2.F, g2.nextRight, g2.baseline, 1.05);
      await writePadPaths(page, c, [retry.bodies[0]]);
      await expect(bar(page)).toHaveAttribute('data-state', 'idle');
      await expect(bar(page).locator('.retry-note')).toBeVisible();
      await expect(bar(page).locator('.retry-note')).not.toBeFocused();
      expect(await tries(page)).toBe('1 answering');
      expect(await dryAlpha(page, boxOf([s1]))).toBe(0);
      expect(await dryAlpha(page, boxOf([s2]))).toBe(0);
      expect(await inkPixels(page, '.pad', 3)).toBe(0);
      expect(await inkPixels(page)).toBeGreaterThan(0);
    }

    test("FLOW_SETTLE and R-73 N-1: a miss found as the next word starts shows at that stroke's pen-up, held; strokes inside the settle are held too", async ({
      page,
    }) => {
      await withSettings(page, { checkPause: 'long' });
      await open(page, 'course/m1-l4/listen');
      const c = await penSession(page);
      await startSampler(page);
      const m = await missAtNextWord(page, c);
      const { g, s1 } = m;
      // Nothing moves under the pen: the stroke that will find the miss, sampled every frame from pen-down to pen-up.
      await pen(c, 'mousePressed', [g.pad.x + s1[0][0], g.pad.y + s1[0][1]]);
      for (const p of s1.slice(1)) {
        await pen(c, 'mouseMoved', [g.pad.x + p[0], g.pad.y + p[1]]);
        await page.waitForTimeout(16);
      }
      const during = await samples(page);
      await pen(c, 'mouseReleased', [g.pad.x + s1.at(-1)![0], g.pad.y + s1.at(-1)![1]]);
      expect(during.length).toBeGreaterThan(5);
      expect(new Set(during).size, 'nothing moves while the pen is down').toBe(1);
      expect(during[0].endsWith('|idle')).toBe(true);
      // W1 at its pen-up (the stroke is held at 35 percent: settleThenRetry reads it).
      await settleThenRetry(page, c, m);
    });

    test('FLOW_SETTLE: Check word pressed while the pen is down shows the miss at the pen-up, and the settle holds the next stroke', async ({
      page,
    }) => {
      await withSettings(page, { checkPause: 'long' });
      await open(page, 'course/m1-l4/listen');
      const c = await penSession(page);
      await startSampler(page);
      const m = await missMidStroke(page, c);
      const { g, s1, half } = m;
      for (const p of s1.slice(half)) {
        await pen(c, 'mouseMoved', [g.pad.x + p[0], g.pad.y + p[1]]);
        await page.waitForTimeout(16);
      }
      const during = await samples(page);
      await pen(c, 'mouseReleased', [g.pad.x + s1.at(-1)![0], g.pad.y + s1.at(-1)![1]]);
      expect(new Set(during.slice(-Math.min(during.length, 20))).size, 'nothing moves while the pen is down').toBe(1);
      expect(during.at(-1)!.endsWith('|idle')).toBe(true);
      await settleThenRetry(page, c, m);
    });

    test('FLOW_SETTLE: Try again by the button works at once; a retry missed by the pause gives W2 and Continue fills it in', async ({
      page,
    }) => {
      await withSettings(page, { checkPause: 'long' });
      await open(page, 'course/m1-l4/listen');
      const c = await penSession(page);
      const { s1 } = await missAtNextWord(page, c);
      await writePadPaths(page, c, [s1]);
      await expect(bar(page)).toHaveAttribute('data-state', 'wrong');
      await page.waitForTimeout(100);
      await bar(page).getByRole('button', { name: 'Try again' }).click();
      await expect(bar(page)).toHaveAttribute('data-state', 'idle');
      expect(await inkPixels(page)).toBe(0);
      await writeLineWord(page, c, 'من', { dots: false });
      await expect(bar(page).locator('.checkbar-actions .btn')).toHaveText(['Show answer', 'Continue'], { timeout: 6000 });
      await bar(page).getByRole('button', { name: 'Continue' }).click();
      await expect(page.locator('.flow-set.is-skipped')).toBeAttached();
      await expect(bar(page)).toHaveAttribute('data-state', 'idle');
    });

    test('Skip word keeps the stroke held in W1 as the start of the next word, at full ink', async ({ page }) => {
      await withSettings(page, { checkPause: 'long' });
      await open(page, 'course/m1-l4/listen');
      const c = await penSession(page);
      const { s1 } = await missAtNextWord(page, c);
      await writePadPaths(page, c, [s1]);
      await expect(bar(page)).toHaveAttribute('data-state', 'wrong');
      expect(await dryAlpha(page, boxOf([s1]))).toBeLessThan(110);
      await bar(page).getByRole('button', { name: 'Skip word' }).click();
      await expect(page.locator('.flow-set.is-skipped')).toBeAttached();
      await expect(bar(page)).toHaveAttribute('data-state', 'idle');
      await page.waitForTimeout(250);
      expect(await dryAlpha(page, boxOf([s1]))).toBeGreaterThan(200);
      await expect(page.getByRole('button', { name: 'Check word' })).toBeEnabled();
    });

    test('AF-6, TO-42A E: Hint shows the first word of one answer and its length; Done finishes a full shorter answer, by Enter when there is no ink', async ({
      page,
    }) => {
      await withSettings(page, { checkPause: 'short' });
      // m1-l2, "Answer as a man, yes: you are a student." accepts نعم and نعم أنا طالب.
      await open(page, 'course/m1-l2/listen');
      await skipTo(page, 4);
      await expect(page.locator('.ex-sub')).toHaveText('Answer as a man, yes: you are a student.');
      const hint = page.getByRole('button', { name: 'Hint' });
      await expect(hint).toHaveAttribute('aria-expanded', 'false');
      await hint.click();
      await expect(page.getByRole('button', { name: 'Hide hint' })).toHaveAttribute('aria-expanded', 'true');
      // 40A-15: help the prompt does not give, the first Arabic word and how many words follow, never
      // the prompt again in English.
      await expect(page.locator('.hint-line')).toHaveText('One answer:نَعَم (naʿam) and 2 more words.');
      await expect(page.locator('.hint-label')).toHaveText('One answer:');
      await expect(page.locator('.hint-line')).not.toContainText('student');
      await expect(page.locator('.hint-line bdi[lang="ar"]')).toHaveText('نَعَم');
      await page.locator('.hint-line').getByRole('button', { name: 'Hear naʿam' }).click();
      await expect.poll(async () => (await spoken(page)).at(-1)?.text).toBe('نَعَم');
      await page.getByRole('button', { name: 'Hide hint' }).click();
      await expect(page.locator('.hint-line')).toHaveCount(0);
      await expect(hint).toHaveAttribute('aria-expanded', 'false');

      const c = await penSession(page);
      const t0 = await today(page);
      await writeLineWord(page, c, 'نعم');
      await expect(typedWord(page, 'نعم')).toBeAttached({ timeout: 6000 });
      // A full answer, and a longer one is possible: the item waits, with Done.
      await page.waitForTimeout(3 * PAUSE.short);
      await expect(bar(page)).toHaveAttribute('data-state', 'idle');
      await expect(page.locator('.flow-note')).toHaveText('That is a full answer. Keep writing, or press Done.');
      await expect(page.locator('.checkbar-actions.is-idle .btn')).toHaveText(['Done', 'Check word']);
      await expect(page.getByRole('button', { name: 'Check word' })).toBeDisabled();
      await expect(page.locator('.aword-blank')).toHaveCount(2);
      await expect(page.locator('.pad')).toHaveAttribute('aria-label', /, or press Done$/);
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
      await page.keyboard.press('Enter');
      await expect(bar(page)).toHaveAttribute('data-state', 'correct');
      await expect(page.locator('.result-detail')).toContainText('Every word right on the first try.');
      await expect(page.locator('.reveal-answer')).toHaveText('Answer: نعم');
      await expect(page.getByRole('button', { name: 'Continue' })).toBeFocused();
      await expect(page.locator('.aword')).toHaveCount(1);
      await expect.poll(async () => (await spoken(page)).at(-1)?.text.replace(HARAKAT, '')).toBe('نعم');
      const after = await today(page);
      expect(after.items).toBe(t0.items + 1);
      expect(after.xp).toBeGreaterThan(t0.xp);
    });

    test('AF-6, TO-42A E: the Hint never repeats the prompt in English', async ({ page }) => {
      // The Hint used to quote the model answer's English, which the prompt already gives (40A-15).
      const route = 'course/m1-l1/listen';
      await open(page, route);
      await skipTo(page, itemAt(route, withPrompt('Reply to the greeting: and upon you peace.')));
      await page.getByRole('button', { name: 'Hint' }).click();
      await expect(page.locator('.hint-line')).toHaveText(/^One answer:\S+ \([^)]+\) and \d+ more words?\.$/);
      await expect(page.locator('.hint-line')).not.toContainText('peace');
    });

    test('AF-6: writing on past a full answer goes on to the longer one, which finishes by itself', async ({ page }) => {
      await withSettings(page, { checkPause: 'short' });
      await open(page, 'course/m1-l2/listen');
      await skipTo(page, 4);
      const c = await penSession(page);
      await writeAndSet(page, c, ['نعم']);
      await expect(page.locator('.flow-done')).toBeVisible();
      await writeAndSet(page, c, ['أنا']);
      await expect(page.locator('.flow-done')).toHaveCount(0);
      await writeAndSet(page, c, ['طالب']);
      await expect(bar(page)).toHaveAttribute('data-state', 'correct');
      await expect(page.locator('.reveal-answer')).toHaveText('Answer: نعم أنا طالب');
      await expect(page.locator('.result-detail')).toContainText('Every word right on the first try.');
    });

    test('AF-6: items that used to stop at a shorter answer wait for Done (m1-l5 نعم, m1-l1 بخير)', async ({ page }) => {
      await withSettings(page, { checkPause: 'short' });
      for (const [route, first, answer] of [
        ['course/m1-l5/listen', 'نعم', 'Answer yes: this is a book.'],
        ['course/m1-l1/listen', 'بخير', 'Answer that you are fine.'],
      ] as const) {
        await open(page, route);
        await skipTo(page, itemAt(route, withPrompt(answer)));
        await expect(page.locator('.ex-sub')).toHaveText(answer);
        const c = await penSession(page);
        await writeAndSet(page, c, [first]);
        await page.waitForTimeout(2 * PAUSE.short);
        await expect(bar(page)).toHaveAttribute('data-state', 'idle');
        await expect(page.locator('.flow-note')).toBeVisible();
        await page.locator('.flow-done').click();
        await expect(bar(page)).toHaveAttribute('data-state', 'correct');
        await expect(page.locator('.reveal-answer')).toHaveText(`Answer: ${first}`);
      }
    });

    // TO-53 item D (cold run item 8): Show me this word drew nothing on Listen and answer in the cold run.
    // It was the probe: its click matched the button's text with /^Show me this word$/ while the button's
    // text starts with a space (after its icon), so it never pressed it. Show me draws on every kind of
    // writing item, single pads and the sentence line, at both sizes.
    test('TO-53 D: Show me draws on every kind of writing item, Listen and answer included', async ({ page }) => {
      test.setTimeout(90_000);
      const overlay = () =>
        page.evaluate(() => {
          const cv = document.querySelectorAll<HTMLCanvasElement>('.pad > canvas')[3];
          const d = cv.getContext('2d')!.getImageData(0, 0, cv.width, cv.height).data;
          let n = 0;
          for (let i = 3; i < d.length; i += 4) if (d[i] > 60) n++;
          return n;
        });
      const kinds: [string, (ex: WriteExercise) => boolean][] = [
        ['course/ab-u2/written', (ex) => ex.mode === 'trace'],
        ['course/ab-u2/written', (ex) => ex.mode === 'copy'],
        ['course/ab-u2/listen', (ex) => ex.title === 'Listen and write'],
        ['course/ak1-c1/written', (ex) => ex.mode === 'trace'],
        ['course/ak1-c1/written', (ex) => ex.mode === 'copy'],
        ['course/ak1-c1/written', (ex) => ex.mode === 'recall'],
        ['course/ak1-c1/listen', (ex) => ex.title === 'Listen and write'],
        ['course/ak1-c1/listen', (ex) => ex.title === 'Listen and answer'],
      ];
      for (const [route, pick] of kinds) {
        const { at, ex } = itemOf(route, pick);
        await page.goto('about:blank');
        await open(page, route);
        await skipTo(page, at);
        await expect(page.locator('.ex-sub')).toHaveText(ex.prompt);
        const btn = page.getByRole('button', { name: /^Show me/ });
        await expect(btn).toBeEnabled();
        await btn.click();
        await expect.poll(overlay, { message: `${route} ${ex.title ?? ex.mode}: Show me drew nothing`, timeout: 3000 }).toBeGreaterThan(50);
      }
    });

    // TO-53 item G (cold run item 17): the Hint's Arabic word keeps a gap to its speaker button. The word's
    // ink is measured, not its box, since a mark such as the hamza of أ can reach past the box.
    test("TO-53 G: the Hint's Arabic word does not touch its speaker button", async ({ page }) => {
      const route = 'course/ak1-c1/listen';
      await openFresh(page, route, itemAt(route, withPrompt('Answer that you live in Washington.')));
      await page.getByRole('button', { name: 'Hint' }).click();
      const word = page.locator('.hint-line bdi[lang="ar"]');
      const btn = page.locator('.hint-line .icon-btn.speak');
      await expect(word).toHaveText('أَسْكُن');
      await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)));
      const w = (await word.boundingBox())!,
        b = (await btn.boundingBox())!;
      // On one line, side by side: a clear gap from the word's box to the button.
      expect(Math.abs(w.y + w.height / 2 - (b.y + b.height / 2)), 'word and button on one line').toBeLessThan(b.height / 2);
      const gap = w.x < b.x ? b.x - (w.x + w.width) : w.x - (b.x + b.width);
      expect(gap, `gap ${gap.toFixed(1)} px`).toBeGreaterThanOrEqual(6);
      // And the word's own ink, drawn in the same face and size, stays clear of the button too.
      const reach = await word.evaluate((el) => {
        const cs = getComputedStyle(el);
        const ctx = document.createElement('canvas').getContext('2d')!;
        ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        ctx.direction = 'rtl';
        const m = ctx.measureText(el.textContent ?? '');
        // Ink past the advance box on the side away from the line start (the button's side in this row).
        return { left: Math.max(0, m.actualBoundingBoxLeft - m.width), right: Math.max(0, m.actualBoundingBoxRight) };
      });
      expect(gap - Math.max(reach.left, reach.right), 'ink gap').toBeGreaterThanOrEqual(4);
    });

    // TO-53 item H (R-140, the pen pass's friction 20): a Copy item that also takes a longer answer with أنا
    // highlights its own word, and a miss is explained against that word, never another answer's, so
    // the line and the slip name the same word 1. أين fits أنا better than عملت, so before this the slip
    // named أنا while the line highlighted عملت.
    test('TO-53 H: on "I worked at a bank." the line highlights عملت and a miss on word 1 is explained against عملت', async ({ page }) => {
      await withSettings(page, { checkPause: 'short' });
      const route = 'course/ak1-c8/written';
      const { at, ex } = itemOf(route, withText('عملت في بنك'));
      // The pool gives this Copy أنا عملت في بنك too: word 1 can be أنا or عملت.
      expect((ex.answers ?? []).map((a) => a.text)).toContain('أنا عملت في بنك');
      for (const wrong of ['كتب', 'أين']) {
        await openFresh(page, route, at);
        const current = page.locator('.answer-line:not(.answer-measure) .aword.is-current');
        await expect(current).toHaveText('عملت');
        const c = await penSession(page);
        await writeLineWord(page, c, wrong);
        await expect(bar(page), wrong).toHaveAttribute('data-state', 'wrong', { timeout: 8000 });
        const said = (await page.locator('.slip-row.is-answer').textContent()) ?? '';
        const named = /Word 1 is (\S+)/.exec(said)?.[1].replace(HARAKAT, '');
        expect(named, `${wrong}: ${said}`).toBe(await current.textContent());
      }
    });

    // TO-53 item F (cold run item 11): Skip on an item that plays its Arabic shows what was said and what it
    // means, as a check does, before the next item. Listen and answer also shows one answer.
    test('TO-53 F: skipping a dictation shows the sentence played and its meaning, then Continue moves on', async ({ page }) => {
      const route = 'course/ak1-c1/listen';
      const dictation = itemOf(route, (ex) => ex.title === 'Listen and write');
      const answer = itemOf(route, withPrompt('Answer that you live in Washington.'));
      await openFresh(page, route, dictation.at);
      const sub = await page.locator('.ex-sub').textContent();
      await bar(page).getByRole('button', { name: 'Skip', exact: true }).click();
      await expect(bar(page)).toHaveAttribute('data-state', 'wrong');
      await expect(page.locator('.result-title')).toHaveText('Skipped');
      await expect(page.locator('.reveal-ar')).toHaveText(dictation.ex.reveal!.ar);
      await expect(page.locator('.reveal-en')).toHaveText(dictation.ex.reveal!.en);
      await expect(page.locator('.reveal-answer')).toHaveCount(0);
      // Still this item, locked: nothing more is written or checked on it.
      await expect(page.locator('.ex-sub')).toHaveText(sub!);
      await expect(page.getByRole('button', { name: /^Show me/ })).toBeDisabled();
      await expect(bar(page).getByRole('button', { name: 'Continue' })).toBeFocused();
      const shown = await page.locator('.runner-main').elementHandle();
      await page.keyboard.press('Enter');
      await page.waitForFunction((el) => !el?.isConnected, shown);
      // A skip is a miss, as before: the item is in Review.
      const review = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('qalam.review.v1') ?? '{}') as object));
      expect(review.some((k) => k.endsWith(`|${dictation.ex.text}`))).toBe(true);

      // Listen and answer: the question heard, its meaning, and one answer.
      await openFresh(page, route, answer.at);
      await bar(page).getByRole('button', { name: 'Skip', exact: true }).click();
      await expect(page.locator('.result-title')).toHaveText('Skipped');
      await expect(page.locator('.reveal-ar')).toHaveText(answer.ex.reveal!.ar);
      await expect(page.locator('.reveal-en')).toHaveText(answer.ex.reveal!.en);
      await expect(page.locator('.reveal-answer')).toHaveText(`One answer: ${answer.ex.text}`);
      await bar(page).getByRole('button', { name: 'Continue' }).click();
      await expect(page.locator('.ex-sub')).not.toHaveText(answer.ex.prompt);
    });

    // TO-53 item C (cold run item 4): Listen and answer's line shows as many slots as the Hint's answer has
    // words, never the longest answer's; the short answer and the longer one still count, and the line
    // follows the longer one once its first word is written.
    test("TO-53 C: Listen and answer shows the Hint's answer length, and the short and long answers still count", async ({ page }) => {
      test.setTimeout(120_000);
      await withSettings(page, { checkPause: 'short' });
      const route = 'course/ak1-c1/listen';
      const prompt = 'Answer that you live in Washington.';
      const line = page.locator('.answer-line:not(.answer-measure) .aword');
      for (const answer of [
        ['في', 'واشنطن'],
        ['أنا', 'أسكن', 'في', 'واشنطن'],
      ]) {
        await openFresh(page, route, itemAt(route, withPrompt(prompt)));
        await expect(page.locator('.ex-sub')).toHaveText(prompt);
        await page.getByRole('button', { name: 'Hint' }).click();
        await expect(page.locator('.hint-line')).toHaveText('One answer:أَسْكُن (askun) and 2 more words.');
        await expect(line).toHaveCount(3);
        await expect(page.locator('.aword-blank')).toHaveCount(3);
        const c = await penSession(page);
        await writeAndSet(page, c, answer.slice(0, 1));
        // After its first word the line follows the answer being written.
        await expect(line).toHaveCount(answer.length);
        await writeAndSet(page, c, answer.slice(1));
        await expect(bar(page)).toHaveAttribute('data-state', 'correct');
        await expect(page.locator('.reveal-answer')).toHaveText(`Answer: ${answer.join(' ')}`);
        await expect(page.locator('.result-detail')).toContainText('Every word right on the first try.');
      }
    });

    test('AF-5: with "Check words as I write" off, nothing is checked by itself and Check word sets the word', async ({ page }) => {
      await withSettings(page, { autoCheck: false, checkPause: 'short' });
      await open(page, 'course/m1-l4/listen');
      const c = await penSession(page);
      const first = await writeLineWord(page, c, 'أنا');
      // Even the next word's pen-down sets nothing.
      await writePadPaths(page, c, [
        [
          [first.left - 0.9 * first.geom.F, first.geom.baseline - 20],
          [first.left - 1.1 * first.geom.F, first.geom.baseline],
        ],
      ]);
      await page.waitForTimeout(3 * PAUSE.short);
      await expect(page.locator('.flow-set')).toHaveCount(0);
      expect((await rec(page)).waits).toEqual([]);
      await page.getByRole('button', { name: 'Clear' }).click();
      await writeLineWord(page, c, 'أنا');
      await page.getByRole('button', { name: 'Check word' }).click();
      await expect(typedWord(page, 'أنا')).toBeAttached();
      await expect(page.locator('.aword').nth(0)).toHaveClass(/is-set/);
      // The line types it in place and does not clear: the nuqta marks the next slot.
      await expect(page.locator('.flow-here')).toBeAttached();
    });

    // TO-54 item A (cold run friction 20): a right word written on at once was checked with the next word, and missed,
    // when the next word's first stroke was written small, under the dot size: the م of من after تخرجت at 0.7 of the
    // line's size. Bodies right to left, then dots, each word as a learner writes it; the next word one 0.3F gap away.
    test('TO-54 A: تخرجت then من at once, both at 0.7 of the line size: تخرجت is set right at من’s first pen-up', async ({ page }) => {
      await withSettings(page, { checkPause: 'normal' });
      const route = 'course/ak1-c8/written';
      await openFresh(page, route, itemAt(route, withText('تخرجت من الجامعة')));
      const c = await penSession(page);
      const g = await flowGeom(page);
      const one = await lineInk(page, 'تخرجت', g.F, g.nextRight, g.baseline, 0.7);
      const first = [...one.bodies, ...one.dots];
      const two = await lineInk(page, 'من', g.F, boxOf(first).x0 - 0.3 * g.F, g.baseline, 0.7);
      // من's first stroke, its م, is under the dot size.
      const m = boxOf([two.bodies[0]]);
      expect(Math.max(m.x1 - m.x0, m.y1 - m.y0)).toBeLessThan(0.3 * g.F);
      const n0 = (await rec(page)).ups.length;
      await writePadPaths(page, c, [...first, ...two.bodies, ...two.dots]);
      const set = await nextSet(page, 0);
      expect(set.word).toBe('تخرجت');
      expect(set.t - (await rec(page)).ups[n0 + first.length]).toBeLessThan(400);
      await expect(typedWord(page, 'من')).toBeAttached({ timeout: 8000 });
      await expect(page.locator('.flow-cue.is-miss')).toHaveCount(0);
      expect(await tries(page)).toBe('0 answering');
    });

    // TO-54 item B (cold run friction 19): a wrong word written on at once kept the next word's strokes when they raised
    // its score (here التجارة's alif lifts كتب, written for درست, by 2.6 points, within its reach), so the two were
    // checked as one at the pause, seconds late, and Skip word took the next word's ink. Now the word ends where the
    // strokes that pass as the next word begin: the miss shows at that word's last pen-up, on the wrong word alone,
    // and the next word's ink stays for it.
    test('TO-54 B: a wrong word that kept the next word’s strokes misses at once, alone, and the next word stays', async ({ page }) => {
      await withSettings(page, { checkPause: 'normal' });
      const route = 'course/ak1-c8/written';
      await openFresh(page, route, itemAt(route, withText('درست التجارة في جامعة القاهرة السنة الماضية')));
      const c = await penSession(page);
      const g = await flowGeom(page);
      const wrong = await lineInk(page, 'كتب', g.F, g.nextRight, g.baseline, 1);
      const first = [...wrong.bodies, ...wrong.dots];
      const next = await lineInk(page, 'التجارة', g.F, boxOf(first).x0 - 0.4 * g.F, g.baseline, 1);
      const missAt = page.evaluate(
        () =>
          new Promise<number>((done) => {
            const tick = () => (document.querySelector('.flow-cue.is-miss') ? done(performance.now()) : requestAnimationFrame(tick));
            tick();
          }),
      );
      await writePadPaths(page, c, [...first, ...next.bodies, ...next.dots]);
      const shown = await missAt;
      const r = await rec(page);
      // Shown at the next word's last pen-up, long before a pause could end it.
      expect(shown - r.ups.at(-1)!).toBeLessThan(400);
      await expect(bar(page)).toHaveAttribute('data-state', 'wrong');
      // The red line is under the wrong word only.
      const cue = await page.locator('.flow-cue.is-miss').evaluate((e) => ({ left: parseFloat((e as HTMLElement).style.left) }));
      expect(cue.left).toBeGreaterThan(boxOf(first).x0 - 0.1 * g.F);
      await expect(page.locator('.slip-row.is-answer')).toContainText('Word 1 is دَرَسْتُ');
      // Skip word keeps the next word's ink as the next word, and it is set in its turn.
      await bar(page).getByRole('button', { name: 'Skip word' }).click();
      await expect(page.getByRole('button', { name: 'Clear' })).toBeEnabled();
      await expect(typedWord(page, 'التجارة')).toBeAttached({ timeout: 4000 });
      await expect(page.locator('.aword').nth(1)).toHaveClass(/is-set/);
    });

    // TO-54 item C (TO-54 IV&V F-3: this is C's pin, not B's; the next-word rule already ends بنك here): بنك written for
    // أبي, then مهندس at once: the miss is under بنك alone, and after Skip word مهندس is checked by itself and set.
    test('TO-54 C: بنك written for أبي, then مهندس at once: after Skip word مهندس is checked by itself and set', async ({ page }) => {
      await withSettings(page, { checkPause: 'normal' });
      const route = 'course/ak1-c2/written';
      await openFresh(page, route, itemAt(route, withText('أبي مهندس')));
      const c = await penSession(page);
      const g = await flowGeom(page);
      const wrong = await lineInk(page, 'بنك', g.F, g.nextRight, g.baseline, 1);
      const first = [...wrong.bodies, ...wrong.dots];
      const next = await lineInk(page, 'مهندس', g.F, boxOf(first).x0 - 0.3 * g.F, g.baseline, 1);
      await writePadPaths(page, c, [...first, ...next.bodies, ...next.dots]);
      await expect(bar(page)).toHaveAttribute('data-state', 'wrong', { timeout: 8000 });
      // The red line is under بنك alone.
      const cue = await page.locator('.flow-cue.is-miss').evaluate((e) => parseFloat((e as HTMLElement).style.left));
      expect(cue).toBeGreaterThan(boxOf(first).x0 - 0.1 * g.F);
      await bar(page).getByRole('button', { name: 'Skip word' }).click();
      await expect(typedWord(page, 'مهندس')).toBeAttached({ timeout: 6000 });
      await expect(page.locator('.aword').nth(1)).toHaveClass(/is-set/);
    });

    // TO-54 item B, the guard: a right word written wide, its alif apart from the rest, is not cut where its own rest
    // begins, though that rest also passes as the next word (المطبخ at 1.3 of the line's size, then أكبر, in the D2 replay).
    test('TO-54 B: المطبخ written wide then أكبر at once: المطبخ is set right, its rest kept', async ({ page }) => {
      await withSettings(page, { checkPause: 'normal' });
      const route = 'course/ak1-c10/written';
      await openFresh(page, route, itemAt(route, withText('المطبخ أكبر من الغرفة')));
      const c = await penSession(page);
      const g = await flowGeom(page);
      const one = await lineInk(page, 'المطبخ', g.F, g.nextRight, g.baseline, 1.3);
      const first = [...one.bodies, ...one.dots];
      const two = await lineInk(page, 'أكبر', g.F, boxOf(first).x0 - 0.3 * g.F, g.baseline, 1.3);
      await writePadPaths(page, c, [...first, ...handOrder(two, g.F)]);
      expect((await nextSet(page, 0)).word).toBe('المطبخ');
      await expect(typedWord(page, 'أكبر')).toBeAttached({ timeout: 8000 });
      await expect(page.locator('.flow-cue.is-miss')).toHaveCount(0);
      expect(await tries(page)).toBe('0 answering');
    });

    // TO-54 IV&V F-1 (R-148): item B's cut fired at a body stroke's pen-up while the word was still being written, body
    // first: سأسافر's فر passes as إلى, so سأسا was checked without its dots and missed. These words, written at 1.3 of the
    // line's size with every body stroke before the dots and the hamza, are set right, left to rest and written on.
    for (const [route, text, word] of [
      ['course/ak1-c12/written', 'سأسافر إلى مصر', 'سأسافر'],
      ['course/ak1-c13/written', 'لم أسافر إلى مصر', 'أسافر'],
      ['course/ak1-c13/written', 'أشتاق إلى بلدي', 'أشتاق'],
    ] as const)
      test(`TO-54 IV&V F-1: ${word} at 1.3, body first, is set right left to rest and before إلى written at once`, async ({ page }) => {
        test.setTimeout(90_000);
        await withSettings(page, { checkPause: 'normal' });
        const before = text.split(' ').slice(0, text.split(' ').indexOf(word));
        for (const rest of [true, false]) {
          await openFresh(page, route, itemAt(route, withText(text)));
          const c = await penSession(page);
          if (before.length) await writeAndSet(page, c, before);
          const g = await flowGeom(page);
          const strokes = await bodyFirstInk(page, word, g, g.nextRight, 1.3);
          const n0 = (await rec(page)).sets.length;
          // A hand's pace: 150 ms between strokes, the next word 200 ms after the last mark.
          await writePadPaths(page, c, strokes, { gapMs: 150 });
          if (!rest) {
            const next = await bodyFirstInk(page, 'إلى', g, boxOf(strokes).x0 - 0.3 * g.F, 1.3);
            await page.waitForTimeout(200);
            await writePadPaths(page, c, next, { gapMs: 150 });
          }
          const set = await nextSet(page, n0);
          expect(set.word, `${word}, ${rest ? 'left to rest' : 'written on'}`).toBe(word);
          await expect(page.locator('.flow-cue.is-miss'), `${word}, ${rest ? 'left to rest' : 'written on'}`).toHaveCount(0);
          if (!rest) await expect(typedWord(page, 'إلى')).toBeAttached({ timeout: 8000 });
          expect(await tries(page)).toBe('0 answering');
        }
      });

    // TO-54 IV&V F-2 (R-148): a wrong word cut short by item B's cut leaves its rest held with the next word. Skip word
    // keeps held strokes only from where they make the next word, so the right word written next is set by itself, not
    // checked with the rest of the wrong word.
    for (const [route, text, wrong] of [
      ['course/ak1-c7/written', 'أنا أكبر إخوتي', 'جامعة'],
      ['course/ak1-c6/written', 'ابن عمي معيد', 'طالبة'],
    ] as const)
      test(`TO-54 IV&V F-2: ${wrong} written for ${text.split(' ')[0]} is cut short, and after Skip word ${text.split(' ')[1]} written at once is set`, async ({
        page,
      }) => {
        // The long pause, so a slow host's late pen events never rest the pen between the two words.
        await withSettings(page, { checkPause: 'long' });
        await openFresh(page, route, itemAt(route, withText(text)));
        const c = await penSession(page);
        const g = await flowGeom(page);
        const next = text.split(' ')[1];
        const first = await bodyFirstInk(page, wrong, g, g.nextRight, 1.3);
        await writePadPaths(page, c, [...first, ...(await bodyFirstInk(page, next, g, boxOf(first).x0 - 0.3 * g.F, 1.3))]);
        await expect(bar(page)).toHaveAttribute('data-state', 'wrong', { timeout: 8000 });
        // Cut short: the miss marks less than two thirds of the wrong word's ink.
        const cue = await page.locator('.flow-cue.is-miss').evaluate((e) => parseFloat((e as HTMLElement).style.width));
        const b = boxOf(first);
        expect(cue).toBeLessThan((2 / 3) * (b.x1 - b.x0));
        await bar(page).getByRole('button', { name: 'Skip word' }).click();
        await expect(page.locator('.aword').nth(0)).toHaveClass(/is-skipped/);
        const set = await nextSet(page, 1);
        expect(set.word).toBe(next);
        await expect(page.locator('.aword').nth(1)).toHaveClass(/is-set/);
        await expect(page.locator('.flow-cue.is-miss')).toHaveCount(0);
      });

    // TO-54 item C (cold run friction 23): after Skip word, the next word's ink written on before the miss showed is
    // checked by itself, after a rest counted from Skip word, with no Check word press.
    test('TO-54 C: after Skip word the next word written on is checked by itself', async ({ page }) => {
      await withSettings(page, { checkPause: 'normal' });
      const route = 'course/ak1-c8/written';
      await openFresh(page, route, itemAt(route, withText('درست التجارة في جامعة القاهرة السنة الماضية')));
      const c = await penSession(page);
      const g = await flowGeom(page);
      // A wrong word, then the next word at once a clear gap to its left: the miss shows at its first pen-up and the
      // rest of it is held while the learner writes on.
      const wrong = await lineInk(page, 'كتب', g.F, g.nextRight, g.baseline, 1);
      const first = [...wrong.bodies, ...wrong.dots];
      const next = await lineInk(page, 'التجارة', g.F, boxOf(first).x0 - 0.4 * g.F, g.baseline, 1);
      await writePadPaths(page, c, [...first, ...next.bodies, ...next.dots]);
      await expect(bar(page)).toHaveAttribute('data-state', 'wrong', { timeout: 8000 });
      await bar(page).getByRole('button', { name: 'Skip word' }).click();
      await expect(page.locator('.aword').nth(0)).toHaveClass(/is-skipped/);
      const skipped = await now(page);
      // التجارة is set by itself: no Check word, no more ink.
      const set = await nextSet(page, 1);
      expect(set.word).toBe('التجارة');
      expect(set.t - skipped).toBeGreaterThan(PAUSE.normal - 50);
      expect(set.t - skipped).toBeLessThan(PAUSE.normal * 1.75 + 600);
      await expect(page.locator('.aword').nth(1)).toHaveClass(/is-set/);
    });

    // TO-54 item D (cold run friction 24): with Check words as I write off, two words written before Check word are
    // judged as two words, each right, not as one word that misses.
    test('TO-54 D: with Check words as I write off, Check word judges two words written on as two words', async ({ page }) => {
      await withSettings(page, { autoCheck: false, checkPause: 'short' });
      await open(page, 'course/m1-l4/listen');
      const c = await penSession(page);
      const first = await writeLineWord(page, c, 'أنا');
      await writeLineWord(page, c, 'من', { right: first.left - 0.4 * first.geom.F });
      await page.waitForTimeout(3 * PAUSE.short);
      await expect(page.locator('.flow-set')).toHaveCount(0);
      await page.getByRole('button', { name: 'Check word' }).click();
      await expect(typedWord(page, 'أنا')).toBeAttached();
      await expect(typedWord(page, 'من')).toBeAttached({ timeout: 4000 });
      await expect(page.locator('.aword').nth(0)).toHaveClass(/is-set/);
      await expect(page.locator('.aword').nth(1)).toHaveClass(/is-set/);
      await expect(page.locator('.flow-cue.is-miss')).toHaveCount(0);
      expect(await tries(page)).toBe('0 answering');
    });

    // TO-54 item E (cold run friction 25): a wait made longer for dots or parts still to come (three quarters of the
    // pause more) says why: the wait line is dotted and the bar says what it waits for. A wait of the pause alone does not.
    test('TO-54 E: a longer wait for dots shows a dotted wait line and says why in the bar', async ({ page }) => {
      await withSettings(page, { checkPause: 'normal' });
      const route = 'course/ak1-c8/written';
      await openFresh(page, route, itemAt(route, withText('تخرجت من الجامعة')));
      const c = await penSession(page);
      const g = await flowGeom(page);
      const word = await lineInk(page, 'تخرجت', g.F, g.nextRight, g.baseline, 1);
      // The body alone: its dots are still to come, so the line waits longer, and says so.
      await writePadPaths(page, c, word.bodies);
      const wait = page.locator('.flow-cue.is-waiting');
      await expect(wait).toHaveClass(/is-longer/, { timeout: 3000 });
      await expect(bar(page).locator('.flow-wait-note')).toHaveText('Waiting a little longer for any dots or hamza.');
      // The dots come: after the pause alone the word is set, and the note goes.
      await writePadPaths(page, c, word.dots);
      await expect(typedWord(page, 'تخرجت')).toBeAttached({ timeout: 4000 });
      await expect(bar(page).locator('.flow-wait-note')).toHaveCount(0);
      // A word with every dot written waits the pause alone: a plain wait line and no note.
      const two = await lineInk(page, 'من', g.F, (await flowGeom(page)).nextRight, g.baseline, 1);
      await writePadPaths(page, c, [...two.bodies, ...two.dots]);
      await expect(wait).toBeAttached({ timeout: 3000 });
      await expect(wait).not.toHaveClass(/is-longer/);
      await expect(bar(page).locator('.flow-wait-note')).toHaveCount(0);
      await expect(typedWord(page, 'من')).toBeAttached({ timeout: 4000 });
    });

    test('reduced motion: the print is drawn at once, with no sweep and no running animation', async ({ page }) => {
      await withSettings(page, { checkPause: 'short', motion: 'reduced' });
      await open(page, 'course/m1-l4/listen');
      const c = await penSession(page);
      await writeAndSet(page, c, ['أنا', 'من']);
      const r = await rec(page);
      expect(r.sets.map((s) => s.sweeping)).toEqual([false, false]);
      expect(r.inkOut).toBe(0);
      expect(r.anims.length).toBeGreaterThanOrEqual(2);
      expect(r.anims.slice(0, 2)).toEqual([0, 0]);
    });
  });
}

test('R-98: a stroke cancelled mid-word on a single word pad is erased and never scored; the strokes before it stay', async ({ page }) => {
  await page.setViewportSize({ width: 1368, height: 912 });
  const route = 'course/m1-l4/words-1';
  const { at } = itemOf(route, (ex) => ex.text === 'من' && ex.mode === 'copy');
  await open(page, route);
  for (let i = 0; i < at; i++) {
    if (await page.locator('.ex-intro').count()) await page.locator('.checkbar .btn-primary').click();
    else await skipItem(page);
  }
  await expect(page.locator('.ex-write .pad:not(.is-flow)')).toBeVisible();
  await page.evaluate(() =>
    document.addEventListener('pointerdown', (e) => ((window as unknown as { __pid: number }).__pid = e.pointerId), true),
  );
  const c = await penSession(page);
  const box = (await page.locator('.pad').boundingBox())!;
  const sk = await skeletonPaths(page, 'من', box);
  // The first part of the word: the strokes before the first long one after the start (fix round 1, F-5).
  const k = sk.findIndex((p, i) => i > 0 && p.length >= 6);
  expect(k, 'a stroke to cancel inside the word').toBeGreaterThan(0);
  await writePadPaths(page, c, sk.slice(0, k));
  const before = await padLayers(page);
  // The word's next stroke, taken by the system halfway (a palm, a gesture).
  const half = sk[k].slice(0, Math.ceil(sk[k].length / 2));
  await pen(c, 'mousePressed', [box.x + half[0][0], box.y + half[0][1]]);
  for (const p of half.slice(1)) await pen(c, 'mouseMoved', [box.x + p[0], box.y + p[1]]);
  // It is on the pad as it is drawn.
  await expect.poll(() => padLayers(page)).not.toEqual(before);
  await page.evaluate(() =>
    document
      .querySelector('.pad')!
      .dispatchEvent(
        new PointerEvent('pointercancel', { pointerId: (window as unknown as { __pid: number }).__pid, pointerType: 'pen', bubbles: true }),
      ),
  );
  await pen(c, 'mouseReleased', [box.x + half.at(-1)![0], box.y + half.at(-1)![1]]);
  // Erased, and the strokes before it are exactly as they were, pixel for pixel, on every layer.
  expect(await padLayers(page)).toEqual(before);
  expect(await dryAlpha(page, boxOf(sk.slice(0, k)))).toBeGreaterThan(200);
  // The word goes on: that stroke again, whole, then the rest. Checked, it is right on the first try.
  await writePadPaths(page, c, sk.slice(k));
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(bar(page)).toHaveAttribute('data-state', 'correct');
  await expect(bar(page).getByRole('button', { name: 'Try again' })).toHaveCount(0);
});

/** A digest of the alpha of each of the pad's canvas layers, to tell whether any pixel changed. */
const padLayers = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLCanvasElement>('.pad > canvas')].map((c) => {
      const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
      let h = 0,
        n = 0;
      for (let i = 3; i < d.length; i += 4)
        if (d[i]) {
          h = (h * 31 + d[i] + i) >>> 0;
          n++;
        }
      return `${n}:${h}`;
    }),
  );

/** The font's skeleton of a word as pen paths in pad px, laid out on the pad as the item lays it out. */
async function skeletonPaths(page: Page, text: string, box: { width: number; height: number }) {
  const sk = await page.evaluate(
    ([t, w, h]) =>
      (
        window as unknown as { __qalam: { skeletonStrokes(t: string, w: number, h: number): { parts: { x: number; y: number }[][] } } }
      ).__qalam.skeletonStrokes(t, w, h),
    [text, Math.round(box.width), Math.round(box.height)] as [string, number, number],
  );
  return sk.parts.map((part) => part.filter((_, i) => i % 3 === 0 || part.length < 6).map(({ x, y }): Pt => [x, y]));
}

test('AF-5: the two settings sit under Grading, persist, travel in the progress file, and come back with it', async ({ page }) => {
  const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('qalam.settings.v1') ?? '{}'));
  await open(page, 'settings');
  const grading = page.locator('section', { has: page.getByRole('heading', { name: 'Grading' }) });
  const toggle = grading.getByRole('switch', { name: /Check words as I write/ });
  const pause = grading.getByRole('radiogroup', { name: 'Pause before checking' });
  await expect(toggle).toBeChecked();
  await expect(grading).toContainText('In sentences, each word is checked when you pause or start the next word. Check word still works.');
  await expect(pause.getByRole('radio')).toHaveText(['Short', 'Normal', 'Long']);
  await expect(pause.getByRole('radio', { name: 'Normal' })).toHaveAttribute('aria-checked', 'true');
  await expect(grading).toContainText('How long the pen rests before a word is checked.');
  await pause.getByRole('radio', { name: 'Long' }).click();
  expect(await stored()).toMatchObject({ autoCheck: true, checkPause: 'long' });
  await page.reload();
  await page.waitForFunction(() => '__qalam' in window);
  await expect(pause.getByRole('radio', { name: 'Long' })).toHaveAttribute('aria-checked', 'true');

  // Saved in the progress file.
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save my progress' }).click()]);
  const text = readFileSync(await download.path(), 'utf8');
  expect(JSON.parse(text).settings).toMatchObject({ autoCheck: true, checkPause: 'long' });

  // Off: the pause row goes, as Nib angle does for the round pen.
  await toggle.click();
  await expect(toggle).not.toBeChecked();
  await expect(pause).toHaveCount(0);
  expect(await stored()).toMatchObject({ autoCheck: false, checkPause: 'long' });
  // Restore defaults turns it back on at Normal.
  await page.getByRole('button', { name: 'Restore defaults' }).click();
  await expect(toggle).toBeChecked();
  await expect(pause.getByRole('radio', { name: 'Normal' })).toHaveAttribute('aria-checked', 'true');
  await toggle.click();

  // Loading the file brings them back.
  await page.locator('input[type=file]').setInputFiles({ name: 'flow.json', mimeType: 'application/json', buffer: Buffer.from(text) });
  await page.getByRole('group', { name: 'Load flow.json?' }).getByRole('button', { name: 'Replace my progress' }).click();
  await expect(toggle).toBeChecked();
  await expect(pause.getByRole('radio', { name: 'Long' })).toHaveAttribute('aria-checked', 'true');
  expect(await stored()).toMatchObject({ autoCheck: true, checkPause: 'long' });
  // A file from before these settings leaves this device's values as they are.
  await pause.getByRole('radio', { name: 'Short' }).click();
  const old = JSON.parse(text);
  delete old.settings.autoCheck;
  delete old.settings.checkPause;
  await page
    .locator('input[type=file]')
    .setInputFiles({ name: 'old.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(old)) });
  await page.getByRole('group', { name: 'Load old.json?' }).getByRole('button', { name: 'Replace my progress' }).click();
  await expect(pause.getByRole('radio', { name: 'Short' })).toHaveAttribute('aria-checked', 'true');
  expect(await stored()).toMatchObject({ autoCheck: true, checkPause: 'short' });
});

test('R-71 (5): the sentence answer line has no stray ruled line when it wraps at 390 px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  // "مرحبا اسمي آدم أنا من أمريكا", copied (m1-l4): six words wrap to two rows at 390 px. Found by its
  // text: Write now starts with its Trace (TO-53 item E).
  const route = 'course/m1-l4/written';
  await open(page, route);
  await skipTo(page, itemAt(route, withText('مرحبا اسمي آدم أنا من أمريكا')));
  const line = page.locator('.answer-line');
  await expect(page.locator('.aword')).toHaveCount(6);
  const rows = await page.locator('.aword').evaluateAll((els) => new Set(els.map((e) => Math.round(e.getBoundingClientRect().top))).size);
  expect(rows).toBeGreaterThan(1);
  expect(await line.evaluate((e) => getComputedStyle(e).backgroundImage)).toBe('none');
});

const SEVEN = ['درست', 'التجارة', 'في', 'جامعة', 'القاهرة', 'السنة', 'الماضية'];

test.describe('at 1368x912', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1368, height: 912 });
  });

  test('TO-42A fix round 1, F-6: a done sentence with 1 of 2 words right on the first try shows 50 in the green of its bar', async ({
    page,
  }) => {
    await withSettings(page, { checkPause: 'short' });
    const route = 'course/m1-l5/written';
    await openFresh(page, route, itemAt(route, withText('هذا كتاب')));
    const c = await penSession(page);
    await writeAndSet(page, c, ['هذا']);
    // Word 2 without its dot: a miss. Then the retry, right.
    await writeLineWord(page, c, 'كتاب', { dots: false });
    await expect(bar(page)).toHaveAttribute('data-state', 'wrong');
    const g = await flowGeom(page);
    const right = await lineInk(page, 'كتاب', g.F, g.nextRight, g.baseline, 1.05);
    await writePadPaths(page, c, [...right.bodies, ...right.dots]);
    await expect(typedWord(page, 'كتاب')).toBeAttached({ timeout: 6000 });
    await expect(bar(page)).toHaveAttribute('data-state', 'correct');
    await expect(page.locator('.result-title')).toHaveText('Sentence done');
    const ring = bar(page).locator('.score-ring');
    await expect(ring).toHaveText('50');
    await expect(ring).toHaveAttribute('aria-label', '1 of 2 words right on the first try');
    // 50 is under the pass score of 60, but this is a done sentence: the ring is green like its bar, never red.
    await expect(ring).toHaveClass(/is-good/);
    await expect(ring).not.toHaveClass(/is-bad/);
  });

  // TO-42A fix round 2, N-1 (IV&V round 2): a right word written narrow, then the next word at once. The
  // scorer scales ink to the model's box, so a narrow whole word fits its own start better than itself
  // (أنا 90.5 whole, 94.5 as أن), and 44decd3's gate let it take the next word's strokes; 5114e65 split it.
  const NARROW = [
    { route: 'course/ak1-c10/written', text: 'الحديقة صغيرة' },
    { route: 'course/ak2-l5/written', text: 'أنت على حق' },
    { route: 'course/ak3-l9/written', text: 'أخذ الشباب ينظمون أنشطة للأطفال' },
    { route: 'course/ak1-c1/written', text: 'أنا أمريكية' },
  ];
  for (const n of NARROW)
    test(`TO-42A fix round 2, N-1: ${splitWords(n.text).slice(0, 2).join(' then ')}, the first at 0.6 of its width and the next at once 0.26F or 0.3F away, are set as themselves`, async ({
      page,
    }) => {
      test.setTimeout(180_000);
      await withSettings(page, { checkPause: 'normal' });
      for (const gap of [0.26, 0.3]) {
        const [w1, w2] = splitWords(n.text);
        const at = `${w1} at 0.6 of its width, then ${w2} ${gap}F away`;
        await openFresh(page, n.route, itemAt(n.route, withText(n.text)));
        const c = await penSession(page);
        const g = await flowGeom(page);
        const a = await lineInk(page, w1, g.F, g.nextRight, g.baseline, 1);
        // Squeezed to 0.6 of its width about its right edge, its height kept; the scorer passes it.
        const pa = [...a.bodies, ...a.dots].map((q) => q.map(([x, y]): Pt => [g.nextRight - (g.nextRight - x) * 0.6, y]));
        const b = await lineInk(page, w2, g.F, boxOf(pa).x0 - gap * g.F, g.baseline, 1);
        // Word 2 as a hand writes it: its first body (the alif of أ), its small marks (the hamza), the rest, the
        // dots. (With the hamza first, as lineInk orders it, أنا takes أمريكية's strokes on 5114e65 too: see the
        // TO-42A report, fix round 2.)
        const small = (q: Pt[]) => {
          const bb = boxOf([q]);
          return Math.max(bb.x1 - bb.x0, bb.y1 - bb.y0) < 0.3 * g.F;
        };
        const big = b.bodies.filter((q) => !small(q));
        const n0 = (await rec(page)).ups.length;
        await writePadPaths(page, c, [...pa, big[0], ...b.bodies.filter(small), ...big.slice(1), ...b.dots]);
        const sets = async () => (await rec(page)).sets;
        await expect.poll(async () => (await sets()).length, { message: `${at}: ${w1} is set`, timeout: 8000 }).toBeGreaterThan(0);
        expect((await sets())[0].word, at).toBe(w1);
        // Ended by the next word's first stroke, not before it.
        expect((await sets())[0].t, at).toBeGreaterThan((await rec(page)).ups[n0 + pa.length]);
        await expect.poll(async () => (await sets()).length, { message: `${at}: ${w2} is set`, timeout: 8000 }).toBeGreaterThan(1);
        expect((await sets())[1].word, at).toBe(w2);
        await expect(page.locator('.aword').nth(0), at).toHaveClass(/is-set/);
        await expect(page.locator('.aword').nth(0), at).not.toHaveClass(/is-fixed/);
        await expect(bar(page), at).not.toHaveAttribute('data-state', 'wrong');
      }
    });

  // TO-42D A (R3-1, the TO-42A round 3 record): in items whose answers start with different words, a live word the
  // ink did not pass could claim the next word's first stroke (item J's growth rule, and the fit clause of the
  // last-piece rule), so a right word written narrow was checked with that stroke as the other answer's word and
  // missed: أنا with أفهم's alif ("Word 1 is أَفْهَم"), الطالبة with طويلة's first stroke (checked as الطالب). 5114e65
  // split them. Such a word now has a say only when the stroke makes it the better fit.
  const RIVAL = [
    { route: 'course/m1-l3/listen', item: 'أفهم قليلا', text: 'أنا أفهم قليلا', scales: [1, 1.3] },
    { route: 'course/ab-u9/written', item: 'الطالب طويل', text: 'الطالبة طويلة', scales: [0.8] },
  ];
  for (const n of RIVAL)
    test(`TO-42D A, R3-1: ${splitWords(n.text).slice(0, 2).join(' then ')} (other answers start with other words), the first at 0.6 of its width and the next at once 0.26F or 0.3F away, are set as themselves`, async ({
      page,
    }) => {
      test.setTimeout(240_000);
      await withSettings(page, { checkPause: 'normal' });
      // The item by its text and by the answer written (m1-l3 has more than one item with the text أفهم قليلا).
      const pick = (ex: WriteExercise) => ex.text === n.item && (ex.answers ?? []).some((x) => x.text === n.text);
      const skip = itemAt(n.route, pick);
      const { ex } = itemOf(n.route, pick);
      const firsts = new Set([ex.text, ...(ex.answers ?? []).map((x) => x.text)].map((t) => splitWords(t)[0]));
      expect(firsts.size, `${n.route}: answers start with different words`).toBeGreaterThan(1);
      for (const scale of n.scales)
        for (const gap of [0.26, 0.3]) {
          const [w1, w2] = splitWords(n.text);
          const at = `${scale}x, ${w1} at 0.6 of its width, then ${w2} ${gap}F away`;
          await openFresh(page, n.route, skip);
          const c = await penSession(page);
          const g = await flowGeom(page);
          const a = await lineInk(page, w1, g.F, g.nextRight, g.baseline, scale);
          const pa = [...a.bodies, ...a.dots].map((q) => q.map(([x, y]): Pt => [g.nextRight - (g.nextRight - x) * 0.6, y]));
          const b = await lineInk(page, w2, g.F, boxOf(pa).x0 - gap * g.F, g.baseline, scale);
          const n0 = (await rec(page)).ups.length;
          await writePadPaths(page, c, [...pa, ...handOrder(b, g.F)]);
          const sets = async () => (await rec(page)).sets;
          await expect.poll(async () => (await sets()).length, { message: `${at}: ${w1} is set`, timeout: 8000 }).toBeGreaterThan(0);
          expect((await sets())[0].word, at).toBe(w1);
          // Ended by the next word's first stroke, not before it.
          expect((await sets())[0].t, at).toBeGreaterThan((await rec(page)).ups[n0 + pa.length]);
          await expect.poll(async () => (await sets()).length, { message: `${at}: ${w2} is set`, timeout: 8000 }).toBeGreaterThan(1);
          expect((await sets())[1].word, at).toBe(w2);
          await expect(page.locator('.aword').nth(0), at).toHaveClass(/is-set/);
          await expect(page.locator('.aword').nth(0), at).not.toHaveClass(/is-fixed/);
          await expect(bar(page), at).not.toHaveAttribute('data-state', 'wrong');
        }
    });

  test('TO-42D A, R3-1: الساعة stretched to 1.2 of its width at 1.3x (أنا and أستيقظ also possible) is one word, right on the first try', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await withSettings(page, { checkPause: 'normal' });
    // ak1-c9 listen 4. الساعة's first 5 strokes pass as أنا (68.4), another answer's first word, and their last run
    // fits أنا's نا, so the last-piece rule judged the ink a whole أنا and split its 6th stroke off, though R-75's
    // margin joins it (a rise of 8.9) and the ink scores better as الساعة (82.2). A word the ink passes is now judged
    // whole only while it is the likeliest live word.
    const route = 'course/ak1-c9/listen';
    const item = 'أستيقظ الساعة السادسة';
    expect(firstTargets(route, item)).toEqual(expect.arrayContaining(['أستيقظ', 'أنا', 'الساعة']));
    await openFresh(page, route, itemAt(route, withText(item)));
    const c = await penSession(page);
    const g = await flowGeom(page);
    const a = await lineInk(page, 'الساعة', g.F, g.nextRight, g.baseline, 1.3);
    const pa = [...a.bodies, ...a.dots].map((q) => q.map(([x, y]): Pt => [g.nextRight - (g.nextRight - x) * 1.2, y]));
    await writePadPaths(page, c, pa);
    const sets = async () => (await rec(page)).sets;
    await expect.poll(async () => (await sets()).length, { message: 'الساعة is set', timeout: 8000 }).toBeGreaterThan(0);
    expect((await sets()).map((x) => x.word)).toEqual(['الساعة']);
    await expect(page.locator('.aword').nth(0)).toHaveClass(/is-set/);
    await expect(page.locator('.aword').nth(0)).not.toHaveClass(/is-fixed/);
    await expect(bar(page)).not.toHaveAttribute('data-state', 'wrong');
  });

  // TO-42D B (TO-42A F-3): in items that also take an answer starting with لا, the lone alif that starts ال passes as
  // لا, and at 1.3x the lam starts past the gap and lowers لا's score, so the alif was set as لا and the word after it
  // ("لا الفصحى", a word the learner did not write). Passing ink now ends at the split only when it spans 0.15 of the
  // centreline of a word it passes; the alif spans under 0.06 of لا's.
  const ALIF = [
    { route: 'course/ak3-l6/listen', item: 'لن تموت الفصحى', w: 'الفصحى' },
    { route: 'course/ak3-l7/listen', item: 'ليس الموضوع سهلا', w: 'الموضوع' },
    { route: 'course/ak3-l10/listen', item: 'المياه قليلة في المنطقة', w: 'المياه' },
  ];
  test('TO-42D B, TO-42A F-3: الفصحى, الموضوع and المياه at 1.3x, begun with a lone alif where لا is also a first word, are one word each', async ({
    page,
  }) => {
    test.setTimeout(150_000);
    await withSettings(page, { checkPause: 'normal' });
    for (const n of ALIF) {
      // The item by its text and by an answer that starts with لا (each part has an earlier item with the text).
      const pick = (ex: WriteExercise) => ex.text === n.item && (ex.answers ?? []).some((x) => splitWords(x.text)[0] === 'لا');
      const { ex } = itemOf(n.route, pick);
      const firsts = [ex.text, ...(ex.answers ?? []).map((x) => x.text)].map((t) => splitWords(t)[0]);
      expect(firsts, n.w).toEqual(expect.arrayContaining(['لا', n.w]));
      await openFresh(page, n.route, itemAt(n.route, pick));
      const c = await penSession(page);
      const g = await flowGeom(page);
      const ink = await lineInk(page, n.w, g.F, g.nextRight, g.baseline, 1.3);
      await writePadPaths(page, c, [...ink.bodies, ...ink.dots]);
      const sets = async () => (await rec(page)).sets;
      await expect.poll(async () => (await sets()).length, { message: `${n.w} is set`, timeout: 8000 }).toBeGreaterThan(0);
      expect(
        (await sets()).map((x) => x.word),
        n.w,
      ).toEqual([n.w]);
      await expect(page.locator('.aword').nth(0), n.w).toHaveClass(/is-set/);
      await expect(page.locator('.aword').nth(0), n.w).not.toHaveClass(/is-fixed/);
      await expect(bar(page), n.w).not.toHaveAttribute('data-state', 'wrong');
    }
  });

  test('TO-42A fix round 1, F-1: آدم then أنا at once, at 0.9x to 1.1x and word gaps of 0.26 to 0.32F, are two words, both right on the first try', async ({
    page,
  }) => {
    test.setTimeout(360_000);
    await withSettings(page, { checkPause: 'normal' });
    // m1-l4 written 1 (copy); together 1 is the same sentence heard. The skeleton's آدم passes at a low 71,
    // and أنا's alif, inside its reach, raised its score by 2.5 to 9.6 points, so the reach rule of
    // f429328 took it and آدم missed (IV&V F-1). 5114e65 split them.
    const route = 'course/m1-l4/written';
    const text = 'مرحبا اسمي آدم أنا من أمريكا';
    const skip = itemAt(route, withText(text));
    for (const scale of [0.9, 1, 1.1])
      for (const gap of [0.26, 0.28, 0.3, 0.32]) {
        const at = `${scale}x, word gap ${gap}F`;
        await openFresh(page, route, skip);
        const c = await penSession(page);
        await writeAndSet(page, c, ['مرحبا', 'اسمي']);
        const g = await flowGeom(page);
        const adam = await lineInk(page, 'آدم', g.F, g.nextRight, g.baseline, scale);
        const pa = [...adam.bodies, ...adam.dots];
        const ana = await lineInk(page, 'أنا', g.F, boxOf(pa).x0 - gap * g.F, g.baseline, scale);
        // A hand's order for أنا: the alif, its hamza, the rest, then the dot.
        const small = (q: Pt[]) => {
          const b = boxOf([q]);
          return Math.max(b.x1 - b.x0, b.y1 - b.y0) < 0.3 * g.F;
        };
        const big = ana.bodies.filter((q) => !small(q));
        const n0 = (await rec(page)).ups.length;
        await writePadPaths(page, c, [...pa, big[0], ...ana.bodies.filter(small), ...big.slice(1), ...ana.dots]);
        const sets = async () => (await rec(page)).sets;
        await expect.poll(async () => (await sets()).length, { message: `${at}: آدم is set`, timeout: 8000 }).toBeGreaterThan(2);
        const set = (await sets())[2];
        expect(set.word, at).toBe('آدم');
        // Ended by أنا's first stroke, at its pen-up.
        expect(set.t, at).toBeGreaterThan((await rec(page)).ups[n0 + pa.length]);
        await expect.poll(async () => (await sets()).length, { message: `${at}: أنا is set`, timeout: 8000 }).toBeGreaterThan(3);
        expect((await sets())[3].word, at).toBe('أنا');
        await expect(page.locator('.aword').nth(2), at).toHaveClass(/is-set/);
        await expect(page.locator('.aword').nth(3), at).toHaveClass(/is-set/);
        await expect(page.locator('.aword').nth(2), at).not.toHaveClass(/is-fixed/);
        expect(
          (await rec(page)).sets.map((x) => x.word),
          at,
        ).toEqual(['مرحبا', 'اسمي', 'آدم', 'أنا']);
        await expect(bar(page), at).not.toHaveAttribute('data-state', 'wrong');
      }
  });

  test('line full: the typed words lift when the next word would not fit, the line starts again at the margin', async ({ page }) => {
    test.setTimeout(90_000);
    await withSettings(page, { checkPause: 'short' });
    // The 7-word sentence of mockup 04, heard and written (ak1-c8, All together).
    await open(page, 'course/ak1-c8/together');
    const c = await penSession(page);
    const words = SEVEN;
    const padBox = await page.locator('.pad').boundingBox();
    const dueAt: string[] = [];
    for (const [i, w] of words.entries()) {
      const n = (await rec(page)).sets.length;
      await writeLineWord(page, c, w);
      const set = await nextSet(page, n);
      expect(set.word).toBe(w);
      const g = await flowGeom(page);
      // needsLift, from the line as it was at the set: the typed words' left edge and the next word's print width.
      const next = words[i + 1];
      const due = !!next && Math.min(...set.lefts) - g.inset < 1.3 * (await printWidth(page, next, g.F)) + 0.3 * g.F;
      await page.waitForTimeout(800);
      const r = await rec(page);
      const leave = r.leaves.find((x) => x.word === w);
      if (due) {
        dueAt.push(w);
        expect(leave, `${w} lifts`).toBeTruthy();
        expect(leave!.t - set.t).toBeGreaterThan(330);
        expect(leave!.t - set.t).toBeLessThan(520);
        await expect(page.locator('.flow-set')).toHaveCount(0);
        await expect(page.locator('.flow-here')).toHaveCSS('left', `${g.firstRight}px`);
        // The nuqta never marked the slot that was too small: from the set on, only the margin slot.
        for (const h of r.heres.filter((x) => x.t > set.t)) expect(h.left).toBe(g.firstRight);
      } else if (next) {
        expect(leave, `${w} stays`).toBeUndefined();
        await expect(typedWord(page, w)).toBeAttached();
      }
      expect(await page.locator('.pad').boundingBox()).toEqual(padBox);
    }
    // Mockup 04: at 1368 the line lifts first after word 4.
    expect(dueAt[0]).toBe('جامعة');
    await expect(bar(page)).toHaveAttribute('data-state', 'correct');
    await expect(page.locator('.result-detail')).toContainText('Every word right on the first try.');
  });

  test('line full, narrow room (F-2): a word started during the sweep is not moved by the lift and is checked where it is', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await withSettings(page, { checkPause: 'short' });
    // "إذا كان الجو جميلا نذهب إلى البحر" (ak1-c10, All together): word 5 decides a lift, and word 6
    // fits in the room left of it, so a learner can start it there during the sweep.
    await open(page, 'course/ak1-c10/together');
    const c = await penSession(page);
    const words = ['إذا', 'كان', 'الجو', 'جميلا', 'نذهب', 'إلى', 'البحر'];
    await writeAndSet(page, c, words.slice(0, 4));
    const n = (await rec(page)).sets.length;
    await writeLineWord(page, c, words[4]);
    const set = await nextSet(page, n);
    const g = await flowGeom(page);
    const room = Math.min(...set.lefts) - g.inset;
    expect(room).toBeLessThan(1.3 * (await printWidth(page, words[5], g.F)) + 0.3 * g.F);
    // 200 ms after that set, word 6's first stroke in the narrow room left of word 5.
    const ink = await lineInk(page, words[5], g.F, Math.min(...set.lefts) - 0.3 * g.F, g.baseline, 1.05);
    expect(Math.min(...[...ink.bodies, ...ink.dots].flat().map((p) => p[0]))).toBeGreaterThan(0);
    const wait = 200 - ((await now(page)) - set.t);
    if (wait > 0) await page.waitForTimeout(wait);
    await writePadPaths(page, c, [ink.bodies[0]]);
    const dry = () =>
      page.evaluate(() => {
        const cv = document.querySelectorAll<HTMLCanvasElement>('.pad > canvas')[1];
        const d = cv.getContext('2d')!.getImageData(0, 0, cv.width, cv.height).data;
        let h = 0;
        for (let k = 0; k < d.length; k += 4) h = (h * 31 + d[k + 3]) | 0;
        return h;
      });
    const before = await dry();
    // The lift still runs at its time, and moves print only: the stroke is where it was.
    await page.waitForFunction(() => (window as unknown as { __flow: Rec }).__flow.leaves.length > 0, null, {
      polling: 'raf',
      timeout: 2000,
    });
    const leave = (await rec(page)).leaves.find((x) => x.word === words[4])!;
    expect(leave.t - set.t).toBeGreaterThan(330);
    expect(leave.t - set.t).toBeLessThan(560);
    await expect(page.locator('.flow-set')).toHaveCount(0);
    expect(await dry()).toBe(before);
    // The rest of word 6, then the pause: it is checked where it is, set, and lifts at its own sweep end.
    const m = (await rec(page)).sets.length;
    await writePadPaths(page, c, [...ink.bodies.slice(1), ...ink.dots]);
    const set6 = await nextSet(page, m);
    expect(set6.word).toBe(words[5]);
    await expect(page.locator('.aword').nth(5)).toHaveClass(/is-set/);
    await page.waitForFunction((w) => (window as unknown as { __flow: Rec }).__flow.leaves.some((x) => x.word === w), words[5], {
      polling: 'raf',
      timeout: 2000,
    });
    const leave6 = (await rec(page)).leaves.find((x) => x.word === words[5])!;
    expect(leave6.t - set6.t).toBeGreaterThan(330);
    expect(leave6.t - set6.t).toBeLessThan(560);
  });

  test('a pad width change keeps typed words at their distance from the margin; a new word size lifts them', async ({ page }) => {
    await withSettings(page, { checkPause: 'short' });
    await open(page, 'course/m1-l4/together');
    const c = await penSession(page);
    await writeAndSet(page, c, ['مرحبا', 'اسمي']);
    await page.waitForTimeout(300);
    const rights = () => page.locator('.flow-set').evaluateAll((els) => els.map((e) => (e as HTMLElement).style.right));
    const at1368 = await rights();
    expect(at1368).toHaveLength(2);
    const wide = (await flowGeom(page)).pad.width;
    await page.setViewportSize({ width: 1100, height: 912 });
    await expect.poll(async () => (await flowGeom(page)).pad.width).toBeLessThan(wide - 50);
    expect(await rights()).toEqual(at1368);
    await page.setViewportSize({ width: 700, height: 912 });
    await expect.poll(async () => (await flowGeom(page)).F).toBe(56);
    await expect(page.locator('.flow-set')).toHaveCount(0);
    await expect(page.locator('.flow-here')).toHaveCSS('left', `${(await flowGeom(page)).firstRight}px`);
  });
});

// IV&V F-2: flow writing outside a lesson, with the default settings (checks as I write, Normal pause):
// Keep writing, Today and a drill. The component and the sentence decision are the lesson's; these
// show the screens drive it the same way.
test.describe('outside a lesson, with the default settings (IV&V F-2)', () => {
  test.describe.configure({ timeout: 150_000 });
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1368, height: 912 });
  });

  const AT = '2026-12-01T00:00:00.000Z';
  const done = { best: 1, total: 1, at: AT };
  /** Lessons m1-l3 and m1-l4 studied, so their sentences are in the pools. */
  const STUDIED = { 'm1-l3': { written: done, listen: done }, 'm1-l4': { written: done, listen: done, together: done } };
  /** Open with that progress and nothing else stored: the default settings. */
  async function openStudied(page: Page, route: string) {
    await open(page, '');
    await page.evaluate((p) => {
      localStorage.clear();
      localStorage.setItem('qalam.course.v1', JSON.stringify(p));
    }, STUDIED);
    await page.goto(page.url().replace(/#.*$/, `#/${route}`));
    await page.reload();
    await page.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded');
  }
  /**
   * Go on until a sentence is on the flow line whose words are known: Keep writing's item text, or a
   * copy item's answer line. Other items are skipped.
   */
  async function toSentence(page: Page, known: () => Promise<string[] | null>) {
    for (let guard = 0; guard < 40; guard++) {
      if (await page.locator('.pad.is-flow').count()) {
        const words = await known();
        if (words && words.length > 1 && words.every(Boolean)) return words;
      }
      if (await page.locator('.ex-intro').count()) await bar(page).locator('.btn-primary').click();
      else if (await bar(page).getByRole('button', { name: 'Skip', exact: true }).count()) await skipItem(page);
      else await bar(page).locator('.btn-primary').click();
      await page.waitForTimeout(150);
    }
    throw new Error('no sentence on the flow line');
  }
  const copyWords = async (page: Page) => {
    const w = await page.locator('.aword').allTextContents();
    return w.length && w.every((x) => x.trim()) ? w.map((x) => x.trim()) : null;
  };
  /** Write the words in turn with no Check press; each is typed in place by the pause or the next word. */
  async function writeSentence(page: Page, words: string[]) {
    const c = await penSession(page);
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('qalam.settings.v1') ?? '{}'))).not.toHaveProperty('autoCheck', false);
    for (const [i, w] of words.entries()) {
      await writeLineWord(page, c, w);
      await expect(page.locator('.aword').nth(i)).toHaveClass(/is-set/, { timeout: 8000 });
      await page.waitForTimeout(450);
    }
    await expect(bar(page)).toHaveAttribute('data-state', 'correct');
    await expect(page.locator('.result-detail')).toContainText('Every word right on the first try.');
    expect((await rec(page)).sets.map((x) => x.word)).toEqual(words);
  }

  test('Keep writing: a sentence is written with no Check press, and its XP is added before Continue', async ({ page }) => {
    await openStudied(page, 'keep');
    const words = await toSentence(page, async () => {
      const t = await page.locator('.runner-main').getAttribute('data-text');
      return t ? t.split(' ') : null;
    });
    const x0 = (await today(page)).xp;
    await writeSentence(page, words);
    await expect.poll(async () => (await today(page)).xp).toBeGreaterThan(x0);
    await expect(page.locator('.keep-xp')).not.toHaveText(/^\+0/);
    await expect(page.locator('.result-detail')).toContainText(/\+\d+ XP/);
    const x1 = (await today(page)).xp;
    await bar(page).getByRole('button', { name: 'Continue' }).click();
    expect((await today(page)).xp).toBe(x1);
  });

  test('Today: a sentence is written with no Check press and earns its XP', async ({ page }) => {
    await openStudied(page, '');
    // Today's items are drawn in an order seeded by the date: its first sentence, written from memory.
    const items = todaySet(STUDIED, {}, new Date())!.exercises;
    const at = items.findIndex((ex) => ex.kind === 'write' && ex.text.includes(' '));
    expect(at).toBeGreaterThanOrEqual(0);
    const item = items[at];
    const words = item.kind === 'write' ? item.text.split(' ') : [];
    await page.getByRole('button', { name: 'Start today' }).click();
    await expect(page).toHaveURL(/#\/today$/);
    // A skipped item goes to the back of the session and the count stays where it is, so each Skip
    // waits for the item on screen to be replaced (the runner keys its main element by item). On
    // dates whose first sentence was not first, the old wait on the count could never be met.
    await expect(page.locator('.runner-count')).toHaveText(`0/${items.length}`);
    for (let i = 0; i < at; i++) {
      const shown = await page.locator('.runner-main').elementHandle();
      await skipItem(page);
      await page.waitForFunction((el) => !el?.isConnected, shown);
    }
    await expect(page.locator('.pad.is-flow')).toBeVisible();
    await expect(page.locator('.aword')).toHaveCount(words.length);
    const x0 = (await today(page)).xp;
    await writeSentence(page, words);
    const earned = Number((await page.locator('.result-detail').textContent())!.match(/\+(\d+) XP/)![1]);
    expect(earned).toBeGreaterThan(0);
    expect((await today(page)).xp).toBe(x0 + earned);
  });

  test('a Copy drill: a sentence is written with no Check press and earns its XP', async ({ page }) => {
    await openStudied(page, 'drill/copy/m1-l4');
    const words = await toSentence(page, () => copyWords(page));
    const x0 = (await today(page)).xp;
    await writeSentence(page, words);
    const earned = Number((await page.locator('.result-detail').textContent())!.match(/\+(\d+) XP/)![1]);
    expect(earned).toBeGreaterThan(0);
    expect((await today(page)).xp).toBe(x0 + earned);
  });
});
