import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { auditWriting, sanitizeAudit } from './audit';
import { ClaudeError, updateClaude } from './claude';

const img = { width: 1000, height: 400 };

const base = {
  legible: true,
  transcription: 'باب بيث',
  corrected: 'باب بيت',
  vocalized: 'بَابٌ بَيْتٌ',
  translation: 'A door, a house.',
  summary: 'Readable.',
  strengths: ['Even baseline.'],
  issues: [],
  practice: { letters: [], words: [] },
  recurring: [],
};

describe('sanitizeAudit', () => {
  it('keeps a well-formed result', () => {
    const r = sanitizeAudit(base, img);
    expect(r.transcription).toBe('باب بيث');
    expect(r.vocalized).toBe('بَابٌ بَيْتٌ');
    expect(r.legible).toBe(true);
  });

  it('orders and clamps boxes, and drops malformed ones', () => {
    const r = sanitizeAudit(
      {
        ...base,
        issues: [
          { category: 'dots', severity: 'major', written: 'ث', expected: 'ت', explanation: 'x', letters: ['ت'], box: [500, 300, 100, -20] },
          { category: 'dots', severity: 'minor', written: '', expected: '', explanation: 'y', letters: [], box: [1, 2, 3] },
          { category: 'dots', severity: 'minor', written: '', expected: '', explanation: 'z', letters: [], box: [0, 0, 5000, 50] },
        ],
      },
      img,
    );
    expect(r.issues[0].box).toEqual([100, 0, 500, 300]);
    expect(r.issues[1].box).toEqual([]);
    expect(r.issues[2].box).toEqual([0, 0, 1000, 50]);
  });

  it('falls back to safe values for unknown categories and severities', () => {
    const r = sanitizeAudit(
      {
        ...base,
        issues: [{ category: 'calligraphy', severity: 'huge', written: 1, expected: null, explanation: 'x', letters: 'ب', box: [] }],
      },
      img,
    );
    expect(r.issues[0].category).toBe('other');
    expect(r.issues[0].severity).toBe('minor');
    expect(r.issues[0].letters).toEqual([]);
    expect(r.issues[0].written).toBe('1');
  });

  it('keeps only single Arabic letters and clean Arabic practice words', () => {
    const r = sanitizeAudit(
      {
        ...base,
        practice: {
          letters: ['ت', 'tt', 'ثث', 'ث', 'ت'],
          words: [
            { text: 'بَيْت', vocalized: 'بَيْت' },
            { text: 'بيت', vocalized: 'بَيْتٌ' },
            { text: 'house', vocalized: '' },
          ],
        },
      },
      img,
    );
    expect(r.practice.letters).toEqual(['ت', 'ث']);
    expect(r.practice.words).toEqual([{ text: 'بيت', vocalized: 'بَيْت' }]);
  });

  it('caps lists and filters bad recurring entries', () => {
    const r = sanitizeAudit(
      {
        ...base,
        strengths: ['a', 'b', 'c', 'd'],
        recurring: [
          { pattern: 'dots on ت', status: 'improved' },
          { pattern: 'joining', status: 'maybe' },
        ],
      },
      img,
    );
    expect(r.strengths).toHaveLength(3);
    expect(r.recurring).toEqual([{ pattern: 'dots on ت', status: 'improved' }]);
  });

  it('survives an empty or broken reply', () => {
    const r = sanitizeAudit({}, img);
    expect(r.issues).toEqual([]);
    expect(r.practice).toEqual({ letters: [], words: [] });
    expect(r.legible).toBe(true);
  });
});

describe('auditWriting reads only a JSON object from the reply (TO-33 V-5)', () => {
  const page = { base64: 'iVBORw0KGgo=', width: 1000, height: 400, scale: 1, ox: 0, oy: 0 };
  /** The Messages API, mocked: one reply whose text is `text`. */
  const reply = (text: string) =>
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve(
          new Response(
            JSON.stringify({ content: [{ type: 'text', text }], stop_reason: 'end_turn', usage: { input_tokens: 10, output_tokens: 20 } }),
            {
              status: 200,
              headers: { 'content-type': 'application/json' },
            },
          ),
        ),
      ),
    );
  beforeEach(() => updateClaude({ apiKey: 'sk-ant-test', workspaceId: '', model: 'claude-sonnet-5-5', effort: 'medium' }));
  afterEach(() => vi.unstubAllGlobals());

  it('cleans a reply that is an object, as before', async () => {
    reply(JSON.stringify(base));
    const out = await auditWriting(page, { intended: '', recurring: [] });
    expect(out.result.transcription).toBe('باب بيث');
    expect(out.usage).toEqual({ input: 10, output: 20 });
    expect(out.model).toBe('claude-sonnet-5-5');
  });

  it.each(['null', '[]', '"باب"', '7', '{"cut off'])('says the reply could not be read when it is %s', async (text) => {
    reply(text);
    const err = await auditWriting(page, { intended: '', recurring: [] }).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ClaudeError);
    expect(err).toMatchObject({ kind: 'parse', message: "Claude's reply could not be read. Try again." });
  });
});
