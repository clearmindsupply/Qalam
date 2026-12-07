import { beforeEach, describe, expect, it } from 'vitest';
import { gradedCount } from '../exercises/run';
import { ALL_LESSONS, findLesson, MODULES, partsOf } from '.';
import {
  ALPHABET_28,
  BADGE_IDS,
  BADGES,
  BADGES_KEY,
  badgeStates,
  cleanBadges,
  courseCounts,
  earnedCount,
  emptyBadges,
  findBadge,
  hasNewBadge,
  letterGroups,
  loadBadges,
  lookOf,
  markBadgesSeen,
  perfectParts,
  sentencesWritten,
  syncBadges,
  tierNumber,
  tierOf,
  unlockText,
  wordsLearned,
  type BadgeCtx,
} from './badges';
import { clearCelebrations, pendingCelebrations } from './celebrations';
import { recordPart, resetProgress, type Progress } from './progress';
import { emptyStats, resetStats, saveStats, streakOf, type Stats } from './stats';
import type { PartId } from './types';

const AT = '2026-12-01T10:00:00.000Z';
const whole = (id: string, perfect = true) => {
  const l = findLesson(id)!.lesson;
  return Object.fromEntries(
    partsOf(l).map((p) => {
      const total = gradedCount(l.parts[p.id] ?? []) || 1;
      return [p.id, { best: perfect ? total : 0, total, at: AT }];
    }),
  );
};
const ctx = (progress: Progress, stats: Stats = emptyStats()): BadgeCtx => ({
  progress,
  stats,
  streak: streakOf(stats.days, '2026-12-07'),
});
const value = (id: string, c: BadgeCtx) => findBadge(id)!.value(c);

describe('the badge set (spec 4)', () => {
  it('has 24 badges in table order with unique ids', () => {
    expect(BADGES).toHaveLength(24);
    expect(new Set(BADGE_IDS).size).toBe(24);
    expect(BADGE_IDS.slice(0, 9)).toEqual([...Array.from({ length: 8 }, (_, i) => `letters-ab-u${i + 1}`), 'letters-all']);
    expect(BADGE_IDS.slice(9)).toEqual([
      'first-words',
      'words',
      'sentences',
      'compose',
      'units',
      'perfect',
      'module-ab',
      'module-m1',
      'module-ak1',
      'module-ak2',
      'module-ak3',
      'streak',
      'goal',
      'keep',
      'in-a-row',
    ]);
    for (const b of BADGES) {
      expect(b.tiers.length).toBeGreaterThanOrEqual(1);
      expect(b.tiers.length).toBeLessThanOrEqual(5);
      expect([...b.tiers].sort((x, y) => x - y)).toEqual(b.tiers);
    }
  });

  it('takes the letter groups from the course, and they cover all 28 letters', () => {
    const groups = letterGroups();
    expect(groups.map((g) => g.lesson.id)).toEqual(['ab-u1', 'ab-u2', 'ab-u3', 'ab-u4', 'ab-u5', 'ab-u6', 'ab-u7', 'ab-u8']);
    expect(new Set(groups.flatMap((g) => g.letters))).toEqual(new Set(ALPHABET_28));
    expect(groups.map((g) => g.letters.join(' '))).toEqual([
      'ا و ي',
      'ب ت ث',
      'ج ح خ',
      'د ذ ر ز',
      'س ش ص ض',
      'ط ظ ع غ',
      'ف ق ك ل',
      'م ن ه',
    ]);
    for (const g of groups) expect(partsOf(g.lesson).some((p) => p.id === 'written')).toBe(true);
    expect(findBadge('letters-ab-u5')!.glyph).toEqual({ ar: ['س ش', 'ص ض'], size: 24 });
    expect(findBadge('letters-ab-u4')!.glyph).toEqual({ ar: 'د ذ ر ز', size: 26 });
    expect(findBadge('letters-ab-u1')!.rule(1)).toBe('Finish Write in Unit 1.');
  });

  it('names module badges from MODULES', () => {
    for (const m of MODULES) expect(findBadge(`module-${m.id}`)!.name).toBe(m.title);
    expect(findBadge('module-ab')!.rule(1)).toBe('Finish every part of every unit in Letters and sounds.');
    expect(findBadge('module-ak1')!.rule(1)).toBe('Finish every part of every chapter in Part One.');
    expect(findBadge('module-ak2')!.unlock(1, 1)).toBe('You finished every part of every lesson in Part Two.');
    expect(findBadge('module-ak2')!.look).toBe('illuminated');
  });

  it('keeps every top tier at most 90 percent of what the course holds (open point 14.3, TO-20 F3)', () => {
    const c = courseCounts();
    const top = (id: string) => findBadge(id)!.tiers.at(-1)!;
    expect(c.words).toBeGreaterThan(800);
    expect(top('words')).toBeLessThanOrEqual(0.9 * c.words);
    expect(top('sentences')).toBe(700);
    expect(top('sentences')).toBeLessThanOrEqual(0.9 * c.sentences);
    expect(top('units')).toBeLessThanOrEqual(0.9 * c.units);
    expect(top('perfect')).toBeLessThanOrEqual(0.9 * c.parts);
    expect(top('compose')).toBeLessThanOrEqual(0.9 * c.compose);
  });

  it('gives tiered badges their looks by tier', () => {
    const words = findBadge('words')!;
    expect([1, 2, 3, 4, 5].map((t) => lookOf(words, t))).toEqual(['green', 'slate', 'ink', 'saffron', 'illuminated']);
    const units = findBadge('units')!;
    expect([1, 2, 3, 4].map((t) => lookOf(units, t))).toEqual(['green', 'slate', 'saffron', 'illuminated']);
    const compose = findBadge('compose')!;
    expect([1, 2, 3].map((t) => lookOf(compose, t))).toEqual(['green', 'ink', 'illuminated']);
    expect(lookOf(findBadge('first-words')!, 1)).toBe('green');
    // Number glyphs show the highest threshold reached, or the first when locked (TO-20 F5).
    const streak = findBadge('streak')!;
    expect(tierNumber(streak, 0)).toBe(3);
    expect(tierNumber(streak, 3)).toBe(30);
    expect(tierOf(streak, 29)).toBe(2);
  });
});

