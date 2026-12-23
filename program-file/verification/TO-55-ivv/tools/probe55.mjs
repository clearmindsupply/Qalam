// IV&V TO-55 behaviour probe on the built app of f938324 (/tmp/ivv55/dist/index.html, equal to the committed dist).
// Ink: the README hook window.__qalam.skeletonStrokes, called at 3x the pad and scaled back, bodies first, then dots
// and hamzas (pen.mjs, copied from TO-53 IV&V). Usage: node probe55.mjs <w> <h> [step...]; results appended to
// verification/TO-55-ivv/probe-<w>.jsonl; a step with a result on disk is skipped.
import { chromium } from '/home/claude/wt/FLOW/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';
import { INK_SRC, lineInk, padInk, pen } from './pen.mjs';

const OUT = '/home/claude/qalam/program-file/verification/TO-55-ivv';
const APP = process.env.APP ?? 'file:///tmp/ivv55/dist/index.html';
const [W, H, ...only] = process.argv.slice(2);
const FILE = `${OUT}/probe-${W}${process.env.TAG ?? ''}.jsonl`;
const done = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)).filter((r) => r.ok !== undefined).map((r) => r.step) : [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const load = () => fs.readFileSync('/proc/loadavg', 'utf8').split(' ').slice(0, 3).join(' ');
const log = (o) => fs.appendFileSync(FILE, JSON.stringify({ t: new Date().toISOString(), load: load(), size: `${W}x${H}`, ...o }) + '\n');
const strip = (s) => (s || '').replace(/[\u064B-\u065F\u0670]/g, '').trim();
const AT = '2026-12-01T00:00:00.000Z';
const ymd = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required', '--no-first-run'] });
const context = await browser.newContext({ viewport: { width: Number(W), height: Number(H) }, deviceScaleFactor: 1 });
await context.route('https://api.anthropic.com/**', (r) => r.fulfill({ status: 401, body: '{}' }));
await context.route(/^https?:\/\//, (r) => r.abort());
await context.addInitScript(() => {
  // A silent speech engine that ends each utterance after a short time (as TO-53 IV&V's lib.mjs).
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
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));

async function ready() {
  await page.waitForFunction(() => '__qalam' in window && document.fonts.status === 'loaded', null, { timeout: 20000 });
}
/** Fresh storage holding `store`, then the route. */
async function fresh(route, store = {}) {
  await page.goto(APP + '#/');
  await ready();
  await page.evaluate((s) => { localStorage.clear(); for (const [k, v] of Object.entries(s)) localStorage.setItem(k, JSON.stringify(v)); }, store);
  await page.goto('about:blank');
  await page.goto(APP + '#/' + route);
  await ready();
  await sleep(300);
}
const stored = (k) => page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? 'null'), k);
const bar = () => page.locator('.checkbar');
const isDone = async () => (await page.locator('.done').count()) > 0;
/** One Skip; a listening item's Skipped step is read and passed with Continue. */
async function skipOne() {
  const sub = (await page.locator('.ex-sub').first().textContent().catch(() => '')) ?? '';
  await bar().getByRole('button', { name: 'Skip', exact: true }).first().click();
  await sleep(200);
  if (await bar().locator('.result-title', { hasText: /^Skipped$/ }).count()) {
    const r = { sub, ar: (await page.locator('.reveal-ar').textContent().catch(() => '')) ?? '', en: (await page.locator('.reveal-en').textContent().catch(() => '')) ?? '' };
    await bar().getByRole('button', { name: 'Continue', exact: true }).click();
    await sleep(150);
    return { listening: true, ...r };
  }
  return { listening: false, sub };
}
async function skipToEnd(max = 80) {
  const steps = [];
  for (let g = 0; g < max && !(await isDone()); g++) {
    if (await page.locator('.ex-intro').count()) { await page.locator('.checkbar .btn-primary').click(); await sleep(150); continue; }
    steps.push(await skipOne());
  }
  return steps;
}
const summary = () => page.evaluate(() => ({
  heading: document.querySelector('.done h1, .done h2, .done-title')?.textContent?.trim() ?? '',
  word: document.querySelectorAll('.done-word').length,
  note: document.querySelector('.done-note')?.textContent?.trim() ?? '',
  xp: document.querySelector('.tile-stat.is-xp .sr-only')?.textContent?.trim() ?? null,
}));
async function shot(name) { await page.screenshot({ path: `${OUT}/${name}-${W}.jpg`, type: 'jpeg', quality: 45 }); return `${name}-${W}.jpg`; }
const words = () => page.evaluate(() => [...document.querySelectorAll('.answer-line:not(.answer-measure) .aword')].map((e) => ({ t: e.textContent.trim(), set: e.classList.contains('is-set'), cur: e.classList.contains('is-current') })));
async function waitSet(n, ms = 10000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { if ((await words()).filter((x) => x.set).length >= n) return true; await sleep(100); } return false; }
const geom = () => page.evaluate(() => { const pad = document.querySelector('.inkpad.is-flow'); const r = pad.getBoundingClientRect(); return { x: r.x, y: r.y, fl: { ...document.querySelector('.flow-layer').dataset } }; });
/** Write a sentence on the line with the pen, word by word, each set before the next; then wait for the bar. */
async function writeSentence(text) {
  await page.evaluate(INK_SRC);
  const P = await pen(page);
  const ws = text.split(' ');
  for (let j = 0; j < ws.length; j++) {
    const g = await geom();
    const ink = await lineInk(page, ws[j], { rightLocal: Number(g.fl.nextRight), k: 1 });
    await P.write(ink.strokes, g.x, g.y);
    if (!(await waitSet(j + 1))) return { ok: false, at: ws[j], words: await words() };
    await sleep(350);
  }
  await page.waitForFunction(() => document.querySelector('.checkbar')?.getAttribute('data-state') === 'correct' || document.querySelector('.checkbar')?.getAttribute('data-state') === 'wrong', null, { timeout: 15000 }).catch(() => {});
  const state = await bar().getAttribute('data-state');
  return { ok: state === 'correct', state, title: (await bar().locator('.result-title').textContent().catch(() => '')) ?? '', words: await words() };
}
/** Write a letter or word on a single pad with the pen and Check it. */
async function writePad(text) {
  await page.evaluate(INK_SRC);
  const P = await pen(page);
  await sleep(250);
  const ink = await padInk(page, text, { k: 1 });
  await P.write(ink.strokes, ink.pad.x, ink.pad.y);
  await sleep(200);
  await bar().getByRole('button', { name: 'Check', exact: true }).click();
  await page.waitForFunction(() => /^(wrong|correct)$/.test(document.querySelector('.checkbar')?.getAttribute('data-state') ?? ''), null, { timeout: 15000 });
  return { state: await bar().getAttribute('data-state'), title: (await bar().locator('.result-title').textContent().catch(() => '')) ?? '' };
}
async function sentencesBadge() {
  await page.goto(APP + '#/achievements/badges');
  await ready();
  await sleep(400);
  const b = page.getByRole('button', { name: /^Sentences written/ });
  const name = (await b.getAttribute('aria-label').catch(() => null)) ?? (await b.textContent().catch(() => ''));
  await b.click();
  await sleep(300);
  const d = (await page.getByRole('dialog', { name: 'Sentences written' }).textContent().catch(() => '')) ?? '';
  return { name, dialog: d.replace(/\s+/g, ' ').trim() };
}

