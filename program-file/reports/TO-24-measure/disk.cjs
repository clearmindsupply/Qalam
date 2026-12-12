// TO-24: does the key reach the Chrome profile folder? Fake key only; the API is mocked over CDP.
// Usage: node disk.cjs <new|old> <normal|term|kill> <profile dir>
// Real Chrome 153, headless, persistent profile, started by hand (no --enable-automation), with the
// start-up setting "continue where you left off". Based on verification/TO-19-second/disk.cjs and restore.cjs.
const { chromium } = require('@playwright/test');
const { spawn, execFileSync } = require('node:child_process');
const fs = require('node:fs');
const [, , build, closeHow, prof] = process.argv;
const APP = `file:///tmp/to24m/app-${build}/index.html`;
const TAG = `TO24DISK${build.toUpperCase()}${closeHow.toUpperCase()}`;
const KEY = `sk-ant-api03-${TAG}-${'q'.repeat(60)}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const scanJ = () => JSON.parse(execFileSync('node', [__dirname + '/scan.cjs', prof, TAG]).toString());
const scan = (label) => { const r = scanJ(); console.log(`[${label}] files ${r.files}, hits: ${r.hits.length ? r.hits.join(' | ') : '(none)'}`); return r; };
let port = 20000 + Math.floor(Math.random() * 20000);
function launch(extra) {
  port++;
  const args = [`--user-data-dir=${prof}`, `--remote-debugging-port=${port}`, '--headless=new', '--no-first-run', '--no-default-browser-check',
    '--disable-background-networking', '--disable-component-update', '--disable-sync', '--password-store=basic', '--proxy-server=127.0.0.1:9', ...extra];
  return spawn('/usr/bin/google-chrome', args, { stdio: 'ignore' });
}
async function connect() { for (let i = 0; i < 80; i++) { try { return await chromium.connectOverCDP(`http://127.0.0.1:${port}`); } catch { await sleep(500); } } throw new Error('no cdp'); }
const exited = (p) => new Promise((r) => (p.exitCode !== null || p.signalCode !== null ? r() : p.on('exit', r)));
async function qalamPage(b, tries = 40) { for (let i = 0; i < tries; i++) { for (const c of b.contexts()) for (const pg of c.pages()) if (pg.url().startsWith(APP)) return pg; await sleep(250); } return null; }
async function close(b, p, how) {
  if (how === 'kill') p.kill('SIGKILL');
  else if (how === 'term') p.kill('SIGTERM');
  else await b.newBrowserCDPSession().then((c) => c.send('Browser.close')).catch(() => {});
  await Promise.race([exited(p), sleep(25000)]);
  console.log(`chrome ended (${how}): exit ${p.exitCode} signal ${p.signalCode}`);
}
function loginRows() {
  try {
    const { DatabaseSync } = require('node:sqlite');
    const db = new DatabaseSync(prof + '/Default/Login Data', { readOnly: true });
    const n = db.prepare('select count(*) as n from logins').get().n; db.close(); return n;
  } catch (e) { return 'n/a: ' + String(e.message).slice(0, 60); }
}
(async () => {
  console.log(`build ${build}, close ${closeHow}, key tag ${TAG}`);
  fs.rmSync(prof, { recursive: true, force: true });
  fs.mkdirSync(prof + '/Default', { recursive: true });
  fs.writeFileSync(prof + '/Default/Preferences', JSON.stringify({ session: { restore_on_startup: 1 } }));
  let p = launch([`${APP}#/settings`]);
  let b = await connect();
  const pg = await qalamPage(b);
  await pg.waitForFunction(() => '__qalam' in window);
  const auth = [];
  await pg.route('https://api.anthropic.com/v1/messages', (route) => {
    auth.push(route.request().headers()['authorization']);
    return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' },
      body: JSON.stringify({ content: [{ type: 'text', text: 'جاهز' }], stop_reason: 'end_turn' }) });
  });
  const field = pg.getByPlaceholder('sk-ant-api…');
  // Show, paste, hide, as a person checking what they pasted.
  await pg.getByRole('button', { name: 'Show' }).click();
  await field.fill(KEY);
  await pg.getByRole('button', { name: 'Hide' }).click();
  await pg.getByRole('button', { name: 'Test connection' }).click();
  await pg.getByRole('status').filter({ hasText: 'Connected' }).waitFor();
  // Inside the app: free write, then back to Settings. The key stays in memory.
  await pg.evaluate(() => { location.hash = '#/free'; }); await sleep(500);
  const freeHasKey = (await pg.locator('.free-side').innerText()).includes('Connect Claude') === false;
  await pg.evaluate(() => { location.hash = '#/settings'; }); await sleep(500);
  console.log('typed; Test connection sent the key:', auth.length === 1 && auth[0] === `Bearer ${KEY}`,
    '| free write has it:', freeHasKey, '| field after hash routes:', (await field.inputValue()) === KEY,
    '| in Web Storage:', await pg.evaluate((k) => [localStorage, sessionStorage].some((s) => Object.keys(s).some((n) => (s.getItem(n) || '').includes(k))), KEY));
  // While open: scan every 2 s for 40 s.
  let first = null;
  for (let t = 2; t <= 40; t += 2) { await sleep(2000); const r = scanJ(); if (r.hits.length && first === null) { first = t; console.log(`  first on disk after ~${t} s: ${r.hits.join(' | ')}`); } }
  scan('open, 40 s after typing');
  await close(b, p, closeHow); await sleep(1000);
  scan(`after ${closeHow} close`);
  // A later start with the same profile, then a normal close.
  p = launch([]); b = await connect(); await sleep(10000);
  const urls = b.contexts().flatMap((c) => c.pages().map((x) => x.url()));
  console.log('later start pages:', JSON.stringify(urls));
  const r = await qalamPage(b, 8);
  if (r) {
    await r.waitForFunction(() => '__qalam' in window).catch(() => {});
    await r.evaluate(() => { if (!location.hash.startsWith('#/settings')) location.hash = '#/settings'; }); await sleep(500);
    console.log('  restored Qalam field empty:', (await r.getByPlaceholder('sk-ant-api…').inputValue().catch(() => 'n/a')) === '');
  }
  scan('later start, 10 s');
  await close(b, p, 'normal'); await sleep(1000);
  scan('later start, after normal close');
  console.log('Login Data rows:', loginRows());
})().catch((e) => { console.error(e); process.exit(1); });
