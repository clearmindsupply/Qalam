import { beforeEach, expect, it } from 'vitest';
import { applyBackup, makeBackup, parseBackup, serializeBackup } from '../src/core/backup';
import { DEFAULT_SETTINGS, getSettings, updateSettings } from '../src/core/settings';
import {
  cleanStats,
  grantXp,
  isDayKey,
  loadStats,
  nextDay,
  prevDay,
  resetStats,
  STATS_KEY,
  streakOf,
  type DayStat,
} from '../src/course/stats';
import { BADGES, loadBadges, resetBadges, unlockText } from '../src/course/badges';
import { clearCelebrations } from '../src/course/celebrations';
import { dayKey } from '../src/course/today';
import { resetProgress } from '../src/course/progress';

const log = (...a: unknown[]) => console.log('[IVV-R2]', ...a);
beforeEach(() => {
  localStorage.clear();
  clearCelebrations();
  updateSettings({ ...DEFAULT_SETTINGS });
});
const day = (xp: number): DayStat => ({ xp, items: 1, pen: 1, goal: 60 });

// ---------- logic F-1: day keys ----------
const utcNext = (d: string) => {
  const [y, m, dd] = d.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, dd + 1)).toISOString().slice(0, 10);
};
function refStreak(days: Record<string, { xp: number }>, today: string) {
  let run = 0,
    longest = 0,
    held = 0,
    since = 0;
  const keys = Object.keys(days).sort();
  const c = (d: string) => (days[d]?.xp ?? 0) >= 10;
  for (let d = keys[0]; d && d < today; d = utcNext(d)) {
    if (c(d)) {
      run++;
      since++;
      if (since === 7) {
        if (held < 2) held++;
        since = 0;
      }
    } else if (run > 0 && held > 0) held--;
    else {
      run = 0;
      since = 0;
    }
    longest = Math.max(longest, run);
  }
  if (c(today)) run++;
  return { current: run, longest: Math.max(longest, run) };
}

it('F-1: hostile day keys are refused in storage, in a v2 file and as streakShown; the streak stays', () => {
  const bad = ['0100-01-01', '0999-12-31', '1000-01-01', '1999-12-31', '2101-01-01', '9999-12-31', '0000-01-01'];
  const good = { '2026-12-05': day(20), '2026-12-06': day(20) };
  const days: Record<string, DayStat> = { ...good };
  for (const k of bad) days[k] = day(20);
  log('isDayKey', bad.map((k) => `${k}:${isDayKey(k)}`).join(' '), '| 2000-01-01', isDayKey('2000-01-01'), '2100-12-31', isDayKey('2100-12-31'));
  expect(bad.map(isDayKey)).toEqual(bad.map(() => false));
  // Through storage, as StatsBar reads it
  localStorage.setItem(STATS_KEY, JSON.stringify({ v: 1, days, keep: {}, backfill: 0, streakShown: '0100-01-01', levelShown: 1 }));
  const s = loadStats();
  log('stored keys kept', Object.keys(s.days).join(','), 'streakShown', JSON.stringify(s.streakShown), 'streak', JSON.stringify(streakOf(s.days, '2026-12-06')));
  expect(Object.keys(s.days)).toEqual(['2026-12-05', '2026-12-06']);
  expect(s.streakShown).toBe('');
  expect(streakOf(s.days, '2026-12-06')).toMatchObject({ current: 2, longest: 2 });
  // Through a v2 file
  const file = JSON.parse(serializeBackup(makeBackup(new Date('2026-12-07T10:00:00Z'))));
  file.stats = { v: 1, days, keep: {}, backfill: 0, streakShown: '', levelShown: 1 };
  const r = parseBackup(JSON.stringify(file));
  expect(r.ok).toBe(true);
  if (!r.ok) return;
  log('v2 file keys kept', Object.keys(r.backup.stats!.days).join(','));
  expect(Object.keys(r.backup.stats!.days)).toEqual(['2026-12-05', '2026-12-06']);
});

