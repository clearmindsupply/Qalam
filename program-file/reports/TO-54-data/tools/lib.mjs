import { chromium } from 'playwright-core';
import fs from 'node:fs';

export const OUT = process.env.OUT || '/home/claude/qalam/program-file/reports/TO-54-data';
export const APP = 'file://' + (process.env.QALAM_APP || '/tmp/to54/head/index.html');

export function uptime() {
  const s = fs.readFileSync('/proc/loadavg', 'utf8').trim().split(/\s+/);
  const up = fs.readFileSync('/proc/uptime', 'utf8').trim().split(/\s+/)[0];
  return { t: new Date().toISOString(), up: Number(up), load1: Number(s[0]), load5: Number(s[1]), load15: Number(s[2]) };
}

export async function launch({ w = 1368, h = 912, profile = null, claude = 'auth-error', touch = false } = {}) {
  const args = ['--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required', '--disable-background-networking', '--disable-component-update', '--no-first-run', '--disable-sync'];
  let browser, context;
  const opts = { viewport: { width: w, height: h }, deviceScaleFactor: 1, acceptDownloads: true, hasTouch: touch };
  if (profile) {
    context = await chromium.launchPersistentContext(profile, { executablePath: '/usr/bin/google-chrome', headless: true, args, ...opts });
    browser = { close: () => context.close() };
  } else {
    browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args });
    context = await browser.newContext(opts);
  }
  const page = context.pages()[0] || (await context.newPage());
  page.__log = [];
  page.__claude = [];
  page.on('console', (m) => page.__log.push(`[${m.type()}] ${m.text()}`));
  page.on('pageerror', (e) => page.__log.push(`[pageerror] ${e.message}`));
  // never reach the real Claude API
  await context.route('https://api.anthropic.com/**', (route) => {
    const req = route.request();
    page.__claude.push({ url: req.url(), method: req.method(), bodyLen: (req.postData() || '').length });
    if (claude === 'ok') {
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ id: 'msg_mock', type: 'message', role: 'assistant', model: 'claude-sonnet-5-5', content: [{ type: 'text', text: 'OK' }], stop_reason: 'end_turn', usage: { input_tokens: 9, output_tokens: 1 } }) });
    } else {
      route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ type: 'error', error: { type: 'authentication_error', message: 'invalid x-api-key' } }) });
    }
  });
  await context.route(/^https?:\/\/(?!api\.anthropic\.com)/, (route) => route.abort());
  // a speech engine with Edge's two Saudi Arabic natural voices and an English one; records what is spoken
  await context.addInitScript(() => {
    window.__spoken = [];
    const voices = [
      { name: 'Microsoft Hamed Online (Natural) - Arabic (Saudi Arabia)', lang: 'ar-SA', voiceURI: 'Microsoft Hamed Online (Natural) - Arabic (Saudi Arabia)', localService: false, default: false },
      { name: 'Microsoft Zariyah Online (Natural) - Arabic (Saudi Arabia)', lang: 'ar-SA', voiceURI: 'Microsoft Zariyah Online (Natural) - Arabic (Saudi Arabia)', localService: false, default: false },
      { name: 'Microsoft Aria Online (Natural) - English (United States)', lang: 'en-US', voiceURI: 'Microsoft Aria Online (Natural) - English (United States)', localService: false, default: true },
    ];
    class FakeUtt extends EventTarget {
      constructor(text) { super(); this.text = text || ''; this.lang = ''; this.voice = null; this.rate = 1; this.pitch = 1; this.volume = 1; this.onstart = null; this.onend = null; this.onerror = null; this.onboundary = null; }
    }
    const queue = [];
    let current = null;
    const fire = (u, type) => { const e = new Event(type); try { u['on' + type] && u['on' + type](e); } catch (err) {} try { u.dispatchEvent(e); } catch (err) {} };
    const next = () => {
      if (current || !queue.length) return;
      current = queue.shift();
      const u = current;
      const dur = (300 + 70 * (u.text || '').length) / (u.rate || 1);
      window.__spoken.push({ t: Math.round(performance.now()), text: u.text, lang: u.lang || (u.voice && u.voice.lang) || '', voice: u.voice && u.voice.name, rate: u.rate, pitch: u.pitch });
      fire(u, 'start');
      u.__timer = setTimeout(() => { if (current === u) { current = null; fire(u, 'end'); next(); } }, dur);
    };
    const ss = new EventTarget();
    Object.assign(ss, {
      onvoiceschanged: null,
      getVoices: () => voices.slice(),
      speak: (u) => { queue.push(u); setTimeout(next, 0); },
      cancel: () => { queue.splice(0); const c = current; current = null; if (c) { clearTimeout(c.__timer); window.__spoken.push({ t: Math.round(performance.now()), cancel: c.text }); fire(c, 'end'); } },
      pause: () => {}, resume: () => {},
    });
    Object.defineProperty(ss, 'speaking', { get: () => !!current });
    Object.defineProperty(ss, 'pending', { get: () => queue.length > 0 });
    Object.defineProperty(ss, 'paused', { get: () => false });
    try { Object.defineProperty(window, 'speechSynthesis', { value: ss, configurable: true }); } catch (e) {}
    try { window.SpeechSynthesisUtterance = FakeUtt; } catch (e) {}
  });
  return { browser, context, page };
}

export async function shot(page, name, full = false) {
  const p = `${OUT}/${name}.png`;
  await page.screenshot({ path: p, fullPage: full });
  return p;
}
export function save(name, data) { fs.writeFileSync(`${OUT}/${name}`, typeof data === 'string' ? data : JSON.stringify(data, null, 2)); }
export function exists(name) { return fs.existsSync(`${OUT}/${name}`); }
export function logLine(file, obj) { fs.appendFileSync(`${OUT}/${file}`, JSON.stringify(obj) + '\n'); }
export const strip = (s) => (s || '').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/\u0671/g, 'ا').trim();
