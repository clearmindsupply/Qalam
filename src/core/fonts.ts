import naskh400 from '@fontsource/noto-naskh-arabic/files/noto-naskh-arabic-arabic-400-normal.woff2';
import naskh700 from '@fontsource/noto-naskh-arabic/files/noto-naskh-arabic-arabic-700-normal.woff2';

import { AR_FONT } from './fontFamily';

/** Bundled Naskh face used for display text and as the handwriting reference. */
export { AR_FONT };

const ARABIC_RANGE = 'U+0600-06FF, U+0750-077F, U+0870-08FF, U+200C-200E, U+FB50-FDFF, U+FE70-FEFF';

let ready: Promise<void> | null = null;

export function loadFonts(): Promise<void> {
  if (!ready) {
    ready = (async () => {
      const faces = [
        new FontFace(AR_FONT, `url(${naskh400}) format('woff2')`, { weight: '400', unicodeRange: ARABIC_RANGE }),
        new FontFace(AR_FONT, `url(${naskh700}) format('woff2')`, { weight: '700', unicodeRange: ARABIC_RANGE }),
      ];
      await Promise.all(
        faces.map(async (f) => {
          document.fonts.add(f);
          await f.load();
        }),
      );
    })().catch((err) => console.warn('Arabic font failed to load', err));
  }
  return ready;
}
