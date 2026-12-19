# TO-37 report / INFRA / Apple and Android scaffold (Capacitor 8, platform adapter)

Program PATH, phase REACH (A-4) | Seat INFRA (opus) | worktree /home/claude/wt/TO-37, branch wt/TO-37, from e31bc34

Recorded by the PM from the seat's returned text: the harness refused the seat's own write of this report.

## STATUS

DONE WITH CONCERNS. Seven commits on wt/TO-37, not pushed, no agents dispatched:

- dc0548d feat(platform): add the platform adapter interface and its web implementation
- fa46682 chore(native): add the Capacitor 8.7.1 project for iPhone, iPad and Android
- c4fd1de docs(platforms): add the iPhone, iPad and Android guide and link it from the README
- 5234f80 feat(platform): bridge types, Arabic voice genders, mirror rule, stricter canSpeak (C1 to C5)
- 026adc1 chore(native): say that a scheme change leaves saved progress behind (item 6 wording)
- 897043a docs(platforms): add the Apple speech risk, K5a to K5c and the v2 checklist (C6)
- bdc412f fix(platform): match Arabic voices by name prefix and id prefix, and say the plugin speaks by index (N-1, N-2)

## FILES

- src/platform/types.ts: the TO-35 12.2 interface, unchanged in shape, with doc comments; PlatformSpeech says native apps speak through the TTS plugin on iOS and Android, web.ts is the speech implementation only in a browser, and the native adapter passes the index of voiceId on each speak.
- src/platform/web.ts: store (localStorage; a full or blocked store is silent; persist() uses navigator.storage.persist()); speech (tts.ts prefix filter and voice order: natural ar-SA, natural, online, first; Arabic with no voice stays silent; rate 0.9; timeout 2000 + 200 ms per character; speak() cancels what is playing; a line cut off resolves false; canSpeak is voices(lang).length > 0); files (Blob plus download link, URL revoked after 10 s, returns 'saved'; a hidden file input opens files, null on cancel or no file, rejects on a read error); lifecycle (visibilitychange and pagehide, plus pageshow persisted for a back-forward cache restore, once per pause or resume; no onBack on the web).
- src/platform/index.ts: getPlatform() returns the memoized web platform; nativeShell() reads window.Capacitor and returns 'ios', 'android' or null.
- src/platform/bridge.ts: CapacitorBridge (isNativePlatform, getPlatform, isPluginAvailable, nativePromise) and Window.Capacitor?, checked against native-bridge.js lines 821 to 825 and 1001.
- src/platform/voices.ts: ARABIC_VOICES (Apple Majed and Tarik male, Mariam and Laila female; Google ar-xa-x-arc and arz female, ard and are male); Apple names match on the first word, Google ids on prefix; findArabicVoice returns the matched entry; matchArabicVoices gives each match's index in the plugin's list; withGender fills gender. Data checked against the @readium/speech 0.27.0 tarball.
- src/platform/mirror.ts: MIRROR_PREFIX 'qalam.', MIRROR_EXCLUDED ['qalam.claude.key'], isMirroredKey(); no mirror yet.
- Tests: src/platform/web.test.ts, index.test.ts, voices.test.ts, mirror.test.ts.
- native/package.json and package-lock.json: private; devDependencies @capacitor/cli, core, android, ios at 8.7.1, plus typescript 5.9.3; engines node >=22; all 96 resolved URLs on registry.npmjs.org.
- native/capacitor.config.ts: appId com.clearmindsupply.qalam, appName Qalam, webDir ../dist, zoomEnabled false, server.hostname 'localhost', androidScheme 'https', iosScheme 'capacitor', each scheme commented "changes the WebView origin, so saved progress is left behind".
- native/android/: as `npx cap add android` generated it (exit 0); Gradle 8.14.3, AGP 8.13.0, minSdk 24, target and compile 36, applicationId com.clearmindsupply.qalam; gradlew committed 100755.
- native/ios/: as `npx cap add ios` generated it on Linux (exit 0): the Xcode project, dist copied to ios/App/App/public, capacitor.config.json, Package.swift (capacitor-swift-pm exact 8.7.1, iOS 15); SPM path, no CocoaPods, no Podfile; no xcodebuild and no SPM resolution (pod, xcodebuild, swift, xcrun not on PATH).
- native/.gitignore: node_modules, Gradle and Xcode output, apk, aab, ipa, xcarchive, jks, keystore, p12, mobileprovision.
- native/scripts/sync.mjs: `cap sync` with stdin ignored (no prompt, no telemetry), then fails unless every index.html under both copy folders hashes as dist/index.html, or if either copy is missing; exports checkCopies.
- docs/platforms.md: what is here and not; saved progress and the origin; the mirror rule; the sync check; Linux against macOS; Node 22 and Capacitor 9; Arabic speech on Apple devices (C6); next steps per platform (native TTS on iOS too, the untested AltStore route) and what must change before adoption; costs; K1 to K9 as a checklist with K5a to K5c; CI sketches (Android APK job, disabled macOS compile job, sync step).
- README.md: one line in Develop linking to docs/platforms.md.
- .prettierignore and eslint.config.js: native/android/ and native/ios/ ignored (IV&V r2 N-1).
- dist/index.html: rebuilt; the only change from e31bc34 is the source fingerprint (d8fdd70 to 9ceaec6); size unchanged at 1,006,781 bytes; SHA-256 b8af5e1c...20af.

