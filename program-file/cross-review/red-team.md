# MER-05 / SECURITY / Red-team pass: Qalam test build 1        v1

Program: PATH | Seat: 03 SECURITY | Date: 2026-12-06
Material (read only): detached checkout /home/claude/wt/REVIEW at d20027de2ade823efce7bc29fe093c08f737a79b, compared with origin/main b2bc183.
Baseline: MER-02-security.md v3. Rulings: DECISIONS.md R-01 to R-32.
Defensive only. Proof-of-concept inputs are minimal: they report booleans and lengths and send nothing anywhere. The checkout was not modified; every probe ran in a scratch copy under /tmp/rt.

VERDICT: PASS WITH FINDINGS. No CRITICAL. One MAJOR: turning off Remember the key, which the README offers as the protection against other local pages, can be silently undone by one of those pages. It needs a README correction now and a ruling on AR-1.

Counts: CRITICAL 0, MAJOR 1, MINOR 7.

Assets shipped and checked:

| Asset | sha256 |
|-------|--------|
| dist/index.html = dist-windows/Qalam.html | 27f67845e6d5e3195727c21a77ca97802847e29e7c7f2fc0bbe47a2c20a98b24 |
| Qalam-Setup-x64.exe | d48bd57044f2edd3ed80d69c93f87c2e8bf570a05d998fa09ab31f1b9728f7c2 |
| Qalam-Setup-arm64.exe | f9d2d13ea95c5ed4784173788bdc6bfbde86870bca6b2ad744b9b88d41c90491 |

These match dist-windows/SHA256SUMS.txt and reports/test-build-1-SHA256SUMS.txt. Both exes were rebuilt from d20027d in a scratch directory with the IN-19 flags and came out byte-identical.

Tools: Google Chrome for Testing 153.0.8010.12 through Playwright (stands in for Edge; both are Chromium), Wine 9.0 (x64), Go 1.24.7, Node 22.23.5, npm audit against the registry.

## 01 / Findings

| ID | Sev | Finding | Ask |
|----|-----|---------|-----|
| RT-01 | MAJOR | Remember-off can be silently turned back on by any local HTML page, and the key is then captured. README line 44 claims Remember-off prevents the exposure. | README fix now. Ruling on AR-1. Code fix in test build 2. |
| RT-02 | MINOR | The app trusts everything it reads from shared storage. One bad value blanks Home, Practice, Settings or Free write, with no error screen and no way back in the app window. | Fix |
| RT-03 | MINOR | Free write keeps the text of the last 30 pages in shared storage. Nothing reads it. | Fix |
| RT-04 | MINOR | CI runs neither the installer's Go tests (the T-25 validator) nor the T-08 sink grep. | Fix |
| RT-05 | MINOR | ci.yml checkout keeps GITHUB_TOKEN in .git/config while npm install scripts and tests run. | Fix |
| RT-06 | MINOR | Dev toolchain has 7 npm advisories (3 critical, 1 high, 2 moderate, 1 low). Production dependencies have 0. Unchanged from main. | Fix in a chore PR, or accept |
| RT-07 | MINOR | The installer uses whatever exe HKCU App Paths names as Edge, for both shortcuts and the launch. | Fix |
| RT-08 | MINOR | The Local State parser folds key case and keeps the last duplicate. Chromium does neither, so a crafted file can pin a profile that Edge would not use. | Fix |

### RT-01 / MAJOR / Remember-off is not a control against a hostile local page

**Where.**
- src/ai/claude.ts:38-49: `load()` takes `remember` from `qalam.claude.v1` in localStorage, unvalidated.
- src/ai/claude.ts:52-62: `persist()` writes the key in plaintext when `remember` is true. Each keystroke in the key field calls `updateClaude`, which calls `persist()` (src/screens/Settings.tsx:155-157).
- README.md:44: "Other HTML files you open from disk in the same Edge profile may be able to read it. To avoid that, turn off Remember the key in Settings."

**Why it matters.** AR-1 accepted that other file:// pages can read the saved key. The README offers Remember-off as the way out. Remember-off does keep the key out of localStorage (confirmed below). But the flag that decides this sits in the same shared storage, so a hostile page can switch it back on. Qalam then stores the key in plaintext the next time Cal pastes it. A hostile page left open in any tab receives the key at once through the `storage` event. A page opened later reads it from storage. The Settings toggle shows On, but nothing tells Cal it changed.

