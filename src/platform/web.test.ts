import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createWebPlatform, DEFAULT_RATE, REVOKE_AFTER_MS, VOICE_WAIT_MS } from './web';

const web = createWebPlatform();

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

describe('web platform', () => {
  it('is the web platform, with no back button handler', () => {
    expect(web.id).toBe('web');
    expect(web.lifecycle.onBack).toBeUndefined();
    expect(web.speech.offerInstall).toBeUndefined();
  });
});

describe('store', () => {
  beforeEach(() => localStorage.clear());

  it('reads, writes and removes through localStorage', () => {
    expect(web.store.get('qalam-test')).toBeNull();
    web.store.set('qalam-test', '{"a":1}');
    expect(localStorage.getItem('qalam-test')).toBe('{"a":1}');
    expect(web.store.get('qalam-test')).toBe('{"a":1}');
    web.store.remove('qalam-test');
    expect(localStorage.getItem('qalam-test')).toBeNull();
    expect(web.store.get('qalam-test')).toBeNull();
  });

  it('never throws when storage is blocked or full', () => {
    const blocked = () => {
      throw new DOMException('blocked', 'SecurityError');
    };
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(blocked);
    expect(web.store.get('k')).toBeNull();
    expect(() => web.store.set('k', 'v')).not.toThrow();
    expect(() => web.store.remove('k')).not.toThrow();
  });

  describe('persist', () => {
    const setStorage = (value: unknown) => Object.defineProperty(navigator, 'storage', { value, configurable: true });
    afterEach(() => {
      delete (navigator as { storage?: unknown }).storage;
    });

    it('asks navigator.storage.persist() and passes on its answer', async () => {
      const persist = vi.fn().mockResolvedValue(true);
      setStorage({ persist });
      expect(await web.store.persist()).toBe(true);
      expect(persist).toHaveBeenCalledOnce();
      setStorage({ persist: vi.fn().mockResolvedValue(false) });
      expect(await web.store.persist()).toBe(false);
    });

    it('answers false when the browser has no storage manager or refuses', async () => {
      setStorage(undefined);
      expect(await web.store.persist()).toBe(false);
      setStorage({});
      expect(await web.store.persist()).toBe(false);
      setStorage({ persist: vi.fn().mockRejectedValue(new Error('not allowed from file:')) });
      expect(await web.store.persist()).toBe(false);
    });
  });
});

/** A stand-in for SpeechSynthesisUtterance that records what it was given. */
class FakeUtterance {
  voice: SpeechSynthesisVoice | null = null;
  lang = '';
  rate = 1;
  pitch = 1;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor(public text: string) {}
}

/** A stand-in for window.speechSynthesis. cancel() fails the line being spoken, as browsers do. */
class FakeSynth extends EventTarget {
  list: SpeechSynthesisVoice[] = [];
  spoken: FakeUtterance[] = [];
  cancels = 0;
  private current: FakeUtterance | null = null;
  getVoices() {
    return this.list;
  }
  speak(u: FakeUtterance) {
    this.spoken.push(u);
    this.current = u;
  }
  cancel() {
    this.cancels++;
    const u = this.current;
    this.current = null;
    u?.onerror?.();
  }
  /** Finishes the line being spoken. */
  end() {
    const u = this.current;
    this.current = null;
    u?.onend?.();
  }
}

const voice = (name: string, lang: string) =>
  ({ name, lang, voiceURI: `uri:${name}`, default: false, localService: true }) as SpeechSynthesisVoice;

const HAMED = voice('Microsoft Hamed Online (Natural) - Arabic (Saudi Arabia)', 'ar-SA');
const SALMA = voice('Microsoft Salma Online (Natural) - Arabic (Egypt)', 'AR-eg');
const NAAYF = voice('Microsoft Naayf - Arabic (Saudi Arabia)', 'ar-SA');
const ARIA = voice('Microsoft Aria Online (Natural) - English (United States)', 'en-US');
const DAVID = voice('Microsoft David - English (United States)', 'en-US');
const DENISE = voice('Microsoft Denise Online (Natural) - French (France)', 'fr-FR');

