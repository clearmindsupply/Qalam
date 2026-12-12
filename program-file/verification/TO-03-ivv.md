VERDICT: FAIL | TO-03 | round 1 | confidence: high

Deliverable: baseline/MER-02-security.md (sha256 95a22b6b...b8c4). Report: reports/TO-03-report.md (sha256 84cc5efa...59d3). Checked 2026-12-06 against the working tree at HEAD 9bf5ef8. No cited file under src/, tests/, .github/ changed between b2bc183 and 9bf5ef8.

| AC | Result  | Evidence |
|----|---------|----------|
| 1  | MET     | All 24 threats (MER-02 lines 40 to 63) have a concrete Fix entry. T-07, T-08, T-15, T-16 and T-24 also name AR-1, AR-4, AR-3, AR-2 and AR-9. Two of the fixes are flawed: T-12 conflicts with R-09 (F1), and the Go-path fix for T-05 is incomplete (F2). |
| 2  | MET     | IN-01 to IN-19 are tagged S, W or B, each with a named command or observable result. IN-20 is tagged D. IV&V built a probe installer with the IN-19 command. The checks for IN-01, IN-02 (run with GOOS=windows), IN-03 and IN-18 all ran and passed (see CHECKS RUN). W items were not run because Wine is absent. Gaps: the test harness (F7), the pass condition (F8), the naming wording (F9), and a contradiction between IN-14 and IN-01 (F2). |
| 3  | NOT MET | P1 to P3, P5 to P8, M1, M2 (with F4), M4 and M5 can be applied line by line. IV&V scripted M2 and the Part One part of M3 straight from the text and ran both on the current 27 lessons. P4, line-test question 2, and M3 name characters only for Part One (Maha and Khalid). They give no names for the families, Part Two or Part Three. Part Two content seats are already dispatched under R-13 and R-14 (F3). |

FINDINGS
- [MAJOR] F1. The release stamp contradicts Ruling R-09. T-12 (line 51), REL-04 (line 124) and IN-19 step 1 (line 102) put the tag's commit and the commit time into the release Qalam.html. R-09 (DECISIONS.md line 19) says the page carries no commit hash or build timestamp: Settings shows the package version and a source fingerprint, and the release notes map version to commit. TO-06 lines 5 to 8 make MER-02 sections 03 and 04 binding on INFRA unless R-11 says otherwise. R-11 does not cover stamping, so INFRA is being told to do what R-09 forbids. It would also let the released Qalam.html differ from the committed dist/index.html that CI and IV&V checked.
  Fix:
  - Replace the T-12 fix and REL-04 with: "Release builds add nothing to the page. The Qalam.html asset is byte-identical to dist/index.html at the tag (R-09). The commit appears only in the release notes (REL-02)."
  - Change IN-19 step 1 to: "`npm ci && npm run build`, then `git diff --quiet -- dist/` must pass."
  - Add to IN-09 and REL-03: "sha256 of the Qalam.html asset equals `git show <tag>:dist/index.html | sha256sum`."
- [MAJOR] F2. On the Go path, the DLL-loading rules cannot be met as written, and they do not cover dependencies.
  - **Conflict between IN-01 and IN-14.** IN-01 (line 69) allows the standard library only. IN-14 (line 96) bans bare DLL names in NewLazyDLL and LoadLibrary, and requires a full path from GetSystemDirectory or LOAD_LIBRARY_SEARCH_SYSTEM32. Go 1.24.7's `syscall` package exports neither GetSystemDirectory nor LoadLibraryEx. GetSystemDirectory exists only in internal/syscall/windows/security_windows.go:159. So the only standard-library route to kernel32's GetSystemDirectoryW, LoadLibraryExW or SetDefaultDllDirectories is `syscall.NewLazyDLL("kernel32.dll")`, which IN-14 bans.
  - **That bare name is actually safe.** syscall.LoadDLL loads every name Go registers through sysdll from System32 only (/usr/local/go/src/syscall/dll_windows.go:72). The registered names are advapi32, bcryptprimitives, crypt32, dnsapi, iphlpapi, kernel32, mswsock, netapi32, ntdll, psapi, secur32, shell32, userenv and ws2_32. ole32.dll (for COM) and user32.dll (for the IN-16 message box) are not registered.
  - **Dependencies are not covered.** T-05's Go fix loads each DLL "by its full System32 path". Microsoft's DLL search-order page says dependent DLLs are searched by module name "even if the first DLL was loaded by specifying a full path". It also places the application folder (Downloads here) before the system folder. The C path covers this with SetDefaultDllDirectories, but the Go path has no equivalent, and the Go runtime does not call it (its only reference is in cmd/vendor/golang.org/x/sys).
  Fix: Amend IN-01, IN-14 and T-05 for the Go path:
  - (a) The first statement in main calls kernel32 SetDefaultDllDirectories(0x00000800) through `syscall.NewLazyDLL("kernel32.dll")`. If the call fails, the exe exits nonzero.
  - (b) Bare names are allowed only for the sysdll names listed above.
  - (c) ole32.dll, user32.dll and any other DLL are loaded with LoadLibraryExW and LOAD_LIBRARY_SEARCH_SYSTEM32, or by an absolute path from GetSystemDirectoryW.
  - Static check: the SetDefaultDllDirectories call is the first statement of main, and every NewLazyDLL or LoadDLL argument is either a sysdll name or absolute.
