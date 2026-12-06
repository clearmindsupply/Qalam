# MER-02 / USER / Surface install, update, and first-run walkthrough

Seat: 05 USER. Task Order: TO-02. Date: 2026-12-06.
Source grades: A = Microsoft, Chromium or other primary documentation. B = recognised expert write-up or first-hand technical post. C = forum or community answer, unconfirmed. T = tested here (headless Chrome 1 on Linux, same Chromium engine as Edge, not Edge itself). U = unknown.

## 01 / Install and update flow, step by step as Cal will do it

First install
1. On the Surface, open Edge, signed in to GitHub in the same Edge profile Cal normally uses. Go to the repo Releases page and open the pre-release.
2. Under Assets, click Qalam-Setup.exe. Edge shows a download warning (uncommon file). Hover the entry in the downloads list, click the three dots, Keep, then Show more, then Keep anyway.
3. Open the downloaded exe. Windows may show "Windows protected your PC". Click More info, then Run anyway. If Smart App Control is on, there is no Run anyway: the exe is blocked outright. Go to step 3b.
3b. Fallback: download Qalam.html from the same release page and keep it, move it to a folder such as C:\Users\<you>\AppData\Local\Qalam, and double-click it. It opens in a normal Edge tab. Progress is the same (see finding b).
4. The installer copies Qalam.html to %LOCALAPPDATA%\Qalam, creates Start menu and desktop shortcuts named Qalam, and launches Qalam in an Edge app window.
5. First run: tap Pen check, write with the pen, confirm pointer type reads pen and pressure moves. Then run the test plan in section 05.

Update
1. Open the Releases page in Edge, download the newer Qalam-Setup.exe, and repeat steps 2 and 3. Each new exe is a new file with no reputation, so the same two warnings appear every time.
2. Close the Qalam window first. The installer overwrites Qalam.html in the same folder, rewrites the same two shortcuts, and relaunches. A window left open keeps showing the old version until it is closed and reopened.
3. Open Qalam and confirm the new version (currently the app shows no version anywhere, see friction F2) and that progress is still there (Course tab shows ticks, Review card shows the same count).

## 02 / Findings (a) to (f)

(a) Edge --app= with file:// URLs
- Microsoft Learn PWA page (learn.microsoft.com/microsoft-edge/progressive-web-apps/ux): no mention of --app, file URLs or profile sharing. Grade A, no answer.
- A Microsoft Q&A answer (learn.microsoft.com/answers/questions/1724507) says a shortcut with -app=C:\path\to\file.html works for a local HTML file, via msedge_proxy.exe. Grade C.
- The repo's own Open Qalam.cmd already launches `msedge --app=file:///...` and the README presents it as working. Not independently tested in real Edge.
- Verdict: supported in practice by Chromium's long-standing --app switch, but not documented by Microsoft for file URLs. Treat as likely, verify on the Surface (test check 1). Edge starts the app window in the running Edge instance and default profile unless told otherwise. If it fails, the installer must fall back to opening the HTML with the default handler. Unknown (U) whether the app window shows the page's title and a back button; the app has its own close buttons.

(b) localStorage across file paths
- Tested (T): a page at file:///tmp/to02/a/index.html wrote localStorage; after closing the browser and reopening the same profile, a different file at file:///tmp/to02/b/Qalam/Qalam.html read the same value. location.origin is "file://" for both. A second, different profile read nothing (null).
- Chromium blink-dev "Treat file:// URLs as having unique origin" (groups.google.com/a/chromium.org/g/blink-dev/c/--KjSROtcMQ): approved Feb 2015 but the thread does not say it shipped for storage, and nobody answers the storage migration question. Grade A for the proposal, U for current Edge. The test above shows it is not in effect in current Chromium.
- Meaning: storage is keyed to the profile plus the scheme "file://", not to the folder or file name. Moving the HTML, renaming it, or opening it from two places all see the same data, as long as it is the same Edge profile. It is lost if: a different Edge profile or a --user-data-dir is used, InPrivate or Guest, Edge is set to clear site data on exit, or the user clears browsing data for all time.
- Side effect (security): every local HTML file opened in that profile shares this storage. The app stores the Claude API key in localStorage when "Remember the key" is on (src/ai/claude.ts, read from code lines, not fully audited), so another local HTML file could read it. Mitigation: turn Remember off, or keep a spend-limited key.

