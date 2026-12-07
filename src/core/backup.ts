import { getClaude, MODELS, updateClaude, type ClaudeConfig } from '../ai/claude';
import { isPart } from '../course';
import { loadProgress, saveProgress, type PartResult, type Progress } from '../course/progress';
import { loadReview, saveReview, type ReviewEntry, type ReviewState } from '../course/review';
import { APP_VERSION } from '../version';
import { DEFAULT_SETTINGS, getSettings, updateSettings, type Settings } from './settings';

/**
 * Progress backup (ruling R-10): course progress, the review queue, and settings in one JSON
 * file, so progress survives moving the app to a new file or device. The Claude API key is
 * never written to the file, and never read from one.
 */

export const BACKUP_FORMAT = 'qalam-progress';
export const BACKUP_VERSION = 1;
/** Larger files are refused before parsing. */
export const MAX_BACKUP_BYTES = 5_000_000;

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
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

function readProgress(v: unknown): Progress | null {
  if (!isObj(v)) return null;
  const out: Progress = {};
  for (const [lesson, parts] of Object.entries(v)) {
    if (!isObj(parts)) return null;
    const kept: Record<string, PartResult> = {};
    for (const [part, r] of Object.entries(parts)) {
      if (!isPart(part) || !isObj(r) || !isNum(r.best) || !isNum(r.total) || typeof r.at !== 'string') return null;
      kept[part] = { best: r.best, total: r.total, at: r.at };
    }
    out[lesson] = kept;
  }
  return out;
}

function readReview(v: unknown): ReviewState | null {
  if (!isObj(v)) return null;
  const out: ReviewState = {};
  for (const [key, e] of Object.entries(v)) {
    if (!isObj(e) || !isNum(e.step) || !isNum(e.due) || !isNum(e.misses)) return null;
    out[key] = { step: e.step, due: e.due, misses: e.misses } satisfies ReviewEntry;
  }
  return out;
}

/** Known settings with the right types; anything else keeps its default. */
function readSettings(v: unknown): Settings {
  const out: Settings = { ...DEFAULT_SETTINGS };
  if (!isObj(v)) return out;
  for (const k of Object.keys(DEFAULT_SETTINGS) as (keyof Settings)[])
    if (typeof v[k] === typeof DEFAULT_SETTINGS[k] && (typeof v[k] !== 'number' || isNum(v[k])))
      (out as unknown as Record<string, unknown>)[k] = v[k];
  if (out.penStyle !== 'pen' && out.penStyle !== 'qalam') out.penStyle = DEFAULT_SETTINGS.penStyle;
  return out;
}

/** Claude options that are valid. A key in the file is ignored. */
function readClaude(v: unknown): Partial<ClaudeOptions> {
  if (!isObj(v)) return {};
  const out: Partial<ClaudeOptions> = {};
  if (MODELS.some((m) => m.id === v.model)) out.model = v.model as ClaudeOptions['model'];
  if (v.effort === 'low' || v.effort === 'medium' || v.effort === 'high') out.effort = v.effort;
  if (typeof v.workspaceId === 'string') out.workspaceId = v.workspaceId;
  return out;
}

export const TOO_LARGE = 'That file is too large to be a Qalam progress file.';

export type ParseResult = { ok: true; backup: Backup } | { ok: false; error: string };

/** Check a file's text before anything is replaced. */
export function parseBackup(text: string): ParseResult {
  if (text.length > MAX_BACKUP_BYTES) return { ok: false, error: TOO_LARGE };
  let v: unknown;
  try {
    v = JSON.parse(text);
  } catch {
    return { ok: false, error: 'That file is not a Qalam progress file.' };
  }
  if (!isObj(v) || v.format !== BACKUP_FORMAT) return { ok: false, error: 'That file is not a Qalam progress file.' };
  if (!isNum(v.version) || v.version > BACKUP_VERSION)
    return { ok: false, error: 'That file was saved by a newer version of Qalam. Update Qalam, then load it again.' };
  if (v.version < 1) return { ok: false, error: 'That progress file is from a version Qalam cannot read.' };
  const progress = readProgress(v.progress);
  const review = readReview(v.review);
  if (!progress || !review) return { ok: false, error: 'That progress file is damaged, so nothing was changed.' };
  return {
    ok: true,
    backup: {
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      app: typeof v.app === 'string' ? v.app : 'unknown',
      saved: typeof v.saved === 'string' ? v.saved : '',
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
