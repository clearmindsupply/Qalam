import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS, updateSettings } from '../core/settings';
import { pickVoice, speak, speakAsync, stopSpeaking, useVoices, voicesFor } from './tts';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/**
 * Text to speech with a stubbed speechSynthesis (jsdom has none): which installed voice is chosen
 * for a language, a speaker's gender and the voice set in Settings, and how lines are handed to it.
 */

const voice = (name: string, lang: string, voiceURI = name) => ({ name, lang, voiceURI }) as SpeechSynthesisVoice;

/** Voices as Edge on Windows lists them, online and offline. */
const HODA = voice('Microsoft Hoda - Arabic (Egypt)', 'ar-EG');
const NAAYF = voice('Microsoft Naayf - Arabic (Saudi Arabia)', 'ar-SA');
const ZARIYAH = voice('Microsoft Zariyah Online (Natural) - Arabic (Saudi Arabia)', 'ar-SA');
const HAMED = voice('Microsoft Hamed Online (Natural) - Arabic (Saudi Arabia)', 'ar-SA');
const SALMA = voice('Microsoft Salma Online (Natural) - Arabic (Egypt)', 'ar-EG');
const SHAKIR = voice('Microsoft Shakir Online (Natural) - Arabic (Egypt)', 'ar-EG');
const ARIA = voice('Microsoft Aria Online (Natural) - English (United States)', 'en-US');
const DAVID = voice('Microsoft David - English (United States)', 'en-US');

class FakeUtterance {
  voice: SpeechSynthesisVoice | null = null;
  lang = '';
  rate = 1;
  pitch = 1;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor(public text: string) {}
}

let voices: SpeechSynthesisVoice[] = [];
const synth = Object.assign(new EventTarget(), {
  getVoices: () => voices,
  speak: vi.fn(),
  cancel: vi.fn(),
});
const spoken = () => synth.speak.mock.calls.map(([u]) => u as FakeUtterance);

beforeEach(() => {
  voices = [];
  synth.speak.mockReset();
  synth.cancel.mockReset();
  vi.stubGlobal('speechSynthesis', synth);
  vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);
  updateSettings({ ...DEFAULT_SETTINGS });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  updateSettings({ ...DEFAULT_SETTINGS });
});

describe('choosing a voice', () => {
  it('lists the voices of a language by its prefix, in any case', () => {
    voices = [HODA, ARIA, NAAYF, DAVID];
    expect(voicesFor('ar')).toEqual([HODA, NAAYF]);
    expect(voicesFor('AR-sa')).toEqual([NAAYF]);
    expect(voicesFor('fr')).toEqual([]);
  });

  it('prefers the voice set in Settings, then a natural Saudi voice for Arabic, then any natural one, an online one, the first one', () => {
    voices = [HODA, NAAYF, SALMA, ZARIYAH];
    updateSettings({ voiceURI: NAAYF.voiceURI });
    expect(pickVoice('ar')).toBe(NAAYF);
    updateSettings({ voiceURI: 'a voice this device does not have' });
    expect(pickVoice('ar')).toBe(ZARIYAH);
    voices = [HODA, NAAYF, SALMA];
    expect(pickVoice('ar')).toBe(SALMA);
    voices = [HODA, voice('Arabic Online', 'ar-EG')];
    expect(pickVoice('ar')).toBe(voices[1]);
    voices = [HODA, NAAYF];
    expect(pickVoice('ar')).toBe(HODA);
    voices = [ARIA];
    expect(pickVoice('ar')).toBeNull();
  });

  it("finds a man's or a woman's voice for a speaker, natural and Saudi first", () => {
    voices = [HODA, NAAYF, SALMA, SHAKIR, ZARIYAH, HAMED];
    expect(pickVoice('ar', 'f')).toBe(ZARIYAH);
    expect(pickVoice('ar', 'm')).toBe(HAMED);
    voices = [HODA, NAAYF, SALMA, SHAKIR];
    expect(pickVoice('ar', 'f')).toBe(SALMA);
    expect(pickVoice('ar', 'm')).toBe(SHAKIR);
    voices = [HODA, NAAYF];
    expect(pickVoice('ar', 'f')).toBe(HODA);
    expect(pickVoice('ar', 'm')).toBe(NAAYF);
    // No voice of that gender: the usual choice.
    voices = [HODA, SALMA];
    expect(pickVoice('ar', 'm')).toBe(SALMA);
  });

  it('finds nothing without speech synthesis', () => {
    vi.unstubAllGlobals();
    expect(voicesFor('ar')).toEqual([]);
    expect(speak('بيت')).toBe(false);
  });
});

