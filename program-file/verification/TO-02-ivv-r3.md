VERDICT: FAIL | TO-02 | round 3 | confidence: high

Scope: round 2 findings N1 and N2 (verification/TO-02-ivv-r2.md), plus everything fix round 2 touched in baseline/MER-02-user.md (mtime 18:41) and reports/TO-02-report.md ("Fix round 2"). R-16 (revised, 20:10) in DECISIONS.md is applied as given.

| AC | Result | Evidence |
|----|--------|----------|
| 1 | MET | 02 (a) to (f) unchanged in substance and still graded. Line 140 adds the techcommunity 817462 thread (C) for display names versus folder names. |
| 2 | MET | Line 34: progress survives in the same profile. Lines 14, 65 and 84: R-16 (revised) pins the last-used profile. B1, B2, check 2 and check 3 detect a wrong profile. Save and Load (R-10) is the backstop. The profile pin is broken by finding R3-1. |
| 3 | MET | B1 to B5 and checks 1 to 14 need no code. Check 3 now tests the shortcut Target. Two runnability defects remain: R3-2 and R3-3. |
| 4 | MET | F1 to F10 unchanged; each maps to a fix or a limit. |

ROUND 2 FINDINGS
| # | Sev | Status | Evidence |
|---|-----|--------|----------|
| N1 (a) | MAJOR | CLOSED | B1 (line 108) uses edge://version, Profile path, last folder. |
| N1 (b) | MAJOR | CLOSED | The Open Qalam.cmd comparison is gone. Check 3 (line 117) reads the shortcut Target against B1 and compares Greetings in the B1 profile. Check 14 (line 130) states its blind spot. New defects in check 3: R3-1 (quoting) and R3-3 (Ctrl+O). |
| N1 (c) | MAJOR | CLOSED | Recovery no longer uses Save in the old build (lines 15, 117). It edits the Target, or uses Save and Load in the new build. |
| N1 (4)(5) | MAJOR | CLOSED | Last-used side effect is stated (line 84). The Local State read is listed as not built (line 140). |
| N2 | MINOR | CLOSED | Fixed: line 46 (B5), line 51 (checks 4 to 6), line 57 (B3), line 29 and line 70 (R-15), line 135 (check 11), line 139 (R-11), line 63 (Uninstall.exe). Report LIMITS line 23 and SOURCES lines 16 to 20 match MER-02. |

FINDINGS

- [MAJOR] R3-1. The profile folder argument is not quoted. Every Edge profile folder other than Default is named "Profile N", which contains a space. Line 65 specifies the shortcut Arguments as `--profile-directory=<folder> --app="file:///..."`. It gives encoding rules for the URL but none for the folder. Lines 73 and 84 and R-16 (revised) use the same unquoted form.
  - Windows splits arguments on unquoted spaces. Microsoft Learn, Parsing C command-line arguments (grade A): "Arguments are delimited by whitespace characters, which are either spaces or tabs." and "A string surrounded by double quote marks is interpreted as a single argument". So `--profile-directory=Profile 1` reaches Edge as `--profile-directory=Profile` plus a stray `1`. Edge then opens a new, empty profile folder "Profile", and progress appears lost.
  - This is exactly the multi-profile case R-16 (revised) exists for.
  - Check 3's Target comparison then passes wrongly: the Target text "--profile-directory=Profile 1" looks identical to the B1 note "Profile 1".
  - Check 3's recovery ("edit the shortcut Target so --profile-directory= is the B1 folder") reproduces the same fault.
  - The techcommunity 817462 thread already cited in line 140 shows the working form: `--profile-directory="Profile 1"`.
  Fix:
  - (1) Line 65: change to `--profile-directory="<folder>"` and add "quote the folder name; profile folders other than Default contain a space".
  - (2) Line 73: "pass the profile as one argument (quoted in the .lnk Arguments string; a single argv element at launch)".
  - (3) Line 84: use the quoted form.
  - (4) Check 3, line 117. Pass: "it contains --profile-directory= followed by the B1 folder in double quotes, for example --profile-directory="Profile 1" (Default may appear with or without quotes)". Recovery: "type the folder name inside double quotes".
  - (5) Ask the PM to amend the R-16 (revised) text to the quoted form. IV&V does not edit rulings.

