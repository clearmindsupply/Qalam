import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  API_URL,
  API_VERSION,
  callClaude,
  CFG_KEY,
  ClaudeError,
  estimateCost,
  getClaude,
  inSettings,
  loadClaudeConfig,
  looksLikeKey,
  OLD_KEY,
  readClaudeOptions,
  testConnection,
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

  // Cold run TO-51 item 15 (TO-52 G): Test connection sits in Settings, so its errors never say "in Settings".
  it.each([
    [401, 'invalid x-api-key', 'Claude did not accept the API key. Check the key above.'],
    [
      400,
      'this request must include the anthropic-workspace-id header',
      'This key needs a workspace ID. Add it above, or create a key scoped to one workspace.',
    ],
    [404, '', 'Not found. Check the model and workspace above.'],
  ])('under Test connection, HTTP %i (%s) says what to check above it', async (status, message, shown) => {
    fetchMock.mockImplementation(() => ok({ type: 'error', error: { type: 'x', message } }, status));
    const err = await callClaude({}).catch((e) => e);
    expect(err.message).toMatch(/in Settings/);
    expect(inSettings(err.message)).toBe(shown);
  });

  it('under Test connection, no key says to add it above', async () => {
    updateClaude({ apiKey: '' });
    const err = await callClaude({}).catch((e) => e);
    expect(inSettings(err.message)).toBe('Add your Claude API key above first.');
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

describe('where the key is kept (ruling R-54, red team RT-01)', () => {
  const KEY = 'sk-ant-api03-unit-test-key-0123456789';
  /** Every value in both Web Storage areas, joined, to search for the key. */
  const everythingStored = () =>
    [localStorage, sessionStorage].flatMap((s) => Object.keys(s).map((k) => `${k}=${s.getItem(k)}`)).join('\n');
  /** Every Web Storage call, recorded as store, method, and arguments. */
  let calls: string[];
  const watchStorage = () => {
    calls = [];
    for (const m of ['getItem', 'setItem', 'removeItem', 'key', 'clear'] as const) {
      const real = Storage.prototype[m] as (...a: unknown[]) => unknown;
      vi.spyOn(Storage.prototype, m).mockImplementation(function (this: Storage, ...a: unknown[]) {
        calls.push(`${this === localStorage ? 'local' : 'session'}.${m}(${a.map((x) => JSON.stringify(x)).join(', ')})`);
        return real.apply(this, a);
      } as never);
    }
  };

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    updateClaude({ apiKey: '', workspaceId: '', model: 'claude-sonnet-5-5', effort: 'medium' });
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('typing the key and using it touches no Web Storage at all', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => ok({ content: [{ type: 'text', text: 'جاهز' }], stop_reason: 'end_turn' })),
    );
    watchStorage();
    // As Settings does, one keystroke at a time.
    for (let i = 1; i <= KEY.length; i++) updateClaude({ apiKey: KEY.slice(0, i) });
    expect(getClaude().apiKey).toBe(KEY);
    expect(await testConnection()).toBe('جاهز');
    expect(calls).toEqual([]);
    expect(everythingStored()).not.toContain(KEY);
  });

  it('no call reads the key from Web Storage or writes it there, whatever is changed', () => {
    watchStorage();
    updateClaude({ apiKey: KEY });
    updateClaude({ workspaceId: 'wrkspc_1' });
    updateClaude({ model: 'claude-opus-5-5' });
    updateClaude({ effort: 'high' });
    // Extra fields, as an older caller might pass, are not kept.
    updateClaude({ remember: true } as Partial<ClaudeConfig>);
    expect(getClaude()).toEqual({ apiKey: KEY, workspaceId: 'wrkspc_1', model: 'claude-opus-5-5', effort: 'high' });
    loadClaudeConfig();
    // Options are saved; the only use of the old key name is to delete it.
    expect(calls.filter((c) => c.includes('setItem')).length).toBe(3);
    for (const c of calls) {
      expect(c).not.toContain(KEY);
      expect(c).not.toContain('remember');
      if (c.includes(JSON.stringify(OLD_KEY))) expect(c).toMatch(/^(local|session)\.removeItem\(/);
    }
    expect(calls).not.toContainEqual(expect.stringMatching(/^session\.(getItem|setItem)/));
    expect(everythingStored()).not.toContain(KEY);
    expect(JSON.parse(localStorage.getItem(CFG_KEY)!)).toEqual({ workspaceId: 'wrkspc_1', model: 'claude-opus-5-5', effort: 'high' });
  });

  it('the key is gone when the page loads again, as after a reload', async () => {
    updateClaude({ apiKey: KEY, model: 'claude-opus-5-5' });
    expect(getClaude().apiKey).toBe(KEY);
    vi.resetModules();
    const fresh = await import('./claude');
    expect(fresh.getClaude()).toEqual({ apiKey: '', workspaceId: '', model: 'claude-opus-5-5', effort: 'medium' });
  });

  it('a page that plants a key or turns "remember" back on gets nothing, and the key is not read', () => {
    // What the red team's probe page did (RT-01, step 2), plus planted copies under the old name.
    localStorage.setItem(
      CFG_KEY,
      JSON.stringify({ apiKey: '', workspaceId: '', model: 'claude-sonnet-5-5', effort: 'medium', remember: true }),
    );
    localStorage.setItem(OLD_KEY, 'sk-ant-api03-planted');
    sessionStorage.setItem(OLD_KEY, 'sk-ant-api03-planted');
    expect(loadClaudeConfig().apiKey).toBe('');
    updateClaude({ apiKey: KEY });
    expect(everythingStored()).not.toContain(KEY);
    expect(everythingStored()).not.toContain('planted');
    expect(everythingStored()).not.toContain('remember');
  });

  /** Old shapes, each as one version left Edge's storage: [local, session]. */
  const SHAPES: [string, Record<string, string>, Record<string, string>][] = [
    [
      '0.1.0 and test builds 1 and 2, "remember" on (the default): the key in localStorage',
      { [CFG_KEY]: JSON.stringify({ apiKey: KEY, workspaceId: 'wrkspc_9', model: 'claude-opus-5-5', effort: 'high', remember: true }) },
      {},
    ],
    [
      '0.1.0 and test builds 1 and 2, "remember" off: the key in sessionStorage',
      { [CFG_KEY]: JSON.stringify({ apiKey: '', workspaceId: 'wrkspc_9', model: 'claude-opus-5-5', effort: 'high', remember: false }) },
      { [OLD_KEY]: KEY },
    ],
    [
      'test build 3: the key in sessionStorage, the options in localStorage',
      { [CFG_KEY]: JSON.stringify({ workspaceId: 'wrkspc_9', model: 'claude-opus-5-5', effort: 'high' }) },
      { [OLD_KEY]: KEY },
    ],
    [
      '"remember" on, then off: an old key left in localStorage and another in sessionStorage',
      { [CFG_KEY]: JSON.stringify({ apiKey: KEY, workspaceId: 'wrkspc_9', model: 'claude-opus-5-5', effort: 'high', remember: false }) },
      { [OLD_KEY]: KEY },
    ],
  ];

  it.each(SHAPES)('deletes the key on load: %s', (_name, local, session) => {
    for (const [k, v] of Object.entries(local)) localStorage.setItem(k, v);
    for (const [k, v] of Object.entries(session)) sessionStorage.setItem(k, v);
    const c = loadClaudeConfig();
    expect(c).toEqual({ apiKey: '', workspaceId: 'wrkspc_9', model: 'claude-opus-5-5', effort: 'high' });
    expect(everythingStored()).not.toContain(KEY);
    expect(everythingStored()).not.toContain('remember');
    expect(sessionStorage.getItem(OLD_KEY)).toBeNull();
    expect(localStorage.getItem(OLD_KEY)).toBeNull();
    expect(JSON.parse(localStorage.getItem(CFG_KEY)!)).toEqual({ workspaceId: 'wrkspc_9', model: 'claude-opus-5-5', effort: 'high' });
  });

  it('also cleans unreadable or hostile config values, and a planted key under the old name in either store', () => {
    for (const raw of [
      `{"apiKey":"${KEY}","remember":tr`, // cut off: not JSON, still holds the key
      JSON.stringify({ apiKey: 5, remember: 'yes', model: 'gpt', effort: 'max', workspaceId: 'w\r\nX-Evil: 1' }),
      JSON.stringify([KEY]),
      'null',
    ]) {
      localStorage.setItem(CFG_KEY, raw);
      localStorage.setItem(OLD_KEY, KEY);
      sessionStorage.setItem(OLD_KEY, KEY);
      const c = loadClaudeConfig();
      expect(c, raw).toEqual({ apiKey: '', workspaceId: '', model: 'claude-sonnet-5-5', effort: 'medium' });
      expect(everythingStored(), raw).not.toContain(KEY);
      expect(JSON.parse(localStorage.getItem(CFG_KEY)!), raw).toEqual({ workspaceId: '', model: 'claude-sonnet-5-5', effort: 'medium' });
    }
  });

  it('runs the migration when the app starts, and does not take a key left in this window', async () => {
    localStorage.setItem(
      CFG_KEY,
      JSON.stringify({ apiKey: KEY, workspaceId: '', model: 'claude-haiku-5-5', effort: 'low', remember: true }),
    );
    // Test build 3 kept this through a reload; this version does not.
    sessionStorage.setItem(OLD_KEY, 'sk-ant-api03-this-window');
    vi.resetModules();
    const fresh = await import('./claude');
    expect(fresh.getClaude()).toEqual({ apiKey: '', workspaceId: '', model: 'claude-haiku-5-5', effort: 'low' });
    expect(everythingStored()).not.toContain(KEY);
    expect(everythingStored()).not.toContain('this-window');
  });

  it('drops a key that was saved as the Workspace ID, on load and from a loaded file (IV&V B, F-2)', () => {
    localStorage.setItem(CFG_KEY, JSON.stringify({ workspaceId: KEY, model: 'claude-opus-5-5', effort: 'high' }));
    expect(loadClaudeConfig()).toEqual({ apiKey: '', workspaceId: '', model: 'claude-opus-5-5', effort: 'high' });
    expect(everythingStored()).not.toContain(KEY);
    expect(JSON.parse(localStorage.getItem(CFG_KEY)!)).toEqual({ workspaceId: '', model: 'claude-opus-5-5', effort: 'high' });
    expect(readClaudeOptions({ workspaceId: ` ${KEY}` })).toEqual({});
    // A key pasted after a workspace ID (TO-24 round 2, N-1).
    expect(readClaudeOptions({ workspaceId: `ws1${KEY}` })).toEqual({});
    expect(readClaudeOptions({ workspaceId: 'wrkspc_01abc' })).toEqual({ workspaceId: 'wrkspc_01abc' });
    expect(looksLikeKey(' sk-ant-api03-x')).toBe(true);
    expect(looksLikeKey('wrkspc_sk-ant-')).toBe(true);
  });

  it('keeps the key in memory when storage is blocked', () => {
    for (const m of ['getItem', 'setItem', 'removeItem'] as const)
      vi.spyOn(Storage.prototype, m).mockImplementation(() => {
        throw new DOMException('blocked', 'SecurityError');
      });
    expect(loadClaudeConfig()).toEqual({ apiKey: '', workspaceId: '', model: 'claude-sonnet-5-5', effort: 'medium' });
    updateClaude({ apiKey: KEY, model: 'claude-opus-5-5' });
    expect(getClaude()).toMatchObject({ apiKey: KEY, model: 'claude-opus-5-5' });
  });
});
