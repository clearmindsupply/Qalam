VERDICT: PASS WITH FINDINGS | TO-24 | second independent IV&V (B), round 1, head 7f1b83f | confidence: high

Material: git worktree /home/claude/wt/TO-24, branch wt/TO-24, seat commits fb049bc and 7f1b83f over ef6729a (11 files). Every check ran on a clean `git archive` export of 7f1b83f under /tmp/ivvb24/co (node_modules symlinked, not modified), never in the worktree. TO-24-ivv-a.md was not opened. Browser: Google Chrome for Testing 153.0.8010.12 at /usr/bin/google-chrome (stands in for Edge), launched by hand without automation flags under my own Xvfb display for the disk, restore and password-manager runs, and headless for the attack runs. Node 22.23.5. Fake keys only. Every request to api.anthropic.com was fulfilled by a mock; every other http(s) request was aborted, behind a dead proxy. Scripts and logs: verification/TO-24-ivv-b/.

Why PASS WITH FINDINGS: all six criteria are met, and the key control held in every attack and every disk scan. Two MINOR findings remain: one sentence about when the key is sent leaves out the Try again button (F-1), and a key pasted into the Workspace ID field by mistake is saved (F-2).

## Criteria

| AC | Result | Evidence |
|----|--------|----------|
| 1 No code path reads or writes the key in Web Storage (grep plus unit tests) | MET | Grep of src (tests excluded): claude.ts touches Web Storage only at :73 (`getItem(CFG_KEY)`), :87 and :114 (`setItem(CFG_KEY, ...)`, options only), :90 (`removeItem(CFG_KEY)`), :96 and :101 (`removeItem(OLD_KEY)`). `apiKey` is read only in Settings.tsx:153 and :222, FreeWrite.tsx:23, Compose.tsx:111, and claude.ts:192-195 (the authorization header). backup.ts:35-50, :137, :155 carry options only. No IndexedDB, Cache Storage, cookie, history state, `window.name`, `postMessage`, `window.open` or `getEntriesByType` in src or in the built dist (dist holds `qalam.claude.key` once, in the delete). Unit: claude.test.ts:138 (spies on every Storage method; typing the key a character at a time plus mocked `testConnection()` makes zero calls), :152, :174, :182, :264. My 9 mutations of claude.ts were all caught (table under CHECKS RUN). |
| 2 Keys stored by builds 1 to 3 in either store are removed on load (unit test per shape) | MET | Shapes come from the code each build shipped: v0.1.0, test build 1 (d20027d) and test build 2 (e06c975) all carry claude.ts blob eb5cd1e (= 0038e84): `qalam.claude.v1` with `apiKey` and `remember:true` by default, or `apiKey:''`, `remember:false` plus `qalam.claude.key` in sessionStorage. The build 3 candidate (ef6729a, blob 6a5d9a8) keeps options in localStorage and the key in sessionStorage. claude.test.ts:198-231 has one case per shape plus the mixed case; :233 and :250 cover hostile values and a fresh module load. E2e storage.spec.ts:187. My own run (shapes.cjs) drove the real build 2 and ef6729a pages through their own Settings (key, workspace `wrkspc_01IVVBtest`, Opus, Thorough; remember on and off), then opened this version in the same tab from another folder: no key in either store, `qalam.claude.v1` = `{"workspaceId":"wrkspc_01IVVBtest","model":"claude-opus-5-5","effort":"high"}` in all three cases, and Settings shows those options with an empty key field. |
| 3 Profile scans find the fake key in no file at any of the four points | MET | disk.cjs, 7 complete runs on this version: Qalam as an `--app=` window and as a normal tab; ends by Browser.close, SIGTERM and SIGKILL; "continue where you left off", plus one SIGTERM run with the default start-up setting. Each run types the key with Show on (text field), runs Test connection, a free write Check (pen ink, mocked), moves through 5 routes and back, reloads, types the key again and runs Test connection, then ends the browser, starts it again and closes it normally. 19 whole-profile scans per run (open, every 4 s at each step; after the end; next start; after its normal close): 0 hits in 133 scans of up to 208 files. Positive control, same harness on ef6729a: found in Default/SessionStorage and -wal at every point, after SIGTERM, after SIGKILL, and (after SIGKILL) still after the next normal close. Scanner self-test: raw, UTF-16LE/BE, base64 (3 alignments, both encodings), zstd frames parsed to their exact end, gzip, zlib, snappy (LevelDB tables, framed), LevelDB logs, and SQLite rows read from a scratch copy; it finds every planted form and no false positive. Restored tabs (tab mode, normal close and SIGTERM) came back `back_forward` with an empty field and no key in any store. |
| 4 A framing page reads no key from Qalam in a frame (measured) | MET | attack.cjs: hostile.html in another folder frames Qalam; the key is typed into the frame and Test connection runs. The framing page's own localStorage and sessionStorage hold no key; `contentDocument` is null; reaching the frame's document, inputs, `__qalam`, `fetch`, storage, `location.href`, `name`, `history` and `performance` each throws SecurityError; three postMessage probes get no reply. After it points the frame at its own probe file, the probe reads no key in either store. The same page opening Qalam with window.open: the same SecurityErrors, and after it navigates that window to its probe, nothing. Also nothing for a probe tab open before Qalam (no storage event at all), a probe tab opened later, and a probe opened in Qalam's own tab (back to Qalam: `back_forward`, empty field). E2e storage.spec.ts:156 passes here and fails on the ef6729a dist. |
| 5 Every user-facing statement about the key and stored data is listed with the code or measurement that makes it true | MET, with F-1 | Table below. Every statement is true as measured except the omission in F-1. |
| 6 tsc, eslint, prettier, vitest, e2e green; dist reproducible | MET | tsc 0; eslint 0; prettier 0; vitest 20 files, 189 of 189; `npm run build` twice gives e2515246f1ac...d14ed, byte-identical to the committed dist. storage, freewrite, compose and words specs with `--workers=1`: 18 of 18 passed (4.3 m). The full-suite and course-writing runs in the seat report were not repeated (my order names these four specs). |

