# MER-02 / SECURITY / Threat model: installer, release, content IP        v3

Program: PATH | Seat: 03 SECURITY | Task Order: TO-03 | Date: 2026-12-06
Inputs: CHARTER.md v1, DECISIONS.md (R-03, R-05, R-09, R-10, R-11, R-13, R-15, R-16 revised 20:10, R-17), README.md, CLAUDE.md, CONTRIBUTING.md, .github/workflows/ci.yml, .github/dependabot.yml, package.json, vite.config.ts, `Open Qalam.cmd`, src/course/types.ts, greps of src/ and tests/e2e/.
Defensive only. Not legal advice.

v2 (fix round 1): fixes IV&V TO-03 findings F1 to F13. It aligns with R-09 (no stamp in the page), R-11 (x64 and arm64 exes) and R-15 (success message, default-browser fallback, exit 3). It also adds a per-book name table for P4 and M3.

v3 (fix round 2): fixes IV&V TO-03 round 2 findings G1 to G6.
- R-16 revised: the installer pins the profile Edge last used. It reads only `profile.last_used` from Edge's Local State, read only, and validates it strictly. Default is the fallback.
- New: threat T-25, requirement IN-21, and Local State test cases LS-01 to LS-20.
- The Tier rules follow R-17.

Severity scale (PERSONAL profile):
- High: likely loss of Cal's data or money, or a release that cannot be trusted.
- Medium: a real risk, but it needs a mistake or a second condition.
- Low: friction or hygiene.

Test methods:
- S: static inspection (source, `go list`, `strings`, PE header).
- W: Wine run on the Linux build host, using the harness in section 03.
- B: build twice and compare.
- D: docs review.

## 01 / Assets and trust boundaries

### Assets

| ID | Asset | Where it lives (evidence) | Why it matters |
|----|-------|---------------------------|----------------|
| A1 | Progress and settings | Edge localStorage: `qalam.settings.v1` (src/core/settings.ts:23), `qalam.course.v1` (src/course/progress.ts:16), `qalam.review.v1` (src/course/review.ts:13), `qalam.writingProfile.v1` (src/ai/profile.ts:27), `qalam.practice.v1` (src/ai/practice.ts:4) | Months of study history. Loss on update is the most likely real harm. |
| A2 | Claude API key | `qalam.claude.v1` in localStorage, plaintext JSON. It is kept when `remember` is true, the default (src/ai/claude.ts:34-36, 53-58). When remember is off, it is in sessionStorage as `qalam.claude.key`. | Billable credential. It leaves the device only to `https://api.anthropic.com/v1/messages` (src/ai/claude.ts:25, 141). |
| A3 | Qalam.html | `dist/index.html` in the repo, and `%LOCALAPPDATA%\Qalam\Qalam.html` after install | The code that can read A1 and A2. |
| A4 | Installer exes | Release assets `Qalam-Setup-x64.exe` and `Qalam-Setup-arm64.exe` (R-11), saved to Cal's Downloads folder | They run with all of Cal's user rights. |
| A5 | Release channel | Private repo `clearmindsupply/qalam`: tags, release assets, GITHUB_TOKEN, and Cal's GitHub session in Edge | Decides what Cal installs. |
| A6 | Toolchain | Node from `.nvmrc` (`22`, not exact), `package-lock.json`, Go 1.24.7 at /usr/local/go, MinGW-w64 GCC 13-win32 with windres, llvm-rc and llvm-cvtres | Decides whether a build can be reproduced. |
| A7 | Content IP posture | `src/course/*.ts` and vocab files | R-03 and R-13 require original content only. |

### Trust boundaries

