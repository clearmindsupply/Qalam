// IV&V TO-19: does Chrome write the window's sessionStorage (the key) to the profile on disk? Fake key only.
const { chromium } = require('/home/claude/qalam/node_modules/@playwright/test');
const fs = require('fs');
const APP = 'file:///home/claude/wt/TO-19/dist/index.html';
const KEY = 'sk-ant-api03-ivv-disk-probe-fake-111111111111';
const dir = '/tmp/ivv19/profile-disk';
(async () => {
  fs.rmSync(dir, { recursive: true, force: true });
  const ctx = await chromium.launchPersistentContext(dir, { executablePath: '/usr/bin/google-chrome', headless: true });
  await ctx.route(/^https?:/, (r) => r.abort());
  const p = await ctx.newPage();
  await p.goto(APP + '#/settings');
  await p.waitForFunction(() => '__qalam' in window);
  await p.getByPlaceholder('sk-ant-api…').fill(KEY);
  await p.waitForTimeout(12000); // let the storage backend flush
  const scan = () => {
    const hits = [];
    const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = d + '/' + e.name; if (e.isDirectory()) walk(f); else { try { if (fs.readFileSync(f).includes(Buffer.from(KEY)) || fs.readFileSync(f).includes(Buffer.from(KEY, 'utf16le'))) hits.push(f.slice(dir.length)); } catch {} } } };
    walk(dir); return hits;
  };
  console.log('while open:', JSON.stringify(scan()));
  await ctx.close();
  console.log('after close:', JSON.stringify(scan()));
})().catch((e) => { console.error(e); process.exit(1); });
