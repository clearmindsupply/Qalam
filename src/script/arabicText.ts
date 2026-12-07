/**
 * Arabic text rules for the script config (see arabic.ts), kept apart from the font so course
 * data and tests can use them without loading font files.
 */

// Harakat from fathatan to sukun (shadda and sukun included), the dagger alif, and tatweel.
const MARKS = /[\u064B-\u0652\u0670\u0640]/g;

/** Strip harakat, shadda, sukun, and tatweel, and write إ أ آ as ا. */
export const normalizeArabic = (text: string) => text.replace(MARKS, '').replace(/[إأآ]/g, 'ا');

/** No article, no long vowels or hamza seats, ى as ي and ة as ه: كتاب and كتب, بيت and البيت share one. */
export const arabicSkeleton = (word: string) =>
  normalizeArabic(word)
    .split(/\s+/)
    .map((w) => w.replace(/^ال(?=..)/, ''))
    .join('')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[اويءئؤ]/g, '');