Other TO-24 execution items: R-47 navigation logic and tests removed (no `isReload`, `cleanKey`, `MAX_KEY`, `getEntriesByType` in src or dist); hash routes keep the key and a reload drops it (storage.spec.ts:68, disk.cjs); specs that seeded a key now type it in Settings (helpers.ts `openWithKey`; no test hook for the key exists, and none was added); `autoComplete="off"` kept; code comments in claude.ts:17, :25, :37-44, :60-69, :111, :126 match the code; F-3 to F-6 of the TO-19 second record applied (CHANGELOG.md:44 "earlier version", CHANGELOG.md:45 letters and words, README.md:44 record text verbatim, README.md:172 covers Test connection). Commits carry Conventional Commit prefixes and the program trailer lines. No new dependency; installer and CI untouched.

## Statements about the key and stored data

| Where | Statement | Result | What makes it true |
|---|---|---|---|
| Settings.tsx:169-170; README.md:46, :172; CHANGELOG.md:44 | The key is kept in memory for this / the open Qalam window only | TRUE | claude.ts:108 `cfg`, :105 returns `apiKey: ''`; disk.cjs page state: no store, URL, history entry, `window.name`, performance entry or cookie holds it at any step; a new window has none (storage.spec.ts:68) |
| Settings.tsx:170; README.md:172; CHANGELOG.md:44 | Qalam does not save it in Edge's storage | TRUE | AC 1 and AC 3; IndexedDB and Cache Storage empty; Login Data 0 rows |
| same | ... or in a progress file | TRUE | backup.ts:35, :50, :137, :155; backup.test.ts; words.spec.ts:295 passed |
| same | Paste it again each time you open or reload Qalam | TRUE | reload, new open, back and a restored tab all give an empty field (disk.cjs, attack.cjs, storage.spec.ts:68 and :136) |
| Settings.tsx:171; README.md:172; CHANGELOG.md:44 | Sent only to api.anthropic.com, when you tap Check with Claude or Test connection | TRUE for the host; INCOMPLETE for the trigger (F-1) | Every run's request log: the key only in the authorization header of POST api.anthropic.com/v1/messages, never in a URL or body, and no other request. Try again also sends it. |
| README.md:172 | For Check with Claude: ink picture, "meant to write" text, recurring patterns; for Test connection: a one-line test message | TRUE | audit.ts:217-241; claude.ts:226-234 |
| README.md:46; CHANGELOG.md:44 | Any key an earlier version saved (there) is deleted the first time this version opens | TRUE for Edge's storage as pages see it | AC 2; migrate.cjs (see O-1 for the bytes on disk) |
| CHANGELOG.md:44 | The Remember the key setting is gone; other HTML files could read a saved key | TRUE | No `remember` in `ClaudeConfig`; storage.spec.ts:75; RT-01 |
| README.md:46 | Other local files share and can change Qalam's saved data; the list of what is saved; a bad value is dropped | TRUE | Shared file:// localStorage confirmed again (attack.cjs case 6: a probe in another folder plants values that Qalam reads); keys in src are the 7 listed; stored.ts loaders |
| README.md:44 | Progress is lost if you clear site data, or if another HTML file changes it | TRUE | as above |
| CHANGELOG.md:45; README.md:172 | Free write keeps only the recurring patterns, the page count, the time and mistake count of the last 30, and the practice letters and words | TRUE | profile.ts:22-27, :127-149 (labels are fixed strings plus a letter); practice.ts:9-24 |
| Settings.tsx:43, :75-76, :94; README.md:101; CHANGELOG.md:26 | The key is not in, and never saved in, the progress file; it stays as it is when a file loads | TRUE | backup.ts; words.spec.ts:295 checks the field after a load and both stores |

