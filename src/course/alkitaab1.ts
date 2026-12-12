import { LESSONS_AK1A } from './alkitaab1a';
import { LESSONS_AK1B } from './alkitaab1b';
import type { CourseModule } from './types';

export const MODULE_AK1: CourseModule = {
  id: 'ak1',
  number: 3,
  focus: 'conversation',
  title: 'Al-Kitaab Part One',
  follows: 'Follows the topics and grammar of Al-Kitaab Part One, chapters 1 to 13',
  summary:
    'Introductions, family, food, weather, free time, school exams, studies, daily life, the family home, friends, and big decisions, with the grammar each chapter of the textbook teaches.',
  lessons: [...LESSONS_AK1A, ...LESSONS_AK1B],
};