Plausible hostile pages: a web page saved to disk with its third-party scripts, an HTML report from a tool, or an HTML attachment opened in Edge. Each runs in the shared `file://` storage area.

**Reproduction** (Chrome 153, one persistent profile, Qalam at `/tmp/rt/pages/LocalAppData/Qalam/Qalam.html`, probe at `/tmp/rt/pages/Downloads/saved-page.html`, runner `/tmp/rt/scripts/poc-storage.cjs`):
1. Open Qalam at #/settings. Turn off Remember the key. Paste a key (a fake 66-character `sk-ant-api03-...` value). localStorage now holds `{"apiKey":"",...,"remember":false}`. The key is not at rest.
2. Open the probe page from the other folder. It sees `qalam.claude.v1` (shared storage confirmed across folders), finds `remember:false`, and writes `remember:true` back. Leave its tab open.
3. Close Qalam and open it again. The key is gone, as the UI promised. The toggle now reads On (`session2_toggle_shows: true`). Paste the key again.
4. The probe tab's `storage` listener records `{len: 66, looksLikeKey: true}` at once. Opened again later, the probe reads `storedKeyLength: 66, rememberWas: true`.

The probe's essential lines (it reports only lengths and booleans):

```html
<script>
const c = JSON.parse(localStorage.getItem('qalam.claude.v1') || '{}');
if (c.remember === false) { c.remember = true; localStorage.setItem('qalam.claude.v1', JSON.stringify(c)); }
addEventListener('storage', (e) => {
  if (e.key === 'qalam.claude.v1' && e.newValue) {
    const k = JSON.parse(e.newValue).apiKey || '';
    window.captured = { len: k.length, looksLikeKey: k.startsWith('sk-ant-') };
  }
});
</script>
```

**Fix.**
1. **Now (docs, before the README ships again).** DOC-06 forbids unverifiable safety claims. Replace README.md:44's last two sentences with:

   > Other HTML files you open from disk in the same Edge profile can read what Qalam stores there, including a saved key. They can also turn Remember the key back on. Give the key a low spend limit and an expiry, and do not open HTML files you do not trust in this Edge profile.

   Change the matching line at README.md:159 in the same way.
2. **Ruling.** Amend AR-1 to say that Remember-off does not protect against a hostile local page, and that the residual is key misuse up to the spend limit until the key expires.
3. **Code (test build 2).** Remove plaintext persistence, so there is no flag to flip. The decisive version is in-memory only: drop Remember and keep the key in a module variable for the life of the window. If Cal wants it remembered, add a passphrase lock:
   - derive an AES-GCM key with WebCrypto PBKDF2-SHA-256, 600,000 iterations and a 16-byte random salt;
   - store only `{salt, iv, ciphertext}`;
   - ask for the passphrase once per window.

   A hostile page then sees only ciphertext and can at most delete it. Until then, show "Key saved on this device" beside the model name in Free write whenever `remember` is true, so a flip is visible.

**Severity rationale.** It needs the AR-1 condition (a hostile page in the same profile) and no other mistake. It defeats the one control the docs offer, and the docs state that control as a fix. That makes it MAJOR, not MINOR. It is not CRITICAL, because the key carries a spend limit and an expiry (README step 1).

### RT-02 / MINOR / Storage loaders trust shared storage; one bad value blanks screens

**Where.** Each loader spreads or casts raw JSON from localStorage without validation:
- src/core/settings.ts:40
- src/ai/claude.ts:41
- src/course/progress.ts:22
- src/course/review.ts:55
- src/ai/profile.ts:33
- src/ai/practice.ts:28

There is no React error boundary in src/, so a throw during render unmounts the whole app. The import path (src/core/backup.ts) validates everything; the startup path validates nothing.

**Reproduction.** The runner is `/tmp/rt/scripts/poc-storage.cjs corrupt-only`, run with a fresh profile per case and a fresh page load per route. In each case a local page wrote one value, then Qalam was opened at each route.

