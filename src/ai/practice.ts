import { isObj, isText, readStored } from '../core/stored';
import type { Exercise, ExerciseSet, WriteExercise } from '../exercises/types';
import { ARABIC_LETTER_NAMES } from '../script/arabic';

const KEY = 'qalam.practice.v1';
const TITLE = 'Practice from your writing';

/** Turn letters and words flagged by Claude into a short practice set for the regular writing pad. */
export function makePracticeSet(letters: string[], words: { text: string; vocalized?: string }[]): ExerciseSet {
  const exercises: Exercise[] = [];
  for (const l of letters) {
    const name = ARABIC_LETTER_NAMES[l] ?? l;
    exercises.push({ kind: 'write', mode: 'copy', text: l, prompt: `Copy ${name}.` });
    exercises.push({ kind: 'write', mode: 'recall', text: l, prompt: `Write ${name} from memory.` });
  }
  for (const w of words)
    exercises.push({ kind: 'write', mode: 'copy', text: w.text, prompt: 'Copy this word from your writing.', say: w.vocalized });
  const set: ExerciseSet = { id: 'practice', title: TITLE, exercises };
  try {
    localStorage.setItem(KEY, JSON.stringify(set));
  } catch {
    /* ignore */
  }
  return set;
}

/** makePracticeSet makes at most 12 items (4 letters twice, 4 words). */
const MAX_ITEMS = 40;
/** A letter or a word as audit.ts lets them through, with or without vowel marks. */
const ARABIC_TEXT = /^[\u0621-\u0652\u0670]{1,60}$/;

/** A stored practice item, rebuilt with only the fields makePracticeSet writes, or null. */
function cleanItem(v: unknown): WriteExercise | null {
  if (!isObj(v) || v.kind !== 'write' || (v.mode !== 'copy' && v.mode !== 'recall')) return null;
  if (typeof v.text !== 'string' || !ARABIC_TEXT.test(v.text) || !isText(v.prompt, 120)) return null;
  const ex: WriteExercise = { kind: 'write', mode: v.mode, text: v.text, prompt: v.prompt };
  if (typeof v.say === 'string' && ARABIC_TEXT.test(v.say)) ex.say = v.say;
  return ex;
}

/** The stored practice set, checked item by item (RT-02). Undefined when nothing sound is left. */
export function loadPracticeSet(): ExerciseSet | undefined {
  const v = readStored(KEY);
  if (!isObj(v) || !Array.isArray(v.exercises)) return undefined;
  const exercises = v.exercises.slice(0, MAX_ITEMS).flatMap((e) => cleanItem(e) ?? []);
  return exercises.length ? { id: 'practice', title: TITLE, exercises } : undefined;
}
