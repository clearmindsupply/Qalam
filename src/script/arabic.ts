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

/**
 * The word without its last letter, harakat and all: فطور gives فطو, أصبح أصب, أنا أن, دَرْسٌ دَرْ. The
 * letter before then ends the word, as it would in the shorter word; joined, a letter that joins the next keeps
 * its joining form (a zero-width joiner after it: أصب‍, the ب as it is in أصبح). Null for one letter (و, بِ).
 */
const withoutLastLetter = (word: string, joined = false) => {
  const letters = word.trim().match(/.[\u064B-\u0652\u0670]*/gu) ?? [];
  const shorter = letters.length < 2 ? '' : letters.slice(0, -1).join('').trimEnd();
  if (!shorter) return null;
  return joined && JOINS_NEXT.test(letters[letters.length - 2][0]) ? shorter + '\u200D' : shorter;
};

/**
 * The hamza and the madda off their seats: أ, إ and آ as ا, ؤ as و and ئ as ى (a dotless tooth inside a
 * word), one letter for one, so every other letter keeps its shape and place. A hand writes these marks
 * after the letter under them: the alif of أنا first, then its hamza (the README's order on the line).
 */
const bareSeats = (text: string) => text.replace(/[أإآ]/g, 'ا').replace(/ؤ/g, 'و').replace(/ئ/g, 'ى');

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
  // A free-position shape fit reads a ز with a flat tail, or written a little high, as ذ: only the depth below the
  // baseline tells them apart, and a hand's placement on the pad overlaps it (TO-42C IV&V round 2, R-136).
  gateTwins: [
    ['ر', 'د'],
    ['ز', 'ذ'],
  ],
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
  withoutLastLetter,
  bareSeats,
};

export { ARABIC_LETTER_NAMES } from './arabicNames';
