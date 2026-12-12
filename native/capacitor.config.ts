import type { CapacitorConfig } from '@capacitor/cli';

/**
 * Capacitor shell for Qalam on iPhone, iPad and Android (ruling R-80, scaffold only).
 *
 * The app content is the same single dist/index.html the Windows build ships; `npm run sync`
 * copies it into android/ and ios/ and checks the copies match byte for byte.
 *
 * Progress lives in the WebView's localStorage, which belongs to the page's origin: scheme plus
 * hostname. The three server values below set that origin. They are written out even where they
 * equal Capacitor's defaults so a later upgrade or edit cannot move them by accident.
 */
const config: CapacitorConfig = {
  appId: 'com.clearmindsupply.qalam',
  appName: 'Qalam',
  webDir: '../dist',
  // Pinch zoom would fight the writing pad. Capacitor's default, set here on purpose.
  zoomEnabled: false,
  server: {
    // Changing this after a release moves the app to a new origin: saved progress is lost.
    hostname: 'localhost',
    // Changing this after a release moves the Android app to a new origin: saved progress is lost.
    androidScheme: 'https',
    // Changing this after a release moves the iPhone and iPad app to a new origin: saved progress is lost.
    iosScheme: 'capacitor',
  },
};

export default config;
