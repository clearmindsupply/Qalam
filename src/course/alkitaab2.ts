import { LESSONS_AK2A } from './alkitaab2a';
import { LESSONS_AK2B } from './alkitaab2b';
import type { CourseModule } from './types';

export const MODULE_AK2: CourseModule = {
  id: 'ak2',
  number: 4,
  focus: 'conversation',
  unitLabel: 'Lesson',
  title: 'Al-Kitaab Part Two',
  follows: 'Follows the topics and grammar of Al-Kitaab Part Two, lessons 1 to 10',
  summary:
    'Housing, identity, markets, celebrations, communication, migration, travel, holidays, media, and education, with the grammar each lesson of the textbook teaches.',
  lessons: [...LESSONS_AK2A, ...LESSONS_AK2B],
};
