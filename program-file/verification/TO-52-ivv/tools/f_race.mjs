// F: two Qalam windows in one profile. Does a change in the older window write its stale copy of Check words as I write back?
import { launch, context, open, go, ls, HEAD, BASE, shot, log, step, pastCelebrations } from './lib.mjs';
const F = 'F.jsonl';
const b = await launch();
const auto = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('qalam.settings.v1') ?? '{}').autoCheck);
for (const [tag, APP] of [['base', BASE], ['head', HEAD]])
  for (const [how, start, flip] of [
    ['goal chip in Achievements', false, true],
    ['goal chip in Achievements', true, false],
    ['pen style chip in a sentence item', false, true],
    ['pen style chip in a sentence item', true, false],
  ]) {
    const ctx = await context(b);
    const older = await ctx.newPage();
    older.setDefaultTimeout(15000);
    await open(older, APP, '');
    await older.evaluate((v) => { localStorage.clear(); localStorage.setItem('qalam.settings.v1', JSON.stringify({ autoCheck: v })); }, start);
    await open(older, APP, how.startsWith('goal') ? 'achievements/goal' : 'course/ak1-c1/written');
    await pastCelebrations(older);
    // A second window: the learner flips Check words as I write.
    const newer = await ctx.newPage();
    newer.setDefaultTimeout(15000);
    await open(newer, APP, 'settings');
    await pastCelebrations(newer);
    const sw = newer.getByRole('switch', { name: /Check words as I write/ });
    const s0 = await sw.isChecked();
    await sw.click();
    const s1 = await sw.isChecked();
    const storedAfterFlip = await auto(newer);
    // Back in the first window, another setting is changed.
    await older.bringToFront();
    if (how.startsWith('goal')) {
      await older.locator('#goal').getByRole('button', { name: 'Change' }).click();
      await older.getByRole('radio', { name: /90 XP a day/ }).click();
    } else {
      await older.locator('.pad.is-flow').waitFor();
      const unchecked = older.getByRole('radiogroup', { name: 'Pen style' }).locator('[role=radio][aria-checked=false]');
      await unchecked.click();
    }
    await older.waitForTimeout(300);
    const storedAfterOther = await auto(older);
    await newer.bringToFront();
    await newer.waitForTimeout(300);
    const newerShows = await sw.isChecked();
    await newer.reload();
    await newer.waitForFunction(() => '__qalam' in window);
    await pastCelebrations(newer);
    const afterReload = await newer.getByRole('switch', { name: /Check words as I write/ }).isChecked();
    const settings = await ls(older, 'qalam.settings.v1');
    log(F, { tag, how, startedAs: start, switchBefore: s0, switchAfterFlip: s1, storedAfterFlip, storedAfterOtherChangeInOlderWindow: storedAfterOther, newerWindowShows: newerShows, afterReload, settings, keptTheFlip: storedAfterOther === flip });
    await ctx.close();
  }
await b.close();
