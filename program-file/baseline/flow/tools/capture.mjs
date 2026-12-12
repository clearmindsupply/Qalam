// Pass 1 of the flow mockups (TO-30D): drive the real app (dist/index.html, system Chrome) to the
// three sentence items, write words with a synthetic pen exactly as the e2e helpers do, and keep the
// app's own rendered markup (top bar, head, answer line, check bar, the real W1 slip) plus the font
// data the mockups need (skeleton strokes and print widths at the flow word size). Writes capture.json.
// Run from the repo root: node program-file/baseline/flow/tools/capture.mjs
import { chromium } from 'playwright-core';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const APP = pathToFileURL(resolve('dist/index.html')).href;
const OUT = resolve('program-file/baseline/flow/tools/capture.json');

export const SIZES = [
  { tag: '1368', w: 1368, h: 912, F: 104 },
  { tag: '390', w: 390, h: 844, F: 56 },
];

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
/** Write a word on today's pad (laid out for that word), as tests/e2e/helpers.ts writeOnPad does. */
async function write(page, c, text, { dropDots = false } = {}) {
  const box = await page.locator('.pad').boundingBox();
  const sk = await page.evaluate(([t, w, h]) => window.__qalam.skeletonStrokes(t, w, h), [text, Math.round(box.width), Math.round(box.height)]);
  for (const part of sk.parts) {
    if (dropDots && part.length === 1) continue;
    await stroke(c, part.filter((_, i) => i % 3 === 0 || part.length < 6).map(({ x, y }) => [box.x + x, box.y + y]));
  }
}
async function checkWord(page) {
  await page.getByRole('button', { name: 'Check word' }).click();
  await page.waitForTimeout(450);
}
async function skipTo(page, pred) {
  const bar = page.locator('.checkbar');
  for (let guard = 0; guard < 60; guard++) {
    if (await page.evaluate(pred)) return;
    if (await page.locator('.ex-intro').count()) await page.locator('.checkbar .btn-primary').click();
    else await bar.getByRole('button', { name: 'Skip', exact: true }).click();
    await page.waitForTimeout(120);
  }
  throw new Error('item not found');
}
const html = (page, sel) => page.evaluate((s) => document.querySelector(s)?.outerHTML ?? '', sel);
const boxes = (page) =>
  page.evaluate(() => {
    const r = (s) => {
      const e = document.querySelector(s);
      if (!e) return null;
      const b = e.getBoundingClientRect();
      return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)];
    };
    return { pad: r('.pad'), answer: r('.answer'), head: r('.write-head'), bar: r('.checkbar'), tools: r('.pad-tools') };
  });

