import { LETTER_SOUNDS } from '../course/letters';
import { VOCAB } from '../course/vocab';
import type { MatchExercise } from './types';

/**
 * Which Match cards speak when picked. Arabic cards and English meanings are spoken in their own
 * language; a card that only says how its pair sounds is not: a letter's sound ("th as in think",
 * "breathy h") or a word's transliteration ("bayt"), which an English voice would read as English
 * (features.md, Speech; cold run TO-51 item 16).
 */

/** One word of transliteration: Latin letters, its long vowels and dotted letters, ʿ and ʾ, hyphens. */
const TR_ONLY = /^[a-zāīūḥṣḍṭẓʿʾ-]+$/i;
const TR_MARK = /[āīūḥṣḍṭẓʿʾ]/;

let trByVoc: Map<string, Set<string>> | null = null;
/** Every transliteration a vowelled or written form has in VOCAB, its citation form's too. */
function trsOf(arabic: string): Set<string> | undefined {
  if (!trByVoc) {
    trByVoc = new Map();
    // A transliteration that is also the word's English (بنك, "bank") is its meaning, and is spoken.
    const add = (k: string, tr: string, en: string) => {
      if (tr.toLowerCase() !== en.toLowerCase()) trByVoc!.set(k, (trByVoc!.get(k) ?? new Set()).add(tr));
    };
    for (const [key, e] of Object.entries(VOCAB)) {
      for (const form of [e.voc, key.split('|')[0]]) add(form, e.tr, e.en);
      if (e.cite) for (const form of [e.cite.voc, key.split('|')[0]]) add(form, e.cite.tr, e.en);
    }
  }
  return trByVoc.get(arabic);
}

/** Whether the second card of pair `i` names how the first one sounds, rather than what it means. */
export function isSoundCard(ex: MatchExercise, i: number): boolean {
  const p = ex.pairs[i];
  if (!p || ex.bLang !== 'en') return false;
  const b = p.b.trim();
  if (LETTER_SOUNDS[p.a] === b) return true;
  // Transliteration alone, such as ā or ū: one word in the Latin letters transliteration uses, with its marks.
  if (TR_ONLY.test(b) && TR_MARK.test(b)) return true;
  return [p.a, p.say].some((form) => !!form && !!trsOf(form)?.has(b));
}
