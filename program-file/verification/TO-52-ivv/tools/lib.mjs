// IV&V TO-52 driver: Playwright against a built dist opened from disk, system Chrome.
import { chromium } from '/home/claude/wt/FLOW/node_modules/playwright/index.mjs';
import { readFileSync, writeFileSync, existsSync, mkdirSync, appendFileSync } from 'node:fs';

export const OUT = '/home/claude/qalam/program-file/verification/TO-52-ivv';
export const SHOTS = `${OUT}/shots`;
mkdirSync(SHOTS, { recursive: true });
export const HEAD = 'file:///tmp/ivv52/dist/index.html';
export const BASE = 'file:///tmp/ivv52b/dist/index.html';
export const COURSE = JSON.parse(readFileSync('/tmp/ivv52-tools/course.json', 'utf8'));

export const FAKE_SPEECH = `
  window.__spoken = [];
  const voices = [
    { name: 'Microsoft Hamed Online (Natural) - Arabic (Saudi Arabia)', lang: 'ar-SA', voiceURI: 'hamed' },
    { name: 'Microsoft Zariyah Online (Natural) - Arabic (Saudi Arabia)', lang: 'ar-SA', voiceURI: 'zariyah' },
    { name: 'Microsoft Aria Online (Natural) - English (United States)', lang: 'en-US', voiceURI: 'aria' },
  ];
  window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; this.lang = ''; this.voice = null; this.rate = 1; this.pitch = 1; } };
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
    getVoices: () => voices,
    speak: (u) => {
      window.__spoken.push({ text: u.text, lang: u.lang, t: Date.now(), overlay: !!document.querySelector('.celebrate'), hash: location.hash });
      setTimeout(() => u.onend && u.onend(), 20);
    },
    cancel() {}, pause() {}, resume() {}, speaking: false, pending: false, addEventListener() {}, removeEventListener() {},
  } });
`;

export async function launch() {
  return chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--allow-file-access-from-files'] });
}

/** A context with fake speech and every network call blocked (Claude mocked by the caller). */
export async function context(browser, { width = 1368, height = 912, storageState } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, acceptDownloads: true, ...(storageState ? { storageState } : {}) });
  await ctx.addInitScript(FAKE_SPEECH);
  await ctx.route(/^https?:\/\//, (r) => r.abort());
  return ctx;
}

export async function open(page, app, route = '') {
  // A real load every time: a goto to the same URL and hash would not reload the app.
  if (page.url() !== 'about:blank') await page.goto('about:blank');
  await page.goto(`${app}#/${route}`);
  await page.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded', null, { timeout: 30000 });
}

export async function go(page, route) {
  await page.evaluate((r) => (window.location.hash = `/${r}`), route);
  await page.waitForTimeout(250);
}

export const spoken = (page) => page.evaluate(() => window.__spoken);
export const forget = (page) => page.evaluate(() => (window.__spoken = []));
export const ls = (page, k) => page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? 'null'), k);

export async function shot(page, name, opts = {}) {
  await page.screenshot({ path: `${SHOTS}/${name}.jpg`, type: 'jpeg', quality: 60, ...opts });
}

export function log(file, obj) {
  appendFileSync(`${OUT}/${file}`, JSON.stringify(obj) + '\n');
  console.log(JSON.stringify(obj));
}

export async function pastCelebrations(page, seen = []) {
  for (let i = 0; i < 12; i++) {
    await page.waitForTimeout(200);
    const d = page.locator('.celebrate');
    if (!(await d.count())) return seen;
    seen.push(((await d.innerText()) || '').replace(/\s+/g, ' ').slice(0, 140));
    await d.getByRole('button', { name: 'Continue' }).click();
  }
  return seen;
}

/** Skip one item (or Continue an intro card). Returns what it did. */
export async function step(page) {
  if (await page.locator('.ex-intro').count()) {
    await page.locator('.checkbar .btn-primary').click();
    return 'card';
  }
  const skip = page.getByRole('button', { name: 'Skip', exact: true });
  if (await skip.count()) {
    await skip.first().click();
    return 'skip';
  }
  const cont = page.getByRole('button', { name: 'Continue', exact: true });
  if (await cont.count()) {
    await cont.first().click();
    return 'continue';
  }
  await page.waitForTimeout(200);
  return 'wait';
}

export async function skipToEnd(page, max = 120) {
  for (let g = 0; g < max && !(await page.locator('.done').count()); g++) await step(page);
  await page.locator('.done').waitFor({ timeout: 10000 });
}

export async function summary(page) {
  return page.evaluate(() => {
    const t = (s) => document.querySelector(s)?.textContent?.trim() ?? null;
    return {
      title: t('.done-title'),
      word: t('.done-word'),
      underline: !!document.querySelector('.done-underline'),
      note: t('.done-note'),
      xp: t('.tile-stat.is-xp .sr-only') ?? t('.tile-stat.is-xp'),
      first: t('.tile-stat.is-first .sr-only'),
      tiles: [...document.querySelectorAll('.tile-stat')].map((e) => e.textContent.replace(/\s+/g, ' ').trim()),
    };
  });
}

// ---------- the pen ----------
export async function pen(c, type, [x, y]) {
  const down = type !== 'mouseReleased';
  await c.send('Input.dispatchMouseEvent', {
    type, x, y, button: 'left', buttons: down ? 1 : 0, clickCount: type === 'mousePressed' ? 1 : 0,
    force: down ? 0.6 : 0, pointerType: 'pen', tiltX: 12, tiltY: -8,
  });
}
export async function stroke(c, pts) {
  await pen(c, 'mousePressed', pts[0]);
  for (const p of pts.slice(1)) await pen(c, 'mouseMoved', p);
  await pen(c, 'mouseReleased', pts.at(-1));
}

