VERDICT: PASS WITH FINDINGS | TO-06 | second IV&V (high-stakes double check), branch wt/TO-06 at 28e8ebf | confidence: high

Scope: TO-06 v1; MER-02-security v3 sections 03 and 04; Rulings R-11, R-15, R-16 (revised), R-18, R-20, R-24. Independent pass. No earlier verification record was read.
Deliverable: `git log feat/full-course..wt/TO-06` = db1e87f, bba591f, fae13fd, 28e8ebf (19 files, +939). Seat report: reports/TO-06-report.md.

| AC | Result | Evidence |
|----|--------|----------|
| 1 | MET | Fresh worktree /tmp/ivv2-to06 (detached at 28e8ebf, node_modules linked): `npm run build:windows` exit 0; wrote Qalam-Setup-x64.exe, Qalam-Setup-arm64.exe, Qalam.html, SHA256SUMS.txt. `git status --porcelain` empty after the build. |
| 2 | MET | Seat build (/home/claude/wt/TO-06, 19:28) and two IV&V builds (/tmp/ivv2-to06, about 20:01 and 20:03, the second with an empty GOCACHE) give identical values and `cmp` reports byte-identical files: x64 ea4b3f716ae697e00db54ee55c248c14030cc099afd3ff5f2d1dbc99709d32db, arm64 da1b6d440983fe477c3a2f8c39784e08fc45450765e33e5fb9d3ee1300c493a7, Qalam.html 4feca56b4996ce20c9a26351bfe360d80d3d5190979da13e7f1afe721bbd5d3e. This also meets IN-18 (two absolute directories, different times). |
| 3 | MET | `go vet ./...` clean for windows/amd64 and windows/arm64. `go list -deps` on both arches has no net, net/*, crypto/tls, net/rpc or net/smtp. `go list -m all` prints only `qalam-setup`. `go test ./...` ok (fileURL, refuse, edgeprofile). |
| 4 | MET | Every MER-02-security section 03 item checked against code below (table 2). MER-02-user section 03 items that conflict with the binding security baseline follow the baseline: no Qalam.ico or Uninstall.exe (IN-05 fixed targets, IN-20 documented removal), App Paths HKCU then HKLM (IN-04), no old version in the message (R-20). |
| 5 | MET | Wine 9.0 x64 run, user "Jo Sé", stub msedge.exe: 44 recorded cases plus 13 extra runs, all as expected (CHECKS RUN 6 to 12). First install, re-run replace, read-only file, LS-01 to LS-20 plus 12 hostile variants, "Profile 12", Edge missing, no network, `.lnk` launched end to end. |
| 6 | MET | README "Install on Windows" (README.md:13-48) covers every TO-06 item. DOC-05's backup sentence is open (finding 2). |

Requirement check (MER-02-security section 03 and 04, rulings):

| Req | Result | Evidence |
|-----|--------|----------|
| IN-01 | MET (R-24 waiver) | go.mod: module only, go 1.24.7; CGO_ENABLED=0 and GOTOOLCHAIN=local in build-windows.mjs:64. .syso files carry the `_windows_<arch>` suffix. `go run ./genrsrc` regenerates both byte-identically (amd64 6378e6e7..., arm64 9db23b4a...). llvm-readobj: COFF-x86-64 and COFF-ARM64, one reloc each at 0x48 (ADDR32NB). |
| IN-02 | MET | No net packages (AC 3). No http(s) literal in tracked installer files. Wine install inside `unshare -rn` (only `lo`): exit 0, file, both `.lnk`, argv correct. |
| IN-03 | MET | asInvoker manifest found as RT_MANIFEST (type 24, id 1, lang 1033) in both PEs; `strings | grep -c asInvoker` = 1 each. No `runas`. Machine 0x8664 and 0xAA64 (od method and own parser). |
| IN-04 | MET | Only RegOpenKeyEx and RegQueryValueEx (main.go:283-304), HKCU then HKLM. No registry write API in source. `grep -i qalam *.reg` empty in all 44 cases and in the shared registry after an earlier cumulative run. |
| IN-05 | MET | Names are constants (main.go:30-34); folders from SHGetKnownFolderPath (win_windows.go:80-95) and checkAbs (main.go:172-182). Across all Wine cases the only paths the installer ever created were `<LocalAppData>\Qalam`, `Qalam.html`, `<Programs>\Qalam.lnk` and `<Desktop>\Qalam.lnk`. No temp file left in any case. |
| IN-06 | MET | Only `os.Remove(tmp)` (main.go:237, 247, 251); no RemoveAll or walk. Sentinel keep.txt in the Qalam folder unchanged across install, variant re-run and original re-run. |
| IN-07 | MET (S); W partial | FindFirstFile and Reserved0 (main.go:186-216), refuse() rules (guard.go) match the spec; table test includes a cloud tag. Wine: a Unix symlink at the Qalam folder is reported as a link and refused, exit 1, outside folder untouched. A file symlink at Qalam.html is not reported as a link by Wine; the rename replaced the link entry and the target stayed untouched. Directory at Qalam.html refused, nothing written. |
| IN-08 | MET | Lstat then Mkdir one level; O_CREATE|O_EXCL temp, Write, Sync, Close, Rename (main.go:220-255). Wine: variant payload replaced the file (ee62e738...), original run restored 4feca56b...; read-only Qalam.html (attrib R): exit 1, old file byte-identical, no temp left. |
| IN-09 | MET | One `//go:embed payload/Qalam.html`. Payload bytes occur once in each exe. Written file sha256 = asset = `git show wt/TO-06:dist/index.html | sha256sum` = 4feca56b... |
| IN-10 | MET | `.lnk` parsed (MS-SHLLINK): target C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe; arguments exactly `"--profile-directory=<folder>" --app=file:///C:/users/Jo%20S%C3%A9/AppData/Local/Qalam/Qalam.html`; working folder the install folder; no icon location; description "Qalam". No forbidden flag reachable (only constants plus the validated folder). Re-runs leave both `.lnk` byte-identical. |
| IN-11 | MET | exec.Command with separate arguments (main.go:141), Release, no wait. No shell program names in source. App Paths then Program Files (x86) then Program Files, absolute and existing (main.go:257-281). Edge missing: exit 3, file written, no `.lnk`, no Local State access (strace: 0 syscalls naming Local State or User Data), with and without `--no-launch`; a stub planted on PATH (C:\windows) and in the installer's folder was never started. HKLM App Paths with a quoted value pointing elsewhere was honored. |
| IN-12 | MET | readLocalState (main.go:155-164): known-folder base, os.Open, LimitReader(4 MiB+1), Close before anything else. strace of LS-06: exactly one open (O_RDONLY) of Local State; nothing under User Data\Default; no directory read of User Data. Forbidden strings: none in source; none in either exe (ASCII and UTF-16). Local State, keep.txt and the User Data listing unchanged in every case. |
| IN-13 | MET | `grep -aEc 'sk-ant-[A-Za-z0-9]+-[A-Za-z0-9_-]{20,}'` = 0 for both exes and Qalam.html. |
| IN-14 | MET (R-20) | initSystemDLLs is the first statement of main (main.go:59); SetDefaultDllDirectories(0x800) via the package-level lazy kernel32; failure exits 1. ole32, shell32, user32 through LoadLibraryExW(..., 0x800) (win_windows.go:35-50). No init(), no package-level load. Both PEs import only kernel32.dll. Cited Go lines (zsyscall_windows.go:43, runtime/syscall_windows.go:418) checked and accurate. |
| IN-15 | MET | parseArgs (main.go:44-56). Wine run with `--profile-directory=Evil --app=file:///C:/evil.html C:\evil --inprivate`: ignored, Default pinned, normal URL. |
| IN-16 | MET (R-15) | Subsystem 2 (GUI) in both PEs. Xvfb screenshots of four boxes: success names the folder, the shortcuts and version 0.1.0; Edge missing names the full path and says no shortcuts were made; failures name the cause and path. Wording nits in finding 6. |
| IN-17 | MET | One embedded file, no logs, no other writes (IN-05 evidence). |
| IN-18 | MET | AC 2. |
| IN-19 | MET with deviation | Flags match plus `-X main.version` (R-20). Go version gate present. `npm ci` only with `--ci` (finding 3); environment not pinned (finding 4). |
| IN-20 | MET | README.md "Uninstall." paragraph; progress-in-Edge sentence present. |
| IN-21 | MET | internal/edgeprofile: pattern once, byte for byte (edgeprofile.go:15); struct holds only profile.last_used; no trimming. Wine: LS-01 to LS-20 (LS-15 as a and b) all pinned as the table says; extra cases Profile 12, Profile 9999 (pinned), Profile 10000, CRLF flag, `--app=` append, duplicate key with hostile last value, profile as string, BOM, invalid UTF-8, symlink to /dev/zero (bounded read), exactly 4 MiB valid (pinned) all behaved as the rules require. |
| REL-01 to REL-08 | Not in TO-06 scope | PM items. No release.yml added; .github untouched. |
| REL-09 | MET for these assets | IN-13 result. |
| DOC-01 to DOC-04, DOC-06 to DOC-09 | MET | README.md:15-48. No "safe" or "virus-free". Affiliation line at README.md:48; no-copy line kept (README.md:65). Ordering nit in finding 1. |
| DOC-05 | PARTLY MET | Backup sentence missing (finding 2). |
| R-11 | MET | Both arches built from identical flags; Qalam.html ships in dist-windows/. |
| R-15 | MET | Success box, both flags suppress it, Edge missing exit 3. |
| R-16 revised | MET | IN-12, IN-21 evidence. |
| R-18 | MET | `.lnk` token quoted; launch passes the token as its own argument and Go quoted it: raw command line `"...msedge.exe" "--profile-directory=Profile 12" --app=...`; parsed argv exactly two entries. Desktop `.lnk` opened with `wine start /wait` gave the same two entries with working folder C:\users\Jo Sé\AppData\Local\Qalam. |
| R-20 | MET | kernel32 lazy load only; version 0.1.0 shown. |
| R-24 | MET | genrsrc regenerates byte-identical objects; manifest parses from both PEs. |

FINDINGS
- [MINOR] 1. README orders the hash check before the step that saves the file. Edge's "not commonly downloaded" hold keeps the file off disk until Keep, Keep anyway (README.md:26), but the hash check comes first (README.md:24). Also `Get-FileHash .\Qalam-Setup-x64.exe` works only when PowerShell is already in Downloads.
  Fix: move the sentence "Edge may say the file is not commonly downloaded: open the downloads list, choose the three dots, Keep, then Show more, then Keep anyway." to the end of "Get it." (README.md:17-22). In "Check the file." write the command as `Get-FileHash "$HOME\Downloads\Qalam-Setup-x64.exe" -Algorithm SHA256`.
- [MINOR] 2. DOC-05 asks the README to say that Save my progress makes a backup. The sentence is missing. The feature is not on this branch's base (9bf5ef8), but feat/full-course has it (src/screens/Settings.tsx:70-84, "Back up your progress", buttons "Save my progress" and "Load progress").
  Fix: when wt/TO-06 is rebased onto or merged with feat/full-course, add to "Update." (README.md:40): "Before you update, open Settings and choose Save my progress. If your progress does not show after the update, choose Load progress and pick that file."
- [MINOR] 3. IN-19 step 1 requires `npm ci && npm run build`, and REL-05 requires `npm ci` for release builds. build-windows.mjs:31 runs `npm ci` only when `--ci` is passed. The dist check at build-windows.mjs:33 still guarantees that the payload equals the committed dist/, so the risk is low.
  Fix: either have the release path always call `npm run build:windows -- --ci` and record that exact command in tools/windows/README.md and the REL-02 notes, or get a PM ruling that waives `npm ci` for local builds.
- [MINOR] 4. The Go build inherits GOAMD64, GOARM64 and GOEXPERIMENT from the caller (build-windows.mjs:64, `...process.env`). Building x64 with GOAMD64=v2 gave caa6e1a8277b70c472b05bc65a78a3958d2cbf857366b8aca7429be7125f2168 instead of ea4b3f71.... A host with one of these set cannot reproduce the release (REL-03).
  Fix: in the env object at build-windows.mjs:64 set `GOAMD64: 'v1', GOARM64: 'v8.0', GOEXPERIMENT: ''`, so they come after the spread and override it.
- [MINOR] 5. The two committed binary objects, tools/windows/rsrc_windows_amd64.syso and rsrc_windows_arm64.syso, are linked into every build. The build never regenerates or checks them, so an edited object would ship unnoticed and would not show in a reviewable diff. Today they match genrsrc output byte for byte.
  Fix: in build-windows.mjs, before the build loop, run `go run ./genrsrc` in tools/windows (with GOOS and GOARCH unset), then fail with a clear message if `git diff --quiet -- tools/windows/rsrc_windows_amd64.syso tools/windows/rsrc_windows_arm64.syso` exits nonzero.
- [MINOR] 6. User messages are slightly inaccurate in partial-failure paths.
  - main.go:148 says "Qalam was updated at" on a first install.
  - main.go:143 returns on an Edge start failure without listing the shortcuts already skipped. It also says "Open Qalam from the Start menu" even when that shortcut was the one skipped.
  - tools/windows/README.md:12 calls exit code 1 "failed", but exit 1 also means "installed, with a skipped shortcut or no launch".
  Fix:
  - main.go:148: use "Qalam is installed at".
  - main.go:143: append the skipped list, and say "Open Qalam from its shortcut, or open " + htmlPath + " in Edge."
  - tools/windows/README.md:12: write "1 failed, or installed with a problem the message names (a shortcut skipped, or Edge did not start)".
- [MINOR] 7. makeShortcut tolerates RPC_E_CHANGED_MODE (win_windows.go:148) but still defers CoUninitialize (win_windows.go:151), which COM forbids after a failed CoInitializeEx. This cannot happen today: the thread is locked and nothing else initializes COM on it.
  Fix: defer CoUninitialize only when `int32(hr) >= 0`, as openDefault already does (win_windows.go:116-118).

No CRITICAL or MAJOR findings. Path traversal, writes outside the five targets, network use, shell use, unsafe pointer passing, profile quoting and browser-data access were each checked by source review and by runs. No problem found.

CHECKS RUN
1. Read every line of tools/windows/ (main.go, win_windows.go, guard.go, fileurl.go, the three tests, internal/edgeprofile, genrsrc/main.go, go.mod, manifest.xml, README.md), tools/build-windows.mjs, and the README, CHANGELOG, package.json and .gitignore diffs.
2. Rebuild: `git worktree add --detach /tmp/ivv2-to06 wt/TO-06`, linked node_modules, `npm run build:windows` twice (second with `GOCACHE=$(mktemp -d)`). Hashes in AC 2; `cmp` against the seat's dist-windows/ files: identical; SHA256SUMS.txt identical. The worktree was removed afterwards (`git worktree remove --force`, `git worktree prune`).
3. Static Go checks: `go vet`, `go list -deps`, `go list -m all`, `gofmt -l` (empty), `go test ./...` (ok); escape analysis `-gcflags=-m`: `out`, `link` and `pf` are moved to heap, and `call` and `vtbl` mark their `...uintptr` args as escaping. A build with `-d=maymorestack=runtime.mayMoreStackMove` passed 9 of 9 Wine runs (Profile 12, Local State missing, Edge missing, 3 each). `go version -m`: trimpath, CGO_ENABLED=0, GOAMD64=v1, GOARM64=v8.0, no VCS data.
4. PE inspection: own parser (/tmp/ivv2-scripts/pecheck.py). Both exes: PE32+, timestamp 0, subsystem 2, DYNAMIC_BASE, HIGH_ENTROPY_VA and NX_COMPAT set, no signature, imports kernel32.dll only (46 and 45 functions, Go runtime set), no delay imports, RT_MANIFEST equal to manifest.xml, payload present once.
5. Source greps on tracked files:
   - shell program names, runas and http(s): none;
   - registry write APIs: none;
   - init() and package-level loads: none;
   - file-touching calls: as listed in IN-05 to IN-08 and IN-12;
   - the IN-21 pattern: once;
   - IN-12 forbidden strings: none;
   - em dashes in changed text: 0;
   - placeholders: none;
   - eslint and prettier on the changed non-Go files: clean.
6. Wine harness (/tmp/ivv2-scripts/harness.py, cases.py). Set-up:
   - wine-9.0, LANG=C.UTF-8, XDG_RUNTIME_DIR=/run/user/0, base prefix made with USER="Jo Sé";
   - shell folders are real directories;
   - WINEDLLOVERRIDES disables winemenubuilder, winebrowser, mscoree and mshtml;
   - stub msedge.exe (MinGW, CommandLineToArgvW) logs argv and the raw command line to Z:\tmp;
   - each case is a fresh clone of the base with its own registry files; the base sha256 manifest (843 files) was identical before and after the final run;
   - the exe is run from the Downloads folder with `--no-ui`, then `wineserver -w`, then file diffs, `.lnk` parse and registry grep.
   Results: 44 of 44 as expected (results-final.jsonl).
7. Re-run: install, then a test-only variant exe with a different payload, then the original exe. Exit 0 each time, the file was replaced each time, keep.txt unchanged, the folder holds only Qalam.html and keep.txt.
8. Read-only Qalam.html: exit 1, old bytes kept, no temp file.
9. Edge missing, run under strace: no syscall names Local State or User Data.
10. strace of LS-06: one O_RDONLY open of Local State; no other path under User Data.
11. `unshare -rn` install: exit 0.
12. Xvfb screenshots of the success, Edge missing, folder-in-the-way, symlinked-folder and skipped-shortcut boxes (/tmp/ivv2-scripts/shots/).
13. History: the only blobs in feat/full-course..wt/TO-06 are text, plus the two 812-byte .syso COFF objects, which are build inputs (finding 5). No PE or exe blob in any commit. No ref (branches, remotes, stash) reaches an exe. The amended commit 338b49c is only in the local reflog.
14. Source audit:
   - Microsoft's SmartScreen reputation page confirms "Windows protected your PC" and "Run anyway" for unsigned apps.
   - The Microsoft Smart App Control FAQ confirms unsigned apps are blocked and "There is currently no way to bypass Smart App Control protection for individual apps".
   - Eric Lawrence (textslashplain.com, 2023-08-23) confirms More Info, then Run anyway, and Keep for an uncommon Edge download.

LIMITS
- ARM64 exe not run. No ARM64 Windows or emulator is available. Static checks only: machine, subsystem, imports, manifest, payload, and vet.
- Wine is not Windows. Unverified:
  - real Edge behaviour;
  - the IShellLinkW output on Windows (Wine writes NUL-counted strings);
  - DLL search order and planting;
  - OneDrive placeholder tags;
  - junctions;
  - whether a file symlink at Qalam.html is refused on Windows. Wine does not report it as a link, so only the unit test covers that path.
  These stay with the Surface check S-1.
- The file URL was not compared with PowerShell `[System.Uri]::new($path).AbsoluteUri`, because PowerShell is not on the host. It matches the IN-10 rule for "Jo Sé".
- Under Wine the success box appears with no Edge window. On the Surface, check that it is not hidden behind the new Edge window. If it is, add MB_SETFOREGROUND|MB_TOPMOST (0x50000) to the flags at win_windows.go:99.
- The version shown is package.json's "0.1.0" on this branch. The payload is this branch's dist/index.html (4feca56b...), which differs from current feat/full-course (ffdcfd52...). The exes must be rebuilt from the release tag, and REL-03 re-run there.
- Edge's "Show more" and "Keep anyway" labels are not confirmed by a primary source (as DOC-01 already notes).
- IV&V artifacts kept for re-runs: /tmp/ivv2-scripts (harness, stub, parser, results, straces, screenshots) and the base prefix /tmp/ivv2-base.