- **TB1. Build host to artifacts.** The host is trusted to build. Its output must still be reproducible, so that no single host has to be trusted.
- **TB2. GitHub to Cal.** The repo, Actions and release storage, through to Cal's download in Edge while signed in (R-05).
- **TB3. Download to Windows.** Mark-of-the-Web, Edge download reputation, SmartScreen, Smart App Control and Defender all sit here.
- **TB4. Installer process to the file system.** The installer runs as Cal's user at medium integrity. It may write to `<LocalAppData>\Qalam`, the per-user Start menu Programs folder and the Desktop, and nowhere else. It may read exactly one file it does not own: Edge's `Local State`, read only (R-16 revised, IN-12). That file is written by Edge, so its contents are untrusted input (T-25).
- **TB5. Installer to Edge.** One process launch with the two arguments in IN-10. If Edge is missing, the fallback is one ShellExecuteW "open" of Qalam.html (R-15).
- **TB6. Qalam.html in Edge (a file:// page) to storage and the network.** The only network destination is api.anthropic.com. The app reaches it only when Cal taps Check in Free write or runs the connection test in Settings (src/screens/Settings.tsx:28, src/ai/claude.ts:164).
- **TB7. Content seats to repo.** Public descriptions of Al-Kitaab go in. Original text comes out.

Out of scope:
- Malware already running as Cal. It can read the Edge profile directly.
- A physical attacker with an unlocked device.

In scope:
- A tampered or mismatched download.
- An installer bug that damages files or loses progress.
- A DLL planted in Downloads.
- An overprivileged release workflow.
- A key leaking into an asset.
- Copied textbook text.

## 02 / Threats with severity and concrete fix each

| ID | Threat | Sev | Fix | Req |
|----|--------|-----|-----|-----|
| T-01 | Progress is lost on install or update. Four causes are possible. The installer touches Edge data. The shortcut opens a different profile: with no `--profile-directory`, Edge opens the last-used profile (R-16). An incognito, guest or `--user-data-dir` flag is added. Or the file path changes while Edge keys file:// storage by path. | High | Freeze the path and name `%LOCALAPPDATA%\Qalam\Qalam.html`. Pin the profile Edge last used at install time, read from Local State (R-16 revised). Pin Default when that value is missing or invalid (IN-21). Add no other profile flag. The installer writes no Edge data, and its only read is the one in IN-12. Run S-1 once. Save my progress (R-10) is the backstop. | IN-05, IN-10, IN-12, IN-21, S-1 |
| T-02 | A tampered or wrong exe is downloaded and runs with full user rights, through account compromise or a wrong upload. | High | The release notes carry the commit SHA and the sha256 of every asset. Cal checks the hash with `Get-FileHash` before running. IV&V rebuilds from the tag and must match. | REL-02, REL-03, DOC-02 |
| T-03 | The embedded HTML differs from the released Qalam.html, or from what CI checked at the tag. | Medium | The exe embeds the Qalam.html asset. That asset is byte-identical to `dist/index.html` at the tag (R-09). Under Wine, the sha256 of the written file, of the asset, and of `git show <tag>:dist/index.html` must all match. | IN-09, REL-03 |
| T-04 | The installer writes outside its folder. Causes: a junction or symlink planted at `<LocalAppData>\Qalam` or `Qalam.html`, an odd `LOCALAPPDATA` value, or a path built from input. | Medium | Resolve folders with SHGetKnownFolderPath. Use constant names. Refuse junctions and symlinks. Write a temp file, then rename it. Never delete or recurse. | IN-05 to IN-08 |
| T-05 | DLL planting. The exe runs from Downloads, where a dropped DLL with a system name could load first. That includes dependent DLLs, which are searched by module name even when the first DLL was loaded by full path, and the application folder comes before the system folder (Microsoft, "Dynamic-link library search order"; IV&V F2). | Medium | Go path: the first statement in main calls `SetDefaultDllDirectories(0x00000800)` (LOAD_LIBRARY_SEARCH_SYSTEM32) through `syscall.NewLazyDLL("kernel32.dll")`, and the exe exits nonzero if that fails. Bare DLL names are allowed only for Go's registered system DLLs. ole32, user32 and every other DLL load with LOAD_LIBRARY_SEARCH_SYSTEM32 or by an absolute System32 path. C path: the same first call. | IN-01, IN-14 |
| T-06 | Command or argument injection when launching Edge or making shortcuts. Risky inputs are spaces, quotes, `%`, `#` or non-ASCII characters in the profile path, or a concatenated command handed to a shell. | Medium | No shell process at all. Start msedge.exe directly through `os/exec`, which escapes each argument. Use ShellExecuteW only for the R-15 fallback, with the file path as `lpFile` and no parameters. Percent-encode the file URL. Test with a user name that has a space and non-ASCII characters. | IN-10, IN-11 |
| T-07 | The API key may be readable by other local pages. Chromium has kept one localStorage bucket for file:// pages, so any HTML file Cal opens from disk in the same Edge profile might read `qalam.claude.v1`. This is not confirmed from a primary source (see 07). The key is also stored as plaintext in the Edge profile on disk. | Medium | Accepted under R-11 (AR-1). The README states the exposure and how to turn off Remember the key (DOC-08). The key keeps its spend limit and expiry (README step 1). The installer adds no flag that widens file access. | IN-10, S-1, DOC-08 |
| T-08 | Script injection in the app sends the key or progress elsewhere. Today src/ has none of the sinks in the pattern below (IV&V grep, 2026-12-06), and Claude's output renders as React text. | Low | IV&V runs the sink grep in REL-06g on every feature and content PR, and the result must be empty. Copy the command from that code block, not from this table. A CSP meta tag is deferred (R-11, AR-4). | REL-06g |
| T-09 | The Claude key gets into a build, or a test calls the real API. Today `dist/index.html` holds only the placeholder `sk-ant-api…` (src/screens/Settings.tsx:45). Tests mock the API (tests/e2e/freewrite.spec.ts:4, 51). Neither src/ nor vite.config.ts uses `import.meta.env` or `process.env`. | High if it happened | Run a secret scan on every asset before upload. Never define `VITE_*` variables that hold secrets. Tests keep mocking the API. Neither CI nor Actions holds an Anthropic secret. | IN-13, REL-06f, REL-09 |
| T-10 | The release workflow is overprivileged or hijackable. Examples: tag-pinned actions that can be moved, `contents: write` on every job, `pull_request_target`, poisoned caches, and `${{ }}` interpolated into scripts. | Medium | Grant least privilege per job. Pin actions to full SHAs. Use no caches and no PR triggers. Pass inputs through `env`. | REL-06 |
| T-11 | The build cannot be reproduced. Sources of drift: Go build IDs, absolute paths, Go toolchain auto-download, and Node floating on `22`. | Medium | Qalam.html is the committed `dist/index.html`, with no stamp (R-09). Go builds use `-trimpath -buildvcs=false -ldflags "-buildid="` and `GOTOOLCHAIN=local`. Use an exact Node version for the CI rebuild. Build twice and compare. | IN-18, IN-19, REL-03, REL-05 |
| T-12 | A version stamp clashes with the committed-build check. If the page carried its own commit or a build time, the ci.yml check "Committed build matches the source" would fail. | Medium | Resolved by R-09. Release builds add nothing to the page. The Qalam.html asset is byte-identical to `dist/index.html` at the tag. The commit appears only in the release notes (REL-02). | REL-04 |
| T-13 | The install docs mislead. Examples: telling Cal to turn off SmartScreen, Defender or Smart App Control, to unblock without checking, or calling the exe "safe". | Medium | Follow the honest-wording rules. | DOC-01 to DOC-06 |
| T-14 | Smart App Control blocks the unsigned exe, with no way to bypass it for one app (Microsoft Smart App Control FAQ). | Medium | Qalam.html always ships as the fallback (R-11). The README gives the steps and does not push turning Smart App Control off. | DOC-04 |
| T-15 | Architecture mismatch. The Surface may be ARM64 (README.md:110 points Cal to the ARM64 Node build). | Low | Resolved by R-11. Ship `Qalam-Setup-x64.exe` and `Qalam-Setup-arm64.exe` from identical flags. Only x64 is Wine-tested; arm64 gets S and B checks. | IN-03, IN-19 |
| T-16 | Downgrade. Running an older exe puts older code over newer data. | Low | Accepted under R-11 (AR-2). The exe never touches data, and running the newer exe again restores the newer app. | IN-12 |
| T-17 | Needless UAC prompt. Windows installer detection can elevate a 32-bit exe named "Setup" that has no manifest. An over-the-shoulder admin run would then install into the admin's profile. | Low | Ship 64-bit builds only (amd64 and arm64), each with an embedded `asInvoker` manifest. | IN-03 |
| T-18 | The folder already exists, or `Qalam.html` is locked, read-only or a directory, and a partial write leaves a broken app. | Low | Write a temp file, then rename it atomically. On failure the old file stays intact, the error is clear, and the exit code is nonzero. | IN-08 |
| T-19 | Content IP: dialogues, readings, exercises, word lists, glosses or characters are reproduced from Al-Kitaab. | High | Apply the rule and IV&V method in section 05 (bound by R-13). | 05 |
| T-20 | Laundered copying through third-party copies of the books: Quizlet, Anki, Memrise or Cram decks, PDFs, handouts. | High | A source allowlist and denylist, a seat attestation, and an IV&V source audit. | P6, P7, M1 |
| T-21 | Affiliation confusion. Modules named for Al-Kitaab could look official. | Low | Add a not-affiliated line to the README, and use the books' names only to say the course follows their sequence. | DOC-07 |
| T-22 | The existing ci.yml pins actions by tag (`actions/checkout@v4`, `setup-node@v4`, `upload-artifact@v4`). | Low | Pin them to SHAs in a `chore/` PR. Dependabot's github-actions updates are already configured. Accepted until then (R-11, AR-8). | REL-07 |
| T-23 | A publishing token leaks from the build host if the PM publishes with `gh` locally. | Low | Prefer the workflow's GITHUB_TOKEN. Otherwise use a fine-grained token for this repo only, kept out of files and logs. | REL-08 |
| T-24 | Release integrity rests on Cal's GitHub account (R-05). | Medium | 2FA, plus hash checks. AR-9 went to Cal (R-11). | DOC-02 |
| T-25 | A Local State value gets injected into Edge's arguments. `profile.last_used` comes from a file Edge writes, and it flows into msedge.exe's argv and into both shortcuts. A malformed or planted value could do four kinds of harm. It could add flags (`Default --no-sandbox`). It could break out of quoting (`Profile 2" --inprivate`). It could point outside User Data (`..\x`). Or it could exhaust memory with a huge file. A long-held handle could also block Edge's own atomic write of Local State. Separately, the file holds other profile details, and the installer must not expose them. | Medium | The value must exactly match the pattern in IN-21's code block: `Default`, or `Profile` plus one space plus 1 to 4 ASCII digits with no leading zero. Anything else pins Default. Read with one bounded read capped at 4 MiB, then close the file at once. Decode only `profile.last_used`. Any read or parse error pins Default. Never log, show or store any other part of the file. Quote the token in the shortcut's argument string. Covered by test cases LS-01 to LS-20. | IN-10, IN-12, IN-21 |

## 03 / Installer requirements

Each item is testable by S, W, B, or D (IN-20).

"Known folder" means the path that `SHGetKnownFolderPath` returns for `FOLDERID_LocalAppData`, `FOLDERID_Programs` (the per-user Start menu Programs folder) or `FOLDERID_Desktop`. Never build the Desktop path from `%USERPROFILE%\Desktop`, because OneDrive folder backup moves the Desktop.

"Each exe" means `Qalam-Setup-x64.exe` and `Qalam-Setup-arm64.exe` (R-11). W items run on x64 only.

### Wine test harness (for every W item)

1. Use a fresh prefix: `export WINEPREFIX=$(mktemp -d)`, then `wineboot -i`, then `wineserver -w`.
2. In `$WINEPREFIX/drive_c/users/$USER/`, replace the shell-folder links (Desktop, Documents, Downloads, Music, Pictures, Videos, and the Start Menu path if linked) with real empty directories. Otherwise a Desktop `.lnk` can land in the host's `$HOME/Desktop`.
3. Run every Wine command with `WINEDLLOVERRIDES="winemenubuilder.exe=d;winebrowser.exe=d"`. This stops shortcuts being copied to the host as `.desktop` entries, and stops the R-15 fallback opening a host browser.
4. For the user-name test (IN-10), create the prefix as a host user whose name contains a space and a non-ASCII character. Alternatively, set `USERNAME` and the profile directory inside the prefix to such a name before `wineboot -i`.
5. The IN-11 stub `msedge.exe` writes its argv, one argument per line, to a Z: path outside the prefix, such as `Z:\tmp\edge-argv.txt`.
6. Before any file listing or `.reg` grep, run `wineserver -w`.
7. Take listings of `$WINEPREFIX/drive_c` with `find ... -type f -o -type l | sort`, and record the sha256 of each file. Diff the listings taken before and after.
8. Grep the registry in `$WINEPREFIX/*.reg`, not `~/.wine`.
9. Run the no-network check (IN-02) inside `unshare -rn`.
10. **Local State cases (IN-12, IN-21).** Before each case:
    - start from the same fresh prefix state;
    - put a stub `msedge.exe` in place;
    - write the case's content to `$WINEPREFIX/drive_c/users/<user>/AppData/Local/Microsoft/Edge/User Data/Local State`;
    - create one sibling file `User Data/Default/keep.txt`;
    - record the sha256 of both files and a listing of `User Data`.

    Run the exe with `--no-ui`, then run `wineserver -w`. Each case passes when all of these hold:
    - the exit code is 0;
    - the first line of the stub's argv log is exactly `--profile-directory=<expected>`;
    - `strings -el` on both `.lnk` files shows the same folder;
    - Local State, `keep.txt` and the `User Data` listing are all unchanged.

    The cases:

| Case | Local State content (JSON shown as written to disk) | Expected folder |
|------|------------------------------------------------------|-----------------|
| LS-01 | file missing (and `User Data` missing) | `Default` |
| LS-02 | empty file (0 bytes) | `Default` |
| LS-03 | `{` (invalid JSON) | `Default` |
| LS-04 | `{"profile":{}}` (key missing) | `Default` |
| LS-05 | `{"profile":{"last_used":2}}` (wrong type) | `Default` |
| LS-06 | `{"profile":{"last_used":"Profile 2"}}` | `Profile 2` |
| LS-07 | `{"profile":{"last_used":"Default"}}` | `Default` |
| LS-08 | `{"profile":{"last_used":"Profile 37"},"browser":{"x":1}}` (other keys present) | `Profile 37` |
| LS-09 | `{"profile":{"last_used":"..\\x"}}` | `Default` |
| LS-10 | `{"profile":{"last_used":"Default --no-sandbox"}}` | `Default` |
| LS-11 | `{"profile":{"last_used":"Profile 2\" --inprivate"}}` | `Default` |
| LS-12 | `{"profile":{"last_used":"Profile 0"}}` | `Default` |
| LS-13 | `{"profile":{"last_used":"Profile 12345"}}` | `Default` |
| LS-14 | `{"profile":{"last_used":"profile 2"}}` (case) | `Default` |
| LS-15 | `{"profile":{"last_used":" Profile 2"}}` and, separately, `"Profile 2\n"` | `Default` |
| LS-16 | `{"profile":{"last_used":"Profile ٢"}}` (Arabic-Indic digit) | `Default` |
| LS-17 | `{"profile":{"last_used":"Default\u0000x"}}` | `Default` |
| LS-18 | `{"profile":{"last_used":"Guest Profile"}}` | `Default` |
| LS-19 | LS-06 content padded with spaces to 5 MiB | `Default` |
| LS-20 | `Local State` is a directory, not a file | `Default` |

### Requirements

- **IN-01 Toolchain.**
  - Go 1.24.7, standard library only: `go list -m all` prints only the main module.
  - `CGO_ENABLED=0`.
  - Manifest resource objects:
    - x64: `tools/windows/rsrc_windows_amd64.syso`, from `x86_64-w64-mingw32-windres`.
    - arm64: `tools/windows/rsrc_windows_arm64.syso`, from `llvm-rc` then `llvm-cvtres /machine:ARM64 /TIMESTAMP:0`.
    - The `_windows_<arch>` suffix is required. Without it, Go links both objects into both builds, and both fail (IV&V G4: "too many .rsrc sections" on amd64, "unknown ARM64 relocation type 3" on arm64).
    - `/TIMESTAMP:0` is required because llvm-cvtres otherwise writes the current time into the object.
    - All of these tools are on the build host.
  - If the PM rules for C instead:
    - link only kernel32, user32, shell32, ole32 and uuid;
    - make the IN-14 first call;
    - build with `-Wl,--no-insert-timestamp` and `-ffile-prefix-map`.

  (S)
- **IN-02 No network.**
  - `GOOS=windows GOARCH=amd64 go list -deps ./tools/windows/...` and the same with `GOARCH=arm64` contain none of `net`, `net/http`, `crypto/tls`, `net/rpc` or `net/smtp`. `net/url` is allowed, because it only parses.
  - The installer source has no `http://` or `https://` literal except the manifest's schema URNs.
  - The x64 exe completes a W run inside `unshare -rn`.

  (S, W)
- **IN-03 No elevation, 64-bit only.**
  - Each exe embeds a manifest with `requestedExecutionLevel level="asInvoker" uiAccess="false"`: `strings <exe> | grep -c asInvoker` prints 1 or more.
  - The source has no `runas` verb.
  - The PE header Machine field is 0x8664 for the x64 exe and 0xAA64 for the arm64 exe. Read it with `od -An -tx2 -j $(( $(od -An -tu4 -j60 -N4 <exe>) + 4 )) -N2 <exe>`. The MinGW objdump on the host does not list aarch64.

  (S)
- **IN-04 No registry writes.**
  - The source calls no RegCreateKey, RegSetValue or RegDeleteKey, and no other registry write.
  - It may read the App Paths key `Software\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe` with RegOpenKeyEx and RegQueryValueEx, HKLM first, then HKCU, to find Edge (R-41, RT-07). A per-user key cannot override a machine-wide Edge.
  - After a W run, `grep -il qalam $WINEPREFIX/*.reg` prints nothing.

  (S, W)
- **IN-05 Fixed targets only.** The exe creates or replaces exactly these paths:
  1. `<LocalAppData>\Qalam\` (only the leaf folder, and only if it is missing)
  2. `<LocalAppData>\Qalam\Qalam.html`
  3. `<LocalAppData>\Qalam\Qalam.html.tmp-<suffix>` (its own temp file, renamed or removed before exit)
  4. `<Programs>\Qalam.lnk`
  5. `<Desktop>\Qalam.lnk`

  All names are constants in source. The one exception is the suffix in item 3: 16 characters from `crypto/rand`, limited to `[0-9a-f]`. No path comes from argv, environment variables or the payload. Every known-folder result must be absolute, have a drive or UNC volume, and contain no `..` element after `filepath.Clean`; otherwise the exe exits nonzero without writing. Under the harness, the before/after diff of `drive_c` shows only items 1, 2, 4 and 5. (S, W)
- **IN-06 No deletion outside its own temp file.**
  - The only `os.Remove` call targets item 3.
  - There is no `RemoveAll` and no directory walk.
  - A sentinel `keep.txt` placed in `<LocalAppData>\Qalam` before a W run has the same sha256 after it.

  (S, W)
- **IN-07 Reparse point and type safety.** Before writing, the exe checks each target path with `syscall.FindFirstFile`. That reports the attributes, and when `FILE_ATTRIBUTE_REPARSE_POINT` is set, the reparse tag in `Win32finddata.Reserved0`.
  - For `<LocalAppData>\Qalam` and `Qalam.html`, any reparse point is refused.
  - For the two `.lnk` paths, refuse only tags `IO_REPARSE_TAG_SYMLINK` (0xA000000C) and `IO_REPARSE_TAG_MOUNT_POINT` (0xA0000003). OneDrive cloud placeholders on a backed-up Desktop carry other tags and must not block an update. INFRA confirms this on the Surface; IV&V raised it as unverified.
  - A directory at `Qalam.html` or at either `.lnk` path is refused.
  - On refusal, the exe writes nothing to that path, names it, and exits nonzero.
  - Since Go 1.23, `os.ModeSymlink` alone does not catch junctions, so it is not enough.

  (S; W where the Wine version maps symlinks to reparse points)
- **IN-08 Existing folder and atomic replace.**
  - An existing normal folder is reused.
  - A missing folder is created as one level, with the inherited ACL.
  - `Qalam.html` is written in this order:
    1. Exclusive create of item 3 (`O_CREATE|O_EXCL`).
    2. Write all bytes.
    3. `Sync`.
    4. `Close`.
    5. `os.Rename` over `Qalam.html`.
  - On any failure, the exe removes only item 3, leaves the old `Qalam.html` byte-identical, and exits nonzero.
  - Under the harness:
    - a second run with a different payload replaces the file;
    - a run with `Qalam.html` set read-only either replaces it or fails, and in both cases leaves no partial file.

  (S, W)
- **IN-09 Byte identity.**
  - The payload is embedded with `//go:embed` from the Qalam.html asset.
  - These three values are equal:
    - the sha256 of `Qalam.html` written in a W run;
    - the sha256 of the `Qalam.html` release asset;
    - `git show <tag>:dist/index.html | sha256sum`.

  (W, B)
- **IN-10 Shortcuts.**
  - **Names and target.** Both shortcuts are named `Qalam.lnk` and target the absolute path of msedge.exe.
  - **Arguments.** Exactly two tokens, in this order: `--profile-directory=<folder>` and `--app=<fileURL>`. `<folder>` is the value IN-21 returns (R-16 revised). In the shortcut's single argument string, always wrap the first token in double quotes: `"--profile-directory=<folder>" --app=<fileURL>`. The validated folder can hold a space but never a quote or a backslash, so this quoting is always correct.
  - **File URL.** `<fileURL>` is `file:///` plus the path with backslashes turned into slashes. Every byte outside the RFC 3986 unreserved characters, `/` and `:` is percent-encoded: space, `#`, `%` and non-ASCII characters (as UTF-8). For the harness user name in step 4, the result must equal `[System.Uri]::new($path).AbsoluteUri` as used in `Open Qalam.cmd`. PowerShell is not on the host, so IV&V checks this one value on the Surface or accepts it as unverified.
  - **Working folder and icon.** The working folder is `<LocalAppData>\Qalam`. The icon is msedge.exe index 0, or none; never a UNC or remote path.
  - **Forbidden flags.** None of these may appear in the arguments: `--user-data-dir`, `--inprivate`, `--guest`, `--allow-file-access-from-files`, `--disable-web-security`, `--remote-debugging-port`, `--remote-debugging-pipe`, `--no-sandbox`, `--load-extension`, `--disable-features`, `--enable-features`. The only `--profile-directory` value allowed is one that IN-21 returns.
  - **How they are written.** Create the shortcuts with IShellLinkW and IPersistFile, using ole32 and shell32 loaded per IN-14, or write them byte for byte per MS-SHLLINK.
  - **Re-runs.** A re-run overwrites only these two files.
  - **Check.** `strings -el Qalam.lnk` shows the target and the two arguments.

  (S, W)
- **IN-11 Launch.**
  - **Normal path.** After a successful write, the exe starts msedge.exe directly with `os/exec`, using the IN-10 arguments, and does not wait.
  - **No shell programs.** The source has no reference to `cmd.exe`, `powershell`, `pwsh`, `wscript`, `cscript`, `mshta`, `rundll32` or `explorer.exe`.
  - **Finding Edge.** Look it up in App Paths (IN-04, HKLM then HKCU), then try `%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe`, then the same path under `%ProgramFiles%`. The result must be an absolute path to an existing file.
  - **Edge missing (R-15).**
    - The exe writes `Qalam.html` and skips the shortcuts.
    - It opens the file once with `ShellExecuteW(NULL, "open", <absolute path of Qalam.html>, NULL, <folder>, SW_SHOWNORMAL)`, then exits with code 3.
    - If ShellExecuteW returns 32 or less, the exe still exits 3. When a message is shown, it names the full path of Qalam.html so Cal can open it by hand.
    - When Edge is missing, the exe does not read Local State.
  - **`--no-launch`.** Skips both the Edge launch and the fallback open. The exit code is still 0 with Edge present and 3 with Edge missing.
  - **W check, Edge present.** A stub `msedge.exe` at the Program Files path logs exactly two lines, equal to the IN-10 arguments.
  - **W check, Edge missing.** With no stub, the exit code is 3, `Qalam.html` exists and no `.lnk` exists. This holds whether or not the disabled winebrowser makes ShellExecuteW fail.

  (S, W)
- **IN-12 Storage untouched, with one read (R-16 revised).**
  - **The one file it reads.** Under Edge's data the exe reads exactly one file: `<LocalAppData>\Microsoft\Edge\User Data\Local State`. `<LocalAppData>` comes from SHGetKnownFolderPath, never from the environment.
  - **How it reads.** Open read only with `os.Open`, read at most 4 MiB + 1 byte through `io.LimitReader`, and close the file before any other step. The bounded read is the size check, so there is no separate stat, and no race between a stat and the read. Do not hold the handle: Go opens files without FILE_SHARE_DELETE (src/syscall/syscall_windows.go:374), so a held handle can block Edge's atomic rewrite of Local State.
  - **Size cap.** If more than 4 MiB comes back, discard it and pin Default.
  - **Nothing else under Edge's data.** The exe never writes, creates, renames, deletes, locks, lists, stats or opens any other path under `<LocalAppData>\Microsoft\Edge`. That includes checking whether the chosen profile folder exists, any other browser data, and the Local State directory entry.
  - **Privacy.** No part of the file other than the validated folder name is logged, shown, stored or passed on. The success message may name the folder.
  - **Strings.** The source and binaries may contain `User Data` and `Local State`. They must not contain `Local Storage`, `leveldb`, `Preferences`, `Cookies`, `Login Data`, `History` or `Web Data`. The match is case-sensitive. A hit in the binary that traces to Go runtime text rather than installer source is recorded and reviewed. A hit in the installer source always fails.
  - **Frozen path.** The install path and file name are frozen as of v0.2.0. Changing either needs a Ruling and a migration plan.
  - **Checks.**
    - S: grep the source for every path literal and every `os.` or `syscall.` call that touches a file under `Microsoft\Edge`; there must be exactly one, the `os.Open` above. Then grep the strings of both exes.
    - W: harness step 10. Local State, `keep.txt` and the `User Data` listing are unchanged in every case.

  (S, W)
- **IN-13 No secrets.**
  - For each exe and the payload, `! grep -aqE 'sk-ant-[A-Za-z0-9]+-[A-Za-z0-9_-]{20,}' <file>` exits 0. Equivalently, `grep -aEc` with the same pattern prints `0`. Note that grep exits 1 when there is no match, so check the printed count, not the exit status.
  - The pattern skips the Settings placeholder `sk-ant-api…`.
  - The exe asks for no key, reads no key and sets no environment variables.

  (S)
- **IN-14 DLL loading.**
  - (a) The first statement in `main` is the `SetDefaultDllDirectories(0x00000800)` call from T-05, made through `syscall.NewLazyDLL("kernel32.dll")`. A failed call exits nonzero before anything is written.
  - (b) A bare DLL name in `NewLazyDLL` or `LoadDLL` is allowed only for the names Go registers as system DLLs, which load from System32 only (/usr/local/go/src/syscall/dll_windows.go:72): advapi32, bcryptprimitives, crypt32, dnsapi, iphlpapi, kernel32, mswsock, netapi32, ntdll, psapi, secur32, shell32, userenv, ws2_32.
  - (c) ole32.dll, user32.dll and every other DLL load through `LoadLibraryExW` with LOAD_LIBRARY_SEARCH_SYSTEM32 (0x00000800), or by an absolute path built from `GetSystemDirectoryW`.
  - Check:
    - The call in (a) is the first statement of `main`.
    - Every `NewLazyDLL`, `LoadDLL` or `LoadLibraryExW` argument is either a name from (b) or absolute.
    - The installer package has no `init()` function.
    - There is no package-level `LoadDLL`, `MustLoadDLL`, `LoadLibrary` or `.Load()`/`.Find()` call. Go runs package-level initializers and `init()` before `main`. A package-level `NewLazyDLL` is fine, because it loads nothing until first use.

  (S)
- **IN-15 Arguments.**
  - Allowed flags: `--quiet` and `--no-ui` (R-15), and `--no-launch` for tests.
  - A flag may only skip steps. No flag may change a path, a URL or the Edge arguments.
  - All other arguments are ignored.

  (S)
- **IN-16 Honest output (R-15).**
  - The exe uses the Windows GUI subsystem.
  - **Success.** One short message box names where Qalam went and says that the shortcuts were made. `--quiet` and `--no-ui` both suppress it.
  - **Failure.** One message box names what failed and the path, and the exe exits nonzero. `--no-ui` suppresses it.
  - **Edge missing.** The message says the file was opened in the default browser and no shortcuts were made. The exit code is 3.
  - No progress theater and no claims about safety.
  - W runs use `--no-ui`.

  (S, W)
- **IN-17 One payload.** Exactly one embedded file. The exe extracts nothing else and writes no logs. (S)
- **IN-18 Reproducible.**
  - For each exe, two runs of `npm run build:windows` from the same commit, in two different absolute directories at different times, give the same sha256.
  - Reproducibility is judged on the exes. The `.syso` objects are inputs: they are generated per IN-01 (`/TIMESTAMP:0` for llvm-cvtres), and their hashes are not a pass condition.
  - If an object cannot be made deterministic, commit it next to its `.rc` with its sha256 in a comment, and regenerate it only on purpose.

  (B)
- **IN-19 Build command.** `npm run build:windows` does the following, in order:
  1. `npm ci && npm run build`, then `git diff --quiet -- dist/` must pass (R-09).
  2. Copy `dist/index.html` to a gitignored payload path as `Qalam.html`.
  3. For each `GOARCH` in `amd64` and `arm64`, with identical flags:
     `GOTOOLCHAIN=local CGO_ENABLED=0 GOOS=windows GOARCH=<arch> go build -trimpath -buildvcs=false -ldflags "-s -w -buildid= -H windowsgui" -o <out>/Qalam-Setup-<x64|arm64>.exe ./tools/windows`
  4. Print the sha256 of all three outputs.

  The script fails unless `go version` prints `go1.24.7`. (S, B)
- **IN-20 Removal is documented.** The README lists what to delete to uninstall: the folder and the two shortcuts. It also says that progress lives in Edge, not in the folder. (D)
- **IN-21 Profile value validation (R-16 revised, T-25).**
  - **Where the code lives.** Parsing and validation live in a package with no OS-specific code, `tools/windows/internal/edgeprofile`. It exposes one function: given the bytes from IN-12 (or a read error), it returns the folder.
  - **The rules, in order:**
    1. A read error, a missing file, or more than 4 MiB: return `Default`.
    2. Decode only the keys `profile` and `last_used`, matched by exact name as Chromium does (R-41, RT-08); Go's case-insensitive field matching is not used. Any decode error, including a wrong type: return `Default`.
    3. If the value fully matches the pattern below, return it unchanged.
    4. Otherwise return `Default`.

    ```
    ^(Default|Profile [1-9][0-9]{0,3})$
    ```

  - **The pattern.** Compile it with Go's `regexp`. Without the `m` flag, Go's `$` matches only at the end of the text, so a trailing newline fails. `[0-9]` is ASCII only. The result can only be `Default` or `Profile` plus one space plus 1 to 4 digits, so it cannot hold a quote, a backslash, a slash, `..`, `-`, a leading or trailing space, NUL, or a non-ASCII character.
  - **Nothing else changes the value.** No trimming, case folding or unescaping happens before the match.
  - **Unit tests.** A table test `edgeprofile_test.go` covers cases LS-02 to LS-19 from harness step 10, as bytes. It runs on Linux with `go test ./tools/windows/internal/edgeprofile`.
  - **Checks.**
    - S: the package exists. The pattern string appears once in source, byte for byte as above. `go test` passes. The only caller passes the result straight into the IN-10 arguments.
    - W: harness step 10, cases LS-01 to LS-20, run on the x64 exe.

  (S, W)

### Surface check (Cal, once, before updates are called safe)

S-1 cannot run under Wine, because Wine has no Edge.

1. Open the app the current way (`Open Qalam.cmd`) and confirm that progress exists: at least one finished part.
2. Run the installer. Confirm the same progress shows in the installed app.
3. Save a scratch `probe.html` in another folder containing `<script>document.title=String(Object.keys(localStorage).filter(k=>k.startsWith('qalam.')).length)</script>`. Open it in the same Edge profile. The probe reads key names only, never a stored value.
4. Read the result:
   - A title above `0` confirms the shared file:// bucket behind T-07.
   - A title of `0` means storage is keyed by path, so from then on use only the installed path.
5. If progress did not carry over in step 2, stop. Do not delete the old copy. Move the progress with Save my progress export and import in Settings (R-10).

## 04 / Release and CI requirements

- **REL-01 Tag and target.**
  - Create an annotated tag `v0.2.0-test.1` on the exact `feat/full-course` commit that IV&V passed (R-05).
  - Publish it as a pre-release, not latest: `gh release create v0.2.0-test.1 --prerelease --verify-tag`.
  - Assets: `Qalam-Setup-x64.exe`, `Qalam-Setup-arm64.exe` and `Qalam.html` (R-11).
  - Only a pre-release may come from a branch other than `main`.
- **REL-02 Release notes.** The notes carry:
  - the full commit SHA and the tag (R-09: this is where version maps to commit);
  - the sha256 of each asset, by name;
  - toolchain versions (Go, Node, npm, OS image);
  - the exact build command;
  - the line "Unsigned. Windows will warn before running it.";
  - a verify step: `Get-FileHash .\Qalam-Setup-arm64.exe -Algorithm SHA256` (or the x64 name), compared with the value above.
- **REL-03 Rebuild match.**
  - IV&V rebuilds from the tag in a fresh clone and gets the same sha256 for every asset.
  - The sha256 of the Qalam.html asset equals `git show <tag>:dist/index.html | sha256sum`.
  - A mismatch blocks the release unless the PM rules otherwise.
- **REL-04 No stamp in the page (R-09).**
  - Release builds add nothing to the page. The Qalam.html asset is byte-identical to `dist/index.html` at the tag.
  - The commit appears only in the release notes (REL-02).
  - Settings shows the package version and the source fingerprint from R-09. Both are reproducible.
- **REL-05 Toolchain pins.**
  - Go exactly 1.24.7, with `GOTOOLCHAIN=local`.
  - An exact Node patch version for release builds, recorded in the notes, because `.nvmrc` says only `22`.
  - `npm ci` from the lockfile, never `npm install`.
- **REL-06 Release workflow.** These apply if `.github/workflows/release.yml` is added.
  - a. Trigger on `workflow_dispatch` with a tag input, or on `push` of tags `v*`. Never on `pull_request` or `pull_request_target`.
  - b. Set top-level `permissions: {}`. The build job gets `contents: read`. A separate publish job (`needs: build`) is the only job with `contents: write`.
  - c. Pin every `uses:` to a full 40-character SHA, with a `# vX.Y.Z` comment.
  - d. `actions/checkout` uses `persist-credentials: false` and checks out the tag.
  - e. No caches: no `cache: npm` and no `actions/cache`. Use `actions/setup-go` with `go-version: '1.24.7'` and `cache: false`.
  - f. No repository secrets. Only GITHUB_TOKEN, and only in the publish job. There is no Anthropic key in Actions.
  - g. The build job runs three things in order:
    1. The ci.yml checks.
    2. The sink grep below, which T-08 points to. It passes when this command exits 0, meaning nothing matched. The pattern uses plain `|` separators. Do not copy it from a Markdown table, because `\|` is a literal pipe in GNU grep `-E` (IV&V G3).

       ```
       ! grep -rnE 'dangerouslySetInnerHTML|innerHTML|outerHTML|insertAdjacentHTML|document\.write|srcdoc|createContextualFragment|eval\(|new Function' src/
       ```

    3. IN-19.

    It then uploads the assets as an artifact and writes their sha256 values to its job output.
  - h. The publish job downloads the artifact and checks each sha256 against the build job's output. It then runs REL-09, then `gh release create` with the REL-02 notes.
  - i. Do not put `github.event.*` values or inputs straight into `run:` with `${{ }}`. Pass them through `env:`. The tag input must match `^v[0-9]+\.[0-9]+\.[0-9]+(-test\.[0-9]+)?$`.
  - j. Set `concurrency: release-<tag>` with `cancel-in-progress: false`.
- **REL-07 ci.yml hygiene.** Pin its three actions to SHAs in a `chore/` PR. This does not block the release (R-11, AR-8).
- **REL-08 Local publish alternative.** If the PM publishes from the build host:
  - use a clean clone of the tag (`git status --porcelain` empty);
  - use the REL-05 pins;
  - use a fine-grained token for this repo only, with Contents read and write;
  - keep the token out of files, echoed commands and the repo.
- **REL-09 Secret scan.** Before upload, for each asset by name (`Qalam.html`, `Qalam-Setup-x64.exe`, `Qalam-Setup-arm64.exe`), `! grep -aqE 'sk-ant-[A-Za-z0-9]+-[A-Za-z0-9_-]{20,}' <file>` exits 0.

### Docs (README "Install on Windows"), checked by IV&V reading the README

- **DOC-01 Unsigned build warnings.**
  - Say plainly that the exes are unsigned.
  - For unsigned apps, Microsoft's SmartScreen reputation page lists the warning "Windows protected your PC". The user has to choose "Run anyway" before the app runs (learn.microsoft.com/windows/apps/package-and-deploy/smartscreen-reputation).
  - "More info", the link that reveals Run anyway, and Edge's "not commonly downloaded" warning are expected wording. Neither has been confirmed on a Windows machine.
  - Describe these warnings as expected for an unsigned personal build, not as errors to get around.
- **DOC-02 Hash check.** Before Run anyway, check the hash against the release notes with `Get-FileHash`. If it differs, delete the file and do not run it.
- **DOC-03 No bypass advice.** Do not tell the reader to turn off SmartScreen, Defender or Smart App Control. Do not make `Unblock-File` or Properties > Unblock a routine step.
- **DOC-04 Smart App Control fallback.** If Smart App Control is on, it blocks unsigned apps and has no per-app override. The fallback:
  1. Download `Qalam.html` from the same release.
  2. Check its hash.
  3. Save it as `%LOCALAPPDATA%\Qalam\Qalam.html`.
  4. Open it in Edge.
  5. Make a shortcut by hand.
     - Find the profile folder: in the Edge window that holds Qalam progress, open edge://version and take the last folder of "Profile path" (for example `Default` or `Profile 2`).
     - Target: msedge.exe.
     - Arguments: `"--profile-directory=<that folder>" --app=` plus the file URL.
- **DOC-05 What the installer does.** State:
  - what it does and the exact paths;
  - that it needs no admin rights and no internet;
  - which exe to pick (arm64 for an ARM Surface, x64 otherwise) and how to check (Settings > System > About > System type);
  - how to uninstall;
  - that progress is kept in Edge, survives updates and deleting the folder, and does not survive clearing Edge site data;
  - that Save my progress (R-10) makes a backup.
- **DOC-06 Verifiable claims only.** Do not say "safe" or "virus-free". Claim only what can be checked: this file's hash matches the release built from commit X.
- **DOC-07 Not affiliated.** Add the line "Qalam is not affiliated with or endorsed by Georgetown University Press or the authors of Al-Kitaab." Keep the existing no-copy line (README.md:28).
- **DOC-08 Key exposure (R-11, AR-1).** State that other HTML files opened from disk in the same Edge profile may be able to read the saved key, and how to turn off Remember the key.
- **DOC-09 Profile pin (R-16 revised).** Explain four things:
  - The shortcuts open the Edge profile that Edge last used when the installer ran, or Default if that cannot be read.
  - Run the installer right after using Qalam in the normal Edge window.
  - How to check: before installing, open edge://version in the Edge window that holds Qalam progress and note the last folder of "Profile path". After installing, the shortcut's Target shows the same folder.
  - If it does not match, edit the shortcut's `--profile-directory` value to that folder.

## 05 / Content IP rule and IV&V check method

R-13 binds every content seat to this rule.

### Rule for content seats

The rule applies to every line added or changed in `src/course/` and the vocab files.

"Al-Kitaab" here means every edition of Alif Baa and Parts One, Two and Three. It includes the books':
- audio and video scripts;
- companion website;
- workbooks;
- answer keys;
- teacher materials;
- the authentic texts reprinted in them.

**What seats may take (facts and ideas):**
- the number and order of units and chapters;
- each chapter's topic, in a few words of the seat's own;
- the names and order of grammar points;
- the level;
- the fact that a chapter teaches a common word.

**What seats may not take:**

- **P1 Text.**
  - No sentence, dialogue line, reading passage, listening script, exercise item or example sentence from the books, verbatim or lightly changed (names, numbers, or one or two words swapped).
  - This includes the authentic texts the books reprint:
    - Part Two news items (Wikipedia names Al-Jazeera and LBC as sources);
    - Part Three's prose, poems and short stories (Wikipedia names Yahya al-Tahir 'Abd Allah and Tayeb Salih).
  - Do not reproduce or retell them.
