import { shuffle } from '../core/geom';
import { arabic } from '../script/arabic';
import type { ChooseExercise, ChooseVariant, Exercise, IntroExercise, WriteExercise } from '../exercises/types';
import { splitWords } from '../writing/sentence';
import { match } from './build';
import { PARTS, type CourseLesson, type CourseModule, type WordsPartId } from './types';
import { entry, VOCAB, written } from './vocab';

/**
 * New words parts, generated from a lesson's `words` list so content authors only list words.
 *
 * The words are split in order into groups of at most WORDS_PER_PART (rulings R-08, R-33), as
 * even as possible, and each group becomes one part (words-1, words-2, ...). The part is
 * pen-first (rulings R-32, R-33): each word gets its intro card followed at once by a copy item,
 * so the learner writes it while it is shown; then one choose check per word in a shuffled order,
 * rotating the three kinds of check; then a match of up to four pairs; and the part ends with
 * every word written from memory, cued by its English and its sound, as the book's written
 * drills do.
 *
 * Everything here is deterministic: shuffles are seeded from the lesson id, so the same course
 * always builds the same exercises, and review keys stay stable across reloads.
 */

/** Rulings R-08 and R-33: a New words part holds at most this many words. */
export const WORDS_PER_PART = 6;

export const WORDS_NOTE = 'Meet each new word and copy it. Then check what it means. Last, write each word from memory.';

const VARIANTS: ChooseVariant[] = ['meaning', 'arabic', 'heard'];

export interface WordsPart {
  id: WordsPartId;
  /** "New words" when the lesson has one New words part, else "New words 1", "New words 2", ... */
  label: string;
  /** Vocabulary keys this part introduces, in lesson order */
  words: string[];
  exercises: Exercise[];
}

export const wordsPartId = (i: number): WordsPartId => `words-${i}`;
export const isWordsPartId = (p: string): p is WordsPartId => /^words-[1-9]\d*$/.test(p);
export const wordsPartLabel = (i: number, count: number) => (count === 1 ? 'New words' : `New words ${i}`);

// ---------- deterministic randomness ----------

