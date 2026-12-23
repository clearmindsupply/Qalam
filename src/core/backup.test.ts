import { beforeEach, describe, expect, it } from 'vitest';
import { getClaude, updateClaude } from '../ai/claude';
import { gradedCount } from '../exercises/run';
import { findLesson } from '../course';
import { loadProgress, recordPart, resetProgress } from '../course/progress';
import { drillPool } from '../course/drills';
import { itemKey, loadReview, resetReview, saveReview } from '../course/review';
import {
  applyBackup,
  backupFileName,
  BACKUP_VERSION,
  countBackup,
  DAMAGED,
  makeBackup,
  MAX_BACKUP_BYTES,
  NEWER,
  NOT_A_BACKUP,
  parseBackup,
  serializeBackup,
} from './backup';
import { DEFAULT_SETTINGS, getSettings, updateSettings } from './settings';
import { loadBadges, resetBadges, syncBadges } from '../course/badges';
import { clearCelebrations, pendingCelebrations } from '../course/celebrations';
import { grantXp, loadStats, resetStats, updateKeep } from '../course/stats';

const KEY = 'sk-ant-api03-secret-test-key';
/** New words records must carry the part's current total, or loading drops them (R-44 F6). */
const M1_WORDS = gradedCount(findLesson('m1-l1')!.lesson.parts['words-1']);
const AK1_WORDS = gradedCount(findLesson('ak1-c1')!.lesson.parts['words-2']);
/** A review key the course has. */
const CHOOSE = itemKey(drillPool('words', 'all')[0]);

