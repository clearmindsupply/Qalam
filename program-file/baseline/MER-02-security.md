# MER-02 / SECURITY / Threat model: installer, release, content IP        v1

Program: PATH | Seat: 03 SECURITY | Task Order: TO-03 | Date: 2026-12-06
Inputs: CHARTER.md v1, DECISIONS.md (R-03, R-05), README.md, CLAUDE.md, CONTRIBUTING.md, .github/workflows/ci.yml, .github/dependabot.yml, package.json, vite.config.ts, `Open Qalam.cmd`, greps of src/ and tests/e2e/.
Defensive only. Not legal advice.

Severity scale (PERSONAL profile): High = likely loss of Cal's data, money, or a release that cannot be trusted; Medium = real but needs a mistake or a second condition; Low = friction or hygiene.
Test methods: S = static inspection (source, `go list`, `strings`, `objdump`), W = Wine run on the Linux build host, B = build twice and compare, D = docs review.

## 01 / Assets and trust boundaries

### Assets

| ID | Asset | Where it lives (evidence) | Why it matters |
|----|-------|---------------------------|----------------|
| A1 | Progress and settings | Edge localStorage: `qalam.settings.v1` (src/core/settings.ts:23), `qalam.course.v1` (src/course/progress.ts:16), `qalam.review.v1` (src/course/review.ts:13), `qalam.writingProfile.v1` (src/ai/profile.ts:27), `qalam.practice.v1` (src/ai/practice.ts:4) | Months of study history. Loss on update is the most likely real harm. |
| A2 | Claude API key | `qalam.claude.v1` in localStorage, plaintext JSON, kept when `remember` is true, which is the default (src/ai/claude.ts:34-36, 53-58); `qalam.claude.key` in sessionStorage when remember is off | Billable credential. Leaves the device only to `https://api.anthropic.com/v1/messages` (src/ai/claude.ts:25, 141). |
| A3 | Qalam.html | `dist/index.html` today; `%LOCALAPPDATA%\Qalam\Qalam.html` after install | The code that can read A1 and A2. |
| A4 | Qalam-Setup.exe | Release asset; Cal's Downloads folder | Runs with all of Cal's user rights. |
| A5 | Release channel | Private repo `clearmindsupply/qalam`, tags, release assets, GITHUB_TOKEN, Cal's GitHub session in Edge | Decides what Cal installs. |
| A6 | Toolchain | Node from `.nvmrc` (`22`, not an exact version), `package-lock.json`, Go 1.24.7 at /usr/local/go, MinGW-w64 GCC 13-win32 | Decides whether a build can be reproduced. |
| A7 | Content IP posture | `src/course/*.ts`, vocab files | R-03: original content only. |

### Trust boundaries

