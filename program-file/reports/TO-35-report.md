# TO-35 report / INTEL / Reaching iPhone, iPad, Mac and Android: options study

Program PATH, phase REACH (A-4) | Seat INTEL (opus) | Class SPIKE | worktree `/home/claude/wt/TO-35`, branch `wt/TO-35` at `0ec53a1` | 2026-12-12

## STATUS

DONE WITH CONCERNS (fix round 1 complete; see the last section). Recommendation: Capacitor 8.7.1 for iPhone, iPad and Android, behind a platform adapter (store, speech, files, lifecycle) with a web implementation now; Mac later through the iPad app on Apple silicon or Safari Add to Dock; PWA as the iPad fallback when there is no Mac or Apple account; Tauri 2 not chosen; a native or React Native rewrite only if an iPad pen kill criterion fires. No commits, no push, no agents. Worktree clean.

Concerns: (1) no device was available, so every pen, speech and storage claim for iPadOS, iOS, macOS and Android is documentary and needs the device checks in findings 12.4; (2) Android System WebView has no `speechSynthesis` at all, so the Capacitor Android build is silent in Arabic until the native text-to-speech plugin is wired; (3) iOS builds need macOS and Xcode, and memory records no Mac, so a native iPad build needs either a Mac or the $99 a year Apple program; without both, the iPad route is a hosted PWA; (4) Capacitor 9 (current) needs Node 24 and the repo pins Node 22, so the recommendation pins 8.7.1 pending a ruling; (5) Scribble on iPadOS is the most likely pen failure and has no web-side fix in the sources found.

## FILES

Written (main checkout, not committed):
- `/home/claude/qalam/program-file/reports/TO-35-findings.md` (findings: sections 01 to 15)
- `/home/claude/qalam/program-file/reports/TO-35-report.md` (this report)

Worktree: no tracked file changed; `git status --short` empty after cleanup. Scratch directories `/home/claude/wt/TO-35/scratch-TO35/` and `/tmp/to35dl/` were created and removed. `dist/index.html` SHA-256 unchanged: `b1441fa663c52a099293a6341a6085df351f28e6ccdd14fde2f0adc1971ab96e`.

## EVIDENCE

Acceptance 1 (every section 3 question per option and platform): findings sections 03 to 11, with the options table in 11.
Acceptance 2 (pen in Safari and WKWebView on iPadOS, Chrome and Android System WebView, with pressure, tilt and coalesced events): findings 03. BCD 8.1.13: pressure and tilt from 13 on Safari iOS and WKWebView, from 55 on Chrome Android and Android WebView; `getCoalescedEvents`, `getPredictedEvents`, `altitudeAngle`, `azimuthAngle` from 18.2 on Safari iOS and WKWebView, from 58, 77, 86 on Chrome and Android WebView. Failure modes: Scribble, coalesced events without `pointerId` in 18.2, `twist` 0.
Acceptance 3 (Arabic speech per platform with fallback): findings 04. Android WebView `speechSynthesis` false (BCD, A); fallback `@capacitor-community/text-to-speech` 8.0.2 (AVSpeechSynthesizer, Android TextToSpeech, `openInstall`). Apple: Majed preloaded, Mariam, Laila, Tarik downloadable. Chrome Android: unfiltered voice list and English fallback without the Arabic pack.
Acceptance 4 (recommendation, scaffold, per-platform steps, kill and pivot criteria): findings 12.1 to 12.4 (nine criteria, K1 to K9).
Acceptance 5 (initialisation tests with commands and results; nothing left): findings 13.
- M3: Capacitor 8.7.1 `cap init`, `cap add android`, `cap add ios`, `cap sync` against `../../dist` all succeeded in under 2 s each; the copied `index.html` in both native projects has the same SHA-256 as `dist/index.html`.
- M4: Capacitor 9.2.0 CLI exits "[fatal] The Capacitor CLI requires NodeJS >=24.0.0" on Node 22.23.5.
- M5: Tauri CLI 2.13.0 `init` with `--frontend-dist ../../../dist` succeeded; `android init` failed for lack of SDK and NDK; the Linux CLI has no `ios` command; `tauri info` shows webkit2gtk-4.1 missing.
- M6: CORS preflight to the Claude API returned `access-control-allow-origin: *` for `capacitor://localhost`, `https://localhost`, `tauri://localhost`, `http://tauri.localhost` and `null` (no key, no body).
- M7: Capacitor 8 native source has a file chooser on Android and no download handling on either platform, so the backup save needs Filesystem plus Share.

