// Item A extras on head: `wrote` through a backup round trip; Write about it with one "I wrote this"; the in-item Try again.
import { launch, context, open, go, ls, HEAD, log, step, skipToEnd, pastCelebrations, writeItem, currentItem, badgeValue, stroke } from './lib.mjs';
import { readFileSync } from 'node:fs';
const F = 'A-extra.jsonl';
const b = await launch();
const ctx = await context(b);
const p = await ctx.newPage();
p.setDefaultTimeout(15000);
await open(p, HEAD, '');
await p.evaluate(() => localStorage.clear());
await open(p, HEAD, 'course/ab-u2/written');
for (let g = 0; g < 40 && !(await p.locator('.done').count()); g++) {
  const ex = await currentItem(p, 'ab-u2', 'written');
  const retry = await p.locator('.retry-note').count();
  if (ex?.i === 1 && !retry) { await writeItem(p, ex.text); await p.locator('.checkbar').getByRole('button', { name: 'Continue' }).click(); }
  else await step(p);
}
await p.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
await pastCelebrations(p);
// In-item Try again: item 2 (ث) answered wrong first with a scribble, then written right on Try again.
await go(p, 'course/ab-u2/written');
const tries = [];
for (let g = 0; g < 40 && !(await p.locator('.done').count()); g++) {
  const ex = await currentItem(p, 'ab-u2', 'written');
  const retry = await p.locator('.retry-note').count();
  if (ex?.i === 2 && !retry) {
    const c = await p.context().newCDPSession(p);
    const box = await p.locator('.pad').boundingBox();
    await stroke(c, [[box.x + box.width * 0.3, box.y + box.height * 0.3], [box.x + box.width * 0.36, box.y + box.height * 0.33], [box.x + box.width * 0.42, box.y + box.height * 0.3]]);
    await p.getByRole('button', { name: 'Check', exact: true }).click();
    await p.waitForFunction(() => document.querySelector('.checkbar')?.getAttribute('data-state') === 'wrong');
    tries.push('first wrong');
    await p.getByRole('button', { name: 'Try again' }).click();
    await p.waitForTimeout(300);
    tries.push(`try again ${await writeItem(p, ex.text)}`);
    await p.locator('.checkbar').getByRole('button', { name: 'Continue' }).click();
  } else if (ex?.i === 2 && retry) {
    tries.push(`end-of-part retry ${await writeItem(p, ex.text)}`);
    await p.locator('.checkbar').getByRole('button', { name: 'Continue' }).click();
  } else await step(p);
}
await p.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
await pastCelebrations(p);
log(F, { step: 'ab-u2 Write: item 1 in run 1; item 2 wrong then Try again right, then right at the end-of-part retry, in run 2', tries, record: (await ls(p, 'qalam.course.v1'))['ab-u2'].written });

// Write about it: one sentence "I wrote this".
await go(p, 'course/ak1-c1/compose');
await p.locator('.free-pad').waitFor();
await p.waitForTimeout(500);
{
  const c = await p.context().newCDPSession(p);
  const box = await p.locator('.free-pad').boundingBox();
  await stroke(c, [[box.x + box.width - 200, box.y + 120], [box.x + box.width - 160, box.y + 125], [box.x + box.width - 120, box.y + 120]]);
}
await p.getByRole('button', { name: 'Done', exact: true }).click();
const groups = await p.getByRole('radiogroup').filter({ hasText: 'I wrote this' }).all();
for (const [i, g] of groups.entries()) await g.getByRole('radio', { name: i === 0 ? 'I wrote this' : 'Not yet' }).click();
await p.getByRole('button', { name: 'Finish' }).click();
await p.locator('.done').waitFor();
await p.locator('.done-foot').getByRole('button').first().click().catch(() => {});
const cel = await pastCelebrations(p);
log(F, { step: 'Write about it, one "I wrote this"', celebrations: cel, compose: await badgeValue(p, 'compose'), record: (await ls(p, 'qalam.course.v1'))['ak1-c1'].compose });

// Backup round trip.
await go(p, 'settings');
const [dl] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Save my progress' }).click()]);
const file = '/tmp/ivv52-tools/backup-7bd95ff-wrote.json';
await dl.saveAs(file);
const ctx2 = await context(b);
const q = await ctx2.newPage();
await open(q, HEAD, 'settings');
await q.locator('input[type=file]').setInputFiles(file);
await q.getByRole('button', { name: 'Replace my progress' }).click();
await q.waitForTimeout(500);
log(F, { step: 'backup round trip', inFile: JSON.parse(readFileSync(file, 'utf8')).progress['ab-u2'], loaded: (await ls(q, 'qalam.course.v1'))['ab-u2'] });
// A hand-edited file with a bad wrote list.
const bad = JSON.parse(readFileSync(file, 'utf8'));
bad.progress['ab-u2'].written.wrote = [3, 3, -1, 'x', 2.5];
const { writeFileSync } = await import('node:fs');
writeFileSync('/tmp/ivv52-tools/backup-bad-wrote.json', JSON.stringify(bad));
await q.locator('input[type=file]').setInputFiles('/tmp/ivv52-tools/backup-bad-wrote.json');
await q.getByRole('button', { name: 'Replace my progress' }).click();
await q.waitForTimeout(500);
log(F, { step: 'bad wrote in a file', loaded: (await ls(q, 'qalam.course.v1'))['ab-u2'] });
await b.close();
