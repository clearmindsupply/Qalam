// How long after a page changes localStorage (or sessionStorage) does a SIGKILL still lose the change?
// Usage: node commitwin.cjs <profileDir> <tag> <secondsAfterChange> <local|session> <set|remove>
const { chromium } = require('@playwright/test');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const [, , prof, TAG, T, store, op, SIG] = process.argv;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let port = 30000 + Math.floor(Math.random() * 20000);
const launch = (url, restore) => { port++; return spawn('/usr/bin/google-chrome', [`--user-data-dir=${prof}`, `--remote-debugging-port=${port}`, '--no-first-run', '--no-default-browser-check', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--password-store=basic', '--proxy-server=127.0.0.1:9', ...(url ? [url] : [])], { env: { ...process.env, DISPLAY: ':87' }, stdio: 'ignore' }); };
const connect = async () => { for (let i = 0; i < 80; i++) { try { return await chromium.connectOverCDP(`http://127.0.0.1:${port}`); } catch { await sleep(500); } } };
const exited = (p) => new Promise((r) => (p.exitCode !== null || p.signalCode !== null ? r() : p.on('exit', r)));
(async () => {
  fs.rmSync(prof, { recursive: true, force: true }); fs.mkdirSync(prof + '/Default', { recursive: true });
  fs.writeFileSync(prof + '/Default/Preferences', JSON.stringify({ session: { restore_on_startup: 1 } }));
  let p = launch('file:///tmp/ivva/pages/Other/probe.html'); let b = await connect(); await sleep(1500);
  let pg = b.contexts().flatMap((c) => c.pages()).find((x) => x.url().includes('probe'));
  await pg.evaluate(([s, t]) => window[s + 'Storage'].setItem('ivva.k', 'OLD-' + t), [store, TAG]);
  await sleep(15000);
  await pg.evaluate(([s, o]) => (o === 'remove' ? window[s + 'Storage'].removeItem('ivva.k') : window[s + 'Storage'].setItem('ivva.k', 'NEW')), [store, op]);
  await sleep(Number(T) * 1000);
  p.kill(SIG || 'SIGKILL'); await exited(p); await sleep(500);
  // Restart: the probe tab is restored (sessionStorage needs the same tab); read the value.
  p = launch(store === 'local' ? 'file:///tmp/ivva/pages/Other/probe.html' : null); b = await connect(); await sleep(5000);
  const pages = b.contexts().flatMap((c) => c.pages()).filter((x) => x.url().includes('probe'));
  const vals = [];
  for (const x of pages) vals.push(await x.evaluate((s) => window[s + 'Storage'].getItem('ivva.k'), store).catch(() => 'err'));
  console.log(`${store} ${op} then ${SIG || 'SIGKILL'} after ${T} s: value read after restart = ${JSON.stringify(vals)} (pages ${pages.length})`);
  const cdp = await b.newBrowserCDPSession(); await cdp.send('Browser.close').catch(() => {}); await Promise.race([exited(p), sleep(10000)]);
  process.exit(0);
})().catch((e) => { console.error('ERROR', e); process.exit(1); });
