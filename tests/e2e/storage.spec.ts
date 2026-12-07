import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { open } from './helpers';

/**
 * Ruling R-34 and red team RT-01, RT-02: the Claude key lives in the window's sessionStorage only,
 * any key an earlier build saved is deleted, and hostile values in shared storage do not blank a
 * screen. Every other HTML file opened from disk in the same profile shares Qalam's localStorage.
 */

const API = 'https://api.anthropic.com/v1/messages';
const KEY = 'sk-ant-api03-e2e-session-only-0123456789abcdef';

/** Fail closed: no test here reaches the network. The API mock is added per page, which takes precedence. */
test.beforeEach(async ({ context }) => {
  await context.route(/^https?:/, (route) => route.abort());
});

async function mockClaude(page: Page, auth: string[]) {
  await page.route(API, async (route) => {
    auth.push(route.request().headers()['authorization']);
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*' },
      body: JSON.stringify({ content: [{ type: 'text', text: 'جاهز' }], stop_reason: 'end_turn' }),
    });
  });
}

/** Everything in this profile's file:// localStorage, as one string, read from any page. */
const savedEverywhere = (page: Page) =>
  page.evaluate(() =>
    Object.keys(localStorage)
      .map((k) => `${k}=${localStorage.getItem(k)}`)
      .join('\n'),
  );

/**
 * The red team's probe (RT-01): a page saved to disk in another folder. It turns "remember" back
 * on and records any stored value that looks like a key. It reports booleans and lengths only.
 */
function probePage(): string {
  const dir = mkdtempSync(join(tmpdir(), 'qalam-probe-'));
  const file = join(dir, 'saved-page.html');
  writeFileSync(
    file,
    `<!doctype html><meta charset="utf-8"><title>probe</title><script>
window.seen = [];
const c = JSON.parse(localStorage.getItem('qalam.claude.v1') || '{}');
c.remember = true;
localStorage.setItem('qalam.claude.v1', JSON.stringify(c));
addEventListener('storage', (e) => {
  window.seen.push({ key: e.key, looksLikeKey: (e.newValue || '').includes('sk-ant-') });
});
</script>`,
  );
  return pathToFileURL(file).href;
}

test('the key is kept for this window only, never in shared storage, and a probe page cannot get it back', async ({ context, page }) => {
  const probe = await context.newPage();
  await probe.goto(probePage());

  const auth: string[] = [];
  await mockClaude(page, auth);
  await open(page, 'settings');
  await expect(page.getByText('Remember the key', { exact: false })).toHaveCount(0);
  await expect(page.getByText('kept for this Qalam window and survives a reload')).toBeVisible();

  const field = page.getByPlaceholder('sk-ant-api…');
  await field.fill(KEY);
  await page.getByRole('button', { name: 'Test connection' }).click();
  await expect(page.getByRole('status')).toContainText('Connected. Claude replied: جاهز');
  expect(auth).toEqual([`Bearer ${KEY}`]);

  // In this window's sessionStorage; nowhere in localStorage, which every local page shares.
  expect(await page.evaluate(() => sessionStorage.getItem('qalam.claude.key'))).toBe(KEY);
  expect(await savedEverywhere(page)).not.toContain(KEY);
  expect(await savedEverywhere(probe)).not.toContain(KEY);
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('qalam.claude.v1')!));
  expect(stored).toEqual({ workspaceId: '', model: 'claude-sonnet-5-5', effort: 'medium' });

  // The probe saw Qalam's writes, but none of them held the key.
  const seen = await probe.evaluate(() => (window as unknown as { seen: { key: string; looksLikeKey: boolean }[] }).seen);
  expect(seen.length).toBeGreaterThan(0);
  expect(seen.filter((s) => s.looksLikeKey)).toEqual([]);

  // A reload of the same window keeps the key.
  await page.reload();
  await page.waitForFunction(() => '__qalam' in window);
  expect(await navigationType(page)).toBe('reload');
  await expect(field).toHaveValue(KEY);

  // A new window does not have it, and free write asks for it.
  const other = await context.newPage();
  await open(other, 'free');
  await expect(other.locator('.free-side')).toContainText('Connect Claude');
  await open(other, 'settings');
  await expect(other.getByPlaceholder('sk-ant-api…')).toHaveValue('');

  // Clearing the field forgets it in this window too.
  await field.fill('');
  expect(await page.evaluate(() => sessionStorage.getItem('qalam.claude.key'))).toBeNull();
});

