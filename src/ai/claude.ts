import { useSyncExternalStore } from 'react';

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
  apiKey: string;
  /** Only needed for keys that are not scoped to a single workspace */
  workspaceId: string;
  model: ClaudeModel;
  effort: Effort;
  /** Keep the key after Edge closes. Off = forget it when the window closes. */
  remember: boolean;
}

export const API_URL = 'https://api.anthropic.com/v1/messages';
export const API_VERSION = '2026-10-21';

export const MODELS: { id: ClaudeModel; label: string; note: string; price?: [number, number] }[] = [
  { id: 'claude-sonnet-5-5', label: 'Claude Sonnet 5.5', note: 'Recommended. Fast, and reads handwriting well.', price: [2, 10] },
  { id: 'claude-opus-5-5', label: 'Claude Opus 5.5', note: 'Most careful reader for messy pages. About twice the cost.', price: [4, 20] },
  { id: 'claude-haiku-5-5', label: 'Claude Haiku 5.5', note: 'Fastest and cheapest. Less reliable on messy writing.' },
];

const CFG_KEY = 'qalam.claude.v1';
const SESSION_KEY = 'qalam.claude.key';
const DEFAULTS: ClaudeConfig = { apiKey: '', workspaceId: '', model: 'claude-sonnet-5-5', effort: 'medium', remember: true };

function load(): ClaudeConfig {
  try {
    const raw = localStorage.getItem(CFG_KEY);
    const c: ClaudeConfig = raw ? { ...DEFAULTS, ...JSON.parse(raw) } : { ...DEFAULTS };
    if (!c.remember) c.apiKey = sessionStorage.getItem(SESSION_KEY) ?? '';
    return c;
  } catch {
    return { ...DEFAULTS };
  }
}

let cfg = load();
const listeners = new Set<() => void>();

function persist() {
  try {
    const stored = cfg.remember ? cfg : { ...cfg, apiKey: '' };
    localStorage.setItem(CFG_KEY, JSON.stringify(stored));
    if (cfg.remember) sessionStorage.removeItem(SESSION_KEY);
    else sessionStorage.setItem(SESSION_KEY, cfg.apiKey);
  } catch {
    /* storage unavailable */
  }
}

export function getClaude() {
  return cfg;
}

export function updateClaude(patch: Partial<ClaudeConfig>) {
  cfg = { ...cfg, ...patch };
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
