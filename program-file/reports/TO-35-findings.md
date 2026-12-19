# TO-35 / INTEL: Reaching iPhone, iPad, Mac and Android: options study        v2 (fix round 1)
Program PATH, phase REACH (A-4) | Seat INTEL (opus) | Class SPIKE | worktree `/home/claude/wt/TO-35` at `0ec53a1` | Read and measured 2026-12-12

Fix round 1 answers IV&V round 1 (F-1 MAJOR, F-2 to F-9 MINOR) and takes in ruling R-80. Changed: 01 items 1, 3, 7; 02; 03; 04 (rewritten for Apple); 05; 07; 08; 11; 12.1 to 12.4 (12.2 changes are listed plainly at the end of 12.2); 13 (M6 re-run, M9 added); 14 (S5, S23, S28 amended; S60 to S63 added); 15.

Conventions. Grades: A primary or official (vendor docs, standards, vendor source code, browser-compat-data), B reputable secondary (community-maintained open-source projects and their docs, vendor-adjacent engineers, well-known practitioners), C forum or unverified. One rule for community plugins (fix round 1): a community plugin is graded B as a source; where a claim about what it does rests on its code, read in this run, the measurement [M7] or [M9] is cited beside it. Source IDs [S1] to [S63] are in section 14 with URL and read date. Every source was opened in this run on 2026-12-12; where the fetch service served a cached copy, the cache date is given in section 14. [M1] to [M9] are measurements made here; commands and results are in section 13. "Inference" marks my own reasoning, not a published fact. Nothing here was tested on an iPad, an iPhone, a Mac or an Android device; every on-device claim is from documentation or compat data and is listed for a device check in section 12.

---

## 01 / Bottom line

1. **Adopt Capacitor 8 (8.7.1) for iPhone, iPad and Android.** It loads `dist/index.html` byte for byte as the app content (measured, [M3]), and its generated Android project needs only the Android SDK on Linux. Its config documents the local scheme and hostname (`iosScheme`, `androidScheme`, `hostname`, [S26]); that changing either moves the app's stored data is my inference, which Tauri documents for its own equivalent setting ([S34]). Plugins cover the three gaps a WebView leaves: Arabic speech on both iOS and Android (a community plugin, [S23], [M9]), saving a backup file, and durable storage (official plugins, [S28]). Capacitor 9.2.0 is current but its CLI refuses Node 22, which is what `.nvmrc` pins ([M4]); ruling R-80 keeps 8.7.1 on Node 22.
2. **Mac: no Capacitor desktop target.** The community Electron platform says it is unmaintained and last published in 2023 ([S29]). Mac is reached later by offering the iPad app on Apple silicon Macs through the App Store ([S54]) or by Safari's Add to Dock on a hosted copy ([S38]). Macs have no pen, so Mac is the lowest priority.
3. **In Apple's own documentation, a PWA is the only route to an iPad that needs no Mac and no paid account**, and it needs an HTTPS host. Memory records a Linux desktop and a Surface Pro but no Mac; iOS builds need macOS and Xcode ([S25], [S32]) and installing a native build needs either a Mac with Xcode (7-day free provisioning) or the $99 a year program ([S49], [S50]). A third-party route exists: AltStore Classic on Windows signs with a free Apple ID, and apps it installs expire after 7 days, 3 at a time ([S61], [S62], B); whether it installs Qalam's own build from a macOS CI runner was not confirmed. Keep the PWA as the iPad fallback channel; it is not the scaffold, and it carries the Safari speech risk in item 7.
4. **Tauri 2 is not chosen.** It uses the same system WebViews (WKWebView, Android System WebView) so it gains nothing for the pen ([S33]); it adds Rust and the Android NDK ([S32]); its iOS commands do not exist in the Linux CLI ([M5]); and its speech plugin is, like Capacitor's, a community plugin, here at 0.x ([S35]; [S23] for Capacitor's), so speech is no reason to choose either. It stays an option for a native Mac app later.
5. **A native or React Native rewrite is the pivot, not the plan.** It would replace the DOM pad, the canvas scorer, drag and drop and every screen; it is justified only if a kill criterion in section 12 fires on the iPad.
6. **The pen is very likely fine on paper, and the iPad is the risk.** Safari and WKWebView on iPadOS report `pointerType` `pen`, `pressure` and `tiltX`/`tiltY` since 13, and `getCoalescedEvents`, `getPredictedEvents`, `altitudeAngle` and `azimuthAngle` only since 18.2 ([S1], [S2]). Known iPad failure modes: Scribble dropping strokes ([S5], [S6], [S9]), coalesced events without `pointerId` in 18.2 ([S10]), and `twist` always 0 ([S4]). Chrome and Android System WebView report all of it since Chrome 55 to 86 ([S1]).
7. **Arabic speech has a gap on every platform, so both native builds speak through the native plugin.** Android System WebView has no `speechSynthesis` at all ([S1], corroborated [S20]). On Apple platforms Majed (male) is the only preloaded Arabic voice ([S18]); downloaded voices never reach the Web Speech list, and installing a higher quality variant of a preloaded voice makes it disappear from Safari, so "entire languages could disappear completely" ([S17], B). A learner who installs the enhanced Majed can leave Safari, and the PWA, with no Arabic voice, and Qalam is then silent (`src/audio/tts.ts` line 53). The native plugin reads Apple's `speechVoices()`, documented as "all available voices on the device" ([S60], A; [M9]). Section 04 has the detail and K5 the device checks.

---

## 02 / What Qalam needs from a platform (from the code at `0ec53a1`)

| Need | Where | What it uses |
|---|---|---|
| Pen input | `src/ink/InkPad.tsx` (lines 51 to 55, 195, 211 to 307, 379), `src/screens/PenLab.tsx` | Pointer Events, `pointerType` `pen`, `pressure`, `getCoalescedEvents()` with a fallback to the event itself, `setPointerCapture`; eraser when the pen reports `buttons & 32`, `button === 5` or the barrel bit `buttons & 2` (lines 51 to 52); Delegated Ink Trails via `navigator.ink` (feature-detected). Palm rejection in code applies only while the Settings option "pen only" is on (it is on by default, `settings.ts` line 42): touch is then ignored once a pen has been seen (line 218). `onPointerCancel` calls the same `finish` as `onPointerUp` (line 379), so a cancelled stroke is kept as ink, not dropped (lines 282 to 307). Tilt and twist are only displayed in Pen check. |
| Gesture suppression | `src/styles.css` lines 61, 469, 756 | `touch-action: none`, `user-select: none`, `-webkit-user-select: none`, `overscroll-behavior: none` |
| Speech | `src/audio/tts.ts`, `src/audio/speech.ts` | `speechSynthesis`, `getVoices()` filtered by `lang` prefix, prefers an `ar-SA` natural voice, `voiceschanged`. `utterance()` returns null when no Arabic voice is listed (line 53), so a missing voice means silence, not a wrong voice. The man and woman voice lists (lines 15 to 16) are Microsoft voice names; of the Apple Arabic voices only Laila matches, so on Apple both speakers usually get Majed with a pitch shift (0.85 for a man's line, 1.25 for a woman's, line 59). |
| Progress and saved data | `src/core/stored.ts`, `src/core/settings.ts`, `src/course/progress.ts`, `review.ts`, `stats.ts`, `badges.ts`, `src/screens/path.ts`, `src/ai/practice.ts`, `src/ai/profile.ts`, `src/ai/claude.ts` | Synchronous `localStorage` reads and writes, every value validated on read. Keys: `qalam.settings.v1`, `qalam.course.v1`, `qalam.review.v1`, `qalam.stats.v1`, `qalam.badges.v1`, `qalam.path.open`, `qalam.practice.v1`, `qalam.writingProfile.v1`, `qalam.claude.v1` (Claude options, no key). `qalam.claude.key` is an old key the app deletes; `qalam.path.focus` and `qalam.path.justDone` are in `sessionStorage`. |
| Backup | `src/core/backup.ts`, `src/screens/Settings.tsx` lines 37 to 40, 88 | `Blob` + `URL.createObjectURL` + `<a download>` to save; `<input type="file" accept=".json,application/json">` to load |
| Fonts | `src/core/fonts.ts` | `FontFace` with four inlined woff2 `data:` URLs ([M8]) |
| Claude API | `src/ai/claude.ts` lines 28, 201 to 207, 211 | `fetch` POST to `https://api.anthropic.com/v1/messages` with `content-type`, `authorization: Bearer <key>`, `anthropic-version`, `anthropic-dangerous-direct-browser-access: true`, and `anthropic-workspace-id` when set; key in memory |
| Build | `vite.config.ts` | `vite-plugin-singlefile`, `base: './'`, target es2020, one `dist/index.html` (1,006,781 bytes) |
| Layout | `index.html`, CSS | `viewport-fit=cover`, layouts for 1368x912 and 390 px |

---

## 03 / Pen input per runtime (acceptance 2)

Compat facts are from MDN browser-compat-data 8.1.13 [S1] (queried here, [M1]); "WKWebView" is BCD's `webview_ios`, which Capacitor and Tauri both use on iOS and iPadOS; "Android WebView" is `webview_android`, which both use on Android ([S33]).

