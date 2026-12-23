// IV&V TO-53 items B and H: in every Copy and Trace item that takes another answer, a miss is explained against the
// word the screen asks for. Ink of a wrong word close to the other answer's first word is written; the slip's word
// is compared with the highlighted word (line) or the model card (single pad). Usage: node probeSlip.mjs <commit> <w> <h>
import { launch, openItem, sleep, logTo, OUT, strip } from './lib.mjs';
import { INK_SRC, lineInk, padInk, pen } from './pen53.mjs';
import fs from 'node:fs';
const [commit, W, H] = process.argv.slice(2);
const dump = JSON.parse(fs.readFileSync(`/root/ivv53-tools/course-${commit === 'df97194' ? 'base' : 'head'}.json`, 'utf8'));
const file = `Slip-${commit}-${W}.jsonl`;
const done = new Set(fs.existsSync(`${OUT}/${file}`) ? fs.readFileSync(`${OUT}/${file}`, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)).filter((r) => r.kind === 'item').map((r) => r.key) : []);
const near = { 'أنا': 'أنت', 'هو': 'هي', 'نحن': 'نحو' };
const cases = [];
for (const p of dump.parts) p.items.forEach((it, i) => {
  const ex = it.ex;
  if (ex.kind !== 'write' || !['copy', 'trace'].includes(ex.mode) || !ex.answers?.length) return;
  const own = ex.text.split(' ')[0];
  const alt = ex.answers.map((a) => a.text.split(' ')[0]).find((w) => w !== own) ?? ex.answers[0].text.split(' ')[0];
  const wrong = near[alt] ?? ([...alt].length >= 3 ? [...alt].slice(0, -1).join('') : alt + 'ب');
  cases.push({ key: `${p.lesson}/${p.part}#${i}`, route: `${p.lesson}/${p.part}`, prompt: ex.prompt, text: ex.text, multi: ex.text.includes(' '), alt, wrong });
});
const { browser, page } = await launch(Number(W), Number(H));
const t0 = Date.now();
const ONLY = process.argv[5];
for (const c of cases) {
  if (ONLY && !new RegExp(ONLY).test(c.key)) continue;
  if (done.has(c.key)) continue;
  if (Date.now() - t0 > 500e3) { console.log('time limit; resume later'); break; }
  try {
    await openItem(page, commit, c.route, (i) => i.sub === c.prompt, { settings: { checkPause: 'short' } });
    await page.evaluate(INK_SRC);
    const P = await pen(page);
    let asked, slip;
    if (c.multi) {
      asked = await page.locator('.answer-line:not(.answer-measure) .aword.is-current').textContent();
      const g = await page.evaluate(() => { const pad = document.querySelector('.inkpad.is-flow'); const r = pad.getBoundingClientRect(); return { x: r.x, y: r.y, fl: { ...document.querySelector('.flow-layer').dataset } }; });
      const ink = await lineInk(page, c.wrong, { rightLocal: Number(g.fl.nextRight), k: 1 });
      await P.write(ink.strokes, g.x, g.y);
    } else {
      asked = await page.locator('.model-card').textContent().catch(() => null);
      const ink = await padInk(page, c.wrong, { k: 1 });
      await P.write(ink.strokes, ink.pad.x, ink.pad.y);
      await sleep(300);
      await page.locator('.checkbar').getByRole('button', { name: 'Check', exact: true }).click();
    }
    let state = null, pressed = false;
    for (let t = 0; t < 60; t++) {
      state = await page.locator('.checkbar').getAttribute('data-state');
      if (state === 'wrong' || state === 'correct') break;
      // a word left unchecked at rest (R-91, or a long wait): press Check word, as the learner is cued to
      if (c.multi && t === 30 && !pressed) { pressed = true; await page.locator('.checkbar').getByRole('button', { name: 'Check word' }).click().catch(() => {}); }
      await sleep(150);
    }
    await sleep(300);
    slip = (await page.locator('.checkbar').textContent()) ?? '';
    const named = c.multi ? strip((/Word 1 is ([\u0621-\u0652]+)/.exec(slip) ?? [])[1] ?? '') : strip((/Answer\s*([\u0621-\u0652]+)/.exec(slip) ?? [])[1] ?? '');
    const arWords = [...new Set((slip.match(/[\u0621-\u064A\u064B-\u0652]+/g) ?? []).map(strip))];
    const agree = state !== 'wrong' ? null : named === strip(asked);
    const r = { kind: 'item', key: c.key, pressedCheck: pressed, prompt: c.prompt, text: c.text, alt: c.alt, wrote: c.wrong, asked, state, named, arWords, agree, slip: slip.slice(0, 300) };
    logTo(file, r);
    if (agree !== true) console.log(c.key, c.text, '| asked', asked, '| wrote', c.wrong, '| state', state, '| named', named, '|', slip.slice(0, 160));
  } catch (e) {
    logTo(file, { kind: 'error', key: c.key, msg: String(e).slice(0, 200) });
    console.log(c.key, 'ERROR', String(e).slice(0, 150));
  }
}
await browser.close();