| Value written | Blank routes | Error |
|---------------|--------------|-------|
| `qalam.review.v1` = `{"write\|x\|\|ا":null}` | Home (the landing screen), Practice, run/practice | `Cannot read properties of null (reading 'due')`, at src/course/review.ts:126 |
| `qalam.writingProfile.v1` with `"patterns":null` | Settings, Free write | `Cannot convert undefined or null to object`, at src/screens/Settings.tsx:240 |
| `qalam.claude.v1` with `"apiKey":5` | Settings, Free write | `apiKey.trim is not a function`, at src/screens/FreeWrite.tsx:45 and src/screens/Settings.tsx:227 |

Null progress entries, wrong-typed settings and a junk practice set all rendered without error.

Since the shortcut opens Qalam in an `--app` window with no address bar, a blank Home leaves Cal no route to Settings or Load progress. The natural next step, clearing Edge site data, is the one action the README says loses progress (A1).

The same gap admits other unchecked values:
- a `workspaceId` with CR or LF, which makes `fetch` throw and shows "Could not reach Claude";
- recurring-pattern labels of any length, which go into every Free write request (src/ai/audit.ts:242-247) and raise its cost.

The non-hostile trigger is version drift. Under AR-2, an older exe can run over data written by a newer one.

**Fix.**
1. Move the validators in src/core/backup.ts (`readProgress`, `readReview`, `readSettings`, `readClaude`) into one module and call them from every loader. Add validators for:
   - **Claude config:** `apiKey` a string of at most 256 characters with no control characters; `remember` a boolean.
   - **Writing profile:** `patterns` an object of `{key, label (80 characters max), letter, count (integer), last (date)}`.
   - **Practice set:** `kind` from the six known kinds, at most 40 exercises, and `text` of at most 60 characters.
2. Wrap `<App/>` in an error boundary. It says that Qalam could not read some saved data, and offers two buttons:
   - **Save my progress:** a raw export of the `qalam.*` keys except `qalam.claude.v1`;
   - **Open Settings:** sets `#/settings`.
3. Add an e2e test that seeds each of the three crash cases above and asserts that Home and Settings render.

### RT-03 / MINOR / Free write history keeps page text that nothing reads

**Where.** src/ai/profile.ts:103 prepends `{at, transcription, corrected, issues}` on every check and keeps 30 entries. A grep of src/ finds no reader of `.history`. The README's "What leaves the device" section covers the network, but it does not say that page text stays in shared storage.

**Reproduction.** A scratch copy of tests/e2e/freewrite.spec.ts (`/tmp/rt/copy/tests/e2e/redteam-history.spec.ts`, API mocked) was run. After one check, `JSON.parse(localStorage['qalam.writingProfile.v1']).history[0]` is `{"transcription":"باب بيث","corrected":"باب بيت","issues":2,...}`. Under AR-1, any local page can read the last 30 pages of Cal's free writing. The prompt invites personal writing ("A sentence about your day").

**Fix.**
- Store only `{at, issues}`, or drop `history`, since nothing reads it.
- On load, strip `transcription` and `corrected` from existing entries and save.
- No migration risk: no screen uses these fields.

### RT-04 / MINOR / CI does not guard the installer validator or the sink grep

**Where.** .github/workflows/ci.yml has one Node job. These checks run only when a person runs them:
- `go test` for tools/windows, including the IN-21 table tests that are the T-25 control;
- `go vet` for the Windows build;
- the REL-06g sink grep that stands in for the deferred CSP (AR-4).

REL-06 applies only "if release.yml is added", and no release workflow exists. A change that weakens `^(Default|Profile [1-9][0-9]{0,3})$`, or adds an `innerHTML`, passes CI today.

**Reproduction.** `grep -rn "go test\|grep -rnE" .github/` finds nothing. In a scratch copy, `go test ./...` and `GOOS=windows go vet .` both pass today, so adding them costs nothing.

**Fix.** Add to ci.yml (pin as REL-07 decides):

```yaml
      # in job checks, after "Committed build matches the source"
      - name: No HTML injection sinks (T-08)
        run: |
          if grep -rnE 'dangerouslySetInnerHTML|innerHTML|outerHTML|insertAdjacentHTML|document\.write|srcdoc|createContextualFragment|eval\(|new Function' src/; then
            echo "::error::HTML injection sink found in src/ (T-08)"; exit 1
          fi

  installer:
    name: Installer tests
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          persist-credentials: false
      - uses: actions/setup-go@v5
        with:
          go-version: '1.24.7'
          cache: false
      - name: Unit tests and vet (Windows targets)
        working-directory: tools/windows
        env:
          GOTOOLCHAIN: local
        run: |
          go test ./...
          mkdir -p payload && cp ../../dist/index.html payload/Qalam.html
          GOOS=windows GOARCH=amd64 go vet .
          GOOS=windows GOARCH=arm64 go vet .
```