- **P2 Word lists.**
  - Do not open the book's chapter vocabulary list, or any copy of it, while choosing words.
  - For every key in a lesson's `words` list, `written(key)` (the text before any `|tag`, src/course/vocab.ts:407) must appear in that same lesson's own original text: its dialogue, reading or exercise sentences.
- **P3 Glosses.**
  - Write English meanings yourself, in Qalam's style in vocab.ts: short and lowercase, such as `exam` or `tomorrow`.
  - Do not copy a glossary entry, its notation, or a dictionary's gloss text.
  - A dictionary may be used to check a word the seat already chose.
- **P4 Characters and story.**
  - Do not use the books' recurring characters as speakers or as named characters (R-17).
  - Do not retell their stories or biographies.
  - Do not reuse their family names.
  - Use the table below. Qalam's own cast (Omar, Mona, Layla, Adam, Sami, Karim in src/course today) is fine, subject to the Tier B rule.
- **P5 Exercises and explanations.**
  - No exercise instructions, drill sequences or grammar explanations paraphrased from the books.
  - Use only Qalam's exercise kinds (`write`, `wordbank`, `match`, `build`, `intro`, `choose`), with Qalam's own wording and examples.
- **P6 Sources.**
  - Allowed:
    - publisher pages and publisher-posted introductions;
    - public tables of contents;
    - public syllabi and course descriptions that list chapter titles and grammar points;
    - reviews;
    - general Arabic references used to check a word.
  - Forbidden:
    - scans, PDFs or photos of the books;
    - Quizlet, Anki, Memrise or Cram decks;
    - any word list labeled with an Al-Kitaab chapter;
    - handouts or sites that reproduce the books' texts, scripts or answers.
