import { useEffect, useState } from 'react';
import { getSettings } from '../core/settings';

/**
 * Text to speech through the browser. In Edge on Windows the Arabic "Online (Natural)"
 * voices show up here when the device is online; offline it falls back to any installed
 * Windows Arabic voice. Recorded audio per item can replace this later.
 */

export type VoiceGender = 'm' | 'f';

const supported = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

// First names used by Microsoft's Arabic voices, so conversations can use a man's and a woman's voice.
const FEMALE = /zariyah|salma|hoda|amina|fatima|laila|layla|mouna|noura|sana|rana|amany|iman|hala|reem|sara/i;
const MALE = /hamed|shakir|naayf|bassel|hamdan|jamal|omar|taim|ali\b|moaz|fahed|rami|saleh|hedi|ismael|laith/i;

export function voicesFor(lang: string): SpeechSynthesisVoice[] {
  if (!supported()) return [];
  return speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith(lang.toLowerCase()));
}

export function pickVoice(lang: string, gender?: VoiceGender): SpeechSynthesisVoice | null {
  const list = voicesFor(lang);
  const chosen = getSettings().voiceURI;
  const natural = (v: SpeechSynthesisVoice) => /natural/i.test(v.name);
  const saudi = (v: SpeechSynthesisVoice) => /ar-SA/i.test(v.lang);
  if (gender) {
    const g = gender === 'f' ? FEMALE : MALE;
    const byGender =
      list.find((v) => g.test(v.name) && natural(v) && saudi(v)) ??
      list.find((v) => g.test(v.name) && natural(v)) ??
      list.find((v) => g.test(v.name));
    if (byGender) return byGender;
  }
  return (
    list.find((v) => v.voiceURI === chosen) ??
    (lang === 'ar' ? list.find((v) => natural(v) && saudi(v)) : undefined) ??
    list.find(natural) ??
    list.find((v) => /online/i.test(v.name)) ??
    list[0] ??
    null
  );
}

export interface SpeakOptions {
  rate?: number;
  gender?: VoiceGender;
}

function utterance(text: string, lang: string, opts: SpeakOptions) {
  const v = pickVoice(lang, opts.gender);
  if (!v && lang !== 'en') return null;
  const u = new SpeechSynthesisUtterance(text);
  if (v) u.voice = v;
  u.lang = v?.lang ?? lang;
  u.rate = opts.rate ?? 0.9;
  // No voice of the right gender installed: shift pitch so two speakers still sound different.
  if (opts.gender && v && !(opts.gender === 'f' ? FEMALE : MALE).test(v.name)) u.pitch = opts.gender === 'f' ? 1.25 : 0.85;
  return u;
}

export function speak(text: string, lang = 'ar', opts: SpeakOptions = {}): boolean {
  if (!supported()) return false;
  const u = utterance(text, lang, opts);
  if (!u) return false;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
  return true;
}

/** Speak and resolve when finished, for playing a conversation line by line. */
export function speakAsync(text: string, lang = 'ar', opts: SpeakOptions = {}): Promise<boolean> {
  return new Promise((resolve) => {
    if (!supported()) return resolve(false);
    const u = utterance(text, lang, opts);
    if (!u) return resolve(false);
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(ok);
    };
    // Some voices never fire end events; never wait longer than the line could take.
    const timer = setTimeout(() => finish(true), 2000 + text.length * 200);
    u.onend = () => finish(true);
    u.onerror = () => finish(false);
    speechSynthesis.speak(u);
  });
}

/**
 * Speak now, cutting off anything playing as speak() does, and resolve when the line has finished, or
 * after the longest it could take (some voices never fire end events). Null when nothing can speak.
 */
export function speakToEnd(text: string, lang = 'ar', opts: SpeakOptions = {}): Promise<void> | null {
  if (!supported()) return null;
  const u = utterance(text, lang, opts);
  if (!u) return null;
  const done = new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, 2000 + text.length * 200);
    const end = () => {
      clearTimeout(timer);
      resolve();
    };
    u.onend = end;
    u.onerror = end;
  });
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
  return done;
}

export function stopSpeaking() {
  if (supported()) speechSynthesis.cancel();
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
