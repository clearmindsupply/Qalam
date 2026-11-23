import type { WriteMode } from '../writing/scorer';

/** Lang codes used by exercises: 'ar' renders RTL in the Naskh face, 'en' renders LTR. */
export type Lang = 'ar' | 'en';

export interface WriteExercise {
  kind: 'write';
  mode: WriteMode;
  /** What the learner must write */
  text: string;
  /** Instruction shown above the pad */
  prompt: string;
  /** Arabic text to speak with the speaker button (e.g. the letter name) */
  say?: string;
}

export interface WordBankExercise {
  kind: 'wordbank';
  prompt: string;
  promptLang: Lang;
  answerLang: Lang;
  /** Correct tiles plus distractors, in any order (shuffled on screen) */
  tiles: string[];
  /** Accepted answers as tile sequences */
  answers: string[][];
}

export interface MatchExercise {
  kind: 'match';
  prompt: string;
  pairs: { a: string; b: string }[];
  aLang: Lang;
  bLang: Lang;
}

export interface BuildExercise {
  kind: 'build';
  /** Word to assemble from letter tiles */
  word: string;
  gloss: string;
  /** Extra letters that do not belong */
  extra: string[];
}

export type Exercise = WriteExercise | WordBankExercise | MatchExercise | BuildExercise;

export interface ExerciseSet {
  id: string;
  title: string;
  exercises: Exercise[];
}
