# MER-02 / USER / Surface install, update, and first-run walkthrough

Seat: 05 USER. Task Order: TO-02. Date: 2026-12-06.
Source grades: A = Microsoft, Chromium or other primary documentation. B = recognised expert write-up or first-hand technical post. C = forum or community answer, unconfirmed. T = tested (headless Chrome 153, Chrome for Testing 153.0.8010.12, on Linux; same Chromium engine as Edge, not Edge itself; seat 05 and IV&V both ran it). U = unknown.

## 01 / Install and update flow, step by step as Cal will do it

First install
0. Before you install: do B1 and B2 of the test plan (section 05). B1 notes the folder of the Edge profile that holds your Qalam progress (edge://version, Profile path). B2 records your progress numbers by opening Qalam with Open Qalam.cmd in that same Edge profile. Run the installer right after, without using another Edge profile in between, so the installer reads that profile as the last used one (R-16).
1. On the Surface, open Edge, signed in to GitHub in the same Edge profile you normally use. Go to the repo Releases page and open the pre-release.
2. Under Assets, click Qalam-Setup.exe. Edge shows a download warning (uncommon file). Hover the entry in the downloads list, click the three dots, Keep, then Show more, then Keep anyway.
3. Open the downloaded exe. Windows may show "Windows protected your PC". Click More info, then Run anyway. If Smart App Control is on, there is no Run anyway: the exe is blocked outright. Go to step 3b.
3b. Fallback: download Qalam.html from the same release page. In File Explorer, type %LOCALAPPDATA% in the address bar and press Enter, make a folder named Qalam, and move Qalam.html into it. Right-click Qalam.html, Open with, Microsoft Edge. Progress is the same only in the Edge profile you normally use (finding b).
4. The installer copies Qalam.html to %LOCALAPPDATA%\Qalam, creates Start menu and desktop shortcuts named Qalam, and launches Qalam in an Edge app window. Per R-16 the installer reads Edge's last-used profile folder from Local State (read only), and pins it with --profile-directory=<folder> on the shortcuts and the launch; if it cannot read a plain folder name (Default or Profile N) it pins Default. Per R-15 it then shows one short success message naming where Qalam went and that shortcuts were made. If Edge is missing it opens the file in the default browser, skips shortcuts, and exits with code 3 (R-15).
5. First run: tap Pen check, write with the pen, confirm pointer type reads pen and pressure moves. Then run the test plan in section 05. If check 2 or check 3 fails, you are in a different profile than the one that holds your progress: follow the recovery in check 3 (it does not need Save in the old build, which has none).

Update
1. Close every Qalam window.
2. Open the Releases page in Edge, download the newer Qalam-Setup.exe, and repeat steps 2 and 3 above. Each new exe is a new file with no reputation, so the same two warnings appear every time. The installer overwrites Qalam.html in the same folder, rewrites the same two shortcuts, relaunches, and shows the same one-line success message.
3. Confirm the new version (R-09: Settings shows the package version and a source fingerprint) and that progress is still there (Course ticks and Review count). Before updating you may use Settings, Save my progress (R-10) as a backup.

## 02 / Findings (a) to (f)

(a) Edge --app= with file:// URLs
- Microsoft Learn PWA page (https://learn.microsoft.com/en-us/microsoft-edge/progressive-web-apps/ux): no mention of --app, file URLs or profile sharing. Grade A, no answer.
- A Microsoft Q&A answer (https://learn.microsoft.com/en-us/answers/questions/1724507/problem-with-registering-the-website-as-an-applica) in a HoloLens 2 context says a single-dash -app=C:<path to your HTML file> on an installed-PWA msedge_proxy.exe shortcut target works for a local HTML file, per the asker. Grade C.
- The repo's own Open Qalam.cmd already launches `msedge --app=file:///...` and the README presents it as working. Not independently tested in real Edge.
- Tested (T): IV&V loaded --app=file:///.../Qalam.html in headless Chrome 153 and the app ran with shared storage. Not documented by Microsoft for file URLs, and real Edge window chrome is U. Verify on the Surface (test check 1).
- Profile: with no --profile-directory, Chromium opens the last-used profile (T: IV&V headless Chrome 153 set profile.last_used to Profile 1, launched --app without a profile flag, and read null; U for Edge, whose "default profile for external links" setting may matter). R-16 (revised) therefore has the installer read the last-used profile folder from Local State and pin it with --profile-directory (fallback Default). If Edge is not found, the installer opens the HTML in the default browser (R-15). Unknown (U) whether the app window shows the page's title and a back button; the app has its own close buttons.

(b) localStorage across file paths
- Tested (T): a page at file:///tmp/to02/a/index.html wrote localStorage; after closing the browser and reopening the same profile, a different file at file:///tmp/to02/b/Qalam/Qalam.html read the same value. location.origin is "file://" for both. A second, different profile read nothing (null).
- Chromium blink-dev "Treat file:// URLs as having unique origin" (groups.google.com/a/chromium.org/g/blink-dev/c/--KjSROtcMQ): approved Feb 2015 but the thread does not say it shipped for storage, and nobody answers the storage migration question. Grade A for the proposal, U for current Edge. The test above shows it is not in effect in current Chromium.
- Meaning: storage is keyed to the profile plus the scheme "file://", not to the folder or file name. Moving the HTML, renaming it, or opening it from two places all see the same data, as long as it is the same Edge profile. It is lost (appears lost) if: Cal has more than one Edge profile and a different one was used last or is launched (the --app shortcut without a profile flag follows the last-used profile; R-16 pins the profile that was last used at install time, so progress held in any other profile will not show, and running the pinned shortcut also makes that profile the last-used one), a different --user-data-dir is used, InPrivate or Guest, Edge is set to clear site data on exit, or the user clears browsing data for all time.
- Side effect (security): every local HTML file opened in that profile shares this storage. "Remember the key" is On by default (src/ai/claude.ts, remember: true), so the API key sits in the shared file:// storage out of the box, and another local HTML file opened in that profile could read it (IV&V confirmed a cross-file read). R-11 accepts this for personal use; the README tells Cal. Mitigation: turn Remember off, or keep a spend-limited key.

(c) SmartScreen and Mark of the Web
- Edge flags uncommon downloads. Steps: downloads list, three dots, Keep, Show more, Keep anyway (https://www.ghacks.net/2022/07/02/how-to-deal-with-microsoft-edges-isnt-commonly-downloaded-warning, no byline or date on the page). Grade B.
- Windows adds Mark of the Web to files downloaded from the internet and checks it on open; to clear it, right-click the file, Properties, General, Unblock, Apply (https://support.microsoft.com/help/883260, Attachment Manager). Grade A.
- For unknown-reputation exes Windows shows a blue prompt: More info, then Run anyway; no prompt if the file has no Mark of the Web or has good reputation (Eric Lawrence, https://textslashplain.com/2023/08/23/smartscreen-application-reputation-in-pictures). Grade B.
- Smart App Control: "If the app is unsigned, or the signature is invalid, Smart App Control will consider it untrusted and block it" (https://support.microsoft.com/kb/5008908, Smart App Control FAQ, which also says: "There is currently no way to bypass Smart App Control protection for individual apps."). Grade A. It is turned off from Windows Security, App and browser control, Smart App Control. Cal must check this setting; if it is On, an unsigned Qalam-Setup.exe cannot be run at all.
- Each release is a new hash, so the warnings recur on every update. Code signing would reduce this but costs money and is out of scope under R-05. Not researched beyond this.

(d) Private repo release assets in a browser
- A GitHub community thread (https://github.com/orgs/community/discussions/47453, closed unanswered) reports the github.com releases download link works in a signed-in browser but returns Not Found to curl with a token, and that scripts must use the API asset endpoint with Accept: application/octet-stream. Grade C.
- No GitHub documentation was fetched, so "works for a signed-in collaborator" is unconfirmed (U) until B5. Expected failure mode: if Edge is signed in under a different profile, the asset URL shows a 404 page. Whether draft releases are limited to people with write access is unsourced here (U, GitHub releases docs not fetched); the R-05 pre-release is not a draft, so this should not matter.
- Consequence: no in-app update check, no link in the app that works for anyone not signed in. Fine for a one-user private tool.

(e) Edge pen and Windows Ink in app windows
- The Microsoft Edge pen/ink doc could not be fetched (U). A Microsoft Q&A thread (https://learn.microsoft.com/en-gb/answers/questions/2116584/how-to-prevent-windows-from-ignoring-touch-input-w) reports Windows ignores new touch input while the pen is actively writing; "by design" comes from a responder's follow-up comment, not Microsoft documentation. Chrome or Edge see touch cancelled. Grade C. This supports the app's palm rejection but also means a finger tap during pen use may be dropped, which can look like a dead button.
- Pointer events with pointerType "pen" and pressure: the app's e2e suite drives these through Chrome DevTools, which is simulation only. Real Surface Pen behaviour in an Edge --app window (pressure, eraser end, barrel button, tilt, Delegated Ink Trails) is unverified here (U). Checks 4 to 6 cover it.
- Nothing found says app mode changes pointer or ink behaviour. U.

(f) msedge.exe location and App Paths
- Typical path: C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe (https://windowsreport.com/msedge-exe/). Grade C. Whether a Surface on ARM64 uses the same folder is unknown (U).
- App Paths is documented: HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\<exe name> and the per-user HKCU equivalent; the (Default) value is the full path (https://learn.microsoft.com/en-us/windows/win32/shell/app-registration). Grade A. That an msedge.exe entry exists there was not confirmed in any source (U). Open Qalam.cmd relies on `Start-Process msedge` resolving, which needs it.
- Verify on the Surface: `reg query "HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe" /ve` (B3).

## 03 / Requirements for the installer

Files and folders
- Per-user install, no admin prompt. Built for x64 and ARM64 (R-11); the Surface may be ARM64.
- Install folder: %LOCALAPPDATA%\Qalam. Files: Qalam.html (the app, exact same single file as the release asset), Qalam.ico, and an uninstaller (Uninstall.exe).
- Shortcuts: "Qalam.lnk" in the current user's Start Menu\Programs, and "Qalam.lnk" on the desktop (resolve the real desktop folder through the shell, so OneDrive-redirected desktops work).
- Shortcut target: the resolved msedge.exe. Arguments: --profile-directory=<folder> --app="file:///C:/Users/<user>/AppData/Local/Qalam/Qalam.html" where <folder> is the last-used profile folder read from %LOCALAPPDATA%\Microsoft\Edge\User Data\Local State (profile.last_used, read only, nothing written) at install time, or Default if the file or key is missing or the value is not a plain folder name (Default or Profile N) (R-16 revised) (percent-encode spaces and non-ASCII characters, forward slashes). Start in: the install folder. Icon: Qalam.ico.

Finding Edge, in order
1. App Paths default value for msedge.exe, HKLM then HKCU.
2. C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe, then C:\Program Files\Microsoft\Edge\Application\msedge.exe.
3. If none exists (R-15): write the file, open it in the default browser, skip shortcuts, and exit 3.

Launch
- After install, launch exactly as the shortcut does (Edge app mode, with the same --profile-directory=<folder>, R-16).
- Output: one short success message naming where Qalam went and that shortcuts were made (R-15); --quiet and --no-ui suppress it. If Edge is missing: write the file, open it with the default browser, skip shortcuts, exit 3 (R-15).

On re-run (update)
- Detect an existing install at the same path and overwrite Qalam.html in place. Keep the same folder and file name every time, so the URL never changes.
- Recreate both shortcuts idempotently (no duplicates, no "Qalam (2)").
- If a Qalam window is open, tell the user to close it and reopen; do not kill Edge.
- Include the old and new version in the success message where known. Embed the package version in the installer and in Qalam.html (see F2).

Must never be touched
- Edge profile data of any kind: no deleting, clearing, or copying LevelDB, Local Storage, IndexedDB, cookies, or site data. This is where all progress, the review queue, settings and the API key live.
- Allowed and required (R-16 revised): --profile-directory=<folder> on the shortcuts and the launch, where <folder> is the last-used profile at install time (fallback Default). The installer only reads Local State; it never writes it. The README explains how to change it (edit the shortcut's folder name). No --user-data-dir, --incognito, --guest, --inprivate, or --disable-features flags. A profile other than the one holding his progress hides it (finding b, T). Running the pinned shortcut makes that profile the last-used one, so later unflagged launches follow it (T, IV&V headless Chrome 153; U for Edge).
- No changes to Edge policies, default browser, file associations for .html, SmartScreen or Smart App Control settings, or the registry outside the installer's own uninstall entry.
- The uninstaller removes only the Qalam folder and the two shortcuts. It does not clear browser data. If a "remove my progress" option is ever added it must be a separate, unticked choice that points the user to Edge settings.

## 04 / First-run friction in the current app

Walked in headless Chrome at 1368 by 912 from dist/index.html with a fresh profile. Screenshots: program-file/baseline/shots/01-home.png (home), 02-practice.png, 03-settings.png, 04-pen.png, 05-first-lesson-part.png. I looked at 01 and 03 as images and read the others as page text. Page load showed no console errors or warnings. I did not finish a lesson, hear audio, or use pen hardware.

| ID | Friction | Fix or limit |
| --- | --- | --- |
| F1 | The README says to start with Pen check, but the home screen only shows it as a small header link. The big card says Start here and goes straight to a Trace item. | Fix: one-time first-run card "Check your pen first" linking to Pen check, dismissible. |
| F2 | No version number anywhere in the app, so Cal cannot tell whether an update took effect. package.json says 0.1.0 and is not shown. | Fix: show package version and source fingerprint at the bottom of Settings (R-09: CI fails on a stale dist, so no build timestamp); release notes map version to commit. |
| F3 | No export or import of progress (now R-10: Save my progress and Load progress in Settings). Settings has no backup control. Clearing Edge site data, switching profile, or a future Chromium change would erase everything with no way back. | Fix (R-10): Save and Load progress in Settings (JSON of the qalam.* keys, without the API key). This is also the mitigation for question 2 if storage does not carry over. |
| F4 | Settings shows "No Arabic voice found" in headless. On the Surface this depends on Edge's online natural voices or a Windows Arabic speech pack, so offline first run may have silent listening exercises. | Fix: on the first Listen item without a voice, show a short notice with the Windows Settings path (Time and language, Speech). Limit: real voice list not checked here. |
| F5 | Settings opens with Pen, then a long Claude block, then Sound at the bottom; the voice choice is a long scroll away from the first-run need. | Limit, low priority. Optional fix: move Sound above Claude. |
| F6 | In an app window there is no address bar or back button. The app uses hash routes and its own close (X) buttons. Alt+Left probably works. | Limit: confirm in test check 10. Fix if it fails: add a visible Back on every screen. |
| F7 | Remember the key is On by default, so the API key sits in shared file:// localStorage out of the box, readable by any local HTML file in that profile. | R-11 accepts the risk. Fix: add one sentence to the Settings help: "Other HTML files opened from disk in this Edge profile can read a remembered key." Mitigation: turn Remember off or use a spend-limited key. |
| F8 | The home Course tab lists all three modules (9 plus 5 plus 13 lessons) in one scroll with no collapse. Cal studies out of order (R-04), so this is acceptable. | Limit, no fix. |
| F9 | Smart App Control or SmartScreen may stop Qalam-Setup.exe on every update (finding c). | Fix: always ship Qalam.html in the release and list the fallback steps in the release notes. Limit: warnings cannot be removed without code signing. |
| F10 | Windows ignores finger taps while the pen is writing (C, Q&A 2116584), so a tap just after writing can look like a dead button. | Limit: OS behaviour the app cannot change; test check 5 records it. |

## 05 / Test plan Cal can follow on the Surface

Before you install (do these first, in this order)
- B1. Find the profile that holds Qalam. Open Edge normally. If more than one profile is listed under your profile picture, switch to the one where you use Qalam. Type edge://version in the address bar and write down the last folder name in Profile path (Default, Profile 1, and so on). The installer pins the last-used profile at install time (R-16 revised), so use this one right before installing.
- B2. Still in that profile, open Qalam with Open Qalam.cmd. Write down three numbers: the ticks on unit 1 (Module 1, Long vowels), the ticks on Module 2, Greetings, and the Review count. Run the installer right after this, before opening any other Edge profile.
- B3. Check Edge's location. Open Command Prompt and run: reg query "HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe" /ve. Pass: it prints a path ending in msedge.exe.
- B4. Check Smart App Control: Start, Settings, Privacy and security, Windows Security, App and browser control, Smart App Control settings. If On: use step 3b in section 01 (the exe cannot run). If Evaluation or Off: the installer can run.
- B5. Download. In Edge, signed in to GitHub, open the release page and click Qalam-Setup.exe. Pass: the file downloads (after Keep, Show more, Keep anyway). Fail: GitHub shows 404, so check you are signed in in this Edge profile.

After the first install (R-15: the installer shows one short success message; Pass if it names where Qalam went and says shortcuts were made)
1. Launch. Double-click the Qalam desktop shortcut. Pass: a window opens with no tabs or address bar and shows the Qalam home with the Course tab.
2. Progress carried over. Pass: the shortcut window shows the same unit 1 ticks, Module 2 Greetings ticks and Review count you wrote down in B2. This is the move from the current folder to %LOCALAPPDATA%\Qalam. Fail: any number differs or is empty.
3. Right profile. Right-click the Qalam desktop shortcut, Properties, and read Target. Pass: it contains --profile-directory= followed by the same folder you wrote down in B1. Then open Edge normally, switch to the profile from B1, press Ctrl+O, and open %LOCALAPPDATA%\Qalam\Qalam.html. Pass: the Module 2 Greetings ticks in that tab equal the ones in the shortcut window. Fail: they differ (the shortcut is in a different profile). Recovery, no Save needed in the old build: edit the shortcut Target so --profile-directory= is the B1 folder, and relaunch. If B1 progress is in a profile the Qalam.html tab shows correctly, you can also use Settings, Save my progress in that tab and Load progress in the shortcut window (the new build has both, R-10).
4. Pen check. Tap Pen check and draw with the pen. Pass: pointer type reads pen, pressure changes with force, tilt changes.
5. Eraser and button, and palm. Flip the pen to the eraser end and drag over a stroke, then hold the barrel button and drag over a stroke. Pass: whole strokes are removed. Then rest your palm on the pad and write with the pen. Pass: no stray marks. Note whether a finger tap on a button is ignored right after writing (Windows does this, F10).
6. Write a letter. Open the Start here card (Trace bāʾ), trace it and tap Check. Pass: the green model shows over your ink and you get a score. Try Show me and Undo.
7. Finish one part. Complete Write in unit 1. Pass: the summary offers the next part, and the unit shows a tick on the home screen.
8. Drag and drop. Open unit 1, Drag and drop, and move tiles with the pen, then with a finger. Pass: tiles follow the pen, and a tap also works.
9. Sound. Open Module 2, Greetings, tap Play. Pass: you hear Arabic in a man's and a woman's voice. Fail: open Settings, Arabic voice, and note what is listed. Then run one Listen and write item with Play and Slow. Pass: both play and the answer is shown after checking.
10. Review and navigation. Miss an item on purpose, finish, then open Practice. Pass: the Review card shows it due. Then from a lesson press Alt+Left, and use the X on Settings. Pass: you can always get back home.
11. Restart. Close the window, reopen from the Start menu. Pass: ticks and the Review count are unchanged.
12. Free write (optional). Add an API key in Settings, tap Test connection, and run one Free write check. Pass: you get boxes on the page. Then turn Remember off and close and reopen; the key is gone.

After the next update
13. Save my progress in Settings first (R-10). Close every Qalam window, run the newer Qalam-Setup.exe as in section 01. Pass: same ticks and same Review count, and Settings shows the new version and source fingerprint (R-09).
14. Old copy. Run Open Qalam.cmd in the folder where you kept Qalam before. Pass: it shows the same progress. Note: this window follows the last profile used, which is the pinned profile after the shortcut runs; it does not test which profile holds your progress (check 3 does).

## 06 / Limits

- All app behaviour here is from headless Chrome 153 on Linux. Edge, Windows 11, Surface hardware, the Surface Pen, voices and speech were not tested. Pen behaviour is the largest unverified area.
- The localStorage result (finding b) is tested on current Chromium, not on the Edge build on the Surface. The 2015 unique-origin proposal exists, so a future Edge could change this. If it did, localStorage would likely stop working for file pages entirely rather than just split per path; Save and Load progress (R-10, F3) is the safety net. Before an Edge update, note the ticks and Review count; after it, run check 11 and compare.
- The Edge --app behaviour with file URLs, GitHub private release downloads, and the msedge.exe App Paths entry are unconfirmed from primary sources (U or C) and are settled only by test checks B3, B5 and 1.
- Two Microsoft pages I tried (Edge pen/ink doc, Edge PWA UX) did not give usable content. SmartScreen grading comes from one expert blog and one Microsoft support page.
- Walkthrough covered the home, practice, settings, pen check, and the first lesson part only. I did not complete a lesson part, test Free write, or audit the scorer.
- ARM64 Surface models: The installer ships native ARM64 and x64 (R-11); Edge's path on ARM64 is unconfirmed (U).
- Edge's profile menu shows display names, not folder names; edge://version shows the folder as Profile path (Microsoft Edge Insider forum thread, grade C: https://techcommunity.microsoft.com/discussions/edgeinsiderdiscussions/how-do-you-create-separate-shortcuts-for-different-profiles/817462). The installer's Local State read (R-16 revised) is not built yet, so it is described, not tested.
