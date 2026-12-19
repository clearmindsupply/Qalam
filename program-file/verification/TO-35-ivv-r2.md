VERDICT: PASS WITH FINDINGS | TO-35 | round 2 | confidence: high

Deliverable: `reports/TO-35-findings.md` v2 (fix round 1). The "Fix round 1" section of `reports/TO-35-report.md` was treated as a claim. Code: worktree `/home/claude/wt/TO-35` at 0ec53a1. Rules: TO-35, Charter A-4 (AR-1), R-80, IV&V protocol (SPIKE rule). Scope: round 1 findings F-1 to F-9, plus everything the revision touched: sections 01, 02, 03, 04, 05, 07, 08, 11, 12.1 to 12.4 (including C1 to C6), 13 (M6, M9), 14 (S5, S23, S28, S29 and S60 to S63) and 15. IV&V changed nothing in the worktree. `git status --porcelain` was empty, HEAD was 0ec53a1 and the `dist/index.html` hash was b1441fa6...71ab96e, before and after. The seat's `/tmp/to35r1/` no longer exists. IV&V's runs wrote only under `/tmp/ivv35r2`, and that folder was removed.

Summary: all nine round 1 findings are closed. The F-1 rewrite is accurate:
- The three S17 quotes are exact.
- The consequences for `tts.ts` match the code.
- Native iOS speech now goes through the plugin wherever the plan mentions speech (01, 04, 11, 12.1, 12.3).
- K5a to K5c are specific enough to test.

The C3 gender table matches S18 entry for entry. The C4 bridge methods all exist in Capacitor 8.7.1's injected bridge, and a sketch of 12.2's `src/platform` files typechecks, lints and tests under the repo's own rules with no `@capacitor` import, which keeps within R-80. IV&V's own CORS re-run agrees with the seat's.

Five new MINOR findings are open:
- Following 12.2 item 6 as written fails the root `format:check` (N-1).
- C3's lookup must match on a prefix, and the plugin chooses voices by list index (N-2).
- Three sourcing wording points (N-3 to N-5).

| AC | Result | Evidence |
|----|--------|----------|
| 1 | MET | As in round 1. Changed rows re-read: 02, 03, 04, 05, 07, 08, 11. The new sources S60 to S63 carry URL, grade and date in section 14. The tally of 46 A, 10 B and 7 C (S39 counted as A) checks: 63 rows. |
| 2 | MET | Section 03 table unchanged and still matching BCD 8.1.13 (round 1). The changed bullets (S6 wording, palm rule, cancelled strokes) check against the code and against S6 and S12. |
| 3 | MET | Section 04 rewritten. S17 quotes are exact: "Downloadable voices do not show up in the list returned by the Web Speech API", "when installing higher quality variants of preloaded voices, these voices disappear in Safari", "which means that entire languages could disappear completely". So is "All browsers need to run on the system webview". S60 says `speechVoices()` "Retrieves all available voices on the device" and lists `quality` and `gender` properties. The WKWebView extension is labelled as inference, and S17 does not mention WKWebView. Fallbacks are stated per row. |
| 4 | MET | 12.1 now gives the trade-off against the PWA (five reasons and the costs) and settles the ruling items through R-80. 12.2 adds C1 to C6. 12.3 routes iOS speech through the plugin. In 12.4 the readouts are named, K3 and K4 have manual methods, K5 is split into K5a to K5c, and K6, K7 and K9 are marked conditional. N-1 and N-2 are open against 12.2. |
| 5 | MET | M6 was re-run with Qalam's real headers. M9 reads the npm tarballs. The worktree is clean and the seat's fix-round scratch has been removed. |