/** FNV-1a, 32 bit. */
function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** A small seeded generator (mulberry32), so a seed string always gives the same sequence. */
export function seeded(seed: string): () => number {
  let a = hash(seed);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- text helpers (the rules are the Arabic ScriptConfig's, src/script/arabic.ts) ----------

const PUNCT = /[.,!?;:،؛؟"“”«»()]/g;

/** Compare by letters: see ScriptConfig.normalize. */
export const normalize = (s: string) => arabic.normalize(s);

const tokens = (s: string) => normalize(s.replace(PUNCT, ' ')).split(/\s+/).filter(Boolean);

/** Consonant frame of a vocabulary key: see ScriptConfig.skeleton. */
export const skeleton = (key: string) => arabic.skeleton(tokens(written(key)).join(' '));

// ---------- the words of a lesson ----------

type ModuleShape = Pick<CourseModule, 'focus' | 'lessons'>;

/**
 * Ruling R-30: in a letters module a New words part shows only what the learner can read, so
 * every letter must have been taught by this lesson. Cumulative, the rule the letters test
 * applies to writing: the `letters` of every lesson up to and including this one. Null for
 * conversation modules, which have no such limit.
 */
export function taughtLetters(lesson: CourseLesson, module: ModuleShape): Set<string> | null {
  if (module.focus !== 'letters') return null;
  const taught = new Set<string>([' ']);
  for (const l of module.lessons) {
    for (const ch of l.letters ?? []) taught.add(ch);
    if (l.id === lesson.id) break;
  }
  return taught;
}

const HARAKAT = /[\u064B-\u0652\u0670]/g;

/** Whether every letter of the text is taught (vowel marks, punctuation, and spaces aside). Always true without a limit. */
const readable = (text: string, taught: Set<string> | null) =>
  !taught || [...text.replace(HARAKAT, '').replace(PUNCT, ' ')].every((c) => c === ' ' || taught.has(c));

/** A vocabulary key a New words part may show under the limit: a real entry written only in taught letters. */
const usable = (k: string, taught: Set<string> | null) => k in VOCAB && readable(written(k), taught);

/**
 * A meaning without its gender note: جميل "beautiful" and جميلة "beautiful (feminine)" both
 * answer "Which word means 'beautiful'?", so they never share a check (TO-41, 40A-16).
 */
export const sense = (en: string) => en.replace(/\s*\((?:feminine|masculine|man|woman|a man|a woman|men|women)\)\s*$/, '');

/**
 * Up to `n` wrong options for a word, taken in the order given: never the word itself or a key
 * outside VOCAB, and never a word with the same consonant skeleton as the word or an option
 * already taken, or a meaning already on offer (gender notes aside), so no question has two
 * right answers. `checkable` and `distractors` both pick through this one rule.
 */
function pickDistinct(key: string, candidates: Iterable<string>, n: number): string[] {
  const picked: string[] = [];
  const skeletons = new Set([skeleton(key)]);
  const meanings = new Set([sense(entry(key).en)]);
  for (const c of candidates) {
    if (c === key || !(c in VOCAB)) continue;
    const sk = skeleton(c);
    if (!sk || skeletons.has(sk) || meanings.has(sense(VOCAB[c].en))) continue;
    picked.push(c);
    skeletons.add(sk);
    meanings.add(sense(VOCAB[c].en));
    if (picked.length === n) break;
  }
  return picked;
}

/** Whether three wrong options can be found for the word in the pool, by the rule `distractors` applies. */
const checkable = (key: string, pool: string[]) => pickDistinct(key, pool, 3).length === 3;

/**
 * The lesson's words that get New words parts, in order, once each. Letters modules keep only
 * real VOCAB entries whose letters are all taught by this lesson and that can be checked with
 * wrong options under the same limit (R-30), so a letters lesson may have none.
 */
export function lessonWords(lesson: CourseLesson, module: ModuleShape): string[] {
  const seen = new Set<string>();
  const taught = taughtLetters(lesson, module);
  const pool = taught ? Object.keys(VOCAB).filter((k) => usable(k, taught)) : [];
  return lesson.words.filter((k) => {
    if (seen.has(k)) return false;
    seen.add(k);
    if (taught) return usable(k, taught) && checkable(k, pool);
    entry(k); // a conversation lesson naming a word that is not in VOCAB is a content error: fail loudly
    return true;
  });
}

/** Group sizes for n groups of `count` words, as even as possible, larger first (9 in 2: 5 and 4). */
function evenSizes(count: number, n: number): number[] {
  const base = Math.floor(count / n);
  return Array.from({ length: n }, (_, i) => base + (i < count % n ? 1 : 0));
}

/** Fill groups of these sizes in order. A word whose meaning is already in its group moves to the next group, first. */
function fill(words: string[], sizes: number[], meaning?: (k: string) => string): { groups: string[][]; left: string[] } {
  const groups: string[][] = [];
  let pending = [...words];
  for (const len of sizes) {
    const group: string[] = [];
    const moved: string[] = [];
    while (group.length < len && pending.length) {
      const k = pending.shift()!;
      if (meaning && group.some((x) => meaning(x) === meaning(k))) moved.push(k);
      else group.push(k);
    }
    pending = [...moved, ...pending];
    groups.push(group);
  }
  return { groups, left: pending };
}

/**
 * Split in order into the fewest groups of at most `size`, as even as possible (9 words: 5 and 4).
 * With `meaning`, two words with the same meaning never share a group (R-44 F1): the later one
 * moves to the next group, which takes it first, and the group it left takes the next word in its
 * place. A word that has to move out of the last group makes one group more: the words are split
 * evenly into one more group if that keeps every pair apart, else the words that moved get a group
 * of their own.
 */
export function groupWords(words: string[], size = WORDS_PER_PART, meaning?: (k: string) => string): string[][] {
  if (!words.length) return [];
  const n = Math.ceil(words.length / size);
  const plain = fill(words, evenSizes(words.length, n), meaning);
  if (!plain.left.length) return plain.groups;
  const more = fill(words, evenSizes(words.length, n + 1), meaning);
  if (!more.left.length) return more.groups;
  return [...plain.groups, ...groupWords(plain.left, size, meaning)];
}

// ---------- example sentences ----------

interface Sentence {
  ar: string;
  say?: string;
  en: string;
  /** The VOCAB key of each word or phrase, in order, where the item names them */
  keys?: string[];
}

/** A word bank's answer as VOCAB keys: each answer tile's key, in order, when every tile names one. */
function bankKeys(ex: Extract<Exercise, { kind: 'wordbank' }>): string[] | undefined {
  const tiles = ex.tiles.filter((t) => typeof t !== 'string');
  const left = [...tiles];
  const keys: string[] = [];
  for (const w of ex.answers[0] ?? []) {
    const i = left.findIndex((t) => t.text === w && t.key);
    if (i < 0) return undefined;
    keys.push(left[i].key!);
    left.splice(i, 1);
  }
  return keys;
}

/** Sentences the lesson's own parts write or build, with their English and keys. */
function sentencesOf(lesson: CourseLesson): Sentence[] {
  const out: Sentence[] = [];
  const keyed = (s: Sentence, keys?: string[]) => (keys?.length ? { ...s, keys } : s);
  for (const p of PARTS)
    for (const ex of lesson.parts[p.id] ?? []) {
      if (ex.kind === 'write' && ex.en) out.push(keyed({ ar: ex.text, say: ex.say, en: ex.en }, ex.keys));
      if (ex.kind === 'wordbank' && ex.answerLang === 'ar' && ex.promptLang === 'en' && ex.answers[0])
        out.push(keyed({ ar: ex.answers[0].join(' '), say: ex.answerSay, en: ex.prompt }, bankKeys(ex)));
    }
  return out;
}

const VOWELLED_WORD = (s: string) =>
  s
    .replace(PUNCT, ' ')
    .replace(/\u0640/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .join(' ');

const SUKUN = '\u0652';

/**
 * A sentence's words as written before joinArticle (build.ts) gave a final sukun the joining vowel
 * before the article: نُظِّمَتِ الرِّحْلَة reads نُظِّمَتْ الرِّحْلَة again (TO-22 F-1).
 */
function unjoined(words: string[]): string[] {
  return words.map((w, i) => {
    const next = words[i + 1]?.replace(HARAKAT, '');
    if (!next?.startsWith('ال')) return w;
    const vowel = w.replace(HARAKAT, '') === 'من' ? '\u064E' : '\u0650';
    return w.endsWith(vowel) ? w.slice(0, -1) + SUKUN : w;
  });
}

/** A sentence's words without the short vowel a word ends in before the article: أَتَكَلَّمُ العَرَبِيَّة reads أَتَكَلَّم العَرَبِيَّة, as its key has it. */
function bareBeforeArticle(words: string[]): string[] {
  return words.map((w, i) => (words[i + 1]?.replace(HARAKAT, '').startsWith('ال') ? w.replace(/[\u064E-\u0650]$/, '') : w));
}

/** Whether a vowelled sentence holds this exact vowelled word or phrase, before or after the joining vowel. */
function saysWord(say: string, voc: string): boolean {
  const words = VOWELLED_WORD(say).split(' ');
  const needle = ` ${VOWELLED_WORD(voc)} `;
  return [words, unjoined(words), bareBeforeArticle(words)].some((ws) => ` ${ws.join(' ')} `.includes(needle));
}

/** A run of words, compared as written: hamza seats, ة and ى kept, so إن is never أن (40B-06). */
const run = (words: string[]) => ` ${words.join(' ')} `;

/**
 * Whether a sentence uses this vocabulary word. Where the sentence names its keys, by key (40B-06):
 * each of the word's letters, as written, comes from the key itself or a twin that means the same
 * (أين|q, the in-sentence أين); an unmarked word may also come from unmarked keys around it
 * (السلام inside وعليكم السلام, شكرا جزيلا over شكرا and جزيلا). A twin with another meaning is another
 * word: the card for أنْ never takes a sentence with أنّ (أن|that), nor كيف حالك|f one with كيف حالك.
 * A sentence that names no keys is read by its letters as written, and a marked word must also be
 * heard in it.
 */
export function usesWord(key: string, s: Sentence): boolean {
  const word = splitWords(written(key));
  const marked = key.includes('|');
  if (s.keys?.length) {
    const same = (k: string) => k === key || (written(k) === written(key) && VOCAB[k]?.en === entry(key).en);
    const ok = (k: string) => same(k) || (!marked && !k.includes('|'));
    const tokens = s.keys.flatMap((k) => splitWords(written(k)).map((w) => ({ w, k })));
    for (let i = 0; i + word.length <= tokens.length; i++)
      if (tokens.slice(i, i + word.length).every((t, j) => t.w === word[j] && ok(t.k))) return true;
    return false;
  }
  if (!run(splitWords(s.ar.replace(PUNCT, ' '))).includes(run(word))) return false;
  return !marked || (!!s.say && saysWord(s.say, entry(key).voc));
}

/**
 * The shortest sentence of the lesson that uses the word (see usesWord), by words then letters, or
 * undefined. A word on its own is not an example of itself. Chosen by vocabulary key, so the order of
 * a lesson's items never changes which word a card shows (40B-06).
 */
export function exampleFor(key: string, sentences: Sentence[]): IntroExercise['example'] {
  const size = splitWords(written(key)).length;
  let best: { s: Sentence; n: number } | undefined;
  for (const s of sentences) {
    const t = tokens(s.ar);
    if (t.length <= size || !usesWord(key, s)) continue;
    const n = t.length * 1000 + s.ar.length;
    if (!best || n < best.n) best = { s, n };
  }
  if (!best) return undefined;
  const { ar, say, en } = best.s;
  return say ? { ar, say, en } : { ar, en };
}

// ---------- exercises ----------

/** The card shows and speaks a word's citation form where its entry has one (TO-41 fix round 1, F-1). */
export function introOf(key: string, example?: IntroExercise['example']): IntroExercise {
  const e = entry(key);
  const form = e.cite ?? e;
  const ex: IntroExercise = { kind: 'intro', word: written(key), say: form.voc, tr: form.tr, en: e.en };
  if (example) ex.example = example;
  return ex;
}

/**
 * Three wrong options for a word: the lesson's own words first, then earlier lessons in the
 * module, then later ones, then the rest of the vocabulary. Never the answer, never a word with
 * the same consonant skeleton as the answer or another option, and never a meaning already on
 * offer (so no question has two right answers). Shuffled within each tier from the seed.
 */
export function distractors(key: string, tiers: string[][], seed: string): string[] {
  const rand = seeded(seed);
  // Each tier is shuffled only when the one before it runs out, as the seed has always been drawn.
  function* shuffled() {
    for (const tier of tiers) yield* shuffle(tier, rand);
  }
  const picked = pickDistinct(key, shuffled(), 3);
  if (picked.length < 3) throw new Error(`Not enough distractors for ${key}`);
  return picked;
}

export function chooseOf(key: string, variant: ChooseVariant, tiers: string[][], seed: string): ChooseExercise {
  const e = entry(key);
  const keys = shuffle([key, ...distractors(key, tiers, seed)], seeded(`${seed}|order`));
  const arabicOption = (k: string) => ({ text: entry(k).voc, say: entry(k).voc, key: k });
  switch (variant) {
    case 'meaning':
      return {
        kind: 'choose',
        variant,
        prompt: 'What does this word mean?',
        ask: e.voc,
        options: keys.map((k) => ({ text: entry(k).en, key: k })),
        answer: e.en,
        key,
        en: e.en,
      };
    case 'arabic':
      return {
        kind: 'choose',
        variant,
        prompt: `Which word means '${e.en}'?`,
        ask: e.en,
        options: keys.map(arabicOption),
        answer: e.voc,
        key,
        en: e.en,
      };
    case 'heard':
      return {
        kind: 'choose',
        variant,
        prompt: 'Which word did you hear?',
        ask: e.voc,
        options: keys.map(arabicOption),
        answer: e.voc,
        key,
        en: e.en,
      };
  }
}

/**
 * Where distractors come from for one New words part: the words met so far in this lesson (this
 * part and the ones before it), earlier lessons, the lesson's later New words parts, later
 * lessons, all vocabulary. Words already met come first, so a check offers a word not yet shown
 * only when the met ones run out (TO-41, 40A-17). In a letters module every tier keeps only words
 * written in letters taught by this lesson (R-30). `met` defaults to every New words word of the
 * lesson.
 */
export function distractorTiers(lesson: CourseLesson, module: CourseModule, met?: string[]): string[][] {
  const taught = taughtLetters(lesson, module);
  const i = module.lessons.findIndex((l) => l.id === lesson.id);
  const known = (l: CourseLesson) => l.words.filter((k) => k in VOCAB && readable(written(k), taught));
  const words = (ls: CourseLesson[]) => [...new Set(ls.flatMap(known))];
  const own = lessonWords(lesson, module);
  const seen = met ?? own;
  const ahead = own.filter((k) => !seen.includes(k));
  const earlier = words(module.lessons.slice(0, Math.max(0, i))).filter((k) => !own.includes(k));
  const later = words(module.lessons.slice(i + 1)).filter((k) => !own.includes(k) && !earlier.includes(k));
  const rest = Object.keys(VOCAB).filter(
    (k) => !own.includes(k) && !earlier.includes(k) && !later.includes(k) && readable(written(k), taught),
  );
  return [seen, earlier, ahead, later, rest];
}

/** Up to four pairs from the group, with distinct Arabic and distinct English; none if fewer than two fit. */
function closingMatch(order: string[]): Exercise | null {
  const keys: string[] = [];
  for (const k of order) {
    if (keys.length === 4) break;
    if (keys.some((x) => written(x) === written(k) || entry(x).en === entry(k).en)) continue;
    keys.push(k);
  }
  return keys.length >= 2 ? match(keys) : null;
}

// ---------- pen work (rulings R-32, R-33) ----------

/** A writing item holds one sentence of at most this many words, written one word at a time. */
export const MAX_WRITE_WORDS = 8;

/**
 * Whether the letters test allows the text in a letters lesson: every character is a letter
 * taught by this lesson (cumulative) or a space. Always true without a limit.
 */
const lettersAllow = (text: string, taught: Set<string> | null) => !taught || [...text].every((c) => taught.has(c));

/**
 * Whether a vocabulary key can be written as one copy or recall item in this lesson: in a letters module
 * only words in taught letters that the letters test allows (R-30), and never more than
 * MAX_WRITE_WORDS words.
 */
export const writable = (key: string, taught: Set<string> | null) =>
  key in VOCAB &&
  readable(written(key), taught) &&
  lettersAllow(written(key), taught) &&
  splitWords(written(key)).length <= MAX_WRITE_WORDS;

let byMeaning: Map<string, string[]> | null = null;

/**
 * Other vocabulary words the English cue also names (سلام and السلام are both "peace"), each by
 * its first key, in VOCAB order, so writing either word counts. Under a letters limit, only those
 * the lesson may ask for.
 */
export function sameMeaning(key: string, taught: Set<string> | null): string[] {
  if (!byMeaning) {
    byMeaning = new Map();
    for (const [k, e] of Object.entries(VOCAB)) byMeaning.set(e.en, [...(byMeaning.get(e.en) ?? []), k]);
  }
  const seen = new Set([written(key)]);
  const out: string[] = [];
  for (const k of byMeaning.get(entry(key).en) ?? []) {
    if (seen.has(written(k)) || !writable(k, taught)) continue;
    seen.add(written(k));
    out.push(k);
  }
  return out;
}

/**
 * Copy a new word right after its card (R-33): the word is shown as the model, with its vowelled
 * form for speech from its own VOCAB entry, marked keys included. It lists no other answers; the
 * course's answer pool adds any other word with the same English, as its recall takes (pool.ts).
 */
export function copyOf(key: string): WriteExercise {
  const e = entry(key);
  return { kind: 'write', mode: 'copy', text: written(key), prompt: `Copy the word for: ${e.en}`, say: e.voc, en: e.en, keys: [key] };
}

/**
 * Write a new word from memory: its English on screen and its vowelled form played (R-32). The
 * word's own forms come from its VOCAB entry, marked keys ("كيف حالك|f") included; other words
 * with the same English also count.
 */
export function recallOf(key: string, taught: Set<string> | null = null): WriteExercise {
  const e = entry(key);
  const ex: WriteExercise = {
    kind: 'write',
    mode: 'recall',
    text: written(key),
    prompt: `Write the word for: ${e.en}`,
    audio: e.voc,
    say: e.voc,
    en: e.en,
    keys: [key],
  };
  const others = sameMeaning(key, taught);
  if (others.length) ex.answers = others.map((k) => ({ text: written(k), say: entry(k).voc, keys: [k], en: entry(k).en }));
  return ex;
}

/** The New words parts of one lesson. `module` is the module the lesson belongs to. */
export function wordsParts(lesson: CourseLesson, module: CourseModule): WordsPart[] {
  // Two words with the same English never share a part, so a recall cue names one word (R-44 F1).
  const groups = groupWords(lessonWords(lesson, module), WORDS_PER_PART, (k) => entry(k).en);
  // An example sentence is shown on the card, so in a letters module it must be readable too (R-30).
  const taught = taughtLetters(lesson, module);
  const sentences = sentencesOf(lesson).filter((s) => readable(s.ar, taught));
  // One set of tiers for the lesson; each part moves the words it has met to the front (40A-17).
  const [, earlier, , later, rest] = distractorTiers(lesson, module);
  return groups.map((group, gi) => {
    const id = wordsPartId(gi + 1);
    const met = groups.slice(0, gi + 1).flat();
    const ahead = groups.slice(gi + 1).flat();
    const tiers = [met, earlier, ahead, later, rest];
    const seed = (what: string) => `${lesson.id}|${id}|${what}`;
    const exercises: Exercise[] = [];
    // Each word: its card, then copy it while it is shown (R-33).
    for (const k of group) {
      exercises.push(introOf(k, exampleFor(k, sentences)));
      if (writable(k, taught)) exercises.push(copyOf(k));
    }
    // One check per word in a shuffled order, never first on the word just copied, rotating the kinds of check.
    let order = shuffle(group, seeded(seed('checks')));
    if (order.length > 1 && order[0] === group.at(-1)) order = [...order.slice(1), order[0]];
    order.forEach((k, j) => exercises.push(chooseOf(k, VARIANTS[j % 3], tiers, seed(`${k}|1`))));
    const m = closingMatch(order);
    if (m) exercises.push(m);
    // Pen work closes the part (R-32): each word of the group written from memory, in lesson order.
    for (const k of group) if (writable(k, taught)) exercises.push(recallOf(k, taught));
    return { id, label: wordsPartLabel(gi + 1, groups.length), words: group, exercises };
  });
}

/** The lesson with its New words parts added (they come first in partsOf). */
export function withWords(lesson: CourseLesson, module: CourseModule): CourseLesson {
  const generated = Object.fromEntries(wordsParts(lesson, module).map((p) => [p.id, p.exercises]));
  return { ...lesson, parts: { ...generated, ...lesson.parts } };
}
