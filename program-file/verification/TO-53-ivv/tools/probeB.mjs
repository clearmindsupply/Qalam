// IV&V TO-53 item B: walk every Copy and Trace item course-wide in the app and compare what the screen shows
// (prompt, model card or answer line, highlighted word, pad label) with the item's own data.
// Usage: node probeB.mjs <commit> <w> <h> <shard> <nshards>
import { launch, app, sleep, logTo, OUT, load } from './lib.mjs';
import fs from 'node:fs';
const [commit, W, H, shard, nsh] = process.argv.slice(2);
const dump = JSON.parse(fs.readFileSync(`/root/ivv53-tools/course-${commit === 'df97194' ? 'base' : 'head'}.json`, 'utf8'));
const parts = dump.parts.filter((p) => p.items.some((it) => it.ex.kind === 'write' && ['copy', 'trace'].includes(it.ex.mode)));
const mine = parts.filter((_, i) => i % Number(nsh) === Number(shard));
const file = `B-walk-${commit}-${W}-s${shard}.jsonl`;
const done = new Set(fs.existsSync(`${OUT}/${file}`) ? fs.readFileSync(`${OUT}/${file}`, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)).filter((r) => r.kind === 'part').map((r) => r.id) : []);
const { browser, page } = await launch(Number(W), Number(H));
await page.goto(app(commit) + '#/');
const t0 = Date.now();
for (const p of mine) {
  const id = `${p.lesson}/${p.part}`;
  if (done.has(id)) continue;
  if (Date.now() - t0 > 520e3) { console.log('time limit; resume later'); break; }
  await page.evaluate(() => localStorage.clear());
  await page.goto('about:blank');
  await page.goto(app(commit) + `#/course/${id}`);
  await page.waitForSelector('.runner-main', { timeout: 15000 });
  const seen = await page.evaluate(async (N) => {
    const raf = () => new Promise((r) => requestAnimationFrame(() => r()));
    const out = [];
    for (let i = 0; i < N; i++) {
      const main = document.querySelector('.runner-main');
      if (!main) break;
      const write = document.querySelector('.ex-write');
      const rec = { i, kind: document.querySelector('.ex-intro') ? 'intro' : write ? 'write' : 'other' };
      if (write) {
        rec.title = document.querySelector('.ex-title')?.textContent ?? '';
        rec.sub = document.querySelector('.ex-sub')?.textContent ?? '';
        rec.model = document.querySelector('.model-card')?.textContent ?? null;
        rec.line = [...document.querySelectorAll('.answer-line:not(.answer-measure) .aword')].map((e) => e.textContent.trim());
        rec.current = [...document.querySelectorAll('.answer-line:not(.answer-measure) .aword.is-current')].map((e) => e.textContent.trim());
        rec.aria = (document.querySelector('.inkpad.is-flow') || document.querySelector('.inkpad'))?.getAttribute('aria-label') ?? '';
      }
      out.push(rec);
      // next item
      const bar = document.querySelector('.checkbar');
      const btns = [...(bar?.querySelectorAll('button') ?? [])];
      const b = rec.kind === 'intro' ? bar.querySelector('.btn-primary') : btns.find((x) => x.textContent.trim() === 'Skip');
      if (!b) { rec.stuck = btns.map((x) => x.textContent.trim()); break; }
      b.click();
      for (let f = 0; f < 120; f++) {
        await raf();
        const skipped = [...(document.querySelectorAll('.checkbar .result-title') ?? [])].some((e) => e.textContent.trim() === 'Skipped');
        if (skipped) { [...document.querySelectorAll('.checkbar button')].find((x) => x.textContent.trim() === 'Continue')?.click(); continue; }
        if (document.querySelector('.runner-main') !== main) break;
      }
    }
    return out;
  }, p.items.length);
  // compare
  const bad = [];
  let n = 0;
  p.items.forEach((it, i) => {
    const ex = it.ex;
    if (ex.kind !== 'write' || !['copy', 'trace'].includes(ex.mode)) return;
    n++;
    const s = seen[i];
    const T = ex.mode === 'copy' ? 'Copy' : 'Trace';
    const words = ex.text.split(' ');
    const multi = words.length > 1;
    const why = [];
    if (!s || s.kind !== 'write') why.push(`not a write item on screen (${s?.kind})`);
    else {
      if ((ex.title ?? T) !== s.title) why.push(`title ${s.title}`);
      if (s.sub !== ex.prompt) why.push(`prompt shown "${s.sub}"`);
      if (multi) {
        if (s.line.join(' ') !== ex.text) why.push(`line shows "${s.line.join(' ')}"`);
        if (s.current.join(' ') !== words[0]) why.push(`highlight "${s.current.join(' ')}"`);
        if (s.aria !== `Writing pad. ${T} ${words[0]}`) why.push(`label "${s.aria}"`);
      } else {
        if (ex.mode === 'copy' && s.model !== ex.text) why.push(`model card "${s.model}"`);
        if (s.aria !== `Writing pad. ${T} ${ex.text}`) why.push(`label "${s.aria}"`);
      }
    }
    if (why.length) bad.push({ i, mode: ex.mode, text: ex.text, answers: (ex.answers ?? []).map((a) => a.text), prompt: ex.prompt, why });
  });
  logTo(file, { kind: 'part', id, items: p.items.length, seen: seen.length, copyTrace: n, bad });
  if (bad.length) console.log(id, 'mismatches', bad.length, JSON.stringify(bad.map((b) => b.text + ' :: ' + b.why.join('; '))).slice(0, 400));
}
logTo(file, { kind: 'end', errors: page.__errors.slice(0, 5) });
await browser.close();
