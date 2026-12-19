import { afterEach, describe, expect, it, vi } from 'vitest';
import { REDUCE_CLASS, reducedMotion, scrollBehavior, watchMotionSetting } from './motion';
import { DEFAULT_SETTINGS, updateSettings } from './settings';

const mockMedia = (reduce: boolean) =>
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: reduce && q.includes('reduce'), media: q }) as MediaQueryList);

describe('reduced motion (spec G14)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    updateSettings({ ...DEFAULT_SETTINGS });
  });

  it('is on when the OS asks for it or the Motion setting is Reduced', () => {
    mockMedia(false);
    expect(reducedMotion()).toBe(false);
    expect(scrollBehavior()).toBe('smooth');
    updateSettings({ motion: 'reduced' });
    expect(reducedMotion()).toBe(true);
    expect(scrollBehavior()).toBe('auto');
    updateSettings({ motion: 'full' });
    mockMedia(true);
    expect(reducedMotion()).toBe(true);
  });

  it('keeps the root class in step with the setting', () => {
    mockMedia(false);
    const root = document.createElement('div');
    const off = watchMotionSetting(root);
    expect(root.classList.contains(REDUCE_CLASS)).toBe(false);
    updateSettings({ motion: 'reduced' });
    expect(root.classList.contains(REDUCE_CLASS)).toBe(true);
    updateSettings({ motion: 'full' });
    expect(root.classList.contains(REDUCE_CLASS)).toBe(false);
    off();
    updateSettings({ motion: 'reduced' });
    expect(root.classList.contains(REDUCE_CLASS)).toBe(false);
  });
});
