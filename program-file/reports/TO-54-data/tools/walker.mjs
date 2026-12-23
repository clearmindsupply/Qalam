// Walk one course part as a learner without pen ink (the ink tool is missing): pen items are looked at and skipped,
// tap items are answered from what the learner has seen. Usage: node walker.mjs <WxH> <route> <tag> [wrongAt csv] [profile]
import { launch, shot, save, uptime, APP, OUT, logLine, strip } from './lib.mjs';
import fs from 'node:fs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const KNOW = '/tmp/s51/know.json';
export const know = fs.existsSync(KNOW) ? JSON.parse(fs.readFileSync(KNOW, 'utf8')) : { meaning: {}, en2ar: {}, ar2en: {} };
const saveKnow = () => fs.writeFileSync(KNOW, JSON.stringify(know, null, 1));
Object.assign(know.meaning, { 'ا': 'long a', 'و': 'w or long u', 'ي': 'y or long i', 'ب': 'b', 'ت': 't', 'ث': 'th as in think' });

export async function state(page) {
  return page.evaluate(() => {
    const vis = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
    const q = (s) => [...document.querySelectorAll(s)].filter(vis);
    const btns = q('button').map((b) => ({ t: (b.innerText || '').trim().replace(/\s+/g, ' '), a: b.getAttribute('aria-label') || '', d: b.disabled }));
    const counter = ((document.body.innerText.match(/^\s*(\d+)\/(\d+)\s*$/m) || [])[0] || '').trim();
    const h = q('.ex-body h2, .ex-body h1, main h1, main h2, h1, h2').map((e) => e.innerText.trim()).slice(0, 3);
    const flow = q('.inkpad.is-flow')[0];
    const pad = q('.inkpad').filter((e) => !e.classList.contains('is-flow') && !e.classList.contains('free-pad'))[0];
    const free = q('.inkpad.free-pad')[0];
    return {
      hash: location.hash, counter, h, text: document.body.innerText, btns,
      flow: flow ? { aria: flow.getAttribute('aria-label') } : null,
      pad: pad ? { aria: pad.getAttribute('aria-label') } : null,
      free: !!free,
      sub: (q('.ex-sub')[0] || {}).innerText || '',
      answerLine: q('.answer-line .aword').map((li) => li.innerText.trim()),
      match: q('.match-card').map((e) => ({ t: e.innerText.trim(), cls: e.className, ar: e.classList.contains('tile-ar'), id: e.dataset.dragId })),
      letters: q('.bank .tile-letter').map((e) => ({ t: e.innerText.trim(), id: e.dataset.dragId })),
      bank: q('.bank .tile:not(.tile-letter), .word-bank .tile, .wordbank .tile').map((e) => ({ t: e.innerText.trim(), id: e.dataset.dragId, ar: e.classList.contains('tile-ar') })),
      slots: q('.slot').length,
      options: q('.choose-opt').map((e) => (e.querySelector('.choose-text') || e).innerText.trim()),
      promptAr: (q('.choose-prompt-ar, .wb-prompt [lang=ar], .prompt [lang=ar]')[0] || {}).innerText || '',
    };
  });
}
export const hasBtn = (st, re) => st.btns.find((b) => !b.d && (re.test(b.t) || re.test(b.a)));
export async function click(page, re) {
  const loc = page.locator('button:visible').filter({ hasText: re });
  const n = await loc.count();
  for (let i = 0; i < n; i++) { const b = loc.nth(i); const t = (await b.innerText().catch(() => '')).trim(); if (re.test(t) && (await b.isEnabled().catch(() => false))) { const ok = await b.click({ timeout: 4000 }).then(() => true).catch(() => false); if (ok) return true; } }
  return false;
}
export async function timeCheck(page) {
  return page.evaluate(async () => {
    const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const b = [...document.querySelectorAll('button')].filter(vis).find((x) => /^Check( word)?$/.test(x.innerText.trim()) && !x.disabled);
    if (!b) return { dt: null, text: 'no check button' };
    const t0 = performance.now(); b.click();
    const done = () => [...document.querySelectorAll('button')].filter(vis).some((x) => /^(Continue|Try again|Show answer)$/.test(x.innerText.trim()));
    while (!done() && performance.now() - t0 < 8000) await new Promise((r) => requestAnimationFrame(r));
    return { dt: Math.round(performance.now() - t0) };
  });
}
const barText = (st) => st.text.split(/\n(?:Skip|Check|Show me( this word)?)\n/).pop().replace(/\s+/g, ' ').trim().slice(0, 500);

