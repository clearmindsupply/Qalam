VERDICT: FAIL | TO-02 | round 1 | confidence: high

| AC | Result | Evidence |
|----|--------|----------|
| 1 | MET | MER-02-user.md 02 (a) to (f): each has a graded source or U. IV&V opened all 11 cited sources; each says what is claimed, within the grade given. URL precision and two unsourced side claims are open (findings 7, 8). |
| 2 | MET | MER-02 02 (b) and F3: progress survives in the same Edge profile; mitigation is Export/Import. IV&V reproduced the result three ways (CHECKS RUN 1 to 3). The conditions for "same profile" are incomplete (finding 1). |
| 3 | MET | MER-02 05: checks 0 to 15 need no code; one command-line step (reg query) can be pasted. Count, order and wording defects are open (findings 4, 5). |
| 4 | MET | MER-02 04: F1 to F9 each map to a fix or a limit. Walk claims confirmed (CHECKS RUN 4). One friction point in 02 (e) has no row (finding 10). |

FINDINGS

- [MAJOR] The deliverable says an `--app` launch uses the "default profile unless told otherwise" (MER-02 line 27). No source is given, and Chromium does not do this: with no `--profile-directory`, it opens the last-used profile. IV&V tested this in headless Chrome 153 (CHROME_PATH=/usr/bin/google-chrome). A user-data dir had `Default` holding a localStorage value. With `profile.last_used` set to "Profile 1" and no profile flag, `--app=file:///...` opened Profile 1 and read null. If Cal has more than one Edge profile (for example a school or work profile), the shortcut can open whichever profile he used last, and progress will look lost. The deliverable rests on Chromium behaviour, but its loss list in 02 (b) (line 32) leaves this case out. Its requirement 03 (line 81) bans `--profile-directory`, the one flag that would pin the profile, and no test check would expose the cause.
  Fix: (1) In 02 (a), replace "and default profile unless told otherwise" with "in the last-used Edge profile when no --profile-directory is given (T: Chromium, IV&V headless Chrome 153; U for Edge)". (2) In 02 (b), add to the "lost if" list: "Cal has more than one Edge profile and a different one was used last". (3) In 03 "Must never be touched", either allow `--profile-directory="<folder name of the profile that holds Qalam progress>"` when Edge has more than one profile, or state "single Edge profile assumed" as an explicit limit for a PM Ruling. (4) In 05, add a step before install: "In Edge, click your profile picture at top left. If more than one profile is listed, write down which one you use for Qalam." Add to check 13 or 14: "Pass: the shortcut window shows the same progress as the Open Qalam.cmd window did."

- [MINOR] Update flow is out of order (MER-02 lines 17 and 18). Step 1 runs the installer ("repeat steps 2 and 3"). Step 2 then says "Close the Qalam window first."
  Fix: Make "Close every Qalam window" step 1 of Update, then download and run, then confirm.

- [MINOR] The fallback in step 3b (line 12) is not runnable as written by a non-developer. "C:\Users\<you>\AppData\Local\Qalam" is a placeholder path inside a hidden folder. "Double-click it" opens the default browser. If that is not Edge, or Edge opens a different profile, the claim "Progress is the same" is false.
  Fix: Replace with: "In File Explorer, type %LOCALAPPDATA% in the address bar and press Enter, make a folder named Qalam, and move Qalam.html into it. Right-click Qalam.html, Open with, Microsoft Edge. Progress is the same only in the Edge profile you normally use (see finding b)."

- [MINOR] Test plan structure (MER-02 05). (a) It has 16 checks (0 to 15); TO-02 section 5 asks for 10 to 15. (b) Check 2 (Download) is a pre-install step, but the plan says "Do these in order, after the first install." (c) Check 14 needs a newer release, so it cannot run on the first pass. It also never records progress before the first install, and that is the AC-2 move from the current folder to %LOCALAPPDATA%\Qalam.
  Fix: Move checks 0 and 2 into an unnumbered "Before you install" block. Add that block's first step: "Open Qalam with Open Qalam.cmd and write down the ticks on the Course tab and the Review count." Renumber the rest as 1 to 14 or fewer. Split check 14 into "after first install: same ticks and Review count as you wrote down" and "after the next update: same again".

