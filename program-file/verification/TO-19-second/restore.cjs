// IV&V second: start-up setting "continue where you left off" (restore_on_startup = 1). Mode "tab" opens Qalam.html in a normal tab, "app" uses --app.
const { chromium } = require('@playwright/test');
const { spawn, execFileSync } = require('node:child_process');
const fs = require('node:fs');
const APP = 'file:///tmp/ivv2/co/dist/index.html';
const [, , mode, prof, closeHow] = process.argv;
const TAG = 'IVV2RS' + mode.toUpperCase() + (closeHow || '').toUpperCase();
const KEY = 'sk-ant-api03-' + TAG + '-' + 'r'.repeat(50);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const scanS = () => execFileSync('node', ['/tmp/ivv2/probe/scan.cjs', prof, TAG]).toString().trim().replace(/\n/g, ' | ');
const scan = (label) => console.log(`[${label}] ` + scanS());
let port = 10000 + Math.floor(Math.random() * 20000);
function launch(extra) {
  port++;
  return spawn('/usr/bin/google-chrome', [`--user-data-dir=${prof}`, `--remote-debugging-port=${port}`, '--no-first-run', '--no-default-browser-check', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--password-store=basic', '--proxy-server=127.0.0.1:9', ...extra], { env: { ...process.env, DISPLAY: ':99' }, stdio: 'ignore' });
}
async function connect() { for (let i = 0; i < 60; i++) { try { return await chromium.connectOverCDP(`http://127.0.0.1:${port}`); } catch { await sleep(500); } } throw new Error('no cdp'); }
const exited = (p) => new Promise((r) => (p.exitCode !== null || p.signalCode !== null ? r() : p.on('exit', r)));
async function qalamPage(b, tries = 40) { for (let i = 0; i < tries; i++) { for (const c of b.contexts()) for (const pg of c.pages()) if (pg.url().startsWith(APP)) return pg; await sleep(250); } return null; }
let closes = 0;
async function closeAll(b, p) {
  closes++;
  const how = closeHow && closeHow.includes('thenclean') && closes > 1 ? 'cdp' : closeHow || '';
  if (how.includes('kill')) { p.kill('SIGKILL'); }
  else if (how.includes('term')) { p.kill('SIGTERM'); }
  else if (how.includes('cdp')) { await b.newBrowserCDPSession().then((c) => c.send('Browser.close')).catch(() => {}); }
  else { const cdp = await b.newBrowserCDPSession(); const { targetInfos } = await cdp.send('Target.getTargets'); for (const t of targetInfos.filter((t) => t.type === 'page')) await cdp.send('Target.closeTarget', { targetId: t.targetId }).catch(() => {}); }
  await Promise.race([exited(p), sleep(20000)]);
  console.log('chrome exited:', p.exitCode !== null || p.signalCode !== null);
}
(async () => {
  fs.mkdirSync(prof + '/Default', { recursive: true });
  if (!(closeHow || '').includes('ntp')) fs.writeFileSync(prof + '/Default/Preferences', JSON.stringify({ session: { restore_on_startup: 1 } }));
  let p = launch(mode === 'app' ? [`--app=${APP}#/settings`] : [`${APP}#/settings`]);
  let b = await connect();
  let pg = await qalamPage(b);
  await pg.waitForFunction(() => '__qalam' in window);
  if ((closeHow || '').includes('show')) await pg.getByRole('button', { name: 'Show' }).click();
  await pg.getByPlaceholder('sk-ant-api…').fill(KEY);
  if ((closeHow || '').includes('show')) { await pg.evaluate(() => { location.hash = '#/'; }); await sleep(500); await pg.evaluate(() => { location.hash = '#/settings'; }); }
  console.log('typed; window has key:', (await pg.evaluate(() => sessionStorage.getItem('qalam.claude.key'))) === KEY, 'port', port);
  let s = '(none)'; for (let i = 0; i < 40 && s === '(none)'; i++) { await sleep(1500); s = scanS(); }
  console.log('[open, key typed] ' + s);
  if (closeHow && closeHow.includes('clear')) { await pg.getByPlaceholder('sk-ant-api…').fill(''); await sleep(6000); scan('field cleared'); }
  await sleep(3000);
  await closeAll(b, p); await sleep(1000); scan('browser closed');
  for (let n = 2; n <= 3; n++) {
    p = launch([]); b = await connect(); await sleep(6000);
    console.log(`start ${n} pages:`, JSON.stringify(b.contexts().flatMap((c) => c.pages().map((x) => x.url()))));
    const r = await qalamPage(b, 8);
    if (r) {
      await r.waitForFunction(() => '__qalam' in window).catch(() => {});
      console.log(`  restored nav type: ${await r.evaluate(() => performance.getEntriesByType('navigation')[0]?.type)}; session key present: ${await r.evaluate(() => sessionStorage.getItem('qalam.claude.key') !== null)}; field: ${JSON.stringify(await r.getByPlaceholder('sk-ant-api…').inputValue().catch(() => 'n/a')).slice(0, 30)}`);
    }
    await sleep(6000); scan(`start ${n}, running`);
    await closeAll(b, p); await sleep(1000); scan(`start ${n}, closed`);
  }
})().catch((e) => { console.error(e); process.exit(1); });