ROUND 1 FINDINGS
- F-1 (MAJOR): CLOSED. Checked against S17, S18 and S60, and against tts.ts lines 15-16, 53 and 59 (the pitch line). In 12.3, the iPad, Mac and PWA rows and 12.1 reason 2 all agree. The K5b steps work on a device.
- F-2: CLOSED. 07, 02 and M6 now list `content-type`, `authorization`, `anthropic-version`, `anthropic-dangerous-direct-browser-access` and `anthropic-workspace-id` (claude.ts:203, 207). IV&V's own re-run gives the same results (CHECKS RUN).
- F-3: CLOSED. 01 item 1 and 12.2 item 6 mark the storage effect as inference.
- F-4: CLOSED. Eraser bits (InkPad.tsx:51-52), "pen only" defaulting to on (settings.ts:42), and `accept` (Settings.tsx:88) all match the code. IV&V's grep finds the same 12 `qalam.*` names: nine in localStorage, plus `qalam.claude.key` (removed, claude.ts:44, 104, 109), plus `qalam.path.focus` and `qalam.path.justDone` in sessionStorage (path.ts:122-157). The mirror rule in 05 and C5 matches.
- F-5: CLOSED. Matches the 2021 question and the 2023 replies.
- F-6: CLOSED. 02 and 03 now say cancelled strokes are kept (InkPad.tsx:282-307, 379), and the S12 quote "may need to be rolled back" is exact. K3 checks for it, and the behaviour change is sent to a ruling.
- F-7: CLOSED. The 12.1 trade-off is sound and cites S17, S60, S23, S28, S36, S37 and S53. "Only route" is now scoped to Apple's own documentation. The AltStore route was examined, but its wording raises N-3.
- F-8: CLOSED. The PenLab.tsx:35-49 description is right, the needed readouts are named as a separate task, and the K criteria are rewritten to use them.
- F-9: CLOSED. S23 is regraded B. The 8.x release history checks: 8.0.0 on 2026-01-31, 8.0.1 on 2026-06-07, 8.0.2 on 2026-06-15, no 9.x, and the README badge reads "maintenance/yes/2026". GitHub shows 131 stars and 16 open issues. S28 now cites the 8.x READMEs, and their text is the same as 9.x for every cited passage (diff below). S5 has been reworded. The new grading rule raises N-5.

FINDINGS
- [MINOR] N-1. A `native/` folder built exactly as 12.2 item 6 says fails the root `npm run format:check`, which is part of `npm run check` (the AR-2 check) and of CI. IV&V built it in a scratch copy of 0ec53a1. The `native/package.json` was private, with the four packages at 8.7.1 and engines node >=22. `capacitor.config.ts` had `webDir: '../dist'`, `zoomEnabled: false`, and the schemes written out with the item 6 comment. IV&V then ran `cap add android`, `cap add ios` and `npm run sync`. The copied index.html hashes matched dist (b1441fa6...). `tsc --noEmit` and `eslint .` still pass (exit 0). But `prettier --check .` flagged 8 files: `native/android/app/src/main/assets/capacitor.config.json`, `native/android/app/src/main/assets/public/index.html`, three `native/ios/App/App/Assets.xcassets/**/Contents.json`, `native/ios/App/App/capacitor.config.json`, `native/ios/App/App/public/index.html` and `native/package.json`. Prettier does not read the nested `native/android/.gitignore` or `native/ios/.gitignore`. The root `.prettierignore` covers `dist/` but not `native/`. R-80 does not forbid editing `.prettierignore`.
  Fix: in 12.2 item 6, add `native/android/` and `native/ios/` to `.prettierignore`, and write `native/package.json` in Prettier format.

