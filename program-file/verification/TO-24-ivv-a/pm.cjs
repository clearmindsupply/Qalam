// IV&V A (TO-24): does the key field invite the password manager to save it? Reads the browser's own
// password manager log (chrome://password-manager-internals) while a fake key is typed, Test connection runs
// (mocked), and a route change removes the field (which the password manager treats as a submission).
// Opened from disk, as Qalam runs; control: the same file served over http://127.0.0.1.
// Usage: node pm.cjs <appDir> <profileDir>
const { chromium } = require('@playwright/test');
const http = require('node:http');
const fs = require('node:fs');
const [, , appDir, prof] = process.argv;
const KEY = 'sk-ant-api03-IVVAPM-' + 'Kk2'.repeat(30);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const html = fs.readFileSync(`${appDir}/index.html`);
  const srv = http.createServer((q, s) => { s.writeHead(200, { 'content-type': 'text/html' }); s.end(html); }).listen(0, '127.0.0.1');
  await new Promise((r) => srv.on('listening', r));
  const HTTP = `http://127.0.0.1:${srv.address().port}/index.html`;
  fs.rmSync(prof, { recursive: true, force: true });
  const ctx = await chromium.launchPersistentContext(prof, { executablePath: '/usr/bin/google-chrome', headless: false, env: { ...process.env, DISPLAY: ':87' }, viewport: { width: 1400, height: 950 }, ignoreDefaultArgs: ['--disable-component-extensions-with-background-pages'] });
  await ctx.route(/^https:/, (route) => route.request().url() === 'https://api.anthropic.com/v1/messages'
    ? route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ content: [{ type: 'text', text: 'جاهز' }], stop_reason: 'end_turn' }) })
    : route.abort());
  for (const url of [`file://${appDir}/index.html`, HTTP]) {
    const logp = await ctx.newPage();
    await logp.goto('chrome://password-manager-internals');
    await sleep(800);
    const pg = await ctx.newPage();
    await pg.goto(url + '#/settings');
    await pg.waitForFunction(() => '__qalam' in window);
    const f = pg.getByPlaceholder('sk-ant-api…');
    await f.click();
    await pg.keyboard.type(KEY.slice(0, 20));
    await f.fill(KEY);
    await pg.getByRole('button', { name: 'Test connection' }).click();
    await pg.getByText('Connected. Claude replied').waitFor();
    await pg.evaluate(() => { location.hash = '#/'; });
    await sleep(2500);
    const text = await logp.evaluate(() => document.body.innerText);
    const lines = [...new Set(text.split('\n').map((l) => l.trim()).filter(Boolean))];
    const pick = lines.filter((l) => /Security origin|cannot access|Decision|prompt|ProvisionallySave|DynamicFormSubmission|OnPasswordFormSubmitted|IsPasswordManagementEnabled|SavingAndFilling|AskUser|Message:|PasswordManager::/i.test(l));
    console.log(`## ${url.startsWith('file:') ? 'file:// (as Qalam runs)' : 'http://127.0.0.1 (control)'}`);
    console.log(pick.slice(0, 40).map((l) => '  ' + l.slice(0, 160)).join('\n') || '  (no matching log lines)');
    console.log(`  key in the log page text: ${text.includes('IVVAPM')}`);
    await pg.close(); await logp.close();
  }
  await ctx.close();
  srv.close();
  try {
    const { DatabaseSync } = require('node:sqlite');
    const db = new DatabaseSync(prof + '/Default/Login Data', { readOnly: true });
    console.log('Login Data rows:', db.prepare('select count(*) n from logins').get().n);
  } catch (e) { console.log('Login Data:', e.message.slice(0, 60)); }
})().catch((e) => { console.error('ERROR', e); process.exit(1); });