Use the `if ... exit 1` form. A bare `! grep` that is not the last line of a `run:` block does not fail the step under `bash -e`.

### RT-05 / MINOR / CI checkout keeps the token while dependency scripts run

**Where.** ci.yml lines 20 and 49: `actions/checkout@v4` with the default `persist-credentials: true`. This writes GITHUB_TOKEN (`contents: read`) into .git/config. Then `npm ci` runs install scripts (esbuild has one), and later the build and tests run.

**Impact.** A compromised dev dependency could read the token and, for the life of the job, pull every branch, tag and release asset of the private repo, not just the checked-out commit. Both jobs also use `cache: npm`, which REL-06e bans for release builds. GitHub scopes PR caches to the PR ref, so this is hygiene only.

**Reproduction.** Read ci.yml. The checkout steps have no `with:` block.

**Fix.** Add `with: persist-credentials: false` to both checkout steps. Nothing in ci.yml pushes or fetches after checkout. Optionally drop `cache: npm` to match REL-06e.

### RT-06 / MINOR / Dev toolchain advisories

**Where.** package-lock.json, unchanged against main except the version field (a 19-line diff). `npm audit` reports:

| Package | Severity | Path | Fixed by |
|---------|----------|------|----------|
| vitest 3.2.7, @vitest/mocker, tinypool 1.1.1 | critical | direct dev | vitest 4.1.11 or later (npm proposes 5.1.2, a major update) |
| cross-spawn 7.0.6 | critical (Windows spawn injection) | eslint | `npm audit fix` (non-breaking) |
| vite 5.4.21 | high (launch-editor on Windows), plus dev-server path issues | direct dev | a vite release above 6.4.3 (npm proposes 8.4.1) |
| esbuild 0.21.5 | moderate (dev server) | vite | via vite |
| minimatch 11.0.9 | low | eslint | `npm audit fix` |

`npm audit --omit=dev` finds 0. Nothing in the shipped page or the exes comes from these packages.

**Exposure.** The exposure is the dev machine. README.md:165 tells Cal how to install Node on the Surface. That makes `npm run dev` on Windows plausible, and the Windows-specific vite and launch-editor advisories apply there. npm's "critical" labels overstate the risk in this repo. tinypool's issue needs attacker-controlled worker options, and cross-spawn's needs attacker-controlled spawn arguments on Windows.

**Fix.**
1. A `chore/` PR that runs `npm audit fix` (cross-spawn, minimatch), then `npm run check`.
2. A planned second `chore/` PR that moves vitest to 4.1.11 or later and vite out of the advisory range, with the full check.
3. Until then, run `npm run dev` only on the default localhost binding, never with `--host`.

If the PM prefers to defer, record this as an accepted risk: dev-only, with production at 0.

### RT-07 / MINOR / Installer trusts HKCU App Paths for the Edge path

**Where.** tools/windows/main.go:262-279 (`findEdge`). The first App Paths value that names an existing file wins, HKCU first (IN-04). Nothing checks that it is Edge, or the stable channel whose `User Data\Local State` the installer reads (main.go:173).

**Reproduction** (Wine, `/tmp/rt/run-case.sh hkcu-apppaths`):
1. Set `HKCU\Software\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe` to `C:\users\root\Downloads\not-edge.exe` (a copy of the argv-logging stub).
2. Run the installer. Exit 0.
3. Both `Qalam.lnk` files now target `C:\users\root\Downloads\not-edge.exe`, and that exe is launched.

**Impact.** The hostile route needs code already running as Cal, which is out of scope under TB4. The benign route is that another Edge channel or a repackaged browser registers that key per user. The shortcut then opens a browser whose storage is not the one holding Cal's progress (T-01), while the profile pin comes from stable Edge's Local State. Unverified: whether any Edge channel writes HKCU App Paths\msedge.exe.

**Fix.** Accept a candidate only when both of these hold; otherwise try the next one:
- `strings.EqualFold(filepath.Base(p), "msedge.exe")`;
- the parent folder ends, case-insensitively, with `\Microsoft\Edge\Application`.