## SOURCES

59 sources in v1, graded and dated in findings section 14: 46 grade A (Apple, WebKit, W3C, MDN and BCD, Android and Chromium, Google Play, GitHub Docs, Capacitor and Tauri docs and package source), 7 grade B (Readium voice data and article, Flutter engine PR, WebKit user-reported bug, tauri-plugin-tts, Simon Willison, web-speech-recommended-voices), 6 grade C (Apple forum threads, DEV posts, Xibo forum), with S39 graded A for Chrome and B for Safari. Blocked and replaced: three unversioned capacitorjs.com pages (fetch permission timed out; v8 pages and CLI typings used), the recommended-voices `ar.json` (rate limit; npm package used), a Chromium issue (sign-in wall), an Apple membership page (server error).

## LIMITS

- No iPad, iPhone, Mac or Android device: all on-device behaviour is from documentation, compat data and package source.
- BCD shows API presence, not data quality from a given Pencil or stylus in a WebView.
- iPad pen sample rate before 18.2 rests on conflicting C-grade reports.
- Arabic voice names rest on one B source; Apple's feature-availability page was inconclusive.
- iOS WKWebView file input, and whether coalesced events carry pressure on iPadOS, were not sourced.
- The CORS probe passed through the session's egress gateway; header pass-through is assumed and TLS could not be measured.
- No Android, iOS or Tauri build was compiled (no SDKs; the order forbids SDK downloads).
- Google's two pages disagree on the free limited distribution cap (20 or 50 devices).
- One fact came from memory: Cal's machines are a Linux desktop and a Surface Pro, with no Mac recorded.

## NOT DONE

- On-device pen, speech, storage and backup checks (need devices; plan in findings 12.4).
- Gradle or Xcode builds of the generated projects, and a Tauri compile.
- iOS PencilKit and UITouch documentation for the native baseline (not opened).
- Google Play Data safety form and target API policy pages (not opened); the generated project targets API 36.
- Rulings requested from the PM (findings 12.1): Capacitor 8 now or Node 24 with Capacitor 9; location of the Capacitor project (`native/` proposed); native plugin calls through the injected bridge or `@capacitor/core` as a new runtime dependency.

## Fix round 1

Answers IV&V round 1 (`program-file/verification/TO-35-ivv.md`: F-1 MAJOR, F-2 to F-9 MINOR) and takes in ruling R-80. Findings are now v2. Worktree still clean at `0ec53a1`; `dist/index.html` hash unchanged; fix-round scratch `/tmp/to35r1/` removed.