(c) SmartScreen and Mark of the Web
- Edge flags uncommon downloads. Steps: downloads list, three dots, Keep, Show more, Keep anyway (ghacks.net 2022 write-up). Grade B.
- Windows adds Mark of the Web to files downloaded from the internet and checks it on open; to clear it, right-click the file, Properties, General, Unblock, Apply (support.microsoft.com/help/883260). Grade A.
- For unknown-reputation exes Windows shows a blue prompt: More info, then Run anyway; no prompt if the file has no Mark of the Web or has good reputation (Eric Lawrence, textslashplain.com/2023/08/23, SmartScreen application reputation in pictures). Grade B.
- Smart App Control: "If the app is unsigned, or the signature is invalid, Smart App Control will consider it untrusted and block it" (support.microsoft.com Smart App Control page). Grade A. It is turned off from Windows Security, App and browser control, Smart App Control. Cal must check this setting; if it is On, an unsigned Qalam-Setup.exe cannot be run at all.
- Each release is a new hash, so the warnings recur on every update. Code signing would reduce this but costs money and is out of scope under R-05. Not researched beyond this.

(d) Private repo release assets in a browser
- A GitHub community thread (github.com/orgs/community/discussions/47453, unanswered) reports the github.com releases download link works in a signed-in browser but returns Not Found to curl with a token, and that scripts must use the API asset endpoint with Accept: application/octet-stream. Grade C.
- No GitHub documentation was fetched, so "works for a signed-in collaborator" is unconfirmed (U) until test check 2. Expected failure mode: if Edge is signed in under a different profile, the asset URL shows a 404 page. Draft releases are visible only to people with write access; the R-05 pre-release is not a draft, which is correct.
- Consequence: no in-app update check, no link in the app that works for anyone not signed in. Fine for a one-user private tool.

(e) Edge pen and Windows Ink in app windows
- The Microsoft Edge pen/ink doc could not be fetched (U). A Microsoft Q&A thread (learn.microsoft.com/answers/questions/2116584) reports Windows ignores new touch input while the pen is actively writing, by design, and Chrome or Edge see touch cancelled. Grade C. This supports the app's palm rejection but also means a finger tap during pen use may be dropped, which can look like a dead button.
- Pointer events with pointerType "pen" and pressure: the app's e2e suite drives these through Chrome DevTools, which is simulation only. Real Surface Pen behaviour in an Edge --app window (pressure, eraser end, barrel button, tilt, Delegated Ink Trails) is unverified here (U). Test checks 3 to 6 cover it.
- Nothing found says app mode changes pointer or ink behaviour. U.

(f) msedge.exe location and App Paths
- Typical path: C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe (windowsreport.com/msedge-exe). Grade C. Whether a Surface on ARM64 uses the same folder is unknown (U).
- App Paths is documented: HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\<exe name> and the per-user HKCU equivalent; the (Default) value is the full path (learn.microsoft.com/windows/win32/shell/app-registration). Grade A. That an msedge.exe entry exists there was not confirmed in any source (U). Open Qalam.cmd relies on `Start-Process msedge` resolving, which needs it.
- Verify on the Surface: `reg query "HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe" /ve` (test check 0).

## 03 / Requirements for the installer

Files and folders
- Per-user install, no admin prompt (Inno Setup PrivilegesRequired=lowest or NSIS RequestExecutionLevel user).
- Install folder: %LOCALAPPDATA%\Qalam. Files: Qalam.html (the app, exact same single file as the release asset), Qalam.ico, and an uninstaller (unins000.exe or Uninstall.exe).
- Shortcuts: "Qalam.lnk" in the current user's Start Menu\Programs, and "Qalam.lnk" on the desktop (resolve the real desktop folder through the shell, so OneDrive-redirected desktops work).
- Shortcut target: the resolved msedge.exe. Arguments: --app="file:///C:/Users/<user>/AppData/Local/Qalam/Qalam.html" (percent-encode spaces and non-ASCII characters, forward slashes). Start in: the install folder. Icon: Qalam.ico.

