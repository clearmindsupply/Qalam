import { shuffle } from '../core/geom';
import type { ChooseExercise, Exercise, ExerciseSet, WriteExercise } from '../exercises/types';
import { MODULES, partsOf } from '.';
import { loadProgress, type Progress } from './progress';
import type { CourseLesson } from './types';
import { isWordsPartId } from './words';

/**
 * Practice drills: one kind of exercise at a time, drawn from the course. Writing drills
 * reuse every sentence, word, and letter the course asks for, in whichever mode the drill
 * practices; the drag-and-drop and answer drills reuse the course's own items.
 */

export type DrillId = 'trace' | 'copy' | 'recall' | 'dictation' | 'respond' | 'words' | 'wordbank' | 'match' | 'build';

export interface Drill {
  id: DrillId;
  label: string;
  /** A sample of what the drill looks like, in Arabic */
  glyph: string;
  note: string;
  group: 'Writing' | 'Listening' | 'Arranging';
  /** Items per round */
  size: number;
}

export const DRILLS: Drill[] = [
  { id: 'trace', label: 'Trace', glyph: 'ب', note: 'Follow a faint model with the pen.', group: 'Writing', size: 8 },
  { id: 'copy', label: 'Copy', glyph: 'باب', note: 'Look at the model, then write it on the line.', group: 'Writing', size: 8 },
  {
    id: 'recall',
    label: 'Write from memory',
    glyph: 'أنا',
    note: 'Read the meaning, then write the Arabic with no model.',
    group: 'Writing',
    size: 8,
  },
  {
    id: 'dictation',
    label: 'Listen and write',
    glyph: 'إملاء',
    note: 'Hear a letter, word, or sentence and write it down.',
    group: 'Listening',
    size: 8,
  },
  { id: 'respond', label: 'Listen and answer', glyph: 'جواب', note: 'Hear a question and write your answer.', group: 'Listening', size: 6 },
  {
    id: 'words',
    label: 'Word quiz',
    glyph: 'كلمات',
    note: 'Pick the meaning of a word, the word for a meaning, or the word you heard.',
    group: 'Listening',
    size: 10,
  },
  {
    id: 'wordbank',
    label: 'Build a sentence',
    glyph: 'جملة',
    note: 'Drag word tiles into order, in Arabic or English.',
    group: 'Arranging',
    size: 8,
  },
  {
    id: 'match',
    label: 'Match pairs',
    glyph: 'زوج',
    note: 'Pair letters with sounds and words with meanings.',
    group: 'Arranging',
    size: 4,
  },
  { id: 'build', label: 'Build a word', glyph: 'كلمة', note: 'Drag letters into place and watch them join.', group: 'Arranging', size: 6 },
];

export const findDrill = (id: string) => DRILLS.find((d) => d.id === id);

/**
 * What a drill draws from: 'all' (the whole course), 'studied' (every lesson with a finished
 * part), a module id, or a lesson id.
 */
export type DrillScope = string;

/** Lessons with at least one finished part, in course order. */
export function studiedLessons(progress: Progress): CourseLesson[] {
  return MODULES.flatMap((m) => m.lessons).filter((l) => {
    const ids = partsOf(l).map((p) => p.id as string);
    return Object.keys(progress[l.id] ?? {}).some((k) => ids.includes(k));
  });
}

/** The scope Practice opens on: what the learner has studied once they have progress, else the whole course. */
export const defaultScope = (progress: Progress): DrillScope => (studiedLessons(progress).length ? 'studied' : 'all');

/** Whether a scope names something that exists ('studied' only once there is progress). */
export function isScope(scope: string, progress: Progress = loadProgress()): boolean {
  if (scope === 'all') return true;
  if (scope === 'studied') return studiedLessons(progress).length > 0;
  return MODULES.some((m) => m.id === scope || m.lessons.some((l) => l.id === scope));
}

/** The lessons a scope covers. 'studied' reads saved progress unless progress is given. */
export function scopeLessons(scope: DrillScope, progress?: Progress): CourseLesson[] {
  if (scope === 'all') return MODULES.flatMap((m) => m.lessons);
  if (scope === 'studied') return studiedLessons(progress ?? loadProgress());
  const module = MODULES.find((m) => m.id === scope);
  if (module) return module.lessons;
  return MODULES.flatMap((m) => m.lessons).filter((l) => l.id === scope);
}

