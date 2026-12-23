import { createStore, isDate, isInt, isObj, readStored } from '../core/stored';
import { lessonPart, MODULES, partsOf, unitLabelOf } from '.';
import { queueCelebration } from './celebrations';
import { loadProgress, partResult, type Progress } from './progress';
import { itemKey } from './review';
import { goalDays, loadStats, streakOf, wordCount, type Stats, type StreakState } from './stats';
import { dayKey } from './today';
import type { Exercise, WriteExercise } from '../exercises/types';
import type { CourseLesson, CourseModule } from './types';
import { isWordsPartId } from './words';

/**
 * Badges (gamify spec section 4). Every value is worked out from stored progress and stats by the
 * pure functions here; the only thing stored is which tier each badge has reached and when.
 * Tiers never go down: if content changes and a value drops, the stored tier stays.
 */

export const BADGES_KEY = 'qalam.badges.v1';
// With storage blocked, badges are worked out again next time.
const storage = createStore({ key: BADGES_KEY, event: 'qalam:badges', load: () => loadBadges() });

export type BadgeLook = 'green' | 'slate' | 'ink' | 'saffron' | 'illuminated';
export type BadgeGroup = 'letters' | 'words' | 'path' | 'habits';
/** Arabic text (one or two lines), the tier's number (the streak adds its drop above), or an icon. */
export type Glyph = { ar: string | [string, string]; size: number } | { num: 'tier'; drop?: boolean } | { icon: 'book' | 'goal' | 'drop' };

export interface BadgeCtx {
  progress: Progress;
  stats: Stats;
  streak: StreakState;
}

export interface BadgeDef {
  id: string;
  group: BadgeGroup;
  name: string;
  glyph: Glyph;
  /** Thresholds, ascending; [1] for one-off badges */
  tiers: number[];
  /** One-off badges only */
  look?: BadgeLook;
  /** ['word', 'words'], for "120 of 250 words" */
  unit: [string, string];
  rule: (n: number) => string;
  unlock: (tier: number, value: number) => string;
  value: (ctx: BadgeCtx) => number;
}

export interface BadgeState {
  def: BadgeDef;
  value: number;
  /** Tier reached: the stored tier, or more if the value has passed another threshold */
  tier: number;
  /** The next threshold, or null at the top */
  next: number | null;
  /** ISO time each tier was reached */
  at: string[];
}

export interface BadgeStore {
  v: 1;
  earned: Record<string, { tier: number; at: string[] }>;
  /** ISO time the Achievements page was last opened, or '' */
  seen: string;
}

const LOOKS_ORDER: BadgeLook[] = ['green', 'slate', 'ink', 'saffron', 'illuminated'];

/** Tier t of n uses look LOOKS_ORDER[round((t - 1) / (n - 1) * 4)]; a one-off badge has its own look. */
export function lookOf(def: BadgeDef, tier: number): BadgeLook {
  if (def.look) return def.look;
  const n = def.tiers.length;
  const t = Math.max(1, tier);
  return LOOKS_ORDER[n > 1 ? Math.round(((t - 1) / (n - 1)) * 4) : 4];
}

export const tierOf = (def: BadgeDef, value: number) => def.tiers.filter((t) => value >= t).length;

/** For number glyphs: the highest threshold reached, or the first when none is (TO-20 F5). */
export const tierNumber = (def: BadgeDef, tier: number) => def.tiers[Math.max(0, tier - 1)];

// ---------- the course, as badges see it ----------

export const ALPHABET_28 = 'ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي'.split(' ');

/** The letters module: the first module with letters focus. */
const lettersModule = (): CourseModule | undefined => MODULES.find((m) => m.focus === 'letters');

export interface LetterGroup {
  lesson: CourseLesson;
  module: CourseModule;
  letters: string[];
}

/**
 * Letter groups come from the course (spec 4.1): every lesson of the letters module whose letters
 * hold any of the 28 base letters is one group, with those base letters in lesson order.
 */
