// TO-56: headless Chrome on a built Qalam, the Claude API mocked, the network closed. From TO-54's lib.mjs, trimmed.
import { chromium } from 'playwright-core';
import fs from 'node:fs';

export const OUT = process.env.OUT || '/home/claude/qalam/program-file/reports/TO-56-data';

export function uptime() {
  const s = fs.readFileSync('/proc/loadavg', 'utf8').trim().split(/\s+/);
  const up = fs.readFileSync('/proc/uptime', 'utf8').trim().split(/\s+/)[0];
  return { t: new Date().toISOString(), up: Math.round(Number(up)), load1: Number(s[0]), load5: Number(s[1]) };
}

export async function launch({ w = 1368, h = 912 } = {}) {
  const args = ['--allow-file-access-from-files', '--disable-background-networking', '--disable-component-update', '--no-first-run', '--disable-sync'];
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args });
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  page.__log = [];
  page.on('pageerror', (e) => page.__log.push(`[pageerror] ${e.message}`));
  // Tests never call the real Claude API.
  await context.route('https://api.anthropic.com/**', (route) =>
    route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ type: 'error', error: { type: 'authentication_error', message: 'invalid x-api-key' } }) }),
  );
  await context.route(/^https?:\/\/(?!api\.anthropic\.com)/, (route) => route.abort());
  return { browser, context, page };
}

/** Open a single-word Copy pad and return its size (the layout every pad check uses). */
export async function openPad(page, app) {
  await page.goto('file://' + app + '#/run/copy');
  await page.waitForSelector('.inkpad', { timeout: 15000 });
  await new Promise((r) => setTimeout(r, 1200));
  return page.evaluate(() => {
    const pad = [...document.querySelectorAll('.inkpad')].find((e) => e.getBoundingClientRect().width > 0);
    const R = pad.getBoundingClientRect();
    return { W: R.width, H: R.height };
  });
}

export function logLine(file, obj) {
  fs.appendFileSync(`${OUT}/${file}`, JSON.stringify(obj) + '\n');
}

/** Lines already on disk for a file (to resume after a host restart). */
export function readLines(file) {
  const p = `${OUT}/${file}`;
  if (!fs.existsSync(p)) return [];
  return fs
    .readFileSync(p, 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((l) => {
      try {
        return JSON.parse(l);
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}
