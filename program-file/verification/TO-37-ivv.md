VERDICT: PASS WITH FINDINGS | TO-37 | round 1 | confidence: high

Deliverable: commits dc0548d..bdc412f on wt/TO-37 (worktree /home/claude/wt/TO-37), against base e31bc34. Claim: reports/TO-37-report.md. Rules: TO-37, Charter A-4 (AR-2), R-80, R-84, TO-35 findings 12.2 with C1 to C6, TO-35 IV&V round 2 notes N-1 and N-2, CLAUDE.md. IV&V changed nothing in the worktree: before and after, `git status --porcelain` was empty, HEAD was bdc412f and dist/index.html hashed b8af5e1c...20af. The runs refreshed only ignored paths that already existed (native/node_modules and the synced copies). Scratch work was in /tmp/ivv37 and has been removed.

Summary: every acceptance criterion is met. The adapter matches the 12.2 interface exactly and carries C1 to C6 and the N-1 and N-2 fixes. The web implementation reproduces today's storage, voice choice and download code line for line. The generated android/ and ios/ projects are byte-identical to a fresh `cap add` from the committed config. The sync check fails when it should. dist is reproducible, and it differs from e31bc34 in the 7-byte fingerprint only. The Windows build reproduces the seat's installer hashes. Four MINOR findings are open: two .gitignore gaps for signing material, one inaccurate CI sentence in the doc, an unstated Android and iOS backup path, and an unstated limit on Apple voice names.

| AC | Result | Evidence |
|----|--------|----------|
| 1 | MET | types.ts:17-116 matches the 12.2 interface member for member. web.ts implements it. index.ts:12-37 has getPlatform() and nativeShell(), and nativeShell reads `window.Capacitor?.isNativePlatform?.()` through bridge.ts types. C1 is at types.ts:47-59, C2 at web.ts:143-145 with tests at web.test.ts:274-290, C3 in voices.ts with 14 tests, C4 in bridge.ts, and C5 in mirror.ts. 57 platform tests pass. No file outside src/platform imports it (grep exit 1). Root package.json, package-lock.json and .nvmrc are unchanged. index.test.ts:56-65 checks that platform files import only relative paths. |
| 2 | MET | native/package.json is private, pins the four @capacitor packages at 8.7.1 (plus typescript 5.9.3, accepted under R-84) and sets engines node >=22. Lockfile v3 has 96 packages, all from registry.npmjs.org, all with integrity, none with install scripts, and `npm audit` reports 0. The capacitor.config.ts values match the TO and Capacitor 8.7.1's declared defaults, and each scheme has its comment. `npm --prefix native ci` and `run sync` exit 0 in the worktree and in a fresh clone with no root node_modules. All 73 committed android/ and ios/ files are byte-identical to `cap add android` and `cap add ios` re-run in scratch. |
| 3 | MET | Two builds are byte-identical (cmp). `cmp -l` against e31bc34's dist gives 7 bytes, all in the fingerprint token, d8fdd70 to 9ceaec6 (vite.config.ts:21-48 hashes src/**). The size is unchanged at 1,006,781 bytes. `git diff e31bc34..HEAD -- .github tools package.json package-lock.json .nvmrc vite.config.ts tsconfig.json` is empty. `npm run build:windows` (Go 1.24.7) gives x64 6b1a1a6a..., arm64 bdc0024b... and Qalam.html b8af5e1c..., the same as the seat's report. dist was rebuilt in each of the three commits that touch src/. |
| 4 | MET | docs/platforms.md has next steps per platform (94-125), the Linux and macOS table (68-80), costs (135-148), K1 to K9 with K5a to K5c as a checklist (150-166, matching 12.4 row for row), the sync check (52-66), C6 (82-92) and CI notes (168-221). All 13 in-page anchors resolve. README.md:97 adds one line in Develop. The findings below are wording gaps, not missing sections. |
| 5 | MET | typecheck, lint and format:check exit 0 (with the synced copies on disk). `npm test`: 34 files, 356 tests, exit 0. `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/storage.spec.ts tests/e2e/speech.spec.ts`: 13 passed (6 storage, 7 speech), exit 0, at load average 10.8. |

