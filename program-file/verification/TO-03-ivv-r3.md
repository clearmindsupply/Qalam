VERDICT: PASS WITH FINDINGS | TO-03 | round 3 | confidence: high

Deliverable: baseline/MER-02-security.md v3 (sha256 959fb0d0...4778). Report: reports/TO-03-report.md, "Fix round 2" section (sha256 96b546dd...1320). This round re-checks G1 to G6 and everything the fix touched: T-25, IN-10, IN-11, IN-12, IN-21, harness step 10 with LS-01 to LS-20, DOC-04, DOC-09, AR-10, REL-06g and section 07. Rulings applied: R-16 (revised), R-17 and R-18.

| AC | Result | Evidence |
|----|--------|----------|
| 1  | MET    | All 25 threats have a concrete fix. T-01 (line 65) now follows R-16 revised. The new T-25 (line 89) covers flag injection, quote breakout, path traversal, oversized files, a held handle and disclosure of the file's other contents. Each is tied to IN-10, IN-12 and IN-21. |
| 2  | MET    | IN-21 and IN-12 can be tested by static inspection, by `go test` on Linux, and by harness step 10. IV&V's own validator passed all 19 LS-02 to LS-19 inputs, and Wine 9.0 is now on the host (see CHECKS RUN). The harness needs per-case wording (H4). |
| 3  | MET    | G2 is closed. Tier A is "never a speaker and never a named character" (line 517). Tier B now covers any engagement story (line 521). The M3 verdict fails a Tier A name in any field (line 574). This matches R-17. |

FINDINGS

Round 2 status: all six closed.
- G1 is closed: IN-10, IN-11, IN-12, IN-21, T-25, DOC-04, DOC-09, AR-10 and the header all follow R-16 revised.
- G3 is closed: the REL-06g fenced command exits 0 on src/ and 1 on a directory that holds a sink, under GNU grep. H1 concerns how it is placed in a step.
- G6 is closed, and a Wine 9.0 run shows the failure case is real: ShellExecuteW returned 11 with winebrowser disabled.
- G2, G4 and G5 are closed.

New in round 3:
- [MINOR] H1. The `! grep` pass conditions can silently pass inside a multi-command `run:` block. Bash `-e`, the Actions default, does not exit on a command negated with `!`. Only the last command decides the step's status. IV&V tested a two-line script under `bash -e`: a matching `! grep -q innerHTML <file>` on line 1 was followed by line 2 running, and the script exited 0. REL-09 (line 400) names three files, so three such lines in one step would test only the last file. REL-06g (line 385) and IN-13 (line 267) have the same exposure. The `!` form came from IV&V's round 1 F8 fix.

  Fix: In REL-09 and IN-13, prescribe this loop:

  ```
  for f in Qalam.html Qalam-Setup-x64.exe Qalam-Setup-arm64.exe; do
    if grep -aqE '<pattern>' "$f"; then
      echo "::error::possible key in $f"
      exit 1
    fi
  done
  ```

  In REL-06g, use `if grep -rnE '<pattern>' src/; then exit 1; fi`, or require the `!` command to be the only command in its step.
- [MINOR] H2. IN-11 does not say how R-18 applies to the launch. R-18 requires the profile argument to be one quoted argument "in both the shortcut and the launch". IN-10 (line 230) says to quote it in the shortcut string, and IN-11 (line 240) says only "using the IN-10 arguments". Read literally, an implementer could pass the quoted string to `exec.Command`. Go would then escape the quotes, and Edge would receive a token with literal quote characters. The W check would catch that mistake, but the requirement should prevent it.

  Fix: Add to IN-11:
  - Pass `--profile-directory=<folder>` and `--app=<fileURL>` to `exec.Command` as two separate arguments, without adding quotes.
  - os/exec quotes any argument that contains a space (src/syscall/exec_windows.go:47), which meets R-18. IV&V r3 Wine 9.0 run: the command line was `"--profile-directory=Profile 2" --app=file:///...`.
  - Cite R-18 in IN-10 and IN-11.