**What changed, by finding.**
- F-1 (MAJOR), Apple speech. Section 04 rewritten for Apple. It now quotes S17: downloaded voices "do not show up in the list returned by the Web Speech API", installing a higher quality variant of a preloaded voice makes it "disappear in Safari", so "entire languages could disappear completely". Consequences stated: on Safari, the PWA and Mac Safari only the standard Majed is usable; installing the enhanced Majed can make Qalam silent (`tts.ts` line 53); "a woman's voice needs a download" is withdrawn; the tts.ts man and woman lists are Microsoft names, so Apple gets Majed with a pitch shift. Native iOS speech now goes through `@capacitor-community/text-to-speech` as on Android, over `AVSpeechSynthesisVoice.speechVoices()`, which Apple documents as "Retrieves all available voices on the device" (new S60, A). The plugin returns name, lang and identifier but no gender or quality ([M9]), so a gender table is added to the scaffold. 01 item 7, 11, 12.1, 12.3 (phase 3, PWA fallback, Mac) and 12.4 updated; K5 split into K5a (stock), K5b (enhanced Majed installed, Safari, PWA, WKWebView and plugin) and K5c (downloaded Mariam, Laila, Tarik).
- F-2, CORS headers. M6 re-run with the headers Qalam sends (`content-type`, `authorization`, `anthropic-version`, `anthropic-dangerous-direct-browser-access`, `anthropic-workspace-id`): all five origins 200, `access-control-allow-origin: *`, all five headers echoed. Section 07, 02 and M6 corrected.
- F-3, 01 item 1 now says the config documents the scheme and hostname settings and that their effect on stored data is an inference (Tauri documents it for its own setting).
- F-4, section 02: eraser bits (`buttons & 32`, `button === 5`, `buttons & 2`), palm rejection only with "pen only" on (default on), `accept=".json,application/json"`, and all nine `qalam.*` `localStorage` keys including `src/ai`; the mirror in 05 covers every `qalam.*` key except the old `qalam.claude.key`.
- F-5, S6 described correctly (the 2021 question asks whether 240 Hz is possible; the rates are in the 2023 replies).
- F-6, cancelled strokes: 02 and 03 state that `onPointerCancel` runs `finish`, which keeps the partial stroke as ink; K3 now checks for a cancelled stroke left on the page and routes a fix to a ruling (a behaviour change on all platforms).
- F-7, 12.1 gains a Capacitor-against-PWA trade-off with five reasons and the costs. 01 item 3 is softened to "in Apple's own documentation"; the third-party AltStore route was examined and graded (S61, S62, B: AltServer on Windows, Apple ID sign-in, 7-day expiry, 3 sideloaded apps); installing Qalam's own IPA through it was not confirmed or tested. Section 08 and K8 mention it.
- F-8, 12.4 names the Pen check readouts the device run needs (coalesced events per move with minimum, maximum and zero count; per-stroke pressure minimum and maximum; strokes started and cancelled; Web Speech `ar` voices beside the plugin's list) as a separate small task, gives manual methods for K3 and K4, and marks K6, K7 and K9 conditional.
- F-9, one grading rule for community plugins: S23 regraded from A to B (behaviour claims cite the source reads M7 and M9), same as S35; S23 now records 8.0.2 published 2026-06-15 and no 9.x; S28 now cites the 8.x READMEs the plan pins (text checked identical, M9); S5's date reworded (a comment of 2022-02-12 says the fix had shipped).

**Changes to findings 12.2 for TO-37, plainly.** Items 1 to 9 stand. Item 6: the config comment now says changing `androidScheme` or `iosScheme` changes the WebView origin and leaves saved progress behind (inference). Added:
- C1: the `PlatformSpeech` doc comment states that native builds implement speech with the text-to-speech plugin on both iOS and Android; `web.ts` is the speech implementation only in a browser. No native code in the scaffold.
- C2: `canSpeak(lang)` returns false when no voice for `lang` is listed (the case where `tts.ts` line 53 goes silent); the web implementation uses the same filter as `voicesFor`; a unit test covers the empty list. Not used by the app yet.
- C3: new `src/platform/voices.ts`, a gender table for Arabic voices (Apple: Majed, Tarik male; Mariam, Laila female. Google ids: `ar-xa-x-arc`, `ar-xa-x-arz` female; `ar-xa-x-ard`, `ar-xa-x-are` male) with a lookup by name or id, unit-tested; `tts.ts` unchanged.
- C4: local types for the injected bridge per R-80 (for example `src/platform/bridge.ts`): `isNativePlatform`, `getPlatform`, `isPluginAvailable`, `nativePromise`, and `Window.Capacitor?`; all four exist in Capacitor 8.7.1's `native-bridge.js`.
- C5: the storage mirror rule recorded as a constant and doc comment in `src/platform/`: every `localStorage` key starting `qalam.` except `qalam.claude.key`. The mirror itself is phase 2.
- C6: `docs/platforms.md` adds the Apple Web Speech risk and that the native iOS build speaks through the plugin.

**Evidence added.** M6 re-run (commands and results in findings 13). M9: `npm pack` reads of the text-to-speech plugin 8.0.2 (voice fields at `TextToSpeechPlugin.swift` 70 to 74 and `TextToSpeech.java` 206 to 208), Preferences 8.0.1, Filesystem 8.1.6, Share 8.0.3 and `@capacitor/android` 8.7.1 (`native-bridge.js` 821 to 825, 1001); `npm view` publish dates; storage-key grep; code lines re-read. New sources S60 (Apple `AVSpeechSynthesisVoice`, A), S61 and S62 (AltStore docs, B), S63 (Apple forum, C). Sources now 63: 46 A, 10 B, 7 C.

**Limits added.** The Apple Web Speech risks rest on one B source and were not observed; WKWebView sharing them is an inference; whether `speechVoices()` lists the enhanced and downloaded voices is read from Apple's wording, not observed. The AltStore route is documented by its maker only and untested for Qalam's IPA.

**Concerns after fix round 1.** (1) The no-Mac iPad fallback (PWA) carries a known silent-speech risk with no plugin remedy; it needs an in-app "no Arabic voice" message and help text before it is relied on. (2) Cancelled strokes are kept as ink on every platform today; dropping them is a behaviour change that needs a ruling. (3) K1, K3 and K4 need a small Pen check change before the device run.
