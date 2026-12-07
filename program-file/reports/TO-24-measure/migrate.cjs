// TO-24: when this version deletes a key an earlier version left in Edge's storage, do its bytes
// leave the profile folder? Fake keys only. Usage: node migrate.cjs <normal|term> <profile dir>
// Test build 3 (app-old) holds key B3 in sessionStorage; a build 1 or 2 value holding key B12 is
// written to localStorage. Then the same tab opens this version (app-new), which deletes both.
const { chromium } = require('@playwright/test');
const { spawn, execFileSync } = require('node:child_process');
const fs = require('node:fs');
const [, , closeHow, prof] = process.argv;
const OLD = 'file:///tmp/to24m/app-old/index.html', NEW = 'file:///tmp/to24m/app-new/index.html';
const T3 = `TO24MIGB3${closeHow.toUpperCase()}`, T12 = `TO24MIGB12${closeHow.toUpperCase()}`;
const K3 = `sk-ant-api03-${T3}-${'m'.repeat(60)}`, K12 = `sk-ant-api03-${T12}-${'n'.repeat(60)}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const hits = (tag) => JSON.parse(execFileSync('node', [__dirname + '/scan.cjs', prof, tag]).toString()).hits;
const scan = (label) => console.log(`[${label}] build 3 key: ${hits(T3).join(' | ') || '(none)'}; build 1-2 key: ${hits(T12).join(' | ') || '(none)'}`);
let port = 20000 + Math.floor(Math.random() * 20000);
function launch(extra) {
  port++;
  return spawn('/usr/bin/google-chrome', [`--user-data-dir=${prof}`, `--remote-debugging-port=${port}`, '--headless=new', '--no-first-run', '--no-default-browser-check',
    '--disable-background-networking', '--disable-component-update', '--disable-sync', '--password-store=basic', '--proxy-server=127.0.0.1:9', ...extra], { stdio: 'ignore' });
}
async function connect() { for (let i = 0; i < 80; i++) { try { return await chromium.connectOverCDP(`http://127.0.0.1:${port}`); } catch { await sleep(500); } } throw new Error('no cdp'); }
const exited = (p) => new Promise((r) => (p.exitCode !== null || p.signalCode !== null ? r() : p.on('exit', r)));
async function close(b, p, how) {
  if (how === 'term') p.kill('SIGTERM'); else await b.newBrowserCDPSession().then((c) => c.send('Browser.close')).catch(() => {});
  await Promise.race([exited(p), sleep(25000)]); console.log(`chrome ended (${how})`);
}
async function firstPage(b, prefix) { for (let i = 0; i < 40; i++) { for (const c of b.contexts()) for (const pg of c.pages()) if (pg.url().startsWith(prefix)) return pg; await sleep(250); } return null; }
(async () => {
  fs.rmSync(prof, { recursive: true, force: true });
  fs.mkdirSync(prof + '/Default', { recursive: true });
  fs.writeFileSync(prof + '/Default/Preferences', JSON.stringify({ session: { restore_on_startup: 1 } }));
  let p = launch([`${OLD}#/settings`]); let b = await connect();
  const pg = await firstPage(b, OLD);
  await pg.waitForFunction(() => '__qalam' in window);
  await pg.getByPlaceholder('sk-ant-api…').fill(K3);
  await pg.evaluate((k) => localStorage.setItem('qalam.claude.v1', JSON.stringify({ apiKey: k, workspaceId: '', model: 'claude-opus-5-5', effort: 'high', remember: true })), K12);
  for (let i = 0; i < 40 && !(hits(T3).length && hits(T12).length); i++) await sleep(1500);
  scan('earlier versions, keys saved');
  await pg.goto(`${NEW}#/settings`); await pg.waitForFunction(() => '__qalam' in window);
  console.log('this version opened in the same tab; Web Storage holds a key:',
    await pg.evaluate((ks) => [localStorage, sessionStorage].some((s) => Object.keys(s).some((n) => ks.some((k) => (s.getItem(n) || '').includes(k)))), [K3, K12]),
    '| options kept:', await pg.evaluate(() => localStorage.getItem('qalam.claude.v1')));
  for (const t of [10, 30, 60]) { await sleep(t === 10 ? 10000 : t === 30 ? 20000 : 30000); scan(`this version open, ${t} s`); }
  await close(b, p, closeHow); await sleep(1000); scan(`after ${closeHow} close`);
  p = launch([]); b = await connect(); await sleep(10000); scan('later start, 10 s');
  await close(b, p, 'normal'); await sleep(1000); scan('later start, after normal close');
  p = launch([]); b = await connect(); await sleep(10000);
  await close(b, p, 'normal'); await sleep(1000); scan('third start, after normal close');
})().catch((e) => { console.error(e); process.exit(1); });
