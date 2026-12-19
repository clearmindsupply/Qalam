import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { VOCAB } from './vocab';

/**
 * Keys are written in vocab.ts and in each content seat's vocab-*.ts file, all spread into one
 * VOCAB object. A key written twice would silently replace the first entry, so this reads the
 * files themselves and counts every key where it is written.
 */

const HERE = dirname(fileURLToPath(import.meta.url));

/** Vocabulary keys as written in a source file: `'key': { voc: ...` or `key: { voc: ...`, wrapped or not. */
export function keysIn(source: string): string[] {
  const re = /^\s*(?:'((?:[^'\\\n]|\\.)+)'|"((?:[^"\\\n]|\\.)+)"|([^\s'"{}:,/]+))\s*:\s*\{\s*voc\s*:/gm;
  return [...source.matchAll(re)].map((m) => m[1] ?? m[2] ?? m[3]);
}

/** Every key written more than once across the files, with where. */
export function repeats(files: Record<string, string>): string[] {
  const where = new Map<string, string[]>();
  for (const [file, source] of Object.entries(files)) for (const k of keysIn(source)) where.set(k, [...(where.get(k) ?? []), file]);
  return [...where].filter(([, at]) => at.length > 1).map(([k, at]) => `${k} (${at.join(', ')})`);
}

const vocabFiles = (): Record<string, string> =>
  Object.fromEntries(
    readdirSync(HERE)
      .filter((f) => f === 'vocab.ts' || /^vocab-.+\.ts$/.test(f))
      .filter((f) => !f.endsWith('.test.ts'))
      .sort()
      .map((f) => [f, readFileSync(join(HERE, f), 'utf8')]),
  );

describe('vocabulary files', () => {
  it('the scan finds keys however they are written, and repeats across or within files', () => {
    const a = `export const VOCAB_A = {\n  كتاب: { voc: 'كِتاب', tr: 'kitāb', en: 'book' },\n  'كيف حالك|f': {\n    voc: 'كَيْفَ حالُكِ',\n    tr: 'x',\n    en: 'y',\n  },\n};`;
    const b = `export const VOCAB_B = {\n  "قلم": { voc: 'قَلَم', tr: 'qalam', en: 'pen' },\n  كتاب: { voc: 'كِتاب', tr: 'kitāb', en: 'a book' },\n  قلم: { voc: 'قَلَم', tr: 'qalam', en: 'pen' },\n};`;
    expect(keysIn(a)).toEqual(['كتاب', 'كيف حالك|f']);
    expect(repeats({ 'vocab-a.ts': a, 'vocab-b.ts': b })).toEqual(['كتاب (vocab-a.ts, vocab-b.ts)', 'قلم (vocab-b.ts, vocab-b.ts)']);
  });

  it('no key is defined twice in vocab.ts and the vocab-*.ts files spread into it', () => {
    const files = vocabFiles();
    expect(Object.keys(files)).toContain('vocab.ts');
    expect(repeats(files)).toEqual([]);
  });

  it('every key written in those files is in VOCAB, and the scan sees every VOCAB key', () => {
    const written = Object.values(vocabFiles()).flatMap(keysIn);
    expect(written.filter((k) => !(k in VOCAB))).toEqual([]);
    expect(written.length).toBe(Object.keys(VOCAB).length);
  });
});