- **P7 Record.**
  - Each content seat's report lists every URL consulted.
  - It states: "No book text, book word list, or third-party copy of either was open while writing."
- **P8 Stock phrases.**
  - Formulaic phrases are fine: greetings, أهلا وسهلا, كيف الحال, الحمد لله, إن شاء الله, days and numbers.
  - If the seat recognizes an original line of 5 or more words as matching a book line, it rewrites the line.

### P4 name table (from public descriptions only)

The Arabic column is the standard spelling of each published English name. The sources give no Arabic spellings, so none was copied from the books.

| Book | Name (English, with variants to search) | Arabic | Transliteration | Role in public descriptions | Tier |
|------|-----------------------------------------|--------|-----------------|------------------------------|------|
| Part One, Two, Three | Maha | مها | Mahā | Maha Abu El-ʿIla, a girl living in New York, and the lead of the formal and Egyptian storyline [S1][S2]. Continues in Part Two [S3] and in the Part Three videos [S4]. | A |
| Part One, Two, Three | Khalid, Khaled | خالد | Khālid | Maha's cousin, in the Egyptian storyline [S1][S2]. Continues in Part Two [S3] and Part Three [S4]. | A |
| Part One, Two | Nisreen, Nisrin, Nasreen, Nesreen | نسرين | Nisrīn | One of the leads of the Syrian (Levantine) storyline added in the third edition [S1][S2]. Continues in Part Two [S3]. | A |
| Part One, Two | Tariq, Tareq, Tarek | طارق | Ṭāriq | One of the leads of the Syrian storyline [S1][S2]. Continues in Part Two [S3]. | A |
| Part One, Two | Family name Abu El-ʿIla, Abu El-Ila, Abul-Ela, Abu al-Ala | أبو العلا | Abū l-ʿIlā | Maha and Khalid's family, and "their extended family" [S1] | A |
| Part One, Two | Family name al-Nuuri, Nouri, Nuri, Noori | النوري | an-Nūrī | Nisreen and Tariq's family, and "their extended family" [S1] | A |
| Part Two | Ghassan | غسان | Ghassān | One half of a young engaged Syrian couple, Ghassan and Muna [S3][S2] | A |
| Part Two | Ibrahim | إبراهيم | Ibrāhīm | One half of a young engaged Egyptian couple, Ibrahim and Muna [S3][S2] | B |
| Part Two | Muna, Mona (two characters) | منى | Munā | The other half of each engaged couple: Ibrahim and Muna, and Ghassan and Muna [S3][S2] | B |

