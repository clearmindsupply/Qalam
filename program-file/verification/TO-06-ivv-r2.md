VERDICT: FAIL | TO-06 | round 2 | confidence: high

Deliverable: worktree /home/claude/wt/TO-06, branch wt/TO-06 at 338b49c (fix round 1 over bba591f). Seat report: reports/TO-06-report.md, "Fix round 1". Requirements: round 1 findings F1 to F10; DECISIONS R-15, R-16 (revised 20:10), R-18, R-19, R-20; MER-02-security v3 section 03 (IN-10, IN-11, IN-12, IN-21, LS-01 to LS-20 as dispatched, and the rest of section 03 under AC-4) and the section 04 docs items. The seat worktree was not modified: IV&V used a fresh worktree at /tmp/ivv-to06-r2 (since removed) and scratch copies under /tmp.

Summary. Every round 1 finding is closed or ruled except F9 (formatting regressed) and part of F10. The new profile pin works: 22 of 22 Local State cases pass under Wine on the release build and on a forced-stack-move build, the shortcuts launched through the Wine shell give Edge exactly two arguments including "Profile 12", and a trace shows the only file opened under Edge's data is Local State, read only, and nothing at all when Edge is missing. The round still FAILS on two counts. First, the fix commit adds a stray 4.5 MB installer binary to the repo. Second, IN-07 as revised in v3 is not implemented: a Desktop shortcut that OneDrive has made a cloud placeholder would block every update. Neither was in the fix-round dispatch, but both are in what AC-4 and the TO bind.

| AC | Result  | Evidence |
|----|---------|----------|
| 1  | MET     | Fresh worktree /tmp/ivv-to06-r2 at 338b49c, empty GOCACHE: `npm run build:windows` exit 0 twice; dist-windows/ holds both exes, Qalam.html, SHA256SUMS.txt. |
| 2  | MET     | Both IV&V builds (00:02 UTC and later; different absolute directory from the seat): x64 c0adb86856743ad7f8cf15a98bf61202e0c81339eb9e24272935efff88680377, arm64 8bcd4d4bb28737e6d45cfe6dd4127e5612d192763c1504d69b0fcbbe08571ee5, Qalam.html 4feca56b4996ce20c9a26351bfe360d80d3d5190979da13e7f1afe721bbd5d3e. `cmp` with the seat's four outputs: identical. |
| 3  | MET     | `go vet ./...` clean on windows/amd64 and arm64; `go list -deps ./...` has none of net, net/http, crypto/tls, net/rpc, net/smtp on either arch; `go list -m all` = qalam-setup only. |
| 4  | NOT MET | IN-07 v3 (G2). The other v3 gaps are MINOR (G3, G4, G8, G9). Requirement map below. |
| 5  | MET     | Wine harness per v3 step 10, run by IV&V: 22 of 22 cases pass (LS-01 to LS-20 with LS-15 as a and b, plus Profile 12); a negative control fails as it should. |
| 6  | MET for the TO-06 list | Every topic TO-06 section 3 lists is present (README.md:13-48). v3 docs gaps: G5, G6, G7. |

Round 1 findings

