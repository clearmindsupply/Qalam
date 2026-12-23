// Item A, saved progress: a profile made by df97194 (skipping), opened by 7bd95ff by plain reopen and by backup and restore.
import { launch, context, open, go, ls, HEAD, BASE, shot, log, step, skipToEnd, summary, pastCelebrations, writeItem, currentItem, badgeValue, badges } from './lib.mjs';
import { writeFileSync, readFileSync } from 'node:fs';
const F = 'A-compat.jsonl';
const b = await launch();
const ctx = await context(b);
const p = await ctx.newPage();
p.setDefaultTimeout(15000);
await open(p, BASE, '');
await p.evaluate(() => localStorage.clear());
await open(p, BASE, '');

async function writeALine() {
  const c = await p.context().newCDPSession(p);
  const box = await p.locator('.free-pad').boundingBox();
  const sk = await p.evaluate(() => window.__qalam.skeletonStrokes('باب', 600, 300));
  const baseline = Math.max(100, Math.min(150, box.height / 4)) * 0.8;
  const L = await p.evaluate(() => window.__qalam.layoutLine(600, 300, 'باب', window.__qalam.arabic));
  for (const part of sk.parts) {
    const pts = part.filter((_, i) => i % 3 === 0 || part.length < 6).map(({ x, y }) => [box.x + Math.max(0, box.width - 420) + x * 0.5, box.y + baseline - L.baseline * 0.5 + y * 0.5]);
    await c.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: pts[0][0], y: pts[0][1], button: 'left', buttons: 1, clickCount: 1, force: 0.6, pointerType: 'pen' });
    for (const q of pts.slice(1)) await c.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: q[0], y: q[1], button: 'left', buttons: 1, force: 0.6, pointerType: 'pen' });
    await c.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pts.at(-1)[0], y: pts.at(-1)[1], button: 'left', buttons: 0, force: 0, pointerType: 'pen' });
  }
}

const snapshot = async (tag) => {
  const out = { tag };
  for (const id of ['sentences', 'keep', 'compose']) out[id] = await badgeValue(p, id);
  out.cards = await badges(p);
  out.earned = (await ls(p, 'qalam.badges.v1'))?.earned;
  out.keep = (await ls(p, 'qalam.stats.v1'))?.keep;
  out.records = Object.fromEntries(Object.entries((await ls(p, 'qalam.course.v1')) ?? {}).map(([l, parts]) => [l, parts]));
  return out;
};

// On df97194, as the cold run did: skip through Write parts and Keep writing; Write about it all "Not yet".
for (const [l, part] of [['ab-u2', 'written'], ['ak1-c1', 'written'], ['ak1-c1', 'listen']]) {
  await go(p, `course/${l}/${part}`);
  await skipToEnd(p);
  await p.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
  await pastCelebrations(p);
}
await go(p, 'keep');
for (let n = 0; n < 8; ) {
  if (await p.locator('.ex-intro').count()) { await step(p); continue; }
  await p.getByRole('button', { name: 'Skip', exact: true }).click();
  await p.waitForTimeout(150);
  n++;
}
await p.getByRole('button', { name: 'Finish' }).click();
await p.locator('.done').waitFor();
await go(p, 'course/ak1-c1/compose');
await p.locator('.free-pad').waitFor();
await p.waitForTimeout(500);
await writeALine();
await p.getByRole('button', { name: 'Done', exact: true }).click();
for (const g of await p.getByRole('radiogroup').filter({ hasText: 'Not yet' }).all()) await g.getByRole('radio', { name: 'Not yet' }).click();
await p.getByRole('button', { name: 'Finish' }).click();
await p.locator('.done').waitFor();
await p.locator('.done-foot').getByRole('button').first().click().catch(() => {});
await pastCelebrations(p);
const onBase = await snapshot('df97194 after skipping');
log(F, onBase);
await shot(p, 'A-compat-1-base-achievements', { fullPage: true });