- [MINOR] Test plan wording leaves a non-developer guessing in places.
  Fix: Change these checks:
  - Check 0: give the Windows 11 path in full: "Start, Settings, Privacy and security, Windows Security, App and browser control, Smart App Control settings". Add "If On: use step 3b in section 01. If Evaluation or Off: the installer can run."
  - Check 4: replace "use the barrel button" with "hold the barrel button and drag over a stroke".
  - Check 8: name the part, for example "unit 1, Drag and drop".
  - Check 9: name the lesson, for example "Module 2, Greetings".
  - Check 14: replace "the old dist\index.html copy" with "the old copy: run Open Qalam.cmd in the folder where you kept Qalam before".

- [MINOR] F2's fix (line 92) and 03 (line 77) call for a "build date" in the app. That conflicts with Ruling R-09 (DECISIONS.md): CI fails on a stale dist, so the page cannot carry a build timestamp. Settings shows the package version and a source fingerprint instead.
  Fix: Replace "version and build date" with "package version and source fingerprint (R-09); release notes map version to commit".

- [MINOR] Several citations are imprecise. The Smart App Control page (line 39) and the ghacks write-up (line 36) have no URL. The two Q&A citations (lines 25 and 48) lack the slug, and the short form resolved to a question listing when IV&V fetched it.
  Fix: Use these URLs:
  - https://support.microsoft.com/kb/5008908 (Smart App Control FAQ; also quote "There is currently no way to bypass Smart App Control protection for individual apps.")
  - https://www.ghacks.net/2022/07/02/how-to-deal-with-microsoft-edges-isnt-commonly-downloaded-warning (no byline or date on the page)
  - https://learn.microsoft.com/en-us/answers/questions/1724507/problem-with-registering-the-website-as-an-applica (add: HoloLens 2 context, single-dash `-app=` on an installed-PWA `msedge_proxy.exe` target)
  - https://learn.microsoft.com/en-gb/answers/questions/2116584/how-to-prevent-windows-from-ignoring-touch-input-w ("by design" comes from a responder's follow-up comment)

- [MINOR] Two side claims have no source. (a) Line 44: "Draft releases are visible only to people with write access". (b) Line 27: "supported in practice by Chromium's long-standing --app switch".
  Fix: For (a), cite GitHub's releases documentation or mark it U. For (b), cite it as T: IV&V loaded `--app=file:///.../Qalam.html` in headless Chrome 153, and the app ran with shared storage (CHECKS RUN 3). Keep U for real Edge window chrome.

- [MINOR] The grade legend (line 4) says "headless Chrome 1 on Linux". The installed browser is Google Chrome for Testing 153.0.8010.12 (UA HeadlessChrome/153).
  Fix: Change it to "headless Chrome 153 (Chrome for Testing 153.0.8010.12) on Linux".

- [MINOR] Two gaps in security and friction coverage.
  - (a) 02 (b) line 33 and F7 do not say that "Remember the key" is On by default (src/ai/claude.ts:36, `remember: true`), so the API key sits in shared file:// storage out of the box. IV&V confirmed that cross-file read in CHECKS RUN 1. Settings already advises an expiration and a spend limit.
  - (b) 02 (e) names a friction point: a finger tap right after writing may be dropped and look like a dead button. Section 04 has no row for it (AC-4 coverage).
  Fix: (a) In F7, add "Remember is On by default", and narrow the fix to adding one sentence to the Settings help: "Other HTML files opened from disk in this Edge profile can read a remembered key." (b) Add F10: "Windows ignores finger taps while the pen is writing (C, Q&A 2116584). Limit: OS behaviour the app cannot change; check 5 records it."

CHECKS RUN
1. Seat's localStorage experiment, re-run with scripts in /tmp/ivv-scripts and pages in /tmp/ivv-data, outside the repo. Command: `CHROME_PATH=/usr/bin/google-chrome node ls-exp.mjs`. It writes at file:///tmp/ivv-data/a/index.html, then reads at file:///tmp/ivv-data/b/Qalam/Qalam.html.
   Output:
   - write: origin "file://", UA HeadlessChrome/153
   - same session at B: value present
   - after restart, same profile, at B: value present, matches token: true
   - different profile at B: null
   REPRODUCED.
