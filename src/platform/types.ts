/**
 * The platform adapter (ruling R-80, TO-35 findings 12.2): what Qalam needs from the place it
 * runs, so the same app can run in Edge on Windows today and inside a native shell on iPhone,
 * iPad and Android later. Only the web implementation exists now (web.ts), and no screen uses
 * the adapter yet; the app adopts it one area at a time.
 *
 * Speech still enters through src/audio/speech.ts, which decides what is said. This layer sits
 * under src/audio/tts.ts and only lists voices and speaks.
 *
 * Native calls go through the bridge Capacitor injects (bridge.ts), never a package import.
 */

/**
 * Key and value storage for progress and settings. It stays synchronous, like localStorage, so
 * src/core/stored.ts and the course loaders keep their shape on every platform.
 */
export interface PlatformStore {
  /** The value saved at a key, or null when there is none or storage cannot be read. */
  get(key: string): string | null;
  /** Saves a value. When storage is full or blocked the value is not kept, and nothing throws. */
  set(key: string, value: string): void;
  /** Removes a key. Does nothing when the key is missing or storage is blocked. */
  remove(key: string): void;
  /**
   * Asks the platform to keep this app's storage under storage pressure. Resolves true when it
   * will. On the web this is navigator.storage.persist(); a native shell maps it to its mirror.
   */
  persist(): Promise<boolean>;
}

/** A voice the platform can speak with. */
export interface PlatformVoice {
  /** Stable id to pass back to speak(); the voiceURI on the web. */
  id: string;
  /** Name as the platform shows it, for example "Microsoft Hamed Online (Natural)". */
  name: string;
  /** BCP 47 language tag, for example "ar-SA". */
  lang: string;
  /**
   * Set where the engine reports it, or by the native adapters from the table in voices.ts. The
   * Web Speech API reports none, and the web implementation leaves it unset (tts.ts keeps its own
   * name lists).
   */
  gender?: 'male' | 'female';
}

/**
 * Text to speech.
 *
 * The native apps (phases 2 and 3) implement this with the text-to-speech plugin on both iOS and
 * Android, not with the WebView's speechSynthesis: Android's WebView has none, and on iPhone and
 * iPad the Web Speech list can lose Arabic altogether (downloaded voices are never listed, and
 * installing the enhanced Majed can remove Arabic). web.ts is the speech implementation only in a
 * browser. No native implementation exists yet.
 *
 * The plugin speaks the voice at an index in its own voice list, not by id. So the native
 * implementation re-reads that list and passes the index of `voiceId` on each speak(), and
 * takes genders from the table in voices.ts, since the plugin reports none.
 */
export interface PlatformSpeech {
  /** Voices whose language starts with `lang` (case does not matter), for example every "ar-*" voice for "ar". */
  voices(lang: string): Promise<PlatformVoice[]>;
  /**
   * Speaks text, stopping anything already speaking. Resolves true when the text has been
   * spoken, false when it could not be: no speech on this platform, no voice for the language,
   * an error, or a later speak() or stop() cutting it off.
   */
  speak(text: string, o: { lang: string; voiceId?: string; rate?: number; pitch?: number }): Promise<boolean>;
  /** Stops speaking at once. */
  stop(): void;
  /**
   * Whether a voice for `lang` is listed, by the same filter as voices(). False exactly when
   * Arabic speech would be silent today, so the app can say so instead (it does not use this yet).
   */
  canSpeak(lang: string): Promise<boolean>;
  /** Opens the system screen for installing voice data, where the platform has one (Android). */
  offerInstall?(): Promise<void>;
}

/** Saving and opening the progress file. */
export interface PlatformFiles {
  /**
   * Saves text as a file named `name`. Resolves 'saved' when it went to the downloads folder or
   * a picked place, 'shared' when it went to a share sheet, 'cancelled' when the learner backed out.
   */
  save(name: string, mime: string, text: string): Promise<'saved' | 'shared' | 'cancelled'>;
  /**
   * Lets the learner pick one file. `accept` lists extensions and MIME types, for example
   * ['.json', 'application/json']. Resolves the file's name and text, or null when nothing was
   * picked. Rejects when the picked file cannot be read. The whole file is read: a caller that
   * needs a size limit must say so before this is wired in (see docs/platforms.md).
   */
  open(accept: string[]): Promise<{ name: string; text: string } | null>;
}

/** The app going to the background and coming back. Each method returns a function that stops listening. */
export interface PlatformLifecycle {
  /** The app was hidden, switched away from, or is being closed: a moment to save. Fires once per pause. */
  onPause(cb: () => void): () => void;
  /** The app is in front again after a pause. Fires once per resume. */
  onResume(cb: () => void): () => void;
  /**
   * The system back button or gesture (Android). Return true when the app handled it; false lets
   * the platform do its default, such as closing the app.
   */
  onBack?(cb: () => boolean): () => void;
}

/** Everything the app asks of the platform it runs on. */
export interface Platform {
  id: 'web' | 'ios' | 'android';
  store: PlatformStore;
  speech: PlatformSpeech;
  files: PlatformFiles;
  lifecycle: PlatformLifecycle;
}