## Findings

- **F-1 [MINOR] "Sent only ... when you tap Check with Claude or Test connection" leaves out Try again.**
  - Where: Settings.tsx:171, README.md:172 (first sentence), CHANGELOG.md:44.
  - Why: after a failed check, the error panel's Try again button (writingPage.tsx:256-258) calls the same `check` (FreeWrite.tsx:78, Compose.tsx:172), which sends the key and the page to api.anthropic.com. The trigger list is not exhaustive. The host claim is true.
  - Fix: in all three places, "when you tap Check with Claude (or Try again after a check that did not go through) or Test connection". No code change.

- **F-2 [MINOR] A key pasted into the Workspace ID field is saved in shared storage.**
  - Where: Settings.tsx:181 (`updateClaude({ workspaceId: e.target.value })`, the field right under the key field), claude.ts:54 (the workspace pattern `^[A-Za-z0-9_-]{0,128}$` accepts an `sk-ant-api03-...` value up to 128 characters).
  - Measured (wsfield.cjs): a 110-character fake key typed into Workspace ID is written to `qalam.claude.v1` at once, readable by any local HTML file, comes back after a reload, and would be sent as the `anthropic-workspace-id` header. A mis-tap with the pen is enough. The docs' "Qalam does not save it in Edge's storage" is true for the key field only.
  - Fix: in `readClaudeOptions`, drop a `workspaceId` that starts with `sk-ant-`, so a stored one is removed on load; in the Settings field, do not pass such a value to `updateClaude`, and show "That looks like an API key. Paste it in the API key field." Add one unit test (stored value dropped) and one e2e step (typed value not stored). If the PM rules this outside TO-24, route it to the next security order.

## Observations (no finding)

- O-1. Bytes of an old key after this version deletes it. migrate.cjs: test build 2 with its default (remember on) saves the key; at the next open this version deletes it, and both stores read clean at once. The bytes stay in Default/LocalStorage while the browser runs, and through a SIGTERM or SIGKILL end, and leave at the next normal close (3 runs, 3 further starts each). The docs claim only the deletion, which is exact. Separately, the ef6729a control shows a session key from an older build surviving a SIGKILL and the next normal close; this version cannot reach a session that is not restored. The seat's concern 1 stands: the build 3 message should tell Cal to delete in the Console any real key he pasted into an earlier build and make a new one.
- O-2. README.md:172 opens "What leaves the device", in the Claude section. tts.ts:26-40 prefers Edge's Online (Natural) voices, which are cloud voices. Not about the key and not new in TO-24 (seat concern 2); route to the docs order.
- O-3. Password field. pm.cjs: opened from disk, chrome://password-manager-internals logs "Security origin cannot access password manager" and makes no save decision; Login Data 0 rows. Control, the same file over http://127.0.0.1: "OnDynamicFormSubmission", "Decision: ASK the user", "Show password prompt". The field has type password, `autocomplete="off"`, `spellcheck="false"`, no name, no id, no form. Fine for file://; revisit if Qalam is ever served (seat concern 3).
- O-4. While Settings shows the key, React mirrors it into the input's `value` attribute. Only Qalam's own document can read it (frame and opener access throw SecurityError); no disk effect in any scan.
- O-5. Not measured: Edge's text prediction on the field while Show makes it a text field. Microsoft describes it for "long-form editable text fields" (Edge policy TextPredictionEnabled). `spellcheck="false"` is set. Adding `writingsuggestions="false"` (Edge 124+) would close the question cheaply.
- O-6. Carried: context/02-architecture.md:67-68 still describe Remember the key (R-48, final context refresh). TO-21.md:53 tells its seat to "seed any key in sessionStorage"; after TO-24 merges, this version deletes such a seed on load, so the PM should point TO-21's specs at `openWithKey`.
- O-7. storage.spec.ts :68, :156 and :187 fail against the ef6729a dist and :136 passes, as the seat reported; the new specs discriminate.
- O-8. The probes report `perfHasTag: true` only in the frame and popup cases: the tag is in the probe's own URL query, which I put there. Not a leak.