| Feature | Safari iPadOS | WKWebView iPadOS | Chrome Android | Android System WebView | Grade |
|---|---|---|---|---|---|
| PointerEvent, `pointerType` | 13 | 13 | 55 | 55 | A [S1] |
| `pressure` | 13 | 13 | 55 | 55 | A [S1]; WebKit names pressure and tilt as supported [S3] |
| `tiltX`, `tiltY` | 13 | 13 | 55 | 55 | A [S1] |
| `twist` | 13 (reports 0 with Pencil Pro on iPadOS 26.4.1) | same engine | 57 | 57 | A [S1]; B [S4] |
| `altitudeAngle`, `azimuthAngle` | 18.2 | 18.2 | 86 | 86 | A [S1], [S2] |
| `getCoalescedEvents()` | 18.2 | 18.2 | 58 | 58 | A [S1], [S2] |
| `getPredictedEvents()` | 18.2 | 18.2 | 77 | 77 | A [S1], [S2] |
| `setPointerCapture` | 13 | 13 | 55 | 55 | A [S1] |
| `touch-action: none` | 13 | 13 | 36 | 37 | A [S1] |
| `overscroll-behavior` | 16, partial | 16, partial | 144 | 144 | A [S1] |
| Delegated Ink Trails (`navigator.ink`) | no | no | 94 | 94 | A [S1] |

**Apple Pencil on iPadOS (Safari and WKWebView).**
- Pencil reaches the page as Pointer Events with `pressure` and tilt since Safari 13 ([S1], [S3]). The Safari 18.2 notes add coalesced and predicted events and the altitude and azimuth angles and name Apple Pencil for the angles ([S2]). They do not mention WKWebView for these; BCD gives WKWebView the same versions ([S1]). Not verified on a device.
- Before 18.2 there are no coalesced events. A 2021 forum question asks whether the Pencil's 240 Hz can be had in JavaScript at all, since Safari then lacked `getCoalescedEvents()`; a 2023 reply reports 240 Hz from plain `pointermove` on iPadOS 17 with Low Power Mode off, and another says events drop on slow frames ([S6], C, conflicting). A March 2025 post reports straight-segment curves from `onPointerMove` with Pencil Pro ([S7], C). Qalam already falls back to the event itself when the list is empty (`InkPad.tsx` 254 to 258), so older iPadOS gets fewer points, not broken ink.
- In iOS 18.2, coalesced events lack `pointerId` and `target` ([S10], B). Qalam checks the outer event's `pointerId` only and reads `clientX`, `clientY` and `pressure` from each coalesced event, so this does not break it (inference from the code); whether coalesced events carry pressure on iPadOS is unverified and is a device check.
- `twist` reports 0 with Pencil Pro barrel roll (WebKit bug open, comment of 2026-04-22) and tilt is not reported while hovering ([S4], B). Qalam does not use twist or hover.
- **Scribble** (iPadOS handwriting into text fields) dropped `pointerdown` events: WebKit bug 217430, fixed in 2022 ([S5], A). Reports after the fix still say to turn Scribble off for reliable `pointerdown` (2023, [S6]) and that a third quick stroke was dropped until Scribble was off (July 2025, [S9]); both C. A web-side fix was not found in this run. This is the most likely iPad pen failure.
- **Palm rejection.** The Pointer Events spec lets the user agent fire `pointercancel` for palm rejection and accidental input ([S11], A). Qalam's own rule (with "pen only" on, the default: ignore touch once the pen has been seen, drop a palm stroke when the pen arrives) works on any runtime that labels the Pencil `pen`. With "pen only" off, or for a palm that lands before the pen has ever been seen in the session, a palm draws ink.
- **Cancelled strokes are kept.** `onPointerCancel` runs the same `finish` as `onPointerUp` (`InkPad.tsx` 379), and `finish` commits the partial stroke to the pad (282 to 307). So a stroke the platform cancels (a palm the OS rejects, [S11], [S12]; a gesture the system takes over; any Scribble-induced cancel, [S5], [S6], [S9]) stays on the pad as ink and is scored. Android's guidance is that a cancelled gesture "may need to be rolled back" ([S12], A). This is today's behaviour on every platform, Windows included; changing it is a behaviour change outside the scaffold (inference). K3 checks for it.
- **Scroll and zoom.** `touch-action: none` works from 13 ([S1]). Safari ignores `user-scalable=no` since iOS 10, but WKWebView honors it by default (`ignoresViewportScaleLimits` is false) ([S16], A), and Capacitor turns zoom off by default (`zoomEnabled`, default false, iOS and Android) and can turn off the scroll view (`ios.scrollEnabled`) ([S26], A). `overscroll-behavior` is partial in WebKit ([S1]), so rubber-band scrolling in Safari is held off only by `touch-action` on the pad; in Capacitor `ios.scrollEnabled: false` removes it (inference: setting documented, effect not tested).

**Android stylus (Chrome and Android System WebView).**
- Every property Qalam reads is in Chrome Android and Android WebView since 55 to 86, coalesced since 58 ([S1], A). Capacitor's default minimum WebView is 60 ([S26]), above 58.
- Native Android exposes pressure (may exceed 1 on some screens), orientation, tilt and hover distance ([S13], A); how a particular stylus maps into `pressure` and `tiltX`/`tiltY` in the WebView is not verified here. Qalam clamps pressure only from below (`Math.max(0.05, ...)`, `InkPad.tsx` 195); a value above 1 would pass through (inference; device check).
- Palm rejection: Android cancels palm touches with `ACTION_CANCEL`, and from Android 13 marks them `FLAG_CANCELED` ([S12], [S13], A); the spec lets the browser map that to `pointercancel` ([S11]). Qalam keeps a cancelled stroke as ink (see the iPadOS bullet above), so an OS-rejected palm that started before the pen was seen leaves a mark.
- Android 14 stylus handwriting applies to text input fields, including WebView text widgets, not to other elements ([S14], A; [S15], A). Qalam's canvas pad is unaffected; its text fields (Claude key, "what you meant to write") will accept stylus handwriting, which is harmless.
- Delegated Ink Trails exist in Chrome and Android WebView 94 ([S1]); Qalam's low-latency setting can work there (not tested).

**Mac.** No pen. Safari and WKWebView take mouse and trackpad as `pointerType` `mouse`; Qalam already accepts mouse ink (`InkPad.tsx` 195, 218).

**Native and React Native baseline.** Full-rate stylus data is native: Android `MotionEvent` axes, palm-rejection flags, a low-latency graphics library and motion prediction ([S13]); React Native Gesture Handler 3.5.1 exposes `StylusData` with `pressure`, `tiltX`, `tiltY`, `altitudeAngle`, `azimuthAngle` on pan gestures ([S58], A, read in the package source). iOS PencilKit and UITouch docs were not opened in this run.

---

## 04 / Arabic speech per platform (acceptance 3)

**Apple voices and the Web Speech list (fix round 1).** Apple's Arabic voices are `ar-001`: Majed (male) is preloaded and has a high quality variant; Mariam and Laila (female) and Tarik (male) are downloadable ([S18], B). Readium's Safari notes say: "Downloadable voices do not show up in the list returned by the Web Speech API", and "when installing higher quality variants of preloaded voices, these voices disappear in Safari", "which means that entire languages could disappear completely" ([S17], B). Readium also says every iOS and iPadOS browser runs on the system WebView ([S17]), so the same may hold for `speechSynthesis` in WKWebView (inference, not verified). Three consequences for Qalam:
1. On Safari, the home-screen web app and Safari on Mac, the only Arabic voice the page can use is the preloaded standard Majed. Downloading Mariam, Laila or Tarik does not add a voice to the page, so "download a woman's voice" is not a fix on the web (this corrects v1).
2. If the learner installs the enhanced Majed (for example for VoiceOver or Spoken Content), Arabic can vanish from the page's list. `pickVoice()` then returns null and `utterance()` returns null (`src/audio/tts.ts` line 53), so every Arabic word, letter name and conversation line is silent, with no message. Nothing in K5 of v1 would have caught this.
3. On Apple both conversation speakers get Majed with a pitch shift, because the man and woman lists in `tts.ts` lines 15 to 16 hold Microsoft names; only Laila matches, and Laila never reaches the web list by point 1.

The native route avoids all three: `AVSpeechSynthesisVoice.speechVoices()` "Retrieves all available voices on the device", and each voice carries `quality` and `gender` ([S60], A). The community plugin calls `speechVoices()` and returns each voice's `name`, `lang` and `voiceURI` (the identifier), but not gender or quality ([M9]); a gender table by voice name (Majed, Tarik male; Mariam, Laila female, [S18]) is therefore needed in the adapter. Whether `speechVoices()` lists the enhanced Majed and the downloaded voices is the reading of "all available voices on the device"; one forum thread asks the same question without an answer ([S63], C). K5 checks it on the device.

