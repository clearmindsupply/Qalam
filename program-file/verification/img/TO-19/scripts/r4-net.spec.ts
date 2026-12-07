// IV&V TO-19 round 4: measure the statements that round 3 did not measure.
// (a) "The key is sent only to api.anthropic.com": every request the built app makes during Test connection,
//     a free write check, Practice these, and Save my progress is recorded (page and context), and each one is
//     searched for the fake key in its URL, headers and body. api.anthropic.com is mocked; every other http(s)
//     request is recorded and aborted, so nothing leaves.
// (b) "The key is never in a progress file": the downloaded file is searched for the key.
// (c) Stored-data lists: every localStorage entry after a check, and the history cap at 30.
// (d) The Settings note as rendered (JSX line breaks collapse to single spaces).
// Run from the worktree so helpers.APP resolves to its dist:
//   cd /home/claude/wt/TO-19 && CHROME_PATH=/usr/bin/google-chrome npx playwright test --config /tmp/ivv19r4/net/playwright.config.ts --workers=1
import { expect, test, type Page, type Request } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { FAKE_SPEECH, open, penSession, writeOnPad } from '/home/claude/wt/TO-19/tests/e2e/helpers';

const KEY = 'sk-ant-api03-ivv-r4-probe-fake-444444444444';
const API = 'https://api.anthropic.com/v1/messages';

function fakeAudit(W: number, H: number) {
  return {
    legible: true,
    transcription: 'باب بيث',
    corrected: 'باب بيت',
    vocalized: 'بَابٌ بَيْتٌ',
    translation: 'A door, a house.',
    summary: 'One dot mistake.',
    strengths: [],
    issues: [
      {
        category: 'dots',
        severity: 'major',
        written: 'بيث',
        expected: 'بيت',
        explanation: 'Three dots make ث.',
        letters: ['ت'],
        box: [Math.round(W * 0.05), Math.round(H * 0.1), Math.round(W * 0.4), Math.round(H * 0.9)],
      },
      { category: 'spacing', severity: 'minor', written: '', expected: '', explanation: 'More space.', letters: [], box: [] },
    ],
    practice: { letters: ['ت'], words: [{ text: 'بيت', vocalized: 'بَيْت' }] },
    recurring: [],
  };
}

interface Seen {
  url: string;
  host: string;
  hasKey: boolean;
  where: string[];
}

async function watch(page: Page, seen: Seen[]) {
  const note = (r: Request) => {
    const url = r.url();
    const headers = r.headers();
    const body = r.postData() ?? '';
    const where: string[] = [];
    if (url.includes(KEY)) where.push('url');
    for (const [k, v] of Object.entries(headers)) if (v.includes(KEY)) where.push(`header:${k}`);
    if (body.includes(KEY)) where.push('body');
    let host = '';
    try {
      host = new URL(url).protocol === 'file:' ? 'file' : new URL(url).host || new URL(url).protocol;
    } catch {
      host = 'unparsable';
    }
    seen.push({ url: url.slice(0, 90), host, hasKey: where.length > 0, where });
  };
  page.context().on('request', note);
  page.on('websocket', (ws) => seen.push({ url: ws.url(), host: 'websocket', hasKey: ws.url().includes(KEY), where: ['ws'] }));
  await page.context().route(/^https?:/, async (route) => {
    const r = route.request();
    if (r.url() !== API) return route.abort();
    const body = r.postDataJSON() as { messages: { content: unknown }[] };
    const c = body.messages[0].content;
    let text = 'جاهز';
    if (Array.isArray(c)) {
      const [, W, H] = (c[1] as { text: string }).text.match(/Image size: (\d+) x (\d+)/)!.map(Number);
      text = JSON.stringify(fakeAudit(W, H));
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*' },
      body: JSON.stringify({ content: [{ type: 'text', text }], stop_reason: 'end_turn', usage: { input_tokens: 10, output_tokens: 10 } }),
    });
  });
}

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

const dumpLocal = (page: Page) =>
  page.evaluate(() => Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)])));

