// TO-24: does Chrome's password manager take part on Qalam's key field? Fake key only.
// Real Chrome 153, headless, started by hand (no --enable-automation), fresh profile. The same built
// page is opened from file:// (how Qalam runs) and, as a control, from http://127.0.0.1. Each time the
// key is typed, Test connection runs (mocked), and the app moves to another route, which removes the
// field (a "probable submission" for a password manager). chrome://password-manager-internals logs
// what the password manager does.
const { chromium } = require('@playwright/test');
const { spawn } = require('node:child_process');
const fs = require('node:fs'), http = require('node:http');
const prof = process.argv[2];
const FILE = 'file:///tmp/to24m/app-new/index.html';
const KEY = 'sk-ant-api03-TO24-PM-' + 'p'.repeat(60);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  fs.rmSync(prof, { recursive: true, force: true }); fs.mkdirSync(prof, { recursive: true });
  const html = fs.readFileSync('/tmp/to24m/app-new/index.html');
  const srv = http.createServer((q, s) => { s.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); s.end(html); }).listen(0, '127.0.0.1');
  await new Promise((r) => srv.on('listening', r));
  const HTTP = `http://127.0.0.1:${srv.address().port}/index.html`;
  const port = 20000 + Math.floor(Math.random() * 20000);
  const p = spawn('/usr/bin/google-chrome', [`--user-data-dir=${prof}`, `--remote-debugging-port=${port}`, '--headless=new', '--no-first-run',
    '--no-default-browser-check', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--password-store=basic', 'about:blank'], { stdio: 'ignore' });
  let b; for (let i = 0; i < 80 && !b; i++) { try { b = await chromium.connectOverCDP(`http://127.0.0.1:${port}`); } catch { await sleep(500); } }
  const ctx = b.contexts()[0];
  const internals = await ctx.newPage();
  await internals.goto('chrome://password-manager-internals');
  await sleep(1000);
  const logText = () => internals.evaluate(() => document.body.innerText);
  const results = {};
  for (const [name, base] of [['file', FILE], ['http', HTTP]]) {
    const before = (await logText()).length;
    const pg = await ctx.newPage();
    await pg.route('https://api.anthropic.com/v1/messages', (route) => route.fulfill({ status: 200, contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ content: [{ type: 'text', text: 'جاهز' }], stop_reason: 'end_turn' }) }));
    await pg.goto(`${base}#/settings`); await pg.waitForFunction(() => '__qalam' in window);
    await pg.getByPlaceholder('sk-ant-api…').click();
    await pg.keyboard.type(KEY.slice(0, 20)); await pg.getByPlaceholder('sk-ant-api…').fill(KEY);
    await pg.getByRole('button', { name: 'Test connection' }).click();
    await pg.getByRole('status').filter({ hasText: 'Connected' }).waitFor();
    await pg.evaluate(() => { location.hash = '#/free'; }); await sleep(3000);
    const log = (await logText()).slice(before);
    results[name] = { url: base, logChars: log.length, mentionsThisUrl: log.includes(base.replace(/index\.html$/, '')),
      lines: [...new Set(log.split("\n").filter((l) => /^(Message:|PasswordManager|Decision|Submission)/.test(l.trim())).map((l) => l.trim()))], decisions: log.split("\n").filter((l) => /provisional|submi|prompt|decision|save|blocklist|disabled|enabled|scheme/i.test(l)).map((l) => l.trim()).slice(0, 40) };
    await pg.close();
  }
  console.log(JSON.stringify(results, null, 1));
  await b.newBrowserCDPSession().then((c) => c.send('Browser.close')).catch(() => {});
  srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