| Platform and runtime | `speechSynthesis` | Arabic voices the page can use | Fallback |
|---|---|---|---|
| iPhone, iPad: Safari, home-screen web app (PWA) | Yes, since 7 ([S1], A) | Standard Majed only; downloaded voices are not listed; installing enhanced Majed can remove Arabic from the list ([S17], [S18], B). Safari 26 also hides the voice list from known fingerprinting scripts ([S38], A). | No plugin in a browser. Qalam should tell the learner when no Arabic voice is listed instead of staying silent (a later app change through the adapter's `canSpeak`, 12.2), and the help text should say not to install the enhanced Majed. Pitch shift for the second speaker. |
| iPhone, iPad: WKWebView (Capacitor, Tauri) | Listed since 7 ([S1], A) | Likely the same as Safari (inference from [S17]) | **Use the native plugin on iOS too** (changed from v1): `@capacitor-community/text-to-speech` 8.0.2 speaks through `AVSpeechSynthesizer` ([S23], B; [M7], [M9]) over `speechVoices()` ([S60], A). Web Speech is not used in the native iOS build. |
| Mac: Safari, Add to Dock web app | Yes, since 7 ([S1]) | Same as iPad Safari: standard Majed only, same disappearing risk ([S17], [S18], B); macOS localizes voice names ([S17]) | As for the PWA row: a message when no Arabic voice is listed, and no enhanced Majed |
| Mac: WKWebView (Tauri) | Not in BCD for macOS WKWebView | Likely the same as Safari (inference) | `tauri-plugin-tts` (MIT, `AVSpeechSynthesizer` on macOS and iOS, `TextToSpeech` on Android; latest 0.2.1 of 2026-09-08) ([S35], B) |
| Android: Chrome | Yes, since 33 ([S1]) | Google's engine has four Arabic voices, two female and two male ([S18], B). Chrome on Android returns an unfiltered list of languages rather than the installed voices, and falls back to an English voice when the Arabic voice pack is not downloaded ([S17], B). | Qalam would think an Arabic voice exists and an English voice would read Arabic text (inference from [S17] and `tts.ts`). Tell the learner to install Arabic voice data; no plugin in a browser. |
| Android: System WebView (Capacitor, Tauri) | **No** (`webview_android: false`, [S1], A); `window.speechSynthesis` undefined in WebView 138 ([S20], C) | System `TextToSpeech` voices as above; the plugin's `voiceURI` is the engine's voice name (for Google, ids such as `ar-xa-x-arc-network`, [S18], [M9]) | **Required:** the same plugin uses Android `TextToSpeech`, has `isLanguageSupported`, `getSupportedVoices` and an Android-only `openInstall()` that sends the user to install voice data ([S23], B; [M7]). Gender by Google voice id (`arc`, `arz` female; `ard`, `are` male, [S18]). For Tauri, `tauri-plugin-tts` ([S35], B). |

Apple's iOS 27 feature-availability page was checked for Arabic speech languages; the excerpt read did not show Arabic under VoiceOver, Live Speech and Read and Speak, and the page was truncated ([S21], A, inconclusive). The voice names above therefore rest on the Readium voice data ([S18], B, BSD-3-Clause, published 2026-12-10) and its notes ([S17], B), one maintained project; the device checks in K5 close it.

---

## 05 / Storage, survival across updates and eviction, and backup

| Option, platform | Where progress lives | Survives updates | Eviction | Backup save | Backup load |
|---|---|---|---|---|---|
| PWA, iPhone and iPad (home-screen web app) | `localStorage` in a storage container of its own, not shared with Safari ([S39]) | Yes while the URL's origin stays the same (inference) | Safari tabs: 7-day cap on all script-writable storage; home-screen web apps have their own day counter and WebKit does "not expect" their data to be deleted ([S37], A). Quota and LRU eviction under storage pressure; persistent origins are skipped, and `persist()` is granted on heuristics such as being a Home Screen web app ([S36], A) | `<a download>`: Safari iOS 13 ([S1]) | `<input type=file>` |
| PWA, Mac (Safari Add to Dock) | Its own web app ([S38]) | As above | As above | `<a download>` (Safari 10.1, [S1]) | `<input type=file>` |
| PWA, Android (Chrome install) | Chrome profile | Yes | Best effort by default; Chromium clears the least recently used origin first under pressure; persistent storage is not cleared automatically ([S39], A) | `<a download>` Chrome Android 18 ([S1]) | `<input type=file>` |
| Capacitor, iOS | WKWebView `localStorage` at `capacitor://localhost` ([S26]) | Yes if `iosScheme` and `hostname` never change (inference; Tauri documents the same origin effect [S34]) | Capacitor: "the OS will reclaim local storage from Web Views if a device is running low on space"; localStorage "must be considered transient" ([S24], A) | `<a download>` does nothing useful: Capacitor 8 iOS has no WebView download handling ([M7], A); a blob download in WKWebView needs app code ([S57], C). Use Filesystem `writeFile` then Share `files` ([S28], A) | `<input type=file>` in WKWebView (not verified in this run) |
| Capacitor, Android | System WebView `localStorage` at `https://localhost` (default `androidScheme` https, [S26]) | Same condition | Same as iOS ([S24]); `@capacitor/preferences` stores in `SharedPreferences`/`UserDefaults`, avoids that eviction, and is cleared only on uninstall ([S28], A) | No `DownloadListener` in Capacitor 8 Android ([M7], A). Filesystem then Share; Android shares only the cache folder unless `file_paths.xml` adds more ([S28], A). `navigator.share` is absent in Android WebView ([S1]) | `<input type=file>` handled by Capacitor's `BridgeWebChromeClient.onShowFileChooser` ([M7], A) |
| Tauri 2, macOS and iOS | `tauri://localhost` | Yes unless the scheme setting changes | WKWebView rules (as Capacitor iOS) | Tauri dialog and fs plugins (npm 2.9.0 and 2.8.0, [M2]) | dialog plugin or `<input type=file>` |
| Tauri 2, Android (and Windows) | `http://tauri.localhost` by default; `https://` if `use_https_scheme`; "Changing this value between releases will change the IndexedDB, cookies and localstorage location" ([S34], A) | Same | Android WebView rules | fs plus dialog plugins | as above |
| Native rewrite | Native store | Yes | App data is kept until uninstall (Preferences note, [S28]) | Native share sheet | Native picker |

Design consequence (inference): Qalam's storage code is synchronous (`readStored` in `stored.ts`), and every durable native store is asynchronous. Keep `localStorage` as the working store on every platform and add a write-through mirror to `@capacitor/preferences` (or a Filesystem JSON file) with a restore on launch when `localStorage` comes back empty. The mirror covers every `qalam.*` key in `localStorage` (section 02 lists nine), not only the course keys, and skips the old `qalam.claude.key`, which the app deletes; the Claude API key itself is never in storage. That keeps `src/core`, `src/course` and `src/ai` unchanged and closes the eviction gap [S24] describes.

---

## 06 / The single-file build as app content, and fonts offline

- **Capacitor:** `webDir` pointed at the existing `dist`; `cap add android`, `cap add ios` and `cap sync` copied `index.html` unchanged: SHA-256 `b1441fa6...71ab96e` in `dist/`, in `android/app/src/main/assets/public/` and in `ios/App/App/public/` ([M3]). Capacitor adds `cordova.js` and `cordova_plugins.js` beside it and injects its bridge at runtime; the page does not have to load them for the web functions to work (inference from the bridge source, [M7]).
- **Tauri:** `tauri init --frontend-dist ../../../dist` accepted the folder ([M5]); a build was not possible here (no `webkit2gtk-4.1`, [M5]).
- **PWA:** the page is unchanged, but installing needs a manifest with name and icons for Chrome ([S40]), offline needs a service worker, and service workers run only over HTTPS or localhost ([S42], A). A `file:` page is a secure context ([S41], A) but cannot be installed this way. Safari 26 needs no manifest at all: "every website added to the Home Screen opens as a web app" ([S38], A). So a PWA adds files beside `index.html` and a host; it does not change the build.
- **Fonts offline:** the four woff2 faces are `data:` URLs loaded with `FontFace` ([M8]); `FontFace` is in Safari and WKWebView 10 and Android WebView 37 ([S1]). No network is needed in any option.

---

## 07 / The Claude API call from a WebView

- **CORS, measured:** a preflight to `https://api.anthropic.com/v1/messages` with Origin `capacitor://localhost`, `https://localhost`, `tauri://localhost`, `http://tauri.localhost` and `null` returned 200 with `access-control-allow-origin: *` and every request header Qalam sends allowed: `content-type`, `authorization` (Qalam sends the key as `Bearer`, `src/ai/claude.ts` line 203), `anthropic-version`, `anthropic-dangerous-direct-browser-access`, and `anthropic-workspace-id` when a workspace is set (line 207) ([M6], re-run in fix round 1 with these headers; v1 wrongly listed `x-api-key`). No key or body was sent. The connection ran through this session's egress gateway (its CA issued the certificate), so header pass-through is assumed and TLS details could not be measured.
- The browser-access header is documented as a CORS opt-in in Anthropic's SDK ([S56], B).
- **ATS:** App Transport Security requires TLS 1.2 and forward secrecy and is applied automatically to apps built for current iOS and macOS ([S55], A). The API is HTTPS, so no ATS exception is needed (inference). Capacitor's `CapacitorHttp` can route `fetch` through native code if a WebView ever blocks the call; it is off by default ([S26], A). Tauri has an http plugin (npm 2.10.0, [M2]).
- The key stays in memory in every option; nothing in this study needs it stored.

---

## 08 / What builds and tests on Linux, what needs macOS; signing; CI

| Task | Linux | macOS needed | Evidence |
|---|---|---|---|
| Capacitor 8: init, add android, add ios, sync | Yes, measured here | No | [M3] |
| Capacitor 9 CLI | No on Node 22 ("requires NodeJS >=24.0.0") | No | [M4] |
| Android debug APK (Capacitor) | Yes with the Android SDK (platform API 24 or later); Capacitor 8 docs ask for Android Studio 2025.2.1, which brings its own JDK; generated project: Gradle 8.14.3 wrapper, AGP 8.13.0, Java 21, minSdk 24, target and compile 36 | No | [S25] A, [M3] |
| iOS build (Capacitor) | No | "To build iOS apps, you will need macOS"; Xcode 26.0 minimum; SPM recommended; generated project targets iOS 15 | [S25] A, [M3] |
| Tauri Android | Yes with SDK, NDK, `ANDROID_HOME`, `NDK_HOME`, four Rust Android targets; `tauri android init` failed here without them | No | [S32] A, [M5] |
| Tauri iOS | No: the Linux CLI has no `ios` command | "iOS development requires Xcode and is only available on macOS"; Homebrew and CocoaPods too | [M5], [S32] A |
| Tauri macOS | No | Xcode or its command line tools | [S32] |
| Tauri Linux desktop | Needs `libwebkit2gtk-4.1-dev` (absent here) | No | [S32], [M5] |
| Web unit and browser tests | Yes, as today | No | repo |
| Pen and speech checks | No; need the devices | Needs an iPad for iPad | this study |

**Signing and installing.**
- iOS without the paid program: Xcode on a Mac with a Personal Team; up to 3 devices and 10 App IDs, and provisioning profiles expire after 7 days, so the app must be rebuilt and reinstalled weekly ([S49], A). TestFlight, App Store and Mac App Store need the Apple Developer Program at $99 a year ([S50], A).
- Android: a debug APK installs with ADB. Android developer verification starts 2026-09-30 in a few countries and goes global in 2027, but ADB installs stay allowed ([S47], [S48], A). A free limited distribution account for students and hobbyists exists; the help page says 50 devices, the March blog says 20 ([S47], [S48], conflicting, both A).
- **CI.** GitHub macOS runners cost $0.062 a minute against $0.006 for Linux 2-core; a private repository on GitHub Free gets $12 of included usage a month; public-repository standard runners are free ([S51], [S52], A). $12 buys about 193 macOS minutes a month if nothing else uses it (arithmetic). A macOS job can compile an unsigned iOS build for a compile check; Apple's own routes to put it on an iPad need signing by a Personal Team in Xcode on a Mac or by the paid program ([S49], [S50]). A third-party route signs on Windows instead: AltStore Classic installs through AltServer on Windows with iTunes, takes the Apple ID email and password ("sent only to Apple", per its page), and its apps "expire after 7 days", with "only 3 sideloaded apps" on a device at a time ([S61], [S62], B). Whether it installs Qalam's own IPA built on a macOS runner was not confirmed in the pages read and was not tested; it also means giving a third-party tool the Apple ID password.

---

## 09 / Store rules that bite a wrapper app

- **Apple 4.2 Minimum Functionality:** "Your app should include features, content, and UI that elevate it beyond a repackaged website"; 4.2.2 rejects "web clippings" ([S43], A). Qalam is a bundled, offline app with pen input, scoring and audio, not a site wrapper (inference); the risk is low but real.
- **Apple 2.5.2:** apps must be self-contained and may not download code that changes features ([S43]). The single file is bundled, so this holds.
- **Apple 5.1.1(i):** every app needs a privacy policy link in App Store Connect and in the app ([S43]).
- **Apple 5.1.2(i):** "You must clearly disclose where personal data will be shared with third parties, including with third-party AI, and obtain explicit permission before doing so" ([S43], A). Check with Claude sends a picture of the learner's handwriting to Anthropic, so a native iOS build needs an explicit consent step before the first send. Today's README explains what is sent; the app does not ask.
- **Apple, bring-your-own key:** no guideline about user-supplied API keys was found in the text read ([S43]); 2.1 asks for a working review path, so the reviewer must be able to use the app without a key (it can: Free write is optional).
- **Apple 2.5.6** (web browsing must use WebKit) does not affect a WKWebView app ([S43]).
- **Google Play:** apps that "are just webviews of existing websites" are "webview spam, and are removed from Play" ([S44], A). Same assessment as 4.2.
- **Google Play, new personal accounts:** a closed test with at least 12 testers opted in for 14 days before production ([S45], A).
- **Mac App Store:** iPhone and iPad apps are available on Apple silicon Macs running macOS 11 or later unless the developer opts out ([S54], A).

---

## 10 / Cost

| Item | Cost | Source |
|---|---|---|
| Apple Developer Program | $99 a year | [S50] A |
| Apple free Personal Team | $0, 7-day installs from a Mac, 3 devices | [S49] A |
| Google Play developer account | $25 once | [S46] A |
| Android limited distribution account | $0 | [S47] A |
| Android sideload by ADB | $0 | [S47] A |
| GitHub macOS CI (private repo) | $0.062 a minute after $12 a month included | [S51], [S52] A |
| HTTPS host for a PWA | GitHub Pages works for private repositories only on Pro, Team or Enterprise; public repositories on Free | [S53] A |
| A Mac for iOS builds | Not owned per memory | memory (tech stack) |

---

## 11 / Options compared

| Question | PWA | Capacitor 8 | Tauri 2 | Native or React Native |
|---|---|---|---|---|
| iPhone, iPad | Safari home-screen web app, no requirements in Safari 26 ([S38]); HTTPS host needed | WKWebView app; needs macOS to build ([S25]) | WKWebView app; needs macOS ([S32]) | Full rewrite; needs macOS |
| Mac | Safari Add to Dock ([S38]) | No maintained target ([S29]); iPad app on Apple silicon via App Store ([S54]) | WKWebView desktop app; needs macOS to build | Rewrite |
| Android | Chrome install with manifest and icons ([S40]) | System WebView app; builds on Linux ([M3], [S25]) | System WebView app; Linux plus NDK and Rust ([S32]) | Rewrite |
| Pen (pressure, tilt, coalesced) | Safari and Chrome rows in section 03 | WKWebView and Android WebView rows (same as browsers, [S1]) | Same WebViews as Capacitor ([S33]) | Full native data ([S13], [S58]) |
| Palm and gestures | `touch-action`; Safari ignores `user-scalable` ([S16]) | Plus `zoomEnabled` false by default, `ios.scrollEnabled` ([S26]) | WebView defaults (not studied further) | Native |
| Arabic speech | Safari: standard Majed only, can vanish if enhanced Majed is installed, downloads never listed ([S17]); Chrome Android yes with a voice-list trap ([S17]) | Native plugin on iOS and Android: Apple `speechVoices()` lists all available voices ([S60]); Android WebView has no Web Speech ([S1], [S23]) | Same gaps; community plugin ([S35]) | Native TTS |
| Storage | Own container; persist heuristics ([S36], [S37]) | WebView storage is transient; Preferences mirror ([S24], [S28]) | WebView storage; scheme setting moves data ([S34]) | Native |
| Backup file | `<a download>` works | Needs Filesystem plus Share ([M7], [S28]) | fs plus dialog plugins | Native |
| Single file unchanged | Yes, plus manifest, icons, service worker | Yes, measured byte-identical ([M3]) | Accepted at init ([M5]) | No |
| Claude API | CORS ok ([M6]) | CORS ok for `capacitor://localhost` and `https://localhost` ([M6]) | CORS ok for both Tauri origins ([M6]) | Native HTTP |
| Toolchain added | None | npm packages, Android SDK, Xcode on a Mac | Rust, NDK, Xcode | RN or Swift and Kotlin |
| Maturity | Web standards | 16.7k stars, MIT, 9.0.0 on 2026-11-30, 9.2.0 on 2026-12-11 ([S30], [M2]) | 112.5k stars, Apache-2.0 or MIT, CLI 2.13.0 of 2026-11-28 ([S31], [M2]) | RN 0.89.0 of 2026-12-12 ([S58]) |
| Store risk | None (no store) | 4.2 and webview-spam rules apply; low ([S43], [S44]) | Same | Lowest |
| Cost | Host only | $99 a year for iOS, $25 Play (optional) | Same | Same plus rewrite |

---

## 12 / Recommendation, scaffold, next steps, kill and pivot criteria (acceptance 4)

### 12.1 Recommendation

Adopt **Capacitor 8.7.1** for iOS, iPadOS and Android, with a **platform adapter layer** in the web app whose only implementation now is the web one. In both native builds, speech goes through the native text-to-speech plugin, not Web Speech (changed in fix round 1 for iOS; Android needed it from v1). Keep the Windows path (Edge app mode, Go installer) untouched. Mac is phase 4: the iPad app on Apple silicon if it goes to the App Store, otherwise Safari Add to Dock. Keep a PWA as the no-Mac iPad fallback and decide on hosting when Cal decides on the Apple account.

The three ruling items raised in v1 are settled by R-80: Capacitor 8.7.1 on Node 22 (Capacitor 9 and Node 24 later, separately); the project lives in `native/` with its own private `package.json`, and the generated `android/` and `ios/` projects are committed there; the web bundle adds no runtime dependency, and native calls go through the bridge Capacitor injects (`window.Capacitor`, [M7]), typed locally in `src/platform/`.

**Why Capacitor and not the PWA as the primary route (fix round 1).** The PWA is ahead or level on several rows of section 11: backup works as it is, it needs no toolchain, it has no store risk, it costs only a host, and a Home Screen web app has its own storage that WebKit does "not expect" to delete ([S37]). Capacitor is still the primary route, for these reasons:
1. Cal asked for "Apple and android applications" (A-4); a PWA is a site added to the Home Screen.
2. Speech: a PWA on Apple can use only the standard Majed and can lose Arabic entirely if the enhanced Majed is installed ([S17]); the native plugin reads every available voice ([S60]). On Android, Capacitor gives up Chrome's Web Speech, but Chrome's own list hides whether Arabic is installed and falls back to English ([S17]), while the plugin can ask (`isLanguageSupported`) and send the learner to install it (`openInstall`) ([S23], [M7]).
3. Storage: a native key-value store outside WebView eviction (`@capacitor/preferences`, [S28]) backs the mirror in section 05; a PWA has only `persist()` heuristics ([S36]).
4. No host to run: a PWA needs HTTPS hosting, and GitHub Pages from a private repository needs a paid plan ([S53]); a public repository would publish the app. A Capacitor build is offline with no service worker.
5. A native shell is needed anyway for the K1 pivot (native ink capture) and for store distribution if Cal ever wants it.

What it costs: an iPad build needs a Mac or the $99 program (or the untested third-party route in section 08); backup needs two plugins; Android loses Web Speech and needs the plugin. If K8 fires (no Mac and no account), the PWA becomes the iPad route, with the speech risk above stated to Cal.

### 12.2 What the scaffold (TO-37) should contain now

1. `src/platform/types.ts`, the adapter interface:
   ```ts
   export interface PlatformStore { get(key: string): string | null; set(key: string, value: string): void; remove(key: string): void; persist(): Promise<boolean> }
   export interface PlatformVoice { id: string; name: string; lang: string; gender?: 'male' | 'female' }
   export interface PlatformSpeech { voices(lang: string): Promise<PlatformVoice[]>; speak(text: string, o: { lang: string; voiceId?: string; rate?: number; pitch?: number }): Promise<boolean>; stop(): void; canSpeak(lang: string): Promise<boolean>; offerInstall?(): Promise<void> }
   export interface PlatformFiles { save(name: string, mime: string, text: string): Promise<'saved' | 'shared' | 'cancelled'>; open(accept: string[]): Promise<{ name: string; text: string } | null> }
   export interface PlatformLifecycle { onPause(cb: () => void): () => void; onResume(cb: () => void): () => void; onBack?(cb: () => boolean): () => void }
   export interface Platform { id: 'web' | 'ios' | 'android'; store: PlatformStore; speech: PlatformSpeech; files: PlatformFiles; lifecycle: PlatformLifecycle }
   ```
   `store` stays synchronous so `stored.ts` keeps its shape; `persist()` maps to `navigator.storage.persist()` on the web and to the native mirror later.
2. `src/platform/web.ts`: the web implementation, wrapping exactly what the app does today (`localStorage`; the `speechSynthesis` logic of `tts.ts`; Blob plus `<a download>`; a hidden `<input type=file>`; `visibilitychange` and `pagehide`). Speech must still enter through `src/audio/speech.ts` (CLAUDE.md); the adapter sits under `tts.ts`.
3. `src/platform/index.ts`: `getPlatform()` returns the web implementation; it detects a native shell by `window.Capacitor?.isNativePlatform?.()` without importing any package.
4. Unit tests for the web implementation (jsdom), including the voice filter and the save and open paths.
5. Not wired into screens yet (AR-2 says "the app can adopt later"). Adding files under `src/` changes the source fingerprint in Settings, so `dist/index.html` must be rebuilt and committed (CLAUDE.md); behaviour does not change.
6. `native/` with its own `package.json` (private; devDependencies `@capacitor/cli`, `@capacitor/core`, `@capacitor/android`, `@capacitor/ios` pinned to 8.7.1; engines node >=22), `capacitor.config.ts` (`webDir: '../dist'`, `zoomEnabled: false`, `server.androidScheme: 'https'` and `server.iosScheme: 'capacitor'` written out with a comment that changing either changes the WebView origin and leaves saved progress behind, an inference from section 05), and the generated `android/` and `ios/` projects (about 1.6 MB and 1.4 MB, [M3]). Committing the generated projects is my recommendation, not a sourced rule; the alternative is to regenerate in CI. Root `package.json` dependencies, `npm run build`, `npm run build:windows` and `.github/` stay as they are.
7. A dry-run script (for example `npm --prefix native run sync`) that runs `cap sync` and checks that the copied `index.html` hashes the same as `dist/index.html`, as in [M3].
8. `docs/platforms.md`: per-platform steps from 12.3, the Linux and macOS split from section 08, the costs from section 10.
9. CI notes only (no workflow change in the scaffold): an optional Linux job for an Android debug APK, and a documented, disabled macOS job.

**Changes to 12.2 in fix round 1 (for TO-37).** Items 1 to 9 above stand, with item 6's config comment reworded. Added or changed:
- **C1, speech is native on iOS and Android.** The `PlatformSpeech` contract is unchanged in shape, but its doc comment states that the native builds (phases 2 and 3) implement it with the text-to-speech plugin on both iOS and Android, and that `web.ts` is the speech implementation only in a browser. No native implementation is written in the scaffold.
- **C2, `canSpeak(lang)` contract.** It must return false when no voice for `lang` is listed, which is exactly the case where `tts.ts` line 53 goes silent today. The web implementation computes it from the same filter as `voicesFor` (`getVoices()` by `lang` prefix). Add a unit test for the empty-list case. The app does not use it yet (a later change can show a message instead of silence).
- **C3, new `src/platform/voices.ts`: a gender table for Arabic voices** that engines do not label: Apple names Majed and Tarik male, Mariam and Laila female; Google ids `ar-xa-x-arc` and `ar-xa-x-arz` female, `ar-xa-x-ard` and `ar-xa-x-are` male ([S18]); a lookup that fills `PlatformVoice.gender` by name or id. Unit-tested; used by the native adapters later; `tts.ts` and its Microsoft lists are not changed in the scaffold.
- **C4, local types for the injected bridge (R-80)**, for example `src/platform/bridge.ts`: `interface CapacitorBridge { isNativePlatform(): boolean; getPlatform(): string; isPluginAvailable(name: string): boolean; nativePromise<T>(plugin: string, method: string, options?: object): Promise<T> }` and `declare global { interface Window { Capacitor?: CapacitorBridge } }`. All four exist on `window.Capacitor` in Capacitor 8.7.1's `native-bridge.js` (lines 821 to 825 and 1001, [M9]). Item 3's detection uses these types.
- **C5, the storage mirror rule as a constant**: mirror every `localStorage` key that starts with `qalam.` except `qalam.claude.key` (section 05). The scaffold only records the rule (a constant and a doc comment in `src/platform/`); the mirror itself is phase 2.
- **C6, `docs/platforms.md` adds**: the Apple Web Speech risk (only the standard Majed is usable on the web; installing the enhanced Majed can silence Arabic in Safari and the PWA; downloaded voices are never listed), and that the native iOS build speaks through the plugin.

### 12.3 Next steps per platform

- **Android (phase 2, Linux, no account).** Install the Android SDK on Cal's Linux desktop or a CI runner; `npx cap sync android`; `./gradlew assembleDebug`; install by ADB ([S47]). Add `@capacitor-community/text-to-speech` 8.0.2, `@capacitor/filesystem` 8.1.6, `@capacitor/share` 8.0.3, `@capacitor/preferences` 8.0.1, `@capacitor/app` 8.1.2 (latest 8.x, all peer `@capacitor/core >=8.0.0`, [M2]). Implement the native adapter through the bridge (R-80): speech through the plugin with `isLanguageSupported('ar')` and `openInstall()`, gender from the C3 table; save through Filesystem (Cache) then Share; the Preferences mirror of every `qalam.*` key; Android back button through App. Before the device run, add the Pen check readouts listed under 12.4. Run Pen check on a stylus tablet and record type, pressure range, tilt, Hz and coalesced counts.
- **iPad and iPhone (phase 3, needs a Mac or the $99 program).** Without a Mac: a macOS CI job can compile but Apple's routes cannot install it; the third-party AltStore route (section 08) is untested. With a Mac: Xcode 26, Personal Team, 7-day installs ([S49]). With the program: CI-signed builds and TestFlight ([S50]). **Speech on iOS goes through the same text-to-speech plugin as Android** (changed in fix round 1): it speaks with `AVSpeechSynthesizer` over `speechVoices()` ([S60], [M9]), so the enhanced Majed and downloaded voices are usable if K5b and K5c confirm they are listed; Web Speech is not used in the native build. Gender from the C3 table (Majed, Tarik male; Mariam, Laila female). Before any store submission: a consent step before the first Claude check (5.1.2(i)), a privacy policy (5.1.1(i)). Run the iPad checks in 12.4 in both Safari and the WKWebView build, side by side.
- **iPad without a Mac (fallback).** Host `dist/index.html` over HTTPS (a public repository's Pages, or Pro for a private one, [S53]), add a service worker for offline, Add to Home Screen. Same pen as Safari. Speech is Web Speech with the Apple risk in section 04: only the standard Majed, and silence if the enhanced Majed is installed; tell Cal before he relies on it, and add the "no Arabic voice" message (C2) before shipping this route.
- **Mac (phase 4).** If the iPad app is on the App Store, leave Apple silicon availability on ([S54]); it then speaks through the plugin as on iPad. Otherwise Safari Add to Dock of the hosted copy ([S38]), with the same Web Speech risk as the PWA. A native Mac app through Tauri only if asked; it needs a Mac to build and the program for notarization ([S50]).

### 12.4 Kill and pivot criteria (checked with Pen check and Today on each device)

**Readouts the device run needs (fix round 1).** Today's Pen check shows the live pointer type, pressure, tilt, twist, buttons and one samples-per-second figure that folds coalesced events in (`PenLab.tsx` lines 35 to 49); it cannot show K1's coalesced count, K4's per-stroke range or K3's counts. Before phases 2 and 3, a small Pen check change (its own task, not the scaffold) should add: coalesced events per `pointermove` (last, minimum, maximum, and how many moves had none), pressure minimum and maximum for the last stroke, strokes started, strokes ended by `pointercancel`, and the Web Speech voices for `ar` (name and `lang`) beside the native plugin's list. Where a readout is missing, the manual method is given in the row.

| # | Check | Kill or pivot when | Then |
|---|---|---|---|
| K1 | Pencil in the Capacitor WKWebView on iPadOS 18.2 or later | `pointerType` is not `pen`, or `pressure` is constant across a stroke (per-stroke minimum equals maximum), or coalesced events per move are 0 for every move of a fast stroke | Pivot: a native ink capture plugin (UITouch or PencilKit) feeding points to the same scorer; if that is not feasible, the native rewrite for the pad |
| K2 | Sample rate, WKWebView against Safari on the same iPad (Pen check samples per second, which counts coalesced events) | WKWebView below 80% of Safari, or below 120 per second | Investigate WebView settings; else K1 pivot |
| K3 | Scribble and cancelled strokes | With Scribble on, in Safari and in WKWebView: draw 50 quick separate strokes on a Free write page; more than 1 stroke missing (manual: count strokes on the page against 50; with the readout: strokes started against 50), or any stroke ended by `pointercancel` left on the page as ink | Pen check tells the learner to turn Scribble off; look for a native way to keep Scribble off the pad view; a stroke kept after a cancel goes to a ruling on dropping cancelled strokes (a behaviour change, all platforms); if Scribble cannot be kept off and Cal will not turn it off, K1 pivot |
| K4 | Pressure on Android stylus | Per-stroke `pressure` stays 0 or 0.5 for the pen, or its maximum exceeds 1 (manual without the readout: watch the live pressure bar through a slow press from light to hard) | Clamp to 0 to 1 in the adapter; if constant, accept round-nib ink on Android |
| K5a | Arabic speech, stock devices | No Arabic voice through the native plugin on a stock iPad (enhanced voices not installed), and none on Android after installing voice data; also record whether Web Speech lists standard Majed in Safari and in the WKWebView | Pivot to recorded audio for course words (a content and size ruling) |
| K5b | Arabic speech with the enhanced Majed installed (fix round 1) | Install the enhanced Majed in Settings, restart Safari and the app: (1) Safari, the PWA or the WKWebView Web Speech list no longer has an `ar` voice; (2) the native plugin's list has no Arabic voice | (1) confirms the section 04 risk: the PWA and Mac Safari routes need the "no Arabic voice" message and help text before release; (2) recorded audio pivot as K5a |
| K5c | Arabic speech after downloading Mariam, Laila or Tarik (fix round 1) | The downloaded voice is missing from the native plugin's list | The second speaker stays a pitch-shifted Majed on iOS; no pivot |
| K6 | Progress survives an update (conditional: needs two installable native builds, phase 2 or 3; it tests WebView storage first and the mirror once it exists) | Install build N, earn progress, install N+1 over it: progress missing | Make the Preferences or Filesystem mirror the primary store |
| K7 | Progress survives storage pressure (conditional: needs the mirror) | Clear the app's WebView storage only (for example by a debug action) and relaunch: the mirror does not restore progress | Same as K6 |
| K8 | Apple account | Cal does not join the program and has no Mac | Kill native iOS through Apple's routes; iPad is the PWA unless Cal accepts the untested third-party route |
| K9 | App Review (conditional: only after a submission) | Rejected under 4.2 | Personal distribution only (TestFlight or 7-day installs) or PWA |

---

## 13 / Measurements (acceptance 5)

All scratch work was in `/home/claude/wt/TO-35/scratch-TO35/` (untracked) and `/tmp/to35dl/`, and in fix round 1 in `/tmp/to35r1/`; all were removed at the end; `git status` was clean afterwards (see the report).

- **M1 Compat data.** `npm install @mdn/browser-compat-data caniuse-lite` (BCD 8.1.13, data timestamp 2026-12-10T14:22Z), then a Node script printing `version_added` for 34 features across Safari, Safari iOS, WKWebView iOS, Chrome, Chrome Android, Android WebView, Samsung Internet, Edge, Firefox Android. Results in sections 03 to 06. Notable: `SpeechSynthesis` `webview_android: false`; `getCoalescedEvents` 18.2 for Safari iOS and WKWebView; `ServiceWorker` in WKWebView "Exposed only to apps configured with App Bound Domains (up to 10 domains) or apps with the Web Browser entitlement"; `showSaveFilePicker` absent on all Apple engines.
- **M2 npm registry.** `npm view <pkg> version license time.modified repository.url engines` for Capacitor core, cli, ios, android (9.2.0, MIT, 2026-12-11; cli engines node >=24), filesystem 9.0.0, share 9.0.2, preferences 9.0.2, app 9.0.2, community text-to-speech 8.0.2 (peer core >=8.0.0), community electron 5.0.1 (last publish 2023-09-21), Tauri cli and api 2.13.0 (Apache-2.0 or MIT), Tauri plugins fs 2.8.0, dialog 2.9.0, http 2.10.0, store 2.5.1, vite-plugin-pwa 2.0.0, workbox-build 7.4.1. Capacitor release dates: 7.0.0 2025-01-20, 8.0.0 2025-12-08, 9.0.0 2026-11-30. Latest 8.x plugins: filesystem 8.1.6, share 8.0.3, preferences 8.0.1, app 8.1.2.
- **M3 Capacitor 8.7.1 init with the existing dist.** In `scratch-TO35/cap8`: `npm install @capacitor/core@8.7.1 @capacitor/cli@8.7.1 @capacitor/android@8.7.1 @capacitor/ios@8.7.1` (95 packages, 10 s); `npx cap init Qalam app.qalam.dev --web-dir ../../dist`; `npx cap add android` (1.6 s); `npx cap add ios` (1.8 s, "All Capacitor plugins have a Package.swift file"); `npx cap sync` (0.2 s). `sha256sum` of `dist/index.html`, `android/app/src/main/assets/public/index.html` and `ios/App/App/public/index.html`: all `b1441fa663c52a099293a6341a6085df351f28e6ccdd14fde2f0adc1971ab96e`. Generated: minSdk 24, compile and target 36, Gradle wrapper 8.14.3, AGP 8.13.0, Java 21 source and target, androidx webkit 1.14.0; iOS deployment target 15.0, SPM package `capacitor-swift-pm` exact 8.7.1. Sizes: android 1.6 MB, ios 1.4 MB, node_modules 32 MB. No Gradle or Xcode build was attempted (no SDK; order forbids SDK downloads).
- **M4 Capacitor 9.2.0.** Same script in `scratch-TO35/cap9`: install warns `EBADENGINE required node >=24.0.0, current v22.23.5`; every `npx cap` command exits with "[fatal] The Capacitor CLI requires NodeJS >=24.0.0".
- **M5 Tauri 2.13.0.** `npm install @tauri-apps/cli@2.13.0` (2 packages, 4 s); `npx tauri init --ci -A Qalam -W Qalam -D ../../../dist -P http://localhost:5173` created `src-tauri/` (Cargo.toml with tauri 2.13.0, edition 2024, rust-version 1.92; `tauri.conf.json` with `frontendDist ../../../dist`, identifier `com.tauri.dev`, CSP null). `npx tauri info`: webkit2gtk-4.1 and rsvg2 not installed, rustc and cargo 1.97.0 present. `npx tauri android init --ci`: "Android SDK not found. Make sure the SDK and NDK are installed and the ANDROID_HOME and NDK_HOME environment variables are set." `npx tauri ios init`: not a command on Linux (the CLI suggests `icon`). No cargo build was run.
- **M6 CORS preflight (re-run in fix round 1).** `curl -X OPTIONS https://api.anthropic.com/v1/messages -H "Origin: <o>" -H "Access-Control-Request-Method: POST" -H "Access-Control-Request-Headers: content-type,authorization,anthropic-version,anthropic-dangerous-direct-browser-access,anthropic-workspace-id"` for `capacitor://localhost`, `https://localhost`, `tauri://localhost`, `http://tauri.localhost` and `null`: each `HTTP/2 200`, `access-control-allow-origin: *`, `access-control-allow-headers` echoing all five headers, `access-control-max-age: 7200`. These are the headers Qalam sends (`src/ai/claude.ts` lines 201 to 207). The v1 run used `x-api-key` in place of `authorization` and omitted `anthropic-workspace-id`; it also returned 200 and `*`. No key, no body. Certificate issuer was the session's egress gateway.
- **M7 Package source reads.** `grep` in `@capacitor/android` 8.7.1: `BridgeWebChromeClient.onShowFileChooser` present; no `DownloadListener` or `setDownloadListener`. In `@capacitor/ios` 8.7.1 `WebViewDelegationHandler.swift`: navigation, alerts, auth challenge and new-window handlers; no WKDownload handling. `native-bridge.js` sets `win.Capacitor` with `nativePromise(pluginName, methodName, options)` and `Plugins`. `@capacitor/core` `dist/index.js` 24,269 bytes (6,124 gzipped). Text-to-speech plugin: iOS `AVSpeechSynthesizer`, `AVSpeechSynthesisVoice.speechVoices()`; Android `TextToSpeech`, `getAvailableLanguages`, `isLanguageAvailable`. React Native Gesture Handler 3.5.1: `interface StylusData { tiltX; tiltY; azimuthAngle; altitudeAngle; pressure }`. `@readium/speech` 0.27.0 tarball (`npm pack`, not installed): `build/ar-*.js` voice list as in section 04.
- **M8 dist inspection.** `grep` on `dist/index.html`: four `font/woff2;base64` data URLs; external URLs only `https://api.anthropic.com/v1/messages`, `https://platform.claude.com/settings/keys`, React's error decoder link and XML namespaces; one module script and one classic script, both inline.
- **M9 Fix round 1 reads.** In `/tmp/to35r1/`, `npm pack` (not installed) of `@capacitor-community/text-to-speech` 8.0.2, `@capacitor/preferences` 8.0.1, `@capacitor/filesystem` 8.1.6, `@capacitor/share` 8.0.3 and `@capacitor/android` 8.7.1. Text-to-speech iOS `TextToSpeechPlugin.swift` lines 70 to 74 return `default`, `lang` (`voice.language`), `name` (`voice.name`) and `voiceURI` (`voice.identifier`) for each voice; Android `TextToSpeech.java` lines 206 to 208 return `voiceURI` (`voice.getName()`), `name` (display language and country) and `lang`; neither returns gender or quality. `npm view @capacitor-community/text-to-speech time`: 8.0.0 on 2026-01-31, 8.0.1 on 2026-06-07, 8.0.2 on 2026-06-15, no 9.x (v1 quoted the metadata modified date, 2026-11-23, not a publish date). The 8.x READMEs of Preferences (lines 3 to 13), Share (lines 16, 126) and Filesystem (line 123) carry the same text cited from 9.x in v1. `native-bridge.js` in `@capacitor/android` 8.7.1: `getPlatform` (822), `isPluginAvailable` (824), `isNativePlatform` (825), `nativePromise` (1001). Storage keys: `grep -rhoE "'qalam\.[A-Za-z0-9.]+'" src` (tests excluded) gives the twelve names in section 02. Code lines re-read: `InkPad.tsx` 51 to 55, 218, 282 to 307, 379; `tts.ts` 15 to 16, 53, 59; `claude.ts` 203, 207; `PenLab.tsx` 35 to 49; `settings.ts` 42.

---

## 14 / Sources

| ID | Source | URL | Grade | Read |
|---|---|---|---|---|
| S1 | MDN browser-compat-data 8.1.13 (npm) | https://www.npmjs.com/package/@mdn/browser-compat-data | A | 2026-12-12 (installed, [M1]) |
| S2 | WebKit, "WebKit Features in Safari 18.2", 2024-12-09 | https://webkit.org/blog/16301/webkit-features-in-safari-18-2/ | A | 2026-12-12 (cache 2026-12-12) |
| S3 | WebKit, "New WebKit Features in Safari 13", 2019-12-20 | https://webkit.org/blog/9674/new-webkit-features-in-safari-13/ | A | 2026-12-12 (cache 2026-12-10) |
| S4 | WebKit Bugzilla 296943, Pencil Pro barrel roll and twist (NEW) | https://bugs.webkit.org/show_bug.cgi?id=296943 | B | 2026-12-12 |
| S5 | WebKit Bugzilla 217430, missing PointerEvents with Scribble (RESOLVED FIXED; reported 2020-10-07; a comment of 2022-02-12 says "Fix shipped last cycle", so the fix shipped before that date) | https://bugs.webkit.org/show_bug.cgi?id=217430 | A | 2026-12-12 |
| S6 | Apple Developer Forums 689375, 240 Hz Pencil input in Mobile Safari | https://developer.apple.com/forums/thread/689375 | C | 2026-12-12 (cache 2026-10-26) |
| S7 | Apple Developer Forums 776468, Pointer Events with Pencil Pro | https://developer.apple.com/forums/thread/776468 | C | 2026-12-12 (cache 2026-10-26) |
| S8 | SEN LLC, "Reading Apple Pencil pressure in the browser" (DEV, undated) | https://dev.to/sendotltd/reading-apple-pencil-pressure-in-the-browser-pointerevent-getcoalescedevents-and-the-2e23 | C | 2026-12-12 |
| S9 | skyjinxx, "iPadOS Scribble interfering with Apple Pencil canvas drawing", 2025-07-12 | https://dev.to/skyjinxx/ipados-scribble-interfering-with-apple-pencil-canvas-drawing-in-web-browsers-3ba7 | C | 2026-12-12 |
| S10 | Flutter engine PR 56903, coalesced events lack pointerId and target in iOS 18.2 (merged 2025-01-09) | https://github.com/flutter/engine/pull/56903 | B | 2026-12-12 |
| S11 | W3C Pointer Events Level 4, WD 2026-10-08 | https://www.w3.org/TR/pointerevents/ | A | 2026-12-12 |
| S12 | Android Developers, Stylus palm rejection | https://developer.android.com/develop/adaptive-apps/cookbook/stylus-palm-rejection | A | 2026-12-12 |
| S13 | Android Developers, Advanced stylus features (updated 2026-12-09) | https://developer.android.com/develop/ui/views/touch-and-input/stylus-input/advanced-stylus-features | A | 2026-12-12 |
| S14 | Android Developers, Stylus input in text fields (updated 2026-12-09) | https://developer.android.com/develop/ui/views/touch-and-input/stylus-input/stylus-input-in-text-fields | A | 2026-12-12 |
| S15 | Chromium `components/stylus_handwriting/README.md` | https://chromium.googlesource.com/chromium/src/+/798e59c5275d4131797e8ea2e96e6c6000256b58/components/stylus_handwriting/README.md | A | 2026-12-12 |
| S16 | WebKit, "New Interaction Behaviors in iOS 10", 2017-02-02 | https://webkit.org/?p=7367 | A | 2026-12-12 |
| S17 | Readium, "SpeechSynthesis in browsers and OSes" (voice counts as of April 2024) | https://readium.org/speech/docs/WebSpeech.html | B | 2026-12-12 |
| S18 | `@readium/speech` 0.27.0, BSD-3-Clause, published 2026-12-10, Arabic voice data | https://www.npmjs.com/package/@readium/speech | B | 2026-12-12 (tarball, [M7]) |
| S19 | web-speech-recommended-voices (68 stars, CC0-1.0); its `json/ar.json` could not be read | https://github.com/HadrienGardeur/web-speech-recommended-voices | B | 2026-12-12 |
| S20 | Xibo Community, speechSynthesis undefined in Android WebView 138, 2026-07-18 | https://community.xibo.org.uk/t/android-player-speechsynthesis-web-speech-api-unavailable-in-webview-chromium-138/38219 | C | 2026-12-12 |
| S21 | Apple, iOS and iPadOS 27 feature availability (inconclusive for Arabic speech) | https://www.apple.com/ios/feature-availability/ | A | 2026-12-12 |
| S22 | WebKit Bugzilla 239816, speech recognition (not synthesis) in WKWebView | https://bugs.webkit.org/show_bug.cgi?id=239816 | A | 2026-12-12 (shows only that recognition, not synthesis, was the issue) |
| S23 | `@capacitor-community/text-to-speech` 8.0.2, community plugin (MIT; 8.0.2 published 2026-06-15, no 9.x; README maintenance badge "yes 2026"; GitHub 131 stars, 16 open issues). Behaviour claims rest on its source, read in [M7] and [M9] | https://github.com/capacitor-community/text-to-speech | B (was A in v1) | 2026-12-12 |
| S24 | Capacitor docs v8, Storage | https://capacitorjs.com/docs/v8/guides/storage | A | 2026-12-12 |
| S25 | Capacitor docs v8, Environment setup | https://capacitorjs.com/docs/v8/getting-started/environment-setup | A | 2026-12-12 (cache 2026-12-12) |
| S26 | `@capacitor/cli` 8.7.1 `dist/declarations.d.ts` (config reference) | https://www.npmjs.com/package/@capacitor/cli | A | 2026-12-12 (installed) |
| S27 | `@capacitor/android` and `@capacitor/ios` 8.7.1 source | https://github.com/ionic-team/capacitor | A | 2026-12-12 (installed, [M7]) |
| S28 | `@capacitor/preferences` 8.0.1, `@capacitor/filesystem` 8.1.6, `@capacitor/share` 8.0.3 READMEs, the versions the plan pins (v1 read the 9.x READMEs; the cited text is the same in both, [M9]) | https://www.npmjs.com/package/@capacitor/preferences | A | 2026-12-12 (tarballs) |
| S29 | `@capacitor-community/electron` 5.0.1; GitHub page: "This project is currently unmaintained", 399 stars, 55 open issues | https://github.com/capacitor-community/electron | A | 2026-12-12 (cache 2026-10-21) |
| S30 | ionic-team/capacitor: 16.7k stars, MIT, 70 open issues | https://github.com/ionic-team/capacitor | A | 2026-12-12 (cache 2026-09-13) |
| S31 | tauri-apps/tauri: 112.5k stars, Apache-2.0 and MIT, 1.3k open issues | https://github.com/tauri-apps/tauri | A | 2026-12-12 (cache 2026-11-05) |
| S32 | Tauri v2, Prerequisites | https://v2.tauri.app/start/prerequisites | A | 2026-12-12 (cache 2026-12-12) |
| S33 | Tauri v2, Webview versions | https://v2.tauri.app/reference/webview-versions/ | A | 2026-12-12 (cache 2026-12-12) |
| S34 | tauri-runtime 2.10.0 `webview.rs`, `use_https_scheme` | https://docs.rs/tauri-runtime/2.10.0/src/tauri_runtime/webview.rs.html | A | 2026-12-12 |
| S35 | `tauri-plugin-tts` 0.1.8 on docs.rs, community plugin (MIT; latest 0.2.1, 2026-09-08); same grading rule as S23, source not read | https://docs.rs/crate/tauri-plugin-tts/0.1.8 | B | 2026-12-12 |
| S36 | WebKit, "Updates to Storage Policy" | https://webkit.org/?p=14403 | A | 2026-12-12 |
| S37 | WebKit, "Full Third-Party Cookie Blocking and More" | https://webkit.org/?p=10218 | A | 2026-12-12 |
| S38 | WebKit, "WebKit Features in Safari 26.0", 2025-09-15 | https://webkit.org/blog/17333/webkit-features-in-safari-26-0/ | A | 2026-12-12 (cache 2026-12-11) |
| S39 | web.dev, "Storage for the web" (updated 2024-09-23) | https://web.dev/articles/storage-for-the-web?hl=en | A for Chrome, B for Safari | 2026-12-12 |
| S40 | Chrome for Developers, "Revisiting Chrome's installability criteria" (updated 2023-12-05) | https://developer.chrome.com/blog/update-install-criteria | A | 2026-12-12 (cache 2026-12-12) |
| S41 | MDN, Secure contexts (modified 2026-09-14) | https://developer.mozilla.org/en-US/docs/Web/Security/Secure_contexts | A | 2026-12-12 |
| S42 | MDN, Using Service Workers (modified 2026-09-25) | https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorker_API/Using_Service_Workers | A | 2026-12-12 |
| S43 | Apple, App Review Guidelines | https://developer.apple.com/app-store/review/guidelines/ | A | 2026-12-12 (cache 2026-12-12) |
| S44 | Android Developers Blog, policy tips, 2020-10-16 | https://android-developers.googleblog.com/2020/10/developer-tips-and-guides-common-policy.html | A | 2026-12-12 |
| S45 | Play Console Help 14151465, testing for new personal accounts | https://support.google.com/googleplay/android-developer/answer/14151465?hl=en | A | 2026-12-12 |
| S46 | Play Console Help 6112435, registration fee | https://support.google.com/googleplay/android-developer/answer/6112435?hl=en | A | 2026-12-12 |
| S47 | Android Developer Console Help 16561738, developer verification | https://support.google.com/android-developer-console/answer/16561738?hl=en | A | 2026-12-12 |
| S48 | Android Developers Blog, verification rolling out, 2026-03-30 | https://android-developers.googleblog.com/2026/03/android-developer-verification-rolling-out-to-all-developers.html | A | 2026-12-12 |
| S49 | Apple Developer, Choosing a Membership | https://developer.apple.com/support/compare-memberships | A | 2026-12-12 |
| S50 | Apple Developer Program | https://developer.apple.com/programs/?hcLinkType=external | A | 2026-12-12 (cache 2026-10-23) |
| S51 | GitHub Docs, Actions runner pricing | https://docs.github.com/en/billing/reference/actions-runner-pricing | A | 2026-12-12 (cache 2026-11-09) |
| S52 | GitHub Docs, How use of GitHub Actions is measured | https://docs.github.com/en/billing/concepts/product-billing/github-actions | A | 2026-12-12 (cache 2026-12-08) |
| S53 | GitHub Docs, What is GitHub Pages | https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages | A | 2026-12-12 (cache 2026-11-01) |
| S54 | App Store Connect Help, iPhone and iPad apps on Apple silicon Macs | https://developer.apple.com/help/app-store-connect/manage-your-apps-availability/manage-availability-of-iphone-and-ipad-apps-on-macs-with-apple-silicon | A | 2026-12-12 (cache 2026-12-09) |
| S55 | Apple Platform Security, App Transport Security (published 2026-01-28) | https://support.apple.com/guide/security/sec100a75d12 | A | 2026-12-12 |
| S56 | Simon Willison, Claude API CORS, 2024-08-23 | https://simonwillison.net/2024/Aug/23/anthropic-dangerous-direct-browser-access | B | 2026-12-12 |
| S57 | Apple Developer Forums 683115, blob download from WKWebView (2021) | https://developer.apple.com/forums/thread/683115 | C | 2026-12-12 |
| S58 | react-native-gesture-handler 3.5.1 source; react-native 0.89.0; @shopify/react-native-skia 2.14.0; expo 58.1.3 (npm) | https://www.npmjs.com/package/react-native-gesture-handler | A | 2026-12-12 |
| S59 | npm registry metadata for every package named in [M2] | https://registry.npmjs.org/ | A | 2026-12-12 |
| S60 | Apple Developer Documentation, `AVSpeechSynthesisVoice` (`speechVoices()`: "Retrieves all available voices on the device"; `quality`, `gender` properties) | https://developer.apple.com/documentation/avfaudio/avspeechsynthesisvoice.md | A | 2026-12-12 (cache 2026-12-09), fix round 1 |
| S61 | AltStore docs, "How to install AltStore (Windows)" (third-party tool's own docs) | https://faq.altstore.io/altstore-classic/how-to-install-altstore-windows | B | 2026-12-12, fix round 1 |
| S62 | AltStore docs, "Your AltStore" (7-day expiry, 3 sideloaded apps) | https://faq.altstore.io/altstore-classic/your-altstore | B | 2026-12-12 (cache 2026-12-12), fix round 1 |
| S63 | Apple Developer Forums 758460, voices available to download but not yet downloaded (2024, no answer given) | https://developer.apple.com/forums/thread/758460 | C | 2026-12-12 (cache 2026-10-26), fix round 1 |

Not read (blocked in this run): `https://capacitorjs.com/docs/guides/storage`, `https://capacitorjs.com/docs/config` and `https://capacitorjs.com/docs/getting-started/environment-setup` (fetch permission timed out; the v8 versioned pages [S24], [S25] and the CLI typings [S26] were used instead); `github.com/HadrienGardeur/web-speech-recommended-voices/.../json/ar.json` (rate limit, then client error; raw URL 404; [S18] used instead); `https://issues.chromium.org/41172064` (sign-in wall); `https://developer.apple.com/programs/whats-included/` (server error; [S50] used instead).

---

## 15 / Limits

- No device was available: every pen, speech, storage and backup statement about iPadOS, iOS, macOS and Android is from documentation, compat data and package source, not observation. Section 12.4 is the device plan.
- BCD records API presence, not data quality; whether a given Pencil or stylus produces varying pressure and tilt in a WebView is a device question.
- iPad sample rate before 18.2 rests on C-grade forum reports that disagree ([S6], [S7]).
- Arabic voice names on Apple and Android rest on one B source ([S18]); Apple's own availability page was inconclusive ([S21]).
- The Apple Web Speech risks (downloaded voices never listed; the enhanced Majed removing Arabic from Safari) rest on one B source ([S17]) and were not observed; WKWebView sharing them is an inference. Whether `speechVoices()` lists the enhanced Majed and downloaded voices is read from Apple's wording "all available voices on the device" ([S60]), not observed. K5a to K5c test all three.
- The AltStore route was read from its own docs ([S61], [S62]); whether it installs an IPA built on a macOS runner was neither sourced nor tested.
- WKWebView file input on iOS, and whether coalesced events carry pressure there, were not sourced.
- The CORS probe went through the session's egress gateway; header pass-through is assumed.
- No Android or iOS build was run (no SDK; the order forbids SDK downloads); no Tauri compile was run (no WebKitGTK; Rust crates not fetched).
- Prices, account rules and the Android verification timeline are as published on 2026-12-12; the limited-distribution device cap conflicts between two Google pages (20 or 50).
- Memory was used for one fact: Cal's machines (a Linux desktop and a Surface Pro; no Mac recorded).
