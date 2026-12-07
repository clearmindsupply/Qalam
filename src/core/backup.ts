import { getClaude, MODELS, updateClaude, type ClaudeConfig } from '../ai/claude';
import { findLesson, isPart } from '../course';
import { loadProgress, saveProgress, type PartResult, type Progress } from '../course/progress';
import { isKnownItem, loadReview, saveReview, STEPS, type ReviewEntry, type ReviewState } from '../course/review';
import { APP_VERSION } from '../version';
import { DEFAULT_SETTINGS, getSettings, updateSettings, type Settings } from './settings';

/**
 * Progress backup (ruling R-10): course progress, the review queue, and settings in one JSON
 * file, so progress survives a new Edge profile, cleared browsing data, or a new device. The
 * Claude API key is never written to the file, and never read from one. A loaded file keeps
 * only what this course has and values the Settings screen could set; the rest is left out.
 */

export const BACKUP_FORMAT = 'qalam-progress';
export const BACKUP_VERSION = 1;
/** Larger files are refused before parsing. A whole course of progress and review is far smaller. */
export const MAX_BACKUP_BYTES = 2_000_000;

/** Claude options that travel with a backup. Never the key, and not "remember", which decides where the key is kept. */
type ClaudeOptions = Pick<ClaudeConfig, 'model' | 'effort' | 'workspaceId'>;

export interface Backup {
  format: typeof BACKUP_FORMAT;
  version: typeof BACKUP_VERSION;
  /** The app version that saved it */
  app: string;
  /** ISO time it was saved */
  saved: string;
  progress: Progress;
  review: ReviewState;
  settings: Settings;
  /** Claude options without the key */
  claude: ClaudeOptions;
}

function claudeOptions(c: ClaudeConfig): ClaudeOptions {
  const { model, effort, workspaceId } = c;
  return { model, effort, workspaceId };
}

/** What is on this device now, ready to save. */
export function makeBackup(now = new Date()): Backup {
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    app: APP_VERSION,
    saved: now.toISOString(),
    progress: loadProgress(),
    review: loadReview(),
    settings: { ...getSettings() },
    claude: claudeOptions(getClaude()),
  };
}

export const serializeBackup = (b: Backup) => `${JSON.stringify(b, null, 2)}\n`;

const pad = (n: number) => String(n).padStart(2, '0');
/** qalam-progress-YYYY-MM-DD.json, in local time. */
export const backupFileName = (now = new Date()) =>
  `qalam-progress-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`;

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const isInt = (v: unknown, min: number, max: number): v is number => Number.isInteger(v) && (v as number) >= min && (v as number) <= max;
const isBool = (v: unknown): v is boolean => typeof v === 'boolean';
/** Control characters (CR, LF, NUL, ...) never belong in a stored value. */
const hasControl = (s: string) => [...s].some((c) => c.charCodeAt(0) < 32 || c.charCodeAt(0) === 127);
const isDate = (v: unknown): v is string => typeof v === 'string' && v.length <= 40 && !Number.isNaN(Date.parse(v));
/** The latest time a Date can hold, in ms. */
const MAX_TIME = 8.64e15;

/** What each setting accepts: the ranges and choices the Settings screen offers. */
const SETTING_RULES: { [K in keyof Settings]: (v: unknown) => boolean } = {
  penStyle: (v) => v === 'pen' || v === 'qalam',
  nibSize: (v) => isInt(v, 3, 20),
  nibAngle: (v) => isInt(v, 20, 90),
  penOnly: isBool,
  lowLatency: isBool,
  sounds: isBool,
  speakTiles: isBool,
  voiceURI: (v) => typeof v === 'string' && v.length <= 300 && !hasControl(v),
  passScore: (v) => isInt(v, 40, 90) && v % 5 === 0,
};

/** Progress for lessons and parts this course has, with sound numbers. Anything else is left out and counted. */
function readProgress(v: unknown, skip: () => void): Progress | null {
  if (!isObj(v)) return null;
  const out: Progress = {};
  for (const [lessonId, parts] of Object.entries(v)) {
    const lesson = findLesson(lessonId)?.lesson;
    if (!lesson || !isObj(parts)) {
      skip();
      continue;
    }
    const kept: Record<string, PartResult> = {};
    for (const [part, r] of Object.entries(parts)) {
      const ok = isPart(part, lesson) && isObj(r) && isInt(r.total, 0, 10_000) && isInt(r.best, 0, 10_000) && isDate(r.at);
      if (!ok) {
        skip();
        continue;
      }
      // A best above the total is a real state: a part can lose graded items when its content changes.
      kept[part] = { best: Math.min(r.best as number, r.total as number), total: r.total as number, at: r.at as string };
    }
    if (Object.keys(kept).length) out[lessonId] = kept;
  }
  return out;
}