- [MAJOR] F3. P4 and M3 have no name list beyond Part One.
  - **Missing names.** P4 (line 165) names Maha and Khalid "and their families" but no family members. It gives nothing for Part Two or Part Three, which are D3 and D4. R-13 now binds the rule, and TO-10 and TO-11 (Part Two) are in wave 2 (R-14). Line-test question 2 and M3 cannot be applied to those modules.
  - **Unclear search.** M3 also does not say which fields to search or how to normalize them. Dialogue `voc` is fully vowelled (src/course/types.ts:13 to 20), so a whole-token Arabic search for مها misses مَهَا. Forms with clitics, such as ومها or لخالد, are not whole tokens either.
  Fix:
  - Add a per-book name table to P4: Arabic, transliteration and English spellings for Part One (including named family members), Part Two and Part Three. Take it from publisher or syllabus pages and give the URLs. Where public descriptions show no recurring characters, say so and cite the source.
  - In M3, search `speaker`, `en` and `tr` as whole words, case-insensitive and with diacritics folded. Search `voc` after M2 normalization, allowing an optional one-letter proclitic (و ف ب ل ك).
- [MINOR] F4. M2 and P2 ignore the homograph tag in vocab keys. Keys such as `'كيف حالك|f'` and `'درس|past'` carry a `|tag` suffix (src/course/vocab.ts:25, 41, 80), and `written()` at vocab.ts:407 strips it. Run as written on the current 27 lessons, M2 reports 10 misses. Eight of them are false: the tag is the only reason they miss.
  Fix: In P2 and M2, match `written(key)` (the text before `|`), not the raw key.
- [MINOR] F5. The S-1 probe can report "keyed by path" when storage is in fact shared. It reads `qalam.settings.v1`, which is written only when a setting changes (src/core/settings.ts:53 to 56; load() never writes it). If Cal has never changed a setting, the probe prints `false` even with a shared file:// bucket. That would understate T-07.
  Fix: Set the title to `String(Object.keys(localStorage).filter(k=>k.startsWith('qalam.')).length)`, after confirming in the app that progress exists. Never read a stored value. Also point S-1's "stop" branch to the R-10 export and import.
- [MINOR] F6. TB6 (line 31) says the network is used "only when Cal taps Check". The Settings connection test also calls the API: src/screens/Settings.tsx:28 calls testConnection at src/ai/claude.ts:164.
  Fix: Change it to "only when Cal taps Check in Free write or runs the connection test in Settings".