describe('speaking', () => {
  it('stops what is playing, then speaks with the chosen voice at 0.9 speed', () => {
    voices = [HODA, ZARIYAH];
    expect(speak('بَيْت')).toBe(true);
    expect(synth.cancel).toHaveBeenCalledTimes(1);
    const [u] = spoken();
    expect(u).toMatchObject({ text: 'بَيْت', voice: ZARIYAH, lang: 'ar-SA', rate: 0.9, pitch: 1 });
    speak('بَيْت', 'ar', { rate: 0.6 });
    expect(spoken()[1].rate).toBe(0.6);
  });

  it('says nothing in Arabic without an Arabic voice, but English falls back to the default voice', () => {
    voices = [ARIA];
    expect(speak('بيت')).toBe(false);
    voices = [];
    expect(speak('house', 'en')).toBe(true);
    expect(spoken()[0]).toMatchObject({ text: 'house', voice: null, lang: 'en' });
  });

  it("shifts the pitch when no voice of the speaker's gender is installed, so two speakers still differ", () => {
    voices = [HODA];
    speak('مَرْحَبًا', 'ar', { gender: 'm' });
    speak('أَهْلًا', 'ar', { gender: 'f' });
    voices = [SALMA];
    speak('أَهْلًا', 'ar', { gender: 'f' });
    expect(spoken().map((u) => u.pitch)).toEqual([0.85, 1, 1]);
    voices = [NAAYF];
    speak('أَهْلًا', 'ar', { gender: 'f' });
    expect(spoken()[3].pitch).toBe(1.25);
  });

  it('plays a conversation line by line: resolves at the end, on an error, or when a voice never ends', async () => {
    vi.useFakeTimers();
    voices = [HODA];
    const ended = speakAsync('أَهْلًا');
    spoken()[0].onend?.();
    await expect(ended).resolves.toBe(true);
    const failed = speakAsync('أَهْلًا');
    spoken()[1].onerror?.();
    await expect(failed).resolves.toBe(false);
    // Never longer than the line could take: 2 s plus 0.2 s a character.
    const stuck = speakAsync('أَهْلًا');
    let done: boolean | undefined;
    void stuck.then((v) => (done = v));
    await vi.advanceTimersByTimeAsync(2000 + 'أَهْلًا'.length * 200 - 1);
    expect(done).toBeUndefined();
    await vi.advanceTimersByTimeAsync(1);
    expect(done).toBe(true);
    // An end event after the time is up changes nothing.
    spoken()[2].onend?.();
    expect(synth.cancel).not.toHaveBeenCalled();
    voices = [];
    await expect(speakAsync('أَهْلًا')).resolves.toBe(false);
  });

  it('stops speaking on request', () => {
    stopSpeaking();
    expect(synth.cancel).toHaveBeenCalledTimes(1);
  });
});

it("useVoices follows the browser's voice list and stops listening on unmount", () => {
  const shown: string[][] = [];
  function List() {
    shown.push(useVoices('ar').map((v) => v.name));
    return null;
  }
  voices = [HODA];
  const root = createRoot(document.createElement('div'));
  act(() => root.render(createElement(List)));
  expect(shown.at(-1)).toEqual([HODA.name]);
  voices = [HODA, ZARIYAH, ARIA];
  act(() => void synth.dispatchEvent(new Event('voiceschanged')));
  expect(shown.at(-1)).toEqual([HODA.name, ZARIYAH.name]);
  act(() => root.unmount());
  const renders = shown.length;
  voices = [];
  synth.dispatchEvent(new Event('voiceschanged'));
  expect(shown).toHaveLength(renders);
});
