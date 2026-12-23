// IV&V TO-53 items C and G: walk every Listen and answer item course-wide; open its Hint; count the answer line's
// slots against the Hint's word count; measure the gap between the Hint's Arabic word and its speaker button.
// Usage: node probeC.mjs <commit> <w> <h> <shard> <nshards>
import { launch, app, logTo, OUT } from './lib.mjs';
import fs from 'node:fs';
const [commit, W, H, shard, nsh] = process.argv.slice(2);
const dump = JSON.parse(fs.readFileSync(`/root/ivv53-tools/course-${commit === 'df97194' ? 'base' : 'head'}.json`, 'utf8'));
const parts = dump.parts.filter((p) => p.items.some((it) => it.ex.kind === 'write' && it.ex.hint));
const mine = parts.filter((_, i) => i % Number(nsh) === Number(shard));
const file = `C-walk-${commit}-${W}-s${shard}.jsonl`;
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
  await page.evaluate(() => document.fonts.ready);
  const seen = await page.evaluate(async (N) => {
    const raf = () => new Promise((r) => requestAnimationFrame(() => r()));
    const out = [];
    for (let i = 0; i < N; i++) {
      const main = document.querySelector('.runner-main');
      if (!main) break;
      const rec = { i, sub: document.querySelector('.ex-sub')?.textContent ?? '' };
      const hb = document.querySelector('.hint-btn');
      if (hb) {
        hb.click();
        for (let f = 0; f < 30 && !document.querySelector('.hint-line'); f++) await raf();
        await Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {})));
        await raf();
        const hl = document.querySelector('.hint-line');
        rec.hint = hl?.textContent ?? null;
        rec.slots = document.querySelectorAll('.answer-line:not(.answer-measure) .aword').length;
        const w = hl?.querySelector('bdi[lang="ar"]')?.getBoundingClientRect();
        const b = hl?.querySelector('.icon-btn.speak')?.getBoundingClientRect();
        if (w && b) {
          rec.gap = w.x < b.x ? b.x - (w.x + w.width) : w.x - (b.x + b.width);
          rec.sameLine = Math.abs(w.y + w.height / 2 - (b.y + b.height / 2)) < b.height / 2;
          // the word's ink past its box (canvas measure in the same face and size)
          const el = hl.querySelector('bdi[lang="ar"]');
          const cs = getComputedStyle(el);
          const ctx = document.createElement('canvas').getContext('2d');
          ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
          ctx.direction = 'rtl';
          const m = ctx.measureText(el.textContent ?? '');
          rec.inkOver = Math.max(0, m.actualBoundingBoxLeft - m.width, m.actualBoundingBoxRight);
        }
      }
      out.push(rec);
      const bar = document.querySelector('.checkbar');
      const btns = [...(bar?.querySelectorAll('button') ?? [])];
      const b = document.querySelector('.ex-intro') ? bar.querySelector('.btn-primary') : btns.find((x) => x.textContent.trim() === 'Skip');
      if (!b) { rec.stuck = btns.map((x) => x.textContent.trim()); break; }
      b.click();
      for (let f = 0; f < 120; f++) {
        await raf();
        const skipped = [...document.querySelectorAll('.checkbar .result-title')].some((e) => e.textContent.trim() === 'Skipped');
        if (skipped) { [...document.querySelectorAll('.checkbar button')].find((x) => x.textContent.trim() === 'Continue')?.click(); continue; }
        if (document.querySelector('.runner-main') !== main) break;
      }
    }
    return out;
  }, p.items.length);
  const rows = [];
  p.items.forEach((it, i) => {
    const ex = it.ex;
    if (ex.kind !== 'write' || !ex.hint) return;
    const s = seen[i] ?? {};
    const m = /and (\d+) more words?/.exec(s.hint ?? '');
    const hintWords = s.hint ? 1 + (m ? Number(m[1]) : 0) : null;
    rows.push({ i, prompt: ex.prompt, text: ex.text, answers: (ex.answers ?? []).map((a) => a.text), subOk: s.sub === ex.prompt, hint: s.hint, hintWords, slots: s.slots, model: ex.text.split(' ').length, gap: s.gap, inkOver: s.inkOver, sameLine: s.sameLine });
  });
  logTo(file, { kind: 'part', id, rows });
  const bad = rows.filter((r) => !r.subOk || r.hintWords !== r.slots);
  console.log(id, rows.length, 'items', bad.length, 'slot mismatches', 'min gap', Math.min(...rows.map((r) => r.gap ?? 99)).toFixed(1));
}
logTo(file, { kind: 'end', errors: page.__errors.slice(0, 5) });
await browser.close();
