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
  lettersWritten,
  sentencesWritten,
  syncBadges,
  tierNumber,
  tierOf,
  unlockText,
  wordsLearned,
  writtenIn,
  type BadgeCtx,
} from './badges';
import { clearCelebrations, pendingCelebrations } from './celebrations';
import { loadProgress, recordPart, resetProgress, type Progress } from './progress';
import { itemKey } from './review';
import { emptyStats, resetStats, saveStats, streakOf, type Stats } from './stats';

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
    expect(findBadge('letters-ab-u1')!.rule(1)).toBe('Write each of these letters with the pen in the Write part of Unit 1.');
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
      'm1-l2': { 'words-99': { best: 4, total: 4, at: AT } },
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
    expect(findBadge('compose')!.rule(1)).toBe('Finish Write about it in 1 lesson, with a sentence marked "I wrote this".');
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
    expect(partsOf(findLesson('ab-u1')!.lesson).map((p) => p.id)).toContain('written');
  });
});

/**
 * Cold run TO-51 item 1 (TO-52 A): skipping counted as writing. "You wrote every letter in this
 * group" after a Write part with every item skipped, "You have written 52 sentences" with every
 * sentence skipped. Written counts now take only items written with the pen and passed, kept on the
 * part's record (`wrote`); a record saved before that counts as it did, since no one can tell.
 */
