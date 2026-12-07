VERDICT: PASS WITH FINDINGS | TO-06 | round 3 | confidence: high

Deliverable: worktree /home/claude/wt/TO-06, branch wt/TO-06 at 28e8ebf. The branch is db1e87f, bba591f, then fae13fd (the round 1 fix commit 338b49c, amended to drop the stray exe), then 28e8ebf (fix round 2). Seat report: reports/TO-06-report.md, "Fix round 2". Requirements: round 2 findings G1 to G10; DECISIONS R-15, R-16 revised, R-18, R-19, R-20, R-24; MER-02-security v3 sections 03 and 04 (docs). The seat worktree was not modified: IV&V used a fresh worktree at /tmp/ivv-to06-r3 (since removed), a fresh Wine prefix (since deleted), and scratch copies under /tmp.

Summary. All ten round 2 findings are closed; G9 is closed by R-24. No executable is reachable anywhere in `feat/full-course..wt/TO-06`. The new reparse logic matches IN-07 as written, and its unit test catches every mutation IV&V tried. The clean rebuild matches the seat's hashes. The full Wine harness passes 22 of 22 on the release build and 22 of 22 on a forced-stack-move build, and a negative control fails as it should. Two MINOR findings remain: the wording of the new partial-install message, and the `--ci` build flag.

| AC | Result | Evidence |
|----|--------|----------|
| 1 | MET | /tmp/ivv-to06-r3 at 28e8ebf, empty GOCACHE: `npm run build:windows` exit 0 twice; both exes, Qalam.html and SHA256SUMS.txt written. |
| 2 | MET | Both IV&V builds (from 00:35 UTC) give x64 ea4b3f716ae697e00db54ee55c248c14030cc099afd3ff5f2d1dbc99709d32db, arm64 da1b6d440983fe477c3a2f8c39784e08fc45450765e33e5fb9d3ee1300c493a7, Qalam.html 4feca56b4996ce20c9a26351bfe360d80d3d5190979da13e7f1afe721bbd5d3e. `cmp` against the seat's four outputs: identical. |
| 3 | MET | `go vet ./...` clean on windows/amd64 and arm64. `go list -deps ./...` has none of net, net/http, crypto/tls, net/rpc, net/smtp on either. `go list -m all` = qalam-setup only. |
| 4 | MET | v3 section 03, item by item below. Two wording waivers are already ruled: IN-01 by R-24 and IN-14 (kernel32) by R-20. The IN-19 `--ci` wording needs a PM record (open actions). |
| 5 | MET | Wine harness (v3 step 10), run by IV&V: 22 of 22 on the release x64 exe, 22 of 22 on the forced-stack-move build, negative control 0 of 1 as expected. |
| 6 | MET | README.md:13-48 covers every TO-06 topic plus DOC-01 to DOC-09. The DOC-05 "Save my progress" line waits for R-10 to reach the branch (open actions). |

Round 2 findings

