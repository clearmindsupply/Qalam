// TO-57 (copied from IV&V TO-56's /home/claude/ivv56tools/lib.mjs; paths changed): headless Chrome on a built Qalam (Claude API mocked, other network closed), load readings, resumable JSONL.
import { chromium } from 'playwright-core';
import fs from 'node:fs';

export const V = process.env.V || '/home/claude/qalam/program-file/reports/TO-57-data';
export const APPS = { head: process.env.HEAD_APP || '/home/claude/qalam/program-file/reports/TO-57-data/apps/head.html', base: '/home/claude/qalam/program-file/reports/TO-57-data/apps/base.html' };
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export function load() {
  const s = fs.readFileSync('/proc/loadavg', 'utf8').trim().split(/\s+/);
  return { t: new Date().toISOString(), up: Math.round(Number(fs.readFileSync('/proc/uptime', 'utf8').split(/\s+/)[0])), l1: Number(s[0]) };
}
export async function launch({ w, h }) {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: true,
    args: ['--allow-file-access-from-files', '--no-first-run', '--disable-sync', '--disable-background-networking', '--disable-component-update'],
  });
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await context.route('https://api.anthropic.com/**', (r) =>
    r.fulfill({ status: 401, contentType: 'application/json', body: '{"type":"error","error":{"type":"authentication_error","message":"mock"}}' }),
  );
  await context.route(/^https?:\/\/(?!api\.anthropic\.com)/, (r) => r.abort());
  const page = await context.newPage();
  page.__errs = [];
  page.on('pageerror', (e) => page.__errs.push(e.message));
  return { browser, context, page };
}
/** The single-word pad's size on a run route (the layout every pad check uses). */
export async function padSize(page, app, route = 'run/copy') {
  await page.goto('file://' + app + '#/' + route);
  await page.waitForSelector('.inkpad', { timeout: 20000 });
  await sleep(1000);
  return page.evaluate(() => {
    const pad = [...document.querySelectorAll('.inkpad')].find((e) => e.getBoundingClientRect().width > 0);
    const r = pad.getBoundingClientRect();
    return { W: r.width, H: r.height };
  });
}
export function append(file, obj) {
  fs.appendFileSync(`${V}/${file}`, JSON.stringify(obj) + '\n');
}
export function lines(file) {
  const p = `${V}/${file}`;
  if (!fs.existsSync(p)) return [];
  return fs.readFileSync(p, 'utf8').split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
}