2. Real app. Profile p3 opened /home/claude/qalam/dist/index.html. IV&V set Ink style to Qalam nib in Settings through the UI and seeded qalam.course.v1. dist/index.html was copied and renamed to /tmp/ivv-data/LocalAppData/Qalam/Qalam.html, and Chrome was relaunched with `--app=` on the copy.
   Output: settings match true, course match true, "Qalam nib" aria-pressed true on the moved copy. REPRODUCED with the shipped build.
3. `--app=file://` launch. In checks 2 and 5, Chrome 153 opened the page given in `--app` as its only page, and the app ran (window.__qalam present).
4. Walk of dist/index.html (headless, 1368x912), routes /, /practice, /settings, /pen and Start here.
   Confirmed:
   - no console errors or warnings
   - no version or build text
   - no export, import or backup control
   - Settings shows "No Arabic voice found..." (the message already names Windows Settings, Time and language, Speech)
   - section order is Pen, Claude (free write), Sound
   - Start goes to #/course/ab-u2/written, "Trace baa"
   - Pen check appears once on home, as a header link
   Viewed all five screenshots in baseline/shots/. They match the F-table descriptions.
5. Profile selection: `node profile-exp.mjs` (finding 1). Run 1 created Default and wrote a value. Run 2 set Local State profile.last_used to "Profile 1" and used no profile flag. It created "Profile 1" and read null.
6. Source audit: all 11 sources fetched or found.
   - blink-dev --KjSROtcMQ: Feb 2015 intent with LGTMs; the migration question goes unanswered.
   - Attachment Manager page (support.microsoft.com topic c48a4dcd, the KB 883260 target): MOTW, plus Properties, General, Unblock, Apply.
   - textslashplain 2023/08/23: More info, then Run anyway; no prompt with good reputation or no MOTW; hash-based reputation.
   - Smart App Control FAQ: the unsigned-app quote matches; no bypass.
   - ghacks 2022/07/02: Keep, Show more, Keep anyway.
   - app-registration: HKLM and HKCU App Paths, (Default) is the full path, ShellExecuteEx.
   - Edge PWA UX page: no --app or file content, as the seat says.
   - Q&A 1724507: `-app=C:<path>` via msedge_proxy.exe; the asker says it works.
   - Q&A 2116584: touch ignored while the pen writes; Chrome and Edge named; "by design" in a comment.
   - GitHub discussion 47453: Closed Unanswered; octet-stream asset endpoint.
   - windowsreport: Program Files (x86) path; no ARM64 mention.
   The first fetch of https://support.microsoft.com/help/883260 was blocked by a permission timeout. The same article was read at its topic URL.
7. Sweeps on MER-02-user.md and TO-02-report.md: em dash U+2014: 0. En dash U+2013: 0. TODO, TBD, XXX, lorem, "[insert", FIXME: none. Angle-bracket path placeholders appear on lines 12 (finding 3), 54 and 63 (spec templates, acceptable).
8. Fabrication check: no invented packages or APIs found. Inno Setup PrivilegesRequired=lowest, NSIS RequestExecutionLevel user, unins000.exe, msedge_proxy.exe, Delegated Ink Trails and `reg query ... /ve` are real names; IV&V checked them from knowledge, not fetched. Every repo file the deliverable cites exists: Open Qalam.cmd, src/ai/claude.ts, package.json 0.1.0.
9. Scope: sections 01 to 06 present as TO-02 requires. No unrequested work.

LIMITS
- No Windows, Edge, Surface or pen hardware. Every test ran on Linux in headless Chrome 153. Finding 1 is proven for Chromium, not for Edge; Edge's "Default profile for external links" setting may or may not affect command-line launches (U).
- Headless runs cannot show app-window chrome (title bar, back button), so F6 and check 12 remain device-only.
- The Inno Setup and NSIS directive names were not fetched.
- The working tree changed while IV&V ran (other seats committing). MER-02-user.md (mtime 18:11) and TO-02-report.md were read once and did not change. A modification to src/course/index.ts seen earlier is dated after the TO-02 report, so IV&V does not attribute it to this seat.
- Not high-stakes under the protocol (internal baseline, no personal data, not a security control), so no second IV&V is required for this record.