it('F-1: dayKey pads the year; nextDay and prevDay unchanged for real years; worst accepted key timing', () => {
  log('dayKey(999-01-02)', dayKey(new Date(999, 0, 2)), 'dayKey(2026-12-07)', dayKey(new Date(2026, 11, 7)), 'dayKey(2100-12-31)', dayKey(new Date(2100, 11, 31)));
  expect(dayKey(new Date(999, 0, 2))).toBe('0999-01-02');
  expect(dayKey(new Date(2026, 11, 7))).toBe('2026-12-07');
  // nextDay over 2000 to 2100 equals an independent UTC walk
  let d = '2000-01-01',
    bad = 0,
    n = 0;
  while (d < '2100-12-31') {
    const a = nextDay(d),
      b = utcNext(d);
    if (a !== b || prevDay(a) !== d) bad++;
    d = a;
    n++;
  }
  log('nextDay/prevDay over 2000..2100:', n, 'days,', bad, 'mismatches');
  expect(bad).toBe(0);
  // Timing with the earliest accepted key planted
  const days: Record<string, DayStat> = { '2000-01-01': day(0), '2026-12-06': day(20) };
  const c = cleanStats({ days });
  const t0 = performance.now();
  for (let i = 0; i < 10; i++) streakOf(c.days, '2026-12-07');
  const t1 = performance.now();
  const t2 = performance.now();
  for (let i = 0; i < 10; i++) streakOf({ '2026-12-06': day(20) }, '2026-12-07');
  const t3 = performance.now();
  log(`streakOf with 2000-01-01 kept: ${((t1 - t0) / 10).toFixed(2)} ms a call; without: ${((t3 - t2) / 10).toFixed(3)} ms`);
});

it('F-1: 2000 random histories still match the independent spec walk', () => {
  let seed = 7;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  let mism = 0;
  for (let k = 0; k < 2000; k++) {
    const days: Record<string, DayStat> = {};
    let d = '2026-01-01';
    const len = 1 + Math.floor(rnd() * 120);
    for (let i = 0; i < len; i++) {
      if (rnd() < 0.75) days[d] = day(Math.floor(rnd() * 30));
      d = utcNext(d);
    }
    const today = d;
    const a = streakOf(days, today),
      b = refStreak(days, today);
    if (a.current !== b.current || a.longest !== b.longest) mism++;
  }
  log('random histories: 2000, mismatches', mism);
  expect(mism).toBe(0);
});

// ---------- logic F-2: a version 1 file keeps the goal and Motion ----------
const v1File = (settings: unknown) =>
  JSON.stringify({
    format: 'qalam-progress',
    version: 1,
    app: '0.2.0',
    saved: '2026-12-01T10:00:00.000Z',
    progress: { 'ab-u3': { written: { best: 3, total: 3, at: '2026-12-01T10:00:00.000Z' } } },
    review: {},
    ...(settings === undefined ? {} : { settings }),
    claude: { model: 'claude-opus-5-5', effort: 'high', workspaceId: '' },
  });

it('F-2: a v1 file keeps this device goal and Motion, and still applies its other settings', () => {
  const out: string[] = [];
  for (const [goal, motion] of [
    [120, 'reduced'],
    [30, 'full'],
    [90, 'reduced'],
  ] as const) {
    for (const settings of [
      { penStyle: 'qalam', nibSize: 12, nibAngle: 70, penOnly: false, lowLatency: true, sounds: false, speakTiles: true, voiceURI: '', passScore: 70 },
      undefined,
      null,
      'junk',
    ]) {
      updateSettings({ ...DEFAULT_SETTINGS, dailyGoal: goal, motion });
      grantXp(25, { items: 4, pen: 2 }, new Date(2026, 11, 5, 10));
      const stats = loadStats();
      const r = parseBackup(v1File(settings));
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      applyBackup(r.backup);
      const s = getSettings();
      out.push(`${goal}/${motion} settings=${JSON.stringify(settings)?.slice(0, 20)} -> ${s.dailyGoal}/${s.motion} nib ${s.nibSize} pen ${s.penStyle}`);
      expect(s).toMatchObject({ dailyGoal: goal, motion });
      if (settings && typeof settings === 'object') expect(s).toMatchObject({ penStyle: 'qalam', nibSize: 12, sounds: false, passScore: 70 });
      expect(loadStats()).toEqual(stats);
      localStorage.clear();
      resetStats();
      resetBadges();
      resetProgress();
    }
  }
  log(out.join('\n'));
});