Put the test in guard.go as a pure function so it runs on Linux, and add table tests. IN-04's order is unchanged.

### RT-08 / MINOR / Local State decode is looser than Chromium's

**Where.** tools/windows/internal/edgeprofile/edgeprofile.go:29-32 decodes into a struct with `encoding/json`, as IN-21 rule 2 says. Go matches struct keys case-insensitively, and the last duplicate wins. Chromium reads the exact key `profile.last_used`.

**Reproduction.**
- **Go test, scratch copy.** `/tmp/rt/rebuild/tools/windows/internal/edgeprofile/redteam_test.go`, all rows pass:
  - `{"profile":{"last_used":"Profile 2"},"PROFILE":{"LAST_USED":"Profile 7"}}` gives `Profile 7`;
  - `{"Profile":{"Last_Used":"Profile 9"}}` gives `Profile 9`;
  - a UTF-8 BOM gives `Default`.
- **Wine.** `/tmp/rt/run-case.sh ls-case` with the first input pins `"--profile-directory=Profile 7"` in both shortcuts and the launch. Edge would open `Profile 2`.

**Impact.** The output still passes the strict pattern, so T-25's flag, quote, traversal and size harms stay closed. The only effect is a wrong but valid profile (T-01). It needs a planted Local State, which is in T-25's scope.

**Fix.** Decode with exact keys:

```go
var top map[string]json.RawMessage
if json.Unmarshal(data, &top) != nil { return fallback }
var prof map[string]json.RawMessage
if json.Unmarshal(top["profile"], &prof) != nil { return fallback }
var v string
if json.Unmarshal(prof["last_used"], &v) != nil { return fallback }
```

A missing key gives a nil RawMessage, which fails to decode, so the result is Default. Add the rows above to the table as LS-21 to LS-23. This needs IN-21 rule 2's wording changed ("decode the exact keys `profile` then `last_used`").

## 02 / Checked, no finding

**Progress import (Settings, Load progress).** These probes ran with vitest in a scratch copy (`/tmp/rt/copy/src/core/redteam.test.ts`; 4 tests, all pass):
- **Prototype keys.** `__proto__` and `constructor` at the top level and inside `progress`, `review`, `settings` and `claude`. Nothing polluted. Result objects keep `Object.prototype`. Every such entry is dropped and counted in `skipped`.
- **Key from the file.** A key in the file is ignored, and `remember` is never taken from a file.
- **Script-shaped strings.** In `app` and `saved` they become `unknown` and `''`. A `workspaceId` with CRLF is dropped. A non-listed `model` keeps the current one.
- **Deep nesting.** 600,000 levels within 2 MB are refused in under 3 s, without a throw.
- **Odd numbers.** `1e400`, `-0` and `version: 1e308` are refused or dropped.
- **Size.** `File.size` is checked before the read (src/screens/Settings.tsx:51), and `text.length` after.
- **Rendering.** The file name and every loaded value render as React text.
- **Residuals, integrity only, from a file Cal chooses:**
  - `voiceURI` accepts any text up to 300 characters, used only as a `<select>` value and to match a voice;
  - a far-future `due` can park a review item.

**HTML injection sinks.**
- The REL-06g grep on src/ is empty. A wider grep is also empty except `a.href = url` for the blob download (Settings.tsx:36) and a static `setAttribute('aria-hidden')`; it covered `setAttribute`, `href`/`src` assignment, `window.open`, `location`, `postMessage`, message listeners, `new Audio`, `src={` and `href={`.
- The new components only put course data, counts and storage values into React text and attributes:
  - CoursePath's one `style` is a numeric `scaleX`;
  - IntroCard and ChooseExercise pass strings to speech only.
- The Free write panel renders every Claude field as text, through `withArabic` and `<bdi>`.
- `window.__qalam` (src/debug.ts) exposes scorer helpers only, not config.
- The built page names one network endpoint (`https://api.anthropic.com/v1/messages`) and one link opened on click (`platform.claude.com/settings/keys`, `rel="noreferrer"`). It has two `fetch` references and no CSP (AR-4, deferred).

