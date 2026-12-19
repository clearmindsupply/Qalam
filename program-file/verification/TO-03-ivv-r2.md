VERDICT: FAIL | TO-03 | round 2 | confidence: high

Deliverable: baseline/MER-02-security.md v2 (sha256 39c763f0...c1d5). Report: reports/TO-03-report.md, "Fix round 1" section (sha256 c2c6cb07...af8caef). This round re-checks the round 1 findings F1 to F13 and everything the fix touched. Rulings applied: R-09, R-11, R-13, R-15, R-16 (revised, ledger 20:10) and R-17. v2 was reported at 20:08, so the revised R-16 and R-17 postdate it.

| AC | Result | Evidence |
|----|--------|----------|
| 1  | MET    | All 24 threats (lines 60 to 83) have a concrete fix that cites its Ruling where one applies. The T-01 fix now contradicts the revised R-16. The new input that the revised R-16 adds (Edge's Local State) has no threat entry or fix (G1). |
| 2  | MET    | IN-01 to IN-19 are tagged S, W or B, and IN-20 is tagged D. The Wine harness (lines 93 to 103) closes F7. IV&V re-ran the new S and B checks with the llvm-rc, llvm-cvtres and Go 1.24.7 on this host: the IN-03 `od` reads 8664 for x64 and aa64 for arm64, asInvoker is found in both exes, and the exe builds are reproducible. Gaps remain in the manifest-object naming and the determinism statement (G4), the pre-main code paths (G5) and the exit code of the fallback (G6). |
| 3  | MET    | P4 now has a name table backed by four sources, and IV&V opened all four (CHECKS RUN). M3 now names its fields, Latin folding and an Arabic regex. IV&V ran the regex on 16 test strings and on src/course, and it behaves as specified. The M3 verdict wording is looser than R-17 (G2). |

FINDINGS

Round 1 status:
- **Closed (11):** F1, F2, F3, F4, F5, F6, F7, F8, F9, F10, F11.
  - F10: the cited SmartScreen reputation page does contain "Windows protected your PC" and "User must choose 'Run anyway'". "More info" is correctly marked unconfirmed.
- **Fixed, but each fix introduced a new defect:**
  - F12: the pattern is now complete, but its table escaping breaks the command (G3).
  - F13: x64 and arm64 are carried throughout, but the manifest-object details are wrong (G4).

New in round 2:
- [MAJOR] G1. The baseline contradicts the revised R-16, and has no requirements for the new Local State read. The revised R-16 (DECISIONS.md, 20:10) has the installer do three things. It reads `profile.last_used` from `<LocalAppData>\Microsoft\Edge\User Data\Local State`, read only. It pins that folder with `--profile-directory=<folder>`. If the value is missing or invalid, it pins `Default`. v2 still requires the opposite in eight places:
  - T-01 (line 60): "Pin `--profile-directory=Default`" and "The installer never reads or writes Edge data".
  - IN-10 (lines 182 and 185): "Exactly ... `--profile-directory=Default`" and "No other `--profile-directory` value is allowed".
  - IN-11 (line 192): passes the IN-10 arguments.
  - IN-12 (lines 201 and 202): "never opens ... anything under `<LocalAppData>\Microsoft\Edge`", and no binary may contain `User Data`.
  - DOC-04 step 5 (line 322): `--profile-directory=Default`.
  - DOC-09 (line 333): "open Edge's Default profile".
  - AR-10 (line 511): the residual risk assumes the Default pin.
  - The header (line 7): "R-16 (`--profile-directory=Default`)".

  TO-06 lines 5 to 8 bind INFRA to sections 03 and 04 except where R-11 says otherwise, so INFRA is told to build what the revised R-16 replaced. There is also a new untrusted input: a string from a file Edge writes now flows into msedge.exe's argv and into both shortcuts. No threat entry, validation rule or test covers it.

  Fix:
  - **T-01.** Replace with: "Pin the profile Edge last used at install time, read from Local State (R-16 revised). Pin Default when that value is missing or invalid. The installer writes no Edge data."
  - **New threat row, or an extension of T-06: "Local State value injected into Edge arguments".** The value must match `^(Default|Profile [1-9][0-9]{0,3})$` exactly. Anything else, including any `\`, `/`, `..`, `"`, `-` or a leading space, pins Default.
  - **IN-12.** Rewrite it:
    - The exe reads exactly one file under Edge's data: `<LocalAppData>\Microsoft\Edge\User Data\Local State`, with `<LocalAppData>` taken from SHGetKnownFolderPath, never from the environment.
    - Check the size first and refuse files over 4 MiB.
    - Read with a single `os.ReadFile`. Go opens without FILE_SHARE_DELETE (src/syscall/syscall_windows.go:374), so the file must not stay open.
    - Decode with `encoding/json` into a struct that holds only `profile.last_used`.
    - The exe never writes, lists, locks or opens any other path under `User Data`.
    - The binary may contain `User Data` and `Local State`. It must not contain `Local Storage`, `leveldb`, `Preferences` or `Cookies`.
  - **IN-10 and IN-11.** The two tokens are `--profile-directory=<validated folder>` and `--app=<fileURL>`. Keep the forbidden list.
  - **W tests, added to the harness.** Write `drive_c/users/<user>/AppData/Local/Microsoft/Edge/User Data/Local State` for each case, then check the first argument in the stub's argv log:
    - file missing: Default;
    - invalid JSON: Default;
    - `{"profile":{"last_used":"Profile 2"}}`: Profile 2;
    - `"..\\x"`: Default;
    - `"Default --no-sandbox"`: Default;
    - `"Profile 2\" --inprivate"`: Default;
    - a 5 MiB file: Default.

    After every case, the Local State sha256 is unchanged.
  - **DOC-04 step 5 and DOC-09.** Say that the shortcut opens the profile Edge last used at install, and to run the installer right after using Qalam in the normal Edge window. Give the check from R-16: the last folder of "Profile path" in edge://version matches the shortcut's Target.
  - **AR-10 and the header.** Restate both for the revised R-16.
- [MINOR] G2. The M3 verdict and the Tier rules are looser than R-17.
  - **Tier A.** Line 416 says "never a recurring named person", and line 474 passes a Tier A name "as a one-off mention that is not one of the books' people". R-17 says Tier A names "never appear as speakers or as named characters", so a one-off named Khalid fails under R-17.
  - **Tier B.** Line 420 fails only a Muna/Mona engaged to an Ibrahim. R-17 says Mona "is never written into an engagement story" with anyone.

  Fix:
  - Line 416: "Never a speaker and never a named character in any module."
  - Line 474: "A Tier A name in any field: FAIL, unless it is a non-person use (for example a word that contains the letters), recorded with the line."
  - Line 420: "any dialogue writes Muna/Mona into an engagement story".
- [MINOR] G3. The T-08 sink grep breaks when copied from the raw file. The command sits in a Markdown table, so every alternation pipe is written `\|` (line 67). In GNU grep 3.11 `-E`, `\|` is a literal pipe. Run on a file that contains `x.innerHTML = y`, the copied pattern finds 0 matches and the plain pattern finds 1, so the check can never fail. REL-06g (line 296) runs "the T-08 sink grep", so the release workflow inherits the same defect.

  Fix: Move the command into REL-06g as a fenced code block with plain `|` separators, and have T-08 refer to REL-06g instead of carrying the command.
- [MINOR] G4. The manifest-object rules in IN-01 and IN-18 miss two facts, and IN-18 states a hash that is not the program's.
  1. **File naming.** With both objects in `tools/windows/` and no GOOS/GOARCH suffix, both builds fail: amd64 with "too many .rsrc sections", and arm64 with "unknown ARM64 relocation type 3". With the names `rsrc_windows_amd64.syso` and `rsrc_windows_arm64.syso`, both build.
  2. **cvtres timestamps.** `llvm-cvtres` writes the current time into the COFF header. Two runs from an identical `.res` (9d11508b...) gave different objects (75306c48... and 446baa63...). With `/TIMESTAMP:0`, both runs gave e459baf9.... The exe is unaffected: two arm64 builds from the differing objects both gave 61e47dd2....
  3. **Wrong hash.** IN-18's "IV&V measured windres at 997ea2c8...d598" is the hash of IV&V's round 1 probe manifest, not of the program's.

  Fix:
  - In IN-01, name the objects `rsrc_windows_amd64.syso` and `rsrc_windows_arm64.syso`, and add `/TIMESTAMP:0` to the llvm-cvtres command.
  - In IN-18, delete the 997ea2c8 sentence. State that reproducibility is judged on the exes, and keep the commit-the-object fallback.
- [MINOR] G5. The IN-14 check ignores code that runs before `main`. Go runs package-level variable initializers and `init()` functions first. A `syscall.MustLoadDLL` or `LoadDLL` call there, or in an `init()`, would load a DLL before SetDefaultDllDirectories runs. (`NewLazyDLL` at package level is safe, because it does not load anything until first use.)

  Fix: Add to the IN-14 check: "the installer package has no `init()` function, and no package-level `LoadDLL`, `MustLoadDLL`, `LoadLibrary` or `.Load()`/`.Find()` call".
- [MINOR] G6. IN-11 does not say what happens when the R-15 fallback itself fails. Line 195 requires `ShellExecuteW(..., "open", Qalam.html, ...)` and then exit code 3. It does not cover a ShellExecuteW return value of 32 or less. The harness disables `winebrowser.exe` (line 97), which can make that call fail, so the "W check, Edge missing" result (exit code 3) depends on unstated behavior.

  Fix: Add: "If ShellExecuteW returns 32 or less, the exe still exits 3, and its message (when shown) names the full path of Qalam.html so Cal can open it by hand." Also state that `--no-launch` skips the fallback open.

CHECKS RUN
- **Sources opened.**
  - [S1] GUP "Introduction to the Third Edition for Students" PDF. The text covers Part One, not Part Two. It contains the exact phrases "Maha and Khalid Abu El-cIla and their extended family" and "Nisreen and Tariq al-Nuuri and their extended family". It names no other family members. The deliverable's description of S1 is accurate.
  - [S2] Wikipedia, Al-Kitaab series. It says Part One follows Maha and her cousin Khalid, that Part Two "introduces four new characters" (Ibrahim, Muna, Ghassan), that Al-Jazeera and the Lebanese Broadcasting Corporation are Part Two sources, and that Yahya al-Tahir 'Abd Allah and Tayeb Salih appear in Part Three.
  - [S3] MELA review (Aug 23, 2016; Part Two 3rd ed., teacher's edition). It contains the exact phrase "young engaged couples Ibrahim and Muna (Egyptians), and Ghassan and Muna (Syrians)", and says Maha, Khalid, Nasreen and Tariq continue.
  - [S4] The alkitaabtextbook.com Part Three videos page. It contains the exact sentence "They are a continuation of Maha and Khalid's story line". Its titles include "mawDuu' Khalid wa Maha" and "'aziizatii Maha".
  - Microsoft "SmartScreen reputation for Windows app developers". The "No signature" row reads: "Windows protected your PC"; user must choose "Run anyway".
- **M3 regex.** IV&V ran the regex on 16 strings. It matches مَهَا, ومها, خالدًا, لخالد, والنوري, بطارق, أبو العلا, مُنى and ومنى. It rejects رحمها, مهام, مني and الخالد. For للنوري it needs the separately stated لل allowance, as v2 says.
- **M3 run on src/course (Latin and Arabic).**
  - `mona`: 34 hits, `muna`: 1 hit (the `tr` field "Munā" at alkitaab1.ts:113), and منى once at alkitaab1.ts:113. No Tier A hits.
  - The v2 baseline line (477) omits the single `muna` hit. This is cosmetic.
- **Build checks.** Run in /tmp with Go 1.24.7, the x86_64-w64-mingw32-windres manifest object, llvm-rc-18, and llvm-cvtres-18 `/machine:ARM64`.
  - The IN-03 `od` command printed `8664` for the x64 exe and `aa64` for the arm64 exe.
  - `strings | grep -c asInvoker` printed 1 for each exe.
  - The x64 exe hash is 7080c687..., unchanged from round 1.
  - The G4 results are measured above.
- **Go source.**
  - syscall exports FindFirstFile (syscall_windows.go:1193), Win32finddata.Reserved0, and IO_REPARSE_TAG_SYMLINK = 0xA000000C.
  - The mount-point tag is unexported (`_IO_REPARSE_TAG_MOUNT_POINT`, types_windows.go:1169). The deliverable gives its numeric value, so INFRA can define the constant itself.
  - The open share mode is READ|WRITE only (syscall_windows.go:374).
- **GNU grep 3.11, with the escaped and plain sink patterns:** 0 and 1 matches respectively (G3). This session's `grep` is a shell function wrapping ugrep, so this round called `command grep` for GNU behavior.
- **Sweeps.**
  - v2 and the report have no em dashes, en dashes or placeholders.
  - The counts match the report: 24 T, 20 IN, 9 REL, 9 DOC, 10 AR, 8 P, 5 M.
  - R-09, R-11, R-13 and R-15 are reflected correctly in T-03, T-11, T-12, T-15, IN-03, IN-09, IN-11, IN-15, IN-16, IN-19, REL-01 to REL-04, REL-09, DOC-05, DOC-08 and section 06.

LIMITS
- No W item was run, because Wine is not installed. That leaves several things unconfirmed:
  - ShellExecuteW behavior with winebrowser disabled (G6);
  - SetDefaultDllDirectories under Wine;
  - the IN-10 AbsoluteUri value.
- Not confirmed on a Windows machine:
  - the OneDrive placeholder reparse tags (IN-07);
  - the `profile.last_used` key in Edge's Local State. This is Chromium's `prefs::kProfileLastUsed`, stated from knowledge, and the revised R-16 depends on it.
- The name table rests on public descriptions only. IV&V did not, and must not, consult the books. Alif Baa characters are not covered; F3 did not ask for them.
- Protocol 08 high-stakes double check still applies: this TO sets security controls, so a fresh second IV&V must pass it before closure.