FINDINGS
- [MINOR] F-1. native/.gitignore misses two kinds of signing secret. `git check-ignore` in a fresh clone shows `*.jks`, `*.keystore`, `*.p12`, `*.mobileprovision`, `local.properties` and APK output are ignored. Two secret-bearing names are not:
  - `native/ios/AuthKey_ABC123.p8`, an App Store Connect or APNs private key, which the TestFlight CI route in docs/platforms.md:112 would use.
  - `native/android/keystore.properties`, where Android's signing guide puts keystore passwords.
  Separately, Capacitor 8.7.1's config accepts `android.buildOptions.keystorePassword` and `keystoreAliasPassword` (cli declarations.d.ts:226, 238). Set there, a password would land in the committed capacitor.config.ts.
  Fix: add `*.p8` and `keystore.properties` under "Signing material never goes in the repository" in native/.gitignore. Add one line to docs/platforms.md saying signing passwords go in command-line flags or environment variables, never in capacitor.config.ts.

- [MINOR] F-2. docs/platforms.md:29 says nothing in native/ "is part of `npm run build`, `npm run build:windows` or CI". That is not quite true. CI's checks job runs `npm run lint` and `npm run format:check` over the repository (ci.yml:29-30). ESLint covers native/capacitor.config.ts and native/scripts/sync.mjs, and Prettier covers those two plus native/package.json (`prettier --file-info`: not ignored).
  Fix: write "CI lints and format-checks native/capacitor.config.ts, native/scripts/sync.mjs and native/package.json; nothing in native/ is installed, synced or built in CI."

- [MINOR] F-3. The doc does not state that the OS can back up app data. The generated AndroidManifest.xml keeps Capacitor's `android:allowBackup="true"`, byte-identical to the template. With device backup on, Android's Auto Backup can copy the app's data directory to the learner's Google account. On iOS, device and iCloud backups include app data by default. Either way, that would take the WebView's localStorage: progress, settings, the writing profile and the Claude options. It would not take the Claude key, which is never stored. That backup covers the WebView folder is IV&V's reading of the platform defaults; it was not tested. No code in the scaffold sends data. But docs/platforms.md describes saved progress in detail (35-41) and never names this path, and it bears on K6 and K7.
  Fix: add one line beside the mirror step in the Android next steps. It should name allowBackup="true" (and the iOS backup default) as a phase 2 decision: keep it, since it may help K6, or exclude WebView storage with backup rules.

- [MINOR] F-4. The limit on Apple voice names is not stated where it will be checked. voices.ts:66-70 matches Apple voices on the first word of the name. So "Majed (Enhanced)" and "Majed (محسن)" both match, and the Readium 0.27.0 data agrees: base names Majed, Tarik, Mariam and Laila, with only the quality word localized ("محسن", "استثنائي"). A name localized into Arabic script, or spelled differently, returns undefined and falls back to the pitch shift. That fallback is safe. Older iOS lists are reported to spell it "Maged", which IV&V could not confirm from a source in this run. The report's LIMITS says "K5 covers it on a device". But K5a to K5c (docs/platforms.md:160-162) check only that an Arabic voice is listed, not that voices.ts names it, and neither voices.ts nor the doc states the limit.
  Fix: add one sentence to voices.ts's doc comment and to K5c. Record the plugin's Arabic voice names on each device, confirm each gets its gender from voices.ts, and add any other name form seen there to the table.

R-84 DEPARTURES (judged)
- typescript 5.9.3 in native devDependencies: accepted. The CLI resolves `typescript` from the native folder to read capacitor.config.ts (cli dist/config.js:84-89, error text "you must install TypeScript in your project"). The fresh clone with no root node_modules syncs only because of it.
- server.hostname 'localhost': accepted. It equals the documented default (declarations.d.ts:528-541) and is part of the origin. Writing it out guards it against a change of default.
- matchArabicVoices: accepted. It is the index lookup N-2(c) asked for and is tested (voices.test.ts:167-186).
- isMirroredKey: accepted. It makes the C5 rule testable, with tests covering all nine keys and the excluded key.
- pageshow: accepted. Without it, onPause and onResume would not fire again after a back-forward cache restore (web.test.ts:454-484).
- Root .prettierignore and eslint.config.js: accepted as the N-1 fix. Both are limited to native/android/ and native/ios/. The merge with TO-36 could not be checked here because TO-36 is not on this branch.

