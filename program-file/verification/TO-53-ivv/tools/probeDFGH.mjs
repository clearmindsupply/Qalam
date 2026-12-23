// IV&V TO-53 items D, F, G, H: reproduce at a commit and size, with screenshots. Usage: node probeDFGH.mjs <commit> <w> <h> <sections>
import { launch, openItem, sleep, logTo, OUT, strip } from './lib.mjs';
import { INK_SRC, lineInk, pen } from './pen53.mjs';
const [commit, W, H, sections = 'DFGH'] = process.argv.slice(2);
const tag = `${commit}-${W}`;
const { browser, page } = await launch(Number(W), Number(H));
const overlayInk = () => page.evaluate(() => { const pad = document.querySelector('.inkpad'); const cv = [...pad.querySelectorAll(':scope > canvas')][3]; const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 60) n++; return n; });
const showBtn = () => page.locator('.pad-tools button', { hasText: 'Show me' });
if (sections.includes('D')) {
  for (const [route, sub] of [['ak1-c1/listen', 'Answer that you live in Washington.'], ['ak1-c1/listen', 'Answer as a man: you are American.'], ['m1-l1/listen', 'Answer that you are fine.'], ['ab-u2/listen', null]]) {
    const info = await openItem(page, commit, route, (i) => (sub ? i.sub === sub : i.title === 'Listen and write'));
    await sleep(800);
    const coldRegex = await page.locator('button:visible').filter({ hasText: /^Show me this word$|^Show me$/ }).count();
    const text = await showBtn().first().textContent();
    const enabledBefore = await showBtn().first().isEnabled();
    await showBtn().first().click();
    await sleep(600);
    const at06 = { ink: await overlayInk(), enabled: await showBtn().first().isEnabled() };
    await page.screenshot({ path: `${OUT}/D-${tag}-${route.replace('/', '-')}-${(sub ?? 'dictation').slice(0, 20).replace(/\W+/g, '_')}-0.6s.png` });
    await sleep(1500);
    const at21 = { ink: await overlayInk(), enabled: await showBtn().first().isEnabled() };
    const r = { kind: 'D', commit, size: `${W}x${H}`, route, item: info.sub, buttonText: JSON.stringify(text), coldRunRegexMatches: coldRegex, enabledBefore, at06, at21 };
    logTo(`DFGH-${tag}.jsonl`, r);
    console.log('D', route, info.sub.slice(0, 40), 'cold-run regex matches', coldRegex, 'ink 0.6s', at06.ink, 'enabled', at06.enabled, 'ink 2.1s', at21.ink, 'enabled', at21.enabled);
  }
}
if (sections.includes('F')) {
  const cases = [
    ['ak1-c1/listen', (i) => i.title === 'Listen and write', 'dictation'],
    ['ak1-c1/listen', (i) => i.sub === 'Answer that you live in Washington.', 'listen-answer'],
    ['ab-u2/listen', (i) => i.title === 'Listen and write', 'letter-dictation'],
    ['ak1-c1/written', (i) => i.title === 'Copy', 'copy'],
  ];
  for (const [route, match, name] of cases) {
    const info = await openItem(page, commit, route, match);
    await sleep(600);
    const before = await page.evaluate(() => ({ sub: document.querySelector('.ex-sub')?.textContent, count: document.querySelector('.runner-count')?.textContent }));
    await page.locator('.checkbar').getByRole('button', { name: 'Skip', exact: true }).click();
    await sleep(500);
    const after = await page.evaluate(() => ({ sub: document.querySelector('.ex-sub')?.textContent, count: document.querySelector('.runner-count')?.textContent, state: document.querySelector('.checkbar')?.getAttribute('data-state'), title: document.querySelector('.checkbar .result-title')?.textContent ?? null, revealAr: document.querySelector('.checkbar .reveal-ar')?.textContent ?? null, revealEn: document.querySelector('.checkbar .reveal-en')?.textContent ?? null, answer: document.querySelector('.checkbar .reveal-answer')?.textContent ?? null, buttons: [...document.querySelectorAll('.checkbar button')].map((b) => b.textContent.trim()), focused: document.activeElement?.textContent?.trim() ?? null, showMeDisabled: [...document.querySelectorAll('.pad-tools button')].find((b) => /Show me/.test(b.textContent))?.disabled ?? null }));
    await page.screenshot({ path: `${OUT}/F-${tag}-${name}-after-skip.png` });
    let moved = null;
    if (after.title === 'Skipped') {
      await page.keyboard.press('Enter');
      await sleep(500);
      moved = await page.evaluate(() => document.querySelector('.ex-sub')?.textContent);
    }
    const r = { kind: 'F', commit, size: `${W}x${H}`, name, before, after, afterEnter: moved, stayed: after.sub === before.sub };
    logTo(`DFGH-${tag}.jsonl`, r);
    console.log('F', name, 'stayed on item', after.sub === before.sub, 'title', after.title, '|', after.revealAr, '|', after.revealEn, '|', after.answer, '| buttons', after.buttons.join(','), '| focus', after.focused, '| next after Enter:', moved?.slice(0, 40));
  }
}
if (sections.includes('G')) {
  await openItem(page, commit, 'ak1-c1/listen', (i) => i.sub === 'Answer that you live in Washington.');
  await page.getByRole('button', { name: 'Hint' }).click();
  await sleep(700);
  const g = await page.evaluate(() => { const hl = document.querySelector('.hint-line'); const w = hl.querySelector('bdi[lang="ar"]').getBoundingClientRect(); const b = hl.querySelector('.icon-btn.speak').getBoundingClientRect(); return { text: hl.textContent, gap: w.x < b.x ? b.x - (w.x + w.width) : w.x - (b.x + b.width), w: [w.x, w.width], b: [b.x, b.width] }; });
  await page.locator('.hint-line').screenshot({ path: `${OUT}/G-${tag}-hint-line.png` });
  await page.screenshot({ path: `${OUT}/G-${tag}-hint-open.png` });
  logTo(`DFGH-${tag}.jsonl`, { kind: 'G', commit, size: `${W}x${H}`, ...g });
  console.log('G gap', g.gap.toFixed(1), g.text);
}
if (sections.includes('H')) {
  for (const wrong of ['أبي', 'كبيرة']) {
    await openItem(page, commit, 'ak1-c8/written', (i) => i.sub.startsWith('Copy “I worked at a bank.”'), { settings: { checkPause: 'short' } });
    await page.evaluate(INK_SRC);
    const P = await pen(page);
    const cur = await page.locator('.answer-line:not(.answer-measure) .aword.is-current').textContent();
    const line = await page.locator('.answer-line:not(.answer-measure) .aword').allTextContents();
    const g = await page.evaluate(() => { const pad = document.querySelector('.inkpad.is-flow'); const r = pad.getBoundingClientRect(); return { x: r.x, y: r.y, fl: { ...document.querySelector('.flow-layer').dataset } }; });
    const ink = await lineInk(page, wrong, { rightLocal: Number(g.fl.nextRight), k: 1 });
    await P.write(ink.strokes, g.x, g.y);
    for (let t = 0; t < 60; t++) { if ((await page.locator('.checkbar').getAttribute('data-state')) === 'wrong') break; await sleep(150); }
    await sleep(400);
    const slip = (await page.locator('.slip-row.is-answer').textContent().catch(() => '')) ?? '';
    const named = strip(/Word 1 is (\S+)/.exec(slip)?.[1] ?? '');
    await page.screenshot({ path: `${OUT}/H-${tag}-wrote-${wrong}.png` });
    const r = { kind: 'H', commit, size: `${W}x${H}`, wrong, line: line.join(' '), highlighted: cur, slip, named, agree: named === cur };
    logTo(`DFGH-${tag}.jsonl`, r);
    console.log('H wrote', wrong, '| line', line.join(' '), '| highlighted', cur, '| slip names', named, '| agree', named === cur);
  }
}
logTo(`DFGH-${tag}.jsonl`, { kind: 'end', errors: page.__errors.slice(0, 5) });
await browser.close();
