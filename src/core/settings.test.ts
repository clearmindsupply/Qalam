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

/**
 * Cold run TO-51 item 9: Check words as I write was found off. Every path that writes settings keeps
 * a setting it does not name as stored, so a second Qalam window opened before a change cannot put
 * the old value back when it saves something else (a pen style, the daily goal).
 */
describe('a setting changes only when the learner changes it (TO-52 F)', () => {
  const KEY = 'qalam.settings.v1';
  const storedNow = () => cleanSettings(JSON.parse(localStorage.getItem(KEY)!));
  /** Another window saves the settings: storage changes, and this window hears the storage event. */
  const otherWindow = (patch: Record<string, unknown>, event = true) => {
    localStorage.setItem(KEY, JSON.stringify({ ...storedNow(), ...patch }));
    if (event) window.dispatchEvent(new StorageEvent('storage', { key: KEY }));
  };

  beforeEach(() => {
    localStorage.clear();
    updateSettings({ ...DEFAULT_SETTINGS });
  });

  it('a change in a window opened earlier keeps what another window saved since', () => {
    // This window still holds Check words as I write off, from before the learner turned it on elsewhere.
    updateSettings({ autoCheck: false });
    otherWindow({ autoCheck: true, checkPause: 'long' }, false);
    for (const patch of [{ penStyle: 'qalam' }, { dailyGoal: 90 }, { motion: 'reduced' }, { nibSize: 10 }] as const) {
      updateSettings(patch);
      expect(storedNow()).toMatchObject({ autoCheck: true, checkPause: 'long', ...patch });
      expect(getSettings()).toMatchObject({ autoCheck: true, checkPause: 'long' });
    }
  });

  it('turned off in one window, it stays off when the other window saves something else', () => {
    otherWindow({ autoCheck: false }, false);
    updateSettings({ dailyGoal: 30 });
    expect(storedNow()).toMatchObject({ autoCheck: false, dailyGoal: 30 });
  });

  it("another window's save is read at once, so this window shows it", () => {
    expect(getSettings().autoCheck).toBe(true);
    otherWindow({ autoCheck: false });
    expect(getSettings().autoCheck).toBe(false);
    otherWindow({ autoCheck: true });
    expect(getSettings().autoCheck).toBe(true);
  });

  it('a stored value that is not sound is read as its default, never as off', () => {
    localStorage.setItem(KEY, JSON.stringify({ autoCheck: 'false', checkPause: 'slow' }));
    updateSettings({ dailyGoal: 120 });
    expect(storedNow()).toMatchObject({ autoCheck: true, checkPause: 'normal', dailyGoal: 120 });
  });

  it('with nothing stored (storage cleared), a change keeps the values this window has', () => {
    updateSettings({ autoCheck: false });
    localStorage.clear();
    updateSettings({ dailyGoal: 90 });
    expect(storedNow()).toMatchObject({ autoCheck: false, dailyGoal: 90 });
  });
});
