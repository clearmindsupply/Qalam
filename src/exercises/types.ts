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
  /**
   * Other written answers that also count as correct, with vowelled forms for speech and their VOCAB
   * keys. `en` is the English the answer says; a drill that asks the item from its English keeps only
   * answers that say the same (R-70).
   */
  answers?: { text: string; say?: string; keys?: string[]; en?: string }[];
  /** English of one accepted answer, shown by the Hint button (Listen and answer) */
  hint?: string;
  /** VOCAB keys, one per word of `text` in order, for explanations (addendum 3.4) */
  keys?: string[];
  /** Shown after checking: what was said and what it means */
  reveal?: { ar: string; en: string };
}

export interface WordBankExercise {
  kind: 'wordbank';
  prompt: string;
  promptLang: Lang;
  answerLang: Lang;
  /** Correct tiles plus distractors, in any order (shuffled on screen). `say` is vowelled text for speech. */
  tiles: (string | { text: string; say?: string; key?: string })[];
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
  /** `say` is the vowelled form of `a`, spoken when its card is picked; without it, speech looks `a` up. */
  pairs: { a: string; b: string; say?: string }[];
  aLang: Lang;
  bLang: Lang;
}

export interface BuildExercise {
  kind: 'build';
  /** Word to assemble from letter tiles */
  word: string;
  /** Vowelled form of the word, for speech; without it, speech looks the word up. */
  say?: string;
  gloss: string;
  /** Extra letters that do not belong */
  extra: string[];
  /** The word's VOCAB key and transliteration, for explanations */
  key?: string;
  tr?: string;
}

/**
 * A new word, introduced before it is checked: written form, vowelled form, transliteration,
 * meaning, and an example sentence when the lesson has one. Not graded: Next moves on, and
 * the Runner leaves it out of first-try counts, totals, retries, and review.
 */
export interface IntroExercise {
  kind: 'intro';
  /** The word as written (no vowel marks) */
  word: string;
  /** Vowelled form, shown under the word and spoken */
  say?: string;
  tr: string;
  en: string;
  /** A sentence from the same lesson that uses the word */
  example?: { ar: string; say?: string; en: string };
}

/** meaning: see the Arabic, pick the English. arabic: see the English, pick the Arabic. heard: hear it, pick the Arabic. */
export type ChooseVariant = 'meaning' | 'arabic' | 'heard';

/** Pick the one right option out of four. Graded through the CheckBar and recorded to review. */
export interface ChooseExercise {
  kind: 'choose';
  variant: ChooseVariant;
  /** The question, shown as the heading */
  prompt: string;
  /** What is asked about: the vowelled Arabic word (meaning), its English meaning (arabic), or the vowelled text played (heard) */
  ask: string;
  /** Four options, one of them right, in the order shown. Arabic options are vowelled, with `say` for speech, and each names its VOCAB key. */
  options: { text: string; say?: string; key?: string }[];
  /** The text of the right option */
  answer: string;
  /** VOCAB key of the word being checked: names the item in review, so two words with one meaning stay apart */
  key: string;
  /** The meaning of the word being checked, for the feedback line and for hearing items when no Arabic voice is installed */
  en?: string;
}

/**
 * Connected writing: 3 or 4 sentences of the learner's own on the lesson's topic, written on the
 * ruled free-write page (Write about it). The pad does not score it: Claude reads it when a key is
 * set, and the learner compares it with the lesson's model sentences and marks each one. It runs
 * on its own screen, never in the Runner, and is never graded or sent to review.
 */
export interface ComposeExercise {
  kind: 'compose';
  /** The instruction, from the lesson's goal: "Write 3 or 4 sentences in Arabic: ..." */
  prompt: string;
  /** What to write about. `cue` is the instruction ("Say you live in Chicago."); the rest is the lesson's own sentence, the model. */
  cues: { cue: string; ar: string; say?: string; en: string }[];
}

export type Exercise = WriteExercise | WordBankExercise | MatchExercise | BuildExercise | IntroExercise | ChooseExercise | ComposeExercise;

export interface ExerciseSet {
  id: string;
  title: string;
  exercises: Exercise[];
}