describe('speech', () => {
  let synth: FakeSynth;
  beforeEach(() => {
    synth = new FakeSynth();
    vi.stubGlobal('speechSynthesis', synth);
    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);
  });

  describe('voices', () => {
    it('lists only voices whose language starts with the one asked for, case ignored', async () => {
      synth.list = [HAMED, ARIA, SALMA, DENISE, NAAYF];
      const ar = await web.speech.voices('ar');
      expect(ar.map((v) => v.lang)).toEqual(['ar-SA', 'AR-eg', 'ar-SA']);
      expect(ar[0]).toEqual({ id: HAMED.voiceURI, name: HAMED.name, lang: 'ar-SA' });
      expect((await web.speech.voices('AR')).length).toBe(3);
      expect((await web.speech.voices('ar-sa')).map((v) => v.id)).toEqual([HAMED.voiceURI, NAAYF.voiceURI]);
      expect(await web.speech.voices('de')).toEqual([]);
    });

    it('reports no gender, since the Web Speech API has none', async () => {
      synth.list = [HAMED, SALMA];
      for (const v of await web.speech.voices('ar')) expect(v.gender).toBeUndefined();
    });

    it('waits for a browser that lists its voices late', async () => {
      const pending = web.speech.voices('ar');
      synth.list = [HAMED];
      synth.dispatchEvent(new Event('voiceschanged'));
      expect((await pending).map((v) => v.id)).toEqual([HAMED.voiceURI]);
    });

    it('gives up waiting after a second and answers with what is listed', async () => {
      vi.useFakeTimers();
      const pending = web.speech.voices('ar');
      await vi.advanceTimersByTimeAsync(VOICE_WAIT_MS);
      expect(await pending).toEqual([]);
    });
  });

  describe('speak', () => {
    it('speaks with the voice asked for, stopping anything already speaking first', async () => {
      synth.list = [HAMED, SALMA];
      const done = web.speech.speak('كِتَاب', { lang: 'ar', voiceId: SALMA.voiceURI, rate: 0.7, pitch: 1.25 });
      expect(synth.cancels).toBe(1);
      const u = synth.spoken[0];
      expect(u.text).toBe('كِتَاب');
      expect(u.voice).toBe(SALMA);
      expect(u.lang).toBe('AR-eg');
      expect(u.rate).toBe(0.7);
      expect(u.pitch).toBe(1.25);
      synth.end();
      expect(await done).toBe(true);
    });

    it('uses the default rate and leaves the pitch alone when not given', async () => {
      synth.list = [HAMED];
      const done = web.speech.speak('بَاب', { lang: 'ar' });
      expect(synth.spoken[0].rate).toBe(DEFAULT_RATE);
      expect(synth.spoken[0].pitch).toBe(1);
      synth.end();
      await done;
    });

    it('picks a natural Saudi voice for Arabic when no voice is asked for, as tts.ts does', () => {
      const plainEgypt = voice('Microsoft Shakir - Arabic (Egypt)', 'ar-EG');
      synth.list = [plainEgypt, SALMA, NAAYF, HAMED];
      void web.speech.speak('بَاب', { lang: 'ar' });
      expect(synth.spoken[0].voice).toBe(HAMED);
    });

    it('falls back to any natural voice, then an online voice, then the first listed', () => {
      const online = voice('Some Online voice', 'ar-EG');
      const first = voice('First', 'ar-EG');
      synth.list = [first, online, SALMA];
      void web.speech.speak('a', { lang: 'ar' });
      expect(synth.spoken[0].voice).toBe(SALMA);
      synth.list = [first, online];
      void web.speech.speak('a', { lang: 'ar' });
      expect(synth.spoken[1].voice).toBe(online);
      synth.list = [first];
      void web.speech.speak('a', { lang: 'ar' });
      expect(synth.spoken[2].voice).toBe(first);
      synth.list = [DAVID, ARIA];
      void web.speech.speak('book', { lang: 'en' });
      expect(synth.spoken[3].voice).toBe(ARIA);
    });

    it('falls back to the usual order when the voice asked for is gone', () => {
      synth.list = [NAAYF, HAMED];
      void web.speech.speak('بَاب', { lang: 'ar', voiceId: 'uri:uninstalled' });
      expect(synth.spoken[0].voice).toBe(HAMED);
    });

    it('stays silent when there is no voice for the language', async () => {
      synth.list = [ARIA, DENISE];
      expect(await web.speech.speak('بَاب', { lang: 'ar' })).toBe(false);
      expect(synth.spoken).toEqual([]);
      expect(synth.cancels).toBe(0);
    });

    it('still speaks English with no English voice listed, through the browser default', async () => {
      synth.list = [HAMED];
      const done = web.speech.speak('book', { lang: 'en' });
      expect(synth.spoken[0].voice).toBeNull();
      expect(synth.spoken[0].lang).toBe('en');
      synth.end();
      expect(await done).toBe(true);
    });

    it('answers false when the voice fails', async () => {
      synth.list = [HAMED];
      const done = web.speech.speak('بَاب', { lang: 'ar' });
      synth.spoken[0].onerror?.();
      expect(await done).toBe(false);
    });

    it('answers false for a line cut off by the next one', async () => {
      synth.list = [HAMED];
      const first = web.speech.speak('بَاب', { lang: 'ar' });
      const second = web.speech.speak('بَيْت', { lang: 'ar' });
      expect(await first).toBe(false);
      synth.end();
      expect(await second).toBe(true);
    });

    it('does not wait forever for a voice that never says it finished', async () => {
      vi.useFakeTimers();
      synth.list = [HAMED];
      let result: boolean | undefined;
      void web.speech.speak('بَاب', { lang: 'ar' }).then((ok) => (result = ok));
      await vi.advanceTimersByTimeAsync(2000 + 4 * 200 - 1);
      expect(result).toBeUndefined();
      await vi.advanceTimersByTimeAsync(1);
      expect(result).toBe(true);
    });
  });

  it('stop() stops speaking', async () => {
    synth.list = [HAMED];
    const done = web.speech.speak('بَاب', { lang: 'ar' });
    web.speech.stop();
    expect(synth.cancels).toBe(2);
    expect(await done).toBe(false);
  });

  describe('canSpeak', () => {
    it('is true when a voice for the language is listed, by the same filter as voices()', async () => {
      synth.list = [HAMED, DENISE];
      expect(await web.speech.canSpeak('ar')).toBe(true);
      expect(await web.speech.canSpeak('AR')).toBe(true);
      expect(await web.speech.canSpeak('fr')).toBe(true);
    });

    it('is false when no voice for the language is listed, where Arabic speech goes silent today', async () => {
      synth.list = [ARIA, DENISE];
      expect(await web.speech.canSpeak('ar')).toBe(false);
      synth.list = [HAMED];
      expect(await web.speech.canSpeak('de')).toBe(false);
      // English would still reach the browser's default voice, but no English voice is listed.
      expect(await web.speech.canSpeak('en')).toBe(false);
    });

    it('is false when the browser lists no voices at all', async () => {
      vi.useFakeTimers();
      synth.list = [];
      let ar: boolean | undefined;
      void web.speech.canSpeak('ar').then((ok) => (ar = ok));
      await vi.advanceTimersByTimeAsync(VOICE_WAIT_MS);
      expect(ar).toBe(false);
    });
  });
});

