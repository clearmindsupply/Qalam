/**
 * Local types for the bridge Capacitor injects into its WebView as window.Capacitor (ruling R-80).
 * The web bundle imports no Capacitor package: native code is reached through this object, which
 * exists only inside the Android and iOS apps. In a browser window.Capacitor is undefined.
 *
 * Checked against native-bridge.js in @capacitor/android and @capacitor/ios 8.7.1, which define
 * isNativePlatform, getPlatform and isPluginAvailable (lines 821 to 825) and nativePromise (line 1001).
 */
export interface CapacitorBridge {
  /** True inside the Android or iOS app. */
  isNativePlatform(): boolean;
  /** 'android', 'ios' or 'web'. */
  getPlatform(): string;
  /** Whether the app was built with a native plugin of this name, for example 'TextToSpeech'. */
  isPluginAvailable(name: string): boolean;
  /** Calls a plugin method in native code and resolves with its result. */
  nativePromise<T>(plugin: string, method: string, options?: object): Promise<T>;
}

declare global {
  interface Window {
    /** Set by Capacitor inside the native apps only. */
    Capacitor?: CapacitorBridge;
  }
}
