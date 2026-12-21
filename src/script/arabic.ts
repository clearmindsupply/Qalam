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

// Letters that join the letter after them (dual-joining), and tatweel. Any other letter (ا, د, ذ, ر, ز, و,
// ة, ء and the hamza seats أ, إ, آ, ؤ) does not join the next.
const JOINS_NEXT = /[بتثجحخسشصضطظعغفقكلمنهيئىـپچگکی]/;

/**
 * The last piece of one word when it is one letter after a letter that does not join the next, and the piece
 * before it: هذا ends in ا after هذ, جريدة in ة after يد, يستخدم in م after يستخد, آدم in م after د. Each
 * piece looks the same alone as in the word, since a piece starts and ends at letters that do not join.
 * Harakat stay with their letter. Null for a word whose last piece has two letters or more (أنا: نا) or
 * that is one piece.
 */
const finalPiece = (word: string) => {
  const letters = word.match(/.[\u064B-\u0652\u0670]*/gu) ?? [];
  const n = letters.length;
  if (n < 2 || JOINS_NEXT.test(letters[n - 2][0])) return null;
  let k = n - 2;
  while (k > 0 && JOINS_NEXT.test(letters[k - 1][0])) k--;
  return { piece: letters[n - 1], before: letters.slice(k, n - 1).join('') };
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
  finalPiece,
};

export { ARABIC_LETTER_NAMES } from './arabicNames';
