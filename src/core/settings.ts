import { useSyncExternalStore } from 'react';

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

function load(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : { ...DEFAULT_SETTINGS };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

let current: Settings = load();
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
