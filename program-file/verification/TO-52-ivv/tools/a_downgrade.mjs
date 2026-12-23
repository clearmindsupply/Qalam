// A: a profile with `wrote` on 7bd95ff, then an older build (df97194) opened from disk in the same Edge profile finishes a part.
import { launch, context, open, go, ls, HEAD, BASE, log, step, skipToEnd, pastCelebrations, badgeValue } from './lib.mjs';
const b = await launch();
const ctx = await context(b);
const p = await ctx.newPage();
p.setDefaultTimeout(15000);
await open(p, HEAD, '');
await p.evaluate(() => localStorage.clear());
await open(p, HEAD, '');
for (const r of ['course/ab-u2/written', 'course/ak1-c1/written']) {
  await go(p, r);
  await skipToEnd(p);
  await p.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
  await pastCelebrations(p);
}
const before = { ab: (await ls(p, 'qalam.course.v1'))['ab-u2'].written, sentences: (await badgeValue(p, 'sentences')).value, earned: Object.keys((await ls(p, 'qalam.badges.v1')).earned) };
// The older build, same profile: finish one other part by skipping.
await open(p, BASE, 'course/ab-u1/written');
await pastCelebrations(p);
await skipToEnd(p);
await p.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
const celOld = await pastCelebrations(p);
// Back on the new build.
await open(p, HEAD, '');
await pastCelebrations(p);
const after = { ab: (await ls(p, 'qalam.course.v1'))['ab-u2'].written, sentences: (await badgeValue(p, 'sentences')).value, earned: Object.keys((await ls(p, 'qalam.badges.v1')).earned) };
log('A-downgrade.jsonl', { before, olderBuildCelebrations: celOld, after });
await b.close();
