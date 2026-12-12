// IV&V TO-19: Settings key flow in headless Chrome. Fake key only; API mocked; all other network aborted.
const { chromium } = require('/home/claude/qalam/node_modules/@playwright/test');
const fs = require('fs');
const APP = 'file:///home/claude/wt/TO-19/dist/index.html';
const OTHER = 'file:///tmp/ivv19/pages/other/seed.html';
const KEY = 'sk-ant-api03-ivv-fake-key-not-real-000000000000';
fs.writeFileSync('/tmp/ivv19/pages/other/seed.html', '<!doctype html><meta charset="utf-8"><title>other</title><p>other page</p>');
const out = {};
const dumpLS = (p) => p.evaluate(() => Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)])));
(async () => {
  fs.rmSync('/tmp/ivv19/profile', { recursive: true, force: true });
  const ctx = await chromium.launchPersistentContext('/tmp/ivv19/profile', {
    executablePath: '/usr/bin/google-chrome', headless: true, viewport: { width: 1440, height: 960 },
  });
  const calls = [];
  await ctx.route(/^https?:/, async (route) => {
    const u = route.request().url();
    if (u === 'https://api.anthropic.com/v1/messages') {
      calls.push(route.request().headers()['authorization']);
      return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' },
        body: JSON.stringify({ content: [{ type: 'text', text: 'جاهز' }], stop_reason: 'end_turn' }) });
    }
    return route.abort();
  });
  // 1. An "earlier build" state written by another local page: key + remember in localStorage, and a planted session-name key.
  const other = await ctx.newPage();
  await other.goto(OTHER);
  await other.evaluate((k) => {
    localStorage.setItem('qalam.claude.v1', JSON.stringify({ apiKey: k, workspaceId: '', model: 'claude-opus-5-5', effort: 'high', remember: true }));
    localStorage.setItem('qalam.claude.key', k);
  }, KEY);
  out.before = await dumpLS(other);
  // 2. Open Qalam at Home (not Settings, not Free write): migration must run at startup.
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(APP + '#/');
  await page.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded');
  out.afterHomeLoad = await dumpLS(other);
  out.keyInLSAfterHome = JSON.stringify(out.afterHomeLoad).includes(KEY);
  await page.screenshot({ path: '/tmp/ivv19/shot-home.png' });
  // 3. Settings.
  await page.goto(APP + '#/settings');
  await page.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded');
  out.rememberTextCount = await page.getByText('Remember', { exact: false }).count();
  out.fieldValueAtStart = await page.getByPlaceholder('sk-ant-api…').inputValue();
  out.modelKept = await page.locator('select').first().inputValue();
  // A probe page flips remember back on after Qalam is open (red team step 2).
  await other.evaluate(() => {
    const c = JSON.parse(localStorage.getItem('qalam.claude.v1') || '{}');
    c.remember = true; localStorage.setItem('qalam.claude.v1', JSON.stringify(c));
    window.seen = [];
    addEventListener('storage', (e) => window.seen.push({ key: e.key, v: e.newValue }));
  });
  await page.getByPlaceholder('sk-ant-api…').fill(KEY);
  await page.getByRole('button', { name: 'Test connection' }).click();
  await page.getByRole('status').waitFor();
  out.status = await page.getByRole('status').innerText();
  out.authHeaders = calls.map((h) => (h === `Bearer ${KEY}` ? 'Bearer <fake key>' : h));
  out.session = await page.evaluate(() => Object.fromEntries(Object.keys(sessionStorage).map((k) => [k, sessionStorage.getItem(k) ? sessionStorage.getItem(k).length : 0])));
  out.sessionHasKey = (await page.evaluate(() => sessionStorage.getItem('qalam.claude.key'))) === KEY;
  out.lsAfterPaste = await dumpLS(page);
  out.keyInLSAfterPaste = JSON.stringify(out.lsAfterPaste).includes(KEY);
  out.probeSawKey = (await other.evaluate(() => window.seen)).some((s) => (s.v || '').includes('sk-ant-'));
  out.probeOtherPageSessionKey = await other.evaluate(() => sessionStorage.getItem('qalam.claude.key'));
  await page.getByRole('button', { name: 'Show' }).click();
  await page.screenshot({ path: '/tmp/ivv19/shot-settings.png', fullPage: false });
  const sec = page.locator('section', { has: page.getByRole('heading', { name: 'Claude (free write)' }) });
  await sec.screenshot({ path: '/tmp/ivv19/shot-claude-section.png' });
  // 4. Reload keeps it; a new window does not have it.
  await page.reload();
  await page.waitForFunction(() => '__qalam' in window);
  out.afterReload = await page.getByPlaceholder('sk-ant-api…').inputValue() === KEY;
  const w2 = await ctx.newPage();
  await w2.goto(APP + '#/settings');
  await w2.waitForFunction(() => '__qalam' in window);
  out.newWindowField = await w2.getByPlaceholder('sk-ant-api…').inputValue();
  await w2.goto(APP + '#/free');
  await w2.waitForFunction(() => '__qalam' in window);
  out.newWindowFree = (await w2.locator('.free-side').innerText()).slice(0, 120);
  out.pageErrors = errors;
  await ctx.close();
  // 5. Restart the browser on the same profile: key must be gone everywhere.
  const ctx2 = await chromium.launchPersistentContext('/tmp/ivv19/profile', { executablePath: '/usr/bin/google-chrome', headless: true });
  await ctx2.route(/^https?:/, (r) => r.abort());
  const p3 = await ctx2.newPage();
  await p3.goto(APP + '#/settings');
  await p3.waitForFunction(() => '__qalam' in window);
  out.afterRestartField = await p3.getByPlaceholder('sk-ant-api…').inputValue();
  out.afterRestartKeyInLS = JSON.stringify(await dumpLS(p3)).includes(KEY);
  await ctx2.close();
  const red = (o) => JSON.parse(JSON.stringify(o).split(KEY).join('<FAKE_KEY>'));
  console.log(JSON.stringify(red(out), null, 1));
})().catch((e) => { console.error(e); process.exit(1); });
