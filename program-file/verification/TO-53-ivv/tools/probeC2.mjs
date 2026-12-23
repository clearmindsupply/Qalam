// IV&V TO-53 item C with the pen: short and long accepted answers on Listen and answer, written word by word with rests.
import { launch, openItem, sleep, logTo, OUT, strip } from './lib.mjs';
import { INK_SRC, lineInk, pen } from './pen53.mjs';
const [commit, W, H] = process.argv.slice(2);
const CASES = [
  ['ak1-c1/listen', 'Answer that you live in Washington.', ['أسكن', 'في', 'واشنطن']],
  ['ak1-c1/listen', 'Answer that you live in Washington.', ['في', 'واشنطن']],
  ['ak1-c1/listen', 'Answer that you live in Washington.', ['أنا', 'أسكن', 'في', 'واشنطن']],
  ['m1-l1/listen', 'Answer that you are fine.', ['بخير', 'شكرا']],
  ['m1-l1/listen', 'Answer that you are fine.', ['أنا', 'بخير', 'الحمد', 'لله']],
  ['ak2-l3/listen', 'Answer that you prefer red.', ['الأحمر']],
  ['ak2-l3/listen', 'Answer that you prefer red.', ['أنا', 'أفضل', 'الأحمر']],
  ['ak3-l2/listen', 'Answer that your father is a lawyer.', ['هو', 'محام']],
];
const { browser, page } = await launch(Number(W), Number(H));
const ONLY = process.argv[5];
for (const [route, prompt, words] of CASES) {
  if (ONLY && !words.join(" ").includes(ONLY)) continue;
  try {
    await openItem(page, commit, route, (i) => i.sub === prompt, { settings: { checkPause: 'short' } });
    await page.evaluate(INK_SRC);
    const P = await pen(page);
    const slots0 = await page.locator('.answer-line:not(.answer-measure) .aword').count();
    const slotsAfter = [];
    for (let j = 0; j < words.length; j++) {
      const g = await page.evaluate(() => { const pad = document.querySelector('.inkpad.is-flow'); const r = pad.getBoundingClientRect(); return { x: r.x, y: r.y, fl: { ...document.querySelector('.flow-layer').dataset } }; });
      const ink = await lineInk(page, words[j], { rightLocal: Number(g.fl.nextRight), k: 1 });
      await P.write(ink.strokes, g.x, g.y);
      for (let t = 0; t < 60; t++) { const n = await page.locator('.answer-line:not(.answer-measure) .aword.is-set').count(); const st = await page.locator('.checkbar').getAttribute('data-state'); if (n > j || st === 'wrong') break; await sleep(150); }
      slotsAfter.push(await page.locator('.answer-line:not(.answer-measure) .aword').count());
      if ((await page.locator('.checkbar').getAttribute('data-state')) === 'wrong') break;
      await sleep(300);
    }
    // a full answer with a longer one possible offers Done
    const done = page.locator('.flow-done');
    let pressedDone = false;
    if ((await page.locator('.checkbar').getAttribute('data-state')) !== 'correct' && (await done.count())) { await done.click(); pressedDone = true; await sleep(600); }
    const st = await page.evaluate(() => ({ state: document.querySelector('.checkbar')?.getAttribute('data-state'), answer: document.querySelector('.reveal-answer')?.textContent ?? '', detail: document.querySelector('.result-detail')?.textContent ?? '' }));
    const r = { kind: 'C2', commit, size: `${W}x${H}`, route, prompt, words: words.join(' '), slots0, slotsAfter, pressedDone, ...st };
    logTo(`C2-pen-${commit}-${W}.jsonl`, r);
    console.log(prompt.slice(0, 32), '|', words.join(' '), '| slots', slots0, '->', slotsAfter.join(','), '| Done pressed', pressedDone, '|', st.state, '|', st.answer, '|', st.detail.slice(0, 60));
  } catch (e) { console.log('ERROR', route, words.join(' '), String(e).slice(0, 150)); }
}
await browser.close();
