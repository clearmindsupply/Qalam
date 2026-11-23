import { useEffect, useState } from 'react';
import { getSettings } from '../core/settings';

/**
 * Text to speech through the browser. In Edge on Windows the Arabic "Online (Natural)"
 * voices show up here when the device is online; offline it falls back to any installed
 * Windows Arabic voice. Recorded audio per item can replace this later.
 */

const supported = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

export function voicesFor(lang: string): SpeechSynthesisVoice[] {
  if (!supported()) return [];
  return speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith(lang.toLowerCase()));
}

export function pickVoice(lang: string): SpeechSynthesisVoice | null {
  const list = voicesFor(lang);
  const chosen = getSettings().voiceURI;
  return (
    list.find((v) => v.voiceURI === chosen) ??
    (lang === 'ar' ? list.find((v) => /natural/i.test(v.name) && /ar-SA/i.test(v.lang)) : undefined) ??
    list.find((v) => /natural/i.test(v.name)) ??
    list.find((v) => /online/i.test(v.name)) ??
    list[0] ??
    null
  );
}

export function speak(text: string, lang = 'ar'): boolean {
  if (!supported()) return false;
  const v = pickVoice(lang);
  if (!v && lang !== 'en') return false;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  if (v) u.voice = v;
  u.lang = v?.lang ?? lang;
  u.rate = 0.9;
  speechSynthesis.speak(u);
  return true;
}

export function useVoices(lang: string) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() => voicesFor(lang));
  useEffect(() => {
    if (!supported()) return;
    const update = () => setVoices(voicesFor(lang));
    update();
    speechSynthesis.addEventListener('voiceschanged', update);
    return () => speechSynthesis.removeEventListener('voiceschanged', update);
  }, [lang]);
  return voices;
}
