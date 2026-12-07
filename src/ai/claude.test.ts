import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  API_URL,
  API_VERSION,
  callClaude,
  CFG_KEY,
  ClaudeError,
  estimateCost,
  getClaude,
  loadClaudeConfig,
  SESSION_KEY,
  textOf,
  updateClaude,
  type ClaudeConfig,
} from './claude';

const ok = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } }));

describe('callClaude', () => {
  let fetchMock: ReturnType<typeof vi.fn>;
  beforeEach(() => {
    fetchMock = vi.fn(() => ok({ content: [{ type: 'text', text: 'hi' }], stop_reason: 'end_turn' }));
    vi.stubGlobal('fetch', fetchMock);
    updateClaude({ apiKey: 'sk-ant-test', workspaceId: '', model: 'claude-sonnet-5-5', effort: 'medium' });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('sends the documented headers for a browser request', async () => {
    await callClaude({ model: 'claude-sonnet-5-5', max_tokens: 10, messages: [] });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const h = init.headers as Record<string, string>;
    expect(url).toBe(API_URL);
    expect(init.method).toBe('POST');
    expect(h.authorization).toBe('Bearer sk-ant-test');
    expect(h['anthropic-version']).toBe(API_VERSION);
    expect(h['anthropic-dangerous-direct-browser-access']).toBe('true');
    expect(h['content-type']).toBe('application/json');
    expect(h['anthropic-workspace-id']).toBeUndefined();
  });

  it('adds the workspace header only when one is set', async () => {
    updateClaude({ workspaceId: ' wrkspc_123 ' });
    await callClaude({});
    const h = (fetchMock.mock.calls[0] as [string, RequestInit])[1].headers as Record<string, string>;
    expect(h['anthropic-workspace-id']).toBe('wrkspc_123');
  });

  it('refuses to send without a key', async () => {
    updateClaude({ apiKey: '  ' });
    await expect(callClaude({})).rejects.toMatchObject({ kind: 'config' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    [401, 'invalid x-api-key', 'auth', /did not accept the API key/],
    [401, 'CORS requests are not allowed for this Organization', 'config', /blocks requests from browser apps/],
    [
      400,
      'This API key is not scoped to a workspace, so this request must include the anthropic-workspace-id header',
      'config',
      /workspace ID/,
    ],
    [429, 'rate limited', 'rate', /Too many requests/],
    [529, 'Overloaded', 'busy', /busy/],
    [500, 'oops', 'busy', /busy/],
    [400, 'messages: field required', 'other', /field required/],
  ])('maps HTTP %i (%s) to a plain message', async (status, message, kind, text) => {
    fetchMock.mockImplementation(() => ok({ type: 'error', error: { type: 'x', message } }, status));
    const err = await callClaude({}).catch((e) => e);
    expect(err).toBeInstanceOf(ClaudeError);
    expect(err.kind).toBe(kind);
    expect(err.message).toMatch(text);
  });

  it('reports network failures', async () => {
    fetchMock.mockImplementation(() => Promise.reject(new TypeError('Failed to fetch')));
    await expect(callClaude({})).rejects.toMatchObject({ kind: 'network' });
  });
});

describe('textOf', () => {
  it('skips thinking blocks and returns the text', () => {
    expect(
      textOf({
        content: [
          { type: 'thinking', text: undefined },
          { type: 'text', text: '{"a":1}' },
        ],
        stop_reason: 'end_turn',
      }),
    ).toBe('{"a":1}');
  });

  it('turns refusals and cut-off replies into errors', () => {
    expect(() => textOf({ stop_reason: 'refusal' })).toThrow(/declined/);
    expect(() => textOf({ stop_reason: 'max_tokens' })).toThrow(/cut off/);
  });
});

describe('estimateCost', () => {
  it('uses list prices for Sonnet and Opus and gives no estimate for Haiku', () => {
    expect(estimateCost('claude-sonnet-5-5', 1_000_000, 0)).toBe(2);
    expect(estimateCost('claude-opus-5-5', 0, 1_000_000)).toBe(20);
    expect(estimateCost('claude-haiku-5-5', 1000, 1000)).toBeNull();
  });
});

/**
 * Sets what performance.getEntriesByType('navigation') reports, as a browser would for this load:
 * a type, null for no entry, or undefined to remove the stub (jsdom has no such method).
 */
function navigation(type: string | null | undefined) {
  if (type === undefined) {
    delete (performance as { getEntriesByType?: unknown }).getEntriesByType;
    return;
  }
  const entries = type ? [{ entryType: 'navigation', type }] : [];
  Object.defineProperty(performance, 'getEntriesByType', {
    configurable: true,
    writable: true,
    value: (t: string) => (t === 'navigation' ? entries : []),
  });
}

describe('where the key is kept (rulings R-34 and R-47, red team RT-01)', () => {
  const KEY = 'sk-ant-api03-unit-test-key-0123456789';
  /** Every value in localStorage, joined, to search for the key. */
  const everythingSaved = () =>
    Object.keys(localStorage)
      .map((k) => `${k}=${localStorage.getItem(k)}`)
      .join('\n');

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    updateClaude({ apiKey: '', workspaceId: '', model: 'claude-sonnet-5-5', effort: 'medium' });
  });
  afterEach(() => navigation(undefined));

  it('keeps the key in sessionStorage only, and the options in localStorage', () => {
    updateClaude({ apiKey: KEY });
    expect(sessionStorage.getItem(SESSION_KEY)).toBe(KEY);
    expect(everythingSaved()).not.toContain(KEY);
    expect(JSON.parse(localStorage.getItem(CFG_KEY)!)).toEqual({ workspaceId: '', model: 'claude-sonnet-5-5', effort: 'medium' });
    updateClaude({ apiKey: '' });
    expect(sessionStorage.getItem(SESSION_KEY)).toBeNull();
  });

  it('no call writes the key to localStorage, whatever is changed', () => {
    const writes: string[] = [];
    const real = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, k: string, v: string) {
      if (this === localStorage) writes.push(`${k}=${v}`);
      real.call(this, k, v);
    });
    updateClaude({ apiKey: KEY });
    updateClaude({ workspaceId: 'wrkspc_1' });
    updateClaude({ model: 'claude-opus-5-5' });
    updateClaude({ effort: 'high' });
    // Extra fields, as an older caller might pass, are not kept.
    updateClaude({ remember: true } as Partial<ClaudeConfig>);
    loadClaudeConfig();
    expect(getClaude()).toEqual({ apiKey: KEY, workspaceId: 'wrkspc_1', model: 'claude-opus-5-5', effort: 'high' });
    expect(writes.length).toBeGreaterThan(0);
    for (const w of writes) {
      expect(w).not.toContain(KEY);
      expect(w).not.toContain('remember');
    }
    expect(everythingSaved()).not.toContain(KEY);
  });

  it('a page that turns "remember" back on gets nothing: the next key still goes to sessionStorage only', () => {
    // What the red team's probe page did (RT-01, step 2).
    localStorage.setItem(
      CFG_KEY,
      JSON.stringify({ apiKey: '', workspaceId: '', model: 'claude-sonnet-5-5', effort: 'medium', remember: true }),
    );
    updateClaude({ apiKey: KEY });
    expect(everythingSaved()).not.toContain(KEY);
    expect(sessionStorage.getItem(SESSION_KEY)).toBe(KEY);
  });

  it('first run of this build deletes a key and the remember flag an earlier build saved', () => {
    localStorage.setItem(
      CFG_KEY,
      JSON.stringify({ apiKey: KEY, workspaceId: 'wrkspc_9', model: 'claude-opus-5-5', effort: 'high', remember: true }),
    );
    const c = loadClaudeConfig();
    expect(c.apiKey).toBe('');
    expect(c).toMatchObject({ workspaceId: 'wrkspc_9', model: 'claude-opus-5-5', effort: 'high' });
    expect(JSON.parse(localStorage.getItem(CFG_KEY)!)).toEqual({ workspaceId: 'wrkspc_9', model: 'claude-opus-5-5', effort: 'high' });
    expect(everythingSaved()).not.toContain(KEY);
    expect(everythingSaved()).not.toContain('remember');
  });

  it('also cleans unreadable or hostile config values, and a planted key under the session name', () => {
    for (const raw of [
      `{"apiKey":"${KEY}","remember":tr`, // cut off: not JSON, still holds the key
      JSON.stringify({ apiKey: 5, remember: 'yes', model: 'gpt', effort: 'max', workspaceId: 'w\r\nX-Evil: 1' }),
      JSON.stringify([KEY]),
      'null',
    ]) {
      localStorage.setItem(CFG_KEY, raw);
      localStorage.setItem(SESSION_KEY, KEY);
      const c = loadClaudeConfig();
      expect(c, raw).toEqual({ apiKey: '', workspaceId: '', model: 'claude-sonnet-5-5', effort: 'medium' });
      expect(everythingSaved(), raw).not.toContain(KEY);
      expect(JSON.parse(localStorage.getItem(CFG_KEY)!), raw).toEqual({ workspaceId: '', model: 'claude-sonnet-5-5', effort: 'medium' });
    }
  });

  it('takes the key from this window on a reload, and ignores and deletes a value that cannot be a key', () => {
    navigation('reload');
    sessionStorage.setItem(SESSION_KEY, KEY);
    expect(loadClaudeConfig().apiKey).toBe(KEY);
    expect(sessionStorage.getItem(SESSION_KEY)).toBe(KEY);
    for (const bad of ['sk-ant\r\nX-Evil: 1', 'k'.repeat(257)]) {
      sessionStorage.setItem(SESSION_KEY, bad);
      expect(loadClaudeConfig().apiKey).toBe('');
      expect(sessionStorage.getItem(SESSION_KEY)).toBeNull();
    }
  });

  // R-47: a first open reports navigate, a tab Edge restores at start reports back_forward (measured
  // in TO-19 IV&V round 2), and so does back or forward. Only a reload keeps the key.
  it.each([
    ['reload', KEY],
    ['navigate', ''],
    ['back_forward', ''],
    ['prerender', ''],
    [null, ''], // no navigation entry
  ])('on a %s load the key is %j', (type, want) => {
    navigation(type);
    sessionStorage.setItem(SESSION_KEY, KEY);
    expect(loadClaudeConfig().apiKey).toBe(want);
    expect(sessionStorage.getItem(SESSION_KEY)).toBe(want || null);
  });

  it('deletes the key when the navigation entry cannot be read', () => {
    Object.defineProperty(performance, 'getEntriesByType', {
      configurable: true,
      writable: true,
      value: () => {
        throw new Error('blocked');
      },
    });
    sessionStorage.setItem(SESSION_KEY, KEY);
    expect(loadClaudeConfig().apiKey).toBe('');
    expect(sessionStorage.getItem(SESSION_KEY)).toBeNull();
  });

  it('runs the migration when the app starts', async () => {
    localStorage.setItem(
      CFG_KEY,
      JSON.stringify({ apiKey: KEY, workspaceId: '', model: 'claude-haiku-5-5', effort: 'low', remember: true }),
    );
    sessionStorage.setItem(SESSION_KEY, 'sk-ant-api03-this-window');
    navigation('reload');
    vi.resetModules();
    const fresh = await import('./claude');
    expect(fresh.getClaude()).toEqual({ apiKey: 'sk-ant-api03-this-window', workspaceId: '', model: 'claude-haiku-5-5', effort: 'low' });
    expect(everythingSaved()).not.toContain(KEY);
  });
});
