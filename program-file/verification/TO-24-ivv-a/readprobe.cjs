// Open only the probe page (not Qalam) in a given profile, and report what it reads.
const { chromium } = require('@playwright/test');
const { spawn } = require('node:child_process');
const [, , prof, tag] = process.argv;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const port = 30000 + Math.floor(Math.random() * 20000);
  const p = spawn('/usr/bin/google-chrome', [`--user-data-dir=${prof}`, `--remote-debugging-port=${port}`, '--no-first-run', '--no-default-browser-check', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--password-store=basic', '--proxy-server=127.0.0.1:9', 'file:///tmp/ivva/pages/Other/probe.html'], { env: { ...process.env, DISPLAY: ':87' }, stdio: 'ignore' });
  let b; for (let i = 0; i < 80 && !b; i++) { try { b = await chromium.connectOverCDP(`http://127.0.0.1:${port}`); } catch { await sleep(500); } }
  await sleep(3000);
  const pg = b.contexts().flatMap((c) => c.pages()).find((x) => x.url().includes('probe.html'));
  const rep = await pg.evaluate(() => window.report());
  console.log('probe reads:', rep.replace(/sk-ant-api03-[A-Za-z0-9-]+/g, (m) => m.slice(0, 30) + '...'));
  console.log('probe reads the old key:', rep.includes(tag));
  const cdp = await b.newBrowserCDPSession(); await cdp.send('Browser.close').catch(() => {});
  await sleep(2000); process.exit(0);
})();
