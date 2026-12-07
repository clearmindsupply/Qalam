# TO-06 report (INFRA)

STATUS: DONE WITH LIMITS. Acceptance 1 to 4 and 6 met; item 5 (Wine) CANNOT VERIFY.

Worktree: /home/claude/wt/TO-06, branch wt/TO-06 (commits db1e87f and a follow-up lint fix). Not pushed.

## FILES
tools/windows/{main.go, win_windows.go, fileurl.go, fileurl_test.go, manifest.xml, go.mod, README.md, rsrc_windows_amd64.syso, rsrc_windows_arm64.syso, genrsrc/main.go}; tools/build-windows.mjs; package.json (build:windows); .gitignore (dist-windows/, tools/windows/payload/); README.md ("Install on Windows"); CHANGELOG.md. Outputs in /home/claude/wt/TO-06/dist-windows/.

## EVIDENCE
1. `npm run build:windows` exit 0; wrote Qalam-Setup-x64.exe, Qalam-Setup-arm64.exe, Qalam.html, SHA256SUMS.txt.
2. Two builds (about 2 s apart), identical:
   - 2ed6f390a5a90d861a3b5a0fcfc93b68d11ea3d30ba7c81e5a0f2da5925e8553 Qalam-Setup-x64.exe
   - 7e385b8c9b52a0c7152f069ed158639da5e946abcabc41380d51e6e56ca846e1 Qalam-Setup-arm64.exe
   - 4feca56b4996ce20c9a26351bfe360d80d3d5190979da13e7f1afe721bbd5d3e Qalam.html
   (A third build after the lint fix gave the same hashes. Not tested from a second absolute directory, IN-18.)
3. `go vet` clean for windows/amd64 and windows/arm64; `go test` passes (fileURL). `go list -deps` filtered for net, tls, rpc, smtp: empty on both arches. `go list -m all` is the main module only.
4. Static map (main.go unless noted):
   - IN-01: go.mod no deps; build script CGO_ENABLED=0, GOTOOLCHAIN=local, checks go1.24.7 (build-windows.mjs:23).
   - IN-03: manifest.xml asInvoker, embedded via .syso; `strings` finds it in both exes; PE .rsrc present.
   - IN-04: only syscall.RegOpenKeyEx/RegQueryValueEx, HKCU then HKLM (main.go:235-270); no write calls (grep clean).
   - IN-05: names constants (main.go:20-24); paths from known folders (win_windows.go:71), validated by checkAbs (main.go:133); no argv or payload paths.
   - IN-06: os.Remove only on temp (main.go:207,217,221); no RemoveAll.
   - IN-07: checkDir/checkFile with FILE_ATTRIBUTE_REPARSE_POINT (main.go:145-185), before any write (main.go:80-90).
   - IN-08: Mkdir single level, O_EXCL, Sync, Close, Rename (main.go:190-225).
   - IN-09/17: one //go:embed file (main.go:17).
   - IN-10: shortcut via IShellLinkW and IPersistFile (win_windows.go:127+), single `--app=<fileURL>` arg, working dir install folder, no icon, no forbidden flags; fileURL tested (fileurl.go).
   - IN-11: exec.Command(edge, "--app="+url).Start(); Edge found via App Paths, then ProgramFiles(x86), then ProgramFiles, absolute and existing (main.go:235).
   - IN-12/13: no "User Data", "leveldb", "Local Storage"; no sk-ant pattern in exes or html (grep count 0).
   - IN-14: SetDefaultDllDirectories first (win_windows.go:23); other DLLs via LoadLibraryExW with LOAD_LIBRARY_SEARCH_SYSTEM32. The one NewLazyDLL is "kernel32.dll" (a KnownDLL; Go loads system DLL names from System32).
   - IN-15: unknown args ignored; flags only --quiet/--no-ui/--no-launch.
   - IN-16: -H windowsgui.
   - IN-19: flags -trimpath -buildvcs=false -ldflags "-s -w -buildid= -H windowsgui".
   - MER-02-user 03: per-user, no admin, fixed folder, Start menu and Desktop shortcuts, idempotent overwrite, Edge lookup order, no profile flags, no browser data touched.
5. Wine: `apt-get install wine64` succeeded (wine-9.0) but every prefix creation crashed ("free(): invalid pointer", also under xvfb, setarch -R, malloc tunables). CANNOT VERIFY at runtime: file write, shortcuts, exit code, stub-Edge argv, and the sentinel and non-ASCII user tests. ARM64 untestable regardless.
6. README "Install on Windows" written (unsigned warning, x64 vs ARM64 check, hash check, SmartScreen, Smart App Control fallback, update, paths, progress stays in Edge, uninstall, affiliation line).
Also: eslint and prettier clean.

