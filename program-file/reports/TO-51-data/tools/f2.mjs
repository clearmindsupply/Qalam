// Friction 2 re-check: أنا written as Show me draws it (hamza first) and then the next word at once, against the learner order.
import { launch, shot, APP, uptime, logLine } from './lib.mjs';
import { installInk, installProbe, takeEv, lineInk, pen } from './pen.mjs';
import { state, click } from './walker.mjs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const tag = 'P3-1368-hamza';
const L = (o) => logLine(`${tag}.jsonl`, { t: new Date().toISOString(), ...o });
const { browser, page } = await launch({ w: 1368, h: 912 });
L({ kind: 'run', u0: uptime() });
const ls = async () => page.evaluate(() => { const pad = document.querySelector('.inkpad.is-flow'); const r = pad.getBoundingClientRect(); const fl = document.querySelector('.flow-layer'); const cue = fl.querySelector('.flow-cue.is-miss'); return { x: r.x, y: r.y, fl: { ...fl.dataset }, words: [...document.querySelectorAll('.answer-line .aword')].map((l) => l.className.replace(/\s+/g, ' ').trim()), cue: cue ? [parseFloat(cue.style.left), parseFloat(cue.style.width)] : null, bar: document.body.innerText.split('Show me this word').pop().replace(/\s+/g, ' ').slice(0, 260) }; });
async function openItem(prompt) {
  await page.goto(APP + '#/'); await sleep(300);
  await page.goto(APP + '#/course/ak1-c1/written'); await sleep(1800);
  for (let g = 0; g < 12; g++) { const st = await state(page); if (st.h[0] === 'Copy' && st.text.includes(prompt)) break; await click(page, /^Skip$/); await sleep(600); }
  await installInk(page); await installProbe(page);
  return pen(page);
}
async function trial(name, prompt, w1, o1, w2, o2, n) {
  const P = await openItem(prompt);
  let s = await ls();
  await takeEv(page);
  const a = await lineInk(page, w1, { rightLocal: Number(s.fl.nextRight), order: o1, s: n + 1 });
  await P.write(a.strokes, s.x, s.y);
  await sleep(200);
  const b = await lineInk(page, w2, { rightLocal: a.box.x0 - Number(s.fl.f) * 0.3, order: o2, s: n + 5 });
  await P.write(b.strokes, s.x, s.y);
  await sleep(3500);
  s = await ls();
  const e = (await takeEv(page)).ev;
  const r = { kind: 'trial', name, n, w1, o1, w2, o2, words: s.words.slice(0, 3), cue: s.cue, ink1: [Math.round(a.box.x0), Math.round(a.box.x1)], ink2: [Math.round(b.box.x0), Math.round(b.box.x1)], bar: s.bar, w1set: s.words[0].includes('is-set'), w2set: (s.words[1] || '').includes('is-set') };
  await shot(page, `${tag}-${name}-${n}`);
  L(r);
  console.log(name, n, 'w1set', r.w1set, 'w2set', r.w2set, 'cue', JSON.stringify(r.cue), r.bar.slice(0, 120));
}
// Show me for أسكن, after أنا is set
{
  const P = await openItem('I live in Chicago');
  let s = await ls();
  const a = await lineInk(page, 'أنا', { rightLocal: Number(s.fl.nextRight) });
  await P.write(a.strokes, s.x, s.y); await sleep(2600);
  await click(page, /^Show me this word$/);
  for (const t of [250, 700, 1400, 2600]) { await sleep(t === 250 ? 250 : t === 700 ? 450 : t === 1400 ? 700 : 1200); await shot(page, `${tag}-showme-askun-${t}ms`); }
}
for (let n = 0; n < 3; n++) {
  await trial('ana-showme-order', "I'm an Egyptian student and I live in Washington", 'أنا', 'markFirst', 'طالب', 'learner', n);
  await trial('ana-learner-order', "I'm an Egyptian student and I live in Washington", 'أنا', 'learner', 'طالب', 'learner', n);
  await trial('askun-hamza-first', 'I live in Chicago', 'أنا', 'learner', 'أسكن', 'markFirst', n);
  await trial('askun-alif-first', 'I live in Chicago', 'أنا', 'learner', 'أسكن', 'learner', n);
}
L({ kind: 'end', u1: uptime() });
await browser.close();
