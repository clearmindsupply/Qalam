import type { CapacitorConfig } from '@capacitor/cli';

/**
 * Capacitor shell for Qalam on iPhone, iPad and Android (ruling R-80, scaffold only).
 *
 * The app content is the same single dist/index.html the Windows build ships; `npm run sync`
 * copies it into android/ and ios/ and checks the copies match byte for byte.
 *
 * Progress lives in the WebView's localStorage, which belongs to the page's origin: scheme plus
 * hostname. The three server values below set that origin. They are written out even where they
 * equal Capacitor's defaults so a later upgrade or edit cannot move them by accident. That a new
 * origin leaves saved progress behind follows from how origins work (TO-35 findings 05); Capacitor's
 * documents do not say it, so it is checked on a device (docs/platforms.md, K6).
 */
const config: CapacitorConfig = {
  appId: 'com.clearmindsupply.qalam',
  appName: 'Qalam',
  webDir: '../dist',
  // Pinch zoom would fight the writing pad. Capacitor's default, set here on purpose.
  zoomEnabled: false,
  // Signing passwords never go in this file, which is committed: leave out
  // android.buildOptions.keystorePassword and keystoreAliasPassword. Pass them to
  // `npx cap build android` with --keystorepass and --keystorealiaspass from environment
  // variables, or keep them in a keystore.properties file, which native/.gitignore leaves out.
  server: {
    // Changing this changes the WebView origin on both platforms, so saved progress is left behind.
    hostname: 'localhost',
    // Changing this changes the Android WebView origin (https://localhost), so saved progress is left behind.
    androidScheme: 'https',
    // Changing this changes the iPhone and iPad WebView origin (capacitor://localhost), so saved progress is left behind.
    iosScheme: 'capacitor',
  },
};

export default config;