## CHECKS RUN

```
git -C /home/claude/wt/TO-24 archive 7f1b83f | tar -x -C /tmp/ivvb24/co   (worktree clean, HEAD 7f1b83f)
npx tsc --noEmit                                   exit 0
npx eslint .                                       exit 0
npx prettier --check .                             exit 0
npx vitest run                                     exit 0, 20 files, 189 passed
npm run build (x2); sha256sum; cmp with committed  exit 0, e2515246f1ac873d626cac7f30447bcb39160dcbcb6eae466d2e615d405d14ed both times, IDENTICAL
CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/storage.spec.ts tests/e2e/freewrite.spec.ts tests/e2e/compose.spec.ts tests/e2e/words.spec.ts --workers=1   exit 0, 18 passed
same storage.spec.ts against the ef6729a dist (copy)  exit 1, 3 failed (:68, :156, :187), 3 passed
grep sweep of the diff (dist excluded) for U+2014, U+2013, TODO, TBD, XXX, FIXME, [insert, lorem   no match
grep of dist for qalam.claude.key 1, getEntriesByType 0, indexedDB 0, caches. 0, document.cookie 0, pushState 0, window.open 0, postMessage 1 (React scheduler MessageChannel)
git show <rev>:src/ai/claude.ts for v0.1.0, d20027d, e06c975, ef6729a, 9c8243b, eae30c0, 0038e84, 5e6da8e, d257220, c7cdcdb   shapes as in AC 2
node scan.cjs /tmp <key> --selftest                exit 0, every form found, no false positive
mutate.py (scratch copy; claude.test.ts, stored.test.ts, backup.test.ts; restored, cmp exit 0):
  M1 persist also writes the key to sessionStorage           exit 1, 1 failed
  M2 load returns the old session key                        exit 1, 1 failed
  M2b load reads the old session key before deleting it      exit 1, 1 failed
  M3 no sessionStorage delete                                exit 1, 6 failed
  M4 no localStorage delete of the old name                  exit 1, 2 failed
  M5 persist writes the whole config (key) to localStorage   exit 1, 1 failed
  M6 v1 not rewritten when it holds a key                    exit 1, 6 failed
  M7 load takes apiKey from v1                               exit 1, 3 failed
  M8 persist on every keystroke                              exit 1, 2 failed
disk.cjs, this version: app close, app term, app kill, tab close, tab term (x2, one cut short by an outside SIGTERM to the runner after its post-end scan), tab kill, tab term with default start-up   exit 0 each; 0 hits
disk.cjs, ef6729a control: tab term, tab kill      exit 0; hits at every point (first attempts exit 1 at the re-type step, since that build keeps the key through a reload; harness fixed to clear the field first)
migrate.cjs build 2 -> this version: close, term, kill    exit 0 each (O-1)
attack.cjs                                          exit 0 (AC 4)
shapes.cjs                                          exit 0 (AC 2)
pm.cjs file:// and http://127.0.0.1 control         exit 0 each (O-3)
wsfield.cjs                                         exit 0 (F-2)
```

## LIMITS

- Chrome, not Edge. Chrome for Testing 153 on Linux stood in for Edge on Windows. SIGTERM stands in for a Windows shutdown or sign-out (Chromium's SessionEnding path, per the TO-19 second record), SIGKILL for a crash or power loss. Edge's own password manager, Startup boost, sleeping tabs, text prediction and a real Windows restart were not run. Surface check S-1 can repeat the scan on the Surface.
- Process memory is outside the scan: the page file, hibernation file and crash dumps can hold it. The docs make no claim about them. Neither does any doc mention the Windows clipboard history, which keeps a pasted key if enabled.
- No real request to api.anthropic.com was made, so whether Edge keeps any part of a real response or connection on disk was not measured.
- The scanner does not decode brotli, and reads SQLite rows only through a copy of each database and its -wal; free-page bytes are covered by the raw scan.
- Shared host: another IV&V ran browser tests at the same time (load up to 4 on 2 cores). All my browser runs used their own profile folders and their own X display.
