import { expect, test, type Page, type Route } from '@playwright/test';
import { FAKE_SPEECH, open, penSession, spoken, writeOnPad } from './helpers';

const API = 'https://api.anthropic.com/v1/messages';

interface Captured {
  headers: Record<string, string>;
  body: {
    model: string;
    max_tokens: number;
    output_config: { effort: string; format: { type: string; schema: { properties: Record<string, unknown> } } };
    messages: { content: [{ type: string; source: { media_type: string; data: string } }, { text: string }] }[];
  };
}

function fakeAudit(W: number, H: number) {
  return {
    legible: true,
    transcription: 'باب بيث',
    corrected: 'باب بيت',
    vocalized: 'بَابٌ بَيْتٌ',
    translation: 'A door, a house.',
    summary: 'Clear writing. One dot mistake changes a letter.',
    strengths: ['Your ب sits on the baseline.'],
    issues: [
      {
        category: 'dots',
        severity: 'major',
        written: 'بيث',
        expected: 'بيت',
        explanation: 'Three dots make ث. تاء has two.',
        letters: ['ت'],
        box: [Math.round(W * 0.05), Math.round(H * 0.1), Math.round(W * 0.4), Math.round(H * 0.9)],
      },
      {
        category: 'spacing',
        severity: 'minor',
        written: '',
        expected: '',
        explanation: 'Leave more space between words.',
        letters: [],
        box: [],
      },
    ],
    practice: { letters: ['ت'], words: [{ text: 'بيت', vocalized: 'بَيْت' }] },
    recurring: [],
  };
}

async function mockClaude(page: Page, captured: Captured[], status = 200) {
  await page.route(API, async (route: Route) => {
    const body = route.request().postDataJSON() as Captured['body'];
    captured.push({ headers: route.request().headers(), body });
    const [, W, H] = body.messages[0].content[1].text.match(/Image size: (\d+) x (\d+)/)!.map(Number);
    const reply =
      status === 200
        ? {
            content: [
              { type: 'thinking', thinking: '…' },
              { type: 'text', text: JSON.stringify(fakeAudit(W, H)) },
            ],
            stop_reason: 'end_turn',
            usage: { input_tokens: 3000, output_tokens: 1500 },
          }
        : { type: 'error', error: { type: 'error', message: status === 401 ? 'invalid x-api-key' : 'Overloaded' } };
    await route.fulfill({
      status,
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*' },
      body: JSON.stringify(reply),
    });
  });
}

/** The key lives in the window's sessionStorage and survives only a reload (rulings R-34, R-47): open, put it there, reload. */
async function openWithKey(page: Page, route: string) {
  await open(page, route);
  await page.evaluate(() => sessionStorage.setItem('qalam.claude.key', 'sk-ant-test'));
  await page.reload();
  await page.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded');
}

test('without a key, free write asks for one', async ({ page }) => {
  await open(page, 'free');
  await expect(page.locator('.free-side')).toContainText('Connect Claude');
  await expect(page.getByRole('button', { name: 'Check with Claude' })).toBeDisabled();
});

test('a check sends a well-formed request and shows the review on the page', async ({ page }) => {
  const captured: Captured[] = [];
  await page.addInitScript(FAKE_SPEECH);
  await mockClaude(page, captured);
  await openWithKey(page, 'free');
  await page.locator('.free-intent input').fill('A door, a house');
  await writeFirstLine(page);
  await page.getByRole('button', { name: 'Check with Claude' }).click();
  await expect(page.locator('.fw-issues li')).toHaveCount(2);

  const { headers, body } = captured[0];
  expect(headers['authorization']).toBe('Bearer sk-ant-test');
  expect(headers['anthropic-version']).toBe('2026-10-21');
  expect(headers['anthropic-dangerous-direct-browser-access']).toBe('true');
  expect(body.model).toBe('claude-sonnet-5-5');
  expect(body.output_config.effort).toBe('medium');
  expect(body.output_config.format.type).toBe('json_schema');
  expect(Object.keys(body.output_config.format.schema.properties)).toContain('vocalized');
  const [image, text] = body.messages[0].content;
  expect(image.type).toBe('image');
  expect(image.source.media_type).toBe('image/png');
  const [, W, H] = text.text.match(/Image size: (\d+) x (\d+)/)!.map(Number);
  expect(Math.ceil(W / 28) * Math.ceil(H / 28)).toBeLessThanOrEqual(2400); // sized so Claude will not resize it
  expect(text.text).toContain('What I meant to write: A door, a house');

  const side = page.locator('.free-side');
  await expect(side).toContainText('باب بيث');
  await expect(side).toContainText('A door, a house.');
  await expect(side).toContainText('not marked on the page');

  // The located issue is drawn on the page.
  const overlayInk = await page.evaluate(() => {
    const cv = document.querySelectorAll<HTMLCanvasElement>('.free-pad canvas')[3];
    return cv
      .getContext('2d')!
      .getImageData(0, 0, cv.width, cv.height)
      .data.filter((v, i) => i % 4 === 3 && v > 0).length;
  });
  expect(overlayInk).toBeGreaterThan(100);

  await page.getByRole('button', { name: 'Hear it correctly' }).click();
  await page.getByRole('button', { name: 'Hear ت' }).click();
  expect((await spoken(page)).map((s) => s.text)).toEqual(['بَابٌ بَيْتٌ', 'تَاء']);

  // The mistake is remembered and sent with the next check.
  await page.getByRole('button', { name: 'Clear' }).click();
  await writeFirstLine(page);
  await page.getByRole('button', { name: 'Check with Claude' }).click();
  await expect.poll(() => captured.length).toBe(2);
  expect(captured[1].body.messages[0].content[1].text).toContain('- dots on ت');

  // Practice from the review opens a drill on the regular pad.
  await page.getByRole('button', { name: 'Practice these' }).click();
  await expect(page.locator('.ex-sub').first()).toHaveText('Copy tāʾ.');
  await expect(page.locator('.runner-count')).toHaveText('0/3');
});

test('a rejected key and a busy API show plain messages', async ({ page }) => {
  await mockClaude(page, [], 401);
  await openWithKey(page, 'free');
  await writeFirstLine(page);
  await page.getByRole('button', { name: 'Check with Claude' }).click();
  await expect(page.locator('.free-side')).toContainText('Claude did not accept the API key');

  await page.unroute(API);
  await mockClaude(page, [], 529);
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.locator('.free-side')).toContainText('Claude is busy right now');
});

async function writeFirstLine(page: Page) {
  const c = await penSession(page);
  const box = (await page.locator('.free-pad').boundingBox())!;
  const baseline = Math.max(100, Math.min(150, box.height / 4)) * 0.8;
  for (const [word, dx] of [
    ['باب', 380],
    ['بيث', 60],
  ] as const) {
    const L = await page.evaluate(
      ([t]) =>
        (
          window as unknown as {
            __qalam: { layoutLine(w: number, h: number, t: string, s: unknown): { baseline: number }; arabic: unknown };
          }
        ).__qalam.layoutLine(600, 300, t, (window as unknown as { __qalam: { arabic: unknown } }).__qalam.arabic),
      [word],
    );
    await writeOnPad(page, c, word, { pad: '.free-pad', layout: [600, 300], scale: 0.55, dx, dy: baseline - L.baseline * 0.55 });
  }
}
