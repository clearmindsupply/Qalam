// Item A on head: skip every item of a Write part and of Keep writing, then write them with the pen.
import { launch, context, open, go, ls, HEAD, BASE, shot, log, step, skipToEnd, summary, pastCelebrations, writeItem, currentItem, partItems, badgeValue, badges, spoken } from './lib.mjs';
const APP = process.argv[2] === 'base' ? BASE : HEAD;
const TAG = process.argv[2] === 'base' ? 'base' : 'head';
const W = +(process.argv[3] ?? 1368), H = +(process.argv[4] ?? 912);
const F = `A-${TAG}-${W}.jsonl`;
const b = await launch();
const ctx = await context(b, { width: W, height: H });
const p = await ctx.newPage();
p.setDefaultTimeout(15000);
await open(p, APP, '');
await p.evaluate(() => localStorage.clear());
await open(p, APP, '');
const rec = async (lesson, part) => (await ls(p, 'qalam.course.v1'))?.[lesson]?.[part] ?? null;

// 1. Alif Baa Unit 2 Write, every item skipped.
await go(p, 'course/ab-u2/written');
await skipToEnd(p);
const s1 = await summary(p);
await shot(p, `A-${TAG}-${W}-01-u2-write-all-skipped`);
await p.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
const c1 = await pastCelebrations(p);
log(F, { step: '1 u2 Write all skipped', summary: s1, celebrations: c1, record: await rec('ab-u2', 'written'), earned: Object.keys((await ls(p, 'qalam.badges.v1'))?.earned ?? {}) });

// 2. Again: skip item 0 at first, write 1..6 with the pen, write item 0 at the end-of-part retry.
await go(p, 'course/ab-u2/written');
const states = [];
for (let g = 0; g < 40 && !(await p.locator('.done').count()); g++) {
  if (await p.locator('.ex-intro').count()) { await step(p); continue; }
  const ex = await currentItem(p, 'ab-u2', 'written');
  const retry = await p.locator('.retry-note').count();
  if (!ex) { states.push('no item'); await step(p); continue; }
  if (ex.i === 0 && !retry) { await step(p); states.push(`${ex.i} skipped`); continue; }
  const st = await writeItem(p, ex.text);
  states.push(`${ex.i}${retry ? ' retry' : ''} ${st}`);
  await p.locator('.checkbar').getByRole('button', { name: 'Continue' }).click();
}
const s2 = await summary(p);
await shot(p, `A-${TAG}-${W}-02-u2-write-written`);
await p.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
const c2 = await pastCelebrations(p);
log(F, { step: '2 u2 Write with the pen (0 at retry)', states, summary: s2, celebrations: c2, record: await rec('ab-u2', 'written'), earned: Object.keys((await ls(p, 'qalam.badges.v1'))?.earned ?? {}) });

// 3. Part One chapter 1 Write, every item skipped.
await go(p, 'course/ak1-c1/written');
await skipToEnd(p);
const s3 = await summary(p);
await shot(p, `A-${TAG}-${W}-03-ak1-write-all-skipped`);
await p.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
const c3 = await pastCelebrations(p);
log(F, { step: '3 ak1-c1 Write all skipped', summary: s3, celebrations: c3, record: await rec('ak1-c1', 'written'), sentences: await badgeValue(p, 'sentences') });

// 4. Again: write items 1 and 3 (two-word sentences) with the pen, skip the rest and their retries.
await go(p, 'course/ak1-c1/written');
const st4 = [];
for (let g = 0; g < 60 && !(await p.locator('.done').count()); g++) {
  if (await p.locator('.ex-intro').count()) { await step(p); continue; }
  const ex = await currentItem(p, 'ak1-c1', 'written');
  const retry = await p.locator('.retry-note').count();
  if (ex && (ex.i === 1 || ex.i === 3) && !retry) {
    const st = await writeItem(p, ex.text);
    st4.push(`${ex.i} ${st}`);
    await shot(p, `A-${TAG}-${W}-04-ak1-item${ex.i}-${st}`);
    await p.locator('.checkbar').getByRole('button', { name: 'Continue' }).click();
  } else { await step(p); st4.push(`${ex?.i ?? '?'}${retry ? ' retry' : ''} skipped`); }
}
const s4 = await summary(p);
await p.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
const c4 = await pastCelebrations(p);
log(F, { step: '4 ak1-c1 Write, 1 and 3 with the pen', states: st4, summary: s4, celebrations: c4, record: await rec('ak1-c1', 'written'), sentences: await badgeValue(p, 'sentences') });

// 5. Keep writing: 8 items skipped, Finish.
await go(p, 'keep');
const k5 = [];
for (let n = 0; n < 8; ) {
  if (await p.locator('.ex-intro').count()) { await step(p); k5.push('card'); continue; }
  await p.locator('.runner-main[data-text]').waitFor();
  k5.push(await p.locator('.runner-main').getAttribute('data-text'));
  await p.getByRole('button', { name: 'Skip', exact: true }).click();
  await p.waitForTimeout(150);
  n++;
}
await p.getByRole('button', { name: 'Finish' }).click();
await p.locator('.done').waitFor();
const s5 = await summary(p);
await shot(p, `A-${TAG}-${W}-05-keep-8-skipped`);
log(F, { step: '5 Keep writing 8 skipped', items: k5, summary: s5, keep: (await ls(p, 'qalam.stats.v1'))?.keep });

// 6. Keep going: write 2 items with the pen, skip 1, Finish.
await p.getByRole('button', { name: 'Keep going' }).click();
const k6 = [];
let wrote = 0;
for (let g = 0; g < 20 && wrote < 2; g++) {
  if (await p.locator('.ex-intro').count()) { await step(p); k6.push('card'); continue; }
  await p.locator('.runner-main[data-text]').waitFor();
  const text = await p.locator('.runner-main').getAttribute('data-text');
  const st = await writeItem(p, text).catch((e) => `error ${e.message.slice(0, 80)}`);
  k6.push(`${text}: ${st}`);
  if (st === 'correct') wrote++;
  const cont = p.locator('.checkbar').getByRole('button', { name: 'Continue' });
  if (await cont.count()) await cont.click();
  else await p.getByRole('button', { name: 'Skip', exact: true }).click();
  await p.waitForTimeout(200);
}
const toast = await p.locator('.keep-toast, .toast').allTextContents().catch(() => []);
await p.getByRole('button', { name: 'Finish' }).click();
await p.locator('.done').waitFor();
const s6 = await summary(p);
await shot(p, `A-${TAG}-${W}-06-keep-2-written`);
log(F, { step: '6 Keep going, 2 written', items: k6, toast, summary: s6, keep: (await ls(p, 'qalam.stats.v1'))?.keep });
await p.getByRole('button', { name: /^Done$/ }).click().catch(() => {});
await pastCelebrations(p);

// 7. Achievements.
const vals = {};
for (const id of ['sentences', 'keep', 'compose']) vals[id] = await badgeValue(p, id);
const cards = await badges(p);
await shot(p, `A-${TAG}-${W}-07-achievements`, { fullPage: true });
log(F, { step: '7 Achievements', vals, cards });
await b.close();