// Save my progress on df97194.
await go(p, 'settings');
const [dl] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Save my progress' }).click()]);
const file = '/tmp/ivv52-tools/backup-df97194.json';
await dl.saveAs(file);
log(F, { step: 'backup saved', file, keys: Object.keys(JSON.parse(readFileSync(file, 'utf8'))) });

// Plain reopen: the same Edge profile, the new build.
await open(p, HEAD, '');
const reopened = await snapshot('7bd95ff plain reopen');
log(F, reopened);
await shot(p, 'A-compat-2-head-reopen-achievements', { fullPage: true });

// Replays on the new build: skipping again, and writing one sentence.
await go(p, 'course/ak1-c1/written');
await skipToEnd(p);
const rs = await summary(p);
await p.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
await pastCelebrations(p);
await go(p, 'course/ab-u2/written');
await skipToEnd(p);
await p.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
await pastCelebrations(p);
const replayed = await snapshot('7bd95ff after replays skipped');
log(F, { ...replayed, replaySummary: rs });
await go(p, 'course/ak1-c1/written');
const st = [];
for (let g = 0; g < 60 && !(await p.locator('.done').count()); g++) {
  if (await p.locator('.ex-intro').count()) { await step(p); continue; }
  const ex = await currentItem(p, 'ak1-c1', 'written');
  const retry = await p.locator('.retry-note').count();
  if (ex?.i === 1 && !retry) { st.push(await writeItem(p, ex.text)); await p.locator('.checkbar').getByRole('button', { name: 'Continue' }).click(); }
  else await step(p);
}
await p.locator('.done-foot').getByRole('button', { name: 'Back to lesson' }).click();
await pastCelebrations(p);
log(F, { tag: '7bd95ff after a replay writing item 1', st, sentences: await badgeValue(p, 'sentences'), record: (await ls(p, 'qalam.course.v1'))['ak1-c1'].written });

// Backup and restore: a fresh profile on the new build loads the df97194 file.
const ctx2 = await context(b);
const q = await ctx2.newPage();
q.setDefaultTimeout(15000);
await open(q, HEAD, 'settings');
await q.locator('input[type=file]').setInputFiles(file);
const confirm = await q.locator('.load-confirm').innerText();
await shot(q, 'A-compat-3-head-load-confirm');
await q.getByRole('button', { name: 'Replace my progress' }).click();
await q.waitForTimeout(500);
const msg = await q.locator('.msg-ok, .msg-bad, .msg').allTextContents();
const pp = p;
// snapshot() uses p; point it at q.
const snap2 = { tag: '7bd95ff restored from the df97194 file' };
for (const id of ['sentences', 'keep', 'compose']) snap2[id] = await badgeValue(q, id);
snap2.cards = await badges(q);
snap2.earned = (await ls(q, 'qalam.badges.v1'))?.earned;
snap2.keep = (await ls(q, 'qalam.stats.v1'))?.keep;
snap2.records = await ls(q, 'qalam.course.v1');
log(F, { ...snap2, confirm, msg });
await shot(q, 'A-compat-4-head-restored-achievements', { fullPage: true });

// And a backup saved by 7bd95ff keeps `wrote` through a load.
await go(p, 'settings');
const [dl2] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Save my progress' }).click()]);
const file2 = '/tmp/ivv52-tools/backup-7bd95ff.json';
await dl2.saveAs(file2);
const ctx3 = await context(b);
const r = await ctx3.newPage();
await open(r, HEAD, 'settings');
await r.locator('input[type=file]').setInputFiles(file2);
await r.getByRole('button', { name: 'Replace my progress' }).click();
await r.waitForTimeout(500);
log(F, { tag: 'head backup round trip', saved: JSON.parse(readFileSync(file2, 'utf8')).progress?.['ak1-c1'], loaded: (await ls(r, 'qalam.course.v1'))?.['ak1-c1'] });
await b.close();
