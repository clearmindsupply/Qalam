# Qalam on iPhone, iPad and Android

How Qalam can become an app on iPhone, iPad and Android, what is in the repository for that today, and what is left. Back to the [README](../README.md).

The plan comes from the platform study (`program-file/reports/TO-35-findings.md`) and ruling R-80 (`program-file/DECISIONS.md`): wrap the same single `dist/index.html` in [Capacitor](https://capacitorjs.com) 8.7.1, which runs it in the system WebView (WKWebView on Apple devices, Android System WebView on Android), and fill the gaps a WebView leaves with native plugins behind a small platform adapter.

- [What is here now](#what-is-here-now)
- [What is not here yet](#what-is-not-here-yet)
- [The sync check](#the-sync-check)
- [Linux and macOS](#linux-and-macos)
- [Next steps per platform](#next-steps-per-platform)
- [Before the app uses the adapter](#before-the-app-uses-the-adapter)
- [Costs](#costs)
- [Device checklist](#device-checklist)
- [CI notes](#ci-notes)

## What is here now

A scaffold. It changes nothing about how Qalam behaves or how the Windows build works.

- `src/platform/`: the platform adapter. `types.ts` is the interface (storage, speech, saving and opening the progress file, the app pausing and resuming). `web.ts` is the web implementation, which does what the app does in Edge today. `index.ts` has `getPlatform()`, which returns the web implementation, and `nativeShell()`, which tells a Capacitor shell apart from a browser by reading `window.Capacitor`. No screen uses the adapter yet, and it imports no package, so the web app has no new dependency.
- `native/`: the Capacitor project, with its own `package.json` and lockfile (Capacitor 8.7.1 and TypeScript 5.9.3, as dev dependencies only). Nothing in it is part of `npm run build`, `npm run build:windows` or CI.
  - `capacitor.config.ts`: app id `com.clearmindsupply.qalam`, name Qalam, web folder `../dist`, zoom off, and the three settings that decide where saved progress lives (see below).
  - `android/`: the Android Studio project that `npx cap add android` generated (Gradle 8.14.3 wrapper, Android Gradle Plugin 8.13.0, Java 21, minimum Android 7.0 (API 24), target API 36).
  - `ios/`: the Xcode project that `npx cap add ios` generated on Linux (iOS 15 or later, Swift Package Manager, `capacitor-swift-pm` exactly 8.7.1). On Linux the command wrote `ios/App/CapApp-SPM/Package.swift` and nothing more: it ran no CocoaPods step (Capacitor 8 uses Swift Package Manager, and CocoaPods is not installed) and resolved no packages (Xcode does that on a Mac).
  - `scripts/sync.mjs`: the sync check below.

### Saved progress and the app's address

Progress lives in the WebView's `localStorage`, which belongs to the page's origin. In the Capacitor app that origin is `https://localhost` on Android and `capacitor://localhost` on iPhone and iPad, set by `server.androidScheme`, `server.iosScheme` and `server.hostname` in `capacitor.config.ts`. Changing any of them after a release moves the app to a new origin and leaves saved progress behind. They are written out even where they equal Capacitor's defaults, so an upgrade cannot move them quietly.

The study reads this from how origins work and from Tauri's documentation of the same effect; Capacitor's own documents do not state it. Check it on a device before the first release (K6 below).

## What is not here yet

- No Android or iOS build has been run. The Android SDK, Gradle and Xcode are not installed here, and no SDK was downloaded.
- No native plugins. Speech, saving a file, the storage mirror and the Android back button still need them (next steps below).
- No accounts, no signing, no store listings.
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

## Next steps per platform

### Android (phase 2: Linux, no account)

1. Install the Android SDK (Android Studio, or the command-line tools) on the Pop!_OS machine or a CI runner.
2. `npm --prefix native run sync`, then `cd native/android && ./gradlew assembleDebug`.
3. Install with `adb install app/build/outputs/apk/debug/app-debug.apk`. Android's developer verification, starting in 2026 and global in 2027, still allows `adb` installs.
4. Add the plugins, all 8.x to match Capacitor 8: `@capacitor-community/text-to-speech` 8.0.2, `@capacitor/filesystem` 8.1.6, `@capacitor/share` 8.0.3, `@capacitor/preferences` 8.0.1, `@capacitor/app` 8.1.2. They go in `native/package.json`; the web app calls them through `window.Capacitor`, not as imports.
5. Write the Android side of the adapter:
   - speech through the text-to-speech plugin, because Android System WebView has no `speechSynthesis` at all; `isLanguageSupported('ar')`, and `openInstall()` for `offerInstall()` when no Arabic voice data is installed
   - save through Filesystem (to the cache folder) and then Share, because Capacitor 8 on Android has no handling for downloads, so the download link does nothing useful; opening a file already works through the file input
   - a write-through mirror of every `localStorage` key into Preferences, restored at launch when `localStorage` comes back empty
   - the back button through App
6. Run Pen check on a stylus tablet and work through the device checklist.

### iPhone and iPad (phase 3: needs a Mac or the paid program)

1. Build: with a Mac, Xcode 26 and a free Personal Team give 7-day installs on up to 3 devices. With the Apple Developer Program, a CI job can sign builds for TestFlight. A macOS CI job without signing can compile but not install.
2. Speech through the same text-to-speech plugin as Android, not the WebView's `speechSynthesis`. In Safari's Web Speech list, downloaded voices never appear, and installing the enhanced version of a preloaded voice can make that language disappear. Majed is the only Arabic voice preloaded on Apple devices, so a learner who installs enhanced Majed can lose Arabic speech in Safari, and possibly in WKWebView too. The plugin lists every installed voice through `AVSpeechSynthesisVoice.speechVoices()`.
3. Voice gender: `src/audio/tts.ts` tells a man's voice from a woman's by Microsoft voice names. Apple's Arabic voices are Majed and Tarik (male), Mariam and Laila (female); only Laila matches today's lists. The iOS adapter should report each voice's gender, or the lists should learn Apple's names.
4. Saving: Capacitor 8 on iOS has no handling for downloads either, so save through Filesystem then Share, as on Android. The storage mirror and Pen check run as on Android.
5. Before any store submission: ask before the first Check with Claude sends a page to Anthropic (App Review 5.1.2(i)), and link a privacy policy (5.1.1(i)).
6. Run the iPad checks in Safari and in the app side by side.

### iPad without a Mac (fallback)

Host `dist/index.html` over HTTPS (GitHub Pages works for a public repository, or a private one on a paid plan), add a service worker so it works offline, and use Add to Home Screen. Pen and speech are Safari's, including the voice problem in step 2 above.

### Mac (phase 4)

If the iPad app goes to the App Store, leave it available on Apple silicon Macs (the default). Otherwise use Safari's Add to Dock on the hosted copy. A separate Mac app would need a Mac to build and the paid program to notarize. Macs have no pen, so this comes last.

## Before the app uses the adapter

- Speech: the adapter sits under `src/audio/tts.ts`. `src/audio/speech.ts` still decides what is said, and choosing a voice by the learner's setting and by gender stays in `tts.ts`.
- Opening the progress file: Settings refuses a file over `MAX_BACKUP_BYTES` before reading it. The adapter's `open()` reads the whole file, so the size limit has to move into the adapter (for example a `maxBytes` option) before Settings uses it.
- Storage: `store` stays synchronous so `src/core/stored.ts` keeps its shape. The native mirror has to cover every key the app writes: progress, review, settings, stats, badges, the Claude options, the writing profile, practice sets and the open sections of the path.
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

Run these on each device before building further on Capacitor. Each line says what to check, when it means stop or change course, and what to do then. Pen check today shows the pointer type, live pressure, tilt and a samples-per-second figure that counts coalesced events. Some checks need more than that, and say so.

- [ ] **K1. Apple Pencil in the app's WKWebView, iPadOS 18.2 or later.** Stop if `pointerType` is not `pen`, pressure stays the same across a stroke, or `getCoalescedEvents()` is always empty. Then: a native ink capture plugin (UITouch or PencilKit) feeding points to the same scorer; if that is not feasible, a native rewrite of the pad. Needs a Pen check readout of coalesced events per move, which Pen check does not show yet.
- [ ] **K2. Sample rate, app against Safari on the same iPad.** Stop if the app gets less than 80% of Safari's rate, or less than 120 per second with coalesced events counted. Then: look at the WebView settings; failing that, the K1 change of course.
- [ ] **K3. Scribble.** Stop if more than 1 stroke in 50 quick strokes is lost with Scribble on, in Safari or the app. Then: Pen check tells the learner to turn Scribble off; look for a native way to keep Scribble off the pad; if there is none and Scribble stays on, the K1 change of course. Count strokes by hand or add a stroke count to Pen check.
- [ ] **K4. Pressure from an Android stylus.** Stop if pressure stays at 0 or 0.5 for the pen, or goes above 1. Then: clamp to 0 to 1 in the adapter; if it never changes, accept round-nib ink on Android. Needs the lowest and highest pressure per stroke, which Pen check does not show yet.
- [ ] **K5. Arabic speech.** Stop if there is no Arabic voice through the Web Speech API or the native plugin on a stock iPad, or on Android after installing Arabic voice data. Check three cases on the iPad, in Safari and in the app: the stock voices; with the enhanced Majed voice installed; with a downloaded Arabic voice (Mariam, Laila or Tarik) installed. Then: if the native plugin hears Arabic in every case, speech goes through it on iOS as on Android; if no route does, recorded audio for course words (a content and file size decision).
- [ ] **K6. Progress survives an update.** Install build N, earn progress, install N+1 over it. Stop if the progress is gone. Then: make the Preferences or Filesystem mirror the main store. Runs once the mirror exists.
- [ ] **K7. Progress survives storage pressure.** Clear the WebView's `localStorage` and relaunch. Stop if the mirror does not bring progress back. Then: as K6. Runs once the mirror exists.
- [ ] **K8. Apple account.** Stop if there is no Apple Developer Program membership and no Mac. Then: no native iOS app; the iPad gets the home-screen fallback.
- [ ] **K9. App Review.** Stop if the app is rejected under guideline 4.2 (minimum functionality). Then: personal distribution only (TestFlight or 7-day installs), or the home-screen fallback. Applies only after a submission.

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
