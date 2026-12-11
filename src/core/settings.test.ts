import { beforeEach, describe, expect, it } from 'vitest';
import { cleanSettings, DEFAULT_SETTINGS, getSettings, updateSettings } from './settings';

describe('flow writing settings (MER-02-flow 7.3, AF-5)', () => {
  beforeEach(() => {
    localStorage.clear();
    updateSettings({ ...DEFAULT_SETTINGS });
  });

  it('checks words as I write by default, with the Normal pause', () => {
    expect(DEFAULT_SETTINGS).toMatchObject({ autoCheck: true, checkPause: 'normal' });
    expect(cleanSettings({})).toMatchObject({ autoCheck: true, checkPause: 'normal' });
  });

  it('keeps the values the Settings screen offers', () => {
    for (const checkPause of ['short', 'normal', 'long'] as const)
      expect(cleanSettings({ autoCheck: false, checkPause })).toMatchObject({ autoCheck: false, checkPause });
  });

  it('cleans anything else back to the default', () => {
    for (const bad of [
      { autoCheck: 'no', checkPause: 'slow' },
      { autoCheck: 0, checkPause: 1200 },
      { autoCheck: null, checkPause: null },
    ])
      expect(cleanSettings(bad)).toMatchObject({ autoCheck: true, checkPause: 'normal' });
  });

  it('stores a change and reads it back', () => {
    updateSettings({ autoCheck: false, checkPause: 'long' });
    expect(getSettings()).toMatchObject({ autoCheck: false, checkPause: 'long' });
    expect(cleanSettings(JSON.parse(localStorage.getItem('qalam.settings.v1')!))).toMatchObject({ autoCheck: false, checkPause: 'long' });
  });
});