- [MINOR] F7. The Wine test harness is not specified, so W results can come out wrong:
  - (a) A default prefix can link the Desktop to the host's $HOME/Desktop. The Desktop .lnk then lands outside drive_c, and the IN-05 listing misses it.
  - (b) Wine's winemenubuilder copies new Start menu and Desktop shortcuts onto the build host as .desktop entries.
  - (c) The IN-11 stub writes its argv file inside drive_c, which breaks IN-05's "differs only by these paths".
  - (d) IN-04 greps `~/.wine/*.reg` instead of the test prefix.
  - (e) IN-02's `go list -deps` sets no GOOS, so on Linux it applies Linux build constraints.
  Fix: Add a harness paragraph to section 03:
  - Use a fresh `WINEPREFIX=$(mktemp -d)` and run `wineboot -i`.
  - Replace the shell-folder links with real directories.
  - Set `WINEDLLOVERRIDES=winemenubuilder.exe=d`.
  - Have the stub write to a Z: path outside drive_c.
  - Run `wineserver -w` before any listing.
  - Grep `$WINEPREFIX/*.reg`.
  - Run `GOOS=windows GOARCH=amd64 go list -deps ./tools/windows/...`.
- [MINOR] F8. The secret-scan pass condition is ambiguous. IN-13 (line 95) and REL-09 (line 142) say `grep -aEc ...` "returns 0". When nothing matches, grep -c prints 0 but exits 1. A script that checks exit status would read a clean file as a failure.
  Fix: Write "prints 0", or use `! grep -aqE '<pattern>' <file>` as the pass condition.
- [MINOR] F9. IN-05 (line 81) says "All names are constants in source", but item 3 uses `Qalam.html.tmp-<random>`.
  Fix: Add "except the random suffix of item 3, taken from crypto/rand and limited to [0-9a-f]".
- [MINOR] F10. The SmartScreen strings are quoted but not sourced. DOC-01 (line 145) quotes "Windows protected your PC", More info and Run anyway. Section 07 (line 209) says the prompts are "described in general terms, not quoted", and no SmartScreen source is cited. Microsoft's Defender SmartScreen page supports the behavior (a warning for files without established reputation) but not the dialog text.
  Fix: Cite that page in DOC-01 and 07. Change 07 to say the DOC-01 strings are expected wording that has not been confirmed on a Windows machine.
- [MINOR] F11. The intro to section 03 (line 67) and the report's STATUS both say every IN item is S, W or B, but IN-20 is D.
  Fix: Write "S, W, B, or D (IN-20)" in both places.
- [MINOR] F12. The sink grep in T-08 (line 47) and REL-06g (line 133) leaves out outerHTML, insertAdjacentHTML, document.write, srcdoc and createContextualFragment. None of these occur in src/ today (grep run this session).
  Fix: Use the pattern `dangerouslySetInnerHTML|innerHTML|outerHTML|insertAdjacentHTML|document\.write|srcdoc|createContextualFragment|eval\(|new Function`.
- [MINOR] F13. The baseline has not been updated for R-11. IN-03 and IN-19 fix GOARCH=amd64 and a single Qalam-Setup.exe, and T-15 says "Ship one amd64 exe". REL-01, REL-09, IN-13 and IN-18 also name one exe. R-11 overrides AR-3 so that x64 and ARM64 both ship, and TO-06 names Qalam-Setup-x64.exe and Qalam-Setup-arm64.exe. TO-06 lets R-11 take precedence, so INFRA is not blocked, but the baseline now disagrees with the Ruling.
  Fix:
  - IN-03: allow amd64 and arm64.
  - IN-19: build both with identical flags.
  - IN-13, IN-18, REL-01, REL-02, REL-03 and REL-09: apply to each exe by name.
  - The arm64 build gets S and B checks only: `objdump -f` shows the arm64 machine type, and the asInvoker and secret greps still apply.

CHECKS RUN
- Code claims, read against the files:
  - Storage keys match at src/core/settings.ts:23, src/course/progress.ts:16, src/course/review.ts:13, src/ai/profile.ts:27, src/ai/practice.ts:4 and src/ai/claude.ts:34 to 36 (remember defaults to true). The key handling at claude.ts:53 to 58 also matches.
  - API_URL is at claude.ts:25, and the only fetch in src/ is at claude.ts:141.
  - `sk-ant-api…` is at src/screens/Settings.tsx:45. The e2e mock is at tests/e2e/freewrite.spec.ts:4 and 51.
  - The cast includes Omar (src/course/alkitaab1.ts:14). The مها grep hits are exactly alkitaab1.ts:575 and 610, and vocab.ts:316.
  - README.md:28 has the no-copy line, README.md:100 has the spend limit and expiry, and README.md:110 has ARM64 Node.
  - All the above match the deliverable.
