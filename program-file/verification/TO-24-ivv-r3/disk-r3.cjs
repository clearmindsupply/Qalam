// IV&V r3 copy of IV&V r2's disk.cjs (TO-24): the Workspace ID step pastes the N-1 shapes. Does a typed key reach the profile folder, at any point? Fake key only; the API is mocked
// through CDP and every other request goes to a dead proxy. Headed Chrome under Xvfb (:87), launched by hand
// (no --enable-automation), app mode as the installer's shortcuts use it.
// Usage: node disk.cjs <appDir> <close: normal|term|kill> <startup: restore|default> <profileDir> <tag> [app|tab]
const { chromium } = require('/home/claude/qalam/node_modules/@playwright/test');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const { scan } = require('./scan.cjs');
const [, , appDir, closeHow, startup, prof, tagIn, modeIn] = process.argv;
const MODE = modeIn || 'app';
const APP = `file://${appDir}/index.html`;
const TAG = tagIn;
const KEY = `sk-ant-api03-${TAG}-${'Zq7'.repeat(30)}`;
// IV&V r2: a second fake key, pasted into Workspace ID by mistake; the guard must keep it out of storage.
const WSKEY = `sk-ant-api03-${TAG}WS-${'Hw4'.repeat(30)}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(...a);
const S = (label) => {
  const r = scan(prof, TAG);
  log(`[scan ${label}] files ${r.files}, hits: ${r.hits.length ? r.hits.join(' | ') : '(none)'}`);
  return r.hits;
};
let port = 20000 + Math.floor(Math.random() * 20000);
let reqs = [];
function launch(extra) {
  port++;
  const args = [`--user-data-dir=${prof}`, `--remote-debugging-port=${port}`, '--no-first-run', '--no-default-browser-check',
    '--disable-background-networking', '--disable-component-update', '--disable-sync', '--password-store=basic',
    '--proxy-server=127.0.0.1:9', '--window-size=1400,950', ...extra];
  return spawn('/usr/bin/google-chrome', args, { env: { ...process.env, DISPLAY: process.env.IVV_DISPLAY }, stdio: 'ignore' });
}
async function connect() {
  for (let i = 0; i < 80; i++) { try { return await chromium.connectOverCDP(`http://127.0.0.1:${port}`); } catch { await sleep(500); } }
  throw new Error('no cdp');
}
const exited = (p) => new Promise((r) => (p.exitCode !== null || p.signalCode !== null ? r() : p.on('exit', r)));
function fakeAudit(W, H) {
  return { legible: true, transcription: 'باب', corrected: 'باب', vocalized: 'بَاب', translation: 'A door.', summary: 'Clear.',
    strengths: ['Good.'], issues: [{ category: 'dots', severity: 'minor', written: 'باب', expected: 'باب', explanation: 'One dot.', letters: ['ب'], box: [10, 10, Math.round(W / 3), Math.round(H / 3)] }],
    practice: { letters: ['ب'], words: [] }, recurring: [] };
}
async function mock(b) {
  for (const ctx of b.contexts()) {
    await ctx.route(/^https?:/, async (route) => {
      const r = route.request();
      const h = r.headers();
      reqs.push({ url: r.url(), keyIn: Object.entries(h).filter(([, v]) => v.includes(TAG)).map(([k]) => k), keyInBody: (r.postData() || '').includes(TAG), keyInUrl: r.url().includes(TAG) });
      if (r.url() === 'https://api.anthropic.com/v1/messages') {
        const body = r.postDataJSON();
        const t = JSON.stringify(body);
        const m = t.match(/Image size: (\d+) x (\d+)/);
        const text = m ? JSON.stringify(fakeAudit(+m[1], +m[2])) : 'جاهز';
        return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' },
          body: JSON.stringify({ content: [{ type: 'text', text }], stop_reason: 'end_turn', usage: { input_tokens: 10, output_tokens: 10 } }) });
      }
      return route.abort();
    });
  }
}
async function qalamPage(b, tries = 40) {
  for (let i = 0; i < tries; i++) { for (const c of b.contexts()) for (const pg of c.pages()) if (pg.url().startsWith(APP)) return pg; await sleep(250); }
  return null;
}
const inStorage = (pg) => pg.evaluate((t) => [localStorage, sessionStorage].some((s) => Object.keys(s).some((k) => k.includes(t) || (s.getItem(k) || '').includes(t))), TAG);
const field = (pg) => pg.getByPlaceholder('sk-ant-api…');
const go = (pg, r) => pg.evaluate((x) => { location.hash = x; }, r);
async function testConn(pg) {
  await pg.getByRole('button', { name: 'Test connection' }).click();
  await pg.getByText('Connected. Claude replied').waitFor({ timeout: 20000 });
}
async function inkAndCheck(pg) {
  await go(pg, '#/free');
  await pg.locator('.free-pad').waitFor();
  const box = await pg.locator('.free-pad').boundingBox();
  const c = await pg.context().newCDPSession(pg);
  const ev = (type, x, y) => c.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: type === 'mousePressed' ? 1 : 0, force: type === 'mouseReleased' ? 0 : 0.6, pointerType: 'pen' });
  for (let s = 0; s < 3; s++) {
    const y0 = box.y + 80 + s * 10, x0 = box.x + box.width * 0.7 - s * 120;
    await ev('mousePressed', x0, y0);
    for (let i = 1; i <= 20; i++) await ev('mouseMoved', x0 - i * 4, y0 + Math.sin(i / 3) * 12);
    await ev('mouseReleased', x0 - 80, y0);
  }
  await pg.locator('.free-intent input').fill('باب').catch(() => {});
  const btn = pg.getByRole('button', { name: 'Check with Claude' });
  await btn.click();
  await pg.locator('.fw-issues li').first().waitFor({ timeout: 30000 });
}
async function closeBrowser(b, p, how) {
  if (how === 'kill') p.kill('SIGKILL');
  else if (how === 'term') p.kill('SIGTERM');
  else if (how === 'quit') await (await b.newBrowserCDPSession()).send('Browser.close').catch(() => {});
  else {
    // A person closing every window: Chrome exits after the last one.
    const cdp = await b.newBrowserCDPSession();
    const { targetInfos } = await cdp.send('Target.getTargets');
    for (const t of targetInfos.filter((t) => t.type === 'page')) await cdp.send('Target.closeTarget', { targetId: t.targetId }).catch(() => {});
  }
  await Promise.race([exited(p), sleep(25000)]);
  if (p.exitCode === null && p.signalCode === null) { log('  chrome did not exit; SIGKILL'); p.kill('SIGKILL'); await exited(p); }
  log(`  chrome ended (${how}): exit ${p.exitCode} signal ${p.signalCode}`);
}
function loginRows() {
  try {
    const { DatabaseSync } = require('node:sqlite');
    const db = new DatabaseSync(prof + '/Default/Login Data', { readOnly: true });
    const n = db.prepare('select count(*) n from logins').get().n; db.close(); return n;
  } catch (e) { return 'n/a: ' + e.message.slice(0, 40); }
}
(async () => {
  fs.rmSync(prof, { recursive: true, force: true });
  fs.mkdirSync(prof + '/Default', { recursive: true });
  if (startup === 'restore') fs.writeFileSync(prof + '/Default/Preferences', JSON.stringify({ session: { restore_on_startup: 1 } }));
  log(`app ${APP} | mode ${MODE} | close ${closeHow} | startup ${startup} | tag ${TAG}`);
  let p = launch(MODE === 'app' ? [`--app=${APP}#/settings`] : [`${APP}#/settings`]);
  let b = await connect();
  await mock(b);
  let pg = await qalamPage(b);
  await pg.waitForFunction(() => '__qalam' in window);
  // Type the key as a paste, with Show on, then Hide.
  await pg.getByRole('button', { name: 'Show' }).click();
  await field(pg).fill(KEY);
  await pg.getByRole('button', { name: 'Hide' }).click();
  // IV&V r3: the N-1 shapes. The key is pasted (one insertText) into the empty field, after a valid ID,
  // after "ws1", and as an ANTHROPIC_API_KEY= line; the valid ID is left in the field.
  const wsf = pg.getByPlaceholder('wrkspc_…');
  for (const [label, before, text] of [['empty', '', WSKEY], ['after valid ID', 'wrkspc_01IVVR3diskValid9', WSKEY], ['after ws1', 'ws1', WSKEY], ['env line after valid ID', 'wrkspc_01IVVR3diskValid9', `ANTHROPIC_API_KEY=${WSKEY}`]]) {
    await wsf.fill('wrkspc_01reset');
    await wsf.fill(before);
    await wsf.click();
    await pg.keyboard.press('End');
    await pg.keyboard.insertText(text);
    await sleep(300);
    log(`  Workspace ID paste ${label}: alert ${JSON.stringify(await pg.getByRole('alert').textContent().catch(() => null))}; field ${JSON.stringify(await wsf.inputValue())}; Web Storage holds a key ${await inStorage(pg)}`);
  }
  await wsf.fill('wrkspc_01IVVR3diskValid9');
  log(`  qalam.claude.v1: ${await pg.evaluate(() => localStorage.getItem('qalam.claude.v1'))}`);
  await testConn(pg);
  await inkAndCheck(pg);
  for (const r of ['#/', '#/settings', '#/free', '#/']) { await go(pg, r); await sleep(400); }
  await go(pg, '#/settings');
  log(`  after Test connection, a free write Check and 5 route changes: field holds key ${(await field(pg).inputValue()) === KEY}; Web Storage holds key ${await inStorage(pg)}`);
  let firstHit = null;
  for (let t = 0; t < 45; t += 3) { await sleep(3000); const r = scan(prof, TAG); if (r.hits.length && firstHit === null) { firstHit = t + 3; log(`  first on disk after ~${firstHit} s: ${r.hits.join(' | ')}`); } }
  S('open, 45 s after typing');
  // Reload: the key goes.
  await pg.reload();
  await pg.waitForFunction(() => '__qalam' in window);
  log(`  after reload: nav ${await pg.evaluate(() => performance.getEntriesByType('navigation')[0].type)}; field empty ${(await field(pg).inputValue()) === ''}; Web Storage holds key ${await inStorage(pg)}`);
  S('after reload');
  // Type it again so the close happens with the key in memory.
  await field(pg).fill(KEY);
  await testConn(pg);
  await sleep(8000);
  S('key typed again, 8 s');
  await closeBrowser(b, p, closeHow);
  await sleep(1000);
  S(`after ${closeHow} close`);
  for (let n = 2; n <= 3; n++) {
    p = launch([]);
    b = await connect();
    await sleep(7000);
    const urls = b.contexts().flatMap((c) => c.pages().map((x) => x.url()));
    log(`  start ${n} pages: ${JSON.stringify(urls)}`);
    const r = urls.some((u) => u.startsWith(APP)) ? await qalamPage(b, 8) : null;
    if (r) {
      await r.waitForFunction(() => '__qalam' in window, null, { timeout: 15000 }).catch(() => {});
      log(`  restored Qalam: nav ${await r.evaluate(() => performance.getEntriesByType('navigation')[0]?.type)}; field ${JSON.stringify(await field(r).inputValue().catch(() => 'n/a'))}; Web Storage holds key ${await inStorage(r)}`);
    }
    S(`start ${n}, running`);
    await closeBrowser(b, p, 'normal');
    await sleep(1000);
    S(`start ${n}, after normal close`);
  }
  log(`  Login Data rows: ${loginRows()}`);
  const api = reqs.filter((x) => x.url === 'https://api.anthropic.com/v1/messages');
  log(`  requests: ${reqs.length}, to the API: ${api.length}, key only in header 'authorization': ${api.every((x) => x.keyIn.join() === 'authorization' && !x.keyInBody && !x.keyInUrl)}; other requests carrying the key: ${reqs.filter((x) => x.url !== 'https://api.anthropic.com/v1/messages' && (x.keyIn.length || x.keyInBody || x.keyInUrl)).length}`);
  process.exit(0);
})().catch((e) => { console.error('ERROR', e); process.exit(1); });