Finding Edge, in order
1. App Paths default value for msedge.exe, HKLM then HKCU.
2. C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe, then C:\Program Files\Microsoft\Edge\Application\msedge.exe.
3. If none exists, make the shortcut open Qalam.html through the default handler and show a one-line note that Edge was not found.

Launch
- After install, launch the same way as the shortcut (Edge app mode). Offer a "Launch Qalam" tick on the final page, on by default.

On re-run (update)
- Detect an existing install at the same path and overwrite Qalam.html in place. Keep the same folder and file name every time, so the URL never changes.
- Recreate both shortcuts idempotently (no duplicates, no "Qalam (2)").
- If a Qalam window is open, tell the user to close it and reopen; do not kill Edge.
- Show the old and new version on the finish page. Embed the version in the installer and in Qalam.html (see F2).

Must never be touched
- Edge profile data of any kind: no deleting, clearing, or copying LevelDB, Local Storage, IndexedDB, cookies, or site data. This is where all progress, the review queue, settings and the API key live.
- No --user-data-dir, --profile-directory, --incognito, --guest, --inprivate, or --disable-features flags in the shortcut. Using any profile other than Cal's normal one hides his progress (finding b, T).
- No changes to Edge policies, default browser, file associations for .html, SmartScreen or Smart App Control settings, or the registry outside the installer's own uninstall entry.
- The uninstaller removes only the Qalam folder and the two shortcuts. It does not clear browser data. If a "remove my progress" option is ever added it must be a separate, unticked choice that points the user to Edge settings.

## 04 / First-run friction in the current app

Walked in headless Chrome at 1368 by 912 from dist/index.html with a fresh profile. Screenshots: program-file/baseline/shots/01-home.png (home), 02-practice.png, 03-settings.png, 04-pen.png, 05-first-lesson-part.png. I looked at 01 and 03 as images and read the others as page text. Page load showed no console errors or warnings. I did not finish a lesson, hear audio, or use pen hardware.

| ID | Friction | Fix or limit |
| --- | --- | --- |
| F1 | The README says to start with Pen check, but the home screen only shows it as a small header link. The big card says Start here and goes straight to a Trace item. | Fix: one-time first-run card "Check your pen first" linking to Pen check, dismissible. |
| F2 | No version number or build date anywhere in the app, so Cal cannot tell whether an update took effect. package.json says 0.1.0 and is not shown. | Fix: show version and build date at the bottom of Settings, and in the installer finish page. |
| F3 | No export or import of progress. Settings has no backup control. Clearing Edge site data, switching profile, or a future Chromium change would erase everything with no way back. | Fix: Settings buttons "Export progress" (downloads JSON of the qalam.* keys, without the API key) and "Import progress". This is also the mitigation for question 2 if storage does not carry over. |
| F4 | Settings shows "No Arabic voice found" in headless. On the Surface this depends on Edge's online natural voices or a Windows Arabic speech pack, so offline first run may have silent listening exercises. | Fix: on the first Listen item without a voice, show a short notice with the Windows Settings path (Time and language, Speech). Limit: real voice list not checked here. |
| F5 | Settings opens with Pen, then a long Claude block, then Sound at the bottom; the voice choice is a long scroll away from the first-run need. | Limit, low priority. Optional fix: move Sound above Claude. |
| F6 | In an app window there is no address bar or back button. The app uses hash routes and its own close (X) buttons. Alt+Left probably works. | Limit: confirm in test check 12. Fix if it fails: add a visible Back on every screen. |
| F7 | The API key is kept in file:// localStorage with Remember on, readable by any local HTML file in that profile. | Limit and mitigation: leave Remember off or use a spend-limited key; state it in Settings help text. |
| F8 | The home Course tab lists all three modules (9 plus 5 plus 13 lessons) in one scroll with no collapse. Cal studies out of order (R-04), so this is acceptable. | Limit, no fix. |
| F9 | Smart App Control or SmartScreen may stop Qalam-Setup.exe on every update (finding c). | Fix: always ship Qalam.html in the release and list the fallback steps in the release notes. Limit: warnings cannot be removed without code signing. |

