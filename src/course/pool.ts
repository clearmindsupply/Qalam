import type { WriteExercise } from '../exercises/types';
import { splitWords } from '../writing/sentence';
import type { CourseLesson, CourseModule } from './types';
import { normalize, taughtLetters } from './words';

/**
 * One set of accepted answers per meaning (TO-44; walkthrough findings 40A-03 and 40B-04; R-70).
 *
 * A writing item that asks for a meaning accepts every answer the course accepts anywhere for
 * the same English: if one item takes أنا أسكن في شيكاغو for "I live in Chicago.", every item
 * whose English is "I live in Chicago." takes it too, whatever its kind and wherever it is. The
 * English is compared as written, notes included, so "(to a man)" and "(a woman speaking)" keep
 * the addressee and the speaker apart. Each added answer keeps its English, so a drill made from
 * the item keeps it (R-70).
 *
 * The meaning of an item is its model's English, and the answers that say it. A Listen and answer
 * item's short and yes-or-no answers ("Hard.", "Twenty years.") say something else, and their
 * Arabic agrees with the question they answer (صعب for القرار, صعبة for الحياة), so they are not
 * pooled (R-70).
 *
 * Built once, when MODULES are assembled. It adds answers and changes nothing else, so review keys
 * (title or mode, audio, text) stay as they were. It leaves alone:
 * - dictation, which accepts only what it plays (A3.4 AF-7);
 * - a recall whose prompt names the form it wants ("Write fuṭūr: “breakfast”.", a letter by name);
 * - in a Listen and answer item, whose prompt sets who speaks and about whom, any answer with a
 *   word its own answers do not use, a subject pronoun aside; any answer shorter than the model
 *   when the prompt asks for a full sentence; and any answer without the Arabic word a prompt
 *   names ("Answer no with لم");
 * - in a letters module, any answer with a letter the lesson has not taught yet (R-30).
 */

export type Answer = NonNullable<WriteExercise['answers']>[number];

/** The English an item or answer says, as compared here: as written, with runs of spaces made one. */
export const meaningOf = (en: string) => en.trim().replace(/\s+/g, ' ');

/** What an item accepts for its own meaning: the model, then each answer that says the model's English (R-70). */
export function sameMeaningOf(ex: WriteExercise): Answer[] {
  if (!ex.en) return [];
  const en = meaningOf(ex.en);
  const out: Answer[] = [{ text: ex.text, say: ex.say, keys: ex.keys, en: ex.en }];
  for (const a of ex.answers ?? []) if (a.en !== undefined && meaningOf(a.en) === en) out.push(a);
  return out;
}

/** Everything an item accepts, each with the English it says: the model, then every answer that names its English. */
export function acceptedOf(ex: WriteExercise): Answer[] {
  const out: Answer[] = [];
  if (ex.en) out.push({ text: ex.text, say: ex.say, keys: ex.keys, en: ex.en });
  for (const a of ex.answers ?? []) if (a.en) out.push(a);
  return out;
}

export const isDictation = (ex: WriteExercise) => ex.title === 'Listen and write';
export const isRespond = (ex: WriteExercise) => ex.title === 'Listen and answer';

/** Prompts that give only a meaning, so any Arabic that says it answers them. */
const MEANING_ONLY = /^(Write in Arabic: |Write the word for: )/;

/**
 * Whether the pool may add answers to this item. Dictation never takes any; a recall item without
 * a title only when its prompt gives just a meaning; copy, trace and Listen and answer items do.
 */
export function takesPool(ex: WriteExercise): boolean {
  if (!ex.en || isDictation(ex)) return false;
  if (ex.mode === 'recall' && !ex.title) return MEANING_ONLY.test(ex.prompt);
  return true;
}

const ARABIC_WORD = /[\u0621-\u064A\u0660-\u0669\u0671-\u06D3]+/g;
const wordsOf = (s: string) => splitWords(normalize(s));