export function letterGroups(): LetterGroup[] {
  const m = lettersModule();
  if (!m) return [];
  return m.lessons
    .map((lesson) => ({ lesson, module: m, letters: (lesson.letters ?? []).filter((c) => ALPHABET_28.includes(c)) }))
    .filter((g) => g.letters.length > 0);
}

const isDonePart = (progress: Progress, l: CourseLesson, p: string) =>
  !!partResult(progress, l.id, p) && partsOf(l).some((x) => x.id === p);

const ALL = () => MODULES.flatMap((m) => m.lessons);

let wordsMap: Map<string, string[]> | null = null;
/** The VOCAB keys each New words part checks, by "lessonId|partId". Each word of a part has one check. */
function wordsOfParts(): Map<string, string[]> {
  if (wordsMap) return wordsMap;
  wordsMap = new Map();
  for (const l of ALL())
    for (const p of partsOf(l)) {
      if (!isWordsPartId(p.id)) continue;
      const keys = [...new Set((l.parts[p.id] ?? []).flatMap((ex) => (ex.kind === 'choose' ? [ex.key] : [])))];
      wordsMap.set(`${l.id}|${p.id}`, keys);
    }
  return wordsMap;
}

/** Words learned: Keep writing's new words and every word of a finished New words part, once each. */
export function wordsLearned({ progress, stats }: Pick<BadgeCtx, 'progress' | 'stats'>): number {
  const all = new Set(stats.keep.seen);
  for (const [k, keys] of wordsOfParts()) {
    const [lessonId, part] = k.split('|');
    if (partResult(progress, lessonId, part)) keys.forEach((w) => all.add(w));
  }
  return all.size;
}

/** A sentence item: something written of 2 or more words, outside New words parts (TO-20 F3). */
const isSentence = (ex: Exercise | undefined, part: string): ex is WriteExercise =>
  !isWordsPartId(part) && ex?.kind === 'write' && wordCount(ex.text) >= 2;
const sentenceItems = (l: CourseLesson, part: string) => (lessonPart(l, part) ?? []).filter((ex) => isSentence(ex, part)).length;

/**
 * The places of a finished part's writing items that count as written with the pen (TO-52 A): those
 * whose review key its record lists as written and passed, wherever the part now puts them. A record saved before Qalam kept that counts every writing
 * item of the part, as it did then (what was skipped then cannot be told). Empty for a part not finished.
 */
export function writtenIn(progress: Progress, l: CourseLesson, part: string): Set<number> {
  if (!isDonePart(progress, l, part)) return new Set();
  const r = partResult(progress, l.id, part)!;
  const items = lessonPart(l, part) ?? [];
  if (r.wrote) {
    const keys = new Set(r.wrote);
    return new Set(items.flatMap((ex, i) => (ex.kind === 'write' && keys.has(itemKey(ex)) ? [i] : [])));
  }
  return new Set(items.flatMap((ex, i) => (ex.kind === 'write' ? [i] : [])));
}

/** Sentences written: sentence items written with the pen and passed in course parts, plus Keep writing's (TO-52 A). */
export function sentencesWritten({ progress, stats }: Pick<BadgeCtx, 'progress' | 'stats'>): number {
  let n = stats.keep.sentences;
  for (const l of ALL())
    for (const p of partsOf(l)) {
      const items = lessonPart(l, p.id) ?? [];
      for (const i of writtenIn(progress, l, p.id)) if (isSentence(items[i], p.id)) n++;
    }
  return n;
}

/**
 * A letter group's badge (TO-52 A): every letter of the group written with the pen, and passed, as a
 * letter of its own in the unit's Write part. Finishing Write by skipping is not writing the letters.
 */
export function lettersWritten(progress: Progress, g: LetterGroup): boolean {
  const items = lessonPart(g.lesson, 'written') ?? [];
  const done = new Set([...writtenIn(progress, g.lesson, 'written')].map((i) => (items[i] as WriteExercise).text));
  return g.letters.every((c) => done.has(c));
}

