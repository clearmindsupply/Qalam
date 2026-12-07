# TO-03 report / SECURITY

## STATUS

COMPLETE. MER-02 is delivered with all 7 sections. 24 threats each have a fix, a ruling request, or both. There are 20 installer requirements (IN-01 to IN-20), each tagged S, W, B, or D (IN-20); S-1 is a one-time Surface check. Release, CI, and docs requirements are REL-01 to REL-09 and DOC-01 to DOC-07. The content IP rule is P1 to P8 with a three-question line test; the IV&V method is M1 to M5. Nine accepted risks need a Ruling (AR-1 to AR-9).

## FILES

- /home/claude/qalam/program-file/baseline/MER-02-security.md (deliverable)
- /home/claude/qalam/program-file/reports/TO-03-report.md (this report)

Nothing outside program-file/ was modified.

## EVIDENCE

- Storage keys:
  - src/core/settings.ts:23
  - src/course/progress.ts:16
  - src/course/review.ts:13
  - src/ai/profile.ts:27
  - src/ai/practice.ts:4
  - src/ai/claude.ts:34-36, 53-58 (key in localStorage, remember defaults to true)
- Only network call: src/ai/claude.ts:25, 141, to api.anthropic.com.
- No HTML sinks: no `dangerouslySetInnerHTML`, `innerHTML`, `eval(`, or `new Function` in src/. No `import.meta.env` or `process.env` in src/ or vite.config.ts.
- dist/index.html has one `sk-ant-` match, and it is the Settings placeholder `sk-ant-api…` (src/screens/Settings.tsx:45). The secret-scan regex in IN-13 and REL-09 skips it.
- The e2e test mocks the API (tests/e2e/freewrite.spec.ts:4, 51).
- ci.yml: `permissions: contents: read`, actions pinned by tag (`@v4`), committed-build check present. dependabot.yml covers github-actions.
- `.nvmrc` holds `22`, not an exact version.
- Toolchain: go1.24.7 linux/amd64; x86_64-w64-mingw32-gcc 13-win32. Wine and osslsigncode are not installed.
- Content: a naive grep for مها hits only inside رحمها (src/course/alkitaab1.ts:575, 610; src/course/vocab.ts:316). The current content has no book character; the cast includes Omar (alkitaab1.ts:14).

## SOURCES

- Microsoft Smart App Control FAQ, https://support.microsoft.com/windows/smart-app-control-faq-285ea03d-fa88-4d56-882e-6698afdb7003. Unsigned apps are treated as untrusted, and "There is currently no way to bypass Smart App Control protection for individual apps."
- Chromium blink-dev, "Intent to Implement and Ship: Treat file:// URLS as having unique origin" (Feb 2015), https://groups.google.com/a/chromium.org/g/blink-dev/c/--KjSROtcMQ/m/C7Ce13NRnRgJ. The thread asks what happens to localStorage and gets no answer, so the storage behavior is left to S-1.
- Repo files listed in MER-02's header.

## LIMITS

- The file:// localStorage keying in Edge is unconfirmed. S-1 on the Surface settles it, along with whether progress carries over from `Open Qalam.cmd`.
- With no Wine on the host, W tests need Wine installed or fall back to S and B.
- No Windows machine was used, so prompt wording is described, not quoted.
- Not legal advice.

## NOT DONE

- No Wine run and no prototype installer; that is INFRA's job under D7.
- No review of existing lesson text for IP beyond the name grep. M2 to M4 were not run on the current modules.
- No check of GitHub plan support for artifact attestations on private repos (AR-6).

## CONCERNS FOR PM