describe('badge values (spec 4.2)', () => {
  it('counts a letter group when its Write part is done, and all 28 when every group is', () => {
    const p: Progress = { 'ab-u2': { written: { best: 1, total: 4, at: AT } } };
    expect(value('letters-ab-u2', ctx(p))).toBe(1);
    expect(value('letters-ab-u1', ctx(p))).toBe(0);
    expect(value('letters-all', ctx(p))).toBe(0);
    const all: Progress = Object.fromEntries(letterGroups().map((g) => [g.lesson.id, { written: { best: 0, total: 1, at: AT } }]));
    expect(value('letters-all', ctx(all))).toBe(1);
  });

  it('counts words learned once each, from finished New words parts and Keep writing', () => {
    const l = findLesson('m1-l1')!.lesson;
    const total = gradedCount(l.parts['words-1']);
    const p: Progress = { 'm1-l1': { 'words-1': { best: 0, total, at: AT } } };
    const keys = (l.parts['words-1'] ?? []).flatMap((e) => (e.kind === 'choose' ? [e.key] : []));
    expect(keys.length).toBeGreaterThan(0);
    expect(wordsLearned({ progress: p, stats: emptyStats() })).toBe(keys.length);
    const stats = emptyStats();
    stats.keep.seen = [keys[0], 'بيت'];
    expect(wordsLearned({ progress: p, stats })).toBe(keys.length + (keys.includes('بيت') ? 0 : 1));
    expect(value('first-words', ctx(p))).toBe(1);
    expect(value('first-words', ctx({}))).toBe(0);
  });

  it('counts sentences outside New words parts only, plus Keep writing sentences (TO-20 F3)', () => {
    const l = findLesson('m1-l2')!.lesson;
    const written = (l.parts.written ?? []).filter((e) => e.kind === 'write' && e.text.trim().split(/\s+/).length >= 2).length;
    const p: Progress = { 'm1-l2': { written: { best: 0, total: 1, at: AT }, ...whole('m1-l2') } };
    const all = partsOf(l)
      .filter((x) => !x.id.startsWith('words-'))
      .reduce((n, x) => n + (l.parts[x.id] ?? []).filter((e) => e.kind === 'write' && e.text.trim().split(/\s+/).length >= 2).length, 0);
    expect(written).toBeGreaterThan(0);
    const stats = emptyStats();
    stats.keep.sentences = 4;
    expect(sentencesWritten({ progress: p, stats })).toBe(all + 4);
  });

  it('counts perfect parts only among parts the lesson has, never Write about it (TO-20 F4)', () => {
    const p: Progress = {
      'm1-l1': { ...whole('m1-l1'), compose: { best: 3, total: 3, at: AT } },
      'm1-l2': { 'words-99': { best: 4, total: 4, at: AT } as never },
      nope: { written: { best: 4, total: 4, at: AT } },
    };
    const parts = partsOf(findLesson('m1-l1')!.lesson).filter((x) => x.id !== 'compose').length;
    expect(perfectParts(p)).toBe(parts);
    expect(value('compose', ctx(p))).toBe(1);
  });

  it('counts complete units and modules', () => {
    const ab = MODULES.find((m) => m.id === 'ab')!;
    const p: Progress = Object.fromEntries(ab.lessons.map((l) => [l.id, whole(l.id, false)]));
    expect(value('units', ctx(p))).toBe(ab.lessons.length);
    expect(value('module-ab', ctx(p))).toBe(1);
    expect(value('module-m1', ctx(p))).toBe(0);
    expect(value('perfect', ctx(p))).toBe(0);
  });

  it('reads habits from stats: longest streak, goal days, Keep writing items and best run', () => {
    const stats = emptyStats();
    stats.days = {
      '2026-12-04': { xp: 70, items: 1, pen: 1, goal: 60 },
      '2026-12-05': { xp: 50, items: 1, pen: 1, goal: 60 },
      '2026-12-06': { xp: 40, items: 1, pen: 1, goal: 30 },
    };
    stats.keep.items = 30;
    stats.keep.bestCombo = 11;
    const c = ctx({}, stats);
    expect(value('streak', c)).toBe(3);
    expect(value('goal', c)).toBe(2);
    expect(value('keep', c)).toBe(30);
    expect(value('in-a-row', c)).toBe(11);
  });

  it('writes unlock sentences, with "New badge." for one-off badges and the next level for tiered ones (TO-20 F11)', () => {
    expect(unlockText(findBadge('letters-ab-u2')!, 1, 1)).toBe('New badge. You wrote every letter in this group.');
    expect(unlockText(findBadge('words')!, 2, 120)).toBe('Level 2 of 5. You have learned 120 words. Next level at 250.');
    expect(unlockText(findBadge('in-a-row')!, 3, 50)).toBe('Level 3 of 3. Your best run is 50.');
    // One number format in a sentence: thousands grouped in the value and the next level (IV&V F-4).
    expect(unlockText(findBadge('keep')!, 4, 1000)).toBe(
      'Level 4 of 5. You have written 1,000 items in Keep writing. Next level at 3,000.',
    );
    expect(findBadge('keep')!.rule(3000)).toBe('Write 3,000 items in Keep writing.');
    expect(findBadge('compose')!.rule(1)).toBe('Finish Write about it in 1 lesson.');
    expect(findBadge('units')!.rule(1)).toBe('Finish every part of a unit.');
    expect(findBadge('goal')!.rule(1)).toBe('Meet your daily goal once.');
  });
});

