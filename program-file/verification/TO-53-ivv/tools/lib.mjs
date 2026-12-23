// IV&V TO-53 probe library (own code; ink from the cold run's pen.mjs, which uses only the README hook)
import { chromium } from '/home/claude/wt/FLOW/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';
export const OUT = '/home/claude/qalam/program-file/verification/TO-53-ivv';
export const app = (c) => `file:///tmp/ivv53-apps/${c}.html`;
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const load = () => fs.readFileSync('/proc/loadavg', 'utf8').split(' ').slice(0, 3).join(' ');
export async function launch(w, h) {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required', '--no-first-run'] });
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await context.route('https://api.anthropic.com/**', (r) => r.fulfill({ status: 401, body: '{}' }));
  await context.route(/^https?:\/\//, (r) => r.abort());
  await context.addInitScript(() => {
    // silent speech engine that ends each utterance after a short time
    const voices = [{ name: 'Hamed', lang: 'ar-SA', voiceURI: 'Hamed', localService: true, default: false }, { name: 'Aria', lang: 'en-US', voiceURI: 'Aria', localService: true, default: true }];
    window.__spoken = [];
    const ss = new EventTarget();
    let cur = null; const q = [];
    const fire = (u, t) => { try { u['on' + t] && u['on' + t](new Event(t)); } catch {} };
    const next = () => { if (cur || !q.length) return; cur = q.shift(); const u = cur; window.__spoken.push(u.text); fire(u, 'start'); u.__t = setTimeout(() => { if (cur === u) { cur = null; fire(u, 'end'); next(); } }, 200 + 40 * u.text.length); };
    Object.assign(ss, { getVoices: () => voices, speak: (u) => { q.push(u); setTimeout(next, 0); }, cancel: () => { q.splice(0); const c = cur; cur = null; if (c) { clearTimeout(c.__t); fire(c, 'end'); } }, pause() {}, resume() {}, onvoiceschanged: null });
    Object.defineProperty(ss, 'speaking', { get: () => !!cur }); Object.defineProperty(ss, 'pending', { get: () => q.length > 0 }); Object.defineProperty(ss, 'paused', { get: () => false });
    Object.defineProperty(window, 'speechSynthesis', { value: ss, configurable: true });
    window.SpeechSynthesisUtterance = class extends EventTarget { constructor(t) { super(); this.text = t || ''; this.lang = ''; this.voice = null; this.rate = 1; this.pitch = 1; this.volume = 1; } };
  });
  const page = await context.newPage();
  page.__errors = [];
  page.on('pageerror', (e) => page.__errors.push(e.message));
  return { browser, context, page };
}
/** Open a part at a given commit's build with fresh storage and skip to the item whose text or prompt matches. */
export async function openItem(page, commit, route, match, { settings } = {}) {
  await page.goto(app(commit) + '#/');
  await page.evaluate((s) => { localStorage.clear(); if (s) localStorage.setItem('qalam.settings.v1', JSON.stringify(s)); }, settings ?? null);
  await page.goto('about:blank');
  await page.goto(app(commit) + '#/course/' + route);
  await page.waitForSelector('.runner-count', { timeout: 15000 });
  for (let g = 0; g < 40; g++) {
    await sleep(300);
    const info = await itemInfo(page);
    if (match(info)) return info;
    if (await page.locator('.ex-intro').count()) { await page.locator('.checkbar .btn-primary').click(); continue; }
    await page.locator('.checkbar').getByRole('button', { name: 'Skip', exact: true }).first().click();
    await sleep(150);
    // a listening item's Skip on head shows "Skipped" with Continue
    if (await page.locator('.checkbar .result-title', { hasText: /^Skipped$/ }).count()) await page.locator('.checkbar').getByRole('button', { name: 'Continue', exact: true }).click();
  }
  throw new Error('item not found ' + route);
}
export async function itemInfo(page) {
  return page.evaluate(() => {
    const t = (s) => document.querySelector(s)?.textContent?.trim() ?? '';
    const words = [...document.querySelectorAll('.answer-line:not(.answer-measure) .aword')].map((e) => ({ t: e.textContent.trim(), cls: e.className }));
    const pad = document.querySelector('.inkpad.is-flow') || document.querySelector('.inkpad');
    return { title: t('.ex-title') || t('.ex-write h2') || t('h2'), sub: t('.ex-sub'), words, aria: pad?.getAttribute('aria-label') ?? '', count: t('.runner-count') };
  });
}
export const strip = (s) => (s || '').replace(/[\u064B-\u065F\u0670]/g, '').trim();
export function logTo(file, obj) { fs.appendFileSync(`${OUT}/${file}`, JSON.stringify({ t: new Date().toISOString(), load: load(), ...obj }) + '\n'); }
