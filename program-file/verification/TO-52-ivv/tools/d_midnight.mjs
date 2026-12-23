// D: Today finished, Home left open across midnight: does the card follow the clock into the new day?
import { launch, context, open, go, HEAD, BASE, log, step, pastCelebrations } from './lib.mjs';
const which = process.argv[2] ?? 'head';
const APP = which === 'base' ? BASE : HEAD;
const b = await launch();
const ctx = await context(b);
const p = await ctx.newPage();
p.setDefaultTimeout(15000);
// 23:58 local time on a day.
const t0 = new Date();
t0.setHours(23, 58, 0, 0);
await p.clock.setSystemTime(t0);
await open(p, APP, '');
await p.evaluate(() => localStorage.setItem('qalam.course.v1', JSON.stringify({ 'ak1-c1': { written: { best: 0, total: 9, at: '2026-12-01T00:00:00.000Z' } } })));
await open(p, APP, '');
await pastCelebrations(p);
const card = async () => p.evaluate(() => ({ label: document.querySelector('.today-label')?.textContent, what: document.querySelector('.today-what')?.textContent, button: document.querySelector('.today-card button')?.textContent }));
const c0 = await card();
await p.getByRole('button', { name: 'Start today', exact: true }).click();
for (let g = 0; g < 80 && !(await p.locator('.done').count()); g++) await step(p);
await p.locator('.done-foot').getByRole('button').first().click();
await pastCelebrations(p);
await go(p, '');
await pastCelebrations(p);
const c1 = await card();
// Midnight passes while Home stays open.
await p.clock.setSystemTime(new Date(t0.getTime() + 5 * 60_000));
await p.waitForTimeout(65_000);
const c2 = await card();
log('D-midnight.jsonl', { which, at: t0.toString(), beforeToday: c0, afterToday: c1, fiveMinutesPastMidnight65sLater: c2 });
await b.close();
