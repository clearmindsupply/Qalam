import { describe, expect, it } from 'vitest';
import { LETTER_NAMES_AR, speechFor } from './speech';

describe('speechFor', () => {
  it('reads a single letter by its name', () => {
    expect(speechFor('ب')).toEqual({ text: 'بَاء', lang: 'ar' });
    expect(speechFor('ث')).toEqual({ text: 'ثَاء', lang: 'ar' });
  });

  it('reads a letter with a vowel mark by its name too', () => {
    expect(speechFor('بَ')?.text).toBe('بَاء');
  });

  it('has a name for all 28 letters plus hamza, tāʾ marbūṭa and alif maqṣūra', () => {
    const letters = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('');
    for (const l of [...letters, 'ء', 'ة', 'ى']) expect(LETTER_NAMES_AR[l], l).toBeTruthy();
  });

  it('reads known words and sentences from their vowelled form', () => {
    expect(speechFor('كتاب')?.text).toBe('كِتَاب');
    expect(speechFor('هذا كتاب كبير')?.text).toBe('هٰذَا كِتَابٌ كَبِيرٌ');
  });

  it('prefers a supplied vowelled form', () => {
    expect(speechFor('بيت', 'بَيْتٌ')?.text).toBe('بَيْتٌ');
  });

  it('ignores a supplied form that has no vowel marks', () => {
    expect(speechFor('باب', 'باب')?.text).toBe('بَاب');
  });

  it('falls back to the text itself for unknown words', () => {
    expect(speechFor('مدرسة')).toEqual({ text: 'مدرسة', lang: 'ar' });
  });

  it('speaks English words in English', () => {
    expect(speechFor('book')).toEqual({ text: 'book', lang: 'en' });
    expect(speechFor('a')).toEqual({ text: 'a', lang: 'en' });
  });

  it('does not speak transliteration or empty text', () => {
    expect(speechFor('th')).toBeNull();
    expect(speechFor('kh')).toBeNull();
    expect(speechFor('b')).toBeNull();
    expect(speechFor('   ')).toBeNull();
  });
});
