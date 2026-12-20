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

// Letters that join the letter after them (dual-joining), and tatweel. Any other letter (ا, د, ر, و, ة, ء
// and the hamza seats أ, إ, آ, ؤ) does not join the next.
const JOINS_NEXT = /[بتثجحخسشصضطظعغفقكلمنهيئىـپچگکی]/;

/**
 * The starts of one word, longest first, each as it looks inside the word: a last letter that joins the
 * next is followed by a zero-width joiner (U+200D) so it keeps its joining form. مدرسة gives مدرس with a
 * medial س, then مدر, مد, م. Harakat stay with their letter.
 */
const starts = (word: string) => {
  const letters = word.match(/.[\u064B-\u0652\u0670]*/gu) ?? [];
  const out: string[] = [];
  for (let k = letters.length - 1; k >= 1; k--)
    out.push(letters.slice(0, k).join('') + (JOINS_NEXT.test(letters[k - 1][0]) ? '\u200D' : ''));
  return out;
};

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
  flowAir: { above: 0.5, below: 0.44 },
  checkDots: true,
  letterDots: {
    ب: [1, 'below'],
    ت: [2, 'above'],
    ث: [3, 'above'],
    ج: [1, 'below'],
    خ: [1, 'above'],
    ذ: [1, 'above'],
    ز: [1, 'above'],
    ش: [3, 'above'],
    ض: [1, 'above'],
    ظ: [1, 'above'],
    غ: [1, 'above'],
    ف: [1, 'above'],
    ق: [2, 'above'],
    ن: [1, 'above'],
    ي: [2, 'below'],
    ة: [2, 'above'],
  },
  normalize,
  skeleton,
  starts,
};

export { ARABIC_LETTER_NAMES } from './arabicNames';