test('r4 key destinations, progress file, stored data, rendered note', async ({ page }) => {
  const seen: Seen[] = [];
  await page.addInitScript(FAKE_SPEECH);
  await watch(page, seen);

  // Seed a writing history already at 30 pages, so the next check shows the cap.
  await open(page, 'settings');
  const old = Array.from({ length: 30 }, (_, i) => ({ at: new Date(Date.UTC(2026, 0, 1 + i)).toISOString(), issues: i % 5 }));
  await page.evaluate((h) => localStorage.setItem('qalam.writingProfile.v1', JSON.stringify({ sessions: 30, patterns: {}, history: h })), old);
  await page.reload();
  await page.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded');

  // (d) the note as rendered
  const note = await page.locator('label.field', { hasText: 'API key' }).locator('small').innerText();
  console.log('NOTE: ' + note);

  // (a) Test connection
  await page.getByPlaceholder('sk-ant-api…').fill(KEY);
  await page.getByRole('button', { name: 'Test connection' }).click();
  await expect(page.getByText('Connected. Claude replied')).toBeVisible();

  // (a) a free write check, then Practice these
  await page.evaluate(() => (location.hash = '#/free'));
  await page.waitForSelector('.free-pad');
  await writeFirstLine(page);
  await page.getByRole('button', { name: 'Check with Claude' }).click();
  await expect(page.locator('.fw-issues li')).toHaveCount(2);
  await page.getByRole('button', { name: 'Practice these' }).click();
  await expect(page.locator('.runner-count')).toHaveText('0/3');

  // (c) what is stored now
  const local = await dumpLocal(page);
  const session = await page.evaluate(() => Object.fromEntries(Object.keys(sessionStorage).map((k) => [k, sessionStorage.getItem(k)])));
  console.log('LOCAL KEYS: ' + JSON.stringify(Object.keys(local).sort()));
  console.log('SESSION KEYS: ' + JSON.stringify(Object.keys(session).sort()));
  const prof = JSON.parse(local['qalam.writingProfile.v1']!);
  console.log('PROFILE fields: ' + JSON.stringify(Object.keys(prof)) + ' sessions=' + prof.sessions + ' history.length=' + prof.history.length);
  console.log('PROFILE history[0]: ' + JSON.stringify(prof.history[0]) + ' history[29]: ' + JSON.stringify(prof.history[29]));
  console.log('PROFILE history entry fields: ' + JSON.stringify([...new Set(prof.history.flatMap((h: object) => Object.keys(h)))]));
  console.log('PROFILE patterns: ' + JSON.stringify(prof.patterns));
  console.log('PRACTICE: ' + local['qalam.practice.v1']);
  console.log('CLAUDE OPTIONS: ' + local['qalam.claude.v1']);
  const localHasKey = Object.entries(local).filter(([, v]) => (v ?? '').includes(KEY)).map(([k]) => k);
  console.log('LOCAL entries holding the key: ' + JSON.stringify(localHasKey));
  const pageText = Object.values(local).some((v) => (v ?? '').includes('باب'));
  console.log('LOCAL holds the page word باب (not a practice word): ' + pageText);

  // (b) Save my progress
  await page.evaluate(() => (location.hash = '#/settings'));
  const dl = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save my progress' }).click();
  const file = readFileSync((await (await dl).path())!, 'utf8');
  console.log('PROGRESS FILE bytes=' + file.length + ' holds key: ' + file.includes(KEY) + ' top-level: ' + JSON.stringify(Object.keys(JSON.parse(file))));

  // (a) summary
  const byHost: Record<string, { n: number; withKey: number }> = {};
  for (const s of seen) {
    byHost[s.host] ??= { n: 0, withKey: 0 };
    byHost[s.host].n++;
    if (s.hasKey) byHost[s.host].withKey++;
  }
  console.log('REQUESTS by host: ' + JSON.stringify(byHost));
  console.log('REQUESTS with key: ' + JSON.stringify(seen.filter((s) => s.hasKey)));
  console.log('NON-FILE requests: ' + JSON.stringify(seen.filter((s) => s.host !== 'file' && s.host !== 'data:').map((s) => s.url)));

  expect(seen.filter((s) => s.hasKey).every((s) => s.host === 'api.anthropic.com')).toBe(true);
  expect(seen.filter((s) => s.hasKey).length).toBeGreaterThanOrEqual(2);
  expect(file.includes(KEY)).toBe(false);
  expect(localHasKey).toEqual([]);
  expect(prof.history.length).toBe(30);
  expect(prof.sessions).toBe(31);
});
