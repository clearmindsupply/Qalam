import type { Platform, PlatformFiles, PlatformLifecycle, PlatformSpeech, PlatformStore, PlatformVoice } from './types';

/**
 * The web implementation of the platform adapter: exactly what Qalam does in Edge today, moved
 * behind the interface in types.ts so a native shell can swap in its own pieces later.
 *
 * - store: localStorage, with the app's rule that a full or blocked store loses the value quietly
 * - speech: the speechSynthesis logic of src/audio/tts.ts (voice list by language prefix, a
 *   natural Saudi voice first for Arabic, silence rather than a wrong voice)
 * - files: a Blob and a download link to save, as Settings does; a hidden file input to open
 * - lifecycle: visibilitychange and pagehide, with pageshow for a page restored from the back-forward cache
 *
 * This is the implementation for a browser only. Inside the native apps speech will go through
 * the text-to-speech plugin instead (see PlatformSpeech in types.ts).
 *
 * Nothing imports this yet (ruling R-80): the screens and tts.ts keep their own code until each
 * area adopts the adapter.
 */

/** How long voices() waits for a browser that lists its voices late (Chrome and Edge fire voiceschanged). */
export const VOICE_WAIT_MS = 1000;
/** How long a download link's object URL is kept, as in Settings. */
export const REVOKE_AFTER_MS = 10_000;
/** Default speaking rate, as in tts.ts. */
export const DEFAULT_RATE = 0.9;

const hasSpeech = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

/** Every listed voice whose language starts with `lang`, case ignored (tts.ts voicesFor). */
function listed(lang: string): SpeechSynthesisVoice[] {
  if (!hasSpeech()) return [];
  const want = lang.toLowerCase();
  return speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith(want));
}

const isNatural = (v: SpeechSynthesisVoice) => /natural/i.test(v.name);
const isSaudi = (v: SpeechSynthesisVoice) => /ar-SA/i.test(v.lang);

/**
 * The voice to speak with: the one asked for, else the order tts.ts uses after the learner's
 * own choice (a natural Saudi voice for Arabic, any natural voice, an online voice, the first).
 */
function pick(lang: string, voiceId?: string): SpeechSynthesisVoice | null {
  const list = listed(lang);
  return (
    (voiceId ? list.find((v) => v.voiceURI === voiceId) : undefined) ??
    (lang === 'ar' ? list.find((v) => isNatural(v) && isSaudi(v)) : undefined) ??
    list.find(isNatural) ??
    list.find((v) => /online/i.test(v.name)) ??
    list[0] ??
    null
  );
}

/** Resolves once the browser lists any voice, or after `ms`, whichever is first. */
function voicesReady(ms: number): Promise<void> {
  return new Promise((resolve) => {
    if (speechSynthesis.getVoices().length) return resolve();
    const done = () => {
      clearTimeout(timer);
      speechSynthesis.removeEventListener('voiceschanged', done);
      resolve();
    };
    const timer = setTimeout(done, ms);
    speechSynthesis.addEventListener('voiceschanged', done);
  });
}

const toVoice = (v: SpeechSynthesisVoice): PlatformVoice => ({ id: v.voiceURI, name: v.name, lang: v.lang });

const store: PlatformStore = {
  get(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // storage full or blocked: the value is not kept, as everywhere in the app today
    }
  },
  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch {
      // storage blocked: nothing to remove
    }
  },
  async persist() {
    try {
      return (await navigator.storage?.persist?.()) === true;
    } catch {
      return false;
    }
  },
};

const speech: PlatformSpeech = {
  async voices(lang) {
    if (!hasSpeech()) return [];
    await voicesReady(VOICE_WAIT_MS);
    return listed(lang).map(toVoice);
  },

  speak(text, o) {
    return new Promise((resolve) => {
      if (!hasSpeech()) return resolve(false);
      const v = pick(o.lang, o.voiceId);
      // No voice for the language: stay silent rather than read it in a wrong voice. English
      // can still go to the browser's default voice, as in tts.ts.
      if (!v && o.lang !== 'en') return resolve(false);
      const u = new SpeechSynthesisUtterance(text);
      if (v) u.voice = v;
      u.lang = v?.lang ?? o.lang;
      u.rate = o.rate ?? DEFAULT_RATE;
      if (o.pitch !== undefined) u.pitch = o.pitch;
      let settled = false;
      const finish = (ok: boolean) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(ok);
      };
      // Some voices never fire end events; never wait longer than the line could take (tts.ts).
      const timer = setTimeout(() => finish(true), 2000 + text.length * 200);
      u.onend = () => finish(true);
      u.onerror = () => finish(false);
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    });
  },

  stop() {
    if (hasSpeech()) speechSynthesis.cancel();
  },

  // A voice for the language is listed. English with none listed would still reach the browser's
  // default voice through speak(), but canSpeak answers only whether a voice is listed.
  async canSpeak(lang) {
    return (await speech.voices(lang)).length > 0;
  },
};

const files: PlatformFiles = {
  async save(name, mime, text) {
    const url = URL.createObjectURL(new Blob([text], { type: mime }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), REVOKE_AFTER_MS);
    // A browser download gives no answer back; the file goes to the downloads folder.
    return 'saved';
  },

  open(accept) {
    return new Promise((resolve, reject) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = accept.join(',');
      input.hidden = true;
      let done = false;
      const finish = () => {
        done = true;
        input.remove();
      };
      input.addEventListener('change', () => {
        if (done) return;
        const f = input.files?.[0];
        finish();
        if (!f) return resolve(null);
        f.text().then((text) => resolve({ name: f.name, text }), reject);
      });
      // Fired when the picker is closed with nothing chosen (Chromium 113, Safari 16.4, Firefox 91).
      input.addEventListener('cancel', () => {
        if (done) return;
        finish();
        resolve(null);
      });
      document.body.appendChild(input);
      input.click();
    });
  },
};

const lifecycle: PlatformLifecycle = {
  onPause(cb) {
    let paused = false;
    const pause = () => {
      if (paused) return;
      paused = true;
      cb();
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') pause();
      else paused = false;
    };
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) paused = false;
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', pause);
    window.addEventListener('pageshow', onShow);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', pause);
      window.removeEventListener('pageshow', onShow);
    };
  },

  onResume(cb) {
    let paused = document.visibilityState === 'hidden';
    const resume = () => {
      if (!paused) return;
      paused = false;
      cb();
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') paused = true;
      else resume();
    };
    const onHide = () => {
      paused = true;
    };
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) resume();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onHide);
    window.addEventListener('pageshow', onShow);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onHide);
      window.removeEventListener('pageshow', onShow);
    };
  },
  // No onBack on the web: the browser's back button works on the browser's own history.
};

/** The web platform. Each call returns the same pieces; they hold no state between calls. */
export function createWebPlatform(): Platform {
  return { id: 'web', store, speech, files, lifecycle };
}
