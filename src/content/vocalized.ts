/**
 * Fully vowelled spellings used only for speech, keyed by the unvowelled text shown on
 * screen. Unvowelled Arabic is ambiguous for a voice, so every word and sentence the app
 * speaks should have an entry here (or a `say` value on its exercise). Course vocabulary
 * (src/course/vocab.ts) is merged in, using the form spoken to a man where there are two.
 */
import { VOCAB } from '../course/vocab';

const COURSE = Object.fromEntries(
  Object.entries(VOCAB)
    .filter(([k]) => !k.includes('|'))
    .map(([k, v]) => [k, v.voc]),
);

export const VOCALIZED: Record<string, string> = {
  ...COURSE,
  // words
  باب: 'بَاب',
  بيت: 'بَيْت',
  كتاب: 'كِتَاب',
  قلم: 'قَلَم',
  ولد: 'وَلَد',
  طالب: 'طَالِب',
  أنا: 'أَنَا',
  هو: 'هُوَ',
  جميل: 'جَمِيل',
  كبير: 'كَبِير',
  هذا: 'هٰذَا',
  البيت: 'اَلْبَيْت',
  الكتاب: 'اَلْكِتَاب',
  // sentences
  'أنا طالب': 'أَنَا طَالِبٌ',
  'هذا كتاب كبير': 'هٰذَا كِتَابٌ كَبِيرٌ',
  'البيت جميل': 'اَلْبَيْتُ جَمِيلٌ',
  'اسمي سارة': 'اِسْمِي سَارَة',
};
