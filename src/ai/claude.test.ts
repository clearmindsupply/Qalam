import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { API_URL, API_VERSION, callClaude, ClaudeError, estimateCost, textOf, updateClaude } from './claude';

const ok = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } }));

describe('callClaude', () => {
  let fetchMock: ReturnType<typeof vi.fn>;
  beforeEach(() => {
    fetchMock = vi.fn(() => ok({ content: [{ type: 'text', text: 'hi' }], stop_reason: 'end_turn' }));
    vi.stubGlobal('fetch', fetchMock);
    updateClaude({ apiKey: 'sk-ant-test', workspaceId: '', model: 'claude-sonnet-5-5', effort: 'medium', remember: true });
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
