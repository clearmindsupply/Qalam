import { describe, expect, it } from 'vitest';
import { APPLE_ARABIC, arabicVoiceGender, GOOGLE_ARABIC, withGender } from './voices';

describe('arabicVoiceGender', () => {
  it('knows the four Apple Arabic voices by name', () => {
    expect(arabicVoiceGender({ name: 'Majed', lang: 'ar-001' })).toBe('male');
    expect(arabicVoiceGender({ name: 'Tarik', lang: 'ar-001' })).toBe('male');
    expect(arabicVoiceGender({ name: 'Mariam', lang: 'ar-001' })).toBe('female');
    expect(arabicVoiceGender({ name: 'Laila', lang: 'ar-001' })).toBe('female');
    expect(Object.keys(APPLE_ARABIC)).toHaveLength(4);
  });

  it('matches Apple names as whole words, whatever the case or a quality suffix', () => {
    expect(arabicVoiceGender({ name: 'Majed (Enhanced)' })).toBe('male');
    expect(arabicVoiceGender({ name: 'LAILA' })).toBe('female');
    expect(arabicVoiceGender({ name: 'Majedi' })).toBeUndefined();
    expect(arabicVoiceGender({ name: 'Mariama' })).toBeUndefined();
  });

  it('knows the four Google Arabic voices by id, network or local', () => {
    expect(arabicVoiceGender({ id: 'ar-xa-x-arc-network' })).toBe('female');
    expect(arabicVoiceGender({ id: 'ar-xa-x-arz-local' })).toBe('female');
    expect(arabicVoiceGender({ id: 'ar-xa-x-ard-network' })).toBe('male');
    expect(arabicVoiceGender({ id: 'ar-xa-x-are-local' })).toBe('male');
    expect(arabicVoiceGender({ id: 'AR-XA-X-ARC-NETWORK' })).toBe('female');
    expect(Object.keys(GOOGLE_ARABIC)).toHaveLength(4);
  });

  it('finds a Google id inside the longer name Chrome shows', () => {
    expect(arabicVoiceGender({ name: 'Android Speech Recognition and Synthesis from Google ar-xa-x-ard-network', lang: 'ar' })).toBe(
      'male',
    );
  });

  it('does not take a longer id for a known one', () => {
    expect(arabicVoiceGender({ id: 'ar-xa-x-arcx-network' })).toBeUndefined();
    expect(arabicVoiceGender({ id: 'ar-xa-x-arf-network' })).toBeUndefined();
  });

  it('answers undefined for voices it does not know or that are not Arabic', () => {
    expect(arabicVoiceGender({ name: 'Microsoft Hamed Online (Natural) - Arabic (Saudi Arabia)', lang: 'ar-SA' })).toBeUndefined();
    expect(arabicVoiceGender({ name: 'Laila', lang: 'en-US' })).toBeUndefined();
    expect(arabicVoiceGender({})).toBeUndefined();
  });

  it('reads the id before the name', () => {
    expect(arabicVoiceGender({ id: 'ar-xa-x-ard-network', name: 'Laila' })).toBe('male');
  });
});

describe('withGender', () => {
  it('fills the gender from the table', () => {
    expect(withGender({ id: 'com.example.Mariam', name: 'Mariam', lang: 'ar-001' })).toEqual({
      id: 'com.example.Mariam',
      name: 'Mariam',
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
