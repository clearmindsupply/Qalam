import { useSyncExternalStore } from 'react';
import { isBool, isInt, isObj, isText, readStored } from './stored';

export type PenStyle = 'pen' | 'qalam';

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

export function getSettings(): Settings {
  return current;
}

export function updateSettings(patch: Partial<Settings>) {
  current = { ...current, ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    /* storage unavailable: keep in memory */
  }
  listeners.forEach((l) => l());
}

export function useSettings(): Settings {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
    () => current,
  );
}
