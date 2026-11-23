import type { VoiceGender } from '../audio/tts';
import type { Exercise } from '../exercises/types';

export type PartId = 'written' | 'drag' | 'listen' | 'together';

export const PARTS: { id: PartId; label: string; note: string }[] = [
  { id: 'written', label: 'Write', note: 'Trace, copy, and write the new words from memory.' },
  { id: 'drag', label: 'Drag and drop', note: 'Build sentences, match meanings, and assemble words.' },
  { id: 'listen', label: 'Listen and write', note: 'Hear Arabic, then write what you heard or your answer.' },
  { id: 'together', label: 'All together', note: 'A mixed round with earlier lessons, the way a conversation mixes it all.' },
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
  parts: Record<PartId, Exercise[]>;
}

export interface CourseModule {
  id: string;
  number: number;
  title: string;
  summary: string;
  /** Letters modules write letters and words; conversation modules write full sentences. */
  focus: 'letters' | 'conversation';
  /** The textbook sequence the module follows, shown under its title */
  follows?: string;
  lessons: CourseLesson[];
}
