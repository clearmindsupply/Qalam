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