| ID | Status | Evidence |
|----|--------|----------|
| G1 | CLOSED | `git log --name-only feat/full-course..wt/TO-06`: no .exe path (the only binaries are the two accepted .syso objects). `git rev-list --objects` of the range: 0 paths ending in .exe. Every blob in the range scanned for the "MZ" header: none. Largest blob is README.md, 19,995 bytes. `git branch -a --contains 338b49c`: no branch; the old commit is in the reflog only. `git diff 338b49c fae13fd`: only the exe removed and .gitignore:12 `tools/windows/*.exe` added. `git ls-files '*.exe'`: empty. |
| G2 | CLOSED | Code: probe (main.go:183-200) calls syscall.FindFirstFile and returns FileAttributes and Reserved0. Not found means ERROR_FILE_NOT_FOUND or ERROR_PATH_NOT_FOUND; FindClose is called. Go copies Reserved0 from the system structure (go/src/syscall/types_windows.go:423). refuse (guard.go:23-50): folder and html refuse any reparse point, folder refuses a non-directory, html refuses a directory, link refuses a directory or a reparse point tagged 0xA000000C or 0xA0000003 only. guard_test.go (14 cases, including tag 0x9000601A for each kind) passes on Linux. Mutation test in a scratch copy: "link refuses any reparse" fails 1 case, "link refuses nothing" fails 2, "symlink tag only" fails 1, "html ignores reparse" fails 2. Behaviour change, reviewed: a refused or failed shortcut now skips only that shortcut, and Qalam.html, the other shortcut and the launch still go ahead, then exit 1. This meets IN-07 ("writes nothing to that path, names it, and exits nonzero") and IN-16; Wine X1, X4, X5 below. Wording: H1. |
| G3 | CLOSED | main.go:59-61: `if !initSystemDLLs() { os.Exit(exitFail) }` is the first statement; initSystemDLLs (win_windows.go:24-33) checks Find() and the return value. LockOSThread and parseArgs follow. No init(), no package-level load. |
| G4 | CLOSED | win_windows.go: CoUninitialize is deferred only when CoInitializeEx returns non-negative; ShellExecuteW gets filepath.Dir(path) as lpDirectory and SW_SHOWNORMAL (1). |
| G5 | CLOSED | README.md:28 adds the edge://version profile step and `"--profile-directory=<that folder>"` before `--app=`. |
| G6 | CLOSED | README.md:36: "Apart from reading that one profile name, it does not open Edge's data, and it never changes Edge's data, settings, or policies. It writes nothing to the registry." Accurate against the strace result (X7). |
| G7 | CLOSED for the seat | README.md:42 adds the saved-key exposure sentences (DOC-08). The Save my progress line is routed to the PM (open actions). |
| G8 | CLOSED | build-windows.mjs:33-36 runs `git diff --quiet -- dist/`. Tested in the IV&V worktree with a one-word change to src/screens/PenLab.tsx: exit 1, "dist/ differs from the commit; commit the build first."; source restored afterwards. `npm ci` only with `--ci` (:31), as round 2 recommended. Follow-ups: H2. |
| G9 | CLOSED by R-24 | genrsrc output unchanged: in both exes the manifest DataRVA is .rsrc + 0x58 and 632 bytes. |
| G10 | CLOSED | `gofmt -l tools/windows`: empty. |

v3 section 03 map (round 3 build)