/** Font data at the flow word size F: line metrics, print advance widths, skeleton strokes for mock ink. */
async function fontData(page, F, words) {
  return page.evaluate(
    ([F, words]) => {
      const q = window.__qalam;
      const L0 = q.layoutLine(100000, 1000, 'بيت', q.arabic);
      const m = {
        ascent: (L0.baseline - L0.ascender) / L0.fontSize,
        descent: (L0.descender - L0.baseline) / L0.fontSize,
        body: (L0.baseline - L0.body) / L0.fontSize,
      };
      const em = m.ascent + m.descent;
      const c = document.createElement('canvas').getContext('2d');
      c.font = `400 ${F}px "Qalam Naskh"`;
      c.direction = 'rtl';
      // The skeleton walk drops short parts below about 150 px (debug.ts minLen and its 12 px jump
      // rule): at 56 px the alif of اسمي is gone (TO-30D F-9). The mock ink is always taken at 208 px,
      // where it is whole, and scaled to F.
      const skF = 208;
      const out = {};
      for (const w of words) {
        const sk = q.skeletonStrokes(w, 6000, (skF * em) / 0.78);
        const small = q.skeletonStrokes(w, 6000, (F * em) / 0.78);
        out[w] = { width: c.measureText(w).width, skeleton: sk, partsAtF: small.parts.filter((p) => p.length > 1).length, partsWhole: sk.parts.filter((p) => p.length > 1).length, coverAtF: small.parts.filter((p) => p.length > 1).flat().length / F / (sk.parts.filter((p) => p.length > 1).flat().length / skF) };
      }
      return { m, skF, words: out };
    },
    [F, words],
  );
}

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const capture = {};
for (const S of SIZES) {
  const ctx = await browser.newContext({ viewport: { width: S.w, height: S.h } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && errors.push(m.text()));
  const c = await ctx.newCDPSession(page);
  const go = async (route) => {
    await page.goto(`${APP}#/${route}`);
    await page.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded');
    await page.waitForTimeout(300);
  };
  const C = (capture[S.tag] = { size: S, errors });

  // A: Listen and write, "مرحبا اسمي آدم أنا من أمريكا" (m1-l4, All together).
  await go('course/m1-l4/together');
  await skipTo(page, () => document.querySelectorAll('.aword').length === 6 && document.querySelector('.ex-title')?.textContent === 'Listen and write');
  C.A = { top: await html(page, '.runner-top'), head0: await html(page, '.write-head'), tools: await html(page, '.pad-tools'), runnerMainClass: await page.evaluate(() => document.querySelector('.runner')?.className) };
  await write(page, c, 'مرحبا');
  await checkWord(page);
  C.A.answer1 = await html(page, '.answer');
  C.A.head1 = await html(page, '.write-head');
  C.A.barIdle = await html(page, '.checkbar');
  C.A.boxesIdle = await boxes(page);
  // Word 2 written without its dots: the real W1 slip ("Check the dots").
  await write(page, c, 'اسمي', { dropDots: true });
  await checkWord(page);
  C.A.barW1 = await html(page, '.checkbar');
  C.A.answerW1 = await html(page, '.answer');
  C.A.headW1 = await html(page, '.write-head');
  C.A.boxesW1 = await boxes(page);
  C.A.liveW1 = await page.evaluate(() => document.querySelector('.checkbar .sr-only')?.textContent ?? '');

  // B: Listen and write, "درست التجارة في جامعة القاهرة السنة الماضية" (ak1-c8, All together): line full.
  await go('course/ak1-c8/together');
  await skipTo(page, () => document.querySelectorAll('.aword').length === 7 && document.querySelector('.ex-title')?.textContent === 'Listen and write');
  C.B = { top: await html(page, '.runner-top'), head0: await html(page, '.write-head'), tools: await html(page, '.pad-tools') };
  const words = ['درست', 'التجارة', 'في', 'جامعة', 'القاهرة', 'السنة', 'الماضية'];
  C.B.answers = [];
  for (let i = 0; i < 4; i++) {
    await write(page, c, words[i]);
    await checkWord(page);
    C.B.answers.push(await html(page, '.answer'));
  }
  C.B.barIdle = await html(page, '.checkbar');

  // C: Listen and answer, "Answer yes." (m1-l2, Listen and write part): Hint and Done.
  await go('course/m1-l2/listen');
  await skipTo(page, () => document.querySelector('.ex-sub')?.textContent === 'Answer yes.');
  C.C = { top: await html(page, '.runner-top'), head0: await html(page, '.write-head'), answer0: await html(page, '.answer'), tools: await html(page, '.pad-tools'), barIdle: await html(page, '.checkbar'), boxes: await boxes(page) };

  C.font = await fontData(page, S.F, [...new Set(['مرحبا', 'اسمي', 'آدم', 'أنا', 'من', 'أمريكا', ...words, 'نعم', 'طالب'])]);
  console.log(S.tag, JSON.stringify(C.A.boxesIdle), JSON.stringify(C.A.boxesW1), errors.length ? errors : 'no console errors');
  await ctx.close();
}
await browser.close();
writeFileSync(OUT, JSON.stringify(capture));
console.log('wrote', OUT);
