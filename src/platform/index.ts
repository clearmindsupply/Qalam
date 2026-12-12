import type { Platform } from './types';
import { createWebPlatform } from './web';

export type { Platform, PlatformFiles, PlatformLifecycle, PlatformSpeech, PlatformStore, PlatformVoice } from './types';

/**
 * The part of the bridge Capacitor injects into its WebView as window.Capacitor that Qalam
 * reads. Typed here, not imported, so the web bundle gains no dependency (ruling R-80).
 */
interface CapacitorBridge {
  isNativePlatform?: () => boolean;
  getPlatform?: () => string;
}

/**
 * The native shell the page runs in, or null in a browser. Reads window.Capacitor only; any
 * error reading it counts as a browser.
 */
export function nativeShell(): 'ios' | 'android' | null {
  try {
    if (typeof window === 'undefined') return null;
    const cap = (window as Window & { Capacitor?: CapacitorBridge }).Capacitor;
    if (!cap?.isNativePlatform?.()) return null;
    const p = cap.getPlatform?.();
    return p === 'ios' || p === 'android' ? p : null;
  } catch {
    return null;
  }
}

let current: Platform | null = null;

/**
 * The platform the app runs on. Only the web implementation exists in the scaffold, so it is
 * returned in a native shell too, where it has localStorage and a file input but not always a
 * voice: Android's WebView has no speechSynthesis, and on iPhone and iPad an enhanced or
 * downloaded Arabic voice may not reach it. The native pieces (text to speech on both platforms,
 * saving through a share sheet, a storage mirror, the back button) arrive with phases 2 and 3,
 * chosen here by nativeShell(). See docs/platforms.md.
 */
export function getPlatform(): Platform {
  current ??= createWebPlatform();
  return current;
}