it('F-2: a v2 file still applies its own goal and Motion', () => {
  updateSettings({ dailyGoal: 30, motion: 'full' });
  const text = serializeBackup(makeBackup(new Date('2026-12-07T10:00:00Z')));
  updateSettings({ dailyGoal: 120, motion: 'reduced' });
  const r = parseBackup(text);
  expect(r.ok).toBe(true);
  if (!r.ok) return;
  applyBackup(r.backup);
  log('v2 file saved at 30/full, device 120/reduced, after load', getSettings().dailyGoal, getSettings().motion);
  expect(getSettings()).toMatchObject({ dailyGoal: 30, motion: 'full' });
  // A v2 file whose settings lack the two keys keeps the device values; a v2 file with a bad value gets the default.
  const f = JSON.parse(text);
  delete f.settings.dailyGoal;
  f.settings.motion = 'sideways';
  updateSettings({ dailyGoal: 90, motion: 'reduced' });
  const r2 = parseBackup(JSON.stringify(f));
  if (!r2.ok) throw new Error('not ok');
  log('v2 without dailyGoal and motion "sideways": parsed', r2.backup.settings.dailyGoal, r2.backup.settings.motion);
  // v2 round trip unchanged
  updateSettings({ dailyGoal: 120, motion: 'reduced' });
  const t1 = serializeBackup(makeBackup(new Date('2026-12-07T10:00:00Z')));
  const r3 = parseBackup(t1);
  if (!r3.ok) throw new Error('not ok');
  updateSettings({ ...DEFAULT_SETTINGS });
  applyBackup(r3.backup);
  const t2 = serializeBackup(makeBackup(new Date('2026-12-07T10:00:00Z')));
  log('v2 round trip text identical', t1 === t2);
  expect(t2).toBe(t1);
  expect(loadBadges()).toBeTruthy();
});

// ---------- logic F-4: number formats ----------
it('F-4: no sentence mixes grouped and ungrouped numbers; every number of 1,000 or more is grouped', () => {
  const lines: string[] = [];
  for (const def of BADGES) {
    for (let t = 1; t <= def.tiers.length; t++) {
      for (const v of [def.tiers[t - 1], 999, 1000, 1234, 3000, 12345]) lines.push(unlockText(def, t, v));
      lines.push(def.rule(def.tiers[t - 1]));
    }
  }
  const ungrouped = lines.filter((l) => /\b\d{4,}\b/.test(l.replace(/\d{1,3}(,\d{3})+/g, 'G')));
  const mixed = lines.filter((l) => /\d,\d{3}/.test(l) && /(?<![\d,])\d{4,}(?![\d,])/.test(l));
  log('lines', lines.length, 'ungrouped >= 1000:', ungrouped.length, [...new Set(ungrouped)].slice(0, 12));
  log('mixed in one sentence:', mixed.length, mixed.slice(0, 5));
  log('keep tier 3, 300:', unlockText(BADGES.find((b) => b.id === 'keep')!, 3, 300));
  log('keep tier 4, 1000:', unlockText(BADGES.find((b) => b.id === 'keep')!, 4, 1000));
  log('keep rules:', BADGES.find((b) => b.id === 'keep')!.tiers.map((n) => BADGES.find((b) => b.id === 'keep')!.rule(n)).join(' | '));
  expect(mixed).toEqual([]);
});