- **Tier A.** Never a speaker and never a named character in any module (R-17).
- **Tier B (very common names).** A Tier B name fails only in one of these cases:
  - Ibrahim and Muna/Mona are both speakers in one module;
  - Muna/Mona is a speaker alongside Ghassan;
  - any dialogue writes Muna/Mona into an engagement story, with anyone (R-17).
- Qalam's existing Mona is a speaker with Omar in Part One (src/course/alkitaab1.ts:14, 113). She passes. She may continue in Part Two provided she is never paired with an Ibrahim or a Ghassan and never written into an engagement story (R-17).

Extended family members of the Part One families are not named in any public source found. The family-name rows cover them.

**Part Three has no recurring characters beyond Maha and Khalid.** Its readings are authentic texts by named authors (see P1). The publisher's Part Three video page says its ten videos "are a continuation of Maha and Khalid's story line" [S4]. No other recurring character appears in the public sources found.

Sources:
- [S1] Georgetown University Press, Al-Kitaab third edition "Introduction to the Third Edition for Students", publisher-posted PDF: press.georgetown.edu/files/materials/9781647121914_AK2-3e-IntroStudent.pdf. The fetched text introduces Part One. It names "Maha and Khalid Abu El-ʿIla and their extended family" and "Nisreen and Tariq al-Nuuri and their extended family".
- [S2] Wikipedia, "Al-Kitaab series": en.wikipedia.org/wiki/Al-Kitaab_series. Gives Maha's role and that Part Two introduces Ibrahim and Muna and Ghassan and Muna. Also gives the Part Two and Part Three authentic-text sources.
- [S3] Middle East Librarians Association, review of Al-Kitaab Part Two, third edition (2016): mela.us/2016/08/23/al-kitaab-fii-taallum-al-arabiyya-part-two-book-review/. Says Part Two continues Maha and Khalid, and Nasreen and Tariq, and introduces the two engaged couples.
- [S4] Georgetown University Press, Al-Kitaab Part Three companion site, videos page: alkitaabtextbook.com/part3/1e/videos/. Video titles include "mawDuu' Khalid wa Maha" and "'aziizatii Maha".

