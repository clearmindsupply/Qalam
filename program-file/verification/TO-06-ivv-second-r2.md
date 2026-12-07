VERDICT: PASS WITH FINDINGS | TO-06 | second IV&V round 2 (re-check of the 7 MINOR findings), branch wt/TO-06 at ee64de8 | confidence: high

Scope: the 7 findings in TO-06-ivv-second.md, plus every line commit ee64de8 touched:
- README.md;
- tools/build-windows.mjs;
- tools/windows/README.md;
- tools/windows/main.go:140-154;
- tools/windows/win_windows.go:148-153.

Seat claims read from reports/TO-06-report.md "Polish round". The worktree was not modified; all builds ran in IV&V's own worktrees, which were removed afterwards.

| AC | Result | Evidence |
|----|--------|----------|
| 1 | MET | Fresh worktree /tmp/ivv2r2-a at ee64de8: `npm run build:windows` exit 0, four outputs written. |
| 2 | MET | Same sha256 in four places: the seat's dist-windows, worktree a (no GOAMD64, GOARM64 or GOEXPERIMENT in the environment), worktree b (GOAMD64=v2 GOARM64=v9.0 GOEXPERIMENT=noswissmap, empty GOCACHE), and worktree c (`npm run build:windows -- --ci`, its own node_modules from `npm ci`). x64 311e167563892d1c21fa8dc761d26c21c9c4fbea423f8936fcc9c12ac78cbae2, arm64 3b1762a37879d845cd5a2a260dd4f0e3f090c2c04a848962f9cfd6d889e1ee5c, Qalam.html 4feca56b4996ce20c9a26351bfe360d80d3d5190979da13e7f1afe721bbd5d3e. `cmp` byte-identical. |
| 3 | MET | `go vet` clean on windows/amd64 and windows/arm64; no net packages; `gofmt -l` empty; `go test ./...` ok. |
| 4 | MET | Changed lines re-read against IN-11, IN-16, IN-18, IN-19 and R-15. Nothing else in the installer changed. |
| 5 | MET | Wine harness re-run on the new x64 exe: 44 of 44 as expected, including LS-01 to LS-20, 12 hostile Local State variants, re-run replace with a variant exe rebuilt from ee64de8, read-only file, the `.lnk` launched end to end, Edge missing, App Paths and path safety. The Edge start failure path was run twice: exit 1, file and shortcuts kept. |
| 6 | MET | README install section re-read (README.md:13-50). A trial merge into feat/full-course merges README.md cleanly, and the merged Settings.tsx has both "Save my progress" and "Load progress". |

Status of round 1 findings:

| # | Status | Evidence |
|---|--------|----------|
| 1 | CLOSED | The Edge download hold sentence is now in Get it (README.md:24), before Check the file (README.md:26). The command is `Get-FileHash "$HOME\Downloads\Qalam-Setup-x64.exe" -Algorithm SHA256`. |
| 2 | CLOSED (lands at integration) | README.md:42 has the two backup sentences. The feature is not on this branch's base. The merged result has the labels (trial merge above). |
| 3 | CLOSED | Release command `npm run build:windows -- --ci` documented in README.md:48 and tools/windows/README.md:10. Ran it in a fresh worktree with no node_modules: "added 246 packages", exit 0, release hashes. The PM still has to put that command in the REL-02 notes. |
| 4 | PARTLY CLOSED | GOAMD64, GOARM64 and GOEXPERIMENT from the caller no longer change the output (worktree b). Two routes still do: see R2-1. |
| 5 | CLOSED | build-windows.mjs:38-50 runs `go run ./genrsrc` (GOOS and GOARCH removed), then `git diff --quiet` on both objects. Results: (a) unstaged edit to a .syso: regenerated over, build passes with release hashes, so the bad object never ships; (b) staged edit: exit 1 with "The .syso objects differ from genrsrc output; regenerate and commit them on purpose."; (c) uncommitted manifest.xml edit: exit 1, same message; (d) clean tree: passes. |
| 6 | CLOSED | main.go:152 "Qalam is installed at". main.go:143-147 names the path, says "Open Qalam from its shortcut, or open <path> in Edge.", and lists skipped shortcuts. tools/windows/README.md:12 exit code line reworded. Xvfb screenshots confirm the wording. The raw error text in that message is R2-2. |
| 7 | CLOSED | win_windows.go:151-153 defers CoUninitialize only when `int32(hr) >= 0`. Escape analysis unchanged: `out`, `link` and `pf` are moved to heap, and `...uintptr` is marked escaping. |