export const lessonComplete = (progress: Progress, l: CourseLesson) => partsOf(l).every((p) => isDonePart(progress, l, p.id));

/** Whether finishing a part took its lesson from not complete to complete (the unit moment, addendum 5.3). */
export function completesUnit(before: Progress, after: Progress, lessonId: string): boolean {
  const l = ALL().find((x) => x.id === lessonId);
  return !!l && !lessonComplete(before, l) && lessonComplete(after, l);
}

const unitsComplete = (progress: Progress) => ALL().filter((l) => lessonComplete(progress, l)).length;

/** Parts finished with every graded answer right the first time; never Write about it, which the learner marks (TO-20 F4). */
export function perfectParts(progress: Progress): number {
  let n = 0;
  for (const l of ALL())
    for (const p of partsOf(l)) {
      const r = progress[l.id]?.[p.id];
      if (r && p.id !== 'compose' && r.total > 0 && r.best >= r.total) n++;
    }
  return n;
}

/**
 * Write about it, written about: lessons whose Write about it was finished with at least one sentence
 * marked "I wrote this" (TO-52 A). A page with every sentence marked "Not yet" was not written about.
 */
const composeDone = (progress: Progress) =>
  ALL().filter((l) => isDonePart(progress, l, 'compose') && (progress[l.id]?.compose?.best ?? 0) > 0).length;

const moduleDone = (progress: Progress, m: CourseModule) => (m.lessons.every((l) => lessonComplete(progress, l)) ? 1 : 0);

/** Course-wide counts the top tiers are checked against (open point 14.3). */
export function courseCounts() {
  const words = new Set([...wordsOfParts().values()].flat()).size;
  let sentences = 0,
    parts = 0,
    compose = 0;
  for (const l of ALL())
    for (const p of partsOf(l)) {
      sentences += sentenceItems(l, p.id);
      if (p.id === 'compose') compose++;
      else parts++;
    }
  return { words, sentences, units: ALL().length, parts, compose };
}

// ---------- the table ----------

/** The streak badge's thresholds in days; the streak overlay throws confetti on the same days. */
export const STREAK_TIERS = [3, 7, 30, 100, 365];

/** A count as the unlock and rule lines write it: thousands grouped, as "Next level at 1,000." (IV&V F-4). */
const num = (n: number) => n.toLocaleString('en-US');
const plural = (n: number, one: string, many: string) => `${num(n)} ${n === 1 ? one : many}`;

/** Glyph sizes measured for the 120 by 128 seal (spec 4.3); four-letter groups go on two lines except unit 4. */
const LETTER_GLYPH: Record<string, number> = {
  'ab-u1': 32,
  'ab-u2': 21,
  'ab-u3': 25,
  'ab-u4': 26,
  'ab-u5': 24,
  'ab-u6': 28,
  'ab-u7': 28,
  'ab-u8': 26,
};

function letterGlyph(g: LetterGroup): Glyph {
  const size = LETTER_GLYPH[g.lesson.id] ?? (g.letters.length >= 4 ? 26 : 25);
  if (g.letters.length >= 4 && g.lesson.id !== 'ab-u4')
    return { ar: [g.letters.slice(0, 2).join(' '), g.letters.slice(2).join(' ')], size };
  return { ar: g.letters.join(' '), size };
}

/** "Letters and sounds", "First conversations", "Part One": the module's title without the book name. */
const moduleShort = (m: CourseModule) => m.title.replace(/^Al-Kitaab /, '');

const MODULE_GLYPH: Record<string, Glyph> = {
  ab: { ar: 'الحروف', size: 20 },
  m1: { ar: 'محادثة', size: 22 },
  ak1: { ar: 'الجزء ١', size: 22 },
  ak2: { ar: 'الجزء ٢', size: 22 },
  ak3: { ar: 'الجزء ٣', size: 22 },
};