- `grep -rnE "dangerouslySetInnerHTML|innerHTML|eval\(|new Function" src/`: none. `import.meta.env|process.env` in src/ and vite.config.ts: none. Extended sink grep: none. `git grep` for real-key shapes: none.
- dist/index.html: 1 `sk-ant-` hit (the placeholder). The IN-13 regex prints 0 on it and 1 on synthetic api03 and admin01 keys.
- ci.yml: `permissions: contents: read` (lines 8 to 9). checkout, setup-node and upload-artifact are pinned to @v4. The committed-build check is at lines 31 to 36. dependabot.yml lines 13 to 16 cover github-actions. `.nvmrc` = `22`.
- Toolchain: go1.24.7 linux/amd64 and x86_64-w64-mingw32-gcc 13-win32, with windres present. wine, wine64, osslsigncode, pwsh and dotnet are all absent.
- Probe build in /tmp, outside the repo: stdlib Go, a windres manifest .syso, and the IN-19 command exactly as written.
  - `go list -m all` printed only `probe`.
  - `GOOS=windows go list -deps` showed no net, net/http, crypto/tls, net/rpc or net/smtp.
  - `strings | grep -c asInvoker` = 1.
  - Builds in two directories gave the same sha256 (7080c687...b06f).
  - The PE TimeDateStamp is 0, the subsystem is Windows GUI, and the only imported DLL is kernel32.dll.
  - The windres output is deterministic (997ea2c8...d598 twice).
- Go source:
  - The Go 1.23 junction change is confirmed (/usr/local/go/doc/godebug.md:242).
  - Lstat Sys() returns *syscall.Win32FileAttributeData (os/types_windows.go:276).
  - syscall.FILE_ATTRIBUTE_REPARSE_POINT exists.
  - The sysdll behavior and the missing exports are as stated in F2.
- M2 and M3 scripted from the section 05 text, run on the course modules through an esbuild bundle:
  - 27 lessons and 303 keys gave 10 misses. Stripping `|tag` leaves 2 real misses, both in existing content that predates the rule: إذا in ab-u4 and ماذا in ak1-c1.
  - Maha or Khalid in speaker, en or tr fields: 0 hits.
- Sources:
  - Microsoft Smart App Control FAQ: the no-bypass sentence is quoted exactly, and the page says unsigned apps are treated as untrusted. Supports T-14, DOC-04 and AR-5.
  - blink-dev "Treat file:// URLS as having unique origin" (Feb 2015): the localStorage question was asked on Feb 8 and never answered. Supports 07.
  - Microsoft Defender SmartScreen page: shows a warning for files with no reputation. It does not give the dialog strings (F10).
  - Microsoft Q&A thread: only a user post mentions More info and Run anyway.
  - Microsoft "Dynamic-link library search order": the dependency sentence and the search order are cited in F2.
- Sweeps:
  - Deliverable and report: 0 em dashes, 0 en dashes, 0 TODO, TBD, XXX, lorem or "[insert", no empty sections, and no exclamation points outside `!==`.
  - Counts match the report: 24 threats, 20 IN, 9 REL, 7 DOC, 9 AR, 8 P and 5 M.
  - All seven required sections are present, and every execution item in TO-03 is covered. No unrequested work.

LIMITS
- No W test ran because Wine is not installed. IN-04 to IN-11 and IN-16 were judged on whether they can be tested, not on results.
- No Windows machine, PowerShell or .NET was available. The SmartScreen dialog strings and `[System.Uri]::AbsoluteUri` output were not observed.
- Not verified: whether OneDrive cloud-file placeholders expose FILE_ATTRIBUTE_REPARSE_POINT to an unpackaged process. If they do, IN-07 would refuse to rewrite the Desktop shortcut on a Desktop backed up to OneDrive, and every update run would fail. INFRA should check this on the Surface.
- M4 was not run, because no new content is in scope for this TO.
- The installer-detection claim (T-17) and the claim that Windows 10 on ARM lacks x64 emulation (T-15) were checked from knowledge, not fetched. R-11 has since made T-15 moot.
- Protocol 08 high-stakes double check: this TO sets security controls, so a second IV&V by a fresh agent is required before closure.