const ITEMS = {
  'ab-u1/written': { 'Trace wāw, w or long u.': 'و', 'Trace yāʾ, y or long i.': 'ي', 'Trace yā, the word said before a name.': 'يا', 'Copy alif, the long a sound.': 'ا', 'Copy wāw, w or long u.': 'و', 'Copy yā, the word said before a name.': 'يا', 'Write yāʾ, y or long i.': 'ي' },
};
const KEYS_AB_U1 = ['write|copy||ا', 'write|copy||و', 'write|copy||يا', 'write|recall||ي', 'write|trace||و', 'write|trace||ي', 'write|trace||يا'];
const QUIET = { v: 1, days: {}, keep: { items: 0, right: 0, words: 0, sentences: 0, sessions: 0, bestCombo: 0, seen: [] }, backfill: 0, streakShown: ymd(), levelShown: 50 };

const STEPS = {
  // A Trace-first Write part of a lesson (one of the 38 TO-53 reordered), every item skipped.
  async skipSentenceWrite() {
    await fresh('course/ak1-c1/written', { 'qalam.badges.v1': { v: 1, earned: {}, seen: '' } });
    const first = (await page.locator('.ex-sub').first().textContent()) ?? '';
    const steps = await skipToEnd();
    const s = await summary();
    const rec = (await stored('qalam.course.v1'))?.['ak1-c1']?.written ?? null;
    const sb = await sentencesBadge();
    const ok = first.startsWith('Trace') && steps.length >= 9 && steps.every((x) => !x.listening) && s.word === 0 && /Every item was skipped/.test(s.note) && rec && Array.isArray(rec.wrote) && rec.wrote.length === 0 && /0 of 10 sentences/.test(sb.name);
    return { ok, first, skipped: steps.length, listening: steps.filter((x) => x.listening).length, summary: s, record: rec, sentencesBadge: sb };
  },
  // Letters and sounds unit 1 Write (starts with a Trace), every item skipped: no letters badge.
  async skipLettersWrite() {
    await fresh('course/ab-u1/written', { 'qalam.badges.v1': { v: 1, earned: { perfect: { tier: 1, at: [AT] } }, seen: '' }, 'qalam.stats.v1': QUIET });
    const first = (await page.locator('.ex-sub').first().textContent()) ?? '';
    const steps = await skipToEnd();
    const s = await summary();
    await page.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
    await sleep(800);
    const celebrate = await page.locator('.celebrate').count();
    const rec = (await stored('qalam.course.v1'))?.['ab-u1']?.written ?? null;
    const badge = (await stored('qalam.badges.v1'))?.earned?.['letters-ab-u1'] ?? null;
    const ok = first.startsWith('Trace') && celebrate === 0 && badge === null && rec?.wrote?.length === 0 && s.word === 0;
    return { ok, first, skipped: steps.length, listening: steps.filter((x) => x.listening).length, summary: s, celebrate, record: rec, badge };
  },
  // The same part written with the pen: every item counted, the letters badge.
  async penLettersWrite() {
    await fresh('course/ab-u1/written', { 'qalam.badges.v1': { v: 1, earned: { perfect: { tier: 1, at: [AT] } }, seen: '' }, 'qalam.stats.v1': QUIET });
    const results = [];
    for (let g = 0; g < 20 && !(await isDone()); g++) {
      if (await page.locator('.ex-intro').count()) { await page.locator('.checkbar .btn-primary').click(); continue; }
      const sub = (await page.locator('.ex-write .ex-sub').textContent())?.trim() ?? '';
      const text = ITEMS['ab-u1/written'][sub];
      const r = await writePad(text);
      results.push({ sub, text, ...r });
      await bar().getByRole('button', { name: 'Continue' }).click();
      await sleep(300);
    }
    const s = await summary();
    await page.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
    const dialog = page.getByRole('dialog', { name: 'Letters ا و ي' });
    const shown = await dialog.waitFor({ timeout: 6000 }).then(() => true).catch(() => false);
    const text = shown ? ((await dialog.textContent()) ?? '').replace(/\s+/g, ' ').trim() : '';
    const sh = shown ? await shot('pen-letters-badge') : null;
    const rec = (await stored('qalam.course.v1'))?.['ab-u1']?.written ?? null;
    const badge = (await stored('qalam.badges.v1'))?.earned?.['letters-ab-u1'] ?? null;
    const allRight = results.length === 7 && results.every((r) => r.state === 'correct');
    const ok = allRight && shown && /You wrote every letter in this group/.test(text) && JSON.stringify(rec?.wrote) === JSON.stringify(KEYS_AB_U1) && !!badge;
    return { ok, results, summary: s, dialog: text, record: rec, badge, shot: sh };
  },
  // A reordered sentence Write part: the Trace (place 0 now, place 1 before TO-53) and the Copy أنا أمريكية written
  // with the pen, the rest skipped. The record must name exactly those two items by key, and Sentences written 2.
  async penSentenceWrite() {
    await fresh('course/ak1-c1/written', { 'qalam.badges.v1': { v: 1, earned: {}, seen: '' }, 'qalam.stats.v1': QUIET });
    const want = { 'هي مصرية': 'write|trace||هي مصرية', 'أنا أمريكية': 'write|copy||أنا أمريكية' };
    const byPrompt = (sub) => (sub.startsWith('Trace “She is Egyptian.”') ? 'هي مصرية' : sub.startsWith('Copy “I\'m American.') ? 'أنا أمريكية' : '');
    const written = [];
    const skipped = [];
    for (let g = 0; g < 20 && !(await isDone()); g++) {
      const sub = (await page.locator('.ex-sub').first().textContent())?.trim() ?? '';
      const text = byPrompt(sub);
      if (want[text] && !written.some((w) => w.text === text)) {
        const r = await writeSentence(text);
        written.push({ text, sub, ...r });
        await bar().getByRole('button', { name: 'Continue' }).click().catch(() => {});
        await sleep(300);
      } else skipped.push({ sub, ...(await skipOne()) });
    }
    const s = await summary();
    const rec = (await stored('qalam.course.v1'))?.['ak1-c1']?.written ?? null;
    const sb = await sentencesBadge();
    const ok = written.length === 2 && written.every((w) => w.ok) && JSON.stringify(rec?.wrote) === JSON.stringify(Object.values(want).sort()) && /2 of 10 sentences/.test(sb.name);
    return { ok, written, skipped: skipped.length, summary: s, record: rec, sentencesBadge: sb };
  },
  // Keep writing: every item skipped (dictations through their Skipped step) is 0 written; one pen item is 1 written.
  async keepWriting() {
    await fresh('practice', { 'qalam.course.v1': { 'm1-l1': { written: { best: 1, total: 7, at: AT }, words: { best: 1, total: 1, at: AT }, drag: { best: 1, total: 1, at: AT }, listen: { best: 1, total: 1, at: AT }, together: { best: 1, total: 1, at: AT } }, 'm1-l2': { written: { best: 1, total: 6, at: AT } } }, 'qalam.stats.v1': QUIET });
    await page.locator('.keep-card').getByRole('button', { name: 'Keep writing' }).click();
    await sleep(500);
    const steps = [];
    for (let i = 0; i < 16; i++) {
      if (await page.locator('.ex-intro').count()) { await page.getByRole('button', { name: 'Write it' }).click(); await sleep(200); }
      const kind = await page.locator('main.runner-main').getAttribute('data-kind');
      const st = await skipOne();
      steps.push({ kind, ...st });
    }
    const dict = steps.filter((x) => x.listening);
    const dictShot = null;
    await page.getByRole('button', { name: 'Finish' }).click();
    await sleep(500);
    const s0 = await summary();
    const k0 = (await stored('qalam.stats.v1')).keep;
    await page.getByRole('button', { name: 'Keep going' }).click();
    await sleep(500);
    let wrote = null;
    for (let g = 0; g < 30 && !wrote; g++) {
      if (await page.locator('.ex-intro').count()) { await page.getByRole('button', { name: 'Write it' }).click(); await sleep(200); }
      const text = strip((await page.locator('main.runner-main').getAttribute('data-text')) ?? '');
      if ((await page.locator('.answer-line').count()) || text.includes(' ')) { await skipOne(); continue; }
      const r = await writePad(text);
      await bar().getByRole('button', { name: 'Continue' }).click();
      await sleep(300);
      if (r.state === 'correct') wrote = { text, ...r };
      else wrote = { text, ...r, failed: true };
    }
    await page.getByRole('button', { name: 'Finish' }).click();
    await sleep(500);
    const s1 = await summary();
    const k1 = (await stored('qalam.stats.v1')).keep;
    const ok = dict.length > 0 && /Keep writing: 0 written/.test(s0.heading) && s0.word === 0 && k0.items === 0 && !!wrote && !wrote.failed && /Keep writing: 1 written/.test(s1.heading) && k1.items === 1;
    return { ok, skipped: steps.length, dictationsSkipped: dict.length, kinds: steps.map((x) => `${x.kind}${x.listening ? '*' : ''}`).join(' '), dictSample: dict[0] ?? null, first: { summary: s0, keep: k0 }, wrote, second: { summary: s1, keep: k1 } };
  },
  // Today: every item skipped (cards passed, dictations through their Skipped step) is not done; the card keeps Today.
  async todaySkipAll() {
    const whole = (parts) => Object.fromEntries(parts.map((p) => [p, { best: 1, total: 1, at: AT }]));
    await fresh('', { 'qalam.course.v1': { 'm1-l1': whole(['words', 'written', 'drag', 'listen', 'together', 'compose']), 'm1-l2': whole(['words', 'written', 'drag', 'listen', 'together', 'compose']) }, 'qalam.stats.v1': QUIET });
    const what0 = (await page.locator('.today-what').textContent())?.trim() ?? '';
    await page.getByRole('button', { name: 'Start today', exact: true }).click();
    await sleep(400);
    const count0 = (await page.locator('.runner-count').textContent())?.trim();
    const steps = await skipToEnd();
    const s = await summary();
    const sh = await shot('today-skipped-summary');
    await page.locator('.done-foot').getByRole('button', { name: 'Back to the course' }).click();
    await sleep(800);
    const card = { cls: (await page.locator('.today-card').getAttribute('class')) ?? '', label: (await page.locator('.today-label').textContent())?.trim(), what: (await page.locator('.today-what').textContent())?.trim(), start: await page.getByRole('button', { name: 'Start today', exact: true }).count() };
    await page.reload();
    await ready();
    await sleep(400);
    const afterReload = { start: await page.getByRole('button', { name: 'Start today', exact: true }).count(), label: (await page.locator('.today-label').textContent())?.trim() };
    const ok = steps.filter((x) => x.listening).length > 0 && s.heading === 'Today: every item skipped' && s.word === 0 && !/is-done/.test(card.cls) && card.label === 'Today' && card.what === what0 && card.start === 1 && afterReload.start === 1;
    return { ok, count0, skipped: steps.length, listening: steps.filter((x) => x.listening).length, summary: s, card, afterReload, what0, shot: sh };
  },
  // Show me on أنا (ak1-c1 Write, Copy أنا أمريكية): the alif is drawn first, its hamza after it, the dot last.
  async showMeAna() {
    await fresh('course/ak1-c1/written');
    const visited = [];
    for (let g = 0; g < 10; g++) {
      const s0 = (await page.locator('.ex-sub').first().textContent())?.trim() ?? '';
      visited.push(s0.slice(0, 30));
      if (s0.startsWith('Copy “I\'m American.')) break;
      await skipOne();
    }
    const sub = (await page.locator('.ex-sub').first().textContent())?.trim();
    await page.getByRole('button', { name: /^Show me/ }).waitFor();
    await sleep(500);
    const parts = await page.evaluate(() => new Promise((resolve) => {
      const cv = document.querySelectorAll('.pad > canvas')[3];
      const ctx = cv.getContext('2d');
      const Wc = cv.width, Hc = cv.height;
      const first = new Int32Array(Wc * Hc).fill(-1);
      let now = new Uint8Array(Wc * Hc), frame = 0, started = false, ended = 0;
      const btn = [...document.querySelectorAll('.pad-tools button')].find((b) => /Show me/.test(b.textContent ?? ''));
      const step = () => {
        const d = ctx.getImageData(0, 0, Wc, Hc).data;
        now = new Uint8Array(Wc * Hc);
        for (let i = 0; i < Wc * Hc; i++) if (d[i * 4 + 3] > 60 && d[i * 4] < 120) { now[i] = 1; if (first[i] < 0) first[i] = frame; started = true; }
        frame++;
        if (started && !btn.disabled) ended++;
        if (ended > 2 || frame > 1500) return fin();
        requestAnimationFrame(step);
      };
      const fin = () => {
        const seen = new Uint8Array(Wc * Hc); const out = [];
        for (let i = 0; i < Wc * Hc; i++) {
          if (!now[i] || seen[i]) continue;
          const st = [i]; seen[i] = 1; let x0 = Wc, x1 = 0, y0 = Hc, y1 = 0, area = 0, f = Infinity, l = 0;
          while (st.length) { const j = st.pop(); const x = j % Wc, y = (j / Wc) | 0; area++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); f = Math.min(f, first[j]); l = Math.max(l, first[j]);
            for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= Wc || yy >= Hc) continue; const k = yy * Wc + xx; if (now[k] && !seen[k]) { seen[k] = 1; st.push(k); } } }
          if (area > 3) out.push({ box: { x0, x1, y0, y1 }, area, first: f, last: l });
        }
        out.sort((a, b) => a.first - b.first || b.box.x1 - a.box.x1);
        resolve({ frames: frame, parts: out });
      };
      btn.click();
      requestAnimationFrame(step);
    }));
    const p = parts.parts;
    const alif = p[0], hamza = p[1];
    const ok = p.length >= 3 && alif.box.y1 - alif.box.y0 > 1.6 * (alif.box.x1 - alif.box.x0) && hamza.box.y1 <= alif.box.y0 + 2 && hamza.first >= alif.last;
    const sh = await shot('showme-ana');
    return { ok: ok && sub.startsWith('Copy “I\'m American.'), sub, visited, frames: parts.frames, parts: p.slice(0, 6), shot: sh };
  },
  // A skipped dictation shows its sentence and meaning before Continue, then moves on.
  async skippedDictation() {
    await fresh('course/ak1-c1/listen');
    const sub0 = (await page.locator('.ex-sub').first().textContent())?.trim();
    const text0 = 'أنا طالب مصري';
    await bar().getByRole('button', { name: 'Skip', exact: true }).first().click();
    await sleep(300);
    const r = {
      title: (await bar().locator('.result-title').textContent().catch(() => ''))?.trim(),
      ar: (await page.locator('.reveal-ar').textContent().catch(() => ''))?.trim(),
      en: (await page.locator('.reveal-en').textContent().catch(() => ''))?.trim(),
      sameItem: ((await page.locator('.ex-sub').first().textContent())?.trim() ?? '') === sub0,
      continueBtn: await bar().getByRole('button', { name: 'Continue', exact: true }).count(),
      count: (await page.locator('.runner-count').textContent())?.trim(),
    };
    const sh = await shot('skipped-dictation');
    const main0 = await page.locator('.runner-main').elementHandle();
    await bar().getByRole('button', { name: 'Continue', exact: true }).click();
    await sleep(1500);
    const replaced = await main0.evaluate((el) => !el.isConnected);
    const spoken = await page.evaluate(() => window.__spoken.slice(-2));
    const pad1 = (await page.locator('.inkpad.is-flow, .inkpad').first().getAttribute('aria-label').catch(() => '')) ?? '';
    const text1 = { count: (await page.locator('.runner-count').textContent())?.trim(), reveal: await page.locator('.reveal-ar').count(), pad: pad1, replaced, spoken };
    const ok = r.title === 'Skipped' && strip(r.ar) === text0 && !!r.en && r.sameItem && r.continueBtn === 1 && text1.reveal === 0 && replaced && strip(spoken.at(-1)) === 'أسكن في شيكاغو';
    return { ok, sub0, text0, ...r, next: text1, shot: sh };
  },
};

for (const [name, fn] of Object.entries(STEPS)) {
  if (only.length && !only.includes(name)) continue;
  if (done.includes(name)) { console.log(name, 'on disk, skipped'); continue; }
  const t0 = Date.now();
  try {
    const r = await fn();
    log({ step: name, ms: Date.now() - t0, ...r, errors: errors.splice(0) });
    console.log(name, r.ok ? 'OK' : 'NOT OK', JSON.stringify(r).slice(0, 400));
  } catch (e) {
    log({ step: name, error: String(e).slice(0, 400), errors: errors.splice(0) });
    console.log(name, 'ERROR', String(e).slice(0, 300));
  }
}
await browser.close();
