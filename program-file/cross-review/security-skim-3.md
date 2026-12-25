VERDICT: PASS WITH FINDINGS

# MER-05 / SECURITY / Skim 3: Qalam at d6b97e6

Program: FLOW | Seat: 03 SECURITY | Date: 2026-12-24
Material (read only): clean export /home/claude/review3 at d6b97e6. Previous pass: red-team.md on d20027de2ade823efce7bc29fe093c08f737a79b. Git comparisons in /home/claude/wt/FLOW by git log, diff and show only.
Defensive only. Probes ran in a scratch copy under /tmp/sec3, report booleans and lengths, and send nothing anywhere. No real Claude API call.

Diff scope: `git diff --stat d20027d d6b97e6 -- src` = 169 files changed, 35978 insertions, 3766 deletions. 337 commits.

Summary: all three checks MET. No CRITICAL, no MAJOR, three MINOR (SK3-01 key in the field's DOM attribute and so in a saved page; SK3-02 CI sink grep fails on a test file; SK3-03 fail-closed network block only in one spec). Red team: RT-01, RT-02, RT-03, RT-05, RT-08 fixed; RT-04 fixed but its sink step now fails (SK3-02); RT-06 part fixed, rest accepted under R-38; RT-07 mitigated by order, residual low.

Asset checked: `dist/index.html` sha256 `35f170152992b58c0edb95644d59d0d7a78532ff034fe19a5372c35718154ba5`, 1,119,882 bytes. It carries the TO-56 hook name `lastLetterFit`, so it is built from current source. Not rebuilt here, to avoid CPU load on the shared host.

## Check 1 / No new network calls: MET

**Source (src/, test files excluded).** `grep -rnE "fetch\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|serviceWorker|new Worker|SharedWorker|importScripts|window\.open|iframe|import\(|new Image|new Audio|\.src *=|src=\{|href=\{|\.href *=|preload|prefetch|location\.(href|assign|replace)|postMessage" src`:

| Site | What | Destination |
|------|------|-------------|
| src/ai/claude.ts:211 | `fetch(API_URL, {method:'POST', ...})` in `callClaude` | `API_URL` = `https://api.anthropic.com/v1/messages` (claude.ts:28). The only network call in src. |
| src/screens/Settings.tsx:194 | `<a href target="_blank" rel="noreferrer">` | `https://platform.claude.com/settings/keys`, on a click only. Present at d20027d. |
| src/screens/Settings.tsx:50 | `a.href = url` | `blob:` URL for Save my progress. Local. |
| src/platform/web.ts:152 | `a.href = url` | `blob:` URL. The platform adapter is imported by no app code (`grep -rn platform src` outside src/platform finds only comments and the link above), so it is tree-shaken out of dist. |
| src/main.tsx:54 | `await import('./App')` | Local module. Inlined in dist as `Promise.resolve().then(()=>k8)` with deps `void 0`. |
| src/core/fonts.ts | `new FontFace(..., url(${...}))` | Four `data:font/woff2;base64` URLs inlined in dist. No remote font. |
| src/audio/sfx.ts:9 | `new AudioContext()` | Synthesised tones. No request. |

None of XMLHttpRequest, WebSocket, EventSource, sendBeacon, service worker, Worker, iframe, window.open, image `src`, `import()` of a URL. URL literals in src: `https://api.anthropic.com/v1/messages` (claude.ts:28) and `https://platform.claude.com/settings/keys` (Settings.tsx:194). Nothing else.

**Diff against d20027d.** Per-file scan of added lines in non-test files (`git diff d20027d d6b97e6 -- <file> | grep '^+'` for the same primitives plus `https?://`, `FontFace`, `navigator.`, `console.`, storage). Added lines with any network effect: none. Added primitives are local only: `navigator.storage.persist()` and a blob link in src/platform/web.ts (not shipped), `import('./App')` in main.tsx, two more `FontFace` data URLs in fonts.ts, `window.location.hash` routes in Celebrate.tsx, StatsBar.tsx and ErrorBoundary.tsx. New files with any reach: `Compose.tsx` (Write about it) and `writingPage.tsx` reach the API only through the existing `auditWriting` -> `callClaude` path, on a button click (Compose.tsx:128, FreeWrite.tsx:28). Not a new destination, but a second screen that sends the page to the API.

**Built dist.** Counts in `dist/index.html` (Python regex over the file):

| Primitive | Count | Note |
|-----------|-------|------|
| `fetch(` | 2 | offset 1226: Vite modulepreload polyfill, fetches only `link[rel=modulepreload]` hrefs. The page has one `<link>`, `rel="icon"` with a `data:image/svg+xml` href, and the app adds none. Offset 873250: `fetch(HB,...)`, `HB="https://api.anthropic.com/v1/messages"`. |
| XMLHttpRequest, WebSocket, EventSource, sendBeacon, serviceWorker, Worker, importScripts, window.open, `import(`, `@import`, `@font-face`, `<img`, `<iframe`, sourceMappingURL, Capacitor | 0 | `iframe` appears twice, both inside React's DOM event table. |
| `<script` tags | 1 | inline `type="module"`. The second match is a string inside React. No `src=`. |
| `<style>` | inline only | no `<link rel=stylesheet>`. |
| `url(` | 5 | four `FontFace` data URLs, one SVG `clipPath:"url(#drop-fill)"`. |

Remote URL hosts in dist: `http://www.w3.org` x13 (XML namespace identifiers in React), `https://reactjs.org` x1 (React's error-decoder message string), `https://platform.claude.com` x1 (the keys link), `https://api.anthropic.com` x1. The same four hosts are in d20027d's dist (`git show d20027d:dist/index.html`), which also had 2 `fetch(`. The only URL the page requests is the API. No remote font, script or style.

Outside dist: native/ (Capacitor shell, R-80 scaffold) is new. Its `capacitor.config.ts` sets `server.hostname: 'localhost'` with no `server.url`, so a native build would load the bundled page, not a remote one. Out of scope for the Surface build.

## Check 2 / The API key never reaches a backup, log, console, URL, dist or export: MET, with one MINOR (SK3-01)

**Every read and write of the key** (`grep -rnE "apiKey" src`, test files excluded):

| Site | Use |
|------|-----|
| src/ai/claude.ts:18 | `ClaudeConfig.apiKey`, documented as memory only (ruling R-54). |
| src/ai/claude.ts:26 | `ClaudeOptions = Omit<ClaudeConfig,'apiKey'>`: the saved and backed-up type has no key. |
| src/ai/claude.ts:113 | `loadClaudeConfig()` returns `apiKey: ''`. It never reads a key from storage. It rewrites `qalam.claude.v1` with the valid options only (drops any `apiKey` or `remember`) and removes `qalam.claude.key` from localStorage and sessionStorage. |
| src/ai/claude.ts:120-124 | `persist()` writes `optionsOf(cfg)` = `{workspaceId, model, effort}`. |
| src/ai/claude.ts:136-140 | `updateClaude()`: a key change updates memory only; `persist()` runs only when an option changes. |
| src/ai/claude.ts:54-63 | `readClaudeOptions()` drops a workspace ID that contains `sk-ant-` or is not `[A-Za-z0-9_-]{0,128}` (R-60). |
| src/ai/claude.ts:200-203 | `callClaude()`: the key goes only into the `authorization` header to the constant `API_URL`. A `fetch` throw (bad header characters included) is caught and replaced by a fixed message (claude.ts:212-215); the original error is not logged. `toError()` builds messages from the status and the server's `error.message` only. |
| src/screens/Settings.tsx:181-184 | the key field: `type=password` unless Show, `autoComplete="off"`, no name, id or form. |
| src/screens/Settings.tsx:266, FreeWrite.tsx:24, Compose.tsx:121 | `!!apiKey.trim()` booleans only. |
| src/core/backup.ts:44-47, 59 | `claudeOptions()` copies `model, effort, workspaceId` only. |
| src/core/backup.ts:165, 189 | restore takes `readClaudeOptions(v.claude)` (a key in a file is ignored) and `applyBackup` calls `updateClaude({...b.claude})`, which keeps the key already in memory. |
| src/platform/mirror.ts:16 | future native mirror excludes `qalam.claude.key`; not shipped in dist. |

Console calls in src (main.tsx:37, fonts.ts:34, wordModel.ts:216, ErrorBoundary.tsx:24, padGate.ts:246, recognizeRun.ts:160) log start, font, recognizer and render errors. None takes the config, and no error message is built from the key. `window.__qalam` (src/debug.ts:20-131) imports nothing from src/ai/. Routes are hash-only (App.tsx:32-39) with no query parsing.

**Probe** (`/tmp/sec3/scripts/probe.cjs`, Chrome for Testing 159.0.8154.112 headless, scratch copy of dist at `/tmp/sec3/pages/LocalAppData/Qalam/Qalam.html`, same sha256). Every http(s) request was intercepted: the API URL got a local 401 mock, anything else aborted. Dummy key `sk-ant-dummy-0000` typed into Settings. Results:

| Probe | Result |
|-------|--------|
| localStorage + sessionStorage hold the key / any `sk-ant-` | false / false. Keys present: `qalam.badges.v1`, `qalam.stats.v1`; sessionStorage empty. |
| URL, document.title hold the key | false, false |
| Test connection (401 mock): message holds the key | false |
| **Save my progress** file `qalam-progress-2026-12-24.json`, 873 bytes | holds key: false; any `sk-ant-`: false; an `apiKey` field: false; `remember`: false. Top level: format, version, app, saved, progress, review, settings, claude, stats, badges. `claude` = model, effort, workspaceId. |
| Save status line holds the key | false |
| `window.__qalam`: 33 names, none matching key/claude/config/api/token/secret; walk of all non-function values (157 nodes) and function sources for the key | no match |
| Console: 1 message in the run; any holds the key or `sk-ant-` | false |
| Another file:// page in a different folder: storage events seen 2, events looking like a key 0, its storage holds the key false | no exposure |
| Same page opens Qalam with `window.open` and reads `w.__qalam`, `w.document`, inputs, calls `stubPadGate` | all `blocked` (SecurityError); Qalam's `window.opener.document` also `blocked` |
| Network | API mock hit 1 (Test connection), other requests 0 |
| **Input `value` attribute** holds the key (password, and after Show) | **true, true**. `document.documentElement.outerHTML` holds the key while Settings is open. See SK3-01. |
| **MHTML snapshot** (CDP `Page.captureSnapshot`, what Save as > Webpage, Single File writes), probe2.cjs | **holds the key: true** with the field as password and as text |

**dist.** `sk-ant-` occurs twice: the `looksLikeKey` detector (`e.includes("sk-ant-")`) and the placeholder `sk-ant-api…`. No `sk-` value of 20+ characters, no `Bearer` literal, no AWS, GitHub, Slack, Google or PEM key pattern, no `wrkspc_` value. `apiKey` occurs 10 times, all code (offsets 871404 to 948324).

Verdict for the check: the key reaches no backup, log, console, URL, storage, dist or export. The one place it lands outside the JS heap is the input's DOM `value` attribute, which only same-window code can read, and which a Save-as of the page would write to disk.

## Check 3 / Every test that could reach the Claude API mocks it: MET

The API is reached only through `callClaude` (src/ai/claude.ts:198-222), which throws before `fetch` when no key is in memory (claude.ts:200). Callers: `auditWriting` (src/ai/audit.ts:226) from `useClaudeCheck` (src/screens/writingPage.tsx:69), used by Free write (FreeWrite.tsx:28) and Write about it (Compose.tsx:128), and `testConnection` (claude.ts:242) from Settings (Settings.tsx:165). All fire on a click only; no effect or timer calls them. So a test can reach the API only if it types a key and then clicks Check with Claude, Claude's Try again, or Test connection.

**E2E specs** (per-spec count of key entry, routes and clicks; `grep` table in the run log):

| Spec | Key typed | Claude action | Mock |
|------|-----------|---------------|------|
| tests/e2e/freewrite.spec.ts:81 | `openWithKey` :85 | Check with Claude :88, :128 | `page.route(API, ...)` :51 via `mockClaude` :84, fulfils 200 |
| tests/e2e/freewrite.spec.ts:138 | `openWithKey` :140 | Check :142, Try again :147 | `mockClaude` 401 :139; `page.unroute(API)` :145 then `mockClaude` 529 :146 before the click at :147. Nothing is clicked between unroute and route. |
| tests/e2e/freewrite.spec.ts:75 | none | button asserted disabled | none needed |
| tests/e2e/compose.spec.ts:177 | `openWithKey` :183 | Check with Claude :189 | `page.route(API, ...)` :139 via `mockClaude` :179 |
| tests/e2e/compose.spec.ts:45, :105, :219, :248; course.spec.ts:352, :400 | none | open Write about it without a key | none needed (no key, button absent or disabled) |
| tests/e2e/retry.spec.ts:146 (RT-15) | `openWithKey` :153 | wrong answers, asserts 0 calls | `page.route('https://api.anthropic.com/**', ...)` :148 |
| tests/e2e/storage.spec.ts (all tests) | `fill(KEY)` :92, :161, :167, :195, :333 | Test connection :93, :334 | `context.route(/^https?:/, abort)` in `beforeEach` :19-21 (fail closed), plus `page.route(API, ...)` :24 (via :73) and :324 |
| tests/e2e/words.spec.ts:437 | `field.fill(KEY)` :460, :484 | none: Save my progress and Load only | no route; cannot reach the API because nothing calls it without a click |

The other 17 specs type no key. Their "Try again" clicks are the exercise retry button, not Claude's.

**Unit tests** (vitest, jsdom, vitest.config.ts:7): src/ai/claude.test.ts stubs global `fetch` with `vi.stubGlobal('fetch', ...)` at :28 (callClaude block) and :164 (key-storage block, which calls `testConnection` :172), and unstubs in `afterEach` (:31, :159). src/ai/audit.test.ts stubs `fetch` through `reply()` :105-118 before each `auditWriting` call (:125, :133). src/core/backup.test.ts sets a key but makes no call. No unit test calls the API without a stub. Fake keys only: `sk-ant-test`, `sk-ant-api03-e2e-...`, `sk-ant-api03-unit-test-key-...`.

**Could a test reach the network unmocked?** Not today. The guard is per spec, though: only storage.spec.ts fails closed for every http(s) host. helpers.ts and the vitest config have no default block, so a future spec that types a key and clicks without a route would send a page image to the real API with a fake key (a 401, no cost). See SK3-03.

## Red-team findings (red-team.md, d20027d)

red-team.md numbers its findings RT-01 to RT-08 (AR-n are accepted risks).

| ID | Sev then | State at d6b97e6 | Evidence |
|----|----------|------------------|----------|
| RT-01 | MAJOR | **Fixed** | Remember removed; key in memory only (R-54). claude.ts:18, :113, :120-124, :136-140; loader deletes `qalam.claude.key` and any key or `remember` in `qalam.claude.v1`. storage.spec.ts:68 runs the red team's own probe page and asserts no key in either store and no key-like storage event. My probe: 0 key-like events. README.md:79 and docs/data-and-privacy.md:30-50 now say other local files can read and change saved data, with no Remember claim. |
| RT-02 | MINOR | **Fixed** | Loaders validate through src/core/stored.ts and per-store cleaners; `ErrorBoundary` (src/screens/ErrorBoundary.tsx, App.tsx:45) and `StartGuard` (main.tsx). storage.spec.ts:243-288 seeds the three red-team crash cases and junk for every key, wrong types and cut-off JSON, on 8 routes. My probe2 seeded the four keys not in that list (`qalam.stats.v1`, `qalam.badges.v1`, `qalam.today.v1`, `qalam.path.open`) with wrong types and cut-off JSON on 8 routes: 0 page errors, 0 crash screens. |
| RT-03 | MINOR | **Fixed** | src/ai/profile.ts:26 history is `{at, issues}`; `cleanProfile` (:67-83) drops page text from older data and `loadProfile` (:85-95) saves it back clean. |
| RT-04 | MINOR | **Fixed, but the sink step now fails** | ci.yml:42-54 runs the T-08 grep; ci.yml:63-84 runs `go test` and `go vet` for both targets. The grep matches src/main.test.ts:14, so the step exits 1 at this commit. See SK3-02. |
| RT-05 | MINOR | **Fixed** | `persist-credentials: false` on all three checkouts (ci.yml:23, :69, :93). `cache: npm` kept (optional in RT-05). |
| RT-06 | MINOR | **Changed: part fixed, rest accepted** | cross-spawn 7.0.6 -> 7.1.2 (51434cc), minimatch 11.0.9 -> 11.0.10 (ed26315). vitest 3.2.7, tinypool 1.1.1, vite 5.4.21, esbuild 0.21.5 unchanged; R-38 accepts the dev-only risk and defers the majors (context/05-decisions.md:61). Not re-audited: `npm audit` sends the dependency tree to the registry, which this skim does not do. |
| RT-07 | MINOR | **Changed: mitigated, not as asked** | tools/windows/edge.go:13-26: HKLM App Paths now comes before HKCU (R-34), table-tested in edge_test.go and run in CI. HKCU is still taken when HKLM names no file, and there is still no check that the path is `...\Microsoft\Edge\Application\msedge.exe`. Residual: a per-user Edge install, or a machine with no HKLM entry. Low. |
| RT-08 | MINOR | **Fixed** | internal/edgeprofile/edgeprofile.go:31-41 decodes the exact keys through `json.RawMessage`; rows LS-21 to LS-29 in the table test, LS-21 now gives `Profile 2`. |

## Other items

**Debug and test hooks in the production build.** `window.__qalam` (src/debug.ts:20) grew from 6 names at d20027d to 33 (counted in the probe). New ones that touch grading or learner data: `stubPadGate` (replaces the pad gate's deps; padGate.ts:318), `RECOGNIZE` (a mutable policy object; recognize.ts:91), `clearWordModels`, `buildWordModel`, `padGateLog` (up to 2000 gate decisions: target word, scores, best and runner-up; padGate.ts:271-285), `scopeBuildLog`, `lastLetterFit`. Nothing in src reads a debug flag from storage, the URL, `import.meta.env` or `navigator.webdriver`; the hook is plain JS on the page's own `window`. From another page opened from disk it is out of reach: in my probe a file:// page in another folder opened Qalam with `window.open` and got `SecurityError` on `w.__qalam`, `w.document` and a `stubPadGate` call; storage.spec.ts:176 shows the same for an iframe. So the hooks can change grading or read gate logs only from Qalam's own window (DevTools, an extension). No cross-page leak or grading change. MINOR hygiene note only, folded into the observations below.

**Storage keys added since d20027d** (`git grep "'qalam\."` at both commits, test files excluded):

| Key | Store | Loader validation |
|-----|-------|-------------------|
| `qalam.stats.v1` | localStorage | `cleanStats` (src/course/stats.ts:203) |
| `qalam.badges.v1` | localStorage | `cleanBadges` (src/course/badges.ts:456) |
| `qalam.today.v1` | localStorage | `cleanToday` (src/course/todayStore.ts:55), all-or-nothing |
| `qalam.path.justDone` | sessionStorage | read once and removed (src/screens/path.ts:229-240) |

Unchanged keys: `qalam.claude.v1`, `qalam.claude.key` (now delete-only), `qalam.practice.v1`, `qalam.writingProfile.v1`, `qalam.settings.v1`, `qalam.course.v1`, `qalam.review.v1`, `qalam.path.open`, `qalam.path.focus`. None of the new keys holds the key or page text. One behaviour change: settings now re-read on every `storage` event (src/core/settings.ts:99-104), so another local page's change to `passScore` (40 to 90, step 5), Check words as I write or its pause takes effect at once instead of at the next start. Same capability as before, within the values Settings itself offers, and covered by docs/data-and-privacy.md:32.

**Backup restore validates its input.** src/core/backup.ts:129-171 `parseBackup`: size cap 2,000,000 before parse (and `File.size` before read, Settings.tsx:66), `format` and integer `version` 1..2, progress only for lessons and parts the course has with bounded integers and dates (:73-101), review only for known items (:104-115), `cleanSettings`, `readClaudeOptions` (a key or `remember` in the file is ignored), `cleanStats` and `cleanBadges` for version 2, `app` by a version regex. `applyBackup` (:185-193) keeps the in-memory key. Today, profile and practice are not in the file. Unit coverage in src/core/backup.test.ts:101-112 (key from the file ignored).

## Findings

Counts: CRITICAL 0, MAJOR 0, MINOR 3.

### SK3-01 / MINOR / The typed key sits in the key field's DOM `value` attribute, so a saved copy of the page holds it

**Where.** src/screens/Settings.tsx:177-187: the key field is a React controlled input (`value={c.apiKey}`). React mirrors a controlled input's value into its `value` attribute, so while Settings is open the key is in `document.documentElement.outerHTML`, for `type=password` as well as after Show.

**Evidence.** probe.cjs: `valueAttrHasKey: true`, `outerHTMLHasKey: true` (password and text). probe2.cjs: a CDP `Page.captureSnapshot` MHTML of the Settings screen, which is what Edge writes for Save as > Webpage, Single File, contains `sk-ant-dummy-0000` (`passwordFieldSnapshotHasKey: true`). Off Settings the attribute is gone (`afterFreeWrite.outerHTMLHasKey: false`). Another file:// page cannot read it (`w.document` blocked), so this is not an AR-1 path.

**Impact.** The key lands on disk only if Cal saves the page while Settings shows the key, or if code in Qalam's own window (an extension, DevTools) reads the DOM. The same pattern existed at d20027d, so this is not a regression. It does weaken the plain reading of "does not save it" in Settings.tsx:196-199 and docs/data-and-privacy.md:48.

**Fix.** Make the field uncontrolled and keep the key out of every attribute:
- drop `value`; give the input a `ref`, set `ref.current.value = getClaude().apiKey` in a `useLayoutEffect` on mount, and keep `onChange={(e) => updateClaude({ apiKey: e.target.value })}`;
- do not use `defaultValue` (React writes it to the attribute on mount);
- add to storage.spec.ts:68 after `field.fill(KEY)`: `expect(await field.getAttribute('value') ?? '').not.toContain(KEY)` and `expect(await page.content()).not.toContain(KEY)`, once with the field hidden and once after Show.

### SK3-02 / MINOR / CI's T-08 sink grep matches a test file, so that step fails at this commit

**Where.** .github/workflows/ci.yml:42-54 greps all of `src/`, test files included. src/main.test.ts:14 (added in b0a6c05, 2026-12-12) has `document.body.innerHTML = '<div id="root"></div>';`.

**Evidence.** Running the CI grep in /home/claude/review3 prints `src/main.test.ts:14:  document.body.innerHTML = '<div id="root"></div>';` with `rc=0`, which the step turns into `exit 1`. `npm run check` (package.json:19) does not run the grep, so local checks pass and the failure shows only in CI. I did not see CI's own result for this commit.

**Impact.** No shipped sink: the match is in a test file that is not bundled, and the shipped-code grep is otherwise empty. But a guard that is red for an unrelated reason gets ignored or removed, and it is the stand-in for the deferred CSP (AR-4).

**Fix.**
- src/main.test.ts:14: `document.body.replaceChildren(Object.assign(document.createElement('div'), { id: 'root' }));` This keeps the grep strict over test files too.
- Add the grep to `npm run check` (for example a `check:sinks` script run first), so it fails before a push.
- Confirm the CI result on the branch head after the change.

### SK3-03 / MINOR / The fail-closed network block is per spec, not a default

**Where.** Only tests/e2e/storage.spec.ts:19-21 blocks every http(s) host. tests/e2e/helpers.ts and playwright.config.ts have no default block, and vitest.config.ts has no setup file, so an unstubbed `fetch` in a unit test would use Node's real `fetch`.

**Evidence.** Check 3: every test that can reach the API mocks it today, so this is a guard gap, not a live leak. The red team raised it as a suggestion (red-team.md:286); it was adopted in one spec only.

**Impact.** A future spec that types a key and clicks Check with Claude without a route would send a page image and a fake key to the real API. CLAUDE.md requires the mock, and nothing enforces it.

**Fix.**
- tests/e2e/fixtures.ts: `export const test = base.extend<{ failClosed: void }>({ failClosed: [async ({ context }, use) => { await context.route(/^https?:/, (r) => r.abort()); await use(); }, { auto: true }] });` and import `test` from it in every spec. Page-level `page.route(API, ...)` mocks still take precedence, as storage.spec.ts already relies on.
- vitest: add `setupFiles: ['src/test-setup.ts']` with `beforeEach(() => vi.stubGlobal('fetch', () => Promise.reject(new Error('unmocked fetch'))))`. Tests that stub `fetch` themselves override it.

### Observations (no action required)

- **O-1.** `window.__qalam` now exposes grading internals (`stubPadGate`, a mutable `RECOGNIZE`, `clearWordModels`) and `padGateLog` (up to 2000 recent gate decisions). These are reachable only from Qalam's own window; another file:// page is blocked (Other items). If this ever changes (a CSP relaxation, `--allow-file-access-from-files`, or a hosted build), install the hook only in test builds.
- **O-2.** Settings now apply another window's change at once through the `storage` event (settings.ts:99-104). Same reach as before under the docs' "can read and change", bounded by `cleanSettings`.
- **O-3.** native/ (Capacitor scaffold) adds no network origin to the web build. Its mirror rule (src/platform/mirror.ts) excludes only `qalam.claude.key`, which is right while the key stays out of storage.
- **O-4.** RT-07 residual: HKCU App Paths is still trusted when HKLM names no file. Add the basename and folder check from RT-07 when the installer is next touched.

## Limits

- Chrome for Testing 159.0.8154.112 headless stood in for Edge on Windows. The MHTML snapshot stands in for Save as > Webpage, Single File; Webpage, Complete was not tested.
- dist was not rebuilt from source (CPU limit on the shared host). CI's stale-dist check covers it.
- `npm audit` was not run, because it sends the dependency tree to the registry. RT-06's state comes from lockfile versions and R-38.
- `go test` was not run locally. CI runs it (ci.yml:80).
- No real API call was made. Every probe intercepted all http(s) traffic; the API URL got a local mock and nothing else was requested (`otherAborted: 0`).
- Scratch files were under /tmp/sec3 (probe.cjs, probe2.cjs, other.html, the copied page, the backup file) and were deleted after the run. The scripts' logic is described above and is enough to recreate them.
