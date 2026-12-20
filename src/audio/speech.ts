import { getSettings } from '../core/settings';
import { VOCALIZED } from '../content/vocalized';
import { speak, speakToEnd, stopSpeaking, type SpeakOptions } from './tts';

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

/** An item's closing line while it plays: the whole sentence after its last word, or a built sentence after Check. */
let closing: Promise<void> | null = null;

/**
 * Speak an item's closing line, if spoken feedback is on (40A-25, 40C-23). Leaving the item does not
 * cut it off (stopItemSpeech), and the next item's own audio waits for it (afterClosing), so a learner
 * who presses Continue at once still hears the whole sentence. Returns whether it was spoken.
 */
export function sayClosing(text: string, vocalized?: string): boolean {
  if (!getSettings().speakTiles) return false;
  const u = speechFor(text, vocalized);
  const done = u ? speakToEnd(u.text, u.lang) : null;
  if (!done) return false;
  const mine: Promise<void> = done.then(() => {
    if (closing === mine) closing = null;
  });
  closing = mine;
  return true;
}

/** Run `fn` after `ms`, and not before a closing line still playing has finished. Returns a cancel. */
export function afterClosing(fn: () => void, ms: number): () => void {
  let live = true;
  const t = setTimeout(() => {
    const c = closing;
    if (!c) fn();
    else
      void c.then(() => {
        if (live) fn();
      });
  }, ms);
  return () => {
    live = false;
    clearTimeout(t);
  };
}

/** Stop what an item was saying as it closes, unless that is a closing line, which plays on. */
export function stopItemSpeech() {
  if (!closing) stopSpeaking();
}
