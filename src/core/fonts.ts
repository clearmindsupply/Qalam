import naskh400 from '@fontsource/noto-naskh-arabic/files/noto-naskh-arabic-arabic-400-normal.woff2';
import naskh700 from '@fontsource/noto-naskh-arabic/files/noto-naskh-arabic-arabic-700-normal.woff2';
import nunito800 from '@fontsource/nunito/files/nunito-latin-800-normal.woff2';
import nunito900 from '@fontsource/nunito/files/nunito-latin-900-normal.woff2';

import { AR_FONT } from './fontFamily';

/** Bundled Naskh face used for display text and as the handwriting reference. */
export { AR_FONT };

/** The rounded face for headings, numbers and buttons (gamify spec 7.1): Nunito 800 and 900, Latin only. */
export const ROUND_FONT = 'Qalam Rounded';

const ARABIC_RANGE = 'U+0600-06FF, U+0750-077F, U+0870-08FF, U+200C-200E, U+FB50-FDFF, U+FE70-FEFF';

/** Copied from @fontsource/nunito 5.3.1 latin (800.css), so the face is used for exactly what the subset holds (TO-20 F12). */
export const LATIN_RANGE =
  'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';

let ready: Promise<void> | null = null;

export function loadFonts(): Promise<void> {
  if (!ready) {
    ready = (async () => {
      const faces = [
        new FontFace(AR_FONT, `url(${naskh400}) format('woff2')`, { weight: '400', unicodeRange: ARABIC_RANGE }),
        new FontFace(AR_FONT, `url(${naskh700}) format('woff2')`, { weight: '700', unicodeRange: ARABIC_RANGE }),
        new FontFace(ROUND_FONT, `url(${nunito800}) format('woff2')`, { weight: '800', unicodeRange: LATIN_RANGE }),
        new FontFace(ROUND_FONT, `url(${nunito900}) format('woff2')`, { weight: '900', unicodeRange: LATIN_RANGE }),
      ];
      await Promise.all(
        faces.map(async (f) => {
          document.fonts.add(f);
          await f.load();
        }),
      );
    })().catch((err) => console.warn('A bundled font failed to load', err));
  }
  return ready;
}