CODE REVIEW AGAINST TODAY'S APP
- store matches the try/catch pattern of progress.ts:60-66 and settings.ts:83-89. persist() is new: the interface asks for it, the app does not call it, and it is tested.
- Voice choice: pick() (web.ts:43-53) is tts.ts:36-43 with the Settings choice passed in as voiceId. The utterance fields, the rule that English may play with no listed voice, the rate of 0.9 and the timeout of 2000 + 200 ms per character all match tts.ts:51-90. Gender choice and the pitch shift stay in tts.ts, as the doc says (127-129).
- One difference: speak() always cancels first, like tts.speak, while tts.speakAsync queues. On today's only async path (LessonOverview.tsx:50-60, which stops first and then awaits each line), this changes nothing. It would cut a line short only if the timeout fired before a voice finished. The interface comment states the behaviour (types.ts:63-67). Observation, not a finding.
- save() is the Settings.tsx:34-44 sequence with the same 10 s revoke. open() uses the same accept string as Settings.tsx:88. That open() reads files of any size is stated in types.ts:87-92 and docs:130. A caller must also call open() inside the click handler, as Settings does, or the picker will not open. Worth saying at adoption.
- getPlatform().id is 'web' inside a native shell. This is stated and tested (index.ts:42-48, index.test.ts:50-53).
- The bridge line numbers (821-825, 1001) are correct, and the Android and iOS native-bridge.js files are identical.
- The table is right against its source: Readium 0.27.0's ar data (opened from the npm tarball) has Majed and Tarik male and Mariam and Laila female (ar-001), and Google ar-xa-x-arc and arz female and ard and are male, with -network and -local nativeIDs. The lookup handles id suffixes, case, the long Chrome name, and the English and Arabic quality words. It rejects ar-xa-x-arcx, Majedi and other languages.

SECURITY SKIM
- No secrets: no keys, tokens or private key blocks in the 61 changed text files. The only hit was the word "password" in docs:112 (AltStore warning). The iOS project has no DEVELOPMENT_TEAM.
- Telemetry: the CLI sends metrics only when stdin, stdout and stderr are all TTYs (telemetry.js:110-118, term.js:29, utils-terminal info.js:37). sync.mjs:59 ignores stdin, so no metric is sent and no sysconfig is written. No Capacitor sysconfig exists on this host after IV&V's runs, and the doc warns to run `npx cap telemetry off` before using `npx cap` by hand.
- Generated projects: MainActivity is an empty BridgeActivity, and AppDelegate has empty hooks. The only permission is INTERNET (needed for the Claude call). google-services is applied only if a google-services.json exists, and none does. No analytics code. Backup is F-3.
- Supply chain, an observation for phase 2: the Gradle wrapper has no `distributionSha256Sum` (template default; Gradle is not run in this TO).
- src/platform makes no fetch, beacon or socket calls. CI's T-08 sink grep on src/ exits 1 (none found).

SWEEPS
- Fabrication: every API, option and version named checks against the installed packages or npm. The config options and defaults are in the CLI declarations. Capacitor 9.2.0 needs node >=24.0.0. The latest 8.x plugins are text-to-speech 8.0.2, filesystem 8.1.6, share 8.0.3, preferences 8.0.1 and app 8.1.2. The CLI uses SPM by default, and the pod step runs only for CocoaPods (index.js:30-37, ios/update.js:282-289). The project uses Java 21. The doc's twelve storage names match the source at this base.
- Placeholders: none (no TODO, TBD, XXX, FIXME, lorem or "[insert" in the changed files).
- Standard: no U+2014 or U+2013 in the changed files. The doc uses sentence-case headings, and its one "!" is in "Pop!_OS". The commits are Conventional Commits with both trailer lines.
- Scope: no unrequested work beyond the R-84 items. No CHANGELOG entry is needed, since no learner sees a change. Note for the R-79 DOCS follow-up, not a finding against this TO: the README "Layout" block (README.md:103-121) does not list src/platform/, native/ or docs/. TO-37 limited the README change to one line.