1. T-12: the D6 version stamp conflicts with ci.yml's committed-build check if the committed `dist/index.html` embeds HEAD's own SHA or the build time. ENGINEERING and INFRA need one mechanism: release-only stamping from the tagged commit (REL-04).
2. T-15 and AR-3: the Surface is likely ARM64 (README points Cal to the ARM64 Node build). An amd64 exe needs Windows 11; confirm with Cal.
3. T-14: Smart App Control, if on, blocks the unsigned exe with no per-app override. The README fallback (DOC-04) is required.
4. P2 (every `words` key must appear in that lesson's own text) together with AC-3 (18 or more words per lesson) means content seats must write dialogues and sentences that use all 18 words. This should go into the content TOs.

## Fix round 1

### STATUS

COMPLETE. MER-02 is now v2. All 3 majors (F1 to F3) and all 10 minors (F4 to F13) are fixed, following each finding's stated fix. MER-02 now matches R-09, R-11, R-13, R-15 and R-16. Counts: 24 threats, IN-01 to IN-20, REL-01 to REL-09, DOC-01 to DOC-09, P1 to P8, M1 to M5, and AR-1 to AR-10. AR-10 records R-15 and R-16 for the audit trail. Every AR now shows its Ruling. Neither file contains an em or en dash.

### What changed

- **F1 (R-09).**
  - T-12 and REL-04 now say: release builds add nothing to the page, the asset is byte-identical to `dist/index.html` at the tag, and the commit appears only in the notes.
  - IN-19 step 1 is now `npm ci && npm run build` followed by `git diff --quiet -- dist/`.
  - IN-09 and REL-03 now require the asset sha256 to equal `git show <tag>:dist/index.html | sha256sum`.
  - T-11 no longer mentions SOURCE_DATE_EPOCH.
- **F2 (DLL loading).**
  - T-05, IN-01 and IN-14 now require `SetDefaultDllDirectories(0x800)` as the first statement of `main`, called through `syscall.NewLazyDLL("kernel32.dll")`, with a nonzero exit if it fails.
  - Bare names are allowed only for the 14 sysdll names.
  - ole32, user32 and all other DLLs must load with LOAD_LIBRARY_SEARCH_SYSTEM32 or an absolute GetSystemDirectoryW path.
  - The static check is written out.
- **F3 (P4 and M3).**
  - P4 now has a per-book name table: Arabic, transliteration and English variants, role, sources S1 to S4, and Tier A or B.
  - M3 now names the fields to search, Latin folding (NFD, combining marks stripped, ʿ ʾ ' removed, case-insensitive, `\b`), and Arabic normalization (M2 folding, one optional proclitic from و ف ب ل ك, an optional trailing ا, a لل form for النوري, and ى kept). The regex is given.
  - I ran the baseline at HEAD 9bf5ef8. Mona: 34 Latin hits and 1 Arabic hit (مُنى at alkitaab1.ts:113). No Tier A hits.
- **F4.** P2, M2 and the line test now use `written(key)`.
- **F5.** The S-1 probe now counts `qalam.` key names and never reads a stored value. It runs only after progress is confirmed, and its stop branch points to R-10 export and import.
- **F6.** TB6 now includes the Settings connection test (Settings.tsx:28, claude.ts:164).
- **F7.** Section 03 has a new Wine harness:
  - a fresh WINEPREFIX;
  - real shell folders;
  - winemenubuilder and winebrowser disabled;
  - the stub writes argv to a Z: path;
  - `wineserver -w` before listings;
  - `$WINEPREFIX/*.reg`;
  - `GOOS=windows` for `go list`;
  - `unshare -rn`.
- **F8.** IN-13 and REL-09 now pass when `! grep -aqE ...` exits 0, or when the `grep -c` count prints 0. The exit status is not the test.
- **F9.** IN-05 now carves out the temp suffix: 16 hex characters from crypto/rand.
- **F10.** DOC-01 and section 07 now cite Microsoft's SmartScreen reputation page (learn.microsoft.com/windows/apps/package-and-deploy/smartscreen-reputation) for "Windows protected your PC" and "Run anyway". "More info" and Edge's download warning are marked as expected wording that has not been confirmed.
- **F11.** Section 03's intro and this report's STATUS now say "S, W, B, or D (IN-20)".
- **F12.** T-08 and REL-06g now use the extended sink pattern.
- **F13 (R-11).**
  - Both exes are named `Qalam-Setup-x64.exe` and `Qalam-Setup-arm64.exe` throughout: IN-03, IN-13, IN-18, IN-19, REL-01, REL-02, REL-03 and REL-09.
  - arm64 gets S and B checks only. Its PE Machine field must be 0xAA64, read with `od`, because the host's MinGW objdump lists no aarch64.
  - The arm64 manifest object comes from `llvm-rc` plus `llvm-cvtres /machine:ARM64`. Both are on the host.
- **R-15.**
  - IN-16 now shows a success message box, suppressed by `--quiet` and `--no-ui`.
  - If Edge is missing, IN-11 calls ShellExecuteW "open" on the file path with no parameters, skips the shortcuts and exits 3.
  - IN-15 allows `--quiet`, `--no-ui` and `--no-launch`.
- **R-16.** IN-10 and IN-11 now pass exactly `--profile-directory=Default --app=<fileURL>`, and `--profile-directory` came off the forbidden list. T-01 and DOC-04 are updated, and DOC-09 is new.
- **IV&V limit (OneDrive).** IN-07 now reads the reparse tag with `syscall.FindFirstFile` (`Win32finddata.Reserved0`). For the `.lnk` paths it refuses only the symlink and mount-point tags, so OneDrive placeholders cannot block updates. INFRA confirms this on the Surface.
- **DOC-08 (new).** The key-exposure line that R-11 requires.

### Part Two and Part Three names

Tier A means never a speaker. Tier B means a fail only when used in the books' pairings.

| Book | Name | Arabic | Tier |
|------|------|--------|------|
| Part Two | Maha | مها | A |
| Part Two | Khalid | خالد | A |
| Part Two | Nisreen | نسرين | A |
| Part Two | Tariq | طارق | A |
| Part Two | family name Abu El-ʿIla | أبو العلا | A |
| Part Two | family name al-Nuuri | النوري | A |
| Part Two | Ghassan | غسان | A |
| Part Two | Ibrahim | إبراهيم | B |
| Part Two | Muna (two characters) | منى | B |
| Part Three | Maha | مها | A |
| Part Three | Khalid | خالد | A |

- **Part Two** continues Maha and Khalid, and Nisreen and Tariq. It adds two engaged couples: Ibrahim and Muna (Egyptian) and Ghassan and Muna (Syrian).
- **Part Three's** videos continue Maha and Khalid. No other recurring character was found. Its readings are authentic texts by named authors, which P1 now covers.

### SOURCES (round 1)

- Georgetown University Press, introduction to the third edition for students (publisher PDF): https://press.georgetown.edu/files/materials/9781647121914_AK2-3e-IntroStudent.pdf
- Wikipedia, Al-Kitaab series: https://en.wikipedia.org/wiki/Al-Kitaab_series
- MELA review of Part Two, third edition: https://www.mela.us/2016/08/23/al-kitaab-fii-taallum-al-arabiyya-part-two-book-review/
- Al-Kitaab Part Three videos page: https://alkitaabtextbook.com/part3/1e/videos/
- Microsoft, SmartScreen reputation: https://learn.microsoft.com/windows/apps/package-and-deploy/smartscreen-reputation

### LIMITS (round 1)

- No public source names the first names of the Part One extended family. The family-name rows cover them.
- The Arabic spellings are standard renderings of the published English names. The sources give none.
- Not confirmed: the reparse tags used by OneDrive placeholders, SetDefaultDllDirectories under Wine, and the AbsoluteUri output.

### Concerns for PM

1. **Qalam's own Mona.** Part One already has a Mona (paired with Omar), and Part Two of the books has two Munas. Part Two seats may keep Mona, but must not pair her with an Ibrahim or a Ghassan, or write her into an engagement story. TO-10 and TO-11 need this line now.
2. **Two existing M2 misses.** IV&V's M2 run found إذا in ab-u4 and ماذا in ak1-c1. Both predate the rule. TO-08 and TO-09 should fix them.
3. **Protocol 08.** A fresh second IV&V is required before this TO closes.

## Fix round 2

### STATUS

COMPLETE. MER-02 is now v3. It fixes the major (G1) and all 5 minors (G2 to G6) from round 2, following each finding's stated fix and the PM's direction. It aligns with R-16 (revised 20:10) and R-17.

Counts: 25 threats (T-25 is new), IN-01 to IN-21 (IN-21 is new), 20 Local State test cases (LS-01 to LS-20), REL-01 to REL-09, DOC-01 to DOC-09, AR-1 to AR-10, P1 to P8, and M1 to M5. Neither file contains an em or en dash.

### What changed

**G1 and the PM's direction (R-16 revised)**

- **Header, TB4 and T-01.** All three now follow R-16 revised: pin the profile Edge last used, read from Local State, with Default as the fallback. The installer writes no Edge data.
- **New threat T-25.** A Local State value injected into Edge's arguments. It covers flag injection, quote breakout, path traversal, oversized files, holding a handle on Edge's file, and exposure of the file's other profile details.
- **IN-12 rewritten.** The exe reads exactly one file under Edge's data: `User Data\Local State`, under a `<LocalAppData>` that comes from SHGetKnownFolderPath.
  - It opens the file read only, reads at most 4 MiB + 1 byte through `io.LimitReader`, and closes it before any other step. Holding the handle could block Edge's rewrite (Go opens without FILE_SHARE_DELETE).
  - Nothing else under Edge's data is touched in any way, including a check that the profile folder exists.
  - No other part of the file is logged or shown.
  - The binary may contain `User Data` and `Local State`, and must not contain `Local Storage`, `leveldb`, `Preferences`, `Cookies`, `Login Data`, `History` or `Web Data`.
- **New IN-21 (validation).** The code lives in an OS-neutral package, `tools/windows/internal/edgeprofile`.
  - Any read error, or a file over 4 MiB, gives Default.
  - `encoding/json` decodes into a struct holding only `profile.last_used`. Any decode error gives Default.
  - The value must exactly match `^(Default|Profile [1-9][0-9]{0,3})$`, written in a code block. No trimming, case folding or unescaping happens first.
  - The table test runs on Linux with `go test`.
- **IN-10 and IN-11.** The tokens are now `--profile-directory=<IN-21 folder>` and `--app=<fileURL>`. The first token is always quoted in the `.lnk` argument string. The forbidden flag list is kept.
- **Harness step 10.** Adds cases LS-01 to LS-20:
  - valid: LS-06, LS-07, LS-08;
  - missing: LS-01, LS-04;
  - malformed: LS-02, LS-03, LS-05, LS-19, LS-20;
  - hostile: LS-09 to LS-18.

  Each case checks the stub's argv, both `.lnk` files, and that Local State, a sibling `keep.txt` and the `User Data` listing are unchanged.
- **DOC-04 step 5 and DOC-09.** These now use the edge://version "Profile path" check from R-16.
- **AR-10.** Restated for R-16 revised.

**G2 to G6**

- **G2 (R-17).**
  - Tier A now reads "never a speaker and never a named character".
  - The M3 verdict is FAIL for a Tier A name in any field, except a recorded non-person use.
  - Tier B now covers any engagement story for Muna/Mona, with anyone.
  - P4 says "speakers or named characters".
  - The baseline run now includes the 1 `muna` hit.
- **G3.** The sink grep moved into REL-06g as a fenced block with plain `|`, and T-08 now refers to it. IV&V's two-file test reproduced here with GNU grep: a file containing `x.innerHTML = y` matches (exit 0), and a clean file does not (exit 1).
- **G4.**
  - IN-01 names the objects `rsrc_windows_amd64.syso` and `rsrc_windows_arm64.syso`, and adds `llvm-cvtres ... /TIMESTAMP:0`.
  - IN-18 drops the 997ea2c8 sentence, judges reproducibility on the exes, and keeps the commit-the-object fallback.
- **G5.** The IN-14 check now requires no `init()` function and no package-level `LoadDLL`, `MustLoadDLL`, `LoadLibrary` or `.Load()`/`.Find()` call. A package-level `NewLazyDLL` stays allowed.
- **G6.** IN-11 now says:
  - If ShellExecuteW returns 32 or less, the exe still exits 3, and the message names the full path of Qalam.html.
  - `--no-launch` skips the fallback open.
  - With Edge missing, the exe does not read Local State.

### EVIDENCE (round 2)

- **Validator probe.** A Go 1.24.7 program in /tmp/lsprobe, outside the repo, applies IN-21's exact pattern and decode rules to LS-02 to LS-19: 19 inputs, counting LS-15's two variants, with 0 failures. "Profile 2" and "Profile 37" pass through unchanged. Every other case gives Default, including the 5 MiB file, `Profile ٢`, the NUL, the trailing newline and the quote breakout.
- **Sink grep.** Extracted from the REL-06g fenced block and run with GNU grep `-rnE`, it matched the file containing `innerHTML` and did not match the clean file.

### LIMITS (round 2)

- **Not confirmed on Edge.** The Local State key name `profile.last_used` (Chromium `prefs::kProfileLastUsed`) is stated from knowledge. If it is wrong, every install pins Default. AR-10 records this.
- **Not run.** LS-01, LS-20 and every other W item need Wine, which is not installed.
- **Not tested.** ShellExecuteW behavior under Wine with winebrowser disabled. IN-11 makes the exit code 3 regardless.

### Concerns for PM

1. **INFRA is building to v2.** TO-06 was dispatched under v2. INFRA needs IN-10, IN-11, IN-12 and IN-21, plus the G4 object names, now.
2. **Second IV&V still required.** Protocol 08 needs a fresh second IV&V before this TO closes.