## SOURCES
MER-02-user sections 01 and 03; MER-02-security sections 03 and 04; CHARTER D7, AC-10; DECISIONS R-05, R-11.

## LIMITS
- No runtime test of either exe. COM vtable indices and the hand-built COFF resource were checked only by the linker accepting them and the manifest appearing in the PE.
- No version stamp or "old and new version" display (another seat adds the stamp).
- No uninstaller exe or Qalam.ico; shortcuts use Edge's icon (IN-10 allows).

## NOT DONE
- IN-18 from two different directories; REL items (PM).

## CONCERNS (for PM)
- TO and baseline conflict. TO-06 asks for a message box on success and a `--quiet` flag; IN-16 says no dialog on success and `--no-ui`. I followed the TO (success box shown) and accept both flag names. Edge missing: TO says open in default browser; IN-11 says skip shortcuts and launch. I followed the TO (shortcuts open the html through the default handler, ShellExecute "open", exit code 3).
- Go on Linux needed a hand-written .syso generator because windres cannot target ARM64; the .syso files are committed.
- Cal should run the S-1 Surface check once.

## Fix round 1 (commit 338b49c on wt/TO-06)

Builds after the fix: x64 c0adb8685674..., arm64 8bcd4d4bb287... (full hashes in dist-windows/SHA256SUMS.txt); two consecutive builds identical. Qalam.html unchanged (4feca56b...). The exe hashes changed because of the code fix and the -X main.version stamp.

Wine method: IV&V's fix (XDG_RUNTIME_DIR=/run/user/0), fresh prefix with user "Jo Sé", winemenubuilder and winebrowser disabled, stub msedge.exe in Program Files (x86) writing argv to Z:\tmp\edge-argv.txt, harness /tmp/cases.py.

| Item | Fix (file:line) | Evidence |
|---|---|---|
| F1 | main.go:104-118: Edge missing writes the file, makes no shortcuts, does not read Local State, opens default browser only if not --no-launch and reports the real result of openDefault, exit 3. win_windows.go openDefault now calls CoInitializeEx(0x2\|0x4) and CoUninitialize. READMEs updated. | Wine, no stub, Local State present: exit 3, Qalam.html present, no Qalam.lnk anywhere. |
| F2 | main.go:140: "Qalam is installed in <folder>. Shortcuts named Qalam are on your Start menu and Desktop. Version <v>. ..." | Static. Not shown under Wine (--no-ui). |
| F3 | win_windows.go:46 and :124 `//go:uintptrescapes` on call and vtbl; `str` returns *uint16 and is converted inline at each use. | `go build -gcflags=-m`: "moved to heap: out", "link", "pf". Build with `-gcflags=qalam-setup=-d=maymorestack=runtime.mayMoreStackMove`: Wine exit 0, correct argv, 3 of 3 runs plus the LS cases. |
| F4 | main.go:59 runtime.LockOSThread() first in main. | Static. |
| F5 | main.go:~130: shortcut failures say Qalam was updated at the path and a shortcut could not be made; pre-write failures keep "Nothing else was changed." COM errors are now full sentences (win_windows.go). | Static. |
| F6 | win_windows.go:13-17 comment cites syscall/zsyscall_windows.go:43 and runtime/syscall_windows.go:418; needs the PM ruling. | Static. |
| F7 | build-windows.mjs reads package.json version and passes `-X main.version=`; shown in the success message. "Old version" not done. | Build output; hashes stable across two builds. |
| F8 | fileurl_test.go: `#` case added. | go test ok. |
| F9 | gofmt applied; comment now says checkAbs. | gofmt -l clean. |
| F10 | README Smart App Control paragraph gives the usual msedge.exe path and URL form. | Read. |
| R-16 revised | internal/edgeprofile/edgeprofile.go (pattern once, json struct with only profile.last_used, 4 MiB cap); main.go:143-152 readLocalState: os.Open, io.LimitReader(MaxBytes+1), close before any other step, path from SHGetKnownFolderPath; main.go:121 result goes into both shortcuts (main.go:125) and the launch (main.go:134). No hard-coded Default except the fallback. | go test internal/edgeprofile covers LS-02..19 plus Profile 12. |
| R-18 quoting | .lnk args: `"--profile-directory=<f>" --app=<url>` (main.go:125). Launch passes the profile as its own exec argument (main.go:134), so Go quotes it. | Wine, Local State "Profile 12": stub argv has exactly 2 entries, `--profile-directory=Profile 12` and `--app=file:///C:/users/Jo%20S%C3%A9/...`; `strings -el` on both .lnk shows `"--profile-directory=Profile 12" --app=...`. |
| Baseline v3 IN-10, IN-11, IN-12, IN-21 | As above. IN-12 strings check: no Local Storage, leveldb, Login Data, Web Data in source or binaries (Preferences, Cookies, History absent from source). The only path under Edge's data is Local State (main.go:146). | Wine LS-01 to LS-20 (LS-15 as 15a and 15b) plus Profile 12: 22 of 22 PASS on exit code 0, first argv line, two argv entries, both .lnk show the same folder, Local State, keep.txt and the User Data listing unchanged. |
| IN-01 object names | rsrc_windows_amd64.syso and rsrc_windows_arm64.syso (suffix present). They come from tools/windows/genrsrc, not windres or llvm-rc; IV&V accepted it in round 1. | Builds link on both arches. |