## EVIDENCE (HEAD bdc412f)

- npm run typecheck, lint, format:check (also with the synced copies on disk), test (34 files, 356 tests), build: all exit 0.
- Two builds byte-identical (cmp); `git diff --word-diff e31bc34 -- dist/index.html` shows one changed token, the fingerprint.
- `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/storage.spec.ts`: exit 0, 6 passed; speech.spec.ts: exit 0, 7 passed.
- npm --prefix native ci: exit 0; npm --prefix native run sync: exit 0, dist and both copies at b8af5e1c...20af.
- Fresh clone of wt/TO-37 with no root node_modules: native ci 0, sync 0, git status clean afterwards.
- Failure paths: sync with native/ios moved away exits 1 ("ios/App/App/public/index.html is missing."); checkCopies on an edited Android copy exits 1 ("does not match dist/index.html").
- npm run build:windows: exit 0 (Go 1.24.7 present); x64 6b1a1a6a..., arm64 bdc0024b..., Qalam.html b8af5e1c....
- `git diff --stat e31bc34 --` on .github, tools, package.json, package-lock.json, .nvmrc, vite.config.ts, src/audio, src/core/stored.ts, every TO-30 and TO-31 file, tests/e2e: empty.
- Nothing outside src/platform imports it (grep exit 1); a unit test checks platform files import only relative paths.
- CI's T-08 sink grep on src/: none found.
- Mutation check: removing the cancel, the pause dedupe, and making the voice filter case-sensitive failed 7 tests; restored, all pass.
- No em or en dashes in new files; no Capacitor sysconfig written.

## LIMITS

- Full browser suite not run (load average 10 to 11 on 2 cores, as the order allows); storage and speech specs passed alone.
- No Gradle or Xcode build (out of scope); the CI YAML in the doc is an untested sketch.
- Apple voices matched by the English first word; macOS localizes voice names and Arabic quality words exist (IV&V r2), so a localized name would not match; K5 covers it on a device.
- open() reads the whole file; Settings checks MAX_BACKUP_BYTES first, so adoption needs a size option (stated in the doc and types.ts).
- The origin and storage effect is inference, as in the study; K6 checks it.

## NOT DONE

- No CHANGELOG entry (no learner-visible change).
- No native plugins, native adapter, mirror, or Pen check readouts, as ordered.

## CONCERNS

1. typescript 5.9.3 added to native devDependencies (the CLI needs it to read capacitor.config.ts; keeps native/ self-contained, proven by the fresh clone).
2. Root .prettierignore and eslint.config.js changed; may conflict with TO-36's eslint.config.js edits at merge.
3. Additions beyond the letter: server.hostname written out (the default, part of the origin); matchArabicVoices and isMirroredKey helpers; pageshow in web lifecycle.
4. Per C2, canSpeak('en') is false with no English voice listed, though speak('en') still reaches the browser default (documented).
5. `npx cap` run by hand in an interactive terminal turns Capacitor telemetry on by default; the sync script avoids it and the doc says to run `npx cap telemetry off` first.
6. After a fresh clone, run `npm --prefix native run sync` before Gradle or Xcode (Capacitor's own .gitignore files leave generated plugin folders out).
