import type { CDPSession, Locator, Page } from '@playwright/test';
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

/** Count inked pixels on one of the pad's layers: 1 is the dry ink, 3 the feedback overlay. */
export const inkPixels = (page: Page, pad = '.pad', layer = 1) =>
  page.evaluate(
    ([sel, i]) => {
      const c = document.querySelectorAll<HTMLCanvasElement>(`${sel} canvas`)[i];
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
