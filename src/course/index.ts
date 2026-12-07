import type { ExerciseSet } from '../exercises/types';
import { MODULE_AB } from './alifbaa';
import { MODULE_AK1 } from './alkitaab1';
import { MODULE_AK3 } from './alkitaab3';
import { MODULE_1 } from './module1';
import { PARTS, type CourseLesson, type CourseModule, type PartId } from './types';

/** In study order: letters, first conversations, then the Al-Kitaab chapters. */
export const MODULES: CourseModule[] = [MODULE_AB, MODULE_1, MODULE_AK1, MODULE_AK3];

export const ALL_LESSONS: CourseLesson[] = MODULES.flatMap((m) => m.lessons);

export function findLesson(id: string): { module: CourseModule; lesson: CourseLesson } | undefined {
  for (const module of MODULES) {
    const lesson = module.lessons.find((l) => l.id === id);
    if (lesson) return { module, lesson };
  }
  return undefined;
}

export const isPart = (p: string): p is PartId => PARTS.some((x) => x.id === p);

export interface LessonPart {
  id: PartId;
  label: string;
  note: string;
}

/**
 * The parts of one lesson, in the order they are studied. Screens list parts through this, so
 * lessons can gain parts (such as New words) without each screen knowing about them.
 */
export function partsOf(lesson: CourseLesson): LessonPart[] {
  return PARTS.filter((p) => lesson.parts[p.id]?.length);
}

export function partSet(lesson: CourseLesson, part: PartId): ExerciseSet {
  const label = PARTS.find((p) => p.id === part)!.label;
  return { id: `${lesson.id}-${part}`, title: `${lesson.title}: ${label}`, exercises: lesson.parts[part] };
}

/** The part after this one in the lesson, or the next lesson's first part. */
export function nextAfter(lessonId: string, part: PartId): { lessonId: string; part: PartId } | null {
  const i = PARTS.findIndex((p) => p.id === part);
  if (i < PARTS.length - 1) return { lessonId, part: PARTS[i + 1].id };
  const k = ALL_LESSONS.findIndex((l) => l.id === lessonId);
  const next = ALL_LESSONS[k + 1];
  return next ? { lessonId: next.id, part: PARTS[0].id } : null;
}
