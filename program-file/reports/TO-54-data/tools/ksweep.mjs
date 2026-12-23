// TO-54 item K, part 2: on each single-word Copy pad of the course that accepts another answer (k-items.json), ink of
// every accepted text with its last letter dropped (the wrong inks R-145 names: سن via سنة on the عام pad), checked
// as the pad checks it: the scorer against each accepted text at the pad's layout, then G1 (window.__qalam.gatePad).
// G1 runs with the lesson scope's models built first, as they are once the item has been open a moment.
// Ink: the README hook at the pad's size with every model part present (pen.mjs __mk), scaled about the layout's centre
// and baseline to k = 0.8, 1.0 and 1.2. Each accepted text's own ink is checked too (it must pass).
// Usage: QALAM_APP=... node ksweep.mjs <WxH> <tag>
import { launch, logLine, uptime } from './lib.mjs';
import { INK_SRC } from './pen.mjs';
import fs from 'node:fs';
const [w, h] = process.argv[2].split('x').map(Number);
const tag = process.argv[3];
const items = JSON.parse(fs.readFileSync(new URL('./k-items.json', import.meta.url))).filter((x) => x.mode === 'copy');
const { browser, page } = await launch({ w, h });
logLine(`${tag}.jsonl`, { kind: 'run', w, h, u0: uptime(), app: process.env.QALAM_APP });
await page.goto('file://' + process.env.QALAM_APP + '#/run/copy');
await page.waitForSelector('.inkpad', { timeout: 10000 });
await new Promise((r) => setTimeout(r, 1500));
await page.evaluate(INK_SRC);
const drop = (t) => [...t].slice(0, -1).join('').replace(/[\u064B-\u0652]+$/, '');
for (const it of items) {
  const inks = [...it.texts.map((t) => ({ ink: t, from: t, kind: 'right' })), ...it.texts.map((t) => ({ ink: drop(t), from: t, kind: 'dropped' })).filter((x) => x.ink.length >= 2 && !it.texts.includes(x.ink))];
  for (const x of inks)
    for (const k of [0.8, 1, 1.2]) {
      const r = await page.evaluate(async ([texts, ink, k]) => {
        const q = window.__qalam;
        const pad = [...document.querySelectorAll('.inkpad')].find((e) => e.getBoundingClientRect().width > 0);
        const R = pad.getBoundingClientRect();
        const own = texts[0];
        const L = q.layoutLine(R.width, R.height, own, q.arabic);
        // G1 as it runs once the lesson's models are built (the pad builds them in idle time as the item opens).
        q.wordModels(q.scopeFor(texts).lesson, L, q.arabic);
        const m = window.__mk(ink, R.width, R.height, { s: 5 });
        const Li = m.layout, g = (L.fontSize / Li.fontSize) * k;
        const strokes = m.strokes.map((s) => ({ ...s, points: s.points.map((p) => ({ ...p, x: L.centerX + (p.x - Li.centerX) * g, y: L.baseline + (p.y - Li.baseline) * g })) }));
        let best = null;
        const scores = {};
        for (const t of texts) {
          const tl = t === own ? L : q.layoutLine(R.width, R.height, t, q.arabic);
          const t0 = performance.now();
          const res = q.scoreWriting({ script: q.arabic, mode: 'copy', names: q.names, passScore: 60, strokes, text: t, layout: tl });
          const ms = performance.now() - t0;
          if (!res) continue;
          scores[t] = res.score;
          const ok = res.score >= 60;
          if (!best || Number(ok) > Number(best.ok) || (ok === best.ok && res.score > best.res.score)) best = { t, res, ok, ms, tl };
        }
        if (!best) return { scores, accepted: false };
        if (!best.ok) return { scores, accepted: false, as: best.t };
        const run = q.gatePad({ strokes, accepted: texts, target: best.t, score: best.res.score, precision: best.res.precision, recall: best.res.recall, scoreMs: best.ms, acceptedAt: performance.now(), layout: best.tl, mode: 'copy', passScore: 60, script: q.arabic });
        const gr = await run.result;
        return { scores, as: best.t, scorer: true, gate: gr ? gr.outcome : null, named: gr ? gr.word : null, late: gr ? gr.late : null, accepted: !(gr && gr.outcome === 'refused'), missing: m.missing };
      }, [it.texts, x.ink, k]);
      logLine(`${tag}.jsonl`, { kind: 'ink', item: `${it.lesson}/${it.part} ${it.at}`, texts: it.texts, ink: x.ink, from: x.from, type: x.kind, k, ...r });
    }
}
logLine(`${tag}.jsonl`, { kind: 'end', u1: uptime() });
await browser.close();
