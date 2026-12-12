# Qalam on iPhone, iPad and Android

How Qalam can become an app on iPhone, iPad and Android, what is in the repository for that today, and what is left. Back to the [README](../README.md).

The plan comes from the platform study (`program-file/reports/TO-35-findings.md`) and ruling R-80 (`program-file/DECISIONS.md`): wrap the same single `dist/index.html` in [Capacitor](https://capacitorjs.com) 8.7.1, which runs it in the system WebView (WKWebView on Apple devices, Android System WebView on Android), and fill the gaps a WebView leaves with native plugins behind a small platform adapter.

- [What is here now](#what-is-here-now)
- [What is not here yet](#what-is-not-here-yet)
- [The sync check](#the-sync-check)
- [Linux and macOS](#linux-and-macos)
- [Arabic speech on Apple devices](#arabic-speech-on-apple-devices)
- [Next steps per platform](#next-steps-per-platform)
- [Before the app uses the adapter](#before-the-app-uses-the-adapter)
- [Costs](#costs)
- [Device checklist](#device-checklist)
- [CI notes](#ci-notes)

## What is here now

A scaffold. It changes nothing about how Qalam behaves or how the Windows build works.

- `src/platform/`: the platform adapter. No screen uses it yet, and it imports no package, so the web app has no new dependency.
  - `types.ts`: the interface (storage, speech, saving and opening the progress file, the app pausing and resuming).
  - `web.ts`: the web implementation, which does what the app does in Edge today. It is the speech implementation only in a browser; the native apps will speak through the text-to-speech plugin.
  - `index.ts`: `getPlatform()`, which returns the web implementation, and `nativeShell()`, which tells a Capacitor app apart from a browser by reading `window.Capacitor`.
  - `bridge.ts`: local types for `window.Capacitor`, the bridge Capacitor injects (`isNativePlatform`, `getPlatform`, `isPluginAvailable`, `nativePromise`). Native plugins are called through it, never imported.
  - `voices.ts`: who speaks with each Arabic voice, for engines that do not say: Apple's Majed and Tarik (male), Mariam and Laila (female), and Google's `ar-xa-x-arc` and `ar-xa-x-arz` (female), `ar-xa-x-ard` and `ar-xa-x-are` (male). Apple voices match by the first word of the name (so "Majed (Enhanced)" is Majed) and Google voices by id prefix (so `ar-xa-x-arc-network` and `ar-xa-x-arc-local` are both `ar-xa-x-arc`); anything else is unknown, and the app falls back to its pitch shift. So an Apple name localized into Arabic script or spelled another way gets no gender, which is the safe fallback; K5c records the names each device really shows. The native apps will use it to give a conversation's man and woman different voices. `src/audio/tts.ts` keeps its own Microsoft names.
  - `mirror.ts`: the rule for the storage mirror the native apps will need (below). Only the rule; no mirror yet.
- `native/`: the Capacitor project, with its own `package.json` and lockfile (Capacitor 8.7.1 and TypeScript 5.9.3, as dev dependencies only). It is not part of `npm run build` or `npm run build:windows`. CI lints and format-checks `native/capacitor.config.ts`, `native/scripts/sync.mjs` and `native/package.json`; nothing in `native/` is installed, synced or built in CI.
  - `capacitor.config.ts`: app id `com.clearmindsupply.qalam`, name Qalam, web folder `../dist`, zoom off, and the three settings that decide where saved progress lives (see below).
  - `android/`: the Android Studio project that `npx cap add android` generated (Gradle 8.14.3 wrapper, Android Gradle Plugin 8.13.0, Java 21, minimum Android 7.0 (API 24), target API 36).
  - `ios/`: the Xcode project that `npx cap add ios` generated on Linux (iOS 15 or later, Swift Package Manager, `capacitor-swift-pm` exactly 8.7.1). On Linux the command wrote `ios/App/CapApp-SPM/Package.swift` and nothing more: it ran no CocoaPods step (Capacitor 8 uses Swift Package Manager, and CocoaPods is not installed) and resolved no packages (Xcode does that on a Mac).
  - `scripts/sync.mjs`: the sync check below.

### Saved progress and the app's address

Progress lives in the WebView's `localStorage`, which belongs to the page's origin. In the Capacitor app that origin is `https://localhost` on Android and `capacitor://localhost` on iPhone and iPad, set by `server.androidScheme`, `server.iosScheme` and `server.hostname` in `capacitor.config.ts`. Changing any of them changes the WebView origin, so saved progress is left behind. They are written out even where they equal Capacitor's defaults, so an upgrade cannot move them quietly.

The study reads this from how origins work and from Tauri's documentation of the same effect; Capacitor's own documents do not state it. Check it on a device before the first release (K6 below).

The system can also clear a WebView's `localStorage` when the device runs low on space; Capacitor calls it transient. So the native apps will copy saved data to a native store (`@capacitor/preferences`) as it is written, and restore it at launch when `localStorage` comes back empty. The rule, in `src/platform/mirror.ts`: every `localStorage` key that starts with `qalam.` is mirrored, except `qalam.claude.key`, where earlier versions kept the Claude API key. That covers all nine keys the app writes today: settings, course progress, review, stats, badges, the open sections of the path, practice sets, the writing profile and the Claude options (which never hold the key).

## What is not here yet

- No Android or iOS build has been run. The Android SDK, Gradle and Xcode are not installed here, and no SDK was downloaded.
- No native plugins and no native implementation of the adapter. Speech on both platforms, saving a file, the storage mirror and the Android back button still need them (next steps below).
- No accounts, no signing, no store listings. When signing comes, its passwords and keys never go in the repository. Leave `android.buildOptions.keystorePassword` and `keystoreAliasPassword` out of `capacitor.config.ts`, which is committed; pass them to `npx cap build android` with `--keystorepass` and `--keystorealiaspass` from environment variables, or keep them in a `keystore.properties` file. `native/.gitignore` leaves out `keystore.properties`, keystores (`*.jks`, `*.keystore`), `*.p12`, App Store Connect keys (`*.p8`) and provisioning profiles.
- The app does not call the adapter. Each area moves onto it in its own change.
- No Mac app. Capacitor has no maintained Mac target.
- No PWA (home-screen web app) files.

## The sync check

From the repository root:

```
npm --prefix native ci
npm run build                 # only if dist/index.html is not up to date
npm --prefix native run sync
```

`sync` runs `cap sync`, which copies `dist/` into `native/android/app/src/main/assets/public/` and `native/ios/App/App/public/` and writes the generated config, then hashes every copied `index.html` against `dist/index.html`. It fails if any copy is missing or differs, so the apps always carry the same file the Windows build ships. It prints each SHA-256 so the run can be compared with a release's `SHA256SUMS.txt`.

The copies, the generated config and the Cordova plugin folders are left out of git by the `.gitignore` files Capacitor generated. After a fresh clone, run the sync before opening `native/android` in Android Studio or `native/ios/App/App.xcodeproj` in Xcode.

The script runs the Capacitor CLI with no terminal attached to its input, so it never prompts and never sends usage data. When running `npx cap` by hand in a terminal, run `npx cap telemetry off` once first; Capacitor's usage data is on by default in an interactive terminal.

## Linux and macOS

| Task                                  | On Linux                                                                        | Needs macOS                                                                               |
| ------------------------------------- | ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `cap add`, `cap sync`, the sync check | Yes, done here                                                                  | No                                                                                        |
| Android debug APK                     | Yes, with the Android SDK (Android Studio 2025.2.1 or later brings its own JDK) | No                                                                                        |
| Install on an Android device          | Yes, with `adb`                                                                 | No                                                                                        |
| iOS or iPadOS build                   | No                                                                              | Yes: Xcode 26.0 or later                                                                  |
| Install on an iPhone or iPad          | No                                                                              | Yes: Xcode with a free Personal Team (7-day installs), or the paid program for TestFlight |
| Web unit and browser tests            | Yes, as today                                                                   | No                                                                                        |
| Pen and speech checks                 | No: they need the devices                                                       | An iPad for the iPad checks                                                               |

Capacitor 9 needs Node 24, and `.nvmrc` pins 22. Moving to Capacitor 9 is a separate change together with a Node 24 bump.

## Arabic speech on Apple devices

In Safari on iPhone, iPad and Mac, and in a home-screen web app, the page can use only the standard Majed voice for Arabic:

- Downloaded voices never appear in Safari's Web Speech list. Downloading Mariam, Laila or Tarik adds nothing the page can use.
- Installing the enhanced (higher quality) Majed, for example for VoiceOver or Spoken Content, can remove Arabic from that list altogether. Qalam then has no Arabic voice, and today it stays silent without saying why: every Arabic word, letter name and conversation line.
- Both conversation speakers get Majed, with a pitch shift for one of them, because `tts.ts` tells voices apart by Microsoft names.

Every iOS browser runs on the system WebView, so the Capacitor app's WKWebView may behave the same way (not verified). That is why the native iOS app speaks through the text-to-speech plugin, which lists every voice on the device, and not through Web Speech. Whether that list includes the enhanced Majed and downloaded voices is checked on the device (K5b, K5c).

This rests on Readium's notes on speech synthesis and its voice data (one maintained project), not on Apple's own pages. K5 below closes it.

## Next steps per platform

### Android (phase 2: Linux, no account)

1. Install the Android SDK (Android Studio, or the command-line tools) on the Pop!_OS machine or a CI runner.
2. `npm --prefix native run sync`, then `cd native/android && ./gradlew assembleDebug`.
3. Install with `adb install app/build/outputs/apk/debug/app-debug.apk`. Android's developer verification, starting in 2026 and global in 2027, still allows `adb` installs.
4. Add the plugins, all 8.x to match Capacitor 8: `@capacitor-community/text-to-speech` 8.0.2, `@capacitor/filesystem` 8.1.6, `@capacitor/share` 8.0.3, `@capacitor/preferences` 8.0.1, `@capacitor/app` 8.1.2. They go in `native/package.json`; the web app calls them through `window.Capacitor`, not as imports.
5. Write the Android side of the adapter, calling the plugins through `window.Capacitor` (`src/platform/bridge.ts`):
   - speech through the text-to-speech plugin, because Android System WebView has no `speechSynthesis` at all; `isLanguageSupported('ar')`, and `openInstall()` for `offerInstall()` when no Arabic voice data is installed; each voice's gender from `src/platform/voices.ts`. The plugin speaks the voice at an index in its own list, not by id, so the adapter re-reads the list and passes the index of the chosen voice on every speak
   - save through Filesystem (to the cache folder) and then Share, because Capacitor 8 on Android has no handling for downloads, so the download link does nothing useful; opening a file already works through the file input
   - the write-through mirror into Preferences, by the rule in `src/platform/mirror.ts`, restored at launch when `localStorage` comes back empty
   - a decision on system backup: the generated manifest keeps `android:allowBackup="true"`, so with backup on, Android's Auto Backup can copy the app's data, including the WebView storage with progress, settings, the writing profile and the Claude options (never the key, which is not stored), to the learner's Google account. Keep it, since it may help K6, or leave the WebView storage out with backup rules. This is a reading of Android's defaults, not tested here.
   - the back button through App
6. Before the device run, add the Pen check readouts the checklist needs (below).
7. Run Pen check on a stylus tablet and record pointer type, pressure range, tilt, samples per second and coalesced counts; then work through the device checklist.

### iPhone and iPad (phase 3: needs a Mac or the paid program)

1. Build: with a Mac, Xcode 26 and a free Personal Team give 7-day installs on up to 3 devices. With the Apple Developer Program, a CI job can sign builds for TestFlight. A macOS CI job without signing can compile, but Apple's own routes cannot install the result. A third-party route (AltStore Classic through AltServer on Windows) signs with an Apple ID instead, with 7-day installs and at most 3 such apps on a device; it was not tested with Qalam, and it means giving a third-party tool the Apple ID password.
2. Speech through the same text-to-speech plugin as Android, not the WebView's `speechSynthesis` (see [Arabic speech on Apple devices](#arabic-speech-on-apple-devices)). The plugin speaks with `AVSpeechSynthesizer` over every voice on the device. Web Speech is not used in the native build.
3. Voice gender from `src/platform/voices.ts` (Majed and Tarik male, Mariam and Laila female), since the plugin does not report it; voices chosen by index, as on Android.
4. Saving: Capacitor 8 on iOS has no handling for downloads either, so save through Filesystem then Share, as on Android. The storage mirror and Pen check run as on Android. iPhone and iPad include app data in iCloud and computer backups by default, so the same saved data can be copied there; decide this together with the Android backup setting.
5. Before any store submission: ask before the first Check with Claude sends a page to Anthropic (App Review 5.1.2(i)), and link a privacy policy (5.1.1(i)).
6. Run the iPad checks in Safari and in the app side by side.

### iPad without a Mac (fallback)

Host `dist/index.html` over HTTPS (GitHub Pages works for a public repository, or a private one on a paid plan), add a service worker so it works offline, and use Add to Home Screen. The pen is Safari's. Speech is Safari's Web Speech, with the risk in [Arabic speech on Apple devices](#arabic-speech-on-apple-devices): only the standard Majed, and silence if the enhanced Majed is installed. Before shipping this route, the app should show a message when no Arabic voice is listed (the adapter's `canSpeak('ar')` answers exactly that), and the help text should say not to install the enhanced Majed.

### Mac (phase 4)

If the iPad app goes to the App Store, leave it available on Apple silicon Macs (the default); it then speaks through the plugin as on the iPad. Otherwise use Safari's Add to Dock on the hosted copy, with the same Web Speech risk as the home-screen web app. A separate Mac app would need a Mac to build and the paid program to notarize. Macs have no pen, so this comes last.

## Before the app uses the adapter

- Speech: the adapter sits under `src/audio/tts.ts`. `src/audio/speech.ts` still decides what is said, and choosing a voice by the learner's setting and by gender stays in `tts.ts`.
- Opening the progress file: Settings refuses a file over `MAX_BACKUP_BYTES` before reading it. The adapter's `open()` reads the whole file, so the size limit has to move into the adapter (for example a `maxBytes` option) before Settings uses it.
- Storage: `store` stays synchronous so `src/core/stored.ts` keeps its shape. The native mirror follows the rule in `src/platform/mirror.ts`, so a key added later under `qalam.` is covered without a change.
- Silence: `canSpeak(lang)` is false exactly when no voice for the language is listed, which is when Arabic goes silent today. A later change can use it to tell the learner instead.
- Every change that moves an area onto the adapter keeps the existing unit and browser tests green, and rebuilds `dist/index.html`.

## Costs

| Item                                            | Cost                                                                                    |
| ----------------------------------------------- | --------------------------------------------------------------------------------------- |
| Apple Developer Program (TestFlight, App Store) | $99 a year                                                                              |
| Apple free Personal Team                        | $0, 7-day installs from a Mac, 3 devices                                                |
| Google Play developer account                   | $25 once                                                                                |
| Android limited distribution account            | $0 (Google's pages say 20 or 50 devices)                                                |
| Android install by `adb`                        | $0                                                                                      |
| GitHub macOS runner, private repository         | $0.062 a minute after the $12 a month included (about 193 macOS minutes)                |
| HTTPS host for the iPad fallback                | GitHub Pages: free for a public repository; a private one needs Pro, Team or Enterprise |
| A Mac for iOS builds                            | Not owned now                                                                           |

Prices as published on 2026-12-12.

## Device checklist

Run these on each device before building further on Capacitor. Each item says what to check, when it means stop or change course, and what to do then.

Pen check today shows the live pointer type, pressure, tilt, twist and buttons, and one samples-per-second figure that counts coalesced events. It cannot show K1's coalesced counts, K4's per-stroke range or K3's stroke counts. Before phases 2 and 3, a small Pen check change (its own task) should add: coalesced events per `pointermove` (last, lowest, highest, and how many moves had none), lowest and highest pressure in the last stroke, strokes started, strokes ended by `pointercancel`, and the Web Speech voices for `ar` (name and language) beside the native plugin's list. Where a readout is missing, the item gives a manual method.

- [ ] **K1. Apple Pencil in the app's WKWebView, iPadOS 18.2 or later.** Stop if `pointerType` is not `pen`, or pressure stays the same across a stroke (its lowest equals its highest), or coalesced events per move are 0 for every move of a fast stroke. Then: a native ink capture plugin (UITouch or PencilKit) feeding points to the same scorer; if that is not feasible, a native rewrite of the pad.
- [ ] **K2. Sample rate, app against Safari on the same iPad** (Pen check samples per second, which counts coalesced events). Stop if the app gets less than 80% of Safari's rate, or less than 120 per second. Then: look at the WebView settings; failing that, the K1 change of course.
- [ ] **K3. Scribble and cancelled strokes.** With Scribble on, in Safari and in the app, draw 50 quick separate strokes on a Free write page. Stop if more than 1 stroke is missing (by hand: count the strokes on the page; with the readout: strokes started against 50), or if any stroke ended by `pointercancel` stays on the page as ink. Then: Pen check tells the learner to turn Scribble off; look for a native way to keep Scribble off the pad; a cancelled stroke left as ink goes to a ruling on dropping cancelled strokes (a behaviour change on every platform); if Scribble cannot be kept off and stays on, the K1 change of course.
- [ ] **K4. Pressure from an Android stylus.** Stop if pressure in a stroke stays at 0 or 0.5 for the pen, or its highest value goes above 1 (by hand, without the readout: watch the live pressure bar through a slow press from light to hard). Then: clamp to 0 to 1 in the adapter; if it never changes, accept round-nib ink on Android.
- [ ] **K5a. Arabic speech, stock devices.** Stop if there is no Arabic voice through the native plugin on a stock iPad (no enhanced voices installed), and none on Android after installing Arabic voice data. Also record whether Web Speech lists the standard Majed in Safari and in the app. Then: recorded audio for course words (a content and file size decision).
- [ ] **K5b. Arabic speech with the enhanced Majed installed.** Install the enhanced Majed in Settings, then restart Safari and the app. Stop if (1) Safari, the home-screen web app or the app's Web Speech list no longer has an `ar` voice, or (2) the native plugin's list has no Arabic voice. Then: (1) confirms the risk in [Arabic speech on Apple devices](#arabic-speech-on-apple-devices), so the home-screen and Mac Safari routes need the "no Arabic voice" message and help text before release; (2) recorded audio, as K5a.
- [ ] **K5c. Arabic speech after downloading Mariam, Laila or Tarik.** Stop if the downloaded voice is missing from the native plugin's list. Then: the second speaker stays a pitch-shifted Majed on iOS; no change of course. On every device, also record the plugin's Arabic voice names and check that each gets its gender from `src/platform/voices.ts`. A name in another form (in Arabic script, or spelled another way) gets no gender and falls back to the pitch shift; add that form to the table.
- [ ] **K6. Progress survives an update.** Needs two installable native builds (phase 2 or 3); it tests WebView storage first and the mirror once it exists. Install build N, earn progress, install N+1 over it. Stop if the progress is gone. Then: make the Preferences or Filesystem mirror the main store.
- [ ] **K7. Progress survives storage pressure.** Needs the mirror. Clear only the app's WebView storage (for example with a debug action) and relaunch. Stop if the mirror does not bring progress back. Then: as K6.
- [ ] **K8. Apple account.** Stop if there is no Apple Developer Program membership and no Mac. Then: no native iOS app through Apple's routes; the iPad gets the home-screen fallback, unless the untested third-party route is accepted.
- [ ] **K9. App Review.** Only after a submission. Stop if the app is rejected under guideline 4.2 (minimum functionality). Then: personal distribution only (TestFlight or 7-day installs), or the home-screen fallback.

## CI notes

The workflow in `.github/workflows/ci.yml` is unchanged; nothing in `native/` runs in CI today. These are sketches for later, not tested here.

An optional Linux job that builds an Android debug APK:

```yaml
android:
  name: Android debug APK
  runs-on: ubuntu-latest
  steps:
    - uses: actions/checkout@v4
      with:
        persist-credentials: false
    - uses: actions/setup-node@v4
      with:
        node-version-file: .nvmrc
    - uses: actions/setup-java@v4
      with:
        distribution: temurin
        java-version: '21'
    - uses: android-actions/setup-android@v3
    - run: npm --prefix native ci
    - run: npm --prefix native run sync
    - run: ./gradlew assembleDebug
      working-directory: native/android
    - uses: actions/upload-artifact@v4
      with:
        name: qalam-android-debug
        path: native/android/app/build/outputs/apk/debug/app-debug.apk
        retention-days: 7
```

A macOS job that compiles the iOS app without signing, kept off (`if: false`) because a macOS minute costs about ten times a Linux minute on a private repository:

```yaml
ios-compile:
  name: iOS compile check (off)
  if: false
  runs-on: macos-latest
  steps:
    - uses: actions/checkout@v4
      with:
        persist-credentials: false
    - uses: actions/setup-node@v4
      with:
        node-version-file: .nvmrc
    - run: npm --prefix native ci
    - run: npm --prefix native run sync
    - run: xcodebuild -project App.xcodeproj -scheme App -sdk iphonesimulator -configuration Debug CODE_SIGNING_ALLOWED=NO build
      working-directory: native/ios/App
```

A cheaper step that fits the existing `checks` job: `npm --prefix native ci && npm --prefix native run sync` after `npm run build`, so CI fails if the apps would not carry the committed `dist/index.html`. It needs no SDK.
