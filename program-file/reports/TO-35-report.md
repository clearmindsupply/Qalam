# TO-35 report / INTEL / Reaching iPhone, iPad, Mac and Android: options study

Program PATH, phase REACH (A-4) | Seat INTEL (opus) | Class SPIKE | worktree `/home/claude/wt/TO-35`, branch `wt/TO-35` at `0ec53a1` | 2026-12-12

## STATUS

DONE WITH CONCERNS. Recommendation: Capacitor 8.7.1 for iPhone, iPad and Android, behind a platform adapter (store, speech, files, lifecycle) with a web implementation now; Mac later through the iPad app on Apple silicon or Safari Add to Dock; PWA as the iPad fallback when there is no Mac or Apple account; Tauri 2 not chosen; a native or React Native rewrite only if an iPad pen kill criterion fires. No commits, no push, no agents. Worktree clean.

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

59 sources, graded and dated in findings section 14: 46 grade A (Apple, WebKit, W3C, MDN and BCD, Android and Chromium, Google Play, GitHub Docs, Capacitor and Tauri docs and package source), 7 grade B (Readium voice data and article, Flutter engine PR, WebKit user-reported bug, tauri-plugin-tts, Simon Willison, web-speech-recommended-voices), 6 grade C (Apple forum threads, DEV posts, Xibo forum), with S39 graded A for Chrome and B for Safari. Blocked and replaced: three unversioned capacitorjs.com pages (fetch permission timed out; v8 pages and CLI typings used), the recommended-voices `ar.json` (rate limit; npm package used), a Chromium issue (sign-in wall), an Apple membership page (server error).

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