- [MINOR] N-2. The C3 table is right, but the lookup has to match on a prefix, and the plugin chooses voices by index. The table entries match S18 exactly: Majed and Tarik male, Mariam and Laila female, all `ar-001`. In the Google data, `ar-xa-x-arc` and `ar-xa-x-arz` are labelled female and `ar-xa-x-ard` and `ar-xa-x-are` male. Three things stop a plain exact-match lookup from working. (a) The Google ids the plugin returns as `voiceURI` carry `-network` or `-local` suffixes (S18: `ar-xa-x-arc-network`, `ar-xa-x-arc-local`). (b) Apple voice names carry quality words. `@readium/speech` 0.27.0 has a per-locale table of Apple quality indicators "present in the voice names" (en "Enhanced" and "Premium", ar "محسن" and "استثنائي"; `build/voices/localized.d.ts`, `build/index.js`), and S17 says macOS localizes voice names. So the enhanced Majed will probably not be named plain "Majed" (inference from S18's code; B). (c) The plugin takes `voice?: number`, "The index of the selected voice" (definitions.d.ts:86-89). iOS uses `allVoices[voice]` (TextToSpeech.swift:44), and on Android the order is "guaranteed to remain the same as long as the voices in tts.getVoices() do not change" (TextToSpeech.java:143). So the adapter's `voiceId` has to be turned into an index at speak time.
  Fix: in C3, say that names match on their first word and Google ids on their prefix. Add unit tests for "Majed (Enhanced)", "ar-xa-x-arc-network" and an unknown name (which should give `undefined`, falling back to the pitch shift). In C1's doc comment, note that the native adapter re-reads the voice list and passes the index of `voiceId` on each `speak`.

- [MINOR] N-3. AltStore wording. 01 item 3 says AltStore "signs with a free Apple ID". S61 and S62 say "Apple ID" and never "free". The 7-day expiry and 3-app limit match Apple's free Personal Team limits (S49), so "free" is a reasonable inference, but it is not labelled as one. Separately, 08 quotes "only 3 sideloaded apps", which is not verbatim. S62 reads "you can only have 3 sideloaded apps installed on a device at a time". The other AltStore quotes check: "expire after 7 days" and "sent only to Apple" (bold in the source).
  Fix: label "free" as inference or drop it, and correct the quote.

- [MINOR] N-4. S63 is described as "one forum thread asks the same question without an answer" (04). It asks something different. The thread asks for an API that lists voices available to download but not yet downloaded. Its poster states that `speechVoices()` "returns all available voices on the device, but not a full list of voices available via download". That is weak C-grade support for the study's reading, not an open question. Fix: reword.

- [MINOR] N-5. The new rule ("a community plugin is graded B as a source") is not applied to S29, `@capacitor-community/electron`, which stays A. The claim S29 supports is the project's own statement about itself ("This project is currently unmaintained"), which can justify A for that one claim, but the convention does not say so. Fix: grade S29 B, or state the exception in the conventions line.

JUDGEMENTS (SPIKE rule, round 2)
- Recommendation and evidence: the Capacitor-against-PWA case in 12.1 now follows from sections 04, 05 and 11. The costs are stated, including that K8 makes the PWA the iPad route, with its speech risk told to Cal.
- Fair treatment: 01 item 4 now treats both speech plugins as community plugins (S23 and S35 both B). The PWA's strengths are listed before the reasons it is not the primary route.
- R-80 buildability:
  - No runtime dependency: met. The sketch has no `@capacitor` import in `src/`.
  - `native/` kept separate: met. The root `tsconfig` include list does not reach `native/`. ESLint lints `native/capacitor.config.ts` and passes.
  - Bridge typed locally: met. C4's `declare global { interface Window { Capacitor?: ... } }` compiles under strict and `noUnusedLocals`.
  - Bridge methods: in Capacitor 8.7.1, `native-bridge.js` sets `cap.getPlatform` (822), `cap.isPluginAvailable` (824), `cap.isNativePlatform` (825) and `cap.nativePromise` (1001). The Android and iOS copies are identical.
  - Plugin list: `isPluginAvailable` reads `Capacitor.Plugins`, which the native `JSExport` fills for each registered plugin (JSExport.java and JSExport.swift: `var p = (a.Plugins = a.Plugins || {})`), so it works without `@capacitor/core`.
  - The one gap is N-1.
- Rough edges labelled: yes. 15 adds the Apple Web Speech risks as a single B source, not observed; WKWebView as inference; `speechVoices()` coverage read from Apple's wording; AltStore untested for Qalam's IPA.
- Fabrication sweep on new and changed material: clean.
  - Every API named exists: `speechVoices`, `quality`, `gender`, `identifier`, the plugin fields at TextToSpeechPlugin.swift:70-74 and TextToSpeech.java:206-208, and the four bridge methods.
  - The package versions and dates check.
  - S60 to S63 exist and say what is claimed, apart from N-3 and N-4.
- Placeholder and standard sweep on both files: no TODO, TBD, XXX, lorem or "[insert"; no U+2014 or U+2013; no exclamation marks.
- Scope: no extra work. Concern (2) in the report, dropping cancelled strokes, is correctly left to a ruling and not done.

CHECKS RUN
- Read the report's "Fix round 1" section and all 382 lines of findings v2.
- Worktree before and after: `git status --porcelain` 0 lines, HEAD 0ec53a1, `sha256sum dist/index.html` b1441fa6...71ab96e. `/tmp/to35r1` is absent.
- Code: `grep -rhoE "'qalam\.[A-Za-z0-9.]+'" src` (tests excluded) gave 12 names. A localStorage and sessionStorage grep sorts them into nine in localStorage, one removed and two in sessionStorage. Also checked: settings.ts:40-44, tts.ts:50-62, claude.ts:38, 44, 203, 207.
- `npm pack` (not installed) of text-to-speech 8.0.2, preferences 8.0.1 and 9.0.2, share 8.0.3 and 9.0.2, filesystem 8.1.6 and 9.0.0, `@capacitor/android` and `@capacitor/ios` 8.7.1, and `@readium/speech` 0.27.0.
  - Plugin: TextToSpeechPlugin.swift:64-80 (`default`, `lang`, `localService`, `name`, `voiceURI` = `identifier`), TextToSpeech.java:203-211 (`voiceURI` = `getName()`, `name` = display language and country), definitions.d.ts:86-89 (`voice?: number`, an index), TextToSpeech.swift:44, TextToSpeech.java:143.
  - READMEs: `diff` of preferences lines 3 to 13, 8.0.1 against 9.0.2, is identical. The share README text at lines 16 and 126 is identical between 8.0.3 and 9.0.2. The filesystem README line 123 is the same in 8.1.6 and 9.0.0.
  - Bridge: native-bridge.js lines 818-828 and 999-1003. `diff` of the Android and iOS bridge files shows them identical. JSExport.java:60-80 and JSExport.swift:70-105 fill `Capacitor.Plugins` and `PluginHeaders`.
  - Readium: the ar voice data has gender fields as in C3. `build/voices/types.d.ts` has `localizedName`, and `localized.d.ts` plus the quality indicator table in `build/index.js` (N-2).
- `npm view @capacitor-community/text-to-speech time` and `versions`: 6.0.0, 6.1.0, 8.0.0 (2026-01-31), 8.0.1 (2026-06-07), 8.0.2 (2026-06-15); no 9.x.
- CORS, IV&V's own run: `curl -X OPTIONS https://api.anthropic.com/v1/messages` with `Access-Control-Request-Headers: content-type,authorization,anthropic-version,anthropic-dangerous-direct-browser-access,anthropic-workspace-id`, for `capacitor://localhost`, `https://localhost`, `tauri://localhost`, `http://tauri.localhost` and `null`. Each returned HTTP/2 200, allow-origin `*`, all five headers in allow-headers, and max-age 7200. No key and no body were sent.
- Buildability (N-1 and the R-80 judgement):
  - Setup: `git archive 0ec53a1` into `/tmp/ivv35r2/wt`, which is not a repository, with node_modules symlinked to the shared install.
  - Baseline: `tsc --noEmit` OK, `eslint .` OK, `prettier --check .` OK.
  - Built `native/` per 12.2 item 6: `npm install` (95 packages), `cap add android`, `cap add ios`, `npm run sync`. The hashes match.
  - With `native/` in place: `tsc` OK, `eslint .` exit 0 (it lints `native/capacitor.config.ts` and the `public/cordova*.js` files), `prettier --check .` warns on 8 files.
  - Added sketches of `src/platform/{types,bridge,voices,mirror,web,index}.ts` per items 1 to 4 and C1 to C5, plus `voices.test.ts`. `tsc --noEmit` OK and `eslint src/platform` OK. `vitest run src/platform` gave 1 passed, with `cacheDir` redirected to scratch; the shared `node_modules/.vite` was unchanged (still dated Nov 23). No `@capacitor` import in `src`.
- Sources opened this round: S17 (four exact-string checks), S60 (Apple `AVSpeechSynthesisVoice`, the Markdown page), S61 and S62 (AltStore), S63 (Apple forum 758460), S23 (GitHub: 131 stars, 16 open issues). S12's quote was re-used from the round 1 check.
- Sweeps: dashes, placeholders and exclamation marks are all 0 in both files. Grade tally: 45 A, 1 A/B (S39), 10 B, 7 C, which is 63.
- Cleanup: `rm -rf /tmp/ivv35r2`.

LIMITS
- Still no device, so F-1's risk and the C3 name forms rest on S17 and S18 (B) and on S60's wording, as the study says. N-2(b) is an inference from Readium's code, not an observed voice name.
- The fetch service served stored copies: S17 from 2026-12-12, S60 from 2026-12-09, S63 from 2026-10-26, S23's GitHub page from 2026-12-12. S61 and S62 were fetched on 2026-12-12.
- The `src/platform` files IV&V compiled are its own sketches of 12.2, not TO-37's code. `npm run build` and the browser tests were not run on the sketch: the files are not imported, and item 5 already covers the dist rebuild.
- No Gradle or Xcode build was run (no SDKs). The AltStore route was not tested.
- The CORS re-run went through the session's egress gateway.
- High-stakes double check: not triggered, for the same reasons as round 1. The PM decides.