describe('progress backup', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    resetProgress();
    resetReview();
    resetStats();
    resetBadges();
    clearCelebrations();
    updateSettings({ ...DEFAULT_SETTINGS });
    updateClaude({ apiKey: KEY, model: 'claude-opus-5-5', effort: 'high', workspaceId: 'wrkspc_1' });
  });

  it('holds progress, the review queue, and settings, but never the Claude key', () => {
    recordPart('m1-l1', 'words-1', 9, M1_WORDS, new Date('2026-12-01T10:00:00Z'));
    recordPart('m1-l1', 'written', 4, 6, new Date('2026-12-01T10:05:00Z'));
    saveReview({ [CHOOSE]: { step: 2, due: 5, misses: 1 } });
    updateSettings({ nibSize: 12, penStyle: 'qalam' });
    const b = makeBackup(new Date('2026-12-06T12:00:00Z'));
    const text = serializeBackup(b);
    expect(text).not.toContain(KEY);
    expect(text).not.toContain('apiKey');
    expect(b.format).toBe('qalam-progress');
    expect(b.version).toBe(BACKUP_VERSION);
    expect(b.saved).toBe('2026-12-06T12:00:00.000Z');
    expect(b.progress['m1-l1']?.['words-1']).toEqual({
      best: 9,
      total: M1_WORDS,
      at: '2026-12-01T10:00:00.000Z',
      first: '2026-12-01T10:00:00.000Z',
    });
    expect(b.review).toEqual({ [CHOOSE]: { step: 2, due: 5, misses: 1 } });
    expect(b.settings.nibSize).toBe(12);
    expect(b.claude).toEqual({ model: 'claude-opus-5-5', effort: 'high', workspaceId: 'wrkspc_1' });
    expect(countBackup(b)).toEqual({ parts: 2, review: 1 });
  });

  it('keeps which writing items were written with the pen, through a save and a load (TO-52 A)', () => {
    recordPart('m1-l1', 'written', 1, 6, new Date('2026-12-01T10:05:00Z'), ['write|recall||مرحبا', 'write|copy||أنا']);
    const r = parseBackup(serializeBackup(makeBackup()));
    expect(r.ok && r.backup.progress['m1-l1']?.written?.wrote).toEqual(['write|copy||أنا', 'write|recall||مرحبا']);
    // An unsound list (here places, as an unreleased build stored them) loads as nothing written.
    const bad = JSON.parse(serializeBackup(makeBackup()));
    bad.progress['m1-l1'].written.wrote = [0, 2];
    const r2 = parseBackup(JSON.stringify(bad));
    expect(r2.ok && r2.backup.progress['m1-l1']?.written?.wrote).toEqual([]);
    // A record with no list is one saved before Qalam kept it.
    delete bad.progress['m1-l1'].written.wrote;
    const r3 = parseBackup(JSON.stringify(bad));
    expect(r3.ok && r3.backup.progress['m1-l1']?.written).not.toHaveProperty('wrote');
  });

  it('round-trips: save, clear, load gives back the same progress, review, and settings', () => {
    recordPart('ak1-c1', 'words-2', 7, AK1_WORDS);
    saveReview({ 'build|بيت': { step: 1, due: 0, misses: 3 } });
    updateSettings({ passScore: 75, sounds: false });
    const text = serializeBackup(makeBackup());
    const before = { progress: loadProgress(), review: loadReview(), settings: { ...getSettings() } };

    resetProgress();
    resetReview();
    updateSettings({ ...DEFAULT_SETTINGS });
    const r = parseBackup(text);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    applyBackup(r.backup);
    expect({ progress: loadProgress(), review: loadReview(), settings: { ...getSettings() } }).toEqual(before);
    // The key on this device is untouched by a load.
    expect(getClaude().apiKey).toBe(KEY);
  });

  it('a key inside a file is ignored, and the device key stays', () => {
    const b = JSON.parse(serializeBackup(makeBackup())) as Record<string, unknown>;
    b.claude = { apiKey: 'sk-ant-api03-from-file', model: 'claude-haiku-5-5', effort: 'low', workspaceId: '' };
    const r = parseBackup(JSON.stringify(b));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(JSON.stringify(r.backup)).not.toContain('from-file');
    applyBackup(r.backup);
    expect(getClaude().apiKey).toBe(KEY);
    expect(getClaude().model).toBe('claude-haiku-5-5');
  });

  it('refuses files that are not progress files, newer versions, malformed versions, and damaged data', () => {
    const good = JSON.parse(serializeBackup(makeBackup())) as Record<string, unknown>;
    const bad = (patch: Record<string, unknown>) => parseBackup(JSON.stringify({ ...good, ...patch }));
    expect(parseBackup('not json')).toEqual({ ok: false, error: NOT_A_BACKUP });
    expect(parseBackup('[]')).toEqual({ ok: false, error: NOT_A_BACKUP });
    expect(bad({ format: 'something-else' })).toEqual({ ok: false, error: NOT_A_BACKUP });
    expect(bad({ version: BACKUP_VERSION + 1 })).toEqual({ ok: false, error: NEWER });
    // A version that is not a whole number is not a newer file: updating would not help.
    for (const version of ['1', 1.5, 0, -1, null, 'one'])
      expect(bad({ version }), String(version)).toEqual({ ok: false, error: NOT_A_BACKUP });
    expect(bad({ review: [] })).toEqual({ ok: false, error: DAMAGED });
    expect(bad({ progress: 'x' })).toEqual({ ok: false, error: DAMAGED });
    expect(parseBackup('x'.repeat(MAX_BACKUP_BYTES + 1)).ok).toBe(false);
  });

  it('keeps only lessons, parts, and review items the course has, with sound numbers, and counts what it leaves out', () => {
    const good = JSON.parse(serializeBackup(makeBackup())) as Record<string, unknown>;
    const at = '2026-12-01T10:00:00.000Z';
    const r = parseBackup(
      JSON.stringify({
        ...good,
        progress: {
          'm1-l1': {
            'words-1': { best: 9, total: 13, at },
            'words-7': { best: 1, total: 2, at }, // no such part in this lesson
            written: { best: '1', total: 2, at }, // not a number
            drag: { best: 5, total: 4, at }, // best above total: kept, with best set to the total
            listen: { best: 1, total: 2, at: 'yesterday' }, // not a date
          },
          'no-such-lesson': { written: { best: 1, total: 2, at } },
          ['__proto__']: { written: { best: 1, total: 2, at } }, // an own "__proto__" key, as JSON.parse makes one
        },
        review: {
          [CHOOSE]: { step: 2, due: 5, misses: 1 },
          'choose|meaning|nonsense': { step: 1, due: 0, misses: 1 }, // not in the course
          'build|بيت': { step: 99, due: 0, misses: 1 }, // step out of range
          'intro|كتاب': { step: 1, due: 0, misses: 1 }, // intro cards are never reviewed
        },
        app: '<img src=x onerror=alert(1)>',
        saved: 'not a date',
      }),
    );
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.backup.progress).toEqual({ 'm1-l1': { 'words-1': { best: 9, total: 13, at }, drag: { best: 4, total: 4, at } } });
    expect(r.backup.review).toEqual({ [CHOOSE]: { step: 2, due: 5, misses: 1 } });
    expect(r.skipped).toBe(8);
    expect(countBackup(r.backup)).toEqual({ parts: 2, review: 1 });
    expect(r.backup.app).toBe('unknown');
    expect(r.backup.saved).toBe('');
    expect(({} as Record<string, unknown>).written).toBeUndefined();
  });

  it("carries each part's first finish, and a file from before first finishes loads with its last finishes (R-101 F-2)", () => {
    const good = JSON.parse(serializeBackup(makeBackup())) as Record<string, unknown>;
    const [day1, day5] = ['2026-12-01T10:00:00.000Z', '2026-12-05T10:00:00.000Z'];
    const r = parseBackup(
      JSON.stringify({
        ...good,
        progress: {
          'ab-u3': {
            written: { best: 3, total: 3, at: day5, first: day1 }, // kept
            drag: { best: 2, total: 2, at: day1, first: day5 }, // a first finish after the last one: left out
            listen: { best: 2, total: 2, at: day1, first: 'soon' }, // not a date: left out
            together: { best: 2, total: 2, at: day5 }, // a file from before TO-48
          },
        },
      }),
    );
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.backup.progress).toEqual({
      'ab-u3': {
        written: { best: 3, total: 3, at: day5, first: day1 },
        drag: { best: 2, total: 2, at: day1 },
        listen: { best: 2, total: 2, at: day1 },
        together: { best: 2, total: 2, at: day5 },
      },
    });
    // Nothing in the record is counted as left out: only the unsound first finish goes.
    expect(r.skipped).toBe(0);
  });

  it('settings outside what the Settings screen offers, and unsafe Claude options, fall back', () => {
    const good = JSON.parse(serializeBackup(makeBackup())) as Record<string, unknown>;
    const r = parseBackup(
      JSON.stringify({
        ...good,
        app: '0.2.0',
        settings: { nibSize: 1e9, nibAngle: 1e300, passScore: -50, penStyle: 'brush', voiceURI: 'a\r\nb', sounds: 'yes', extra: 1 },
        claude: { model: 'gpt', effort: 'max', workspaceId: 'wrk\r\nX-Evil: 1' },
      }),
    );
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.backup.settings).toEqual(DEFAULT_SETTINGS);
    expect(r.backup.claude).toEqual({ model: 'claude-opus-5-5', effort: 'high', workspaceId: 'wrkspc_1' });
    expect(r.backup.app).toBe('0.2.0');
    const ok = parseBackup(
      JSON.stringify({ ...good, settings: { nibSize: 12, nibAngle: 45, passScore: 75, penStyle: 'qalam', sounds: false } }),
    );
    expect(ok.ok && ok.backup.settings).toEqual({
      ...DEFAULT_SETTINGS,
      nibSize: 12,
      nibAngle: 45,
      passScore: 75,
      penStyle: 'qalam',
      sounds: false,
    });
    expect(parseBackup(JSON.stringify({ ...good, settings: { passScore: 72 } })).ok && DEFAULT_SETTINGS.passScore).toBe(60);
  });

  it('version 2 round-trips XP, days, Keep writing counters, badges, and the goal and motion settings', () => {
    recordPart('ab-u2', 'written', 2, 4);
    loadBadges();
    updateSettings({ dailyGoal: 90, motion: 'reduced' });
    grantXp(40, { items: 6, pen: 3 }, new Date(2026, 11, 5, 10));
    updateKeep((k) => ({ ...k, items: 30, bestCombo: 12, seen: ['بيت'] }));
    syncBadges();
    clearCelebrations();
    const b = makeBackup();
    expect(b.version).toBe(2);
    const text = serializeBackup(b);
    const before = { stats: loadStats(), badges: loadBadges(), settings: { ...getSettings() } };
    expect(before.badges.earned['letters-ab-u2']?.tier).toBe(1);

    resetProgress();
    resetStats();
    resetBadges();
    updateSettings({ ...DEFAULT_SETTINGS });
    const r = parseBackup(text);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    applyBackup(r.backup);
    expect({ stats: loadStats(), badges: loadBadges(), settings: { ...getSettings() } }).toEqual(before);
    // No celebrations for a loaded file.
    expect(pendingCelebrations()).toEqual([]);
  });

  it("a version 1 file still loads, and leaves this device's stats, badges, daily goal and Motion as they are", () => {
    updateSettings({ dailyGoal: 120, motion: 'reduced' });
    grantXp(25, { items: 4, pen: 2 }, new Date(2026, 11, 5, 10));
    updateKeep((k) => ({ ...k, items: 7 }));
    const stats = loadStats();
    const badges = loadBadges();
    const v1 = {
      format: 'qalam-progress',
      version: 1,
      app: '0.2.0',
      saved: '2026-12-01T10:00:00.000Z',
      progress: { 'ab-u3': { written: { best: 3, total: 3, at: '2026-12-01T10:00:00.000Z' } } },
      review: {},
      settings: { ...DEFAULT_SETTINGS, dailyGoal: undefined, motion: undefined },
      claude: { model: 'claude-opus-5-5', effort: 'high', workspaceId: '' },
    };
    const r = parseBackup(JSON.stringify(v1));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.backup.stats).toBeUndefined();
    expect(r.backup.badges).toBeUndefined();
    clearCelebrations();
    applyBackup(r.backup);
    expect(loadProgress()['ab-u3']?.written?.best).toBe(3);
    expect(loadStats()).toEqual(stats);
    // Badges catch up with the loaded progress, silently.
    expect(loadBadges().earned['letters-ab-u3']?.tier).toBe(1);
    expect(loadBadges().earned).toMatchObject(badges.earned);
    expect(pendingCelebrations()).toEqual([]);
    expect(getSettings()).toMatchObject({ dailyGoal: 120, motion: 'reduced' });
  });

  it('carries "Check words as I write" and its pause, and cleans bad values (AF-5)', () => {
    updateSettings({ autoCheck: false, checkPause: 'short' });
    const text = serializeBackup(makeBackup());
    expect(JSON.parse(text).settings).toMatchObject({ autoCheck: false, checkPause: 'short' });
    updateSettings({ ...DEFAULT_SETTINGS });
    const r = parseBackup(text);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    applyBackup(r.backup);
    expect(getSettings()).toMatchObject({ autoCheck: false, checkPause: 'short' });
    const good = JSON.parse(text) as Record<string, unknown>;
    const bad = parseBackup(JSON.stringify({ ...good, settings: { ...DEFAULT_SETTINGS, autoCheck: 'yes', checkPause: 'slow' } }));
    expect(bad.ok && bad.backup.settings).toMatchObject({ autoCheck: true, checkPause: 'normal' });
  });

  it("a file from before the flow settings leaves this device's values as they are (R-62 F-2 rule)", () => {
    // Non-defaults on the device first, so keeping them is not the same as taking the defaults.
    updateSettings({ autoCheck: false, checkPause: 'long' });
    const good = JSON.parse(serializeBackup(makeBackup())) as Record<string, unknown>;
    const old: Record<string, unknown> = { ...(good.settings as Record<string, unknown>), nibSize: 11 };
    delete old.autoCheck;
    delete old.checkPause;
    updateSettings({ ...DEFAULT_SETTINGS, autoCheck: false, checkPause: 'long' });
    const r = parseBackup(JSON.stringify({ ...good, settings: old }));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.backup.settings).toMatchObject({ autoCheck: false, checkPause: 'long', nibSize: 11 });
    applyBackup(r.backup);
    expect(getSettings()).toMatchObject({ autoCheck: false, checkPause: 'long', nibSize: 11 });
  });

  it('checks the stats and badges in a version 2 file', () => {
    const good = JSON.parse(serializeBackup(makeBackup())) as Record<string, unknown>;
    const r = parseBackup(
      JSON.stringify({
        ...good,
        stats: { days: { '2026-12-01': { xp: -4, items: 1, pen: 1, goal: 60 }, '2026-12-02': { xp: 30, items: 3, pen: 1, goal: 60 } } },
        badges: { earned: { words: { tier: 7, at: [] }, keep: { tier: 1, at: ['2026-12-02T10:00:00.000Z'] } }, seen: 5 },
      }),
    );
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(Object.keys(r.backup.stats!.days)).toEqual(['2026-12-02']);
    expect(r.backup.badges!.earned).toEqual({ keep: { tier: 1, at: ['2026-12-02T10:00:00.000Z'] } });
    expect(r.backup.badges!.seen).toBe('');
  });

  it('names the file by date', () => {
    expect(backupFileName(new Date(2026, 11, 6, 9, 30))).toBe('qalam-progress-2026-12-06.json');
    expect(backupFileName(new Date(2027, 0, 9))).toBe('qalam-progress-2027-01-09.json');
  });
});