LIMITS: ARM64 still not run. The success message box was not seen (only --no-ui under Wine). F6 and the "old version" part of F7 need a PM ruling. Neither new hashes nor new code have been through a second IV&V.

## Fix round 2 (commit on wt/TO-06 after fae13fd)

Builds: x64 ea4b3f71..., arm64 da1b6d44... (SHA256SUMS.txt), identical across two consecutive builds; Qalam.html unchanged.

| Finding | Fix | Evidence |
|---|---|---|
| G1 | Amended the unpushed round 1 commit (now fae13fd) to drop tools/windows/qalam-setup.exe; `tools/windows/*.exe` added to .gitignore. | `git ls-files '*.exe'` empty; `git rev-list --objects feat/full-course..HEAD` has no .exe. The old blob remains only in the local reflog. |
| G2 | guard.go: pure `refuse(kind, attrs, tag)`; main.go `probe` uses syscall.FindFirstFile and Win32finddata.Reserved0. Folder and html refuse any reparse point; link refuses only tags 0xA000000C and 0xA0000003, and a directory. A refused or failed shortcut skips only that shortcut: Qalam.html is still written, the other shortcut and launch proceed, the message lists each skipped path, exit 1. | guard_test.go table incl. cloud tag 0x9000601A for each kind (go test ok). Wine cannot make reparse points; Surface check remains. |
| G3 | initSystemDLLs returns bool and is the first statement of main; failure exits 1. LockOSThread and parseArgs follow. | Static. |
| G4 | ShellExecuteW gets the file's folder as lpDirectory; CoUninitialize only if CoInitializeEx succeeded. | Static. |
| G5, G6, G7 | README: profile step for the hand-made shortcut; registry and Edge-data sentence moved and reworded; saved-key exposure sentence added. "Save my progress" line not added (feature not on this branch). | Read. |
| G8 | build-windows.mjs: `git diff --quiet -- dist/` after the build, message "dist/ differs from the commit; commit the build first."; `npm ci` only with `--ci`. | Build passes on clean tree. |
| G9 | NOT DONE: needs a PM ruling accepting genrsrc (IV&V verified output). | |
| G10 | gofmt -w; `gofmt -l tools/windows` now empty. | |

Wine re-run (new x64 exe): LS-01 to LS-20 plus Profile 12, all PASS, failures 0. Stack-move build (maymorestack): LS-01, LS-06, Profile 12 pass in 3 of 3 runs. Static: go vet both arches, go test, eslint, prettier clean.

## Polish round

Builds: x64 311e1675..., arm64 3b1762a3... (SHA256SUMS.txt). Identical across two consecutive builds, and a build with GOAMD64=v2 and GOEXPERIMENT set in the caller's environment gave the same hashes. Qalam.html unchanged.

1. README: the Edge download hold sentence now ends "Get it"; hash command is `Get-FileHash "$HOME\Downloads\Qalam-Setup-x64.exe" -Algorithm SHA256`.
2. README Update: "Before you update, open Settings and choose Save my progress. If your progress does not show after the update, choose Load progress and pick that file." (the feature itself is on feat/full-course).
3. `npm ci` runs with `npm run build:windows -- --ci`; documented as the release command in README and tools/windows/README.md. Not run here, because node_modules is a shared symlink. PM should put that exact command in the release notes.
4. build-windows.mjs sets GOAMD64=v1, GOARM64=v8.0, GOEXPERIMENT empty after the env spread.
5. build-windows.mjs runs `go run ./genrsrc` (GOOS and GOARCH unset) and fails if git diff on the two .syso files is nonzero. Passed.
6. main.go messages: "Qalam is installed at" for skipped shortcuts; Edge start failure now names the path, says "Open Qalam from its shortcut, or open <path> in Edge", and lists skipped shortcuts; tools README exit-code line reworded.
7. makeShortcut defers CoUninitialize only when CoInitializeEx succeeded.

Wine (new x64 exe): LS-01 to LS-20 plus Profile 12, failures 0. go vet both arches, go test, eslint, prettier, gofmt clean.