### Line test

The seat asks these questions of every line. Any "no" means rewrite.

1. Did I write this line myself, without copying or adapting it from the books or any copy of them?
2. Is it free of the books' characters (the table above), their stories, and their reprinted texts?
3. For a word entry: is the gloss my own wording, and does `written(key)` appear in this lesson's own text?

### IV&V check method

Run these per new or changed module, and record the results in the IV&V report.

- **M1 Source audit.**
  - Read each content seat's SOURCES list and its P7 statement.
  - A forbidden source class, or a missing statement, fails the module until the affected lessons are rewritten and the statement is given.
- **M2 Word-list tie (scripted).**
  - The lesson text is every `dialogue[].voc` plus every Arabic string in the lesson's parts.
  - Apply the M2 normalization to it and to `written(key)` for each `words` key:
    - strip U+064B to U+065F, U+0670 and U+0640 (harakat, shadda, sukun, dagger alif, tatweel);
    - map إ أ آ ٱ to ا;
    - leave ى, ة and ي as they are.
  - Report each key whose normalized `written(key)` is not a substring of the normalized lesson text.
  - Pass: zero misses, or each miss explained in a code comment next to the key.
- **M3 Name check (scripted).**
  - **Fields.** In each module file and its vocab file, search:
    - every `dialogue[].speaker`;
    - every `en` and `tr` field (Latin);
    - every `voc`, and every other Arabic string literal (Arabic).
    - Also lesson `title`, `titleAr` and `goal`.
  - **Latin search.**
    - Fold: NFD-decompose, strip combining marks (U+0300 to U+036F), and delete ʿ ʾ ' and `.
    - Then match case-insensitively, as whole words (`\b`), against every English variant in the table: `maha`, `khalid`, `khaled`, `nisreen`, `nisrin`, `nasreen`, `nesreen`, `tariq`, `tareq`, `tarek`, `ghassan`, `ibrahim`, `muna`, `mona`, `abu el-?ila`, `abul-?ela`, `abu al-?ala`, `nuuri`, `nouri`, `nuri`, `noori`.
  - **Arabic search.**
    - Apply the M2 normalization, then search for each Arabic name as a whole token, allowing one optional proclitic from و ف ب ل ك.
    - Token boundaries are any character outside U+0621 to U+064A.
    - Allow an optional trailing ا (accusative tanwin after stripping).
    - For النوري, also allow the لل form (للنوري).
    - Pattern for name N: `(^|[^\u0621-\u064A])[وفبلك]?N(ا)?(?=$|[^\u0621-\u064A])`.
    - Do not fold ى to ي. That would make منى match مني ("from me").
  - **Verdict per hit.**
    - A Tier A name in any field: FAIL. The only exception is a non-person use, such as a word that happens to contain the letters, and it must be recorded with the line.
    - A Tier B name: apply the Tier B rule.
  - **Baseline run, 2026-12-06, HEAD 9bf5ef8.**
    - In src/course/alkitaab1.ts, the Latin search finds 34 hits for `mona` and 1 hit for `muna` (the `tr` field "Munā" at line 113). All are Qalam's Mona, a speaker with Omar.
    - The Arabic search finds منى once (alkitaab1.ts:113, vowelled مُنى).
    - There are no Tier A hits.
    - A naive grep for مها matches inside رحمها (alkitaab1.ts:575 and 610, vocab.ts:316). The whole-token pattern does not.