- [MINOR] H3. The Edge-missing message can make a false claim. IN-16 (line 293) says the message states the file "was opened in the default browser". IN-11 (lines 246 and 248) allows that open to fail, or to be skipped with `--no-launch`. Under the harness it does fail: ShellExecuteW returned 11 under Wine 9.0 with winebrowser disabled. Section 07 is also out of date:
  - Line 616 says Wine is not on the host. Wine 9.0 is at /usr/bin/wine.
  - Line 619 says SetDefaultDllDirectories under Wine is unchecked. It returned 1 (success) under Wine 9.0.
  - Line 623 says ShellExecuteW failure is unknown. It fails, returning 11.

  Fix:
  - In IN-16, when ShellExecuteW returns more than 32, say the file was opened in the default browser. Otherwise, or with `--no-launch`, say it was not opened and give the full path of Qalam.html. Either way, say no shortcuts were made.
  - Update 07 lines 616, 619 and 623 with these Wine 9.0 results.
- [MINOR] H4. Harness steps 2 and 10 need per-case wording.
  - Step 10 creates `User Data/Default/keep.txt` before every case, but LS-01 requires `User Data` to be missing.
  - The pass condition says "Local State ... unchanged", but LS-20 has no file to hash.
  - Step 2 uses `drive_c/users/$USER/`. `$USER` is unset on this host, and Wine named the folder after the login name (`root`).

  Fix:
  - LS-01: create no `User Data`, and pass when `User Data` is still absent after the run.
  - LS-20: pass when `Local State` is still an empty directory and `keep.txt` is unchanged.
  - Step 2: use `drive_c/users/$(id -un)/`.

CHECKS RUN
- **Independent IN-21 validator.**
  - A Go 1.24.7 program in /tmp/ivv-r3/v (outside the repo) applies IN-21 exactly as written: LimitReader at 4 MiB + 1, a size check, the json struct, and the regexp. All 19 inputs (LS-02 to LS-19, with LS-15's two variants) matched the expected folder.
  - Extra probes:
    - Exactly 4 MiB of padded LS-06 returns "Profile 2".
    - "Profile 9999" passes.
    - Duplicate `last_used` keys: the last one wins, and it is then validated.
    - Upper-case keys (`PROFILE`, `LAST_USED`) decode, because encoding/json matches keys case-insensitively. The regex still bounds the value, so this is noted, not a finding.
- **Wine 9.0 probe.** Fresh WINEPREFIX, with winemenubuilder and winebrowser disabled. A Go x64 launcher ran with a stub in place of Edge:
  - `SetDefaultDllDirectories(0x800)` returned 1.
  - `exec.Command(stub, "--profile-directory=Profile 2", "--app=file:///C:/users/a%20b/Qalam.html")` gave the command line `"--profile-directory=Profile 2" --app=file:///C:/users/a%20b/Qalam.html`. The stub received exactly those two arguments.
  - ShellExecuteW "open" on a .html file returned 11.
- **Go source.**
  - appendEscapeArg (src/syscall/exec_windows.go:47) quotes an argument only when it contains a space or a tab, and backslash-escapes quotes.
  - The open share mode is READ|WRITE (syscall_windows.go:374), as IN-12 states.
- **Strings.** `strings -a` on Windows x64 Go binaries linking encoding/json, regexp and os/exec found no `Local Storage`, `leveldb`, `Preferences`, `Cookies`, `Login Data`, `History` or `Web Data`. So the IN-12 string check has no false positives from the Go runtime.
- **REL-06g command.**
  - With GNU grep 3.11, called through `command grep` because this session's `grep` wraps ugrep: exit 0 on src/, and exit 1 on a directory containing `el.innerHTML = s`.
  - The `bash -e` multi-line test for H1 is described above.
- **R-17 and R-18 check.**
  - Line 475 (P4), lines 517 to 522 (Tier rules) and line 574 (M3 verdict) match R-17.
  - DOC-04 step 5 (line 419) and IN-10 (line 230) quote the profile token per R-18. R-18 itself is not cited (H2).
- **Sweeps.**
  - v3 and the report have no em dashes, en dashes or placeholders.
  - The counts match the report: 25 T, 21 IN, 20 LS, 9 REL, 9 DOC, 10 AR, 8 P, 5 M.

LIMITS
- No installer exists yet, so the LS cases and the other W items were judged for testability with probes, not run against the product. LS-01 and LS-20 were not exercised.
- The Edge `profile.last_used` key name and the OneDrive placeholder reparse tags remain unconfirmed on a Windows machine. Both are recorded in AR-10 and IN-07 for INFRA and the Surface test plan.
- Protocol 08 high-stakes double check: this TO sets security controls, so a fresh second IV&V that has not seen these records must also pass it before closure.
