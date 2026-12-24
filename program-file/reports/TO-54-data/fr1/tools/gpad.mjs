// IV&V TO-54 item G: a New words part's pads. For each part: open it from home (hash change, timed in the page to the
// first card's Write it button), then per pad: Write it (timed to the pad on screen), write the word at once with the
// IV&V ink, Check (timed to Continue or Try again), and read the pad gate's log entry: "late" for "models" with 0 built
// is a check graded before the gate was ready. Usage: node gpad.mjs <head|base> <WxH> <perPart> <out.jsonl> <route>...
import { launch, penOf, clickBtn, appendLine, readLines, load, sleep } from './lib.mjs';
import { INK_SRC } from './ink.mjs';
const [appArg, size, perS, out, ...routes] = process.argv.slice(2);
const APP = 'file://' + (appArg === 'head' ? '/tmp/to54/hfinal/index.html' : appArg === 'base' ? '/tmp/to54/base/index.html' : appArg);
const [w, h] = size.split('x').map(Number);
const per = Number(perS);
const doneR = new Set(readLines(out).filter((r) => r.kind === 'part').map((r) => r.route));
const { browser, page } = await launch({ w, h });
// the ink is made in a second context (its own renderer), so making it takes no time from the measured page
const ictx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
const ipage = await ictx.newPage();
await ipage.goto('file:///tmp/to54/hfinal/index.html#/course/ak2-l1/words-1'); await sleep(1500);
await ipage.locator('button:visible', { hasText: /^Write it/ }).first().click(); await sleep(800);
const PAD = await ipage.evaluate(() => { const e = [...document.querySelectorAll('.inkpad')].find((x) => !x.classList.contains('is-flow') && x.getBoundingClientRect().width > 0); const r = e.getBoundingClientRect(); return { W: r.width, H: r.height }; });
await ipage.evaluate(INK_SRC);
appendLine(out, { kind: 'run', app: appArg, size, pad: PAD, at: load() });
await page.goto(APP + '#/'); await sleep(1500);
const P = await penOf(page);
const KS = [1, 0.7, 1.3];
let n = 0;
for (const route of routes) {
  if (doneR.has(route)) continue;
  await page.evaluate(() => { location.hash = '#/'; }); await sleep(800);
  // open the part and time it to the first Write it button, in the page
  const openMs = await page.evaluate(async (r) => {
    const vis = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
    const t0 = performance.now(); location.hash = r;
    while (performance.now() - t0 < 8000) { if ([...document.querySelectorAll('button')].some((b) => vis(b) && /^Write it/.test(b.innerText.trim()))) return Math.round(performance.now() - t0); await new Promise((q) => requestAnimationFrame(q)); }
    return null;
  }, route.replace(/^#/, ''));
  const tOpen = Date.now();
  const rec = { kind: 'part', route, openMs, pads: [], at: load() };
  for (let j = 0; j < per; j++) {
    for (let g = 0; g < 4; g++) { const has = await page.evaluate(() => [...document.querySelectorAll('button')].some((b) => b.getBoundingClientRect().width && /^Write it/.test(b.innerText.trim()))); if (has) break; await clickBtn(page, /^Continue$/); await sleep(500); }
    const word = await page.evaluate(() => { const lines = document.body.innerText.split('\n').map((x) => x.trim()).filter(Boolean); const i = lines.findIndex((x) => /^New word \d+ of \d+$/.test(x)); return i >= 0 ? lines.slice(i + 1).find((x) => /^[\u0600-\u06FF\s]+$/.test(x)) : null; });
    const k = KS[n % 3];
    const ink = word ? await ipage.evaluate(([wd, W, H, k, s]) => window.__ivv.pad(wd, W, H, k, s), [word, PAD.W, PAD.H, k, n + 5]) : null;
    const tw = Date.now() - tOpen;
    const padMs = await page.evaluate(async () => {
      const vis = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
      const b = [...document.querySelectorAll('button')].find((x) => vis(x) && /^Write it/.test(x.innerText.trim()));
      if (!b) return null; const t0 = performance.now(); b.click();
      while (performance.now() - t0 < 4000) { if ([...document.querySelectorAll('.inkpad')].some((e) => !e.classList.contains('is-flow') && vis(e))) return Math.round(performance.now() - t0); await new Promise((q) => requestAnimationFrame(q)); }
      return null;
    });
    if (padMs === null || !word) { rec.pads.push({ j, word, skipped: 'no pad' }); await clickBtn(page, /^Skip$/); await sleep(500); continue; }
    const pad = await page.evaluate(() => { const e = [...document.querySelectorAll('.inkpad')].find((x) => !x.classList.contains('is-flow') && x.getBoundingClientRect().width > 0); const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, W: r.width, H: r.height }; });
    if (Math.abs(pad.W - PAD.W) > 1 || Math.abs(pad.H - PAD.H) > 1) rec.padSizeDiffers = { pad, PAD };
    await sleep(100);
    await P.write(ink.strokes, pad.x, pad.y);
    const sinceOpen = Date.now() - tOpen;
    const r = await page.evaluate(async () => {
      const vis = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
      const b = [...document.querySelectorAll('button')].filter(vis).find((x) => /^Check$/.test(x.innerText.trim()) && !x.disabled);
      if (!b) return { dt: null };
      const log = window.__qalam.padGateLog; const before = log.length;
      const t0 = performance.now(); b.click();
      const done = () => [...document.querySelectorAll('button')].filter(vis).some((x) => /^(Continue|Try again|Show answer)$/.test(x.innerText.trim()));
      while (!done() && performance.now() - t0 < 8000) await new Promise((q) => requestAnimationFrame(q));
      const dt = Math.round(performance.now() - t0);
      await new Promise((q) => setTimeout(q, 600));
      const g = log.length > before ? log[log.length - 1] : null;
      const right = [...document.querySelectorAll('button')].filter(vis).some((x) => /^Continue$/.test(x.innerText.trim()));
      const models = document.querySelector('.ex-write') ? { state: document.querySelector('.ex-write').dataset.models || null } : null;
      return { dt, right, models, gate: g ? { outcome: g.outcome, late: g.late, built: g.built, waitMs: Math.round(g.waitMs) } : null };
    });
    n++;
    rec.pads.push({ j, word, k, ink: ink.report.synth.length || ink.report.borrowed.length ? 'repaired-missing' : 'ok', writeItAtMs: tw, sinceOpenMs: sinceOpen, padMs, checkToGradeMs: r.dt, right: r.right, gate: r.gate, models: r.models, beforeReady: !!(r.gate && r.gate.outcome === 'late' && r.gate.late === 'models' && r.gate.built === 0) });
    if (r.right) await clickBtn(page, /^Continue$/);
    else { await clickBtn(page, /^Try again$/); await sleep(300); await clickBtn(page, /^Skip$/); await sleep(300); await clickBtn(page, /^Continue$/); }
    await sleep(450);
  }
  rec.end = load();
  appendLine(out, rec);
}
appendLine(out, { kind: 'end', at: load(), errs: page.__errs.slice(0, 5) });
await browser.close();
