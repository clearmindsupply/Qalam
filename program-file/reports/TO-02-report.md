# TO-02 report (SEAT / 05 USER)

STATUS: DONE with open unknowns (hardware and real Edge not testable here).

FILES
- /home/claude/qalam/program-file/baseline/MER-02-user.md (deliverable)
- /home/claude/qalam/program-file/baseline/shots/01-home.png, 02-practice.png, 03-settings.png, 04-pen.png, 05-first-lesson-part.png
- /home/claude/qalam/program-file/reports/TO-02-report.md (this file)
- Scratch scripts only in /tmp/to02 (outside the repo).

EVIDENCE
- localStorage test in headless Chrome with a persistent profile: data written at file:///tmp/to02/a/index.html was read back from file:///tmp/to02/b/Qalam/Qalam.html after a restart (origin "file://"); a different profile read null. So progress survives moving to %LOCALAPPDATA%\Qalam in the same Edge profile.
- Walk of dist/index.html: home, practice, settings, pen check, first lesson part rendered with no console errors; no version display, no export, no first-run pen prompt, "No Arabic voice found" in headless.
- Research: SmartScreen steps (B), MOTW unblock (A), Smart App Control blocks unsigned exes (A), App Paths key location (A), msedge.exe path (C), private-release browser download (C), Windows drops touch while pen active (C).

SOURCES
- groups.google.com/a/chromium.org/g/blink-dev/c/--KjSROtcMQ (A, proposal only)
- support.microsoft.com/help/883260 (A); https://support.microsoft.com/kb/5008908 Smart App Control FAQ (A); https://learn.microsoft.com/en-us/windows/win32/shell/app-registration (A)
- https://textslashplain.com/2023/08/23/smartscreen-application-reputation-in-pictures (B); https://www.ghacks.net/2022/07/02/how-to-deal-with-microsoft-edges-isnt-commonly-downloaded-warning (B)
- https://github.com/orgs/community/discussions/47453 (C); https://windowsreport.com/msedge-exe/ (C); https://learn.microsoft.com/en-us/answers/questions/1724507/problem-with-registering-the-website-as-an-applica (C); https://learn.microsoft.com/en-gb/answers/questions/2116584/how-to-prevent-windows-from-ignoring-touch-input-w (C); https://techcommunity.microsoft.com/discussions/edgeinsiderdiscussions/how-do-you-create-separate-shortcuts-for-different-profiles/817462 (C)

LIMITS
- No Edge, Windows, Surface or pen hardware. Edge --app with file URLs, GitHub private asset download, msedge.exe App Paths entry, and real pen and voice behaviour are unconfirmed; the Surface test plan (B3, B5 and checks 1 to 14) covers them.
- Edge pen/ink doc and Edge PWA UX page gave nothing usable.

NOT DONE
- Full lesson completion, audio, Free write, scorer review, code-signing options research, ARM64 Edge path confirmation.

## Fix round 1

Source: verification/TO-02-ivv.md (FAIL, 0 critical, 1 major, 9 minor). All edits in baseline/MER-02-user.md.

- MAJOR (profile): 02 (a) now says --app opens the last-used profile when no --profile-directory is given (T, IV&V headless Chrome 153; U for Edge). 02 (b) adds the multi-profile case to the loss list. 03 now requires --profile-directory=Default on the shortcuts and the launch (R-16), replacing the ban, with the README as the way to change it and Save my progress (R-10) as backstop. 05 adds B2 (list Edge profiles before install), check 2 (progress matches B1) and check 3 (which profile holds Qalam, old window vs new shortcut). 01 step 0 and step 5 mirror this. R-15 (one success message, exit 3 without Edge) is in 01 step 4 and 03; R-10 is in 01, F3, 05 and 06.
- Update flow reordered: close every Qalam window is now step 1.
- Fallback 3b rewritten as File Explorer steps with Open with, Microsoft Edge, and the same-profile caveat.
- Test plan restructured: "Before you install" block B1 to B5, then checks 1 to 12 after first install, then 13 and 14 after the next update (14 checks in total plus B block; B1 records progress before install). Wording fixes for Smart App Control path, barrel button, unit 1 Drag and drop, Module 2 Greetings, and the old copy via Open Qalam.cmd.
- F2 now says package version and source fingerprint (R-09), not build date.
- Citations: full URLs added for Smart App Control FAQ (kb/5008908, with the no-bypass quote), ghacks, and both Q&A pages (HoloLens 2 context and "by design" from a follow-up comment noted).
- Unsourced claims: draft-release visibility marked U; --app support now cited as T (IV&V run).
- Grade legend corrected to headless Chrome 153 (Chrome for Testing 153.0.8010.12).
- F7 adds Remember On by default and the one-sentence Settings fix; new F10 for dropped finger taps after pen use.
- Also changed: installer wording made neutral on tooling (Go, x64 and ARM64 per R-11) instead of Inno or NSIS directives.
- Not changed: B-block count means the plan is B1 to B5 plus 14 numbered checks, above the 10 to 15 in TO-02 if B items are counted; the B items are pre-install setup, flagged here for IV&V.

## Fix round 2

Source: verification/TO-02-ivv-r2.md (FAIL, 1 major, 1 minor). All edits in baseline/MER-02-user.md, with R-16 (revised) applied.

- N1 (a): B1 now has Cal open edge://version in the Edge window that holds his progress and write down the last folder of Profile path (Default, Profile 1, ...), instead of a profile "named Default". Source for display names versus folder names added to section 06 (grade C).
- N1 (b): Check 3 now fails when the profile is wrong. Cal reads the shortcut's Properties Target and confirms --profile-directory= matches the B1 folder, then opens %LOCALAPPDATA%\Qalam\Qalam.html (Ctrl+O) in the B1 profile through normal Edge and compares the Module 2 Greetings ticks with the shortcut window. B2 records unit 1 ticks, Module 2 Greetings ticks and Review count in that profile before installing; check 2 compares against them. The Open Qalam.cmd comparison is gone. Check 14 notes it follows the last-used profile and does not test the profile.
- N1 (c): Every recovery that needed Save in the old build is removed. Recovery is now: edit the shortcut Target to the B1 folder, or Save my progress in the new Qalam.html tab and Load progress in the shortcut window (new build, R-10). Section 01 steps 0 and 5 and section 03 match; 03 states the installer reads Local State read only, pins profile.last_used with fallback Default, and must be run right after using Qalam in that profile.
- N1 (d): Section 06 gains the side effect that the pinned shortcut makes its profile the last-used one (T, IV&V headless Chrome 153; U for Edge) and that the Local State read is not built yet.
- N2: cross-references fixed (B5, checks 4 to 6, B3), the Edge-missing wording follows R-15 (open in default browser, skip shortcuts, exit 3), the Edge-update re-check now says to note ticks before and run check 11 after, the ARM64 limit follows R-11, and Uninstall.exe replaces the Inno name. LIMITS and SOURCES in this report now match MER-02.
- Not changed: B1 and B2 are pre-install setup outside the 14 numbered checks, as accepted in round 2.