/** Parts Two and Three are the long climb: illuminated, with rays and confetti. */
const MODULE_LOOK: Record<string, BadgeLook> = { ab: 'saffron', m1: 'saffron', ak1: 'saffron', ak2: 'illuminated', ak3: 'illuminated' };

function buildBadges(): BadgeDef[] {
  const groups = letterGroups();
  const letters: BadgeDef[] = groups.map((g) => ({
    id: `letters-${g.lesson.id}`,
    group: 'letters',
    name: `Letters ${g.letters.join(' ')}`,
    glyph: letterGlyph(g),
    tiers: [1],
    look: 'ink',
    unit: ['', ''],
    rule: () => `Write each of these letters with the pen in the Write part of ${unitLabelOf(g.module)} ${g.lesson.number}.`,
    unlock: () => 'You wrote every letter in this group.',
    value: ({ progress }) => (lettersWritten(progress, g) ? 1 : 0),
  }));
  const modules: BadgeDef[] = MODULES.map((m) => {
    const unit = unitLabelOf(m).toLowerCase();
    const sentence = `every part of every ${unit} in ${moduleShort(m)}.`;
    return {
      id: `module-${m.id}`,
      group: 'path',
      name: m.title,
      glyph: MODULE_GLYPH[m.id] ?? { ar: 'درس', size: 32 },
      tiers: [1],
      look: MODULE_LOOK[m.id] ?? 'saffron',
      unit: ['', ''],
      rule: () => `Finish ${sentence}`,
      unlock: () => `You finished ${sentence}`,
      value: ({ progress }) => moduleDone(progress, m),
    };
  });
  return [
    ...letters,
    {
      id: 'letters-all',
      group: 'letters',
      name: 'All 28 letters',
      glyph: { ar: 'أ ب ت', size: 24 },
      tiers: [1],
      look: 'illuminated',
      unit: ['', ''],
      rule: () => `Earn all ${letters.length} letter badges.`,
      unlock: () => 'You can write every letter of the alphabet.',
      value: (ctx) => (letters.length > 0 && letters.every((b) => b.value(ctx) >= 1) ? 1 : 0),
    },
    {
      id: 'first-words',
      group: 'words',
      name: 'First words',
      glyph: { icon: 'book' },
      tiers: [1],
      look: 'green',
      unit: ['', ''],
      rule: () => 'Finish a New words part.',
      unlock: () => 'You met your first new words.',
      value: ({ progress }) => (ALL().some((l) => partsOf(l).some((p) => isWordsPartId(p.id) && isDonePart(progress, l, p.id))) ? 1 : 0),
    },
    {
      id: 'words',
      group: 'words',
      name: 'Words learned',
      glyph: { ar: 'كلمات', size: 28 },
      tiers: [25, 100, 250, 500, 800],
      unit: ['word', 'words'],
      rule: (n) => `Learn ${n} words.`,
      unlock: (t, v) => `Level ${t} of 5. You have learned ${plural(v, 'word', 'words')}.`,
      value: wordsLearned,
    },
    {
      id: 'sentences',
      group: 'words',
      name: 'Sentences written',
      glyph: { ar: 'جمل', size: 32 },
      // Top tier 700 of the course's 795 sentence items, under 90 percent (TO-20 F3, R-43).
      tiers: [10, 50, 150, 400, 700],
      unit: ['sentence', 'sentences'],
      rule: (n) => `Write ${n} sentences.`,
      unlock: (t, v) => `Level ${t} of 5. You have written ${plural(v, 'sentence', 'sentences')}.`,
      value: sentencesWritten,
    },
    {
      id: 'compose',
      group: 'words',
      name: 'Write about it',
      glyph: { ar: 'فقرة', size: 32 },
      tiers: [1, 10, 25],
      unit: ['lesson', 'lessons'],
      rule: (n) =>
        n === 1
          ? 'Finish Write about it in 1 lesson, with a sentence marked "I wrote this".'
          : `Finish Write about it in ${n} lessons, with a sentence marked "I wrote this" in each.`,
      unlock: (t, v) => `Level ${t} of 3. You have written about ${plural(v, 'lesson', 'lessons')}.`,
      value: ({ progress }) => composeDone(progress),
    },
    {
      id: 'units',
      group: 'path',
      name: 'Units complete',
      glyph: { ar: 'درس', size: 32 },
      tiers: [1, 5, 15, 30],
      unit: ['unit', 'units'],
      rule: (n) => (n === 1 ? 'Finish every part of a unit.' : `Finish every part of ${n} units.`),
      unlock: (t, v) => `Level ${t} of 4. You have finished ${plural(v, 'unit', 'units')}.`,
      value: ({ progress }) => unitsComplete(progress),
    },
    {
      id: 'perfect',
      group: 'path',
      name: 'Perfect parts',
      glyph: { ar: 'ممتاز', size: 32 },
      tiers: [1, 10, 50, 150],
      unit: ['part', 'parts'],
      rule: (n) => `Finish ${plural(n, 'part', 'parts')} with every answer right the first time.`,
      unlock: (t, v) => `Level ${t} of 4. ${plural(v, 'perfect part', 'perfect parts')}.`,
      value: ({ progress }) => perfectParts(progress),
    },
    ...modules,
    {
      id: 'streak',
      group: 'habits',
      name: 'Streak',
      glyph: { num: 'tier', drop: true },
      tiers: STREAK_TIERS,
      unit: ['day', 'days'],
      rule: (n) => `Keep a ${n} day streak.`,
      unlock: (t, v) => `Level ${t} of 5. A ${v} day streak.`,
      value: ({ streak }) => streak.longest,
    },
    {
      id: 'goal',
      group: 'habits',
      name: 'Daily goal',
      glyph: { icon: 'goal' },
      tiers: [1, 7, 30, 100],
      unit: ['day', 'days'],
      rule: (n) => (n === 1 ? 'Meet your daily goal once.' : `Meet your daily goal on ${n} days.`),
      unlock: (t, v) => `Level ${t} of 4. You have met your goal on ${plural(v, 'day', 'days')}.`,
      value: ({ stats }) => goalDays(stats),
    },
    {
      id: 'keep',
      group: 'habits',
      name: 'Keep writing',
      glyph: { ar: 'اكتب', size: 32 },
      tiers: [25, 100, 300, 1000, 3000],
      unit: ['item', 'items'],
      rule: (n) => `Write ${num(n)} items in Keep writing.`,
      unlock: (t, v) => `Level ${t} of 5. You have written ${plural(v, 'item', 'items')} in Keep writing.`,
      value: ({ stats }) => stats.keep.items,
    },
    {
      id: 'in-a-row',
      group: 'habits',
      name: 'In a row',
      glyph: { num: 'tier' },
      tiers: [10, 25, 50],
      unit: ['in a row', 'in a row'],
      rule: (n) => `Get ${n} right in a row in Keep writing.`,
      unlock: (t, v) => `Level ${t} of 3. Your best run is ${v}.`,
      value: ({ stats }) => stats.keep.bestCombo,
    },
  ];
}

