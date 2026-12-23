import { expect, test, type BrowserContext, type Frame, type Page } from '@playwright/test';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { APP, open } from './helpers';

/**
 * Ruling R-54 and red team RT-01, RT-02: the Claude key lives in the page's memory only, never in
 * localStorage or sessionStorage; any key an earlier version saved is deleted; and hostile values
 * in shared storage do not blank a screen. Every other HTML file opened from disk in the same
 * profile shares Qalam's localStorage.
 */

const API = 'https://api.anthropic.com/v1/messages';
const KEY = 'sk-ant-api03-e2e-memory-only-0123456789abcdef';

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

/** Everything in this profile's file:// localStorage and this tab's sessionStorage, as one string. */
const storedEverywhere = (page: Page | Frame) =>
  page.evaluate(() => [localStorage, sessionStorage].flatMap((s) => Object.keys(s).map((k) => `${k}=${s.getItem(k)}`)).join('\n'));

/** A page saved to disk in its own folder, as another HTML file Cal might open. */
function pageOnDisk(name: string, html: string): string {
  const dir = mkdtempSync(join(tmpdir(), 'qalam-probe-'));
  const file = join(dir, name);
  writeFileSync(file, `<!doctype html><meta charset="utf-8"><title>${name}</title>${html}`);
  return pathToFileURL(file).href;
}

/**
 * The red team's probe (RT-01): it turns "remember" back on and records every storage event,
 * noting whether its value looks like a key.
 */
const probePage = () =>
  pageOnDisk(
    'saved-page.html',
    `<script>
window.seen = [];
const c = JSON.parse(localStorage.getItem('qalam.claude.v1') || '{}');
c.remember = true;
localStorage.setItem('qalam.claude.v1', JSON.stringify(c));
addEventListener('storage', (e) => {
  window.seen.push({ key: e.key, looksLikeKey: (e.newValue || '').includes('sk-ant-') });
});
</script>`,
  );