CHECKS RUN   (in /home/claude/wt/TO-37 unless noted)
- `npm run typecheck`, `lint`, `format:check`: exit 0, 0, 0.
- `npm test`: exit 0, 34 files, 356 tests (platform: web 34, voices 14, mirror 3, index 6).
- `npm run build` twice: exit 0 both times. cmp identical, sha256 b8af5e1c92181058bc09ffc44ae21c3fc6ee496f96b0706d1192cf14992e20af. `cmp -l` against `git show e31bc34:dist/index.html`: 7 bytes at offsets 914754-914760. word-diff `Z5="d8fdd70"` to `Z5="9ceaec6"`.
- `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/storage.spec.ts tests/e2e/speech.spec.ts`: exit 0, 13 passed.
- `npm --prefix native ci`: exit 0, 96 packages, 0 vulnerabilities. `npm --prefix native run sync`: exit 0, dist and both copies at b8af5e1c...; `git status` clean afterwards.
- Fresh clone (`git clone --branch wt/TO-37` into /tmp/ivv37/clone, no root node_modules): native ci exit 0, sync exit 0, status clean.
- Break tests in the clone:
  - edited android copy, then checkCopies: exit 1, "does not match dist/index.html".
  - extra nested ios copy that differs: exit 1, caught.
  - sync with native/ios moved away: exit 1, "ios/App/App/public/index.html is missing." (`cap sync` itself exited 0).
  - sync with dist/index.html missing: exit 1, "cap sync failed".
  - plain sync after edits: exit 0, because `cap sync` recopies.
- Regeneration: `cap add android` and `cap add ios` with stdin from /dev/null in scratch, from the committed package.json, lockfile and config. All 73 committed files are byte-identical. The extra files are only those Capacitor's own .gitignore files leave out.
- `tsc --noEmit --strict` on native/capacitor.config.ts with native's TypeScript: exit 0. The generated capacitor.config.json on both platforms holds the five values.
- `npm run build:windows` in the clone (node_modules linked): exit 0, hashes as in AC3.
- Mutations in the clone, restored afterwards: canSpeak returning true failed 3 tests; exact-match Google ids plus full-name Apple matching failed 5.
- Unchanged-file checks: `git diff --stat e31bc34..HEAD` on .github, tools, root package files, src/audio, src/core/stored.ts, the 18 TO-30 and TO-31 paths, tests/, CHANGELOG.md and CLAUDE.md is empty. The three TO-30 and TO-31 files that do not exist at base are not created on the branch.
- `npm pack @readium/speech@0.27.0` (not installed): ar voice data and the Apple quality-word table (index.js:681). `npm view` for the Capacitor and plugin versions.
- Two web searches for the "Maged" spelling (Apple forums, Readium docs): inconclusive.

LIMITS
- No device, Gradle or Xcode build, as in the TO. The backup behaviour in F-3 and the Apple name forms in F-4 are readings of platform defaults and Readium's data, not observed on a device.
- The full browser suite was not run, as the TO allows for a loaded host (load average 10.8). Only the two specs named were run.
- The merge of eslint.config.js with TO-36 could not be checked, because TO-36's change is not on this branch.
- The CI YAML sketches were not run. The doc labels them untested.
- During the root checks, the proxy logged refused connections to accounts.google.com and android.clients.google.com. They came from another session's headless Chromium (pid 5419, started outside IV&V's runs), not from this deliverable.
- High-stakes double check: IV&V does not judge this scaffold high-stakes. It carries no personal data and adds no security control beyond .gitignore. The PM decides.
