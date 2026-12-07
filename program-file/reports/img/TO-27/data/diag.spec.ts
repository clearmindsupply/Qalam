import { test, type Page } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { FAKE_SPEECH, open, penDrag, penSession, writeOnPad } from '/home/claude/wt/TO-27/tests/e2e/helpers';

test.describe.configure({ timeout: 120_000 });
test.beforeEach(async ({ page }) => {
  await page.addInitScript(FAKE_SPEECH);
});

const TAG = process.env.TAG ?? 'x';
const OUT = process.env.OUT ?? '/tmp/to27-diag/out';

async function scribble(page: Page, c: Awaited<ReturnType<typeof penSession>>) {
  const b = (await page.locator('.pad').boundingBox())!;
  await penDrag(c, [b.x + b.width * 0.45, b.y + b.height * 0.5], [b.x + b.width * 0.55, b.y + b.height * 0.52]);
}

const SELS = [
  '.runner-top',
  '.stats-bar',
  '.runner-main',
  '.runner-main > .retry-note',
  '.write-body',
  '.write-head',
  '.write-head .ex-title',
  '.write-head .ex-sub',
  '.write-head-side',
  '.listen-btns',
  '.model-card',
  '.retry-now',
  '.answer',
  '.answer-line',
  '.pad',
  '.pad-tools',
  '.checkbar',
  '.checkbar-inner',
  '.checkbar-result',
  '.checkbar-text',
  '.result-title',
  '.result-detail',
  '.slip',
  '.slip-row.is-answer .slip-label',
  '.slip-row.is-answer .slip-body',
  '.slip-row.is-yours .slip-label',
  '.slip-row.is-yours .slip-body',
  '.slip-row.is-why .slip-label',
  '.slip-row.is-why .slip-body',
  '.slip-note',
  '.checkbar-actions',
];

const dump = (page: Page) =>
  page.evaluate((sels) => {
    const r: Record<string, string> = {};
    for (const s of sels) {
      const els = [...document.querySelectorAll(s)];
      els.forEach((e, i) => {
        const b = e.getBoundingClientRect();
        const cs = getComputedStyle(e);
        r[`${s}${els.length > 1 ? `#${i}` : ''}`] =
          `${Math.round(b.left)},${Math.round(b.top)},${Math.round(b.right)},${Math.round(b.bottom)} h=${b.height.toFixed(1)} ` +
          `font=${cs.fontSize}/${cs.lineHeight} ${cs.display === 'none' ? 'NONE' : ''} text="${(e.textContent ?? '').slice(0, 70).replace(/\s+/g, ' ')}"`;
      });
    }
    const p = document.querySelector('.pad')!.getBoundingClientRect();
    const b = document.querySelector('.write-body')!.getBoundingClientRect();
    const c = document.querySelector('.checkbar')!.getBoundingClientRect();
    r.VISIBLE = String(Math.round(Math.min(p.bottom, b.bottom, c.top) - Math.max(p.top, b.top)));
    r.SCROLL = String(document.querySelector('.write-body')!.scrollTop);
    // Which font renders the body text
    return r;
  }, SELS);

for (const [w, h] of [
  [390, 844],
  [360, 780],
] as const) {
  test(`diag ${w}x${h}`, async ({ page }) => {
    mkdirSync(OUT, { recursive: true });
    await page.setViewportSize({ width: w, height: h });
    await open(page, 'course/ak3-l9/together');
    const c = await penSession(page);
    const bar = page.locator('.checkbar');
    for (let guard = 0; guard < 40; guard++) {
      const back = await page.locator('.runner-main > .retry-note').count();
      const sub = (await page.locator('.ex-write .ex-sub').count()) ? await page.locator('.ex-write .ex-sub').textContent() : '';
      if (back && (await page.locator('.answer-line').count()) && (await page.locator('.aword').count()) === 6 && /citizens/i.test(sub ?? '')) break;
      if (await page.locator('.ex-intro').count()) await page.locator('.checkbar .btn-primary').click();
      else await bar.getByRole('button', { name: 'Skip', exact: true }).click();
    }
    for (const word of ['لا', 'فرق', 'بين']) {
      await writeOnPad(page, c, word);
      await page.getByRole('button', { name: 'Check word' }).click();
    }
    const out: Record<string, unknown> = {};
    out.idle = await dump(page);
    await scribble(page, c);
    await page.getByRole('button', { name: 'Check word' }).click();
    await page.waitForTimeout(600);
    out.W1 = await dump(page);
    await page.screenshot({ path: `${OUT}/W1-${w}-${TAG}.png` });
    await bar.getByRole('button', { name: 'Try again' }).click();
    await page.waitForTimeout(300);
    out.R = await dump(page);
    await scribble(page, c);
    await page.getByRole('button', { name: 'Check word' }).click();
    await page.waitForTimeout(600);
    out.W2 = await dump(page);
    await page.screenshot({ path: `${OUT}/W2-${w}-${TAG}.png` });
    await bar.getByRole('button', { name: 'Show answer' }).click();
    await page.waitForTimeout(600);
    out.S = await dump(page);
    await page.screenshot({ path: `${OUT}/S-${w}-${TAG}.png` });
    out.ua = 'Chrome/' + page.context().browser()!.version() + ' x';
    // The faces that actually render the prompt line and the Why text (CDP).
    const doc = await c.send('DOM.getDocument', { depth: -1 });
    for (const sel of ['.write-head .ex-sub', '.slip-row.is-why .slip-body', '.ex-title']) {
      const { nodeId } = await c.send('DOM.querySelector', { nodeId: doc.root.nodeId, selector: sel });
      if (!nodeId) continue;
      await c.send('CSS.enable');
      const f = await c.send('CSS.getPlatformFontsForNode', { nodeId });
      out[`faces ${sel}`] = f.fonts.map((x) => `${x.familyName} x${x.glyphCount}`).join(', ');
    }
    writeFileSync(`${OUT}/diag-${w}-${TAG}.json`, JSON.stringify(out, null, 1));
  });
}