const navigationType = (page: Page) =>
  page.evaluate(() => (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type);

test('the key is kept in memory only: no storage holds it, app routes keep it, and a reload drops it', async ({ context, page }) => {
  const probe = await context.newPage();
  await probe.goto(probePage());

  const auth: string[] = [];
  await mockClaude(page, auth);
  await open(page, 'settings');
  await expect(page.getByText('Remember the key', { exact: false })).toHaveCount(0);
  await expect(page.getByText('Qalam keeps the key in memory for this window only.')).toBeVisible();

  // The field does not invite Edge to save or restore it: a password field with autocomplete off,
  // no name or id that reads as a login, and no form around it.
  const field = page.getByPlaceholder('sk-ant-api…');
  expect(
    await field.evaluate((el: HTMLInputElement) => ({
      type: el.type,
      autocomplete: el.getAttribute('autocomplete'),
      spellcheck: el.spellcheck,
      name: el.name,
      id: el.id,
      form: el.form !== null || el.closest('form') !== null,
    })),
  ).toEqual({ type: 'password', autocomplete: 'off', spellcheck: false, name: '', id: '', form: false });

  await field.fill(KEY);
  await page.getByRole('button', { name: 'Test connection' }).click();
  await expect(page.getByRole('status')).toContainText('Connected. Claude replied: جاهز');
  expect(auth).toEqual([`Bearer ${KEY}`]);

  // Not in this tab's sessionStorage, and nowhere in localStorage, which every local page shares.
  expect(await page.evaluate(() => sessionStorage.length)).toBe(0);
  expect(await storedEverywhere(page)).not.toContain(KEY);
  expect(await storedEverywhere(probe)).not.toContain(KEY);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('qalam.claude.v1')!))).toEqual({
    workspaceId: '',
    model: 'claude-sonnet-5-5',
    effort: 'medium',
  });
  // The probe saw no write that held anything like a key.
  const seen = await probe.evaluate(() => (window as unknown as { seen: { key: string; looksLikeKey: boolean }[] }).seen);
  expect(seen.filter((s) => s.looksLikeKey)).toEqual([]);

  // A key pasted into Workspace ID by mistake is not stored, and Settings says where it goes (IV&V B, F-2).
  const misplaced = 'sk-ant-api03-e2e-pasted-in-workspace-0123456789';
  const workspace = page.getByPlaceholder('wrkspc_…');
  await workspace.fill(misplaced);
  await expect(page.getByRole('alert')).toHaveText('That looks like an API key. Paste it in the API key field.');
  await expect(workspace).toHaveValue('');
  expect(await storedEverywhere(page)).not.toContain(misplaced);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('qalam.claude.v1')!).workspaceId)).toBe('');
  // The same key pasted after a valid ID already in the field (TO-24 round 2, N-1): refused, the ID stays.
  const validId = 'wrkspc_01e2eValidWorkspace9';
  await workspace.fill(validId);
  await expect(page.getByRole('alert')).toHaveCount(0);
  await workspace.press('End');
  await page.keyboard.insertText(misplaced);
  await expect(page.getByRole('alert')).toHaveText('That looks like an API key. Paste it in the API key field.');
  await expect(workspace).toHaveValue(validId);
  expect(await storedEverywhere(page)).not.toContain(misplaced);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('qalam.claude.v1')!).workspaceId)).toBe(validId);
  await workspace.fill('');

  // Moving around inside the app keeps the key: free write has it, and Settings still shows it.
  await page.evaluate(() => (window.location.hash = '/free'));
  await expect(page.getByRole('button', { name: 'Check with Claude' })).toBeVisible();
  await expect(page.locator('.free-side')).not.toContainText('Connect Claude');
  await page.evaluate(() => (window.location.hash = '/'));
  await expect(page.getByRole('tabpanel')).toBeVisible();
  await page.evaluate(() => (window.location.hash = '/settings'));
  await expect(field).toHaveValue(KEY);
  expect(await navigationType(page)).toBe('navigate');
  expect(await storedEverywhere(page)).not.toContain(KEY);

  // A reload of the same window drops it, and free write asks for it again.
  await page.reload();
  await page.waitForFunction(() => '__qalam' in window);
  expect(await navigationType(page)).toBe('reload');
  await expect(field).toHaveValue('');
  await page.evaluate(() => (window.location.hash = '/free'));
  await expect(page.locator('.free-side')).toContainText('Connect Claude');

  // A new window never had it.
  const other = await context.newPage();
  await open(other, 'settings');
  await expect(other.getByPlaceholder('sk-ant-api…')).toHaveValue('');
  expect(await storedEverywhere(other)).not.toContain(KEY);
});

test('leaving Qalam and coming back, by a new open or by back, does not bring the key back', async ({ page }) => {
  const field = page.getByPlaceholder('sk-ant-api…');
  const loaded = () => page.waitForFunction(() => '__qalam' in window);

  await open(page, 'settings');
  await field.fill(KEY);
  await page.goto('about:blank');
  await open(page, 'settings');
  expect(await navigationType(page)).toBe('navigate');
  await expect(field).toHaveValue('');

  await field.fill(KEY);
  await page.goto('about:blank');
  await page.goBack();
  await loaded();
  expect(await navigationType(page)).toBe('back_forward');
  await expect(field).toHaveValue('');
  expect(await storedEverywhere(page)).not.toContain(KEY);
});