- **M4 Exact-phrase web sample.**
  - Per module, take the 10 longest dialogue or reading lines, plus 5 random sentences of 5 or more words.
  - Search each one in quotes, unvowelled.
  - A hit on a page that ties the line to Al-Kitaab (book text, deck or handout) fails that line. Generic hits pass.
  - Record each query and its result.
- **M5 Gloss spot check.**
  - Check 30 word entries per module.
  - Glosses should be short and in vocab.ts style.
  - Notation that appears nowhere else in vocab.ts goes back to the seat as a question.
- **Verdict.**
  - A module passes IP when:
    - M1 is clean;
    - M2 has no unexplained misses;
    - M3 has no FAIL;
    - M4 has no tied hits.
  - Record PASS or FAIL per module, with counts.

## 06 / Accepted risks and their Rulings

| ID | Risk | Ruling | Residual |
|----|------|--------|----------|
| AR-1 | The API key is plaintext in localStorage, and may be readable by other file:// pages in the same Edge profile (T-07). | R-11: accepted. The README states it (DOC-08). | Key misuse, up to the spend limit. |
| AR-2 | Downgrade by running an older exe (T-16). | R-11: accepted. | An older app reads newer data until the newer exe is run again. |
| AR-3 | Only an amd64 exe ships (T-15). | R-11: overridden. x64 and arm64 both ship. | arm64 is not tested by a run before Cal's Surface run. |
| AR-4 | No CSP meta tag (T-08). | R-11: deferred. | A future injection bug could send the key out. The T-08 grep watches for this. |
| AR-5 | The exes are unsigned (code signing is out of scope in the Charter). | R-11: confirmed. Qalam.html always ships as the Smart App Control fallback. | Install friction. Cal relies on hash checks. |
| AR-6 | No signed provenance attestation. Whether the plan supports this for private repos was not verified. | R-11: accepted. | Provenance rests on the REL-02 hashes and the REL-03 rebuild. |
| AR-7 | IV&V cannot compare content against the books themselves, and must not add a copy to the repo. | R-11: accepted, with checks M1 to M4. Get counsel before any public release. | A copied line with no web footprint could slip through. |
| AR-8 | ci.yml is pinned by tag until a `chore/` PR (T-22). | R-11: accepted. | A moved tag could run other code in CI, with a read-only token. |
| AR-9 | Release trust depends on Cal's GitHub account (T-24). | R-11: sent to Cal to confirm 2FA. | Account takeover could replace both the assets and the notes. |
| AR-10 | Rulings R-15 and R-16 (revised) deviate from the v1 baseline. R-15 adds a success dialog and a default-browser fallback. R-16 adds a profile pin taken from Edge's Local State, which means one read-only file access under Edge's data. | Already ruled. Recorded here for the audit trail. Controlled by IN-12, IN-21 and T-25. | Three residual risks. If Edge last used a different profile at install time, the shortcut opens that profile without Cal's progress until he edits it (DOC-09). The `profile.last_used` key name is Chromium's and is not confirmed on the Surface. If the key moves, every install pins Default. R-10 export is the backstop. |