## 05 / Test plan Cal can follow on the Surface

Do these in order, after the first install. Mark each pass or fail.

0. Edge location. Open Command Prompt and run: reg query "HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe" /ve. Pass: it prints a path ending in msedge.exe. Also note Settings, Windows Security, App and browser control, Smart App Control: On, Evaluation, or Off.
1. Launch. Double-click the Qalam desktop shortcut. Pass: a window opens with no tabs or address bar and shows the Qalam home with the Course tab.
2. Download. In Edge, signed in to GitHub, open the release page and click Qalam-Setup.exe. Pass: the file downloads (after Keep, Show more, Keep anyway). Fail: GitHub shows 404, so check you are signed in in this Edge profile.
3. Pen check. Tap Pen check and draw with the pen. Pass: pointer type reads pen, pressure changes with force, tilt changes.
4. Eraser and button. Flip the pen to the eraser end and drag over a stroke, then use the barrel button. Pass: whole strokes are removed.
5. Palm rejection. Rest your palm on the pad, then write with the pen, then touch with a finger. Pass: no stray marks from the palm. Note whether a finger tap on a button is ignored right after writing.
6. Write a letter. Open the Start here card (Trace bāʾ), trace it and tap Check. Pass: the green model shows over your ink and you get a score. Try Show me and Undo.
7. Finish one part. Complete Write in unit 1. Pass: the summary offers the next part, and the unit shows a tick on the home screen.
8. Drag and drop. Open the Drag and drop part and move tiles with the pen, then with a finger. Pass: tiles follow the pen, and a tap also works.
9. Sound. Open a conversation lesson, tap Play. Pass: you hear Arabic in a man's and a woman's voice. Fail: open Settings, Arabic voice, and note what is listed.
10. Listen and write. Run one Listen and write item with Play and Slow. Pass: both play and the answer is shown after checking.
11. Review. Miss an item on purpose, finish, then open Practice. Pass: the Review card shows it due.
12. Navigation in app window. From a lesson press Alt+Left, and use the X on Settings. Pass: you can always get back home.
13. Progress survives a restart. Close the window, reopen from the Start menu. Pass: ticks and the Review count are unchanged.
14. Progress survives a move and an update. Before updating, note the ticks and review count. Run the newer Qalam-Setup.exe as in section 01. Pass: same ticks and same Review count, and the app opens from %LOCALAPPDATA%\Qalam. Then double-click the old dist\index.html copy in a normal Edge tab. Pass: it shows the same progress too (same profile).
15. Free write (optional). Add an API key in Settings, tap Test connection, and run one Free write check. Pass: you get boxes on the page. Then turn Remember off and close and reopen; the key is gone.

## 06 / Limits

- All app behaviour here is from headless Chrome on Linux. Edge, Windows 11, Surface hardware, the Surface Pen, voices and speech were not tested. Pen behaviour is the largest unverified area.
- The localStorage result (finding b) is tested on current Chromium, not on the Edge build on the Surface. The 2015 unique-origin proposal exists, so a future Edge could change this. If it did, localStorage would likely stop working for file pages entirely rather than just split per path; the export and import in F3 is the safety net. Check test 14 after every Edge update.
- The Edge --app behaviour with file URLs, GitHub private release downloads, and the msedge.exe App Paths entry are unconfirmed from primary sources (U or C) and are settled only by test checks 0 to 2.
- Two Microsoft pages I tried (Edge pen/ink doc, Edge PWA UX) did not give usable content. SmartScreen grading comes from one expert blog and one Microsoft support page.
- Walkthrough covered the home, practice, settings, pen check, and the first lesson part only. I did not complete a lesson part, test Free write, or audit the scorer.
- ARM64 Surface models: installer should run under emulation, and Edge's path on ARM was not confirmed.
