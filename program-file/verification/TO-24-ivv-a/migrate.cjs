// IV&V A (TO-24) part B: the real earlier builds store a key, then this version replaces the file (as the
// installer does) and loads in the same tab. Web Storage as pages see it, and the bytes on disk.
// Usage: node migrate.cjs <oldAppDir> <remember: on|off|na> <close: normal|term|kill> <startup: restore|default> <profileDir> <tag>
const { chromium } = require('@playwright/test');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const { scan } = require('./scan.cjs');
const [, , oldDir, remember, closeHow, startup, prof, TAG] = process.argv;
const LIVE = prof + '-live';
const APP = `file://${LIVE}/index.html`;
const KEY = `sk-ant-api03-${TAG}-${'Mm4'.repeat(30)}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(...a);
const S = (label) => { const r = scan(prof, TAG); log(`[scan ${label}] files ${r.files}, hits: ${r.hits.length ? r.hits.join(' | ') : '(none)'}`); };
let port = 20000 + Math.floor(Math.random() * 20000);
function launch(extra) {
  port++;
  return spawn('/usr/bin/google-chrome', [`--user-data-dir=${prof}`, `--remote-debugging-port=${port}`, '--no-first-run', '--no-default-browser-check', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--password-store=basic', '--proxy-server=127.0.0.1:9', '--window-size=1400,950', ...extra], { env: { ...process.env, DISPLAY: ':87' }, stdio: 'ignore' });
}
async function connect() { for (let i = 0; i < 80; i++) { try { return await chromium.connectOverCDP(`http://127.0.0.1:${port}`); } catch { await sleep(500); } } throw new Error('no cdp'); }
const exited = (p) => new Promise((r) => (p.exitCode !== null || p.signalCode !== null ? r() : p.on('exit', r)));
async function qalamPage(b, tries = 40) { for (let i = 0; i < tries; i++) { for (const c of b.contexts()) for (const pg of c.pages()) if (pg.url().startsWith(APP)) return pg; await sleep(250); } return null; }
const stores = (pg) => pg.evaluate(() => ({ local: Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)])), session: Object.fromEntries(Object.keys(sessionStorage).map((k) => [k, sessionStorage.getItem(k)])) }));
const where = (st) => ['local', 'session'].flatMap((s) => Object.entries(st[s]).filter(([, v]) => v.includes(TAG)).map(([k]) => `${s}:${k}`));
async function closeBrowser(b, p, how) {
  if (how === 'kill') p.kill('SIGKILL');
  else if (how === 'term') p.kill('SIGTERM');
  else { const cdp = await b.newBrowserCDPSession(); const { targetInfos } = await cdp.send('Target.getTargets'); for (const t of targetInfos.filter((t) => t.type === 'page')) await cdp.send('Target.closeTarget', { targetId: t.targetId }).catch(() => {}); }
  await Promise.race([exited(p), sleep(25000)]);
  if (p.exitCode === null && p.signalCode === null) { p.kill('SIGKILL'); await exited(p); }
  log(`  chrome ended (${how}): exit ${p.exitCode} signal ${p.signalCode}`);
}
(async () => {
  fs.rmSync(prof, { recursive: true, force: true }); fs.mkdirSync(prof + '/Default', { recursive: true });
  if (startup === 'restore') fs.writeFileSync(prof + '/Default/Preferences', JSON.stringify({ session: { restore_on_startup: 1 } }));
  fs.mkdirSync(LIVE, { recursive: true }); fs.copyFileSync(`${oldDir}/index.html`, `${LIVE}/index.html`);
  log(`old ${oldDir} | remember ${remember} | close ${closeHow} | startup ${startup} | tag ${TAG}`);
  let p = launch([`${APP}#/settings`]);
  let b = await connect();
  let pg = await qalamPage(b);
  await pg.getByPlaceholder('sk-ant-api…').waitFor();
  await pg.locator('select').first().selectOption('claude-opus-5-5');
  if (remember === 'off') await pg.getByRole('switch', { name: /Remember the key/ }).uncheck();
  await pg.getByPlaceholder('sk-ant-api…').fill(KEY);
  await sleep(500);
  const st0 = await stores(pg);
  log(`  old build stored the key in: ${JSON.stringify(where(st0))}; v1 = ${st0.local['qalam.claude.v1']?.replace(KEY, '<KEY>')}`);
  await sleep(8000); S('old build, key typed, 8 s');
  if (process.env.FLOW === 'restore-update') {
    // Edge ends with the old build open (SIGTERM, as at a Windows shutdown), the installer replaces the file,
    // and Edge restores the tab at the next start, which now loads this version.
    await closeBrowser(b, p, closeHow); await sleep(1000); S(`old build, after ${closeHow} close`);
    fs.copyFileSync('/tmp/ivva/app-new/index.html', `${LIVE}/index.html`);
    p = launch([]); b = await connect(); await sleep(7000);
    const urls = b.contexts().flatMap((c) => c.pages().map((x) => x.url()));
    log(`  start 2 pages: ${JSON.stringify(urls)}`);
    const r = await qalamPage(b, 8);
    if (r) { await r.waitForFunction(() => '__qalam' in window, null, { timeout: 15000 }).catch(() => {}); const st = await stores(r); log(`  restored tab runs this version: ${await r.evaluate(() => typeof window.__qalam === 'object')}; key in Web Storage: ${JSON.stringify(where(st))}; v1 = ${st.local['qalam.claude.v1']}`); }
    await sleep(10000); S('start 2, this version restored, 10 s');
    await closeBrowser(b, p, 'normal'); await sleep(1000); S('start 2, after normal close');
    p = launch([]); b = await connect(); await sleep(7000); S('start 3, running');
    await closeBrowser(b, p, 'normal'); await sleep(1000); S('start 3, after normal close');
    process.exit(0);
  }
  // The installer replaces the file; this version loads in the same tab.
  fs.copyFileSync('/tmp/ivva/app-new/index.html', `${LIVE}/index.html`);
  await pg.reload(); await pg.waitForFunction(() => '__qalam' in window);
  const st1 = await stores(pg);
  log(`  this version loaded in that tab: key in Web Storage: ${JSON.stringify(where(st1))}; v1 = ${st1.local['qalam.claude.v1']}; field ${JSON.stringify(await pg.getByPlaceholder('sk-ant-api…').inputValue())}; model ${await pg.locator('select').first().inputValue()}`);
  for (const t of [10, 30]) { await sleep(t === 10 ? 10000 : 20000); S(`this version open, ${t} s`); }
  await closeBrowser(b, p, closeHow); await sleep(1000); S(`after ${closeHow} close`);
  for (let n = 2; n <= 3; n++) {
    p = launch([]); b = await connect(); await sleep(7000);
    const urls = b.contexts().flatMap((c) => c.pages().map((x) => x.url()));
    log(`  start ${n} pages: ${JSON.stringify(urls)}`);
    const r = urls.some((u) => u.startsWith(APP)) ? await qalamPage(b, 8) : null;
    if (r) { await r.waitForFunction(() => '__qalam' in window, null, { timeout: 15000 }).catch(() => {}); log(`  restored Qalam: key in Web Storage: ${JSON.stringify(where(await stores(r)))}`); }
    S(`start ${n}, running`);
    await closeBrowser(b, p, 'normal'); await sleep(1000); S(`start ${n}, after normal close`);
  }
  process.exit(0);
})().catch((e) => { console.error('ERROR', e); process.exit(1); });
