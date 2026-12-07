// IV&V B: does the key field invite the password manager to save it? Chrome launched by hand (no
// automation flags) under Xvfb; chrome://password-manager-internals records the manager's decisions.
// Usage: node pm.cjs <url of Qalam> <profile dir> <label>
const { chromium } = require('/home/claude/qalam/node_modules/@playwright/test');
const { spawn, execFileSync } = require('node:child_process');
const fs = require('node:fs');
const [, , url, prof, label] = process.argv;
const KEY = 'sk-ant-api03-IVVBPMTEST' + 'x7Qk2Lm9Pz4Rt8Wv3Ny6Bc1Hd5Jf0Gs'.repeat(2) + 'AA';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  fs.mkdirSync(prof, { recursive: true });
  const args = [`--user-data-dir=${prof}`, '--remote-debugging-port=0', '--no-first-run', '--no-default-browser-check', '--password-store=basic', '--disable-sync', '--proxy-server=127.0.0.1:9', '--proxy-bypass-list=127.0.0.1', 'about:blank'];
  const proc = spawn('/usr/bin/google-chrome', args, { env: { ...process.env, DISPLAY: process.env.IVVB_DISPLAY || ':143' }, stdio: 'ignore' });
  let b;
  for (let i = 0; i < 80 && !b; i++) { try { const port = fs.readFileSync(prof + '/DevToolsActivePort', 'utf8').split('\n')[0]; b = await chromium.connectOverCDP(`http://127.0.0.1:${port}`); } catch { await sleep(250); } }
  const ctx = b.contexts()[0];
  const internals = await ctx.newPage();
  await internals.goto('chrome://password-manager-internals');
  await sleep(1000);
  const q = await ctx.newPage();
  await q.goto(url + '#/settings');
  await q.waitForFunction(() => '__qalam' in window);
  const f = q.getByPlaceholder('sk-ant-api…');
  const attrs = await f.evaluate((el) => ({ type: el.type, autocomplete: el.getAttribute('autocomplete'), name: el.name, id: el.id, form: !!el.form, inForm: !!el.closest('form'), spellcheck: el.spellcheck, ariaLabel: el.getAttribute('aria-label'), labelText: el.closest('label')?.querySelector('span')?.textContent }));
  console.log(label, 'field', JSON.stringify(attrs));
  await f.click();
  await f.pressSequentially(KEY, { delay: 5 });
  await sleep(500);
  // The field leaves the page when the learner moves to another screen; then the page itself goes.
  await q.evaluate(() => (location.hash = '/'));
  await sleep(2500);
  await q.goto('about:blank');
  await sleep(2500);
  const text = await internals.locator('body').innerText();
  fs.writeFileSync(`/tmp/ivvb24/pm-${label}.txt`, text);
  const lines = text.split('\n').filter((l) => /Security origin|cannot access|Decision|prompt|ASK|IGNORE|save|PasswordManager::|ProvisionallySave|Form submitted|submission|origin/i.test(l));
  console.log(label, 'internals lines of note:', lines.length);
  for (const l of [...new Set(lines)].slice(0, 30)) console.log('   ', l.slice(0, 160));
  const cdp = await b.newBrowserCDPSession();
  await cdp.send('Browser.close').catch(() => {});
  await new Promise((r) => (proc.exitCode !== null ? r() : proc.on('exit', r)));
  // Saved logins, read from a copy.
  fs.copyFileSync(prof + '/Default/Login Data', `/tmp/ivvb24/logindata-${label}`);
  const rows = execFileSync('python3', ['-I', '-c', `import sqlite3,sys; c=sqlite3.connect(sys.argv[1]); print(c.execute('select count(*) from logins').fetchone()[0])`, `/tmp/ivvb24/logindata-${label}`]).toString().trim();
  console.log(label, 'Login Data rows:', rows);
})().catch((e) => { console.error(label, 'ERROR', e); process.exit(1); });