describe('speech without speechSynthesis', () => {
  it('lists nothing, speaks nothing and can stop safely', async () => {
    expect('speechSynthesis' in window).toBe(false);
    expect(await web.speech.voices('ar')).toEqual([]);
    expect(await web.speech.speak('بَاب', { lang: 'ar' })).toBe(false);
    expect(await web.speech.speak('book', { lang: 'en' })).toBe(false);
    expect(await web.speech.canSpeak('en')).toBe(false);
    expect(() => web.speech.stop()).not.toThrow();
  });
});

/** Blob contents as text. jsdom's Blob has no text(), so this goes through FileReader. */
function readBlob(b: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = () => reject(r.error);
    r.readAsText(b);
  });
}

describe('files', () => {
  describe('save', () => {
    let created: Blob[];
    let revoked: string[];
    beforeEach(() => {
      created = [];
      revoked = [];
      Object.defineProperty(URL, 'createObjectURL', {
        configurable: true,
        value: (b: Blob) => {
          created.push(b);
          return 'blob:qalam/1';
        },
      });
      Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: (u: string) => revoked.push(u) });
    });
    afterEach(() => {
      delete (URL as { createObjectURL?: unknown }).createObjectURL;
      delete (URL as { revokeObjectURL?: unknown }).revokeObjectURL;
    });

    it('downloads the text through a link, as Settings does, and frees the URL later', async () => {
      vi.useFakeTimers();
      const clicks: { href: string; download: string; inPage: boolean }[] = [];
      vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
        clicks.push({ href: this.href, download: this.download, inPage: document.body.contains(this) });
      });
      const text = '{\n  "format": "qalam-progress"\n}\n';
      expect(await web.files.save('qalam-progress-2026-12-12.json', 'application/json', text)).toBe('saved');
      expect(clicks).toEqual([{ href: 'blob:qalam/1', download: 'qalam-progress-2026-12-12.json', inPage: true }]);
      expect(document.querySelector('a')).toBeNull();
      expect(created).toHaveLength(1);
      expect(created[0].type).toBe('application/json');
      vi.advanceTimersByTime(REVOKE_AFTER_MS - 1);
      expect(revoked).toEqual([]);
      vi.advanceTimersByTime(1);
      expect(revoked).toEqual(['blob:qalam/1']);
      // jsdom's FileReader runs on real timers.
      vi.useRealTimers();
      expect(await readBlob(created[0])).toBe(text);
    });
  });

  describe('open', () => {
    /** Starts open() and returns the hidden input it clicked. */
    function start(accept: string[]) {
      const click = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => {});
      const result = web.files.open(accept);
      expect(click).toHaveBeenCalledOnce();
      return { input: click.mock.contexts[0] as HTMLInputElement, result };
    }

    /** Sets the input's chosen files and fires change, as the browser does after a pick. */
    function choose(input: HTMLInputElement, files: File[]) {
      Object.defineProperty(input, 'files', { configurable: true, value: files });
      input.dispatchEvent(new Event('change'));
    }

    /** A File whose text() resolves, which jsdom's File lacks. */
    const file = (name: string, text: string) =>
      Object.assign(new File([text], name, { type: 'application/json' }), { text: () => Promise.resolve(text) });

    it('opens a hidden file picker for the types asked for', () => {
      const { input } = start(['.json', 'application/json']);
      expect(input.type).toBe('file');
      expect(input.accept).toBe('.json,application/json');
      expect(input.hidden).toBe(true);
      expect(input.isConnected).toBe(true);
    });

    it('answers the picked file name and text, and removes the picker', async () => {
      const { input, result } = start(['.json']);
      choose(input, [file('qalam-progress-2026-12-01.json', '{"format":"qalam-progress"}')]);
      expect(await result).toEqual({ name: 'qalam-progress-2026-12-01.json', text: '{"format":"qalam-progress"}' });
      expect(input.isConnected).toBe(false);
    });

    it('answers null when the picker is closed without a file', async () => {
      const { input, result } = start(['.json']);
      input.dispatchEvent(new Event('cancel'));
      expect(await result).toBeNull();
      expect(input.isConnected).toBe(false);
    });

    it('answers null when a change comes with no file', async () => {
      const { input, result } = start(['.json']);
      choose(input, []);
      expect(await result).toBeNull();
    });

    it('rejects when the file cannot be read', async () => {
      const { input, result } = start(['.json']);
      const broken = Object.assign(new File(['x'], 'broken.json'), {
        text: () => Promise.reject(new DOMException('gone', 'NotReadableError')),
      });
      choose(input, [broken]);
      await expect(result).rejects.toThrow('gone');
      expect(input.isConnected).toBe(false);
    });
  });
});

