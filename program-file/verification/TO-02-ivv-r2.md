VERDICT: FAIL | TO-02 | round 2 | confidence: high

Scope: the ten round 1 findings (verification/TO-02-ivv.md), plus everything the fix touched in baseline/MER-02-user.md (mtime 18:31) and reports/TO-02-report.md ("Fix round 1"). Rulings R-09, R-10, R-11, R-15 and R-16 (DECISIONS.md) are applied as given.

| AC | Result | Evidence |
|----|--------|----------|
| 1 | MET | 02 (a) to (f) are graded or U. Citations now carry full URLs (lines 25, 26, 38, 41, 50). The unsourced draft-release claim is marked U (line 46), and --app support is cited as T (line 28). |
| 2 | MET | 02 (b) line 34 now includes the multi-profile case. R-16 pins Default (lines 65, 73, 84). B1 and check 2 record progress before the first move and compare after it. Save and Load progress (R-10) is the stated mitigation. |
| 3 | MET | B1 to B5 plus checks 1 to 14 need no code, and the wording fixes are in. The new profile check (check 3) and its recovery steps do not work as written (finding N1), but check 2 still detects a wrong profile. |
| 4 | MET | F1 to F10 each map to a fix or a limit. F10 was added for dropped finger taps (line 103). |

ROUND 1 FINDINGS
| # | Sev | Status | Evidence |
|---|-----|--------|----------|
| 1 | MAJOR | CLOSED | Claim corrected to last-used (line 29), loss list extended (line 34), and flag ban replaced per R-16 (line 84). B1 and check 2 detect the move. The new test and recovery the fix added are defective (see N1). |
| 2 | MINOR | CLOSED | Update step 1 is "Close every Qalam window" (line 18). |
| 3 | MINOR | CLOSED | 3b now uses %LOCALAPPDATA% in File Explorer, Open with Microsoft Edge, and the profile caveat (line 13). |
| 4 | MINOR | CLOSED | 14 numbered checks (within 10 to 15). B1 to B5 are pre-install setup, accepted as such. B1 and check 2 record the first move; check 13 covers the update. |
| 5 | MINOR | CLOSED | B4 gives the full Smart App Control path and what On, Evaluation and Off mean. Barrel-button wording fixed (check 5). Check 8 names unit 1, Drag and drop. Check 9 names Module 2, Greetings (confirmed on the home screen). Check 14 names Open Qalam.cmd. |
| 6 | MINOR | CLOSED | F2 and Update step 3 say package version and source fingerprint (R-09) (lines 20, 95, 129). |
| 7 | MINOR | CLOSED | Smart App Control FAQ kb/5008908 now has the no-bypass quote. The ghacks URL, both slugged Q&A URLs, the HoloLens 2 context and the "by design" attribution are present. |
| 8 | MINOR | CLOSED | Line 46 marks draft visibility U. Line 28 cites the IV&V run as T. |
| 9 | MINOR | CLOSED | Line 4 now reads headless Chrome 153 (Chrome for Testing 153.0.8010.12). |
| 10 | MINOR | CLOSED | F7 says Remember is On by default and gives the one-sentence Settings fix. F10 added. |

FINDINGS

- [MAJOR] N1. The fix added a profile test and recovery steps for the multi-profile case, and they do not work as written. Three defects:
  - (a) B2 (line 109) says "The installer pins the profile named Default". Edge's profile menu shows display names, not folder names. The first profile's folder is "Default"; later ones are "Profile 1", "Profile 2". edge://version shows the folder as "Profile path" (techcommunity.microsoft.com/discussions/edgeinsiderdiscussions/how-do-you-create-separate-shortcuts-for-different-profiles/817462, grade C). Cal cannot find a profile "named Default" in the menu, and a profile shown as "Profile 1" may be the Default folder.
  - (b) Check 3 (line 117) passes even when the profile is wrong. IV&V tested this in headless Chrome 153 (pin-exp.mjs). Progress was written in "Profile 1", with last_used = "Profile 1". The pinned launch (--profile-directory=Default --app=...) read null and set last_used to "Default". An unflagged launch afterwards (what Open Qalam.cmd does) also read null. So once the shortcut has run, Open Qalam.cmd opens Default too. Both windows show the same empty progress and check 3 passes. Check 14 (line 130) has the same blind spot.
  - (c) The recovery says to use "Save my progress in the old window" (line 15, B2 line 109, check 3 line 117). The old window runs Cal's pre-R-10 build, which has no Save or Load (the current dist/index.html has no export, import or backup control, IV&V round 1 walk). Per (b), that window also opens Default after the shortcut has run, not the profile holding the progress.
  Fix:
  - (1) B2: replace the profile sentence with: "Open Edge normally. If more than one profile is listed under your profile picture, switch to the one where you use Qalam, type edge://version in the address bar, and write down the last folder name in Profile path (Default, Profile 1, and so on). The installer uses the folder named Default. If yours is different, tell the PM before installing."
  - (2) Check 3: delete the Open Qalam.cmd comparison. Replace it with: "If check 2 failed: open Edge normally, switch to the profile you wrote down in B2, press Ctrl+O, and open %LOCALAPPDATA%\Qalam\Qalam.html. If your progress shows there, either edit the Qalam shortcut's --profile-directory to that folder name (README), or use Settings, Save my progress in that tab and Load progress in the shortcut window."
  - (3) Line 15 and B2: replace "Save my progress from the old window" and "in that window" with the same steps (the new Qalam.html opened in the profile that holds the progress).
  - (4) Check 14: add "This window follows the last profile used, which is Default after the shortcut runs; it does not test which profile holds your progress."
  - (5) 06 Limits: add "Launching the pinned shortcut makes Default the last-used profile, so unflagged launches (Open Qalam.cmd, double-click) follow it afterwards (T, IV&V headless Chrome 153; U for Edge)."

