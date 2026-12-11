import { getSettings } from '../core/settings';
import { VOCALIZED } from '../content/vocalized';
import { speak, type SpeakOptions } from './tts';

/**
 * Decides what the voice should actually say for a piece of text, so it matches what is
 * on screen:
 * - a single Arabic letter is spoken by its name (ب is "bāʾ"), since a bare letter is not a word
 * - Arabic words and sentences are spoken from a fully vowelled version when one is known,
 *   because unvowelled text is ambiguous (كتب can be kataba or kutub)
 * - English words are spoken in an English voice
 * - transliteration such as "th" or "kh" is not spoken, since a voice would spell it out
 */

export const LETTER_NAMES_AR: Record<string, string> = {
  ا: 'أَلِف',
  أ: 'أَلِف هَمْزَة',
  إ: 'أَلِف هَمْزَة',
  آ: 'أَلِف مَدَّة',
  ب: 'بَاء',
  ت: 'تَاء',
  ث: 'ثَاء',
  ج: 'جِيم',
  ح: 'حَاء',
  خ: 'خَاء',
  د: 'دَال',
  ذ: 'ذَال',
  ر: 'رَاء',
  ز: 'زَاي',
  س: 'سِين',
  ش: 'شِين',
  ص: 'صَاد',
  ض: 'ضَاد',
  ط: 'طَاء',
  ظ: 'ظَاء',
  ع: 'عَيْن',
  غ: 'غَيْن',
  ف: 'فَاء',
  ق: 'قَاف',
  ك: 'كَاف',
  ل: 'لَام',
  م: 'مِيم',
  ن: 'نُون',
  ه: 'هَاء',
  و: 'وَاو',
  ي: 'يَاء',
  ء: 'هَمْزَة',
  ة: 'تَاء مَرْبُوطَة',
  ى: 'أَلِف مَقْصُورَة',
  // Eastern Arabic numerals are read as numbers
  '٠': 'صِفْر',
  '١': 'واحِد',
  '٢': 'اِثْنان',
  '٣': 'ثَلاثَة',
  '٤': 'أَرْبَعَة',
  '٥': 'خَمْسَة',
  '٦': 'سِتَّة',
  '٧': 'سَبْعَة',
  '٨': 'ثَمانِيَة',
  '٩': 'تِسْعَة',
};

const HARAKAT = /[\u064B-\u0652\u0670]/g;
const HAS_HARAKAT = /[\u064B-\u0652\u0670]/;
const ARABIC = /[\u0600-\u06FF]/;

export interface Utterance {
  text: string;
  lang: 'ar' | 'en';
}

export function speechFor(text: string, vocalized?: string): Utterance | null {
  const t = text.trim();
  if (!t) return null;
  if (ARABIC.test(t)) {
    const bare = t.replace(HARAKAT, '');
    if ([...bare].length === 1) {
      const name = LETTER_NAMES_AR[bare];
      return name ? { text: name, lang: 'ar' } : null;
    }
    const v = vocalized && HAS_HARAKAT.test(vocalized) ? vocalized.trim() : '';
    return { text: v || VOCALIZED[bare] || t, lang: 'ar' };
  }
  if (!/[aeiouy]/i.test(t)) return null;
  return { text: t, lang: 'en' };
}

/** Speak a choice or a written item, if spoken feedback is on. Returns whether it was spoken. */
export function sayChoice(text: string, vocalized?: string): boolean {
  if (!getSettings().speakTiles) return false;
  const u = speechFor(text, vocalized);
  return u ? speak(u.text, u.lang) : false;
}

/** Speak on request (speaker buttons), regardless of the setting. */
export function sayNow(text: string, vocalized?: string, opts: SpeakOptions = {}): boolean {
  const u = speechFor(text, vocalized);
  return u ? speak(u.text, u.lang, opts) : false;
}
