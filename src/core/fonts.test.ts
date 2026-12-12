import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { AR_FONT } from './fontFamily';

/**
 * The bundled fonts (jsdom has no FontFace, so it is stubbed): the four faces, their family names
 * as the stylesheet uses them, the character ranges each serves, loading once, and a failed face
 * never stopping the app from starting.
 */

interface Face {
  family: string;
  source: string;
  descriptors: FontFaceDescriptors;
}

const faces: Face[] = [];
let failing = '';
class FakeFontFace {
  constructor(
    public family: string,
    public source: string,
    public descriptors: FontFaceDescriptors,
  ) {
    faces.push(this);
  }
  load() {
    return this.descriptors.weight === failing ? Promise.reject(new Error('bad font')) : Promise.resolve(this);
  }
}
const added: unknown[] = [];

let fonts: typeof import('./fonts');
beforeEach(async () => {
  faces.length = 0;
  added.length = 0;
  failing = '';
  vi.stubGlobal('FontFace', FakeFontFace);
  Object.defineProperty(document, 'fonts', { configurable: true, value: { add: (f: unknown) => added.push(f) } });
  vi.resetModules();
  fonts = await import('./fonts');
});
afterEach(() => vi.unstubAllGlobals());

it('adds the Naskh face at 400 and 700 for Arabic, and the rounded face at 800 and 900 for Latin', async () => {
  await fonts.loadFonts();
  expect(faces.map((f) => [f.family, f.descriptors.weight])).toEqual([
    [AR_FONT, '400'],
    [AR_FONT, '700'],
    [fonts.ROUND_FONT, '800'],
    [fonts.ROUND_FONT, '900'],
  ]);
  expect(added).toEqual(faces);
  for (const f of faces) expect(f.source).toMatch(/^url\(.+\.woff2\) format\('woff2'\)$/);
  expect(faces[0].source).toContain('noto-naskh-arabic-arabic-400');
  expect(faces[3].source).toContain('nunito-latin-900');
  expect(faces[0].descriptors.unicodeRange).toContain('U+0600-06FF');
  expect(faces[2].descriptors.unicodeRange).toBe(fonts.LATIN_RANGE);
  expect(fonts.LATIN_RANGE.startsWith('U+0000-00FF')).toBe(true);
});

it('names the faces the stylesheet asks for', () => {
  const css = readFileSync(join(process.cwd(), 'src/styles.css'), 'utf8');
  expect(css).toContain(`'${AR_FONT}'`);
  expect(css).toContain(`'${fonts.ROUND_FONT}'`);
});

it('loads once, however often it is asked', async () => {
  const first = fonts.loadFonts();
  expect(fonts.loadFonts()).toBe(first);
  await first;
  expect(faces).toHaveLength(4);
});

it('starts the app even when a face fails to load, with a warning', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  failing = '700';
  await expect(fonts.loadFonts()).resolves.toBeUndefined();
  expect(warn).toHaveBeenCalledTimes(1);
  expect(warn.mock.calls[0][0]).toBe('A bundled font failed to load');
});