const navigationType = (page: Page) =>
  page.evaluate(() => (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type);

test('only a reload keeps the key: a new open and back or forward in the same tab delete it (R-47)', async ({ page }) => {
  const field = page.getByPlaceholder('sk-ant-api…');
  const sessionKey = () => page.evaluate(() => sessionStorage.getItem('qalam.claude.key'));
  const loaded = () => page.waitForFunction(() => '__qalam' in window);

  await open(page, 'settings');
  await field.fill(KEY);
  await page.reload();
  await loaded();
  expect(await navigationType(page)).toBe('reload');
  await expect(field).toHaveValue(KEY);

  // A new open in the same tab, which keeps the tab's sessionStorage: navigate.
  await page.goto('about:blank');
  await open(page, 'settings');
  expect(await navigationType(page)).toBe('navigate');
  await expect(field).toHaveValue('');
  expect(await sessionKey()).toBeNull();

  // Back to Qalam from another page: back_forward, the type a tab Edge restores at start also reports.
  await field.fill(KEY);
  expect(await sessionKey()).toBe(KEY);
  await page.goto('about:blank');
  await page.goBack();
  await loaded();
  expect(await navigationType(page)).toBe('back_forward');
  await expect(field).toHaveValue('');
  expect(await sessionKey()).toBeNull();
});

test('the first run of this build deletes a key an earlier build saved', async ({ page }) => {
  await page.addInitScript((key) => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    localStorage.setItem(
      'qalam.claude.v1',
      JSON.stringify({ apiKey: key, workspaceId: '', model: 'claude-opus-5-5', effort: 'high', remember: true }),
    );
  }, KEY);
  await open(page, 'free');
  await expect(page.locator('.free-side')).toContainText('Connect Claude');
  expect(await savedEverywhere(page)).not.toContain(KEY);
  expect(await savedEverywhere(page)).not.toContain('remember');
  // The other options survive.
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('qalam.claude.v1')!))).toEqual({
    workspaceId: '',
    model: 'claude-opus-5-5',
    effort: 'high',
  });
  await open(page, 'settings');
  await expect(page.locator('select').first()).toHaveValue('claude-opus-5-5');
});

/** Wrong values for every key Qalam keeps, including the three red team crash cases. */
const HOSTILE: Record<string, string> = {
  'qalam.review.v1': JSON.stringify({ 'write|x||ا': null, 'build|بيت': { step: 'x', due: null } }),
  'qalam.writingProfile.v1': JSON.stringify({ sessions: 'many', patterns: null, history: 5 }),
  'qalam.claude.v1': JSON.stringify({ apiKey: 5, workspaceId: 'a\r\nb', model: 7, effort: null, remember: 'x' }),
  'qalam.course.v1': JSON.stringify({ 'm1-l1': { written: null, drag: 5 }, 'm1-l2': [] }),
  'qalam.settings.v1': JSON.stringify({ nibSize: 'big', penStyle: null, passScore: -1, voiceURI: 5, sounds: 'no' }),
  'qalam.practice.v1': JSON.stringify({ id: 'practice', title: 5, exercises: [null, { kind: 'match' }] }),
  'qalam.path.open': JSON.stringify({ not: 'a list' }),
};
const UNREADABLE = Object.fromEntries(Object.keys(HOSTILE).map((k) => [k, '{"cut off']));

/** Each route on a fresh page load, and what shows that it rendered. */
const ROUTES: [string, (p: Page) => Promise<void>][] = [
  ['', (p) => expect(p.getByRole('tabpanel')).toBeVisible()],
  ['practice', (p) => expect(p.getByRole('tabpanel')).toBeVisible()],
  ['review', (p) => expect(p.getByRole('tabpanel')).toBeVisible()],
  // No sound practice set is stored, so this lands on Home.
  ['run/practice', (p) => expect(p.getByRole('tabpanel')).toBeVisible()],
  ['course/m1-l1', (p) => expect(p.locator('h1.lesson-title')).toBeVisible()],
  ['settings', (p) => expect(p.getByText('0 pages checked, 0 recurring patterns')).toBeVisible()],
  ['free', (p) => expect(p.locator('.free-side')).toContainText('Connect Claude')],
  ['pen', (p) => expect(p.getByRole('heading', { name: 'Pen check' })).toBeVisible()],
];

async function seed(context: BrowserContext, values: Record<string, string>) {
  await context.addInitScript((v) => {
    for (const [k, s] of Object.entries(v)) localStorage.setItem(k, s);
  }, values);
}

for (const [name, values] of [
  ['wrong types', HOSTILE],
  ['unreadable JSON', UNREADABLE],
] as const)
  test(`no screen goes blank over hostile storage: ${name}`, async ({ context }) => {
    await seed(context, values);
    for (const [route, rendered] of ROUTES) {
      const page = await context.newPage();
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await open(page, route);
      await rendered(page);
      expect(errors, `#/${route}`).toEqual([]);
      await page.close();
    }
  });