describe('lifecycle', () => {
  let state: DocumentVisibilityState;
  beforeEach(() => {
    state = 'visible';
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => state });
  });
  afterEach(() => {
    delete (document as { visibilityState?: unknown }).visibilityState;
  });

  const hide = () => {
    state = 'hidden';
    document.dispatchEvent(new Event('visibilitychange'));
  };
  const show = () => {
    state = 'visible';
    document.dispatchEvent(new Event('visibilitychange'));
  };
  const pagehide = () => window.dispatchEvent(new Event('pagehide'));
  const pageshow = (persisted: boolean) => window.dispatchEvent(Object.assign(new Event('pageshow'), { persisted }));

  it('onPause fires once when the page is hidden, even if it is then unloaded', () => {
    const cb = vi.fn();
    const stop = web.lifecycle.onPause(cb);
    hide();
    pagehide();
    expect(cb).toHaveBeenCalledTimes(1);
    show();
    hide();
    expect(cb).toHaveBeenCalledTimes(2);
    stop();
    show();
    hide();
    pagehide();
    expect(cb).toHaveBeenCalledTimes(2);
  });

  it('onPause fires on pagehide alone, and again after a back-forward cache restore', () => {
    const cb = vi.fn();
    const stop = web.lifecycle.onPause(cb);
    pagehide();
    expect(cb).toHaveBeenCalledTimes(1);
    pageshow(false);
    pagehide();
    expect(cb).toHaveBeenCalledTimes(1);
    pageshow(true);
    pagehide();
    expect(cb).toHaveBeenCalledTimes(2);
    stop();
  });

  it('onResume fires once when the page comes back after a pause', () => {
    const cb = vi.fn();
    const stop = web.lifecycle.onResume(cb);
    show();
    expect(cb).not.toHaveBeenCalled();
    hide();
    show();
    show();
    expect(cb).toHaveBeenCalledTimes(1);
    pagehide();
    pageshow(true);
    expect(cb).toHaveBeenCalledTimes(2);
    stop();
    hide();
    show();
    expect(cb).toHaveBeenCalledTimes(2);
  });

  it('onResume counts a page that starts hidden as paused', () => {
    state = 'hidden';
    const cb = vi.fn();
    const stop = web.lifecycle.onResume(cb);
    show();
    expect(cb).toHaveBeenCalledTimes(1);
    stop();
  });
});