/** Review entries for items the course can still produce, with sound numbers. Anything else is left out and counted. */
function readReview(v: unknown, skip: () => void): ReviewState | null {
  if (!isObj(v)) return null;
  const out: ReviewState = {};
  for (const [key, e] of Object.entries(v)) {
    const ok =
      isKnownItem(key) &&
      isObj(e) &&
      isInt(e.step, 1, STEPS.length + 1) &&
      typeof e.due === 'number' &&
      e.due >= 0 &&
      e.due <= MAX_TIME &&
      isInt(e.misses, 0, 100_000);
    if (!ok) {
      skip();
      continue;
    }
    out[key] = { step: e.step as number, due: e.due as number, misses: e.misses as number } satisfies ReviewEntry;
  }
  return out;
}

/** Settings that pass their rule; anything else keeps its default. */
function readSettings(v: unknown): Settings {
  const out: Settings = { ...DEFAULT_SETTINGS };
  if (!isObj(v)) return out;
  for (const k of Object.keys(SETTING_RULES) as (keyof Settings)[])
    if (SETTING_RULES[k](v[k])) (out as unknown as Record<string, unknown>)[k] = v[k];
  return out;
}

/** Claude options that are valid. A key in the file is ignored. */
function readClaude(v: unknown): Partial<ClaudeOptions> {
  if (!isObj(v)) return {};
  const out: Partial<ClaudeOptions> = {};
  if (MODELS.some((m) => m.id === v.model)) out.model = v.model as ClaudeOptions['model'];
  if (v.effort === 'low' || v.effort === 'medium' || v.effort === 'high') out.effort = v.effort;
  // Sent as a request header, so only the console's id characters (or empty).
  if (typeof v.workspaceId === 'string' && /^[A-Za-z0-9_-]{0,128}$/.test(v.workspaceId)) out.workspaceId = v.workspaceId;
  return out;
}

export const TOO_LARGE = 'That file is too large to be a Qalam progress file.';
export const NOT_A_BACKUP = 'That file is not a Qalam progress file.';
export const NEWER = 'That file was saved by a newer version of Qalam. Update Qalam, then load it again.';
export const DAMAGED = 'That progress file is damaged, so nothing was changed.';

/** A parsed file, and how many of its entries were left out because this course has no such item or the values were not sound. */
export type ParseResult = { ok: true; backup: Backup; skipped: number } | { ok: false; error: string };

/** Check a file's text before anything is replaced. */
export function parseBackup(text: string): ParseResult {
  if (text.length > MAX_BACKUP_BYTES) return { ok: false, error: TOO_LARGE };
  let v: unknown;
  try {
    v = JSON.parse(text);
  } catch {
    return { ok: false, error: NOT_A_BACKUP };
  }
  if (!isObj(v) || v.format !== BACKUP_FORMAT) return { ok: false, error: NOT_A_BACKUP };
  if (!Number.isInteger(v.version) || (v.version as number) < 1) return { ok: false, error: NOT_A_BACKUP };
  if ((v.version as number) > BACKUP_VERSION) return { ok: false, error: NEWER };
  let skipped = 0;
  const skip = () => void skipped++;
  const progress = readProgress(v.progress, skip);
  const review = readReview(v.review, skip);
  if (!progress || !review) return { ok: false, error: DAMAGED };
  return {
    ok: true,
    skipped,
    backup: {
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      app: typeof v.app === 'string' && /^\d{1,4}\.\d{1,4}\.\d{1,4}(?:-[0-9A-Za-z.]{1,40})?$/.test(v.app) ? v.app : 'unknown',
      saved: isDate(v.saved) ? v.saved : '',
      progress,
      review,
      settings: readSettings(v.settings),
      claude: { ...claudeOptions(getClaude()), ...readClaude(v.claude) },
    },
  };
}

/** Finished parts and review items, for saying what a load replaces. */
export function countBackup(b: Pick<Backup, 'progress' | 'review'>): { parts: number; review: number } {
  return {
    parts: Object.values(b.progress).reduce((n, parts) => n + Object.keys(parts ?? {}).length, 0),
    review: Object.keys(b.review).length,
  };
}

/** Replace progress, review, and settings with the backup's. The Claude key on this device stays. */
export function applyBackup(b: Backup) {
  saveProgress(b.progress);
  saveReview(b.review);
  updateSettings({ ...b.settings });
  updateClaude({ ...b.claude });
}
