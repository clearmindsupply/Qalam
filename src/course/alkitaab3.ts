import { LESSONS_AK3A } from './alkitaab3a';
import { LESSONS_AK3B } from './alkitaab3b';
import type { CourseModule } from './types';

export const MODULE_AK3: CourseModule = {
  id: 'ak3',
  number: 5,
  focus: 'conversation',
  unitLabel: 'Lesson',
  title: 'Al-Kitaab Part Three',
  follows: 'Follows the topics of Al-Kitaab Part Three, lessons 1 to 10',
  summary:
    'Literature, social questions, folklore, civic institutions, youth, the Arabic language, religion and public life, globalization, citizenship, and the environment.',
  lessons: [...LESSONS_AK3A, ...LESSONS_AK3B],
};