describe('only items written with the pen and passed count as written (TO-52 A)', () => {
  beforeEach(() => {
    localStorage.clear();
    resetProgress();
    resetStats();
    clearCelebrations();
  });

  const items = (id: string, part: string) => findLesson(id)!.lesson.parts[part as 'written'] ?? [];
  const writeAt = (id: string, part: string, pred: (text: string) => boolean = () => true) =>
    items(id, part).flatMap((ex, i) => (ex.kind === 'write' && pred(ex.text) ? [i] : []));
  /** The review keys of these places in a part: what a record stores (TO-52 IV&V F-3). */
  const keysAt = (id: string, part: string, places: number[]) => places.map((i) => itemKey(items(id, part)[i]));

  it('every letter group can be earned: each of its letters is a letter of its own in its Write part', () => {
    for (const g of letterGroups())
      for (const c of g.letters)
        expect(
          items(g.lesson.id, 'written').some((ex) => ex.kind === 'write' && ex.text === c),
          `${g.lesson.id} ${c}`,
        ).toBe(true);
  });

  it('a Write part finished with every item skipped earns no letter badge; each letter written earns it', () => {
    const g = letterGroups().find((x) => x.lesson.id === 'ab-u2')!;
    const total = gradedCount(items('ab-u2', 'written'));
    const rec = (places: number[]): Progress => ({
      'ab-u2': { written: { best: 0, total, at: AT, wrote: keysAt('ab-u2', 'written', places) } },
    });
    expect(lettersWritten(rec([]), g)).toBe(false);
    expect(value('letters-ab-u2', ctx(rec([])))).toBe(0);
    // Two of the three letters is not every letter.
    const letters = writeAt('ab-u2', 'written', (t) => g.letters.includes(t));
    expect(letters.length).toBeGreaterThanOrEqual(3);
    expect(value('letters-ab-u2', ctx(rec(letters.slice(0, -1))))).toBe(0);
    // The words of the part are not letters.
    expect(value('letters-ab-u2', ctx(rec(writeAt('ab-u2', 'written', (t) => [...t].length > 1))))).toBe(0);
    expect(value('letters-ab-u2', ctx(rec(letters)))).toBe(1);
    // A record from before Qalam kept what was written counts as it did: the badge stays reachable for it.
    expect(value('letters-ab-u2', ctx({ 'ab-u2': { written: { best: 0, total, at: AT } } }))).toBe(1);
  });

  it('counts sentences written with the pen and passed, never skipped ones', () => {
    const l = findLesson('m1-l2')!.lesson;
    const sentences = writeAt('m1-l2', 'written', (t) => t.split(' ').length >= 2);
    expect(sentences.length).toBeGreaterThan(1);
    const total = gradedCount(l.parts.written);
    const rec = (places: number[]): Progress => ({
      'm1-l2': { written: { best: 0, total, at: AT, wrote: keysAt('m1-l2', 'written', places) } },
    });
    expect(sentencesWritten({ progress: rec([]), stats: emptyStats() })).toBe(0);
    expect(sentencesWritten({ progress: rec(sentences.slice(0, 1)), stats: emptyStats() })).toBe(1);
    expect(sentencesWritten({ progress: rec(sentences), stats: emptyStats() })).toBe(sentences.length);
    // A key the part does not hold, or one of a tap item, counts for nothing.
    const other: Progress = { 'm1-l2': { written: { best: 0, total, at: AT, wrote: ['write|recall||لا شيء', 'build|باب'] } } };
    expect(sentencesWritten({ progress: other, stats: emptyStats() })).toBe(0);
    expect(writtenIn(other, l, 'written').size).toBe(0);
    // Not finished: nothing written there.
    expect(writtenIn({}, l, 'written').size).toBe(0);
  });

  it('keeps what each run wrote, across replays and when the part itself changed', () => {
    const total = gradedCount(items('m1-l2', 'written'));
    const [a, b] = keysAt('m1-l2', 'written', writeAt('m1-l2', 'written'));
    recordPart('m1-l2', 'written', 0, total, new Date(AT), []);
    recordPart('m1-l2', 'written', 1, total, new Date(AT), [b]);
    recordPart('m1-l2', 'written', 0, total, new Date(AT), [a]);
    expect(loadBadgesProgress()['m1-l2']?.written?.wrote).toEqual([a, b].sort());
    // Another total (TO-52 IV&V N-2, R-144): the best starts again, but the written record is by key, so it is kept.
    recordPart('m1-l2', 'written', 0, total + 1, new Date(AT), [a]);
    expect(loadBadgesProgress()['m1-l2']?.written?.wrote).toEqual([a, b].sort());
    expect(loadBadgesProgress()['m1-l2']?.written?.total).toBe(total + 1);
    expect(loadBadgesProgress()['m1-l2']?.written?.best).toBe(0);
    recordPart('m1-l2', 'written', 0, total + 1, new Date(AT), []);
    expect(loadBadgesProgress()['m1-l2']?.written?.wrote).toEqual([a, b].sort());
  });

  it('a record saved before, with no written list, stays as it is when the part changed (R-144 N-2)', () => {
    const total = gradedCount(items('m1-l2', 'written'));
    localStorage.setItem('qalam.course.v1', JSON.stringify({ 'm1-l2': { written: { best: 1, total, at: AT } } }));
    recordPart('m1-l2', 'written', 0, total + 1, new Date(AT), []);
    expect(loadBadgesProgress()['m1-l2']?.written?.wrote).toBeUndefined();
  });

  it('a record saved before stays as it counted after a replay, never lowered by it', () => {
    const total = gradedCount(items('m1-l2', 'written'));
    localStorage.setItem('qalam.course.v1', JSON.stringify({ 'm1-l2': { written: { best: 1, total, at: AT } } }));
    const before = sentencesWritten({ progress: loadBadgesProgress(), stats: emptyStats() });
    expect(before).toBeGreaterThan(0);
    recordPart('m1-l2', 'written', 0, total, new Date(AT), []);
    expect(loadBadgesProgress()['m1-l2']?.written?.wrote).toBeUndefined();
    expect(sentencesWritten({ progress: loadBadgesProgress(), stats: emptyStats() })).toBe(before);
  });

  // TO-52 IV&V F-3: a later build reorders Write parts at the same length (TO-53 puts a trace first).
  it('credits the same items when a later build reorders the part at the same length', () => {
    const g = letterGroups().find((x) => x.lesson.id === 'ab-u2')!;
    const part = items('ab-u2', 'written');
    const letters = writeAt('ab-u2', 'written', (t) => g.letters.includes(t));
    const record: Progress = {
      'ab-u2': { written: { best: 0, total: gradedCount(part), at: AT, wrote: keysAt('ab-u2', 'written', letters) } },
    };
    // The same items in reverse order, as another build might list them.
    const reordered = { ...g.lesson, parts: { ...g.lesson.parts, written: [...part].reverse() } };
    const credited = (l: typeof g.lesson) =>
      [...writtenIn(record, l, 'written')].map((i) => (l.parts.written[i] as { text: string }).text).sort();
    expect(credited(reordered)).toEqual(credited(g.lesson));
    expect(credited(reordered).sort()).toEqual([...g.letters].sort());
    expect(lettersWritten(record, { ...g, lesson: reordered })).toBe(true);
    // Only the letters were written: in the reordered part the words in their old places are still not credited.
    const words = reordered.parts.written.flatMap((ex, i) => (ex.kind === 'write' && [...ex.text].length > 1 ? [i] : []));
    for (const i of words) expect(writtenIn(record, reordered, 'written').has(i)).toBe(false);
    // An item whose mode changed (copy to trace) has another key: it is not credited, never another item.
    const traced = {
      ...g.lesson,
      parts: { ...g.lesson.parts, written: part.map((ex) => (ex.kind === 'write' ? { ...ex, mode: 'trace' as const } : ex)) },
    };
    const asTrace = [...writtenIn(record, traced, 'written')].map((i) => (traced.parts.written[i] as { text: string }).text);
    for (const t of asTrace) expect(part.some((ex) => ex.kind === 'write' && ex.mode === 'trace' && ex.text === t)).toBe(true);
  });

  it('a stored list of places (the unreleased 7bd95ff build) or any unsound list counts nothing as written', () => {
    const total = gradedCount(items('ab-u2', 'written'));
    localStorage.setItem('qalam.course.v1', JSON.stringify({ 'ab-u2': { written: { best: 0, total, at: AT, wrote: [0, 1, 2, 3] } } }));
    const p = loadBadgesProgress();
    expect(loadProgressNow()['ab-u2']?.written?.wrote).toEqual([]);
    expect(writtenIn(loadProgressNow(), findLesson('ab-u2')!.lesson, 'written').size).toBe(0);
    expect(p['ab-u2']?.written).toBeDefined();
  });

  it('Write about it counts a lesson only with a sentence marked "I wrote this"', () => {
    const p = (best: number): Progress => ({ 'm1-l1': { compose: { best, total: 3, at: AT } } });
    expect(value('compose', ctx(p(0)))).toBe(0);
    expect(value('compose', ctx(p(1)))).toBe(1);
  });
});

/** Progress as the app loads it: checked, so an unsound written list is read as nothing written. */
const loadProgressNow = () => loadProgress();

function loadBadgesProgress(): Progress {
  return JSON.parse(localStorage.getItem('qalam.course.v1') ?? '{}') as Progress;
}