/** Subject pronouns, which a Listen and answer item may add or drop where the verb shows the person (TO-29 3B). */
const PRONOUNS = new Set(['انا', 'انت', 'نحن', 'هو', 'هي', 'هم', 'هما', 'انتم', 'انتما', 'هن', 'انتن']);

/**
 * Whether one answer suits this item's prompt. A Listen and answer prompt sets who speaks and
 * about whom, so it takes only answers made of the words its own answers use (in any order, with
 * or without a subject pronoun): the student who lives with me is الطالبة there when the prompt
 * says "she". A prompt that asks for a full sentence takes nothing shorter than its model, and a
 * prompt that names an Arabic word ("Answer no with لم") only answers that use it.
 */
export function suitsPrompt(ex: WriteExercise, a: Answer): boolean {
  const words = wordsOf(a.text);
  if (isRespond(ex)) {
    const own = new Set([ex.text, ...(ex.answers ?? []).map((b) => b.text)].flatMap(wordsOf));
    if (!words.every((w) => own.has(w) || PRONOUNS.has(w))) return false;
  }
  if (/full sentence/i.test(ex.prompt) && words.length < splitWords(ex.text).length) return false;
  const named = (ex.prompt.match(ARABIC_WORD) ?? []).map((w) => normalize(w));
  return named.every((w) => words.includes(w));
}

/** Whether every letter of the text is taught (spaces aside); always true without a limit (R-30). */
const readable = (text: string, taught: Set<string> | null) => !taught || [...text].every((c) => c === ' ' || taught.has(c));

/**
 * Every text the course accepts for each English, in course order, each once: the model of every
 * writing item and the answers that say the model's English, dictation included (it accepts what it
 * plays, so its text says its English). An answer must name its VOCAB keys, so
 * explanations still work.
 */
export function meaningPool(modules: readonly CourseModule[]): Map<string, Answer[]> {
  const pool = new Map<string, Answer[]>();
  for (const m of modules)
    for (const l of m.lessons)
      for (const exs of Object.values(l.parts))
        for (const ex of exs ?? []) {
          if (ex.kind !== 'write') continue;
          for (const a of acceptedOf(ex)) {
            if (!a.keys?.length) continue;
            const en = meaningOf(a.en!);
            const list = pool.get(en) ?? [];
            if (!list.some((b) => b.text === a.text)) list.push({ text: a.text, say: a.say, keys: a.keys, en: a.en });
            pool.set(en, list);
          }
        }
  return pool;
}

/** One item with the pool's answers for its English, or the item itself when nothing is added. */
export function withPool(ex: WriteExercise, pool: ReadonlyMap<string, Answer[]>, taught: Set<string> | null = null): WriteExercise {
  if (!takesPool(ex)) return ex;
  const have = new Set([ex.text, ...(ex.answers ?? []).map((a) => a.text)]);
  const add: Answer[] = [];
  for (const own of acceptedOf(ex))
    for (const a of pool.get(meaningOf(own.en!)) ?? []) {
      if (have.has(a.text) || !readable(a.text, taught) || !suitsPrompt(ex, a)) continue;
      have.add(a.text);
      add.push(a);
    }
  return add.length ? { ...ex, answers: [...(ex.answers ?? []), ...add] } : ex;
}

/**
 * The course with one set of accepted answers per meaning. Pure: the modules given are not
 * changed, and the same course always gives the same result.
 */
export function withMeaningPool(modules: readonly CourseModule[]): CourseModule[] {
  const pool = meaningPool(modules);
  return modules.map((m) => ({
    ...m,
    lessons: m.lessons.map((l): CourseLesson => {
      const taught = taughtLetters(l, m);
      const parts = Object.fromEntries(
        Object.entries(l.parts).map(([id, exs]) => [id, exs?.map((ex) => (ex.kind === 'write' ? withPool(ex, pool, taught) : ex))]),
      );
      return { ...l, parts: parts as CourseLesson['parts'] };
    }),
  }));
}