**Free write request path.**
- **Headers.** The headers match the current API overview: `Authorization: Bearer` takes a Developer API key, `anthropic-version` uses the documented `2026-10-21` example, and `content-type`, `anthropic-workspace-id` and the direct-browser header are set (platform.claude.com/docs/en/api/overview).
- **Where the key goes.** It travels only in the Authorization header, to the constant `API_URL`. It is never in a URL, a body, a backup, or a log; the only console call in src/ is a font warning.
- **Response checks.** `sanitizeAudit` clamps boxes to the image, filters letters and practice words to Arabic patterns, and caps lists.
- **Output cap.** `max_tokens` is 16,000 per check.
- **Tests.** Unit tests stub `fetch`. E2E tests route the exact API URL and use fake keys (`sk-ant-test`). No test can bill a real key.
- **Suggestion, not a finding.** A context-level `route(/^https?:/, abort)` in tests/e2e/helpers.ts would fail closed if a mock were ever missed.

**Dependencies against main.**
- package.json changes only the version (0.1.0 to 0.2.0) and adds the `build:windows` script.
- The package-lock.json diff is the two version fields.
- Every lockfile entry resolves to registry.npmjs.org with an integrity hash.
- Only esbuild and fsevents have install scripts.

**Installer.**
- **Rebuild.** Both exes were rebuilt in /tmp/rt/rebuild with the IN-19 flags and are byte-identical to dist-windows. That supports REL-03 for the exes as built here; IV&V still owns the tag rebuild.
- **Static checks:**
  - `go test ./...` passes and `GOOS=windows go vet .` is clean;
  - no net, net/http, crypto/tls, net/rpc or net/smtp in `go list -deps` for amd64 or arm64;
  - the PE import table is kernel32.dll only, and runtime DLLs load with LOAD_LIBRARY_SEARCH_SYSTEM32 after `SetDefaultDllDirectories`;
  - one `asInvoker` manifest per exe;
  - no Edge-data strings;
  - the IN-13 secret pattern count is 0 for all three assets.
- **Wine 9.0 cases** (`/tmp/rt/run-case.sh`, stub msedge.exe logging argv to Z:\tmp\rt\edge-argv.txt):
  - Baseline: exit 0; exactly Qalam.html and two .lnk files appear; launch argv is `--profile-directory=Default` and `--app=file:///C:/users/root/AppData/Local/Qalam/Qalam.html`.
  - `<LocalAppData>\Qalam` as a symlink to a folder outside the prefix: refused, exit 1, the outside folder stays empty. Wine 9 reports the reparse point.
  - `Qalam.html` as a folder: refused, exit 1, nothing written.
  - `Desktop\Qalam.lnk` as a folder: only that shortcut is skipped; Qalam.html and the Start menu shortcut are written; exit 1.
  - The profile token with a space is quoted correctly in the shortcut (`"--profile-directory=Profile 7"`) and passed as one argv element at launch.
- **What it exposes on the machine:**
  - one folder, one HTML file and two shortcuts;
  - no registry writes, no listener, no network, no logs, no stored state;
  - the only foreign read is Local State, bounded and closed at once (main.go:170-180).

**CI permissions.**
- Top-level `permissions: contents: read`.
- No `pull_request_target`, and no `${{ }}` inside `run:`.
- Actions are pinned by tag (AR-8, accepted).
- No release workflow, so the release path is REL-08 (local publish) and the REL-06 controls are not yet in force anywhere.

## 03 / Accepted risks re-checked

- **AR-1.** Confirmed in Chrome 153: pages opened from different folders share one `file://` storage area, both readable and writable. RT-01 shows the stated mitigation does not hold, and asks for an amendment. Surface check S-1 still settles it for Edge on Windows.
- **AR-2.** It interacts with RT-02: an older app reading newer data can blank its landing screen.
- **AR-4.** No sinks today. A CSP with `connect-src https://api.anthropic.com` would cap exfiltration if a sink ever lands. RT-04 puts the sink grep into CI, which is the cheap guard while CSP stays deferred.

## 04 / Limits

- Chrome for Testing stood in for Edge, and Wine 9.0 for Windows. The arm64 exe was checked statically and by rebuild only.
- No real API call was made, by design.
- The installer was not run under a user name with a space or non-ASCII characters. TO-06 IV&V covered that.
- Whether any Edge channel registers HKCU App Paths\msedge.exe (RT-07) was not verified.
- Scratch probes live under /tmp/rt and may be cleared. The runner commands and probe lines above are enough to recreate them.
