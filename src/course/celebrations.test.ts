import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS, updateSettings } from '../core/settings';
import { gradedCount } from '../exercises/run';
import { findLesson, partsOf } from '.';
import { BADGE_IDS, completesUnit, loadBadges, resetBadges } from './badges';
import {
  clearCelebrations,
  drainCelebrations,
  orderFlush,
  pendingCelebrations,
  queueCelebration,
  subscribeCelebrations,
  takeCelebrations,
  type Celebration,
} from './celebrations';
import { resetProgress, type Progress } from './progress';
import { finishXp, rewardAnswer, rewardCompose, rewardFinish } from './rewards';
import { loadStats, resetStats } from './stats';
import { dayKey } from './today';

const AT = '2026-12-01T10:00:00.000Z';

describe('celebration queue (spec 5.0)', () => {
  beforeEach(() => clearCelebrations());

  it('plays streak, then level, then badges in table order, at most 3 badges a flush', () => {
    const items: Celebration[] = [
      { kind: 'badge', id: 'keep', tier: 1 },
      { kind: 'badge', id: 'letters-ab-u2', tier: 1 },
      { kind: 'level', from: 3, to: 4 },
      { kind: 'badge', id: 'units', tier: 1 },
      { kind: 'streak' },
      { kind: 'badge', id: 'first-words', tier: 1 },
    ];
    const f = orderFlush(items, BADGE_IDS);
    expect(f.list).toEqual([
      { kind: 'streak' },
      { kind: 'level', from: 3, to: 4 },
      { kind: 'badge', id: 'letters-ab-u2', tier: 1 },
      { kind: 'badge', id: 'first-words', tier: 1 },
      { kind: 'badge', id: 'units', tier: 1 },
    ]);
    expect(f.more).toBe(1);
  });

  it('keeps one entry per badge at its highest tier, one level-up spanning both, one streak', () => {
    queueCelebration({ kind: 'badge', id: 'words', tier: 1 });
    queueCelebration({ kind: 'badge', id: 'words', tier: 3 });
    queueCelebration({ kind: 'badge', id: 'words', tier: 2 });
    queueCelebration({ kind: 'level', from: 2, to: 3 });
    queueCelebration({ kind: 'level', from: 3, to: 4 });
    queueCelebration({ kind: 'streak' });
    queueCelebration({ kind: 'streak' });
    expect(pendingCelebrations()).toEqual([{ kind: 'badge', id: 'words', tier: 3 }, { kind: 'level', from: 2, to: 4 }, { kind: 'streak' }]);
  });

  it('takes one kind out (Keep writing shows the streak as a toast) and drains the rest in order', () => {
    const cb = vi.fn();
    const off = subscribeCelebrations(cb);
    queueCelebration({ kind: 'badge', id: 'keep', tier: 1 });
    queueCelebration({ kind: 'streak' });
    expect(takeCelebrations('streak')).toEqual([{ kind: 'streak' }]);
    expect(pendingCelebrations()).toEqual([{ kind: 'badge', id: 'keep', tier: 1 }]);
    expect(drainCelebrations(BADGE_IDS)).toEqual({ list: [{ kind: 'badge', id: 'keep', tier: 1 }], more: 0 });
    expect(pendingCelebrations()).toEqual([]);
    expect(cb).toHaveBeenCalledTimes(4);
    off();
  });
});

