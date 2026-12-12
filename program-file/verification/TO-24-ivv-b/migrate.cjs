// IV&V B: a key that test build 2 saved (remember on, its default) is deleted by this version on
// load; how long do its bytes stay in the profile folder? Fake key only; real Chrome under Xvfb.
// Usage: node migrate.cjs <old dist> <new dist> <end after delete: close|term|kill> <profile> <label>
const { chromium } = require('/home/claude/qalam/node_modules/@playwright/test');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const crypto = require('node:crypto');
const { scan } = require('./scan.cjs');
const [, , oldDist, newDist, end, prof, label] = process.argv;
const INSTALL = `/tmp/ivvb24/mig-${label}/Qalam.html`;
const APP = 'file://' + INSTALL;
const rnd = (n, set) => Array.from(crypto.randomBytes(n), (x) => set[x % set.length]).join('');
const TAG = 'IVVBMIG' + rnd(17, 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789');
const KEY = 'sk-ant-api03-' + TAG + rnd(71, 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-') + 'AA';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const t0 = Date.now();
const log = (...a) => console.log(`[${label} ${((Date.now() - t0) / 1000).toFixed(1)}s]`, ...a);
const disk = (point) => { const { files, hits } = scan(prof, KEY); log(`DISK ${point}: ${files} files, ${hits.length ? 'FOUND ' + hits.join(' | ') : 'not found'}`); };
let proc;
function launch(url) {
  try { fs.rmSync(prof + '/DevToolsActivePort'); } catch {}
  const args = [`--user-data-dir=${prof}`, '--remote-debugging-port=0', '--no-first-run', '--no-default-browser-check', '--password-store=basic', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--proxy-server=127.0.0.1:9'];
  if (url) args.push(url);
  proc = spawn('/usr/bin/google-chrome', args, { env: { ...process.env, DISPLAY: process.env.IVVB_DISPLAY || ':143' }, stdio: 'ignore' });
}
async function connect() {
  for (let i = 0; i < 80; i++) { try { const port = fs.readFileSync(prof + '/DevToolsActivePort', 'utf8').split('\n')[0]; const b = await chromium.connectOverCDP(`http://127.0.0.1:${port}`); await b.contexts()[0].route(/^https?:/, (r) => r.abort()); return b; } catch { await sleep(250); } }
  throw new Error('no cdp');
}
const exited = () => new Promise((r) => (proc.exitCode !== null || proc.signalCode !== null ? r() : proc.on('exit', r)));
async function closeNormally(b) { const c = await b.newBrowserCDPSession(); await c.send('Browser.close').catch(() => {}); await Promise.race([exited(), sleep(20000)]); await sleep(1500); }
async function qalam(b) { for (let i = 0; i < 60; i++) { for (const c of b.contexts()) for (const p of c.pages()) if (p.url().startsWith(APP)) return p; await sleep(250); } return null; }
const stores = (p) => p.evaluate((t) => ({ local: Object.keys(localStorage).map((k) => k + '=' + localStorage.getItem(k)).join('\n').includes(t), session: Object.keys(sessionStorage).map((k) => k + '=' + sessionStorage.getItem(k)).join('\n').includes(t) }), TAG);

(async () => {
  fs.mkdirSync(prof + '/Default', { recursive: true });
  fs.mkdirSync(`/tmp/ivvb24/mig-${label}`, { recursive: true });
  fs.copyFileSync(oldDist, INSTALL);
  // 1. The old build: paste the key with its default setting (remember on).
  launch(APP + '#/settings');
  let b = await connect();
  let p = await qalam(b);
  await p.waitForFunction(() => document.querySelector('input[placeholder^="sk-ant"]') !== null);
  await p.getByPlaceholder('sk-ant-api…').fill(KEY);
  await sleep(1000);
  log('old build: stores hold key', JSON.stringify(await stores(p)));
  await sleep(8000);
  disk('old build open, +9s');
  await closeNormally(b);
  disk('old build, after normal close');
  // 2. Update: the installer replaces the file. Open the new version.
  fs.copyFileSync(newDist, INSTALL);
  launch(APP + '#/settings');
  b = await connect();
  p = await qalam(b);
  await p.waitForFunction(() => '__qalam' in window);
  log('new build: stores hold key', JSON.stringify(await stores(p)), 'v1 =', await p.evaluate(() => localStorage.getItem('qalam.claude.v1')));
  for (let s = 4; s <= 16; s += 4) { await sleep(4000); disk(`new build open, +${s}s`); }
  // 3. End as asked.
  if (end === 'close') await closeNormally(b);
  else { proc.kill(end === 'term' ? 'SIGTERM' : 'SIGKILL'); await Promise.race([exited(), sleep(20000)]); await sleep(1500); }
  disk(`after ${end}`);
  // 4. Three more ordinary starts, each with a normal close.
  for (let i = 1; i <= 3; i++) {
    launch(APP + '#/');
    b = await connect();
    await sleep(8000);
    disk(`start ${i}, open 8 s`);
    await closeNormally(b);
    disk(`start ${i}, after normal close`);
  }
  log('KEY', KEY);
})().catch((e) => { console.error(label, 'ERROR', e); try { proc.kill('SIGKILL'); } catch {} process.exit(1); });