- [MINOR] N2. Cross-references and text that the fix made stale or contradictory:
  - Line 46: "until test check 2" should be "until B5" (download is now B5).
  - Line 51: "Test checks 3 to 6 cover it" should be "Checks 4 to 6".
  - Line 57: "(test check 0)" should be "(B3)".
  - Line 29: "If it fails, the installer must fall back to opening the HTML with the default handler" now follows the R-16 sentence and reads as if it is about the pin. Change it to "If Edge is not found, the installer opens the HTML in the default browser (R-15)."
  - Line 70: "make the shortcut open Qalam.html through the default handler and show a one-line note" contradicts R-15 and line 74 (skip shortcuts, open in the default browser, exit 3). Replace it with R-15's wording.
  - Line 135: "Re-run check 2 after every Edge update". Check 2 compares against the pre-install B1 snapshot. Change it to "Before an Edge update, note the ticks and Review count; after it, run check 11 and compare."
  - Line 139: "installer should run under emulation" contradicts R-11 and line 62 (native x64 and ARM64). Change it to "The installer ships native ARM64 (R-11); Edge's path on ARM64 is unconfirmed (U)."
  - Line 63: "unins000.exe" is an Inno Setup name left over after the tooling wording was made neutral. Change it to "an uninstaller (Uninstall.exe)".
  - reports/TO-02-report.md: LIMITS still says "checks 0 to 15", and SOURCES still lists the short Q&A URLs and the unnamed Smart App Control page. Update both to match MER-02.

CHECKS RUN
1. Read DECISIONS.md R-09 to R-16, the "Fix round 1" map in reports/TO-02-report.md, and all 140 lines of MER-02-user.md. Checked each round 1 fix against its line (table above).
2. Profile pin and side effect: `CHROME_PATH=/usr/bin/google-chrome node /tmp/ivv-scripts/pin-exp.mjs`.
   - write in "Profile 1": last_used = Profile 1
   - pinned --profile-directory=Default --app: reads null; last_used becomes Default
   - unflagged --app afterwards: reads null
   - profile folders: Default, Profile 1
   This confirms the R-16 pin isolates Default, and that the pin moves last_used (N1 b).
3. Course names: home screen text shows "Module 2: First conversations", and its first lesson is "Greetings" (src/course/module1.ts:66, id m1-l1). Check 9's wording is correct.
4. Source for N1 (a): techcommunity thread 817462 says the original profile folder is "Default", later ones are "Profile N", and edge://version gives the profile directory. Grade C.
5. Cross-reference sweep: grep for "check N" references in MER-02. Lines 46, 51 and 57 point to the old numbering; lines 99 (check 10) and 103 (check 5) are correct.
6. Sweeps on MER-02-user.md and TO-02-report.md: em dash U+2014: 0. En dash U+2013: 0. TODO, TBD, XXX, lorem, "[insert", FIXME: none.
7. Consistency with rulings. Line 14 and line 74 match R-15. Lines 62 and 65 match R-11 and R-16. Line 95 matches R-09. Lines 96 and 129 match R-10. Line 70 and line 139 conflict (N2).

LIMITS
- No Windows, Edge, Surface or pen hardware. N1 (b) is tested in Chromium (headless Chrome 153), not Edge. Edge's "Default profile for external links" setting may change unflagged launches (U).
- That Edge's menu shows display names rather than folder names rests on a grade C forum thread and Chromium behaviour. No Microsoft documentation was fetched for it.
- Save and Load progress (R-10) and the R-15 and R-16 installer behaviour are not built yet. IV&V checked the deliverable's description of them, not the code.
- Round 1 checks not touched by the fix (localStorage reproduction, source audit of unchanged citations, app walk) were not re-run.