## 07 / Limits

- **file:// storage keying.** Chromium's file:// storage keying is not confirmed from a primary source. The 2015 blink-dev thread "Treat file:// URLS as having unique origin" asks what happens to localStorage and gets no answer. S-1 settles it on the Surface.
- **Missing tools.** Wine, osslsigncode, PowerShell and .NET are not on the build host. W items need Wine installed. The IN-10 AbsoluteUri equality was not observed.
- **Microsoft wording.** "Windows protected your PC" and "Run anyway" come from Microsoft's SmartScreen reputation page. "More info" and Edge's download warning text are expected wording that has not been confirmed on a Windows machine. The Smart App Control no-override statement comes from Microsoft's Smart App Control FAQ.
- **Unverified Windows behavior.**
  - Whether SetDefaultDllDirectories works under the Wine version IV&V installs was not checked. If it fails there, the W run fails by design (IN-14a).
  - Whether OneDrive placeholders on the Desktop use reparse tags other than symlink and mount point is stated, not tested. INFRA confirms on the Surface (IN-07).
  - The installer-detection claim (T-17) is from knowledge, not a fetched source.
  - The Local State key `profile.last_used` is Chromium's `prefs::kProfileLastUsed`. That is stated from knowledge and has not been checked against Edge on the Surface. If it is wrong, every install pins Default (AR-10).
  - Whether ShellExecuteW fails under Wine with winebrowser disabled is not known. IN-11 makes the exit code 3 either way.
- **Validator probe.** IN-21's pattern and decode rules were checked by a Go 1.24.7 probe outside the repo against LS-02 to LS-19: 19 inputs, counting LS-15's two variants, with 0 failures. LS-01 and LS-20 are file-system cases and need Wine.
- **Character names.** The name table rests on four public sources (S1 to S4). The Arabic spellings are standard renderings of the published English names. Extended family first names were not found in public sources.
- **Review scope.** Code review covered only the files listed in the header and the greps cited.
- **Not legal advice.** The copyright and trademark points are risk-reduction practice.
