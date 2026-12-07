// IV&V TO-19 round 2: with "Continue where you left off", does Chrome bring the Qalam window and its
// sessionStorage key back after a restart? Fake key only; no request is ever sent to the API.
// Usage: xvfb-run -a node r2-restore-shot.cjs (screenshot of the restored page) <restore_on_startup: 1|5> <launch: app|tab> <relaunch: app|plain>
const { chromium } = require('/home/claude/qalam/node_modules/@playwright/test');
const { spawn } = require('child_process');
const fs = require('fs');
const [mode, launch, relaunch] = process.argv.slice(2);
const APP = 'file:///home/claude/wt/TO-19/dist/index.html';
const KEY = 'sk-ant-api03-ivv-r2-restore-probe-fake-222222222222';
const dir = `/tmp/ivv19r2/shot-${mode}-${launch}-${relaunch}`;
const PORT = 9300 + Math.floor(Math.random() * 600);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function start(extra) {
  const args = [`--user-data-dir=${dir}`, `--remote-debugging-port=${PORT}`, '--no-first-run', '--no-default-browser-check', '--password-store=basic', ...extra];
  const p = spawn('/usr/bin/google-chrome', args, { stdio: 'ignore' });
  return p;
}
async function connect() {
  for (let i = 0; i < 60; i++) {
    try {
      return await chromium.connectOverCDP(`http://127.0.0.1:${PORT}`);
    } catch {
      await sleep(500);
    }
  }
  throw new Error('no CDP');
}
const scan = () => {
  const hits = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const f = d + '/' + e.name;
      if (e.isDirectory()) walk(f);
      else
        try {
          const b = fs.readFileSync(f);
          if (b.includes(Buffer.from(KEY)) || b.includes(Buffer.from(KEY, 'utf16le'))) hits.push(f.slice(dir.length));
        } catch {}
    }
  };
  walk(dir);
  return hits;
};
async function pages(b) {
  const out = [];
  for (const c of b.contexts())
    for (const p of c.pages()) {
      let key = null;
      try {
        key = await p.evaluate((k) => sessionStorage.getItem(k), 'qalam.claude.key');
      } catch (e) {
        key = 'ERR ' + e.message;
      }
      let field = null;
      try {
        if (p.url().startsWith('file:')) {
          await p.evaluate(() => (location.hash = '#/settings'));
          await p.waitForTimeout(800);
          field = await p.getByPlaceholder('sk-ant-api…').inputValue({ timeout: 3000 });
        }
      } catch (e) {
        field = 'ERR ' + e.message.split('\n')[0];
      }
      out.push({ url: p.url(), sessionKey: key === KEY ? 'FAKE KEY' : key, settingsField: field === KEY ? 'FAKE KEY' : field });
    }
  return out;
}
async function stop(b, proc) {
  const s = await b.newBrowserCDPSession();
  await s.send('Browser.close').catch(() => {});
  await new Promise((r) => (proc.exitCode !== null ? r() : proc.on('exit', r)));
}

(async () => {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir + '/Default', { recursive: true });
  fs.writeFileSync(dir + '/Default/Preferences', JSON.stringify({ session: { restore_on_startup: Number(mode) } }));
  // Run 1: open Qalam (app mode as the installer shortcut does, or a normal tab), paste the key.
  let proc = start(launch === 'app' ? [`--app=${APP}`] : [APP]);
  let b = await connect();
  await sleep(1500);
  const p = b.contexts()[0].pages().find((x) => x.url().startsWith('file:'));
  await p.evaluate(() => (location.hash = '#/settings'));
  await p.getByPlaceholder('sk-ant-api…').fill(KEY);
  await sleep(12000); // let the session storage and session service flush
  console.log('run 1 open:', JSON.stringify(await pages(b)), 'disk:', JSON.stringify(scan()));
  await stop(b, proc);
  console.log('run 1 closed, disk:', JSON.stringify(scan()));
  const prefs = JSON.parse(fs.readFileSync(dir + '/Default/Preferences', 'utf8'));
  console.log('pref session.restore_on_startup =', prefs.session && prefs.session.restore_on_startup);
  // Run 2: start again, as a plain Edge start or through the shortcut.
  proc = start(relaunch === 'app' ? [`--app=${APP}`] : []);
  b = await connect();
  await sleep(6000);
  console.log('run 2 pages:', JSON.stringify(await pages(b)), 'disk:', JSON.stringify(scan()));
  const q = b.contexts()[0].pages().find((x) => x.url().startsWith('file:'));
  if (q) {
    await q.getByRole('button', { name: 'Show' }).first().click();
    await q.getByPlaceholder('sk-ant-api…').scrollIntoViewIfNeeded();
    await q.screenshot({ path: '/home/claude/qalam/program-file/verification/img/TO-19/shot-r2-restored-tab.png' });
    console.log('screenshot saved');
  } else console.log('no Qalam page restored');
  await stop(b, proc);
  console.log('run 2 closed, disk:', JSON.stringify(scan()));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