describe('badge store and unlocking (spec 3.6, 4.6)', () => {
  beforeEach(() => {
    localStorage.clear();
    resetProgress();
    resetStats();
    clearCelebrations();
  });

  it('validates the store per key', () => {
    const b = cleanBadges({
      v: 1,
      earned: {
        words: { tier: 2, at: [AT, AT, AT, 'nope'] },
        streak: { tier: 9, at: [AT] },
        nope: { tier: 1, at: [AT] },
        'letters-ab-u1': { tier: 1, at: 'x' },
        perfect: 'x',
      },
      seen: 'never',
    });
    expect(b.earned).toEqual({ words: { tier: 2, at: [AT, AT] }, 'letters-ab-u1': { tier: 1, at: [] } });
    expect(b.seen).toBe('');
    for (const bad of [null, 1, [], { earned: [] }]) expect(cleanBadges(bad)).toEqual(emptyBadges());
  });

  it('on first run stores what is earned so far silently, and the new-badge dot shows until Achievements is opened', () => {
    recordPart('ab-u1', 'written', 1, 1);
    const now = new Date('2026-12-07T09:00:00Z');
    const store = loadBadges(now);
    expect(store.earned['letters-ab-u1']).toEqual({ tier: 1, at: [now.toISOString()] });
    expect(localStorage.getItem(BADGES_KEY)).not.toBeNull();
    expect(pendingCelebrations()).toEqual([]);
    expect(hasNewBadge(store)).toBe(true);
    markBadgesSeen(new Date('2026-12-07T09:01:00Z'));
    expect(hasNewBadge(loadBadges())).toBe(false);
    // The Write part was also perfect.
    expect(earnedCount(loadBadges())).toBe(2);
    expect(store.earned.perfect?.tier).toBe(1);
  });

  it('stores new tiers with their times and queues one overlay per badge at its highest tier', () => {
    loadBadges(new Date('2026-12-01T00:00:00Z'));
    const stats = emptyStats();
    stats.keep.items = 120;
    saveStats(stats);
    const now = new Date('2026-12-07T10:00:00Z');
    const up = syncBadges(now);
    expect(up).toEqual([{ id: 'keep', tier: 2 }]);
    expect(loadBadges().earned.keep).toEqual({ tier: 2, at: [now.toISOString(), now.toISOString()] });
    expect(pendingCelebrations()).toEqual([{ kind: 'badge', id: 'keep', tier: 2 }]);
    // Nothing new: nothing queued again.
    clearCelebrations();
    expect(syncBadges(now)).toEqual([]);
    // Tiers never go down.
    stats.keep.items = 0;
    saveStats(stats);
    expect(syncBadges(now)).toEqual([]);
    expect(badgeStates(ctx({}, stats), loadBadges()).find((s) => s.def.id === 'keep')!.tier).toBe(2);
  });

  it('stays silent when asked (a loaded progress file)', () => {
    loadBadges();
    recordPart('ab-u3', 'written', 0, 3);
    expect(syncBadges(new Date(), { silent: true })).toEqual([{ id: 'letters-ab-u3', tier: 1 }]);
    expect(pendingCelebrations()).toEqual([]);
  });

  it('every lesson id the badges read exists', () => {
    for (const g of letterGroups()) expect(ALL_LESSONS).toContain(g.lesson);
    expect(partsOf(findLesson('ab-u1')!.lesson).map((p) => p.id as PartId)).toContain('written');
  });
});
