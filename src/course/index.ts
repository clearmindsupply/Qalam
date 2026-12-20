import type { Exercise, ExerciseSet } from '../exercises/types';
import { MODULE_AB } from './alifbaa';
import { MODULE_AK1 } from './alkitaab1';
import { MODULE_AK2 } from './alkitaab2';
import { MODULE_AK3 } from './alkitaab3';
import { MODULE_1 } from './module1';
import { withCompose, writtenIn } from './compose';
import { withMeaningPool } from './pool';
import { PARTS, type CourseLesson, type CourseModule, type PartId, type UnitLabel } from './types';
import { isWordsPartId, withWords, WORDS_NOTE, wordsPartId, wordsPartLabel } from './words';

/** What each book calls one lesson, for modules whose file does not set `unitLabel`. */
const UNIT_LABELS: Record<string, UnitLabel> = { ab: 'Unit', m1: 'Lesson', ak1: 'Chapter', ak2: 'Lesson', ak3: 'Lesson' };

/**
 * A module as studied: its unit label set, New words parts generated from each lesson's `words`,
 * and, in conversation modules, a Write about it part closing each lesson. `earlier` collects the
 * sentences written so far in course order, so Write about it only cues a lesson's own sentences.
 */
function assemble(module: CourseModule, earlier: Set<string>): CourseModule {
  return {
    ...module,
    unitLabel: module.unitLabel ?? UNIT_LABELS[module.id] ?? 'Lesson',
    lessons: module.lessons.map((l) => {
      const words = withWords(l, module);
      const lesson = module.focus === 'conversation' ? withCompose(words, earlier) : words;
      for (const t of writtenIn(l)) earlier.add(t);
      return lesson;
    }),
  };
}

/** In study order: letters, first conversations, then the Al-Kitaab chapters, as written by their authors. */
const BOOKS: CourseModule[] = [MODULE_AB, MODULE_1, MODULE_AK1, MODULE_AK2, MODULE_AK3];

const written = new Set<string>();

/** Every module assembled as its authors wrote it, before the answer pool: what pool.test.ts compares with. */
export const AS_WRITTEN: CourseModule[] = BOOKS.map((m) => assemble(m, written));

/**
 * Every module, assembled. Screens, drills, and review read only this. Each writing item takes
 * every answer the course accepts for its English, wherever it is accepted (pool.ts, TO-44).
 */
export const MODULES: CourseModule[] = withMeaningPool(AS_WRITTEN);

export const ALL_LESSONS: CourseLesson[] = MODULES.flatMap((m) => m.lessons);

export function findLesson(id: string): { module: CourseModule; lesson: CourseLesson } | undefined {
  for (const module of MODULES) {
    const lesson = module.lessons.find((l) => l.id === id);
    if (lesson) return { module, lesson };
  }
  return undefined;
}

/** What one lesson of the module is called ("Unit", "Lesson", "Chapter"). */
export const unitLabelOf = (module: CourseModule): UnitLabel => module.unitLabel ?? UNIT_LABELS[module.id] ?? 'Lesson';

export interface LessonPart {
  id: PartId;
  label: string;
  note: string;
}

/** The New words part ids a lesson has, in order. */
function wordsIds(lesson: CourseLesson): PartId[] {
  const ids: PartId[] = [];
  for (let i = 1; lesson.parts[wordsPartId(i)]?.length; i++) ids.push(wordsPartId(i));
  return ids;
}

/**
 * The parts of one lesson, in the order they are studied: New words 1, New words 2, ..., then
 * Write, Drag and drop, Listen and write, All together, and Write about it in conversation
 * lessons. Screens list parts through this.
 */
export function partsOf(lesson: CourseLesson): LessonPart[] {
  const words = wordsIds(lesson);
  return [
    ...words.map((id, i) => ({ id, label: wordsPartLabel(i + 1, words.length), note: WORDS_NOTE })),
    ...PARTS.filter((p) => lesson.parts[p.id]?.length),
  ];
}

/** A lesson's exercises for a part id held as a plain string, or undefined when the lesson has no such part. */
export function lessonPart(lesson: CourseLesson, part: string): Exercise[] | undefined {
  const parts: Partial<Record<string, Exercise[]>> = lesson.parts;
  return parts[part];
}

/** Whether a route segment names a part: of this lesson when one is given, else of any lesson. */
export function isPart(p: string, lesson?: CourseLesson): p is PartId {
  if (lesson) return partsOf(lesson).some((x) => x.id === p);
  return PARTS.some((x) => x.id === p) || isWordsPartId(p);
}

/** The label a part goes by in this lesson ("New words 2", "Write"). */
export const partLabel = (lesson: CourseLesson, part: PartId): string => partsOf(lesson).find((p) => p.id === part)?.label ?? part;

/**
 * A lesson title and a part label as one heading: "Food and drink: New words 2". A title that ends
 * in its own mark keeps it and takes no colon: "Where are you from? New words 2" (40A-27).
 */
export const titled = (title: string, label: string): string => (/[?!.]$/.test(title.trim()) ? `${title} ${label}` : `${title}: ${label}`);

/** The heading of one part of a lesson: its title and the part's label, joined by `titled`. */
export const partTitle = (lesson: CourseLesson, part: PartId): string => titled(lesson.title, partLabel(lesson, part));

export function partSet(lesson: CourseLesson, part: PartId): ExerciseSet {
  return { id: `${lesson.id}-${part}`, title: partTitle(lesson, part), exercises: lesson.parts[part] ?? [] };
}

/**
 * The words a lesson teaches (40A-14): those its New words parts check, in the order the lesson lists
 * them, once each. A lesson without a New words part teaches none, whatever its `words` list holds
 * (a letters unit's words may use letters it has not taught yet, so they get no part there).
 */
export function taughtWords(lesson: CourseLesson): string[] {
  const checked = new Set<string>();
  for (const p of partsOf(lesson))
    if (isWordsPartId(p.id)) for (const ex of lesson.parts[p.id] ?? []) if (ex.kind === 'choose') checked.add(ex.key);
  return [...new Set(lesson.words)].filter((k) => checked.has(k));
}

/** The part after this one in the lesson, or the next lesson's first part. */
export function nextAfter(lessonId: string, part: PartId): { lessonId: string; part: PartId } | null {
  const k = ALL_LESSONS.findIndex((l) => l.id === lessonId);
  if (k < 0) return null;
  const parts = partsOf(ALL_LESSONS[k]);
  const i = parts.findIndex((p) => p.id === part);
  if (i >= 0 && i < parts.length - 1) return { lessonId, part: parts[i + 1].id };
  const next = ALL_LESSONS[k + 1];
  return next ? { lessonId: next.id, part: partsOf(next)[0].id } : null;
}
