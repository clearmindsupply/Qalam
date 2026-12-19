// IV&V second: does the key reach the profile folder on disk, and when does it leave? Fake key only, real Chrome under Xvfb.
const { chromium } = require('@playwright/test');
const { spawn, execFileSync } = require('node:child_process');
const fs = require('node:fs');
const APP = 'file:///tmp/ivv2/co/dist/index.html';
const [, , scenario, prof] = process.argv;
const KEY = 'sk-ant-api03-IVV2DISK' + scenario.toUpperCase() + '-' + 'q'.repeat(50);
const NEEDLE = 'IVV2DISK' + scenario.toUpperCase();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const scan = (label) => console.log(`[${label}] ` + execFileSync('node', ['/tmp/ivv2/probe/scan.cjs', prof, NEEDLE]).toString().trim().replace(/\n/g, ' | '));
let port = 10000 + Math.floor(Math.random() * 20000);
function launch(extra) {
  port++;
  const args = [`--user-data-dir=${prof}`, `--remote-debugging-port=${port}`, '--no-first-run', '--no-default-browser-check', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--password-store=basic', '--proxy-server=127.0.0.1:9', ...extra];
  const p = spawn('/usr/bin/google-chrome', args, { env: { ...process.env, DISPLAY: ':99' }, stdio: 'ignore' });
  return p;
}
async function connect() {
  for (let i = 0; i < 60; i++) { try { return await chromium.connectOverCDP(`http://127.0.0.1:${port}`); } catch { await sleep(500); } }
  throw new Error('no cdp');
}
const exited = (p) => new Promise((r) => (p.exitCode !== null ? r() : p.on('exit', r)));
async function qalamPage(b) {
  for (let i = 0; i < 40; i++) { for (const c of b.contexts()) for (const pg of c.pages()) if (pg.url().startsWith(APP)) return pg; await sleep(250); }
  return null;
}
async function closeAllAndWait(b, p) {
  // Close every page target, as a person closing every window; Chrome then exits.
  const cdp = await b.newBrowserCDPSession();
  const { targetInfos } = await cdp.send('Target.getTargets');
  for (const t of targetInfos.filter((t) => t.type === 'page')) await cdp.send('Target.closeTarget', { targetId: t.targetId }).catch(() => {});
  await Promise.race([exited(p), sleep(20000)]);
  console.log('chrome exited:', p.exitCode !== null || p.signalCode !== null);
}
(async () => {
  if (scenario === 'restore') { fs.mkdirSync(prof + '/Default', { recursive: true }); fs.writeFileSync(prof + '/Default/Preferences', JSON.stringify({ session: { restore_on_startup: 1 } })); }
  let p = launch([`--app=${APP}#/settings`]);
  let b = await connect();
  let pg = await qalamPage(b);
  await pg.waitForFunction(() => '__qalam' in window);
  await pg.getByPlaceholder('sk-ant-api…').fill(KEY);
  await sleep(8000);
  scan('open, key typed, 8 s');
  if (scenario === 'clear') { await pg.getByPlaceholder('sk-ant-api…').fill(''); await sleep(8000); scan('field cleared, 8 s'); }
  if (scenario === 'closeapp') {
    // Another ordinary window stays open; only the Qalam window closes.
    const cdp = await b.newBrowserCDPSession();
    await cdp.send('Target.createTarget', { url: 'about:blank', newWindow: true });
    await pg.close(); await sleep(10000); scan('Qalam window closed, Edge still running, 10 s');
  }
  await closeAllAndWait(b, p); await sleep(1000);
  scan('browser closed');
  // Later start: no URL, the start-up setting decides.
  p = launch([]); b = await connect(); await sleep(10000);
  const urls = b.contexts().flatMap((c) => c.pages().map((x) => x.url()));
  console.log('later start pages:', JSON.stringify(urls));
  const restored = urls.find((u) => u.startsWith(APP)) ? await qalamPage(b) : null;
  if (restored) {
    await restored.waitForFunction(() => '__qalam' in window).catch(() => {});
    console.log('restored nav type:', await restored.evaluate(() => performance.getEntriesByType('navigation')[0]?.type));
    console.log('restored session key present:', await restored.evaluate(() => sessionStorage.getItem('qalam.claude.key') !== null));
    console.log('restored field empty:', (await restored.getByPlaceholder('sk-ant-api…').inputValue().catch(() => 'n/a')) === '');
    await sleep(8000);
  }
  scan('later start, 10 s');
  await closeAllAndWait(b, p); await sleep(1000);
  scan('later start, browser closed');
  // One more start, to see whether it goes eventually.
  p = launch([]); b = await connect(); await sleep(10000); scan('third start, 10 s');
  await closeAllAndWait(b, p); await sleep(1000); scan('third start, closed');
})().catch((e) => { console.error(e); process.exit(1); });