function exercisesIn(scope: DrillScope, progress?: Progress): Exercise[] {
  return scopeLessons(scope, progress).flatMap((l) => Object.values(l.parts).flat());
}

/** A dictation's own wording, carried to the item kept for its text so drills ask it the same way (40A-11). */
const heardAs = new WeakMap<WriteExercise, string>();

const DEFAULT_DICTATION = 'Write what you hear.';
const ownDictation = (ex: WriteExercise) => (ex.title === 'Listen and write' && ex.prompt !== DEFAULT_DICTATION ? ex.prompt : undefined);
/**
 * Whether two English meanings are the same for a drill: trimmed, and with a final full stop ignored,
 * so a New words phrase ("I don't understand") and the sentence that says it ("I don't understand.")
 * are one meaning (TO-44 IV&V F1).
 */
const enOf = (en: string) => en.trim().replace(/\.$/, '');
export const sameEn = (a?: string, b?: string) => a !== undefined && b !== undefined && enOf(a) === enOf(b);

/**
 * Every distinct thing these lessons ask to be written, once each: the first item with that text.
 * A later item with the same text adds the answers that say the kept item's English (R-93), so
 * Practice, Today and Keep writing accept what the lessons accept, wherever in the lessons an
 * answer is listed (a sentence first dictated, then asked from memory with its other forms). A
 * New words word is copied before it is recalled, and only its recall lists the other words its
 * English also names, so those are kept too (R-44 F3). A dictation's own wording ("Write the
 * letter's name you hear, spelled out as a word.") goes with the item, so a drill tells the letter
 * و from the word واو that sounds the same (40A-11).
 */
export function writablesOf(lessons: CourseLesson[]): WriteExercise[] {
  const seen = new Map<string, WriteExercise>();
  const wording = new Map<string, string>();
  /** For each word, the words whose New words recall accepts it, so it accepts them back (R-50) */
  const back = new Map<string, NonNullable<WriteExercise['answers']>>();
  for (const l of lessons)
    for (const [part, exercises] of Object.entries(l.parts))
      for (const ex of exercises) {
        if (ex.kind !== 'write' || !ex.en) continue;
        const own = ownDictation(ex);
        if (own && !wording.has(ex.text)) wording.set(ex.text, own);
        const kept = seen.get(ex.text);
        if (!kept) seen.set(ex.text, ex);
        else if (isWordsPartId(part) && ex.mode === 'recall' && ex.answers?.length && !kept.answers?.length)
          seen.set(ex.text, { ...kept, answers: ex.answers });
        else {
          const has = new Set([kept.text, ...(kept.answers ?? []).map((a) => a.text)]);
          const more: NonNullable<WriteExercise['answers']> = [];
          for (const a of ex.answers ?? [])
            if (sameEn(a.en, kept.en) && !has.has(a.text)) {
              has.add(a.text);
              more.push(a);
            }
          if (more.length) seen.set(ex.text, { ...kept, answers: [...(kept.answers ?? []), ...more] });
        }
        if (isWordsPartId(part) && ex.mode === 'recall')
          for (const a of ex.answers ?? [])
            back.set(a.text, [...(back.get(a.text) ?? []), { text: ex.text, say: ex.say, keys: ex.keys, en: ex.en }]);
      }
  // A word taught where the letters limit (R-30) hid its other form, such as خبز in Alif Baa unit 4,
  // accepts the form a later lesson teaches (الخبز) once both are in scope (R-50).
  for (const [text, others] of back) {
    const ex = seen.get(text);
    if (!ex) continue;
    const has = new Set([ex.text, ...(ex.answers ?? []).map((a) => a.text)]);
    const add: typeof others = [];
    for (const o of others)
      if (!has.has(o.text)) {
        has.add(o.text);
        add.push(o);
      }
    if (add.length) seen.set(text, { ...ex, answers: [...(ex.answers ?? []), ...add] });
  }
  const out = [...seen.values()];
  for (const ex of out) {
    const own = wording.get(ex.text);
    if (own) heardAs.set(ex, own);
  }
  return out;
}

const writables = (scope: DrillScope, progress?: Progress) => writablesOf(scopeLessons(scope, progress));

const isLetter = (text: string) => [...text].length === 1;

/**
 * What a dictation made from an item asks: the item's own wording where a lesson gave it one, else
 * "Write the letter you hear." or "Write the number you hear." for one character, as the lessons
 * say it, else "Write what you hear." (40A-11).
 */