/** A single item's pad: the README hook's skeleton at the pad's size, written with the pen. */
export async function writeOnPad(page, c, text) {
  const box = await page.locator('.pad').boundingBox();
  const sk = await page.evaluate(([t, w, h]) => window.__qalam.skeletonStrokes(t, w, h), [text, Math.round(box.width), Math.round(box.height)]);
  for (const part of sk.parts) {
    const pts = part.filter((_, i) => i % 3 === 0 || part.length < 6).map(({ x, y }) => [box.x + x, box.y + y]);
    await stroke(c, pts);
  }
}

export async function flowGeom(page) {
  const layer = page.locator('.pad .flow-layer');
  await layer.waitFor({ state: 'attached' });
  const d = await layer.evaluate((el) => ({ ...el.dataset }));
  return { F: +d.f, baseline: +d.baseline, nextRight: +d.nextRight, firstRight: +d.firstRight, pad: await page.locator('.pad').boundingBox() };
}

/** One word on the flow line at line size, its right edge at the next slot (as the specs' lineInk). */
export async function writeLineWord(page, c, text, scale = 1.05) {
  const g = await flowGeom(page);
  const sk = await page.evaluate(([t, px]) => {
    const q = window.__qalam;
    const probe = q.layoutLine(4000, 1000, t, q.arabic).fontSize;
    return q.skeletonStrokes(t, 4000, Math.round((1000 * px) / probe));
  }, [text, 208]);
  const s = (g.F * scale) / sk.layout.fontSize;
  const maxX = Math.max(...sk.parts.flat().map((p) => p.x));
  const stepN = Math.max(1, Math.round(4 / s));
  const at = (p) => [g.pad.x + g.nextRight - (maxX - p.x) * s, g.pad.y + g.baseline + (p.y - sk.layout.baseline) * s];
  const bodies = sk.parts.filter((p) => p.length > 1).sort((a, b) => Math.max(...b.map((p) => p.x)) - Math.max(...a.map((p) => p.x)));
  const dots = sk.parts.filter((p) => p.length === 1);
  for (const b of bodies) await stroke(c, b.filter((_, i) => i % stepN === 0 || i === b.length - 1).map(at));
  for (const d of dots) await stroke(c, d.map(at));
}

/** Write the current item with the pen and pass it: a pad, or the sentence line word by word. */
export async function writeItem(page, text) {
  const c = await page.context().newCDPSession(page);
  const flow = await page.locator('.pad.is-flow').count();
  if (!flow) {
    await page.waitForTimeout(200);
    await writeOnPad(page, c, text);
    await page.getByRole('button', { name: 'Check', exact: true }).click();
  } else {
    const words = text.split(' ');
    for (const [i, w] of words.entries()) {
      await writeLineWord(page, c, w);
      await page.locator('.aword').nth(i).and(page.locator('.is-set')).waitFor({ timeout: 9000 }).catch(() => {});
      await page.waitForTimeout(450);
    }
  }
  await page.waitForFunction(() => /^(wrong|correct)$/.test(document.querySelector('.checkbar')?.getAttribute('data-state') ?? ''), null, { timeout: 12000 });
  const state = await page.locator('.checkbar').getAttribute('data-state');
  return state;
}

export const partItems = (lesson, part) => COURSE[lesson].parts[part];

/** Which item of a part is on screen, by its prompt. */
export async function currentItem(page, lesson, part) {
  const prompt = (await page.locator('.ex-write .ex-sub').first().textContent({ timeout: 5000 }).catch(() => null))?.trim();
  return partItems(lesson, part).find((e) => e.prompt === prompt) ?? null;
}

/** Badge values from the Achievements page: the card's progress line and state. */
export async function badges(page, app) {
  await go(page, 'achievements/badges');
  await page.locator('.badge-card').first().waitFor();
  return page.evaluate(() =>
    Object.fromEntries(
      [...document.querySelectorAll('.badge-card')].map((b) => [
        b.id.replace(/^badge-/, ''),
        [b.querySelector('.badge-state')?.textContent?.trim(), b.querySelector('.badge-progress')?.textContent?.trim() ?? ''].join(' | '),
      ]),
    ),
  );
}

/** The value a badge holds: open its dialog; tiers[k] minus "N to go" on the first level not earned. */
export const TIERS = { sentences: [10, 50, 150, 400, 700], keep: [25, 100, 300, 1000, 3000], compose: [1, 10, 25], words: [25, 100, 250, 500, 800], units: [1, 5, 15, 30], perfect: [1, 10, 50, 150] };
export async function badgeValue(page, id) {
  await go(page, 'achievements/badges');
  await page.locator(`#badge-${id}`).click();
  const d = page.locator('.badge-dialog');
  await d.waitFor();
  const states = await d.evaluate((el) => [...el.querySelectorAll('.badge-tiers li .badge-tier-state')].map((x) => x.textContent.trim()));
  await page.keyboard.press('Escape');
  await d.waitFor({ state: 'detached' });
  const k = states.findIndex((x) => /to go$/.test(x));
  const tiers = TIERS[id];
  if (k < 0) return { id, value: '>= top', states };
  const toGo = +states[k].replace(/[^\d]/g, '');
  return { id, value: tiers ? tiers[k] - toGo : `${toGo} to go (level ${k + 1})`, states };
}
