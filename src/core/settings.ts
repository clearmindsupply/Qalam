import { useSyncExternalStore } from 'react';
import type { PauseSetting } from '../writing/boundary';
import { isBool, isInt, isObj, isText, readStored } from './stored';

export type PenStyle = 'pen' | 'qalam';

/** Daily XP goals the learner can pick (gamify spec 3.3). */
export const DAILY_GOALS = [30, 60, 90, 120] as const;
export type DailyGoal = (typeof DAILY_GOALS)[number];
export const isDailyGoal = (v: unknown): v is DailyGoal => DAILY_GOALS.includes(v as DailyGoal);

/** Full motion, or the same rules as the OS reduced-motion setting (gamify spec G14). */
export type Motion = 'full' | 'reduced';

export interface Settings {
  /** 'pen' = pressure-sensitive round pen, 'qalam' = angled chisel nib like a reed pen */
  penStyle: PenStyle;
  /** Base ink width in CSS px */
  nibSize: number;
  /** Chisel nib edge angle in degrees from horizontal (qalam style only) */
  nibAngle: number;
  /** Once the pen has touched the pad, ignore finger and palm touches on it */
  penOnly: boolean;
  /** Use Edge's OS-drawn ink trail for lower pen latency when available */
  lowLatency: boolean;
  sounds: boolean;
  speakTiles: boolean;
  voiceURI: string;
  /** Handwriting score needed to count an attempt as correct */
  passScore: number;
  /** XP a day that meets the daily goal */
  dailyGoal: DailyGoal;
  /** Reduced turns off confetti and moving celebrations, as the OS setting does */
  motion: Motion;
  /** In sentences, check each word when the pen rests or the next word starts (MER-02-flow 7.3) */
  autoCheck: boolean;
  /** How long the pen rests before a word is checked */
  checkPause: PauseSetting;
}

const KEY = 'qalam.settings.v1';

export const DEFAULT_SETTINGS: Settings = {
  penStyle: 'pen',
  nibSize: 8,
  nibAngle: 70,
  penOnly: true,
  lowLatency: true,
  sounds: true,
  speakTiles: true,
  voiceURI: '',
  passScore: 60,
  dailyGoal: 60,
  motion: 'full',
  autoCheck: true,
  checkPause: 'normal',
};

/** What each setting accepts: the ranges and choices the Settings screen offers. */
const SETTING_RULES: { [K in keyof Settings]: (v: unknown) => boolean } = {
  penStyle: (v) => v === 'pen' || v === 'qalam',
  nibSize: (v) => isInt(v, 3, 20),
  nibAngle: (v) => isInt(v, 20, 90),
  penOnly: isBool,
  lowLatency: isBool,
  sounds: isBool,
  speakTiles: isBool,
  voiceURI: (v) => isText(v, 300),
  passScore: (v) => isInt(v, 40, 90) && v % 5 === 0,
  dailyGoal: isDailyGoal,
  motion: (v) => v === 'full' || v === 'reduced',
  autoCheck: isBool,
  checkPause: (v) => v === 'short' || v === 'normal' || v === 'long',
};

/** Settings that pass their rule; anything else keeps its default. Used for storage and for a loaded file. */
export function cleanSettings(v: unknown): Settings {
  const out: Settings = { ...DEFAULT_SETTINGS };
  if (!isObj(v)) return out;
  for (const k of Object.keys(SETTING_RULES) as (keyof Settings)[])
    if (SETTING_RULES[k](v[k])) (out as unknown as Record<string, unknown>)[k] = v[k];
  return out;
}

let current: Settings = cleanSettings(readStored(KEY));
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

/**
 * What is stored now, or this window's copy when nothing can be read. Every Qalam window in the
 * profile shares the stored settings, and each kept its own copy from when it opened.
 */
const stored = (): Settings => {
  const raw = readStored(KEY);
  return raw === undefined ? current : cleanSettings(raw);
};

// Another window saved settings: this one reads them again, so its screens and its next change start from them.
if (typeof window !== 'undefined')
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY && e.key !== null) return;
    current = stored();
    notify();
  });

export function getSettings(): Settings {
  return current;
}

/**
 * Change the settings named in `patch` and keep every other one as stored. A window opened before
 * another window changed a setting must not write its old copy back over it (cold run TO-51 item 9:
 * a pen style or daily goal tap in such a window turned Check words as I write back off).
 */
export function updateSettings(patch: Partial<Settings>) {
  current = { ...stored(), ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    /* storage unavailable: keep in memory */
  }
  notify();
}

/** Call `cb` after every settings change; returns the unsubscribe. */
export function subscribeSettings(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function useSettings(): Settings {
  return useSyncExternalStore(subscribeSettings, () => current);
}