| ID | Status | Evidence |
|----|--------|----------|
| F1 | CLOSED | main.go:104-118. Wine, no stub and no App Paths entry: exit 3 with and without --no-launch, Qalam.html present, `find drive_c -name Qalam.lnk` empty. strace: 0 accesses under Microsoft/Edge (Local State not read). Message (Xvfb): "Qalam is installed at C:\users\Jo Sé\AppData\Local\Qalam\Qalam.html, but Microsoft Edge was not found, so no shortcuts were made. Open that file in your browser to use it. Your progress is saved in the browser you use to open it." It is accurate here, because winebrowser is disabled and ShellExecuteW failed. COM is now initialized before ShellExecuteW (win_windows.go:110-111). Residual: G4. READMEs updated (README.md:36, tools/windows/README.md:12). |
| F2 | CLOSED | main.go:140. Xvfb: "Qalam is installed in C:\users\Jo Sé\AppData\Local\Qalam. Shortcuts named Qalam are on your Start menu and Desktop. Version 0.1.0. If Qalam was already open, close its window and open it again to see the new version.", exit 0. |
| F3 | CLOSED | `//go:uintptrescapes` on call (win_windows.go:46) and vtbl (:125); `str` returns *uint16 and is converted inline. `go build -gcflags=-m`: "moved to heap: out" (:75), "link" (:145), "pf" (:165). Forced-stack-move build of 338b49c: 22 of 22 harness cases pass (round 1 source: 0 of 6). |
| F4 | CLOSED | main.go:59 runtime.LockOSThread(). It conflicts with the v3 IN-14(a) wording: see G3. |
| F5 | CLOSED | main.go:126-130; error strings are now sentences. Runtime check with the Desktop as a read-only bind mount: exit 1, box reads "Qalam was updated at C:\users\Jo Sé\AppData\Local\Qalam\Qalam.html, but a shortcut could not be made. Windows could not save the shortcut. Path: C:\users\Jo Sé\Desktop\Qalam.lnk". Pre-write failures keep "Nothing was changed." (Desktop folder missing: "Qalam could not find your Desktop folder. Nothing was changed.", exit 1). |
| F6 | CLOSED by R-20 | win_windows.go:13-17 comment cites both Go source lines. |
| F7 | CLOSED by R-20 | build-windows.mjs passes `-X main.version=0.1.0` from package.json; "0.1.0" found in both exes; builds still reproducible. The old version is dropped by R-20. |
| F8 | CLOSED | fileurl_test.go:10 `#` case; `go test ./...` ok. |
| F9 | NOT CLOSED | The comment is fixed and main.go is formatted, but `gofmt -l` now lists fileurl_test.go (G10). The report says "gofmt -l clean". |
| F10 | PARTIAL | README.md:28 now gives the usual msedge.exe path and the URL form. v3 DOC-04 also requires the profile folder step, which is missing (G5). |

Requirement map, v3 (items the fix touched, plus the rest of section 03 under AC-4)

