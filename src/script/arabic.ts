import { AR_FONT } from '../core/fonts';
import { arabicSkeleton, normalizeArabic } from './arabicText';
import type { ScriptConfig } from './types';

export const arabic: ScriptConfig = {
  id: 'arabic',
  lang: 'ar',
  dir: 'rtl',
  font: AR_FONT,
  metrics: {
    // أ is here so the hamza above a tall alif never runs off the top of the pad.
    ascender: 'الكطأ',
    descender: 'يجعنموقس',
    body: 'سش',
  },
  confusables: [
    ['ب', 'ت', 'ث'],
    ['ج', 'ح', 'خ'],
    ['د', 'ذ'],
    ['ر', 'ز'],
    ['س', 'ش'],
    ['ص', 'ض'],
    ['ط', 'ظ'],
    ['ع', 'غ'],
    ['ف', 'ق'],
  ],
  flow: 'rtl',
  marginSide: 'right',
  checkDots: true,
  normalize: normalizeArabic,
  skeleton: arabicSkeleton,
};

export { ARABIC_LETTER_NAMES } from './arabicNames';
