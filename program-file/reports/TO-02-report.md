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
- support.microsoft.com/help/883260 (A); Smart App Control support page (A); learn.microsoft.com/windows/win32/shell/app-registration (A)
- textslashplain.com/2023/08/23/smartscreen-application-reputation-in-pictures (B); ghacks.net 2022/07/02 Edge uncommon download (B)
- github.com/orgs/community/discussions/47453 (C); windowsreport.com/msedge-exe (C); learn.microsoft.com/answers/questions/1724507 (C) and /2116584 (C)

LIMITS
- No Edge, Windows, Surface or pen hardware. Edge --app with file URLs, GitHub private asset download, msedge.exe App Paths entry, and real pen and voice behaviour are unconfirmed; the Surface test plan (checks 0 to 15) covers them.
- Edge pen/ink doc and Edge PWA UX page gave nothing usable.

NOT DONE
- Full lesson completion, audio, Free write, scorer review, code-signing options research, ARM64 Edge path confirmation.