- TB1 Build host to artifacts. Trusted to build, but the output must be reproducible so no single host has to be trusted.
- TB2 GitHub (repo, Actions, release storage) to Cal's download in Edge, signed in (R-05).
- TB3 Download to Windows: Mark-of-the-Web, Edge download reputation, SmartScreen, Smart App Control, Defender.
- TB4 Installer process (Cal's user, medium integrity) to the file system. Allowed: `<LocalAppData>\Qalam`, the per-user Start menu Programs folder, the Desktop. Nothing else.
- TB5 Installer to Edge: one process launch with one `--app=` argument.
- TB6 Qalam.html in Edge (file:// page) to storage and to the network. Network: api.anthropic.com only, only when Cal taps Check.
- TB7 Content seats to repo: public descriptions of Al-Kitaab in, original text out.

Out of scope: malware already running as Cal (it can read the Edge profile directly), and a physical attacker with an unlocked device. In scope: a tampered or mismatched download, an installer bug that damages files or loses progress, a DLL planted in Downloads, an overprivileged release workflow, a key leaking into an asset, and copied textbook text.

## 02 / Threats with severity and concrete fix each

| ID | Threat | Sev | Fix | Req |
|----|--------|-----|-----|-----|
| T-01 | Progress lost on install or update. Possible causes: the installer touches Edge data; the shortcut starts Edge with another profile (`--user-data-dir`, `--profile-directory`, `--inprivate`, `--guest`); the file path or name changes between versions while Edge keys file:// storage by path. | High | Freeze the path and name `%LOCALAPPDATA%\Qalam\Qalam.html` across all versions. No profile flags. The installer never reads or writes Edge data. Run Surface check S-1 once before Cal relies on updates. | IN-05, IN-10, IN-12, S-1 |
| T-02 | Tampered or wrong exe downloaded and run with full user rights (account compromise or wrong upload). | High | Release notes carry the commit SHA and the sha256 of both assets. README tells Cal to run `Get-FileHash` and compare before running. IV&V rebuilds from the tag and must match. | REL-02, REL-03, DOC-02 |
| T-03 | Embedded HTML differs from the released Qalam.html or from the commit IV&V passed. | Medium | The exe embeds the exact release Qalam.html bytes. Under Wine, the sha256 of the written file must equal the asset sha256. | IN-09, REL-03 |
| T-04 | Writes outside the folder: a junction or symlink planted at `<LocalAppData>\Qalam` or at `Qalam.html`, an odd `LOCALAPPDATA` value, or a path built from input. | Medium | Resolve folders with SHGetKnownFolderPath. Use constant file names. Refuse reparse points. Write to a temp file and rename it. Never delete or recurse. | IN-05 to IN-08 |
| T-05 | DLL planting: the exe runs from Downloads, where a dropped DLL with a system name could load first. | Medium | Go, stdlib only. Any DLL that is not loaded by the Go runtime itself is loaded by its full System32 path. In C: `SetDefaultDllDirectories(LOAD_LIBRARY_SEARCH_SYSTEM32)` as the first call. | IN-01, IN-14 |
| T-06 | Command or argument injection when launching Edge or making shortcuts: spaces, quotes, `%`, `#`, or non-ASCII characters in the profile path, or a shell given a concatenated command. | Medium | No shell of any kind. Start msedge.exe directly with one argument escaped by Go (`os/exec`). Percent-encode the file URL. Test with a path that contains a space and non-ASCII characters. | IN-10, IN-11 |
| T-07 | The API key is readable by other local pages. Chromium has kept one localStorage bucket for file:// pages, so any HTML file Cal opens from disk in the same Edge profile might read `qalam.claude.v1` (not confirmed from a primary source, see 07). The key is also plaintext in the Edge profile on disk. | Medium | Keep the key in the default profile, with its existing mitigations: a spend limit and an expiry (README step 1) and the "Remember the key" toggle. The installer adds no flag that widens file access. A separate `--user-data-dir` would isolate the key but would lose progress (T-01), so it is rejected. Needs AR-1. | IN-10, S-1, AR-1 |
| T-08 | Script injection in the app could send the key or progress elsewhere. Today src/ has no `dangerouslySetInnerHTML`, `innerHTML`, `eval(`, or `new Function` (grep, 2026-12-06), and Claude output is rendered as React text. | Low | IV&V repeats the grep on every feature and content PR. Optional later hardening: a CSP meta tag with `connect-src https://api.anthropic.com`, which needs an e2e pass because fonts and images are inlined. Needs AR-4. | M-grep in REL-06g, AR-4 |
| T-09 | The Claude key ends up in a build or a test calls the real API. Today `dist/index.html` holds only the placeholder `sk-ant-api…` (src/screens/Settings.tsx:45). The e2e test mocks the API (tests/e2e/freewrite.spec.ts:4, 51). src/ has no `import.meta.env` or `process.env`. | High if it happened | Run a secret scan on both assets before upload. Define no `VITE_*` variables that hold secrets. Tests keep mocking the API. CI and Actions hold no Anthropic secret. | IN-13, REL-06f, REL-09 |
| T-10 | Overprivileged or hijackable release workflow: tag-pinned actions that can be moved, `contents: write` on every job, `pull_request_target`, poisoned caches, `${{ }}` interpolated into scripts. | Medium | Least privilege per job, actions pinned to full SHAs, no caches, no PR triggers, inputs passed through env. | REL-06 |
| T-11 | Build cannot be reproduced: wall-clock dates, absolute paths, Go build IDs, Go toolchain auto-download, Node floating on `22`. | Medium | `SOURCE_DATE_EPOCH` from the commit, `-trimpath`, `-buildid=`, `GOTOOLCHAIN=local`, an exact Node version for releases, and a two-build compare. | IN-18, IN-19, REL-03 to REL-05 |
| T-12 | Version stamp (D6) against the committed-build check. If `dist/index.html` embeds HEAD's own SHA or the build time, the ci.yml step "Committed build matches the source" fails, and no two builds match. | Medium | For any source tree, the committed build must come out the same every time. Commit and date go only into the release build, taken from the tagged commit (date = commit time). ENGINEERING (D6) and INFRA (D7) agree the mechanism. IV&V checks that CI stays green and that two release builds match. | REL-04 |
| T-13 | Misleading install docs: telling Cal to turn off SmartScreen, Defender, or Smart App Control, to unblock the file without checking it, or calling the exe "safe". | Medium | Honest wording rules. | DOC-01 to DOC-06 |
| T-14 | Smart App Control blocks the unsigned exe, and Microsoft's FAQ says there is no way to bypass it for one app. | Medium | README gives the fallback: the hash-checked Qalam.html from the same release, opened in Edge, plus manual shortcut steps. The README does not push turning SAC off. | DOC-04 |
| T-15 | Architecture mismatch. README tells Cal to use the Windows ARM64 Node build on the Surface, so the Surface is likely ARM64. An amd64 exe needs x64 emulation, which Windows 11 on ARM has and Windows 10 on ARM does not. | Low | Ship one amd64 exe (Wine can test it). Confirm the Surface runs Windows 11. Needs AR-3. | IN-19, AR-3 |
| T-16 | Downgrade: running an older exe puts older code over newer data. | Low | Storage keys are versioned (`.v1`) and the exe never touches data, so running the newer exe again restores the newer app. Needs AR-2. | IN-12, AR-2 |
| T-17 | Needless UAC prompt. Windows installer detection can elevate a 32-bit exe named "Setup" that has no manifest. An over-the-shoulder admin run would install into the admin's profile. | Low | 64-bit build with an embedded manifest set to `asInvoker`. | IN-03 |
| T-18 | Folder already exists, or `Qalam.html` is locked, read-only, or a directory, and a partial write leaves a broken app. | Low | Temp file plus atomic rename. On failure the old file stays intact, the message is clear, and the exit code is nonzero. | IN-08 |
| T-19 | Content IP: dialogues, readings, exercises, word lists, glosses, or characters reproduced from Al-Kitaab. | High | Rule and IV&V method in 05. | 05 |
| T-20 | Laundered copying through third-party copies of the books: Quizlet, Anki, Memrise, or Cram decks, PDFs, handouts. | High | Source allowlist and denylist, seat attestation, IV&V source audit. | 05 P6, P7, M1 |
| T-21 | Affiliation confusion: modules named for Al-Kitaab could read as official. | Low | README line: "Qalam is not affiliated with or endorsed by Georgetown University Press or the authors of Al-Kitaab." Names used only to say the course follows the books' sequence. | DOC-07 |
| T-22 | Existing ci.yml pins actions by tag (`actions/checkout@v4`, `setup-node@v4`, `upload-artifact@v4`). | Low | Pin to SHAs in a `chore/` PR. Dependabot's github-actions updates are already set up (.github/dependabot.yml). | REL-07, AR-8 |
| T-23 | A publishing token leaks from the build host if the PM publishes with `gh` locally. | Low | Prefer the workflow's GITHUB_TOKEN. Otherwise use a fine-grained token for this repo only (Contents: read and write), kept out of files and logs. | REL-08 |
| T-24 | Release integrity rests on Cal's GitHub account (R-05: downloads happen signed in). | Medium | 2FA on the account. Hash check on download. Needs AR-9 to confirm 2FA. | DOC-02, AR-9 |

## 03 / Installer requirements

Every item is testable by S, W, or B. "Known folder" means the path from `SHGetKnownFolderPath` with `FOLDERID_LocalAppData`, `FOLDERID_Programs` (per-user Start menu Programs), or `FOLDERID_Desktop`. Do not build Desktop from `%USERPROFILE%\Desktop`, because OneDrive folder backup moves it.

- **IN-01 Toolchain.** Go 1.24.7, standard library only: no third-party modules, and `go list -m all` prints only the main module. `CGO_ENABLED=0`. MinGW is used only for `windres` to build the manifest resource. (S)
  If the PM rules for C instead: links only kernel32, user32, shell32, ole32, and uuid; `SetDefaultDllDirectories(LOAD_LIBRARY_SEARCH_SYSTEM32)` is the first call; built with `-Wl,--no-insert-timestamp` and `-ffile-prefix-map`; the checks below map one to one (S).
- **IN-02 No network.** `go list -deps ./tools/windows/...` contains none of `net`, `net/http`, `crypto/tls`, `net/rpc`, `net/smtp` (`net/url` is allowed: it only parses). The installer source has no `http://` or `https://` literal except the manifest's schema URNs. Under Wine, a run inside a network namespace with no interfaces (for example `unshare -rn`) succeeds. (S, W)
- **IN-03 No elevation.** An embedded application manifest with `requestedExecutionLevel level="asInvoker" uiAccess="false"`, so `strings Qalam-Setup.exe | grep asInvoker` finds it. The source has no `runas` verb and no ShellExecute elevation. `GOARCH=amd64`. (S)
- **IN-04 No registry writes.** The source calls no RegCreateKey, RegSetValue, RegDeleteKey, or any other registry write. Allowed: read-only `RegOpenKeyEx` plus `RegQueryValueEx` on `Software\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe` (HKCU, then HKLM) to find Edge. Under Wine, `grep -i qalam ~/.wine/*.reg` is empty after a run. (S, W)
- **IN-05 Fixed targets only.** The exe creates or replaces exactly these paths and nothing else:
  1. `<LocalAppData>\Qalam\` (the leaf folder only, if missing)
  2. `<LocalAppData>\Qalam\Qalam.html`
  3. `<LocalAppData>\Qalam\Qalam.html.tmp-<random>` (its own temp file, removed or renamed before exit)
  4. `<Programs>\Qalam.lnk`
  5. `<Desktop>\Qalam.lnk`

  All names are constants in source. No path comes from argv, environment variables, or the embedded payload. Every known folder result is absolute, has a drive or UNC volume, and still has no `..` element after `filepath.Clean`; otherwise the exe exits nonzero without writing. Under Wine, a file listing of `drive_c` before and after a run differs only by these paths. (S, W)
- **IN-06 No deletion outside its own temp file.** The only `os.Remove` call targets the temp file from IN-05 item 3. The source has no `RemoveAll` and no directory walk. Other files in `<LocalAppData>\Qalam` survive: under Wine, a sentinel `keep.txt` placed there before the run is unchanged afterward (same sha256). (S, W)
- **IN-07 Reparse point and type safety.** Before writing, the exe `Lstat`s `<LocalAppData>\Qalam`, `Qalam.html`, and each `.lnk` path. If any of them exists and carries `FILE_ATTRIBUTE_REPARSE_POINT` (read from `fi.Sys().(*syscall.Win32FileAttributeData)`), or if `Qalam.html` or a `.lnk` path is a directory, the exe writes nothing to that path, shows the reason, and exits nonzero. Do not rely only on `os.ModeSymlink`: since Go 1.23, junctions are not reported as symlinks. (S; W where the Wine version maps symlinks to reparse points)
- **IN-08 Existing folder and atomic replace.** An existing normal folder is reused. A missing folder is created as a single level with the inherited ACL (no custom DACL). `Qalam.html` is written as follows:
  1. Create the temp file with exclusive create (`O_CREATE|O_EXCL`).
  2. Write all bytes.
  3. `Sync` and `Close`.
  4. `os.Rename` over `Qalam.html`.

  If any step fails, the exe removes only the temp file, leaves the old `Qalam.html` byte-identical, and exits nonzero. Under Wine, a second run with a different payload replaces the file. A run with `Qalam.html` made read-only either replaces it or fails, and in both cases leaves no partial file. (S, W)
- **IN-09 Byte identity.** The payload is embedded with `//go:embed` from the release build of Qalam.html. Under Wine, the sha256 of the written `Qalam.html` equals the sha256 of the released `Qalam.html` asset. (W, B)
- **IN-10 Shortcuts.** Both `.lnk` files are named `Qalam.lnk` and point at the absolute path of msedge.exe. Arguments are exactly one token, `--app=<fileURL>`. To build `<fileURL>`: start with `file:///`, turn backslashes into slashes, and percent-encode every byte outside RFC 3986 unreserved characters and `/` and `:`. In particular, encode space, `#`, `%`, and non-ASCII characters (UTF-8). For the test paths below, the result must equal what `[System.Uri]::new($path).AbsoluteUri` gives in `Open Qalam.cmd`, so the URL is the same one Cal already uses. Working folder is `<LocalAppData>\Qalam`. Icon is msedge.exe index 0 or none; never a UNC or remote path. Forbidden anywhere in the arguments: `--user-data-dir`, `--profile-directory`, `--inprivate`, `--guest`, `--allow-file-access-from-files`, `--disable-web-security`, `--remote-debugging-port`, `--remote-debugging-pipe`, `--no-sandbox`, `--load-extension`, `--disable-features`, `--enable-features`. Create the shortcuts with IShellLinkW and IPersistFile through COM (ole32 and shell32 loaded per IN-14), or write them per MS-SHLLINK. A re-run overwrites only these two files. Under Wine, test with a user name that contains a space and a non-ASCII character, and read each shortcut with `strings -el Qalam.lnk`. (S, W)
- **IN-11 Launch.** After a successful write, the exe starts msedge.exe directly with `os/exec`, with the same single argument as IN-10, and does not wait. The source has no reference to `cmd.exe`, `powershell`, `pwsh`, `wscript`, `cscript`, `mshta`, `rundll32`, or `explorer.exe`. Find Edge through App Paths (IN-04), then `%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe`, then the same path under `%ProgramFiles%`. The result must be an absolute path to an existing file. If Edge is not found, the exe still writes `Qalam.html`, skips the shortcuts and the launch, names the file path in its message, and exits with code 3. Wine test: put a stub `msedge.exe` at the Program Files path that writes its argv to a file. After the run, that file holds exactly one argument, equal to the IN-10 argument. (S, W)
- **IN-12 Storage untouched.** The exe never opens, lists, writes, or deletes anything under `<LocalAppData>\Microsoft\Edge` or any other browser data. Neither the source nor the binary contains `User Data`, `Local Storage`, or `leveldb`. The install path and file name are frozen as of v0.2.0; changing them requires a Ruling and a migration plan. (S)
- **IN-13 No secrets.** `grep -aEc 'sk-ant-[A-Za-z0-9]+-[A-Za-z0-9_-]{20,}'` returns 0 on the exe and on the payload. The pattern skips the Settings placeholder `sk-ant-api…`. The exe asks for no key, reads no key, and sets no environment variables. (S)
- **IN-14 DLL loading.** Every DLL the installer source loads itself (for example `ole32.dll` for COM) is loaded by its full path from `GetSystemDirectory`, or with `LOAD_LIBRARY_SEARCH_SYSTEM32`. No `NewLazyDLL` or `LoadLibrary` call takes a bare name. (S: grep for `NewLazyDLL(` and `LoadLibrary` and check each argument)
- **IN-15 Arguments.** By default the exe ignores all arguments. INFRA may add flags that only skip steps, such as `--no-launch` or `--no-ui` for tests. No flag may change a path, a URL, or the Edge arguments. (S)
- **IN-16 Honest output.** Windows GUI subsystem (`-H windowsgui`). On success there is no dialog; Edge opening is the confirmation. On failure there is one message box that says what failed and which path, then a nonzero exit. With `--no-ui`, nothing is shown and only the exit code reports the result. No progress theater, no claims about safety. (S, W)
- **IN-17 Payload single file.** Exactly one embedded file. The exe extracts nothing else and writes no logs to disk. (S)
- **IN-18 Reproducible.** Two runs of `npm run build:windows` from the same commit, in two different absolute directories, at different times, give byte-identical `Qalam.html` and `Qalam-Setup.exe` (same sha256). If the `windres` output is not deterministic, commit the generated `.syso` next to its `.rc` source, with its sha256 in a comment, and regenerate it only on purpose. (B)
- **IN-19 Build command.** `npm run build:windows` does the following:
  1. Release build of Qalam.html (stamp per REL-04).
  2. Copy it into a gitignored payload path.
  3. `GOTOOLCHAIN=local CGO_ENABLED=0 GOOS=windows GOARCH=amd64 go build -trimpath -buildvcs=false -ldflags "-s -w -buildid= -H windowsgui" -o <out>/Qalam-Setup.exe ./tools/windows`
  4. Print the sha256 of both outputs.

  It fails if `go version` is not `go1.24.7`. (S, B)
- **IN-20 Removal is documented.** README lists the three things to delete to uninstall (the folder and two shortcuts) and says that progress lives in Edge, not in the folder. (D)

Surface check (Cal, once, before calling updates safe; it cannot run under Wine because Wine has no Edge):
- **S-1.** Open the app the current way (`Open Qalam.cmd`) and note progress. Run the installer and confirm the same progress shows in the installed app. Then save a scratch `probe.html` in another folder with `<script>document.title=String(localStorage.getItem('qalam.settings.v1')!==null)</script>`, open it in the same Edge, and note the title. `true` confirms the shared file:// bucket behind T-07 and AR-1. `false` means storage is keyed by path, so the installed path is the only one to use from then on. If progress does not carry over, stop; do not delete the old copy.

## 04 / Release and CI requirements

- **REL-01 Tag and target.** An annotated tag `v0.2.0-test.1` on the exact commit on `feat/full-course` that IV&V passed (R-05). The release is marked pre-release, not latest: `gh release create v0.2.0-test.1 --prerelease --verify-tag`. Assets: `Qalam-Setup.exe` and `Qalam.html`. Only a pre-release may come from a branch other than `main`.
- **REL-02 Release notes** carry:
  - the full commit SHA and the tag
  - the sha256 of each asset
  - toolchain versions (Go, Node, npm, OS image)
  - the exact build command
  - the line "Unsigned. Windows will warn before running it."
  - a verify step: `Get-FileHash .\Qalam-Setup.exe -Algorithm SHA256`, then compare with the value above.
- **REL-03 Rebuild match.** IV&V rebuilds from the tag in a fresh clone and gets the same sha256 for both assets. A mismatch blocks the release unless the PM rules otherwise.
- **REL-04 Stamp inputs.** In a release build, the build date is the tagged commit's time (`SOURCE_DATE_EPOCH=$(git log -1 --format=%ct)`), never the wall clock, and the commit is `git rev-parse HEAD` of the tag. The committed `dist/index.html` must come out the same every time for a given source tree, so the existing ci.yml check stays green (T-12).
- **REL-05 Toolchain pins.** Go is exactly 1.24.7 with `GOTOOLCHAIN=local`. Release builds use an exact Node patch version, recorded in the notes, because `.nvmrc` holds only `22`. Dependencies come from `npm ci` and the lockfile, never `npm install`.
- **REL-06 Release workflow,** if `.github/workflows/release.yml` is added:
  - a. Trigger: `workflow_dispatch` with a tag input, or `push` of tags `v*`. Never `pull_request` or `pull_request_target`.
  - b. Top-level `permissions: {}`. The build job gets `contents: read`. A separate publish job (`needs: build`) is the only job with `contents: write`. No other scopes.
  - c. Every `uses:` is pinned to a full 40-character commit SHA with a `# vX.Y.Z` comment.
  - d. `actions/checkout` uses `persist-credentials: false` and checks out the tag.
  - e. No caches: no `cache: npm` and no `actions/cache`. Use `actions/setup-go` with `go-version: '1.24.7'` and `cache: false`.
  - f. No repository secrets. Only GITHUB_TOKEN, and only in the publish job. No Anthropic key in Actions secrets.
  - g. The build job runs the ci.yml checks (typecheck, lint, format, unit tests, build, e2e) before building assets, and greps `src/` for `dangerouslySetInnerHTML|innerHTML|eval\(|new Function` (expected empty). It then uploads the assets as an artifact and writes their sha256 to the job output.
  - h. The publish job downloads the artifact and checks the sha256 against the build job's output. It runs REL-09, then `gh release create` with the notes from REL-02.
  - i. Untrusted values (`github.event.*`, inputs) are not put straight into `run:` with `${{ }}`. They pass through `env:`, and the tag input must match `^v[0-9]+\.[0-9]+\.[0-9]+(-test\.[0-9]+)?$`.
  - j. `concurrency: release-<tag>` with `cancel-in-progress: false`.
- **REL-07 ci.yml hygiene.** Pin its three actions to SHAs in a `chore/` PR. This does not block the release (AR-8).
- **REL-08 Local publish alternative.** If the PM publishes from the build host:
  - a clean clone of the tag (`git status --porcelain` empty)
  - the same pins as REL-05
  - a fine-grained token for this repo only (Contents: read and write), kept out of files, commands echoed to logs, and the repo.
- **REL-09 Secret scan.** Before upload, `grep -aEc 'sk-ant-[A-Za-z0-9]+-[A-Za-z0-9_-]{20,}'` returns 0 for `Qalam.html` and `Qalam-Setup.exe`.

Docs (README "Install on Windows"), checked by IV&V reading it:
- **DOC-01** Say plainly that the exe is unsigned. Edge may warn that the file is not commonly downloaded, and SmartScreen may show "Windows protected your PC" with More info, then Run anyway. Describe these as expected for an unsigned personal build, not as errors to get around.
- **DOC-02** Before Run anyway, check the hash with `Get-FileHash` against the release notes. If it differs, delete the file and do not run it.
- **DOC-03** Do not tell the reader to turn off SmartScreen, Defender, or Smart App Control, and do not make `Unblock-File` or Properties > Unblock a routine step.
- **DOC-04** If Smart App Control is on, it blocks unsigned apps and has no per-app override. Fallback: download `Qalam.html` from the same release, check its hash, save it as `%LOCALAPPDATA%\Qalam\Qalam.html`, open it in Edge, and make a shortcut by hand (target msedge.exe, argument `--app=` plus the file URL).
- **DOC-05** State what the installer does and the exact paths. State that it needs no admin rights and no internet. Explain how to uninstall. Explain that progress is kept in Edge and survives updates and deleting the folder, but not clearing Edge site data.
- **DOC-06** No claims that the exe is "safe" or "virus-free". Claim only what can be checked: this file's hash matches the release built from commit X.
- **DOC-07** Add one line: "Qalam is not affiliated with or endorsed by Georgetown University Press or the authors of Al-Kitaab." Keep the existing line that nothing is copied from the books.

## 05 / Content IP rule and IV&V check method

### Rule for content seats (applies to every line added or changed in `src/course/` and vocab files)

Al-Kitaab here means every edition of Alif Baa and Parts One, Two, and Three. It includes the books' audio and video scripts, companion website, workbooks, answer keys, and teacher materials.

**May take (facts and ideas):** the number and order of units and chapters; each chapter's topic, in a few words of the seat's own; the names and order of grammar points; the level; and the fact that a chapter teaches a common word.

**May not take:**
- **P1 Text.** No sentence, dialogue line, reading passage, listening script, exercise item, or example sentence from the books, whether verbatim or lightly changed (names, numbers, or one or two words swapped).
- **P2 Word lists.** Do not open the book's chapter vocabulary, or any copy of it, while choosing words. Every key in a lesson's `words` list must appear in that same lesson's own original text: dialogue, reading, or exercise sentences. The list is built from the seat's text, not from the book's list.
- **P3 Glosses.** Write English meanings yourself, in Qalam's existing style in vocab.ts: short and lowercase, such as `exam` or `tomorrow`. Do not copy a glossary entry, its notation, or a dictionary's gloss text. A dictionary may be used to check a word the seat already chose.
- **P4 Characters and story.** No dialogue built around the books' recurring characters (for Part One, Maha and Khalid and their families, per public descriptions), and no retelling of their stories or biographies. Use Qalam's own cast. A common first name in a one-off sentence is fine.
- **P5 Exercises and explanations.** No exercise instructions, drill sequences, or grammar explanations paraphrased from the books. Use only Qalam's exercise kinds (`write`, `wordbank`, `match`, `build`, `intro`, `choose`) and Qalam's own wording and example sentences.
- **P6 Sources.**
  - Allowed: publisher pages, public tables of contents, public syllabi and course descriptions that list chapter titles and grammar points, and general Arabic references used to check a word.
  - Forbidden: scans, PDFs, or photos of the books; Quizlet, Anki, Memrise, or Cram decks and any word list labeled with an Al-Kitaab chapter; handouts or sites that reproduce the books' texts, scripts, or answers.
- **P7 Record.** Each content seat's report lists every URL consulted and states: "No book text, book word list, or third-party copy of either was open while writing."
- **P8 Stock phrases.** Formulaic phrases are fine: greetings, أهلا وسهلا, كيف الحال, الحمد لله, إن شاء الله, days, numbers. If the seat recognizes an original line of 5 or more words as matching a line in the books, it rewrites the line.

**Line test (the seat asks these of every line, and any "no" means rewrite):**
1. Did I write this line myself, not copy or adapt it from the books or any copy of them?
2. Is it free of the books' characters and story?
3. For a word entry: is the gloss my own wording, and does the word appear in this lesson's own text?

### IV&V check method (per new or changed module; record results in the IV&V report)

- **M1 Source audit.** Read each content seat's SOURCES list and P7 statement. A forbidden source class, or a missing statement, fails the module until the affected lessons are rewritten and the statement is given.
- **M2 Word-list tie (scripted).** For each lesson, normalize the lesson's own text (all dialogue lines and all sentences in its parts) and each `words` key:
  - strip harakat, shadda, sukun, and tatweel;
  - map إ أ آ to ا.

  Then report every key that does not appear as a substring of the lesson text. Pass: zero misses, or each miss explained in a code comment next to the key.
- **M3 Name check.** Search dialogue speaker fields and lines for the books' recurring character names as whole tokens, not substrings. A naive grep for مها matches inside رحمها (src/course/alkitaab1.ts:575, 610, and src/course/vocab.ts:316 on 2026-12-06; the current content has no book character). A hit in a speaker field fails; a hit in a line goes to review under P4.
- **M4 Exact-phrase web sample.** Per module, take the 10 longest dialogue or reading lines plus 5 random sentences of 5 or more words. Search each in quotes, unvowelled. A hit on a page that ties the line to Al-Kitaab (book text, deck, handout) fails that line. Generic hits pass. Record each query and its result.
- **M5 Gloss spot check.** Sample 30 word entries per module. Glosses should be short and in vocab.ts style. Notation that appears nowhere else in vocab.ts goes back to the seat as a question.
- **Verdict.** The module passes IP when M1 is clean, M2 has no unexplained misses, M3 has no speaker-field hits, and M4 has no tied hits. Record PASS or FAIL per module with the counts.

## 06 / Accepted risks needing a Ruling

| ID | Risk | Recommendation | Cost if wrong |
|----|------|----------------|---------------|
| AR-1 | The API key sits in plaintext localStorage, maybe readable by other file:// pages in the same Edge profile (T-07). | ACCEPT for the PERSONAL profile. Conditions: the key has a spend limit and an expiry, and Cal avoids opening untrusted HTML files from disk in that Edge profile, or turns off "Remember the key". | Key misuse up to the spend limit. |
| AR-2 | Downgrade by running an older exe (T-16). | ACCEPT. Running the newer exe again restores the app, and data is never touched. | An older app reads newer data until it is rerun. |
| AR-3 | Only an amd64 exe ships (T-15). | ACCEPT if Cal confirms the Surface runs Windows 11. Otherwise rule to add a `GOARCH=arm64` asset, which Wine cannot test. | The exe does not start on the Surface. |
| AR-4 | No CSP meta tag (T-08). | DEFER. src/ has no HTML sinks today. Add it later behind an e2e pass. | A future injection bug could send the key out. |
| AR-5 | Unsigned exe (Charter: code signing is out of scope). SmartScreen friction remains, and Smart App Control may block it. | CONFIRM. Mitigated by hash checks and the DOC-04 fallback. | Install friction; Cal relies on hash checks. |
| AR-6 | No signed provenance attestation. Availability of GitHub artifact attestations for private repos depends on plan and was not verified. | ACCEPT. Rely on REL-02 hashes and the REL-03 rebuild match. | Provenance rests on IV&V's rebuild. |
| AR-7 | IV&V cannot compare content against the books themselves, and must not add a copy to the repo. A copied line or list with no web footprint could slip through. | ACCEPT with M1 to M4 and the P7 statement. Get counsel before any public release. | Copyright exposure if a seat copies. |
| AR-8 | ci.yml stays tag-pinned until a `chore/` PR (T-22). | ACCEPT short term. Fix with REL-07. | A moved tag runs other code in CI (read-only token). |
| AR-9 | Release trust depends on Cal's GitHub account (T-24). | CONFIRM that 2FA is on. | Account takeover could replace assets. Hash checks against notes do not help if the notes are also edited. |

## 07 / Limits

- Chromium's file:// storage keying was not confirmed from a primary source. The 2015 blink-dev "unique origin for file://" thread asks what happens to localStorage and gets no answer. S-1 settles it on the Surface.
- Wine is not installed on this build host (`which wine` printed nothing on 2026-12-06), and neither is osslsigncode. W tests need Wine installed, or IV&V falls back to S and B and says so.
- No Windows machine was used. Edge and SmartScreen prompts are described in general terms, not quoted. The Smart App Control no-override statement is from Microsoft's Smart App Control FAQ.
- Go DLL loading and junction reporting are stated from knowledge of Go's syscall and os packages. IN-07 and IN-14 require explicit checks, so they do not depend on those defaults.
- Code review covered only the files listed in the header and the greps cited. The scorer, UI, and existing lesson text were not reviewed.
- Copyright and trademark points are risk-reduction practice, not legal advice.