/** Every badge, in table order, which is also display order. */
export const BADGES: BadgeDef[] = buildBadges();
export const BADGE_IDS = BADGES.map((b) => b.id);
export const findBadge = (id: string) => BADGES.find((b) => b.id === id);

/** What the unlock dialog says: one-off badges start "New badge."; tiered ones say where the next level is (TO-20 F11). */
export function unlockText(def: BadgeDef, tier: number, value: number): string {
  const said = def.unlock(tier, value);
  if (def.tiers.length === 1) return `New badge. ${said}`;
  const next = def.tiers[tier];
  return next ? `${said} Next level at ${num(next)}.` : said;
}

// ---------- state ----------

/** Pure: each badge's value and tier, with stored tiers kept when content has moved a value down. */
export function badgeStates(ctx: BadgeCtx, store: BadgeStore): BadgeState[] {
  return BADGES.map((def) => {
    const value = def.value(ctx);
    const kept = store.earned[def.id];
    const tier = Math.max(tierOf(def, value), kept?.tier ?? 0);
    return { def, value, tier, next: def.tiers[tier] ?? null, at: kept?.at ?? [] };
  });
}

export const emptyBadges = (): BadgeStore => ({ v: 1, earned: {}, seen: '' });

/** A badge store with every value checked; anything unsound is dropped. */
export function cleanBadges(v: unknown): BadgeStore {
  const out = emptyBadges();
  if (!isObj(v)) return out;
  if (isObj(v.earned))
    for (const def of BADGES) {
      const e = v.earned[def.id];
      if (!isObj(e) || !isInt(e.tier, 1, def.tiers.length)) continue;
      const at = Array.isArray(e.at) ? e.at.filter(isDate).slice(0, e.tier) : [];
      out.earned[def.id] = { tier: e.tier, at };
    }
  if (v.seen === '' || isDate(v.seen)) out.seen = v.seen;
  return out;
}

