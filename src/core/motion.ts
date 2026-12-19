import { getSettings, subscribeSettings } from './settings';

/**
 * Reduced motion (gamify spec G14, 5.7). One rule for the whole app: motion is reduced when the
 * OS asks for it (Windows: Settings, Accessibility, Visual effects, Animation effects off) or
 * when Settings, Motion is Reduced. CSS reads the same two sources: the media query, and the
 * `reduce-motion` class this module keeps on the root element. Every JS animation (count-ups,
 * confetti, odometers, the Show me demo, drag glides, smooth scrolling) asks `reducedMotion()`.
 */

export const REDUCE_CLASS = 'reduce-motion';

/** Whether the OS asks for reduced motion. */
export const osReducedMotion = (): boolean => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Whether motion is reduced, by the OS or by the Motion setting. */
export const reducedMotion = (): boolean => osReducedMotion() || getSettings().motion === 'reduced';

/** Put the root class in step with the Motion setting. */
export function syncMotionClass(root: HTMLElement = document.documentElement) {
  root.classList.toggle(REDUCE_CLASS, getSettings().motion === 'reduced');
}

/** Keep the root class in step with the setting from now on; returns the unsubscribe. */
export function watchMotionSetting(root: HTMLElement = document.documentElement): () => void {
  syncMotionClass(root);
  return subscribeSettings(() => syncMotionClass(root));
}

/** "smooth", or "auto" when motion is reduced. */
export const scrollBehavior = (): ScrollBehavior => (reducedMotion() ? 'auto' : 'smooth');