- [MINOR] R3-2. The download and update steps do not control which profile the installer pins.
  - (a) R-16 (revised) says to run the installer right after using Qalam in its profile. But the first install requires a download in Edge between B2 and the installer (step 1, B5). Neither step says the download must happen in the B1 profile. If Cal's GitHub sign-in lives in another profile, downloading there makes that profile the last-used one, and the installer pins it.
  - (b) Update step 2 (line 19) says only "Open the Releases page in Edge". It never says to use Qalam or download in the B1 profile first. Section 03 "On re-run" (lines 76 to 80) re-reads last_used on every run, so an update can overwrite a Target that Cal corrected by hand under check 3.
  - (c) Check 3's recovery edits only the desktop shortcut. The Start menu shortcut keeps the wrong folder, and check 11 reopens from the Start menu.
  - IV&V also measured that Chromium writes last_used to Local State about 10 seconds after a profile switch while the browser runs (CHECKS RUN 2). A very quick install could read the previous value.
  Fix:
  - (1) Step 1 and B5: "Download in the B1 profile. If GitHub is signed in only in another profile, sign in to GitHub in the B1 profile first."
  - (2) Update step 2: "Open Qalam from its shortcut first, then download the exe in that same Edge window's profile, wait about 15 seconds or close Edge, then run it."
  - (3) Section 03 On re-run: either keep the folder already pinned in the existing Qalam shortcut instead of re-reading Local State (needs a PM Ruling, since R-16 says install time), or state as a limit that every update re-pins the last-used profile.
  - (4) Check 13: add "and the shortcut Target still shows the B1 folder".
  - (5) Check 3 recovery: "edit both shortcuts: the desktop one, and the Start menu one (Start, right-click Qalam, Open file location, then Properties)".

- [MINOR] R3-3. Check 3 (line 117) tells Cal to "press Ctrl+O, and open %LOCALAPPDATA%\Qalam\Qalam.html". Microsoft's Edge keyboard shortcuts page (support.microsoft.com/en-us/edge/microsoft-edge-keyboard-shortcuts, grade A) lists "Ctrl + L or Ctrl + O (letter O) | Select the URL in the address bar to edit", not a file-open dialog. Cal may end up searching the web for the path instead of opening the file.
  Fix: Replace it with: "In File Explorer, type %LOCALAPPDATA%\Qalam in the address bar and press Enter, then drag Qalam.html onto the Edge window that is in the B1 profile." A file dropped on a window opens in that window's profile.

CHECKS RUN
1. Read R-16 (revised), the "Fix round 2" map, and all 141 lines of MER-02-user.md. Checked each N1 and N2 item at its line (table above). grep for `profile-directory` in MER-02 and DECISIONS.md: lines 14, 29, 65, 73, 84 and 117 and both R-16 entries; none quotes the folder.
2. Local State behaviour: `CHROME_PATH=/usr/bin/google-chrome node /tmp/ivv-scripts/flush-exp.mjs`.
   - A. Single profile, unflagged launches only: profile.last_used is absent. This confirms the R-16 fallback to Default is needed and is correct for a one-profile user.
   - B. Launched in "Profile 1" while running, polled every second: last_used stays absent through 9 s and reads "Profile 1" from 10 s.
   - C. After close: "Profile 1".
3. Round 2 run still applies: pin-exp.mjs showed --profile-directory=Default isolates Default and moves last_used to Default.
4. Sources fetched this round:
   - learn.microsoft.com/en-us/cpp/c-language/parsing-c-command-line-arguments: quotes above (A).
   - support.microsoft.com/en-us/edge/microsoft-edge-keyboard-shortcuts: Ctrl+O row quoted above (A).
   - techcommunity 817462 (round 2): `--profile-directory="Profile 1"` in a reply by Eric_MS (C).
5. Sweeps on MER-02-user.md and TO-02-report.md: em dash U+2014: 0. En dash U+2013: 0. TODO, TBD, XXX, lorem, "[insert", FIXME: none.
6. Ruling consistency: lines 14 and 70 to 74 match R-15. Lines 62 and 139 match R-11. Lines 14, 65 and 84 match R-16 (revised), including its unquoted form (R3-1). Lines 20, 95 and 129 match R-09.

LIMITS
- No Windows, Edge, Surface or pen hardware. R3-1 rests on documented Windows argument parsing; it was not run against a real .lnk. The Local State timing in check 2 is Chromium on Linux; Edge's write interval is U.
- Whether real Edge maps Ctrl+O to the address bar, as Microsoft's page says, or to a file dialog, as in Chrome, was not observed. The instruction is unreliable either way.
- The installer, the Local State read, and Save and Load (R-10) are not built. IV&V checked the deliverable's description of them, not code.
- Round 1 and round 2 checks not touched by this fix (localStorage reproduction, source audit of unchanged citations, app walk) were not re-run.
