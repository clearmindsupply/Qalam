import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS, updateSettings } from '../core/settings';
import { afterClosing, holdOpenings, LETTER_NAMES_AR, RELEASE_MS, sayChoice, speechFor } from './speech';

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

describe('sayChoice says whether it spoke (MER-02-flow 8.1: the chime plays only when the word was not spoken)', () => {
  const spoken: string[] = [];
  const install = (voices: { lang: string; name: string; voiceURI: string }[]) => {
    spoken.length = 0;
    (globalThis as Record<string, unknown>).SpeechSynthesisUtterance = class {
      lang = '';
      voice: unknown = null;
      rate = 1;
      pitch = 1;
      constructor(public text: string) {}
    };
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: { getVoices: () => voices, speak: (u: { text: string }) => spoken.push(u.text), cancel() {}, addEventListener() {} },
    });
  };
  afterEach(() => updateSettings({ ...DEFAULT_SETTINGS }));

  it('true when an Arabic voice speaks the word', () => {
    install([{ lang: 'ar-EG', name: 'Salma', voiceURI: 'salma' }]);
    expect(sayChoice('كتاب')).toBe(true);
    expect(spoken).toEqual(['كِتَاب']);
  });

  it('false with the setting off, or with no Arabic voice', () => {
    install([{ lang: 'ar-EG', name: 'Salma', voiceURI: 'salma' }]);
    updateSettings({ speakTiles: false });
    expect(sayChoice('كتاب')).toBe(false);
    updateSettings({ speakTiles: true });
    install([{ lang: 'en-US', name: 'Aria', voiceURI: 'aria' }]);
    expect(sayChoice('كتاب')).toBe(false);
    expect(spoken).toEqual([]);
  });
});

/**
 * Cold run TO-51 item 6 (TO-52 E): an item that opened under a badge, level or goal page played its
 * opening audio there, unseen, and never again. Opening audio now waits for the page to close.
 */
describe('opening audio waits for a page over the app', () => {
  afterEach(() => {
    holdOpenings(false);
    vi.useRealTimers();
  });

  it('plays on time with no page open', () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    afterClosing(fn, 350);
    vi.advanceTimersByTime(349);
    expect(fn).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('waits while a page is open, then plays once, shortly after it closes', () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    holdOpenings(true);
    afterClosing(fn, 350);
    vi.advanceTimersByTime(10_000);
    expect(fn).not.toHaveBeenCalled();
    holdOpenings(false);
    vi.advanceTimersByTime(RELEASE_MS - 1);
    expect(fn).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(fn).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(10_000);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('an item left while the page is open never plays', () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    holdOpenings(true);
    const cancel = afterClosing(fn, 350);
    vi.advanceTimersByTime(400);
    cancel();
    holdOpenings(false);
    vi.advanceTimersByTime(RELEASE_MS + 10);
    expect(fn).not.toHaveBeenCalled();
  });

  it('a second page opening before the first one is let go holds it again', () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    holdOpenings(true);
    afterClosing(fn, 350);
    vi.advanceTimersByTime(400);
    holdOpenings(false);
    holdOpenings(true);
    vi.advanceTimersByTime(RELEASE_MS + 10);
    expect(fn).not.toHaveBeenCalled();
    holdOpenings(false);
    vi.advanceTimersByTime(RELEASE_MS);
    expect(fn).toHaveBeenCalledTimes(1);
  });
});
