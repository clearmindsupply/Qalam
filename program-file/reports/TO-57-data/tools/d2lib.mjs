// IV&V TO-54: browser, pen events, page probe. Headless Chrome with real pen pointer events through CDP.
import { chromium } from 'playwright-core';
import fs from 'node:fs';

export const OUTDIR = '/home/claude/qalam/program-file/reports/TO-57-data/C/d2'; // TO-57: was TO-56 IV&V's verification/TO-56-ivv/d2
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export function load() {
  const s = fs.readFileSync('/proc/loadavg', 'utf8').trim().split(/\s+/);
  return { t: new Date().toISOString(), up: Math.round(Number(fs.readFileSync('/proc/uptime', 'utf8').split(/\s+/)[0])), l1: Number(s[0]) };
}
export const strip = (s) => (s || '').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/\u0671/g, 'ا').trim();

export async function launch({ w, h }) {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required', '--no-first-run', '--disable-sync', '--disable-background-networking'] });
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await context.route('https://api.anthropic.com/**', (r) => r.fulfill({ status: 401, contentType: 'application/json', body: '{"type":"error","error":{"type":"authentication_error","message":"mock"}}' }));
  await context.route(/^https?:\/\/(?!api\.anthropic\.com)/, (r) => r.abort());
  // silent speech engine with one Arabic voice, so speaking never blocks
  await context.addInitScript(() => {
    const voices = [{ name: 'Arabic test voice', lang: 'ar-SA', voiceURI: 'ar', localService: true, default: false }, { name: 'English', lang: 'en-US', voiceURI: 'en', localService: true, default: true }];
    class U extends EventTarget { constructor(t) { super(); this.text = t || ''; this.lang = ''; this.voice = null; this.rate = 1; this.pitch = 1; this.volume = 1; } }
    const fire = (u, type) => { try { u['on' + type] && u['on' + type](new Event(type)); } catch (e) {} try { u.dispatchEvent(new Event(type)); } catch (e) {} };
    let cur = null; const q = [];
    const next = () => { if (cur || !q.length) return; cur = q.shift(); const u = cur; fire(u, 'start'); u._t = setTimeout(() => { if (cur === u) { cur = null; fire(u, 'end'); next(); } }, 200 + 40 * u.text.length); };
    const ss = new EventTarget();
    Object.assign(ss, { getVoices: () => voices.slice(), speak: (u) => { q.push(u); setTimeout(next, 0); }, cancel: () => { q.splice(0); const c = cur; cur = null; if (c) { clearTimeout(c._t); fire(c, 'end'); } }, pause() {}, resume() {} });
    Object.defineProperty(ss, 'speaking', { get: () => !!cur });
    Object.defineProperty(ss, 'pending', { get: () => q.length > 0 });
    Object.defineProperty(ss, 'paused', { get: () => false });
    try { Object.defineProperty(window, 'speechSynthesis', { value: ss, configurable: true }); } catch (e) {}
    try { window.SpeechSynthesisUtterance = U; } catch (e) {}
  });
  const page = await context.newPage();
  page.__errs = [];
  page.on('pageerror', (e) => page.__errs.push(e.message));
  return { browser, page };
}

export async function penOf(page) {
  const cdp = await page.context().newCDPSession(page);
  const ev = (type, x, y, down, p = 0.5) => cdp.send('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' && !down ? 'none' : 'left', buttons: down ? 1 : 0, clickCount: type === 'mouseMoved' ? 0 : 1, pointerType: 'pen', force: down ? p : 0, tiltX: 10, tiltY: 6 });
  async function stroke(pts, ox, oy, stepMs) {
    await ev('mouseMoved', ox + pts[0].x, oy + pts[0].y, false);
    await ev('mousePressed', ox + pts[0].x, oy + pts[0].y, true);
    for (let i = 1; i < pts.length; i++) { await ev('mouseMoved', ox + pts[i].x, oy + pts[i].y, true, 0.45 + 0.1 * ((i * 7) % 10) / 10); if (stepMs) await sleep(stepMs); }
    const l = pts[pts.length - 1];
    await ev('mouseReleased', ox + l.x, oy + l.y, false);
  }
  // body strokes 150 ms apart, 250 ms before each dot or hamza (a writer who adds marks after the body)
  // r2: rest = uniform rest between strokes in ms (concern 2), else 150 before a body and 250 before a mark
  async function write(strokes, ox, oy, rest) {
    for (let i = 0; i < strokes.length; i++) { if (i) await sleep(rest != null ? rest : strokes[i].mark ? 250 : 150); await stroke(strokes[i].pts, ox, oy, strokes[i].tap ? 10 : 4); }
  }
  return { write };
}