| Req | Result | Evidence |
|-----|--------|----------|
| R-16 revised, IN-12 read | MET S, W | readLocalState (main.go:145-153): os.Open, io.ReadAll(io.LimitReader(f, MaxBytes+1)), Close before return; path from SHGetKnownFolderPath (main.go:70, 121). Source grep: the only path under Microsoft\Edge is main.go:146. strace, Edge present: one openat O_RDONLY of Local State; no other path under User Data opened, listed or written (the newfstatat and readlink lines are Wine's own path resolution inside that open). LS harness: Local State mtime and size, keep.txt and the User Data listing unchanged in all 22 cases. |
| IN-12 strings | MET | Source: none of Local Storage, leveldb, Preferences, Cookies, Login Data, History, Web Data (case-sensitive). Both exes, ASCII and UTF-16LE: all 0; "User Data" 1, "Local State" 1. |
| IN-21 | MET S, W | internal/edgeprofile/edgeprofile.go: no OS code; pattern `^(Default|Profile [1-9][0-9]{0,3})$` appears once in source (:15), byte for byte; decode struct holds only profile.last_used; nothing trimmed. `go test -count=1 ./internal/edgeprofile` PASS (LS-02 to LS-19, Profile 12, read error). The only caller feeds both the shortcut and the launch (main.go:121-134). Observation: encoding/json matches keys case-insensitively and the last duplicate wins (IV&V scratch test: `{"PROFILE":{"LAST_USED":"Profile 3"}}` gives Profile 3). This is harmless because the value must still match the pattern. |
| IN-10 with R-18 | MET S, W | Shortcut arguments `"--profile-directory=<f>" --app=<url>` (main.go:124), parsed from both .lnk files in every case. Launched through the shell (`wine start /wait` on each .lnk, Local State "Profile 12"): the stub got exactly `--profile-directory=Profile 12` and `--app=file:///C:/users/Jo%20S%C3%A9/AppData/Local/Qalam/Qalam.html`. |
| IN-11 | MET S, W; wording gap G4 | Launch: exec.Command(edge, "--profile-directory="+profile, "--app="+url) (main.go:134); raw command line `"...msedge.exe" "--profile-directory=Profile 12" --app=...`; stub argv exactly 2 lines in all 22 cases. Edge missing: see F1. No shell program names in source or binaries. |
| IN-02 | MET S, W | No http(s) literal; deps clean; `unshare -rn` run exit 0, argv correct. |
| IN-03 | MET S | Machine field via od: 8664 and aa64. Subsystem WINDOWS_GUI on both; asInvoker 1 per exe; manifest DataRVA 0x364058 and 0x33B058 = .rsrc VA + 0x58 on each. |
| IN-04 | MET S, W | Only RegOpenKeyEx, RegQueryValueEx, RegCloseKey. `grep -il qalam $WINEPREFIX/*.reg`: nothing after all runs. |
| IN-05, IN-06 | MET S, W | Harness: the drive_c diff for each case is exactly the folder, Qalam.html and the two .lnk files; the start state equals the recorded base in every case. Sentinel keep.txt in the Qalam folder unchanged (f660a799...). |
| IN-07 v3 | NOT MET (G2) | main.go:174-215 still uses Lstat attributes and refuses any reparse point, .lnk paths included; there is no FindFirstFile and no tag check. |
| IN-09 | MET W, B | Embedded payload found once in each exe, full byte match, sha256 4feca56b...; the file written under Wine is identical. |
| IN-13 | MET | Secret pattern count 0 on all three outputs. |
| IN-14 | (b), (c) MET; (a) wording not met (G3) | Package-level NewLazyDLL("kernel32.dll") only (accepted by R-20); no init(); no package-level loads; others via LoadLibraryExW with SYSTEM32. |
| IN-16 | MET W | Success, Edge-missing, failure and post-write failure boxes as quoted above; --no-ui shows nothing in every harness run. |
| IN-01 v3 | Wording not met (G9) | Objects come from tools/windows/genrsrc, not windres or llvm-rc plus llvm-cvtres. The resource is verified correct (IN-03 row). |
| IN-19 v3 | Not met (G8) | build-windows.mjs:31 runs only `npm run build`; no `npm ci`, no `git diff --quiet -- dist/`. |
| DOC-09 | MET | README.md:38. |
| DOC-04, DOC-05, DOC-06, DOC-08 | Gaps | G5, G6, G7. |

FINDINGS

- [MAJOR] G1. Fix commit 338b49c adds tools/windows/qalam-setup.exe, 4,513,280 bytes (sha256 afdc170c...). `go version -m` shows it is a leftover of the escape-analysis check: built with -gcflags=-m, console subsystem, not stripped, payload embedded. TO-06 section 3 says the exes are release assets and are not committed, and .gitignore does not cover this path (`git check-ignore` exits 1). An unreviewed runnable installer now sits in the source tree. A merge that is not squashed would also keep the 4.5 MB blob in branch history.
  Fix: Remove it from 338b49c before the PM merges: `git rm --cached tools/windows/qalam-setup.exe`, delete the file, add `tools/windows/*.exe` under the installer block in .gitignore, then amend the unpushed commit (or add a commit and have the PM squash-merge). Check: `git ls-files '*.exe'` prints nothing.

- [MAJOR] G2. v3 IN-07 is not implemented. It requires a FindFirstFile check that reads the reparse tag from Win32finddata.Reserved0. For the two .lnk paths it requires refusing only IO_REPARSE_TAG_SYMLINK (0xA000000C) and IO_REPARSE_TAG_MOUNT_POINT (0xA0000003), so that OneDrive cloud placeholders on a backed-up Desktop do not block an update. The code (main.go:174-215, used at main.go:88-97) uses os.Lstat attributes, and checkFile refuses any reparse point for the .lnk paths. If the Desktop shortcut becomes a OneDrive placeholder, every later run stops before writing, with "This path is a link, so Qalam will not write to it." and exit 1, so the app cannot be updated. This was not in the fix-round dispatch list; it is raised under AC-4 against the v3 baseline.
  Fix: Add a probe using the standard library only: `var fd syscall.Win32finddata; h, err := syscall.FindFirstFile(p16, &fd)`. Treat ERROR_FILE_NOT_FOUND and ERROR_PATH_NOT_FOUND as missing; otherwise call `syscall.FindClose(h)` and use fd.FileAttributes and fd.Reserved0. Put the decision in a pure function in a non-OS file, for example `refuse(kind, attrs, tag uint32) string`, with kinds folder, html and link. Folder and html: refuse any FILE_ATTRIBUTE_REPARSE_POINT; html also refuses a directory; folder refuses a non-directory. Link: refuse a directory, and refuse a reparse point only when tag is 0xA000000C or 0xA0000003. Add a Linux table test for refuse() covering a cloud tag (for example 0x9000601A) for each kind. Keep the existing messages. Wine cannot create reparse points, so the test plus a Surface check is the evidence.

- [MINOR] G3. v3 IN-14(a) says the SetDefaultDllDirectories call is the first statement of main and that a failed call exits nonzero before anything is written. main.go:59-61 runs runtime.LockOSThread() and parseArgs first. initSystemDLLs (win_windows.go:25-27) ignores the result, and its comment (:23) still says "first call in main". LockOSThread and parseArgs load no DLL, so today's order is harmless. The unchecked result is the real gap, even though the call cannot fail on Go 1.24's supported Windows versions.
  Fix: Make initSystemDLLs return a bool: `p := kernel32.NewProc("SetDefaultDllDirectories"); if p.Find() != nil { return false }; r, _, _ := p.Call(0x800); return r != 0`. main then starts with `if !initSystemDLLs() { os.Exit(exitFail) }`, followed by runtime.LockOSThread(), then parseArgs. Update the comment.

- [MINOR] G4. v3 IN-11 specifies `ShellExecuteW(NULL, "open", <absolute path of Qalam.html>, NULL, <folder>, SW_SHOWNORMAL)`. win_windows.go:112 passes 0 for the folder. win_windows.go:110-111 ignores the CoInitializeEx result and always defers CoUninitialize, which is unbalanced if initialization fails.
  Fix: Pass `uintptr(unsafe.Pointer(d))` as the 5th argument, where `d, _ := syscall.UTF16PtrFromString(filepath.Dir(path))`. Use `hr, _ := call("ole32.dll", "CoInitializeEx", 0, 0x6); if int32(hr) >= 0 { defer call("ole32.dll", "CoUninitialize") }`.

- [MINOR] G5. v3 DOC-04 requires the hand-made fallback shortcut to carry the profile: find the folder in edge://version ("Profile path") and use `"--profile-directory=<that folder>" --app=` plus the file URL. README.md:28 gives only `--app=`, so a hand-made shortcut opens whatever profile Edge used last. R-16 exists to avoid exactly that. Minor because it affects only the Smart App Control path and is fixed by editing one shortcut (R-16 cost note).
  Fix: Append to README.md:28: "Then add your Edge profile: in the Edge window that has your progress, open `edge://version`, take the last folder of Profile path (for example `Default` or `Profile 2`), and put `"--profile-directory=<that folder>"` before `--app=` in the arguments."

- [MINOR] G6. README.md:38 ends with "It does not touch Edge's data, settings, or policies, and it writes nothing to the registry." The installer now reads Edge's Local State, so "does not touch" is not accurate (DOC-06: claim only what can be checked). The sentence also sits at the end of the profile paragraph, away from "What the installer does".
  Fix: Move it to the end of README.md:36 and reword: "Apart from reading that one profile name, it does not open Edge's data, and it never changes Edge's data, settings, or policies. It writes nothing to the registry."

- [MINOR] G7. v3 DOC-08 (other HTML files opened from disk in the same Edge profile may be able to read the saved key, and how to turn off Remember the key) and the DOC-05 line that Save my progress (R-10) makes a backup are not in "Install on Windows". README.md:141 mentions the Remember toggle but not the exposure. Raised under the v3 docs list; neither was in the fix-round dispatch.
  Fix: Add to the "Your progress" paragraph: "If you saved a Claude key, it is kept in Edge too. Other HTML files you open from disk in the same Edge profile may be able to read it. To avoid that, turn off Remember the key in Settings." Add "Save my progress in Settings makes a backup file." once the R-10 feature is on this branch. Otherwise the PM routes that line to the final DOCS task.

- [MINOR] G8. v3 IN-19 step 1 is `npm ci && npm run build`, then `git diff --quiet -- dist/` must pass. build-windows.mjs:31 runs only `npm run build`, so a dirty dist/ or an unlocked dependency tree would go into the payload unnoticed. Hazard for the fix: on this host each worktree's node_modules is a symlink to /home/claude/qalam/node_modules, so an unconditional `npm ci` would rebuild the shared directory under the other running seats.
  Fix: After build-windows.mjs:31, add `run('git', ['diff', '--quiet', '--', 'dist/'], { cwd: root })` with the message "dist/ differs from the commit; commit the build first." Add `npm ci` before the build behind an explicit `--ci` argument (used for the REL-08 clean-clone release build), and have the PM record that wording against IN-19.

- [MINOR] G9. v3 IN-01 names the resource tools: x86_64-w64-mingw32-windres for x64 and llvm-rc plus `llvm-cvtres /machine:ARM64 /TIMESTAMP:0` for arm64, all present in /usr/bin. The deliverable uses its own tools/windows/genrsrc. IV&V verified genrsrc in both rounds: output regenerates byte-identical, and in both exes the RT_MANIFEST DataRVA is relocated to .rsrc + 0x58 and reads as the 632-byte manifest.
  Fix (recommended): the PM records a Ruling that accepts genrsrc on that evidence. Otherwise the seat regenerates both .syso files with the named tools, deletes genrsrc, and IV&V re-checks the resource directory.

- [MINOR] G10. `gofmt -l tools/windows` lists fileurl_test.go (map alignment after the new `#` case at line 10), and the report says "gofmt -l clean".
  Fix: `gofmt -w tools/windows/fileurl_test.go`.

CHECKS RUN
- Read the full fix diff `git diff bba591f..338b49c` (9 files) and the new package internal/edgeprofile (both files).
- Rebuild: `git worktree add --detach /tmp/ivv-to06-r2 338b49c`, node_modules symlinked, GOCACHE=$(mktemp -d); `npm run build:windows` twice, exit 0, hashes as in AC 2; `git status --porcelain` clean apart from node_modules.
- Static: go vet (both arches), go list -deps, go list -m all, `go test ./...` and `go test -count=1 -v ./internal/edgeprofile` (PASS), gofmt -l (G10), `-gcflags=-m` (F3), llvm-readobj headers, imports (kernel32.dll only), resources and sections; od Machine field; strings and secret scans; payload byte match (python3 -I); the greps listed in the map.
- Wine 9.0 harness per v3 section 03. Fresh prefix from `mktemp -d` with user "Jo Sé" (UTF-8 locale); shell folders already real directories (no links found); WINEDLLOVERRIDES="winemenubuilder.exe=d;winebrowser.exe=d"; XDG_RUNTIME_DIR=/run/user/0. Stub msedge.exe writes argv one per line plus GetCommandLineW to Z:\tmp\ivv-r2\. Script /tmp/ivv-scripts/ls_harness.py resets the prefix to a recorded base listing before each case (verified equal every time), writes the case bytes, keep.txt in User Data\Default, runs `--no-ui`, then `wineserver -w`. Pass needs: exit 0; argv line 1 `--profile-directory=<expected>`; line 2 the app URL; exactly 2 lines; both .lnk argument strings equal `"--profile-directory=<expected>" --app=<url>` with target msedge.exe; User Data listing with hashes unchanged; Local State mtime and size unchanged; drive_c diff only the installer's four paths; no "qalam" in any .reg.
  - Release x64 exe: 22 of 22 PASS (results in /tmp/ivv-r2/results-normal.json).
  - Forced-stack-move build of 338b49c (`-gcflags='qalam-setup=-d=maymorestack=runtime.mayMoreStackMove'`, same ldflags): 22 of 22 PASS.
  - Negative control: LS-06 with a wrong expectation fails on argv_line1 and lnk_args_both.
  - Shortcut launch through the shell, "Profile 12": both .lnk files give the stub exactly two arguments.
  - strace -f (file calls and getdents64), Edge present and Edge missing, launch and --no-launch: results in the IN-12 and F1 rows.
  - `unshare -rn` run: exit 0, argv correct. Sentinel in the Qalam folder unchanged.
  - Xvfb screenshots of four boxes (success, Edge missing, post-write failure, pre-write failure), each closed with WM_CLOSE by a helper. Kept in /tmp/ivv-r2/shots/.
- JSON edge cases for edgeprofile (scratch test): result in the IN-21 row; invalid UTF-8 and trailing text give Default.
- Cleanup: IV&V worktree removed and pruned, wineserver and Xvfb stopped, the bind mount removed. Seat worktree unchanged (HEAD 338b49c, only the untracked node_modules symlink).

LIMITS
- The ARM64 exe was checked statically only (Machine aa64, GUI, imports, manifest relocation, payload, go vet). Wine on x86_64 cannot run it.
- Wine cannot make reparse points, so IN-07 (and G2's fix) can only be checked by unit test and on the Surface. That OneDrive placeholders carry a cloud reparse tag on a backed-up Desktop is the baseline's statement and is unverified here.
- The IN-10 comparison with `[System.Uri]::new($path).AbsoluteUri` was not run: there is no PowerShell or .NET on this host.
- Real Edge behaviour with `--profile-directory` (R-16, R-18) cannot be shown under Wine; the stub proves only what Edge would receive. Surface steps per R-16 and DOC-09 remain.
- For the PM: package.json is 0.1.0, so the success box says "Version 0.1.0". If the pre-release is v0.2.0-test.1 (REL-01), bump package.json before the release build, or the box will not match the release.
- Per IV&V-PROTOCOL section 08 and R-19, a second IV&V by a fresh agent is still required after these fixes. It also serves as TO-03's second check.
