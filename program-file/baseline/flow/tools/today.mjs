// Screenshots of today's sentence writing (build at HEAD), for TO-30D. Run from the repo root:
//   node program-file/baseline/flow/tools/today.mjs
import { chromium } from 'playwright-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const APP = pathToFileURL(resolve('dist/index.html')).href;
const OUT = resolve('program-file/baseline/flow/today');

async function pen(c, type, [x, y]) {
  const down = type !== 'mouseReleased';
  await c.send('Input.dispatchMouseEvent', {
    type, x, y, button: 'left', buttons: down ? 1 : 0, clickCount: type === 'mousePressed' ? 1 : 0,
    force: down ? 0.6 : 0, pointerType: 'pen', tiltX: 12, tiltY: -8,
  });
}
async function stroke(c, pts) {
  await pen(c, 'mousePressed', pts[0]);
  for (const p of pts.slice(1)) await pen(c, 'mouseMoved', p);
  await pen(c, 'mouseReleased', pts.at(-1));
}
async function write(page, c, text, { parts, scale = 1, dx = 0 } = {}) {
  const box = await page.locator('.pad').boundingBox();
  const sk = await page.evaluate(([t, w, h]) => window.__qalam.skeletonStrokes(t, w, h), [text, Math.round(box.width), Math.round(box.height)]);
  const use = parts ? sk.parts.slice(0, parts) : sk.parts;
  for (const part of use) {
    const pts = part.filter((_, i) => i % 3 === 0 || part.length < 6).map(({ x, y }) => [box.x + dx + x * scale, box.y + y * scale]);
    await stroke(c, pts);
  }
}
async function scribble(page, c) {
  const b = await page.locator('.pad').boundingBox();
  const pts = [];
  for (let i = 0; i <= 14; i++) pts.push([b.x + b.width * (0.45 + 0.1 * i / 14), b.y + b.height * (0.5 + 0.02 * i / 14)]);
  await stroke(c, pts);
}

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
for (const [w, h] of [[1368, 912], [390, 844]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && errors.push(m.text()));
  await page.goto(`${APP}#/course/m1-l4/listen`);
  await page.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded');
  const c = await page.context().newCDPSession(page);
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/today-01-idle-${w}.png` });
  await write(page, c, 'أنا');
  await page.screenshot({ path: `${OUT}/today-02-word1-ink-${w}.png` });
  await page.getByRole('button', { name: 'Check word' }).click();
  await page.waitForTimeout(450);
  await write(page, c, 'من', { parts: 1 });
  await page.screenshot({ path: `${OUT}/today-03-word1-set-writing-word2-${w}.png` });
  await page.locator('.pad').evaluate(() => 0);
  // clear and miss
  await page.getByRole('button', { name: 'Clear' }).click();
  await scribble(page, c);
  await page.getByRole('button', { name: 'Check word' }).click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/today-04-word2-miss-W1-${w}.png` });
  const m = await page.evaluate(() => {
    const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; };
    return { pad: r('.pad'), answer: r('.answer'), head: r('.write-head'), bar: r('.checkbar'), top: r('.runner-top'), tools: r('.pad-tools') };
  });
  console.log(w, h, JSON.stringify(m), errors.length ? errors : 'no console errors');
  await ctx.close();
}
await browser.close();