test('a page that frames Qalam cannot read the key typed into it', async ({ page }) => {
  const framer = pageOnDisk(
    'frame.html',
    `<iframe id="q" style="width:1200px;height:900px"></iframe>
<script>
document.getElementById('q').src = decodeURIComponent(location.hash.slice(1));
window.report = () => {
  const out = { stored: [localStorage, sessionStorage].flatMap((s) => Object.keys(s).map((k) => k + '=' + s.getItem(k))).join('\\n') };
  const f = document.getElementById('q');
  try { out.doc = f.contentWindow.document.documentElement.outerHTML.length; } catch (e) { out.doc = 'blocked'; }
  try { out.inputs = [...f.contentWindow.document.querySelectorAll('input')].map((i) => i.value).join('|'); } catch (e) { out.inputs = 'blocked'; }
  try { out.fetch = typeof f.contentWindow.fetch; } catch (e) { out.fetch = 'blocked'; }
  out.contentDocument = f.contentDocument === null ? 'null' : 'readable';
  return out;
};
</script>`,
  );
  await page.goto(`${framer}#${encodeURIComponent(`${APP}#/settings`)}`);
  const frame = page.frameLocator('#q');
  await frame.getByPlaceholder('sk-ant-api…').fill(KEY);
  await expect(frame.getByPlaceholder('sk-ant-api…')).toHaveValue(KEY);
  const report = await page.evaluate(() => (window as unknown as { report(): Record<string, unknown> }).report());
  expect(report).toEqual({
    stored: expect.not.stringContaining(KEY),
    doc: 'blocked',
    inputs: 'blocked',
    fetch: 'blocked',
    contentDocument: 'null',
  });
});

test('a key an earlier version saved is deleted on load, from either store', async ({ page }) => {
  // 0.1.0 and test builds 1 and 2: the key in localStorage, with "remember" on.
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
  expect(await storedEverywhere(page)).not.toContain(KEY);
  expect(await storedEverywhere(page)).not.toContain('remember');
  // The other options survive.
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('qalam.claude.v1')!))).toEqual({
    workspaceId: '',
    model: 'claude-opus-5-5',
    effort: 'high',
  });
  await open(page, 'settings');
  await expect(page.locator('select').first()).toHaveValue('claude-opus-5-5');

  // Test build 3: the key in this tab's sessionStorage, which it kept through a reload. This version
  // deletes it on the reload. A copy planted in localStorage under that name goes too.
  await page.evaluate((key) => {
    sessionStorage.setItem('qalam.claude.key', key);
    localStorage.setItem('qalam.claude.key', key);
  }, KEY);
  await page.reload();
  await page.waitForFunction(() => '__qalam' in window);
  await expect(page.getByPlaceholder('sk-ant-api…')).toHaveValue('');
  expect(await storedEverywhere(page)).not.toContain(KEY);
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

/**
 * Cold run TO-51 item 9 (TO-52 F): Check words as I write was found off when the learner never turned
 * it off. Two Qalam windows in one Edge profile share the stored settings; each kept its own copy from
 * when it opened, and any change in the older one (here the daily goal) wrote that whole copy back.
 */
test('a second window does not turn Check words as I write back off when it saves another setting', async ({ context }) => {
  const settingsAt = (p: Page) =>
    p.evaluate(() => JSON.parse(localStorage.getItem('qalam.settings.v1') ?? '{}') as Record<string, unknown>);
  const older = await context.newPage();
  await open(older, 'achievements/goal');
  // The learner had it off for a while in that window.
  await older.evaluate(() => localStorage.setItem('qalam.settings.v1', JSON.stringify({ autoCheck: false })));
  await older.reload();
  await older.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded');
  // Later, in a second window, they turn it back on.
  const newer = await context.newPage();
  await open(newer, 'settings');
  const toggle = newer.getByRole('switch', { name: /Check words as I write/ });
  await expect(toggle).not.toBeChecked();
  await toggle.click();
  await expect(toggle).toBeChecked();
  expect(await settingsAt(newer)).toMatchObject({ autoCheck: true });
  // The first window picks a daily goal: only the goal changes.
  await older.locator('#goal').getByRole('button', { name: 'Change' }).click();
  await older.getByRole('radio', { name: /90 XP a day/ }).click();
  expect(await settingsAt(older)).toMatchObject({ autoCheck: true, dailyGoal: 90 });
  // Both windows show it on, after a reload too.
  await expect(toggle).toBeChecked();
  await newer.reload();
  await expect(newer.getByRole('switch', { name: /Check words as I write/ })).toBeChecked();
});

// Cold run TO-51 item 15 (TO-52 G): a failed Test connection, inside Settings, said "Check it in Settings".
test('a key Claude refuses: Test connection says to check the key above, not "in Settings"', async ({ page }) => {
  await page.route(API, (route) =>
    route.fulfill({
      status: 401,
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*' },
      body: JSON.stringify({ type: 'error', error: { type: 'authentication_error', message: 'invalid x-api-key' } }),
    }),
  );
  await open(page, 'settings');
  await page.getByPlaceholder('sk-ant-api…').fill(KEY);
  await page.getByRole('button', { name: 'Test connection' }).click();
  const msg = page.locator('.msg-bad');
  await expect(msg).toHaveText('Claude did not accept the API key. Check the key above.');
  await expect(msg).not.toContainText('in Settings');
});
