// IV&V TO-19 round 3: shared helpers. Real Chrome (spawned directly, so no Playwright default flags such as
// --disable-back-forward-cache), persistent profile, clean close by CDP Browser.close. Fake key only; the
// API host is mapped to nothing so no request can leave even by accident.
const { chromium } = require('/home/claude/qalam/node_modules/@playwright/test');
const { spawn } = require('child_process');
const fs = require('fs');
const APP = 'file:///home/claude/wt/TO-19/dist/index.html';
const KEY = 'sk-ant-api03-ivv-r3-probe-fake-333333333333';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function makeProfile(dir, mode) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir + '/Default', { recursive: true });
  fs.writeFileSync(dir + '/Default/Preferences', JSON.stringify({ session: { restore_on_startup: Number(mode) } }));
}
function start(dir, port, extra) {
  const args = [
    `--user-data-dir=${dir}`,
    `--remote-debugging-port=${port}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--password-store=basic',
    '--host-resolver-rules=MAP api.anthropic.com ~NOTFOUND',
    ...extra,
  ];
  return spawn('/usr/bin/google-chrome', args, { stdio: 'ignore' });
}
async function connect(port) {
  for (let i = 0; i < 60; i++) {
    try {
      return await chromium.connectOverCDP(`http://127.0.0.1:${port}`);
    } catch {
      await sleep(500);
    }
  }
  throw new Error('no CDP');
}
function scan(dir, key = KEY) {
  const hits = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const f = d + '/' + e.name;
      if (e.isDirectory()) walk(f);
      else
        try {
          const b = fs.readFileSync(f);
          if (b.includes(Buffer.from(key)) || b.includes(Buffer.from(key, 'utf16le'))) hits.push(f.slice(dir.length));
        } catch {}
    }
  };
  walk(dir);
  return hits;
}
const show = (v) => (v === KEY ? 'FAKE KEY' : v);
async function state(p) {
  const out = { url: p.url().replace('file:///home/claude/wt/TO-19/dist/index.html', 'QALAM') };
  try {
    out.nav = await p.evaluate(() => performance.getEntriesByType('navigation')[0]?.type ?? null);
  } catch (e) {
    out.nav = 'ERR';
  }
  try {
    out.sessionKey = show(await p.evaluate((k) => sessionStorage.getItem(k), 'qalam.claude.key'));
  } catch (e) {
    out.sessionKey = 'ERR ' + e.message.split('\n')[0];
  }
  if (p.url().startsWith(APP)) {
    try {
      await p.evaluate(() => (location.hash = '#/settings'));
      await p.waitForTimeout(800);
      out.field = show(await p.getByPlaceholder('sk-ant-api…').inputValue({ timeout: 3000 }));
    } catch (e) {
      out.field = 'ERR ' + e.message.split('\n')[0];
    }
  }
  return out;
}
async function pages(b) {
  const out = [];
  for (const c of b.contexts()) for (const p of c.pages()) out.push(await state(p));
  return out;
}
async function stop(b, proc) {
  const s = await b.newBrowserCDPSession();
  await s.send('Browser.close').catch(() => {});
  await new Promise((r) => (proc.exitCode !== null ? r() : proc.on('exit', r)));
}
const qalamPage = (b) => b.contexts()[0].pages().find((x) => x.url().startsWith(APP));
const loaded = (p) => p.waitForFunction(() => '__qalam' in window, null, { timeout: 15000 });
module.exports = { APP, KEY, sleep, makeProfile, start, connect, scan, state, pages, stop, qalamPage, loaded, show };
