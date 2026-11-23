import type { Exercise, ExerciseSet } from '../exercises/types';
import { ARABIC_LETTER_NAMES } from '../script/arabic';

const KEY = 'qalam.practice.v1';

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
  const set: ExerciseSet = { id: 'practice', title: 'Practice from your writing', exercises };
  try {
    localStorage.setItem(KEY, JSON.stringify(set));
  } catch {
    /* ignore */
  }
  return set;
}

export function loadPracticeSet(): ExerciseSet | undefined {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as ExerciseSet) : undefined;
  } catch {
    return undefined;
  }
}
