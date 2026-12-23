import { getClaude, readClaudeOptions, updateClaude, type ClaudeConfig, type ClaudeOptions } from '../ai/claude';
import { findLesson, isPart } from '../course';
import { loadProgress, saveProgress, type PartResult, type Progress } from '../course/progress';
import { isKnownItem, loadReview, saveReview, STEPS, type ReviewState } from '../course/review';
import { cleanBadges, loadBadges, replaceBadges, syncBadges, type BadgeStore } from '../course/badges';
import { cleanStats, loadStats, replaceStats, type Stats } from '../course/stats';
import { APP_VERSION } from '../version';
import { cleanSettings, getSettings, updateSettings, type Settings } from './settings';
import { cleanFirst, cleanReviewEntry, cleanWrote, isDate, isInt, isObj } from './stored';

/**
 * Progress backup (ruling R-10): course progress, the review queue, and settings in one JSON
 * file, so progress survives a new Edge profile, cleared browsing data, or a new device. The
 * Claude API key is never written to the file, and never read from one. A loaded file keeps
 * only what this course has and values the Settings screen could set; the rest is left out.
 *
 * Version 2 (ruling R-36) adds XP and streak stats and badges. A version 1 file still loads and
 * leaves this device's stats and badges as they are.
 */

export const BACKUP_FORMAT = 'qalam-progress';
export const BACKUP_VERSION = 2;
/** Larger files are refused before parsing. A whole course of progress and review is far smaller. */
export const MAX_BACKUP_BYTES = 2_000_000;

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
  /** XP, days and Keep writing counters (version 2; absent in a version 1 file) */
  stats?: Stats;
  /** Badge tiers reached (version 2; absent in a version 1 file) */
  badges?: BadgeStore;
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
    stats: loadStats(),
    badges: loadBadges(now),
  };
}

export const serializeBackup = (b: Backup) => `${JSON.stringify(b, null, 2)}\n`;

const pad = (n: number) => String(n).padStart(2, '0');
/** qalam-progress-YYYY-MM-DD.json, in local time. */
export const backupFileName = (now = new Date()) =>
  `qalam-progress-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`;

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
      kept[part] = {
        best: Math.min(r.best as number, r.total as number),
        total: r.total as number,
        at: r.at as string,
        ...cleanFirst(r.first, r.at as string),
        ...cleanWrote(r.wrote),
      };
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
    const entry = isKnownItem(key) ? cleanReviewEntry(e, STEPS.length + 1) : null;
    if (!entry) {
      skip();
      continue;
    }
    out[key] = entry;
  }
  return out;
}

export const TOO_LARGE = 'That file is too large to be a Qalam progress file.';
export const NOT_A_BACKUP = 'That file is not a Qalam progress file.';
export const NEWER = 'That file was saved by a newer version of Qalam. Update Qalam, then load it again.';
export const DAMAGED = 'That progress file is damaged, so nothing was changed.';
/** The browser could not read the file at all (it moved, or access was refused). */
export const UNREADABLE = 'That file could not be read, so nothing was changed.';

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
  // A file from before the daily goal and the Motion setting existed (version 1) leaves this
  // device's values as they are, as it does its stats and badges. So does a file from before
  // "Check words as I write" and its pause (MER-02-flow 7.3).
  const settings = cleanSettings(v.settings);
  const raw = isObj(v.settings) ? v.settings : {};
  if (raw.dailyGoal === undefined) settings.dailyGoal = getSettings().dailyGoal;
  if (raw.motion === undefined) settings.motion = getSettings().motion;
  if (raw.autoCheck === undefined) settings.autoCheck = getSettings().autoCheck;
  if (raw.checkPause === undefined) settings.checkPause = getSettings().checkPause;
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
      settings,
      claude: { ...claudeOptions(getClaude()), ...readClaudeOptions(v.claude) },
      ...(v.version === 2 && isObj(v.stats) ? { stats: cleanStats(v.stats) } : {}),
      ...(v.version === 2 && isObj(v.badges) ? { badges: cleanBadges(v.badges) } : {}),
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

/**
 * Replace progress, review, and settings with the backup's, and stats and badges when the file has
 * them. Badges are then brought up to date silently: no celebrations for a loaded file. The Claude
 * key on this device stays.
 */
export function applyBackup(b: Backup) {
  saveProgress(b.progress);
  saveReview(b.review);
  updateSettings({ ...b.settings });
  updateClaude({ ...b.claude });
  if (b.stats) replaceStats(b.stats);
  if (b.badges) replaceBadges(b.badges);
  syncBadges(new Date(), { silent: true });
}