export function ctxNow(now = new Date()): BadgeCtx {
  const stats = loadStats();
  return { progress: loadProgress(), stats, streak: streakOf(stats.days, dayKey(now)) };
}

function saveBadges(b: BadgeStore) {
  storage.save(b);
}

/**
 * The stored badges, checked. With nothing stored (the first run of this build), every badge is
 * worked out from progress so far and stored as reached now, silently; `seen` stays empty so the
 * badges pill shows its new-badge dot until the Achievements page is opened.
 */
export function loadBadges(now = new Date()): BadgeStore {
  const raw = readStored(BADGES_KEY);
  if (raw !== undefined) return cleanBadges(raw);
  const store = emptyBadges();
  const iso = now.toISOString();
  for (const s of badgeStates(ctxNow(now), store)) if (s.tier > 0) store.earned[s.def.id] = { tier: s.tier, at: Array(s.tier).fill(iso) };
  storage.write(store);
  return store;
}

/**
 * Store any tier newly reached, with the time, and queue one overlay per badge for the highest tier
 * it reached (a jump from 1 to 3 shows level 3 once). Silent on a first run and after loading a file.
 * Returns the badges that moved up.
 */
export function syncBadges(now = new Date(), { silent = false } = {}): { id: string; tier: number }[] {
  const store = loadBadges(now);
  const iso = now.toISOString();
  const up: { id: string; tier: number }[] = [];
  for (const s of badgeStates(ctxNow(now), store)) {
    const had = store.earned[s.def.id]?.tier ?? 0;
    if (s.tier <= had) continue;
    const at = [...(store.earned[s.def.id]?.at ?? [])];
    while (at.length < s.tier) at.push(iso);
    store.earned[s.def.id] = { tier: s.tier, at };
    up.push({ id: s.def.id, tier: s.tier });
  }
  if (up.length) {
    saveBadges(store);
    if (!silent) for (const u of up) queueCelebration({ kind: 'badge', ...u });
  }
  return up;
}

/** The Achievements page was opened: the new-badge dot goes. */
export function markBadgesSeen(now = new Date()) {
  const store = loadBadges(now);
  store.seen = now.toISOString();
  saveBadges(store);
}

/** Whether any tier was reached after the Achievements page was last opened. */
export const hasNewBadge = (store: BadgeStore) =>
  Object.values(store.earned).some((e) => e.at.some((t) => !store.seen || Date.parse(t) > Date.parse(store.seen)));

/** Badges with at least one tier. */
export const earnedCount = (store: BadgeStore) => Object.values(store.earned).filter((e) => e.tier >= 1).length;

export function replaceBadges(b: BadgeStore) {
  saveBadges(cleanBadges(b));
}

export function resetBadges() {
  storage.reset();
}

export function useBadges(): BadgeStore {
  return storage.useStore();
}
