import type { VoiceGender } from '../audio/tts';
import type { ComposeExercise, Exercise } from '../exercises/types';

/** The parts every lesson writes out by hand. */
export type FixedPartId = 'written' | 'drag' | 'listen' | 'together';

/** New words parts, generated from a lesson's `words`: words-1, words-2, ... (at most 6 words each, R-33). */
export type WordsPartId = `words-${number}`;

/** Write about it, generated for every conversation lesson from its goal and sentences (see compose.ts). */
export type ComposePartId = 'compose';

export type PartId = WordsPartId | FixedPartId | ComposePartId;

/** The parts after New words, in order. Write about it closes conversation lessons only. */
export const PARTS: { id: FixedPartId | ComposePartId; label: string; note: string }[] = [
  { id: 'written', label: 'Write', note: 'Trace, copy, and write the new words from memory.' },
  { id: 'drag', label: 'Drag and drop', note: 'Build sentences, match meanings, and assemble words.' },
  { id: 'listen', label: 'Listen and write', note: 'Hear Arabic, then write what you heard or your answer.' },
  { id: 'together', label: 'All together', note: 'A mixed round with earlier lessons, the way a conversation mixes it all.' },
  { id: 'compose', label: 'Write about it', note: "Write 3 or 4 sentences of your own on the lesson's topic." },
];

export interface DialogueLine {
  speaker: string;
  gender: VoiceGender;
  /** Fully vowelled line, spoken and shown */
  voc: string;
  tr: string;
  en: string;
}

export interface CourseLesson {
  id: string;
  number: number;
  title: string;
  titleAr: string;
  /** What the learner can do after the lesson */
  goal: string;
  dialogue: DialogueLine[];
  /** Vocabulary keys introduced in this lesson */
  words: string[];
  /** Letters (or numerals) this lesson introduces, for the alphabet module */
  letters?: string[];
  /**
   * Write about it as the author words it, where the goal and the lesson's own sentences do not make a
   * good task (TO-44): `task` replaces the instruction taken from the goal ("Write 3 or 4 sentences in
   * Arabic: <task>."), and `cues` (3 or 4, each with one of the lesson's own sentences as its model)
   * replace the cues compose.ts would choose. Either may be set alone; see compose.ts.
   */
  writeAbout?: { task?: string; cues?: ComposeExercise['cues'] };
  /**
   * The authored parts. New words parts and Write about it are added when MODULES are assembled
   * (see words.ts and compose.ts). `compose` is optional: a lesson file need not list it, letters
   * lessons never have it, and the compiler makes every reader allow for that (TO-18 F-3).
   */
  parts: Record<FixedPartId, Exercise[]> & Record<WordsPartId, Exercise[]> & Partial<Record<ComposePartId, Exercise[]>>;
}

/** What one lesson of a module is called, after the book it follows. */
export type UnitLabel = 'Unit' | 'Lesson' | 'Chapter';

export interface CourseModule {
  id: string;
  number: number;
  title: string;
  summary: string;
  /** Letters modules write letters and words; conversation modules write full sentences. */
  focus: 'letters' | 'conversation';
  /** The textbook sequence the module follows, shown under its title */
  follows?: string;
  /**
   * What the book calls one lesson: Alif Baa "Unit", Al-Kitaab Part One "Chapter", the others
   * "Lesson". Shown with the lesson number ("Chapter 4"). Every module in MODULES has one.
   */
  unitLabel?: UnitLabel;
  lessons: CourseLesson[];
}
