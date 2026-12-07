// IV&V B: where does the key go on disk, in page state, and on the network? Fake key only; every
// request to api.anthropic.com is fulfilled by a mock; every other http(s) request is aborted and a
// dead proxy backs that up. Real Chrome launched by hand (no automation flags) under Xvfb.
// Usage: node disk.cjs <dist.html> <end: close|term|kill> <profile dir> <label> [restore=1|0]
const { chromium } = require('/home/claude/qalam/node_modules/@playwright/test');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const crypto = require('node:crypto');
const { scan } = require('./scan.cjs');

const [, , dist, end, prof, label, restoreArg] = process.argv;
const restore = restoreArg !== '0';
const APP = 'file://' + dist;
const rnd = (n, set) => Array.from(crypto.randomBytes(n), (x) => set[x % set.length]).join('');
const TAG = 'IVVB' + rnd(20, 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789');
const KEY = 'sk-ant-api03-' + TAG + rnd(71, 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-') + 'AA';
const DISPLAY = process.env.IVVB_DISPLAY || ':87';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const t0 = Date.now();
const log = (...a) => console.log(`[${label} ${((Date.now() - t0) / 1000).toFixed(1)}s]`, ...a);
const findings = { network: [], console: [], pageState: [] };

function diskScan(point) {
  const { files, hits } = scan(prof, KEY);
  log(`DISK ${point}: ${files} files, ${hits.length ? 'FOUND ' + hits.join(' | ') : 'not found'}`);
  return hits;
}

let proc;
function launch(url) {
  try { fs.rmSync(prof + '/DevToolsActivePort'); } catch {}
  const args = [
    `--user-data-dir=${prof}`, '--remote-debugging-port=0', '--no-first-run', '--no-default-browser-check',
    '--password-store=basic', '--disable-background-networking', '--disable-component-update', '--disable-sync',
    '--proxy-server=127.0.0.1:9', '--window-size=1400,1000',
  ];
  if (url) args.push(process.env.IVVB_TAB ? url : `--app=${url}`);
  proc = spawn('/usr/bin/google-chrome', args, { env: { ...process.env, DISPLAY }, stdio: 'ignore' });
  return proc;
}
async function connect() {
  for (let i = 0; i < 80; i++) {
    try {
      const port = fs.readFileSync(prof + '/DevToolsActivePort', 'utf8').split('\n')[0];
      return await chromium.connectOverCDP(`http://127.0.0.1:${port}`);
    } catch { await sleep(250); }
  }
  throw new Error('no cdp');
}
const exited = (p) => new Promise((r) => (p.exitCode !== null || p.signalCode !== null ? r() : p.on('exit', r)));

async function wire(b) {
  const ctx = b.contexts()[0];
  await ctx.route(/^https?:/, async (route) => {
    const r = route.request();
    const url = r.url(), h = r.headers(), body = r.postData() || '';
    const inHeaders = Object.entries(h).filter(([, v]) => v.includes(TAG)).map(([k]) => k);
    findings.network.push({ method: r.method(), url: url.slice(0, 80), keyInUrl: url.includes(TAG), keyInHeaders: inHeaders, keyInBody: body.includes(TAG) });
    if (url !== 'https://api.anthropic.com/v1/messages') return route.abort();
    const req = JSON.parse(body);
    let text = 'جاهز';
    const m = JSON.stringify(req).match(/Image size: (\d+) x (\d+)/);
    if (m) {
      text = JSON.stringify({
        legible: true, transcription: 'باب', corrected: 'باب', vocalized: 'بَاب', translation: 'A door.',
        summary: 'Clear.', strengths: ['Good.'], issues: [], practice: { letters: [], words: [] }, recurring: [],
      });
    }
    await route.fulfill({
      status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' },
      body: JSON.stringify({ content: [{ type: 'text', text }], stop_reason: 'end_turn', usage: { input_tokens: 10, output_tokens: 5 } }),
    });
  });
  return ctx;
}
function watchPage(pg) {
  pg.on('console', (m) => { if (m.text().includes(TAG)) findings.console.push(m.text().slice(0, 80)); });
  pg.on('pageerror', (e) => findings.console.push('pageerror: ' + e.message.slice(0, 120)));
}
async function qalamPage(b) {
  for (let i = 0; i < 60; i++) {
    for (const c of b.contexts()) for (const pg of c.pages()) if (pg.url().startsWith(APP)) return pg;
    await sleep(250);
  }
  return null;
}
/** Everything the page itself can reach that could hold the key. */
async function pageState(pg, point) {
  const s = await pg.evaluate(async (tag) => {
    const store = (st) => Object.keys(st).map((k) => k + '=' + st.getItem(k)).join('\n');
    const idb = indexedDB.databases ? (await indexedDB.databases()).map((d) => d.name).join(',') : 'n/a';
    const cache = (await caches.keys()).join(',');
    const perf = performance.getEntries().map((e) => e.name).join('\n');
    return {
      local: store(localStorage).includes(tag), session: store(sessionStorage).includes(tag), sessionLen: sessionStorage.length,
      cookie: document.cookie.includes(tag), url: location.href.includes(tag), historyState: JSON.stringify(history.state ?? null).includes(tag),
      windowName: window.name.includes(tag), perf: perf.includes(tag), idb, cache, title: document.title.includes(tag),
    };
  }, TAG);
  const cdp = await pg.context().newCDPSession(pg);
  const nav = await cdp.send('Page.getNavigationHistory');
  s.navHistory = JSON.stringify(nav).includes(TAG);
  s.navEntries = nav.entries.length;
  const cookies = await cdp.send('Network.getAllCookies').catch(() => ({ cookies: [] }));
  s.cdpCookies = JSON.stringify(cookies).includes(TAG);
  await cdp.detach();
  const bad = ['local', 'session', 'cookie', 'url', 'historyState', 'windowName', 'perf', 'title', 'navHistory', 'cdpCookies'].filter((k) => s[k]);
  log(`PAGE ${point}: ${bad.length ? 'KEY IN ' + bad.join(',') : 'key in none'}; sessionStorage items ${s.sessionLen}; idb [${s.idb}] caches [${s.cache}]; nav entries ${s.navEntries}`);
  findings.pageState.push({ point, bad });
}
async function penScribble(pg, sel) {
  const box = await pg.locator(sel).boundingBox();
  const c = await pg.context().newCDPSession(pg);
  const ev = (type, x, y) => c.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: type === 'mousePressed' ? 1 : 0, force: type === 'mouseReleased' ? 0 : 0.6, pointerType: 'pen' });
  for (let s = 0; s < 3; s++) {
    const y = box.y + 80 + s * 30;
    await ev('mousePressed', box.x + 400, y);
    for (let i = 1; i <= 20; i++) await ev('mouseMoved', box.x + 400 - i * 12, y + Math.sin(i / 2) * 10);
    await ev('mouseReleased', box.x + 160, y);
  }
  await c.detach();
}
const field = (pg) => pg.getByPlaceholder('sk-ant-api…');
async function typeKey(pg) {
  await pg.getByRole('button', { name: 'Show' }).click();
  await field(pg).fill('');
  await field(pg).click();
  await field(pg).pressSequentially(KEY, { delay: 5 });
  if ((await field(pg).inputValue()) !== KEY) throw new Error('field does not hold the key');
}
async function testConnection(pg) {
  await pg.getByRole('button', { name: 'Test connection' }).click();
  await pg.getByRole('status').filter({ hasText: 'Connected' }).waitFor({ timeout: 15000 });
}
async function go(pg, route) {
  await pg.evaluate((r) => (window.location.hash = '/' + r), route);
  await sleep(600);
}
async function pollDisk(point, seconds) {
  const all = [];
  for (let s = 0; s < seconds; s += 4) { await sleep(4000); const h = diskScan(`${point} +${s + 4}s`); all.push(...h); }
  return all;
}

