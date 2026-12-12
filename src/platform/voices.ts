import type { PlatformVoice } from './types';

/**
 * Who speaks with each Arabic voice, for engines that do not say. The text-to-speech plugin the
 * native apps will use returns a voice's name, language and id but no gender, so conversations
 * need this table to give the man's and the woman's lines different voices (TO-35 findings 04).
 * The native adapters use it later; src/audio/tts.ts keeps its own lists of Microsoft names.
 *
 * Source: the Arabic voice data of @readium/speech 0.27.0.
 */
export type VoiceGender = NonNullable<PlatformVoice['gender']>;

/** Apple's Arabic voices (language ar-001), by name. Majed is preloaded; the others are downloads. */
export const APPLE_ARABIC: Readonly<Record<string, VoiceGender>> = {
  majed: 'male',
  tarik: 'male',
  mariam: 'female',
  laila: 'female',
};

/** Google's Arabic voices on Android, by voice id without the -network or -local ending. */
export const GOOGLE_ARABIC: Readonly<Record<string, VoiceGender>> = {
  'ar-xa-x-arc': 'female',
  'ar-xa-x-arz': 'female',
  'ar-xa-x-ard': 'male',
  'ar-xa-x-are': 'male',
};

const APPLE_WORD = new RegExp(`\\b(${Object.keys(APPLE_ARABIC).join('|')})\\b`, 'i');
const GOOGLE_ID = new RegExp(`\\b(${Object.keys(GOOGLE_ARABIC).join('|')})(?![a-z])`, 'i');

/**
 * The gender of an Arabic voice found in the table by its name or id, or undefined. Google ids
 * match inside longer names too ("Android Speech Recognition and Synthesis from Google
 * ar-xa-x-arc-network"), and Apple names match as whole words ("Majed (Enhanced)"). A voice whose
 * language is given and is not Arabic is never looked up.
 */
export function arabicVoiceGender(v: { id?: string; name?: string; lang?: string }): VoiceGender | undefined {
  if (v.lang !== undefined && !v.lang.toLowerCase().startsWith('ar')) return undefined;
  for (const text of [v.id, v.name]) {
    if (!text) continue;
    const g = GOOGLE_ID.exec(text);
    if (g) return GOOGLE_ARABIC[g[1].toLowerCase()];
    const a = APPLE_WORD.exec(text);
    if (a) return APPLE_ARABIC[a[1].toLowerCase()];
  }
  return undefined;
}

/** The voice with its gender filled from the table when the engine gave none. An engine's own answer is kept. */
export function withGender(v: PlatformVoice): PlatformVoice {
  if (v.gender) return v;
  const gender = arabicVoiceGender(v);
  return gender ? { ...v, gender } : v;
}
