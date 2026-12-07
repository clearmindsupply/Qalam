import { useSyncExternalStore } from 'react';
import { isObj, isText } from '../core/stored';

/**
 * Minimal Claude Messages API client for a personal, bring-your-own-key app.
 *
 * The app runs as a local file in Edge, so requests go straight from the browser to
 * api.anthropic.com with the anthropic-dangerous-direct-browser-access header. That is fine
 * for your own key on your own device. A public version needs a small back end that holds
 * the key instead (see README).
 */

export type ClaudeModel = 'claude-sonnet-5-5' | 'claude-opus-5-5' | 'claude-haiku-5-5';
export type Effort = 'low' | 'medium' | 'high';

export interface ClaudeConfig {
  /** Kept for this window only (ruling R-34): in memory and sessionStorage, never in localStorage. */
  apiKey: string;
  /** Only needed for keys that are not scoped to a single workspace */
  workspaceId: string;
  model: ClaudeModel;
  effort: Effort;
}

/** The Claude options that are saved on the device and travel with a backup. Never the key. */
export type ClaudeOptions = Omit<ClaudeConfig, 'apiKey'>;

export const API_URL = 'https://api.anthropic.com/v1/messages';
export const API_VERSION = '2026-10-21';

export const MODELS: { id: ClaudeModel; label: string; note: string; price?: [number, number] }[] = [
  { id: 'claude-sonnet-5-5', label: 'Claude Sonnet 5.5', note: 'Recommended. Fast, and reads handwriting well.', price: [2, 10] },
  { id: 'claude-opus-5-5', label: 'Claude Opus 5.5', note: 'Most careful reader for messy pages. About twice the cost.', price: [4, 20] },
  { id: 'claude-haiku-5-5', label: 'Claude Haiku 5.5', note: 'Fastest and cheapest. Less reliable on messy writing.' },
];

/** localStorage: the options only. Earlier builds also kept the key and a "remember" flag here. */
export const CFG_KEY = 'qalam.claude.v1';
/** sessionStorage: the key, for this window only. Kept through a reload and deleted on any other load (R-47). */
export const SESSION_KEY = 'qalam.claude.key';
const DEFAULT_OPTIONS: ClaudeOptions = { workspaceId: '', model: 'claude-sonnet-5-5', effort: 'medium' };
/** Real keys are about 110 characters. */
const MAX_KEY = 256;

/** Claude options that are valid; anything else is left out. Used for storage and for a loaded file. */
export function readClaudeOptions(v: unknown): Partial<ClaudeOptions> {
  if (!isObj(v)) return {};
  const out: Partial<ClaudeOptions> = {};
  if (MODELS.some((m) => m.id === v.model)) out.model = v.model as ClaudeModel;
  if (v.effort === 'low' || v.effort === 'medium' || v.effort === 'high') out.effort = v.effort;
  // Sent as a request header, so only the console's id characters (or empty).
  if (typeof v.workspaceId === 'string' && /^[A-Za-z0-9_-]{0,128}$/.test(v.workspaceId.trim())) out.workspaceId = v.workspaceId.trim();
  return out;
}

/** A key read back from sessionStorage, or '' when it is not a plausible key. */
const cleanKey = (v: unknown) => (isText(v, MAX_KEY) ? v : '');

const optionsOf = ({ workspaceId, model, effort }: ClaudeConfig): ClaudeOptions => ({ workspaceId, model, effort });

/**
 * Whether this page load is a reload (ruling R-47). A first open, a tab Edge restores when it
 * starts, and back or forward all report another type; so does a browser without the entry.
 */
function isReload(): boolean {
  try {
    const nav = performance.getEntriesByType?.('navigation')[0] as PerformanceNavigationTiming | undefined;
    return nav?.type === 'reload';
  } catch {
    return false;
  }
}

/**
 * Read the config at startup. The key comes from this window's sessionStorage, and only when the
 * page was reloaded (R-47, R-49). On any other load it deletes the key from the window's session
 * data, so a Qalam tab that Edge restores never has it; its bytes leave the profile folder when
 * Edge closes. Any key or "remember" flag an earlier build left in localStorage is deleted here,
 * once, along with anything else that is not a valid option (ruling R-34, red team RT-01).
 */
export function loadClaudeConfig(): ClaudeConfig {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(CFG_KEY);
  } catch {
    /* storage blocked */
  }
  let parsed: unknown;
  try {
    parsed = raw === null ? undefined : JSON.parse(raw);
  } catch {
    /* unreadable: replaced below */
  }
  const options: ClaudeOptions = { ...DEFAULT_OPTIONS, ...readClaudeOptions(parsed) };
  const clean = JSON.stringify(options);
  if (raw !== null && raw !== clean)
    try {
      localStorage.setItem(CFG_KEY, clean);
    } catch {
      try {
        localStorage.removeItem(CFG_KEY);
      } catch {
        /* storage blocked */
      }
    }
  try {
    // Never written by any build; removed in case a page planted it.
    localStorage.removeItem(SESSION_KEY);
  } catch {
    /* storage blocked */
  }
  let apiKey = '';
  try {
    if (isReload()) apiKey = cleanKey(sessionStorage.getItem(SESSION_KEY));
    if (!apiKey) sessionStorage.removeItem(SESSION_KEY);
  } catch {
    /* storage blocked */
  }
  return { ...options, apiKey };
}