// page probe: pen downs and ups, words set on the line, cues, with page times
export const PROBE_SRC = String.raw`
(() => {
  if (window.__ivp) return; window.__ivp = [];
  const P = window.__ivp, T = () => performance.now();
  document.addEventListener('pointerdown', (e) => P.push({ t: T(), ts: e.timeStamp, k: 'down', pt: e.pointerType }), true);
  document.addEventListener('pointerup', (e) => P.push({ t: T(), ts: e.timeStamp, k: 'up', pt: e.pointerType }), true);
  new MutationObserver((ms) => { const t = T(); for (const m of ms) {
    if (m.type === 'childList') for (const n of m.addedNodes) { if (n.nodeType !== 1) continue; const c = String(n.className || '');
      if (/\bflow-set\b/.test(c)) P.push({ t, k: 'set', word: n.dataset.word || '' });
      if (/\bflow-cue\b/.test(c)) P.push({ t, k: 'cue', cls: c, longer: n.dataset.longer || '' });
      if (/flow-note/.test(c)) P.push({ t, k: 'note', text: n.textContent });
    }
    if (m.type === 'attributes' && m.target.nodeType === 1) { const c = String(m.target.className || ''); if (/\bflow-cue\b/.test(c)) P.push({ t, k: 'cuecls', cls: c }); }
    if (m.type === 'characterData' || (m.type === 'childList' && m.target.nodeType === 1 && /flow-note/.test(String(m.target.className || '')))) P.push({ t, k: 'notetext', text: (m.target.textContent || '').slice(0, 80) });
  } }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'], characterData: true });
})();
`;

export async function lineState(page) {
  return page.evaluate(() => {
    const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const pad = document.querySelector('.inkpad.is-flow');
    const btns = [...document.querySelectorAll('button')].filter((b) => vis(b) && !b.disabled).map((b) => b.innerText.trim()).filter(Boolean);
    const h = [...document.querySelectorAll('h1, h2')].filter(vis).map((e) => e.innerText.trim());
    const text = document.body.innerText;
    if (!pad) return { flow: false, btns, h, text, pad: !!document.querySelector('.inkpad') };
    const r = pad.getBoundingClientRect(); const fl = document.querySelector('.flow-layer');
    const miss = fl.querySelector('.flow-cue.is-miss');
    const cue = fl.querySelector('.flow-cue');
    return { flow: true, x: r.x, y: r.y, W: r.width, H: r.height, fl: { ...fl.dataset }, btns, h, text,
      words: [...document.querySelectorAll('.answer-line .aword')].map((l) => ({ w: l.innerText.trim(), cls: l.className.replace(/\s+/g, ' ').trim() })),
      set: [...fl.querySelectorAll('.flow-set')].map((e) => ({ w: e.dataset.word, skipped: e.classList.contains('is-skipped') })),
      miss: miss ? { left: parseFloat(miss.style.left), width: parseFloat(miss.style.width) } : null,
      cue: cue ? { cls: cue.className, longer: cue.dataset.longer || null } : null,
      note: (document.querySelector('.flow-note') || {}).textContent || '' };
  });
}

export async function clickBtn(page, re) {
  const loc = page.locator('button:visible').filter({ hasText: re });
  const n = await loc.count();
  for (let i = 0; i < n; i++) { const b = loc.nth(i); const t = (await b.innerText().catch(() => '')).trim(); if (re.test(t) && (await b.isEnabled().catch(() => false))) { if (await b.click({ timeout: 3000 }).then(() => true).catch(() => false)) return true; } }
  return false;
}

export async function setSettings(page, app, pause, auto = true) {
  await page.goto(app + '#/settings'); await sleep(1200);
  const on = await page.evaluate((auto) => { const lab = [...document.querySelectorAll('label')].find((l) => /Check words as I write/.test(l.textContent)); const cb = lab && (lab.querySelector('input[type=checkbox]') || document.getElementById(lab.htmlFor)); if (cb && cb.checked !== auto) cb.click(); return cb ? cb.checked : null; }, auto);
  await sleep(300);
  const ok = await clickBtn(page, new RegExp('^' + pause + '$'));
  await sleep(300);
  return { auto: on, pause, ok };
}

export function appendLine(file, obj) { fs.appendFileSync(`${OUTDIR}/${file}`, JSON.stringify(obj) + '\n'); }
export function readLines(file) { const p = `${OUTDIR}/${file}`; return fs.existsSync(p) ? fs.readFileSync(p, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []; }
