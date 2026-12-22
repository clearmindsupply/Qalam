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
 * The last piece of one word and the piece before it, when the word has two pieces or more (a piece ends at
 * a letter that does not join the next): هذا gives ا after هذ, جريدة ة after يد, يستخدم م after يستخد, آدم
 * م after د, أنا نا after أ. Each piece looks the same alone as in the word. Harakat stay with their
 * letter. Null for a word of one piece (من, في).
 */
const finalPiece = (word: string) => {
  const letters = word.match(/.[\u064B-\u0652\u0670]*/gu) ?? [];
  const ends = letters.map((l, i) => i === letters.length - 1 || !JOINS_NEXT.test(l[0]));
  const starts = [0, ...ends.flatMap((e, i) => (e && i < letters.length - 1 ? [i + 1] : []))];
  if (starts.length < 2) return null;
  const last = starts[starts.length - 1],
    prev = starts[starts.length - 2];
  return { piece: letters.slice(last).join(''), before: letters.slice(prev, last).join('') };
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
  // ر and ز end 0.16 em below the baseline, د and ذ 0.04 em above it. Measured over every ink style of TO-42C
  // fix round 1 at three pad sizes, ر and ز written ink ends 0.10 em or more below, د and ذ 0.07 em or less.
  baselinePairs: {
    pairs: [
      ['ر', 'د'],
      ['ز', 'ذ'],
    ],
    depthEm: 0.085,
  },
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
