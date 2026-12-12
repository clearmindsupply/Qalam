import { describe, expect, it } from 'vitest';
import { ARABIC_VOICES, findArabicVoice, matchArabicVoices, withGender } from './voices';

const gender = (v: Parameters<typeof findArabicVoice>[0]) => findArabicVoice(v)?.gender;

describe('the Arabic voice table', () => {
  it('has the four Apple and four Google voices with their genders', () => {
    expect(ARABIC_VOICES.map((e) => `${e.vendor} ${e.key} ${e.gender}`)).toEqual([
      'apple Majed male',
      'apple Tarik male',
      'apple Mariam female',
      'apple Laila female',
      'google ar-xa-x-arc female',
      'google ar-xa-x-arz female',
      'google ar-xa-x-ard male',
      'google ar-xa-x-are male',
    ]);
  });
});

describe('findArabicVoice', () => {
  it('finds Apple voices by name and returns the table entry', () => {
    expect(findArabicVoice({ name: 'Majed', lang: 'ar-001' })).toEqual({ vendor: 'apple', key: 'Majed', gender: 'male' });
    expect(gender({ name: 'Tarik', lang: 'ar-001' })).toBe('male');
    expect(gender({ name: 'Mariam', lang: 'ar-001' })).toBe('female');
    expect(gender({ name: 'laila', lang: 'ar-001' })).toBe('female');
  });

  it('matches an Apple name by its first word, so a quality word does not hide it', () => {
    expect(findArabicVoice({ name: 'Majed (Enhanced)', lang: 'ar-001' })).toEqual({ vendor: 'apple', key: 'Majed', gender: 'male' });
    expect(gender({ name: 'Majed (Premium)' })).toBe('male');
    expect(gender({ name: 'Laila(Enhanced)' })).toBe('female');
    expect(gender({ name: '  Mariam  ' })).toBe('female');
  });

  it('matches a localized quality word after the name', () => {
    expect(gender({ name: 'Majed (محسن)', lang: 'ar-001' })).toBe('male');
    expect(gender({ name: 'Laila (استثنائي)', lang: 'ar-001' })).toBe('female');
  });

  it('gives no gender to a name localized into Arabic script or spelled another way, the safe fallback', () => {
    expect(findArabicVoice({ name: 'ماجد', lang: 'ar-001' })).toBeUndefined();
    expect(findArabicVoice({ name: 'ليلى', lang: 'ar-001' })).toBeUndefined();
    expect(findArabicVoice({ name: 'Maged', lang: 'ar-001' })).toBeUndefined();
    expect(withGender({ id: 'x', name: 'ماجد', lang: 'ar-001' }).gender).toBeUndefined();
  });

  it('does not match an Apple name that is not the first word, or only starts the same', () => {
    expect(gender({ name: 'Microsoft Laila' })).toBeUndefined();
    expect(gender({ name: 'Majedi' })).toBeUndefined();
  });

  it('finds Google voices by id prefix, network or local', () => {
    expect(findArabicVoice({ id: 'ar-xa-x-arc-network', name: 'ar-xa-x-arc-network', lang: 'ar' })).toEqual({
      vendor: 'google',
      key: 'ar-xa-x-arc',
      gender: 'female',
    });
    expect(gender({ id: 'ar-xa-x-arc-local' })).toBe('female');
    expect(gender({ id: 'ar-xa-x-arz-network' })).toBe('female');
    expect(gender({ id: 'ar-xa-x-arz-local' })).toBe('female');
    expect(gender({ id: 'ar-xa-x-ard-network' })).toBe('male');
    expect(gender({ id: 'ar-xa-x-ard-local' })).toBe('male');
    expect(gender({ id: 'ar-xa-x-are-network' })).toBe('male');
    expect(gender({ id: 'ar-xa-x-are-local' })).toBe('male');
    expect(gender({ id: 'ar-xa-x-arc' })).toBe('female');
    expect(gender({ id: 'AR-XA-X-ARD-NETWORK' })).toBe('male');
  });

  it('finds a Google id at the end of the longer name Chrome shows', () => {
    expect(gender({ name: 'Android Speech Recognition and Synthesis from Google ar-xa-x-ard-network', lang: 'ar' })).toBe('male');
  });

  it('does not take a longer id for a known one', () => {
    expect(gender({ id: 'ar-xa-x-arcx-network' })).toBeUndefined();
    expect(gender({ id: 'ar-xa-x-arf-network' })).toBeUndefined();
  });

  it('answers undefined for an unknown voice, so the app falls back to its pitch shift', () => {
    expect(
      findArabicVoice({ id: 'uri:hamed', name: 'Microsoft Hamed Online (Natural) - Arabic (Saudi Arabia)', lang: 'ar-SA' }),
    ).toBeUndefined();
    expect(findArabicVoice({ name: 'Hoda' })).toBeUndefined();
    expect(findArabicVoice({})).toBeUndefined();
  });

  it('never looks up a voice in another language', () => {
    expect(findArabicVoice({ name: 'Laila', lang: 'en-US' })).toBeUndefined();
    expect(findArabicVoice({ id: 'ar-xa-x-arc-network', lang: 'fr-FR' })).toBeUndefined();
  });
});

describe('matchArabicVoices', () => {
  it("gives each known voice's index in the plugin's list, since the plugin speaks by index", () => {
    const list = [
      { id: 'en-us-x-sfg-local', name: 'en-us-x-sfg-local', lang: 'en-US' },
      { id: 'ar-xa-x-ard-local', name: 'ar-xa-x-ard-local', lang: 'ar' },
      { id: 'unknown', name: 'Unknown', lang: 'ar' },
      { id: 'ar-xa-x-arz-network', name: 'ar-xa-x-arz-network', lang: 'ar' },
    ];
    expect(matchArabicVoices(list).map((m) => [m.index, m.entry.key, m.entry.gender])).toEqual([
      [1, 'ar-xa-x-ard', 'male'],
      [3, 'ar-xa-x-arz', 'female'],
    ]);
    expect(matchArabicVoices(list)[0].voice).toBe(list[1]);
  });

  it('is empty for a list with no known voice', () => {
    expect(matchArabicVoices([{ name: 'Majedi', lang: 'ar-001' }])).toEqual([]);
    expect(matchArabicVoices([])).toEqual([]);
  });
});

describe('withGender', () => {
  it('fills the gender from the table', () => {
    expect(withGender({ id: 'com.example.Mariam', name: 'Mariam (Enhanced)', lang: 'ar-001' })).toEqual({
      id: 'com.example.Mariam',
      name: 'Mariam (Enhanced)',
      lang: 'ar-001',
      gender: 'female',
    });
  });

  it("keeps the engine's own answer", () => {
    const v = { id: 'x', name: 'Majed', lang: 'ar-001', gender: 'female' as const };
    expect(withGender(v)).toBe(v);
  });

  it('leaves an unknown voice as it is', () => {
    const v = { id: 'uri:hamed', name: 'Microsoft Hamed', lang: 'ar-SA' };
    expect(withGender(v)).toBe(v);
    expect('gender' in withGender(v)).toBe(false);
  });
});