(async () => {
  log('mode', process.env.IVVB_TAB ? 'tab' : 'app', 'key length', KEY.length, 'tag', TAG, 'end', end, 'restore', restore, 'dist', dist);
  fs.mkdirSync(prof + '/Default', { recursive: true });
  if (restore) fs.writeFileSync(prof + '/Default/Preferences', JSON.stringify({ session: { restore_on_startup: 1 } }));
  launch(`${APP}#/settings`);
  let b = await connect();
  await wire(b);
  let pg = await qalamPage(b);
  watchPage(pg);
  await pg.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded');

  // 1. Type the key (Show on, so the field is a text field: the worse case).
  await typeKey(pg);
  log('typed; field type', await field(pg).getAttribute('type'));
  await pageState(pg, 'after typing');
  await pollDisk('after typing', 12);
  // 2. Test connection (mocked).
  await testConnection(pg);
  await pageState(pg, 'after Test connection');
  await pollDisk('after Test connection', 8);
  // 3. Free write: ink, then Check with Claude (mocked).
  await go(pg, 'free');
  await penScribble(pg, '.free-pad');
  await pg.getByRole('button', { name: 'Check with Claude' }).click();
  await pg.locator('.fw-review, .fw-error-title, .fw-issues, .fw-summary').first().waitFor({ timeout: 20000 }).catch(() => log('no review panel seen'));
  log('after Check, phase text:', (await pg.locator('.free-side').innerText()).slice(0, 80).replace(/\n/g, ' / '));
  await pageState(pg, 'after free write Check');
  await pollDisk('after free write Check', 8);
  // 4. Move between screens, back to Settings: the key is still in memory.
  for (const r of ['', 'practice', 'review', 'course/m1-l1', 'settings']) await go(pg, r);
  log('back in Settings; field holds key:', (await field(pg).inputValue()) === KEY);
  await pg.getByRole('button', { name: 'Show' }).click();
  await pageState(pg, 'after moving between screens');
  await pollDisk('after moving between screens', 8);
  // 5. Reload: the key must be gone.
  await pg.reload();
  await pg.waitForFunction(() => '__qalam' in window);
  log('after reload; field empty:', (await field(pg).inputValue()) === '');
  await pageState(pg, 'after reload');
  await pollDisk('after reload', 8);
  // 6. Type it again and use it, so the key is in memory, in the field, shown, when the browser ends.
  await typeKey(pg);
  await testConnection(pg);
  await pollDisk('typed again, before end', 12);

  // 7. End the browser.
  if (end === 'close') {
    const cdp = await b.newBrowserCDPSession();
    await cdp.send('Browser.close').catch(() => {});
  } else proc.kill(end === 'term' ? 'SIGTERM' : 'SIGKILL');
  await Promise.race([exited(proc), sleep(20000)]);
  log('browser ended:', proc.exitCode, proc.signalCode);
  await sleep(1500);
  diskScan(`after ${end}`);

  // 8. Start again with no URL: the start-up setting decides what opens.
  launch(null);
  b = await connect();
  await wire(b);
  await sleep(8000);
  const urls = b.contexts().flatMap((c) => c.pages().map((x) => x.url()));
  log('next start pages:', JSON.stringify(urls.map((u) => u.replace(/^file:\/\/.*\//, 'file://…/'))));
  const restored = urls.some((u) => u.startsWith(APP)) ? await qalamPage(b) : null;
  if (restored) {
    watchPage(restored);
    await restored.waitForFunction(() => '__qalam' in window).catch(() => {});
    if (!restored.url().includes('#/settings')) await go(restored, 'settings');
    log('restored Qalam: field empty:', (await field(restored).inputValue().catch(() => 'n/a')) === '', 'nav type:', await restored.evaluate(() => performance.getEntriesByType('navigation')[0]?.type));
    await pageState(restored, 'restored tab');
  }
  diskScan('next start, 8 s');
  await pollDisk('next start', 8);
  const cdp = await b.newBrowserCDPSession();
  await cdp.send('Browser.close').catch(() => {});
  await Promise.race([exited(proc), sleep(20000)]);
  await sleep(1500);
  diskScan('next start, after normal close');

  // Login Data rows (saved passwords).
  log('SUMMARY network:', JSON.stringify(findings.network));
  log('SUMMARY console with key or page errors:', JSON.stringify(findings.console));
  log('SUMMARY page state with key:', JSON.stringify(findings.pageState.filter((p) => p.bad.length)));
  log('KEY', KEY);
})().catch((e) => { console.error(label, 'ERROR', e); try { proc.kill('SIGKILL'); } catch {} process.exit(1); });
