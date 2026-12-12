import type { PlatformVoice } from './types';

/**
 * Who speaks with each Arabic voice, for engines that do not say. The text-to-speech plugin the
 * native apps will use returns a voice's name, language and id but no gender, so conversations
 * need this table to give the man's and the woman's lines different voices (TO-35 findings 04,
 * 12.2 C3). The native adapters use it later; src/audio/tts.ts keeps its own Microsoft names.
 *
 * Matching (IV&V N-2 on the study):
 * - Apple voices by the first word of the name, case ignored, because Apple adds quality words:
 *   "Majed (Enhanced)" is Majed.
 * - Google voices by id prefix, because the ids end in -network or -local: "ar-xa-x-arc-network"
 *   and "ar-xa-x-arc-local" are both ar-xa-x-arc. Chrome shows the id at the end of a longer name
 *   ("Android Speech Recognition and Synthesis from Google ar-xa-x-arc-network"), so each word of
 *   the name is tried too.
 * - Anything else is unknown (undefined), and the app falls back to its pitch shift. That includes
 *   an Apple name localized into Arabic script or spelled another way: it gets no gender, which is
 *   the safe fallback. Readium's data has the Latin names with only the quality word localized
 *   ("Majed (محسن)" still matches); the device check K5c (docs/platforms.md) records the names
 *   each device shows, and any other form found there is added to the table.
 *
 * The plugin (@capacitor-community/text-to-speech 8.0.2) chooses a voice by its index in its own
 * voice list, not by id, so the lookups return the matched table entry and, for a list, each
 * match's index; the native adapter re-reads the list and finds the index on every speak.
 *
 * Source: the Arabic voice data of @readium/speech 0.27.0.
 */
export type VoiceGender = NonNullable<PlatformVoice['gender']>;

/** One known Arabic voice. */
export interface ArabicVoiceEntry {
  vendor: 'apple' | 'google';
  /** Apple: the voice's name. Google: its id without the -network or -local ending. */
  key: string;
  gender: VoiceGender;
}

export const ARABIC_VOICES: readonly ArabicVoiceEntry[] = [
  // Apple (language ar-001). Majed is preloaded; the others are downloads.
  { vendor: 'apple', key: 'Majed', gender: 'male' },
  { vendor: 'apple', key: 'Tarik', gender: 'male' },
  { vendor: 'apple', key: 'Mariam', gender: 'female' },
  { vendor: 'apple', key: 'Laila', gender: 'female' },
  // Google, on Android.
  { vendor: 'google', key: 'ar-xa-x-arc', gender: 'female' },
  { vendor: 'google', key: 'ar-xa-x-arz', gender: 'female' },
  { vendor: 'google', key: 'ar-xa-x-ard', gender: 'male' },
  { vendor: 'google', key: 'ar-xa-x-are', gender: 'male' },
];

/** What the lookup reads from a voice. */
export interface VoiceLike {
  id?: string;
  name?: string;
  lang?: string;
}

/** A Google id that is the key itself or the key followed by "-" and an ending. */
const googleMatch = (text: string, key: string) => {
  const t = text.toLowerCase();
  return t === key || t.startsWith(`${key}-`);
};

/**
 * The table entry for a voice, or undefined when the table does not know it. A voice whose
 * language is given and is not Arabic is never looked up.
 */
export function findArabicVoice(v: VoiceLike): ArabicVoiceEntry | undefined {
  if (v.lang !== undefined && !v.lang.toLowerCase().startsWith('ar')) return undefined;
  const words = (v.name ?? '').trim().split(/[\s(]+/);
  const first = words[0].toLowerCase();
  return ARABIC_VOICES.find((e) =>
    e.vendor === 'apple' ? first === e.key.toLowerCase() : [v.id ?? '', ...words].some((w) => googleMatch(w, e.key)),
  );
}

/** Every voice in a list that the table knows, with its index in that list (the plugin speaks by index). */
export function matchArabicVoices<T extends VoiceLike>(list: readonly T[]): { index: number; voice: T; entry: ArabicVoiceEntry }[] {
  return list.flatMap((voice, index) => {
    const entry = findArabicVoice(voice);
    return entry ? [{ index, voice, entry }] : [];
  });
}

/** The voice with its gender filled from the table when the engine gave none. An engine's own answer is kept. */
export function withGender(v: PlatformVoice): PlatformVoice {
  if (v.gender) return v;
  const entry = findArabicVoice(v);
  return entry ? { ...v, gender: entry.gender } : v;
}