function heardPrompt(ex: WriteExercise): string {
  const own = ownDictation(ex) ?? heardAs.get(ex);
  if (own) return own;
  if (isLetter(ex.text)) return /[\u0660-\u0669]/.test(ex.text) ? 'Write the number you hear.' : 'Write the letter you hear.';
  return DEFAULT_DICTATION;
}

/**
 * A writing item of the course, asked in another mode: traced, copied, written from memory, or from
 * dictation. The new item never carries a Hint: its prompt states the text, or it plays it.
 */
export function asMode(ex: WriteExercise, id: 'trace' | 'copy' | 'recall' | 'dictation'): WriteExercise {
  // Other right answers stay with the item when they say its English: a recall cue in English can name
  // more than one word (R-44 F3), and أنا أسكن في واشنطن says "I live in Washington." too. A short or
  // yes-or-no answer to a Listen and answer question (في واشنطن) says something else, so it stays
  // behind (R-70), as does any answer that does not say what it means. A final full stop does not
  // change the meaning (sameEn). Dictation accepts only the sentence it plays (A3.4 AF-7).
  const kept = id === 'dictation' ? [] : (ex.answers ?? []).filter((a) => sameEn(a.en, ex.en));
  const answers = kept.length ? kept : undefined;
  const base = {
    kind: 'write' as const,
    text: ex.text,
    say: ex.say,
    en: ex.en,
    ...(ex.keys ? { keys: ex.keys } : {}),
    ...(answers ? { answers } : {}),
  };
  const what = isLetter(ex.text) ? ex.en : `“${ex.en}”`;
  // No second full stop after a meaning that already ends in one.
  const end = /[.?!]$/.test(ex.en ?? '') ? '' : '.';
  switch (id) {
    case 'trace':
      return { ...base, mode: 'trace', prompt: `Trace ${what}${end}` };
    case 'copy':
      return { ...base, mode: 'copy', prompt: `Copy ${what}${end}` };
    case 'recall':
      return { ...base, mode: 'recall', prompt: isLetter(ex.text) ? `Write ${what}${end}` : `Write in Arabic: ${what}` };
    case 'dictation':
      return {
        ...base,
        mode: 'recall',
        title: 'Listen and write',
        prompt: heardPrompt(ex),
        audio: ex.say,
        reveal: ex.say && ex.en ? { ar: ex.say, en: ex.en } : undefined,
      };
  }
}

/**
 * The New words checks of the scope's lessons, once per word and kind of question: by VOCAB key,
 * the same name review uses, so two words with one meaning (فطور, الفطور) are both in the pool.
 */
function wordChecks(scope: DrillScope, progress?: Progress): ChooseExercise[] {
  const seen = new Map<string, ChooseExercise>();
  for (const ex of exercisesIn(scope, progress))
    if (ex.kind === 'choose' && !seen.has(`${ex.variant}|${ex.key}`)) seen.set(`${ex.variant}|${ex.key}`, ex);
  return [...seen.values()];
}

/** Everything a drill can draw from in this scope. 'studied' reads saved progress unless progress is given. */
export function drillPool(id: DrillId, scope: DrillScope, progress?: Progress): Exercise[] {
  switch (id) {
    case 'trace':
    case 'copy':
    case 'recall':
      return writables(scope, progress).map((ex) => asMode(ex, id));
    case 'dictation':
      return writables(scope, progress)
        .filter((ex) => ex.say)
        .map((ex) => asMode(ex, 'dictation'));
    case 'respond':
      return exercisesIn(scope, progress).filter((ex) => ex.kind === 'write' && ex.title === 'Listen and answer');
    case 'words':
      return wordChecks(scope, progress);
    case 'wordbank':
    case 'match':
    case 'build':
      return exercisesIn(scope, progress).filter((ex) => ex.kind === id);
  }
}

/** A fresh round of one drill: a random handful from the pool. */
export function drillSet(id: DrillId, scope: DrillScope, rand: () => number = Math.random, progress?: Progress): ExerciseSet | null {
  const drill = findDrill(id);
  if (!drill) return null;
  const pool = drillPool(id, scope, progress);
  if (!pool.length) return null;
  const picked = shuffle(pool, rand).slice(0, drill.size);
  return { id: `drill-${id}-${scope}`, title: drill.label, exercises: picked };
}