FINDINGS
- [MINOR] R2-1. Finding 4 is still open by two routes, so the release hash can still change.
  - A `go env -w` file. An empty environment variable falls back to the user's go env file, so `GOEXPERIMENT: ''` does not override it. With a GOENV file holding GOEXPERIMENT=noswissmap, `npm run build:windows` gave x64 18d7626919f7e84b... and arm64 65cc1f02... instead of the release values.
  - GOFIPS140 is not pinned. With GOFIPS140=latest in the caller's environment, the script gave x64 6fb600c4... and arm64 591ac5ec....
  - Control: GOENV=off, GOFIPS140=off and GOEXPERIMENT empty give 311e1675... even with that GOENV file present.
  Fix: in the build env object at tools/build-windows.mjs:78-88, after the spread, add `GOENV: 'off',` and `GOFIPS140: 'off',`.
- [MINOR] R2-2. The Edge start failure message changed in this round (main.go:143) and still embeds Go's raw error text. Under Wine it reads "...but Edge would not start: fork/exec C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe: Bad EXE format for %1.. Open Qalam from its shortcut, ...". That text has a Unix-style "fork/exec" prefix, an unfilled "%1" (Go formats Windows errors with inserts ignored, so Windows shows "%1 is not a valid Win32 application.") and a double period. This breaks the plain-wording rule in TO-06 section 4.
  Fix: at main.go:143 replace `", but Edge would not start: " + err.Error() + ". Open Qalam` with `", but Edge (" + edge + ") would not start. Open Qalam`. That keeps the failing program and path named (IN-16) without the raw error.

No CRITICAL or MAJOR findings. No new behaviour, files, flags or dependencies outside the seven fixes. No em dashes or placeholders in the added lines. No src/ or .github change. No new binary in history: the only binary blobs are still the two .syso objects.

CHECKS RUN
1. `git diff 28e8ebf ee64de8`: 5 files, +42 -10. Every changed line read.
2. Builds in three IV&V worktrees (a, b, c above). b was also used for the environment tests:
   - control builds of the x64 target: plain 311e1675, GOEXPERIMENT=noswissmap 18d76269, GOFIPS140=latest 6fb600c4, GOFIPS140=v1.0.0 5fc1570f;
   - through the script: GOFIPS140=latest changes both exes; a GOENV file with GOEXPERIMENT changes both; a GOENV file with GOAMD64=v3 alone is overridden; a GOENV file with GOFLAGS -ldflags has no effect, because the command-line -ldflags wins;
   - `go version -m` shows GOAMD64=v1 and GOARM64=v8.0.
3. .syso check: the four cases in finding 5. The worktree was restored with `git checkout` and `git reset` after each.
4. PE check on both new exes (/tmp/ivv2-scripts/pecheck.py): machine 0x8664 and 0xAA64, GUI subsystem, kernel32.dll only, asInvoker manifest, payload once. sk-ant count 0.
5. Wine harness (/tmp/ivv2-scripts/cases.py, results in r2-results.jsonl): 44 of 44. Across all cases the installer created only the four allowed paths. No registry hit. Base prefix sha256 manifest unchanged before and after.
6. Edge start failure: zero-byte msedge.exe at the Program Files (x86) path. Exit 1, Qalam.html and the shortcuts kept. With a folder at Desktop\Qalam.lnk, exit 1 and the skipped path listed.
7. Xvfb screenshots (/tmp/ivv2-scripts/shots-r2/): success, skipped shortcut, Edge start failure, Edge start failure with a skipped shortcut, Edge missing.
8. Trial merge of ee64de8 into feat/full-course in a scratch worktree, then aborted: README.md and package.json auto-merge; CHANGELOG.md conflicts.
9. eslint on tools/build-windows.mjs; prettier --check on README.md, tools/build-windows.mjs and tools/windows/README.md: clean.
10. The seat worktree was checked at the end: HEAD ee64de8, `git status --porcelain` empty, SHA256SUMS.txt unchanged.

LIMITS
- Round 1 limits still apply: ARM64 not run; Wine is not Windows (Edge, real IShellLinkW output, DLL search order, OneDrive tags, junctions, file symlink refusal); the success box's z-order is unchecked; S-1 on the Surface is still needed.
- The CHANGELOG.md merge conflict with feat/full-course is an integration task for the PM.
- The release hashes above are for this branch's payload. They must be rebuilt from the tag (REL-03).
- `$HOME\Downloads` in the README assumes Edge's download folder is the default one.