| Req | Result | Evidence |
|-----|--------|----------|
| IN-01 | MET (R-24) | Standard library only; CGO_ENABLED=0; go1.24.7 check (build-windows.mjs:24-28). |
| IN-02 | MET S, W | No http(s) literal; deps clean; X9 run inside `unshare -rn` exit 0. |
| IN-03 | MET S | Machine field via od: 8664 and aa64. Subsystem WINDOWS_GUI; asInvoker 1 per exe; no runas. |
| IN-04 | MET S, W | RegOpenKeyEx, RegQueryValueEx, RegCloseKey only. `grep -il qalam $WINEPREFIX/*.reg`: 0 after every run. |
| IN-05, IN-06 | MET S, W | Harness: each case's drive_c diff is exactly the folder, Qalam.html and the two .lnk files, and the start state equals the recorded base. Sentinel in the Qalam folder unchanged (X9). os.Remove only on the temp file (main.go:237, 247, 251). |
| IN-07 | MET S; W partial | Logic and test as under G2. Wine type cases: X1 (Desktop .lnk is a folder: html written, Programs .lnk written, launch made, folder untouched, exit 1); X2 (Qalam.html is a folder: nothing written, exit 1); X3 (a file in place of the Qalam folder: nothing written, exit 1); X5 (both .lnk paths are folders: html written, launch made, exit 1). Reparse and tag cases cannot be made on Wine 9.0. |
| IN-08 | MET (unchanged since round 1) | writeHTML untouched by both fix rounds. |
| IN-09 | MET W, B | Embedded payload: one full byte match per exe, sha256 4feca56b...; the file written under Wine is identical in every case. |
| IN-10, R-18 | MET S, W | Both .lnk argument strings equal `"--profile-directory=<f>" --app=<url>` in all 22 cases. X8: both shortcuts launched with `wine start /wait` give the stub exactly `--profile-directory=Profile 12` and the app URL. |
| IN-11 | MET S, W | Launch is two exec arguments in all 22 cases. Edge missing (X6): exit 3 with and without --no-launch, Qalam.html written, no .lnk. No shell program names in source or binaries. |
| IN-12 | MET S, W | Source: the only path under Microsoft\Edge is main.go:156 (os.Open, LimitReader, Close). Binaries: "User Data" and "Local State" only; Local Storage, leveldb, Preferences, Cookies, Login Data, History, Web Data all 0 (ASCII and UTF-16LE). strace, Edge present (X7): one O_RDONLY openat of Local State and nothing else under User Data (the newfstatat and readlink lines are Wine's own path resolution). Default\keep.txt never touched. Edge missing (X6): 0 accesses. |
| IN-13 | MET | Secret pattern count 0 on all three outputs. |
| IN-14 | MET (kernel32 per R-20) | First statement plus failure exit (G3); kernel32 the only bare name (win_windows.go:18); other DLLs via LoadLibraryExW with SYSTEM32. |
| IN-15 | MET | parseArgs unchanged: --quiet, --no-ui, --no-launch; everything else ignored. |
| IN-16 | MET W | Xvfb: success box "Qalam is installed in C:\users\Jo Sé\AppData\Local\Qalam. Shortcuts named Qalam are on your Start menu and Desktop. Version 0.1.0. ..." (exit 0). Skip box: "Qalam was updated at C:\users\Jo Sé\AppData\Local\Qalam\Qalam.html, but 1 shortcut(s) were skipped: C:\users\Jo Sé\Desktop\Qalam.lnk (A folder is in the way of this file.)" (exit 1; wording in H1). --no-ui: no box in any harness run. |
| IN-17 | MET | One //go:embed (main.go). |
| IN-18 | MET B | AC 2. |
| IN-19 | MET with open action | git diff guard present; `npm ci` behind `--ci`; `-X main.version` implied by R-20. |
| IN-20 | MET D | README Uninstall paragraph. |
| IN-21 | MET S, W | Unchanged since round 2; `go test -count=1 ./internal/edgeprofile` PASS; pattern appears once in source. |
| F3 (round 1) | Still closed | `-gcflags=-m`: out, link, pf moved to heap (win_windows.go:81, 153, 173); forced-stack-move build 22 of 22. |

FINDINGS

- [MINOR] H1. The partial-install message added for G2 reads "but 1 shortcut(s) were skipped" (main.go:148, seen under Xvfb). That breaks the plain, sentence-case copy rule. Separately, if Edge fails to start after a shortcut was skipped, main.go:143 returns "Open Qalam from the Start menu." and drops the skipped list, even when the skipped shortcut is the Start menu one.
  Fix: At main.go:148, use "a shortcut was skipped:" when len(skipped) == 1 and strconv.Itoa(n) + " shortcuts were skipped:" otherwise. At main.go:143, when len(skipped) > 0, add "\n\nSkipped:\n" + strings.Join(skipped, "\n") to the Edge-failure message, and say "Open " + htmlPath + " in Edge." in place of "Open Qalam from the Start menu.".

- [MINOR] H2. The `--ci` flag (build-windows.mjs:31) is not documented, and the obvious spelling drops it with no warning. IV&V checked with a stub package: `npm run <script> --ci` gives the script argv [] (npm takes the flag itself), and only `npm run <script> -- --ci` passes it. The failed git diff guard (build-windows.mjs:33-36) also exits before `rmSync(out)` at :41, so dist-windows/ keeps the previous build's exes and SHA256SUMS.txt (seen in the guard test: timestamps unchanged). tools/windows/README.md:5 does not list guard.go.
  Fix: Move `rmSync(out, { recursive: true, force: true })` above line 31. In tools/windows/README.md:10 and README.md:46, add: "For a release build from a clean clone, run `npm run build:windows -- --ci` (the `--` is needed), which runs `npm ci` first." Add "`guard.go`: the rule for which existing paths the installer refuses to write (tested on any OS)." to tools/windows/README.md:5.

OPEN PM ACTIONS (not findings against the seat)
- Record the IN-19 wording: `npm ci` runs only with `--ci`, for the REL-08 clean-clone release build. The reason is the symlinked shared node_modules on this host.
- Route the DOC-05 line "Save my progress in Settings makes a backup file." to the final DOCS task, or add it once R-10 is on this branch.
- package.json is 0.1.0, so the success box says "Version 0.1.0". Bump it before building v0.2.0-test.1 (REL-01).
- Per IV&V-PROTOCOL section 08 and R-19, a second IV&V by a fresh agent is still due. It also serves as TO-03's second check.

CHECKS RUN
- Read: `git diff fae13fd 28e8ebf` (7 files), guard.go and guard_test.go in full, main.go:56-200, `git diff 338b49c fae13fd`. Scope: `git diff --name-only feat/full-course...wt/TO-06` lists 19 files, all in tools/, README.md, CHANGELOG.md, package.json and .gitignore; none in src/, dist/ or .github/. No em or en dash in any added line.
- History: the name, object and MZ scans listed under G1.
- Rebuild and static checks: AC 1 to 3; `go test -count=1 ./...` ok, including TestRefuse and TestFileURL on Linux; gofmt empty; eslint and prettier clean; llvm-readobj headers, imports (kernel32.dll only) and resources; od Machine field; strings and secret scans; payload byte match (python3 -I).
- Mutation test of refuse() in /tmp/ivv-r3-mut (results under G2).
- Build guard negative test in the IV&V worktree, then `git checkout -- src dist`; the tree was clean afterwards.
- Wine 9.0. Fresh prefix from `mktemp -d`, user "Jo Sé", UTF-8 locale; no shell-folder links. WINEDLLOVERRIDES="winemenubuilder.exe=d;winebrowser.exe=d", XDG_RUNTIME_DIR=/run/user/0. Stub msedge.exe writes argv one per line and GetCommandLineW to Z:\tmp\ivv-r2\. Harness /tmp/ivv-scripts/ls_harness.py, same pass rules as round 2: start state equals base; exit 0; argv line 1 the expected profile; line 2 the URL; exactly 2 lines; both .lnk argument strings and msedge target; User Data listing with hashes and Local State mtime and size unchanged; drive_c diff only the installer paths; no "qalam" in any .reg.
  - Release x64: 22 of 22 PASS. Forced-stack-move build of 28e8ebf (`-gcflags='qalam-setup=-d=maymorestack=runtime.mayMoreStackMove'`): 22 of 22 PASS. Negative control (LS-06 with a wrong expectation): FAIL on argv_line1 and lnk_args_both, as intended.
  - /tmp/ivv-scripts/r3_extra.sh: X1 to X10 as cited above, including the read-only Desktop bind mount (X4: Desktop .lnk save fails after the write, Programs .lnk and launch go ahead, exit 1), strace of the Edge-present and Edge-missing runs, the shell launch of both shortcuts, `unshare -rn`, and the registry check.
  - Xvfb screenshots (success, skip), each box closed with WM_CLOSE: /tmp/ivv-r3/shots/.
- Cleanup: IV&V worktree removed and pruned; the prefix deleted, wineserver and Xvfb stopped, the bind mount removed. Seat worktree unchanged: HEAD 28e8ebf, only the untracked node_modules symlink.

LIMITS
- The ARM64 exe was checked statically only (Machine aa64, GUI subsystem, imports, manifest relocation, payload, go vet).
- Wine 9.0 cannot make reparse points or junctions. IN-07's tag handling rests on reading the code, the Go source for Reserved0, and the unit test. Whether a OneDrive-backed Desktop .lnk carries a cloud tag, and that the installer then updates it, needs the Surface check (MER-02-security v3 IN-07).
- The IN-10 comparison with `[System.Uri]::new($path).AbsoluteUri` was not run: there is no PowerShell or .NET on this host.
- Real Edge behaviour with `--profile-directory` and `--app` on a file URL is out of Wine's reach. The stub proves only what Edge would receive.
- `npm run build:windows -- --ci` was not run, because `npm ci` would rebuild the node_modules that every worktree on this host shares. The flag handling was checked by reading the code and with a stub package.
