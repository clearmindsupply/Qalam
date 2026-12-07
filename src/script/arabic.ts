import { AR_FONT } from '../core/fontFamily';
import type { ScriptConfig } from './types';

// Harakat from fathatan to sukun (shadda and sukun included), the dagger alif, and tatweel.
const MARKS = /[\u064B-\u0652\u0670\u0640]/g;

/** Strip harakat, shadda, sukun, and tatweel, and write إ أ آ as ا. */
const normalize = (text: string) => text.replace(MARKS, '').replace(/[إأآ]/g, 'ا');

/** No article, no long vowels or hamza seats, ى as ي and ة as ه: كتاب and كتب, بيت and البيت share one. */
const skeleton = (word: string) =>
  normalize(word)
    .split(/\s+/)
    .map((w) => w.replace(/^ال(?=..)/, ''))
    .join('')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[اويءئؤ]/g, '');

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
  normalize,
  skeleton,
};

export { ARABIC_LETTER_NAMES } from './arabicNames';