let cfg = loadClaudeConfig();
const listeners = new Set<() => void>();

/** Options to localStorage, the key to sessionStorage. No path writes the key to localStorage. */
function persist() {
  try {
    localStorage.setItem(CFG_KEY, JSON.stringify(optionsOf(cfg)));
  } catch {
    /* storage unavailable */
  }
  try {
    if (cfg.apiKey) sessionStorage.setItem(SESSION_KEY, cfg.apiKey);
    else sessionStorage.removeItem(SESSION_KEY);
  } catch {
    /* storage unavailable: the key stays in memory for this page */
  }
}

export function getClaude() {
  return cfg;
}

export function updateClaude(patch: Partial<ClaudeConfig>) {
  const { apiKey, workspaceId, model, effort } = { ...cfg, ...patch };
  cfg = { apiKey, workspaceId, model, effort };
  persist();
  listeners.forEach((l) => l());
}

export function useClaude(): ClaudeConfig {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
    () => cfg,
  );
}

export type ClaudeErrorKind = 'network' | 'auth' | 'config' | 'rate' | 'busy' | 'refused' | 'truncated' | 'parse' | 'aborted' | 'other';

export class ClaudeError extends Error {
  constructor(
    message: string,
    public kind: ClaudeErrorKind,
    public status?: number,
  ) {
    super(message);
  }
}

interface ApiError {
  error?: { type?: string; message?: string };
}

function toError(status: number, data: ApiError | null): ClaudeError {
  const msg = data?.error?.message ?? '';
  if (status === 401) {
    if (/CORS requests are not allowed/i.test(msg))
      return new ClaudeError(
        'This key belongs to an organization that blocks requests from browser apps. Use a key from an organization without that setting.',
        'config',
        status,
      );
    return new ClaudeError('Claude did not accept the API key. Check it in Settings.', 'auth', status);
  }
  if (status === 400 && /workspace/i.test(msg))
    return new ClaudeError('This key needs a workspace ID. Add it in Settings, or create a key scoped to one workspace.', 'config', status);
  if (status === 403) return new ClaudeError(`This key is not allowed to do that. ${msg}`.trim(), 'auth', status);
  if (status === 404) return new ClaudeError(msg || 'Not found. Check the model and workspace in Settings.', 'config', status);
  if (status === 413) return new ClaudeError('The page image was too large to send.', 'other', status);
  if (status === 429) return new ClaudeError('Too many requests on this key right now. Wait a moment and try again.', 'rate', status);
  if (status === 529 || status >= 500) return new ClaudeError('Claude is busy right now. Try again in a minute.', 'busy', status);
  return new ClaudeError(msg || `Request failed (${status}).`, 'other', status);
}

export interface MessageResponse {
  content?: { type: string; text?: string }[];
  stop_reason?: string;
  usage?: { input_tokens?: number; output_tokens?: number };
}

export async function callClaude(body: object, signal?: AbortSignal): Promise<MessageResponse> {
  const c = cfg;
  if (!c.apiKey.trim()) throw new ClaudeError('Add your Claude API key in Settings first.', 'config');
  const headers: Record<string, string> = {
    'content-type': 'application/json',
    authorization: `Bearer ${c.apiKey.trim()}`,
    'anthropic-version': API_VERSION,
    'anthropic-dangerous-direct-browser-access': 'true',
  };
  if (c.workspaceId.trim()) headers['anthropic-workspace-id'] = c.workspaceId.trim();

  let res: Response;
  try {
    res = await fetch(API_URL, { method: 'POST', headers, body: JSON.stringify(body), signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw new ClaudeError('Stopped.', 'aborted');
    throw new ClaudeError('Could not reach Claude. Check the internet connection and try again.', 'network');
  }
  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    /* non-JSON body */
  }
  if (!res.ok) throw toError(res.status, data as ApiError | null);
  return data as MessageResponse;
}

/** The final text of a response. Thinking blocks, if any, are skipped. */
export function textOf(resp: MessageResponse): string {
  if (resp.stop_reason === 'refusal') throw new ClaudeError('Claude declined to review this page.', 'refused');
  if (resp.stop_reason === 'max_tokens')
    throw new ClaudeError('The reply was cut off. Try Quick depth, or check a shorter page.', 'truncated');
  return resp.content?.find((b) => b.type === 'text')?.text ?? '';
}

export async function testConnection(): Promise<string> {
  const r = await callClaude({
    model: cfg.model,
    max_tokens: 1024,
    output_config: { effort: 'low' },
    messages: [{ role: 'user', content: 'Reply with exactly: جاهز' }],
  });
  return textOf(r).trim();
}

/** Rough cost at list prices, for awareness only. */
export function estimateCost(model: ClaudeModel, input = 0, output = 0): number | null {
  const p = MODELS.find((m) => m.id === model)?.price;
  return p ? (input * p[0] + output * p[1]) / 1_000_000 : null;
}