export async function walkPart(page, { tag, maxSteps = 150, wrongAt = new Set(), logFile = null, deadline = Date.now() + 8.5 * 60e3, shots = true, penHandler = null } = {}) {
  let i = 0, item = 0, lastKey = '', same = 0, spokenSince = [];
  const events = [];
  const L = (o) => { const e = { tag, i, item, ...o }; events.push(e); if (logFile) logLine(logFile, e); return e; };
  const S = async (name) => (shots ? shot(page, `${tag}-${String(i).padStart(3, '0')}-${name}`) : null);
  while (i++ < maxSteps && Date.now() < deadline) {
    await sleep(450);
    const st = await state(page);
    const sp = await page.evaluate(() => window.__spoken.splice(0));
    spokenSince.push(...sp);
    const said = () => spokenSince.filter((x) => x.text).map((x) => x.text);
    const key = st.counter + '|' + st.h.join('/') + '|' + (st.flow?.aria || st.pad?.aria || '') + '|' + st.btns.map((b) => b.t).join(',');
    if (key === lastKey) same++; else { same = 0; lastKey = key; }
    if (same > 5) { L({ kind: 'stuck', key, text: st.text.slice(0, 400) }); await S('stuck'); break; }
    const isFeedback = hasBtn(st, /^(Continue|Try again|Show answer)$/) && !hasBtn(st, /^Check( word)?$/);
    // summary / end of part
    if (!st.flow && !st.pad && !st.free && !isFeedback && !st.options.length && !st.match.length && !st.letters.length && !st.bank.length && !/New word \d+ of/.test(st.text)) {
      await shot(page, `${tag}-summary`);
      L({ kind: 'summary', hash: st.hash, text: st.text.slice(0, 900), btns: st.btns.map((b) => b.t).filter(Boolean), said: said() });
      return { events, st };
    }
    if (isFeedback) {
      const fb = barText(st);
      if (hasBtn(st, /^Try again$/)) {
        // a learner retries once; tap items are retried with the right answer by the handlers, so here only leave it
        L({ kind: 'feedback-try', fb, said: said() });
        await S('feedback-try');
        if (!(await click(page, /^Show answer$/))) await click(page, /^Continue$/);
        continue;
      }
      if (hasBtn(st, /^Show answer$/) && !hasBtn(st, /^Continue$/)) { await click(page, /^Show answer$/); L({ kind: 'show-answer', fb }); await sleep(600); await S('shown'); continue; }
      // record what a listen item says it was, for later tap items
      const m = fb.match(/Answer:? ([\u0600-\u06FF][\u0600-\u06FF\s،؟]*?)\s*(?:\([^)]*\))?\s*means “([^”]+)”/);
      if (m) { know.en2ar[m[2].trim()] = strip(m[1]); know.ar2en[strip(m[1])] = m[2].trim(); saveKnow(); }
      if (/badge|Level \d+ of/i.test(fb)) await S('badge');
      L({ kind: 'continue', fb, said: said() });
      await click(page, /^(Continue)$/);
      item++; spokenSince = [];
      continue;
    }
    if (/New word \d+ of \d+/.test(st.text) && hasBtn(st, /^Write it/)) {
      const lines = st.text.split('\n').map((x) => x.trim()).filter(Boolean);
      const k = lines.findIndex((x) => /^New word \d+ of \d+$/.test(x));
      const rest = lines.slice(k + 1, lines.findIndex((x, j) => j > k && /^Write it/.test(x)));
      const word = rest[0];
      const lat = rest.slice(1).filter((x) => !/[\u0600-\u06FF]/.test(x));
      const vow = rest.slice(1).find((x) => /[\u0600-\u06FF]/.test(x));
      const tr = lat[0], mean = lat[1] === 'Example' ? undefined : lat[1];
      if (word && mean) { know.meaning[word] = mean; saveKnow(); }
      await S('card');
      L({ kind: 'card', word, vow, tr, mean, said: said() });
      await click(page, /^Write it/);
      spokenSince = [];
      continue;
    }
    if ((st.pad || st.flow) && penHandler) {
      const r = await penHandler(page, st, { said: said(), S, L, item, i, wrongAt, know });
      if (r) { spokenSince = []; if (r === 'advanced') item++; continue; }
    }
    if (st.pad || st.flow) {
      const aria = (st.pad || st.flow).aria;
      const prompt = st.text.split('\n').map((x) => x.trim()).filter(Boolean).filter((x) => !/^\d+$|XP|^\d+\/\d+$|^Level/.test(x)).slice(0, 3).join(' / ');
      // record copy and trace sentences: the English in the prompt and the Arabic model
      const em = st.text.match(/(?:Copy|Trace|Write)\s+[“"]([^”"]+)[”"]/);
      if (em && st.answerLine.length) { know.en2ar[em[1]] = st.answerLine.join(' '); know.ar2en[st.answerLine.join(' ')] = em[1]; saveKnow(); }
      await S(st.flow ? 'line-open' : 'pad-open');
      await click(page, /^Skip$/);
      await sleep(900);
      const a = await state(page);
      await S('skipped');
      L({ kind: st.flow ? 'line-skipped' : 'pad-skipped', aria, h: st.h[0], prompt, model: st.answerLine.join(' '), said: said(), after: barText(a), afterBtns: a.btns.map((b) => b.t).filter(Boolean) });
      if (hasBtn(a, /^(Continue)$/)) { await click(page, /^Continue$/); item++; spokenSince = []; }
      continue;
    }
    if (st.options.length >= 2) {
      const opts = st.options;
      const lines = st.text.split('\n').map((x) => x.trim()).filter(Boolean);
      const hi = lines.findIndex((x) => x === st.h[0]);
      const shownAr = st.promptAr || lines.slice(hi + 1, hi + 3).find((x) => /[\u0600-\u06FF]/.test(x) && !opts.includes(x));
      const meaningOf = (ar) => know.meaning[strip(ar)] || know.meaning[ar];
      let pick = null, why = '';
      if (shownAr && meaningOf(shownAr)) { pick = opts.find((o) => o === meaningOf(shownAr)); why = 'meaning'; }
      if (!pick) { const heard = said().map(strip); pick = opts.find((o) => heard.includes(strip(o))); if (pick) why = 'heard'; }
      if (!pick) { const head = st.h.join(' ') + ' ' + lines.slice(hi, hi + 3).join(' '); pick = opts.find((o) => /[\u0600-\u06FF]/.test(o) && meaningOf(o) && head.includes(meaningOf(o))); if (pick) why = 'arabic-for'; }
      const wrong = wrongAt.has(item) || !pick;
      const choice = wrong ? opts.find((o) => o !== pick) : pick;
      await page.getByRole('radio', { name: choice, exact: true }).first().click();
      await sleep(200);
      const g = await timeCheck(page);
      await sleep(300);
      const a = await state(page);
      await S('choose-graded');
      if (wrong) { await sleep(1800); await S('choose-graded-late'); }
      const e = L({ kind: 'choose', h: st.h[0], shownAr, opts, pick, why, choice, wrong, gradeMs: g.dt, fb: barText(a), said: said() });
      if (hasBtn(a, /^Try again$/)) {
        await click(page, /^Try again$/); await sleep(600);
        const b = await state(page);
        const good = pick && b.options.includes(pick) ? pick : b.options.find((o) => o !== choice);
        await page.getByRole('radio', { name: good, exact: true }).first().click(); await sleep(200);
        await timeCheck(page); await sleep(300);
        const c = await state(page);
        await S('choose-retry');
        L({ kind: 'choose-retry', good, fb: barText(c), optsNow: b.options });
        if (hasBtn(c, /^Show answer$/)) { await click(page, /^Show answer$/); await sleep(600); }
      }
      continue;
    }
    if (st.match.length >= 2) {
      await S('match-open');
      const res = [];
      let first = true;
      const doneIds = new Set();
      const cnt = (t) => Number((t.match(/(\d+) of \d+ matched/) || [])[1] || 0);
      for (let guard = 0; guard < 12; guard++) {
        const cur = await state(page);
        const open = cur.match.filter((m) => !doneIds.has(m.id) && !/is-matched|is-done|is-gone|is-paired/.test(m.cls));
        const ar = open.filter((m) => m.ar), en = open.filter((m) => !m.ar);
        if (!ar.length || !en.length) break;
        const a = ar[0];
        const want = know.meaning[strip(a.t)] || know.meaning[a.t] || know.ar2en[strip(a.t)];
        const wrongHere = wrongAt.has(item) && first;
        first = false;
        let e = (!wrongHere && en.find((x) => x.t === want)) || en.find((x) => x.t !== want) || en[0];
        await page.locator(`.match-card[data-drag-id="${a.id}"]`).click({ timeout: 3000 }).catch(() => {});
        await sleep(150);
        await page.locator(`.match-card[data-drag-id="${e.id}"]`).click({ timeout: 3000 }).catch(() => {});
        await sleep(800);
        const s2 = await state(page);
        if (cnt(s2.text) > cnt(cur.text) || /All matched/.test(s2.text)) { doneIds.add(a.id); doneIds.add(e.id); }
        res.push({ a: a.t, e: e.t, want, ok: e.t === want, status: s2.text.match(/\d+ of \d+ matched/)?.[0], cls: (s2.match.find((m) => m.id === a.id) || {}).cls });
        if (e.t !== want) { await S('match-wrong'); L({ kind: 'match-wrong', a: a.t, e: e.t, want, text: barText(s2) }); }
        if (hasBtn(s2, /^(Continue|Show answer)$/)) break;
      }
      await S('match-done');
      const a2 = await state(page);
      L({ kind: 'match', res, fb: barText(a2), btns: a2.btns.map((b) => b.t).filter(Boolean), said: said() });
      if (hasBtn(a2, /^Show answer$/) && !hasBtn(a2, /^Continue$/)) await click(page, /^Show answer$/);
      continue;
    }
    if (st.letters.length) {
      const en = (st.h[0].match(/[“"]([^”"]+)[”"]/) || [])[1];
      const word = Object.keys(know.meaning).find((w) => know.meaning[w] === en && w.length === st.slots) || Object.keys(know.meaning).find((w) => know.meaning[w] === en);
      const wrong = wrongAt.has(item) || !word;
      const seq = word ? [...word] : st.letters.map((l) => l.t).slice(0, st.slots);
      if (wrong && seq.length > 1) [seq[0], seq[1]] = [seq[1] === seq[0] ? st.letters.find((l) => l.t !== seq[0]).t : seq[1], seq[0]];
      const used = new Set();
      for (const ch of seq) { const t = st.letters.find((l) => l.t === ch && !used.has(l.id)); if (!t) continue; used.add(t.id); await page.locator(`.tile-letter[data-drag-id="${t.id}"]`).click(); await sleep(250); }
      const line = await page.evaluate(() => document.querySelector('.build-line')?.innerText);
      await S('build-filled');
      const g = await timeCheck(page); await sleep(300);
      const a = await state(page);
      await S('build-graded');
      L({ kind: 'build-word', en, word, seq: seq.join(''), wrong, line, gradeMs: g.dt, fb: barText(a), said: said() });
      if (hasBtn(a, /^Try again$/) && word) {
        await click(page, /^Try again$/); await sleep(600);
        const b = await state(page);
        const used2 = new Set();
        for (const ch of word) { const t = b.letters.find((l) => l.t === ch && !used2.has(l.id)); if (!t) continue; used2.add(t.id); await page.locator(`.tile-letter[data-drag-id="${t.id}"]`).click(); await sleep(250); }
        await timeCheck(page); await sleep(300);
        const c = await state(page); await S('build-retry');
        L({ kind: 'build-retry', fb: barText(c) });
      }
      continue;
    }
    if (st.bank.length) {
      const lines = st.text.split('\n').map((x) => x.trim()).filter(Boolean);
      L({ kind: 'bank-open', h: st.h, sub: st.sub, bank: st.bank.map((b) => b.t), lines: lines.slice(3, 12) });
      await S('bank-open');
      // find the target: English prompt -> Arabic, or Arabic prompt -> English
      const hi = lines.findIndex((x) => x === st.h[0]);
      const promptLine = lines[hi + 1] || '';
      const quoted = promptLine;
      const arLine = /[\u0600-\u06FF]/.test(promptLine) ? promptLine : null;
      const norm = (x) => x.replace(/[.?!]$/, '').trim();
      let target = null;
      if (st.bank[0].ar && !arLine) { const k = Object.keys(know.en2ar).find((e) => norm(e) === norm(promptLine)); if (k) target = know.en2ar[k].split(' '); }
      if (!st.bank[0].ar && arLine) { const v = know.ar2en[strip(arLine)]; if (v) target = norm(v).split(' '); }
      const wrong = wrongAt.has(item) || !target;
      const seq = target ? [...target] : st.bank.map((b) => b.t);
      if (wrong && seq.length > 1) seq.reverse();
      const used = new Set();
      for (const w of seq) { const t = st.bank.find((b) => (b.t === w || strip(b.t) === strip(w) || b.t.replace(/[.?!,]$/, '').toLowerCase() === w.replace(/[.?!,]$/, '').toLowerCase()) && !used.has(b.id)); if (!t) continue; used.add(t.id); await page.locator(`.tile[data-drag-id="${t.id}"]`).first().click(); await sleep(300); }
      await S('bank-filled');
      const g = await timeCheck(page); await sleep(300);
      const a = await state(page);
      await S('bank-graded');
      L({ kind: 'bank', quoted, arLine, target, seq, wrong, gradeMs: g.dt, fb: barText(a), said: said() });
      const fbt = barText(a);
      const am = fbt.match(/Answer:? ([\u0600-\u06FF][\u0600-\u06FF\s،؟]*?)\s*(?:\([^)]*\))?\s*means “([^”]+)”/);
      if (am) { const arA = strip(am[1]).replace(/[؟،]/g, '').trim(), enA = am[2]; know.en2ar[enA] = arA; know.ar2en[arA] = enA; saveKnow(); }
      if (hasBtn(a, /^Try again$/) && am) {
        await click(page, /^Try again$/); await sleep(700);
        const b = await state(page);
        const seq2 = b.bank[0]?.ar ? strip(am[1]).replace(/[؟،]/g, '').trim().split(/\s+/) : norm(am[2]).split(' ');
        const used2 = new Set();
        for (const w of seq2) { const t = b.bank.find((x) => (strip(x.t) === strip(w) || x.t.replace(/[.?!,]$/, '').toLowerCase() === w.replace(/[.?!,]$/, '').toLowerCase()) && !used2.has(x.id)); if (!t) continue; used2.add(t.id); await page.locator(`.tile[data-drag-id="${t.id}"]`).first().click(); await sleep(300); }
        await timeCheck(page); await sleep(400);
        const c = await state(page); await S('bank-retry');
        L({ kind: 'bank-retry', seq2, fb: barText(c) });
      }
      continue;
    }
    if (st.free) {
      L({ kind: 'free', text: st.text.slice(0, 900) });
      await S('compose-open');
      return { events, st, compose: true };
    }
    L({ kind: 'unknown', h: st.h, counter: st.counter, btns: st.btns.map((b) => b.t), text: st.text.slice(0, 600) });
    await S('unknown');
    break;
  }
  return { events };
}

if (process.argv[1].endsWith('walker.mjs')) {
  const [w, h] = process.argv[2].split('x').map(Number);
  const route = process.argv[3], tag = process.argv[4];
  const wrongAt = new Set((process.argv[5] || '').split(',').filter(Boolean).map(Number));
  const profile = process.argv[6] || null;
  const { browser, page } = await launch({ w, h, profile });
  const u0 = uptime();
  await page.goto(APP + route); await page.waitForTimeout(1800);
  const r = await walkPart(page, { tag, wrongAt, logFile: `${tag}.jsonl` });
  const u1 = uptime();
  logLine(`${tag}.jsonl`, { kind: 'run', route, w, h, u0, u1, log: page.__log.slice(0, 30), claude: page.__claude });
  const last = r.events[r.events.length - 1];
  console.log(JSON.stringify(last).slice(0, 1500));
  console.log('events', r.events.length, r.events.map((e) => e.kind).join(','));
  await browser.close();
}
