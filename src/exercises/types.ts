import type { WriteMode } from '../writing/scorer';

/** Lang codes used by exercises: 'ar' renders RTL in the Naskh face, 'en' renders LTR. */
export type Lang = 'ar' | 'en';

export interface WriteExercise {
  kind: 'write';
  mode: WriteMode;
  /** What the learner must write: a letter, a word, or a sentence (words split on spaces, no punctuation) */
  text: string;
  /** Instruction shown above the pad */
  prompt: string;
  /** Vowelled Arabic to speak with the speaker button */
  say?: string;
  /** What the text means or names, in English (lets practice drills reuse the item) */
  en?: string;
  /** Overrides the heading (for example "Listen and write") */
  title?: string;
  /** Listen-and-write: vowelled Arabic played when the exercise opens. The prompt then hides the written form. */
  audio?: string;
  /** Other written answers that also count as correct, with vowelled forms for speech */
  answers?: { text: string; say?: string }[];
  /** Shown after checking: what was said and what it means */
  reveal?: { ar: string; en: string };
}

export interface WordBankExercise {
  kind: 'wordbank';
  prompt: string;
  promptLang: Lang;
  answerLang: Lang;
  /** Correct tiles plus distractors, in any order (shuffled on screen). `say` is vowelled text for speech. */
  tiles: (string | { text: string; say?: string })[];
  /** Accepted answers as tile sequences */
  answers: string[][];
  /** Vowelled form of an Arabic prompt, for speech */
  promptSay?: string;
  /** Vowelled form of the Arabic answer, spoken after checking */
  answerSay?: string;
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