describe('rewards (spec 3.1, 3.5)', () => {
  beforeEach(() => {
    localStorage.clear();
    resetProgress();
    resetStats();
    resetBadges();
    clearCelebrations();
    updateSettings({ ...DEFAULT_SETTINGS });
  });

  it('grants item XP for a right first try and nothing for a miss, counting items and pen items', () => {
    const now = new Date(2026, 11, 7, 9);
    loadBadges(now);
    expect(rewardAnswer({ kind: 'write', mode: 'recall', text: 'في البيت', prompt: '' }, true, now).xp).toBe(3);
    expect(rewardAnswer({ kind: 'write', mode: 'recall', text: 'في البيت', prompt: '' }, false, now).xp).toBe(0);
    const r = rewardAnswer({ kind: 'build', word: 'باب', gloss: '', extra: [] }, true, now);
    expect(r.xp).toBe(1);
    expect(r.grant.dayAfter - r.grant.dayBefore).toBe(1);
    expect(loadStats().days[dayKey(now)]).toMatchObject({ xp: 4, items: 3, pen: 1 });
  });

  it('gives +5 a finish, +5 more for a perfect course part, and Write about it +5 and 3 a sentence', () => {
    expect(finishXp('part', 6, 6)).toBe(10);
    expect(finishXp('part', 5, 6)).toBe(5);
    expect(finishXp('part', 0, 0)).toBe(5);
    expect(finishXp('round', 10, 10)).toBe(5);
    const now = new Date(2026, 11, 7, 9);
    expect(rewardFinish('part', 4, 4, now)).toBe(10);
    const r = rewardCompose(3, now);
    expect(r.xp).toBe(14);
    expect(r.grant.dayAfter).toBe(24);
    // 24 XP crossed 10 today: the streak overlay is queued.
    expect(pendingCelebrations()).toContainEqual({ kind: 'streak' });
  });

  // Cold run TO-51 item 12 (TO-52 B): a part where every item was skipped earned +5 and أحسنت.
  it('gives nothing for a finish where nothing was answered, and +5 once anything was, right or wrong', () => {
    expect(finishXp('part', 0, 7, 0)).toBe(0);
    expect(finishXp('round', 0, 12, 0)).toBe(0);
    expect(finishXp('part', 0, 7, 1)).toBe(5);
    expect(finishXp('part', 7, 7, 7)).toBe(10);
    const now = new Date(2026, 11, 8, 9);
    expect(rewardFinish('part', 0, 7, now, 0)).toBe(0);
    expect(loadStats().days[dayKey(now)]?.xp ?? 0).toBe(0);
    expect(rewardFinish('round', 0, 12, now, 2)).toBe(5);
    expect(loadStats().days[dayKey(now)]?.xp).toBe(5);
  });
});

describe('the unit moment (addendum 5.0, 5.3)', () => {
  it('plays between streak and level, and is dropped beside a units or module badge', () => {
    const unit: Celebration = { kind: 'moment', id: 'unit:m1-l1' };
    expect(orderFlush([{ kind: 'level', from: 1, to: 2 }, unit, { kind: 'streak' }], BADGE_IDS).list).toEqual([
      { kind: 'streak' },
      unit,
      { kind: 'level', from: 1, to: 2 },
    ]);
    expect(orderFlush([unit, { kind: 'badge', id: 'units', tier: 1 }], BADGE_IDS).list).toEqual([{ kind: 'badge', id: 'units', tier: 1 }]);
    expect(orderFlush([unit, { kind: 'badge', id: 'module-m1', tier: 1 }], BADGE_IDS).list).toEqual([
      { kind: 'badge', id: 'module-m1', tier: 1 },
    ]);
    expect(orderFlush([unit, { kind: 'badge', id: 'perfect', tier: 1 }], BADGE_IDS).list).toEqual([
      unit,
      { kind: 'badge', id: 'perfect', tier: 1 },
    ]);
  });

  it('triggers only on the step from not complete to complete', () => {
    const lesson = findLesson('m1-l1')!.lesson;
    const ids = partsOf(lesson).map((p) => p.id);
    const done = (n: number): Progress => ({
      'm1-l1': Object.fromEntries(ids.slice(0, n).map((id) => [id, { best: 1, total: gradedCount(lesson.parts[id] ?? []) || 1, at: AT }])),
    });
    expect(completesUnit(done(ids.length - 1), done(ids.length), 'm1-l1')).toBe(true);
    expect(completesUnit(done(ids.length), done(ids.length), 'm1-l1')).toBe(false);
    expect(completesUnit(done(1), done(2), 'm1-l1')).toBe(false);
  });
});
