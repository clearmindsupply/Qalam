# TO-24 report / SECURITY / Keep the Claude key in memory only

Program PATH | Seat SECURITY (opus) | 2026-12-07 | worktree /home/claude/wt/TO-24, branch wt/TO-24 from feat/full-course at ef6729a. Not pushed. No agents dispatched.

## STATUS

DONE. All six acceptance criteria are met. The key lives only in a module-level value in src/ai/claude.ts. No code path reads it from or writes it to localStorage or sessionStorage, and every key that 0.1.0 and test builds 1 to 3 stored is removed on load. Profile scans found the fake key in no file while Qalam was open, after a normal close, after SIGTERM, or after SIGKILL. A page that frames Qalam, or opens it with window.open, read no key. tsc, eslint and prettier are clean. Vitest passes 189 of 189. E2e passes 82 of 82 without course-writing, and course-writing alone passes 50 of 50 with `--workers=1`. Two builds of a clean export match the committed dist byte for byte.

## COMMITS

| Commit | What |
|---|---|
| fb049bc | fix: keep the Claude key in memory only (R-54). Code, unit and e2e tests, Settings note, dist rebuilt |
| 7f1b83f | docs: say only what Qalam does with the key, and fix the stored-data lines (R-54). README and CHANGELOG, F-3 to F-6 |

## FILES

- src/ai/claude.ts. `cfg` is the only place the key exists. `loadClaudeConfig()` (:70) reads `qalam.claude.v1` only to keep the valid options. It rewrites that value when it differs from the clean options, which drops any `apiKey` or `remember` field. It then removes `qalam.claude.key` from localStorage (:96) and from sessionStorage (:101), and always returns `apiKey: ''`. The R-47 `isReload()` check, `cleanKey` and `MAX_KEY` are gone. `persist()` (:112) writes the options only. `updateClaude()` (:127) now saves only when an option changes, so typing the key makes no storage call at all. `SESSION_KEY` is renamed `OLD_KEY` and is only ever deleted. The comments on `ClaudeConfig.apiKey`, `OLD_KEY` and `loadClaudeConfig` say this.
- src/ai/claude.test.ts. The R-47 navigation helper and its tests are removed. The new "where the key is kept (ruling R-54, red team RT-01)" block has 11 tests (:138 to :264), listed under EVIDENCE 1 and 2.
- src/screens/Settings.tsx (:169-171). The key note says only R-54's claims. The field is unchanged: `type="password"` (Show makes it text), `autoComplete="off"`, `spellCheck={false}`, with no name, no id and no form.
- tests/e2e/helpers.ts. New `FAKE_KEY` and `openWithKey(page, route)`. It opens Settings, types the key, and moves to the route by hash. No test hook for the key existed, so none was added.
- tests/e2e/storage.spec.ts. The R-47 test is replaced. The spec has four key tests (:68, :136, :156, :187) plus the two hostile-storage tests, which are unchanged.
- tests/e2e/freewrite.spec.ts and compose.spec.ts. These specs seeded sessionStorage and reloaded. They now use `openWithKey`.
- tests/e2e/words.spec.ts. The backup test types the key again after its reload. It then checks that the field still holds the key after a load, and that no store holds it.
- README.md :44, :46, :172 and CHANGELOG.md :44, :45. See EVIDENCE 5.
- dist/index.html. Rebuilt; sha256 e2515246f1ac873d626cac7f30447bcb39160dcbcb6eae466d2e615d405d14ed.
- program-file/reports/TO-24-measure/. scan.cjs, disk.cjs, migrate.cjs, attack.cjs, pm.cjs, probe.html, hostile.html, run.sh, results-run1.txt and results.txt. The scripts are based on verification/TO-19-second/. To repeat the runs: `run.sh /home/claude/wt/TO-24 7f1b83f ef6729a <log>`.

## EVIDENCE

**1. No code path reads or writes the key in Web Storage (grep plus unit tests). MET.**
- Grep over src, tests excluded. Every Web Storage call in claude.ts uses `CFG_KEY`, except two `removeItem(OLD_KEY)` calls. Only `localStorage.setItem(CFG_KEY, clean)` (:87) and `localStorage.setItem(CFG_KEY, JSON.stringify(optionsOf(cfg)))` (:114) write anything, and both write options only. Outside claude.ts, `apiKey` is read only in Settings.tsx :153 and :222, FreeWrite.tsx :23 and Compose.tsx :111, and none of these touches storage. backup.ts copies options only (`claudeOptions`, :35). The built dist holds the string `qalam.claude.key` once (the constant both deletes use) and no `getEntriesByType`.
- Unit tests. "typing the key and using it touches no Web Storage at all" spies on every Storage method. It types the key one character at a time, runs `testConnection()` against a mocked fetch, and records zero storage calls. "no call reads the key from Web Storage or writes it there, whatever is changed" checks that no call carries the key and that the old name appears only in `removeItem`. "the key is gone when the page loads again" re-imports the module, as a reload would. "keeps the key in memory when storage is blocked" makes every storage call throw.
- Mutations, each in scratch and then restored (cmp clean). Writing the key to sessionStorage in `persist`: 3 tests fail. Reading `qalam.claude.key` on load: 8 fail. Dropping the sessionStorage delete: 6 fail. Dropping the localStorage delete: 2 fail. Keeping a v1 value that holds `apiKey`: 6 fail.
- E2e, storage.spec.ts :68. After typing the key and a mocked Test connection, `sessionStorage.length` is 0. No localStorage or sessionStorage value holds the key, read from Qalam or from a probe page in another tab. The probe saw no storage event that looked like a key.

**2. Keys stored by builds 1 to 3 in either store are removed on load (one unit test per shape). MET.** The `SHAPES` table in claude.test.ts (:221) has one case per shape. (a) 0.1.0 and builds 1 and 2 with "remember" on: `{apiKey, ..., remember: true}` in localStorage. (b) The same builds with "remember" off: `{apiKey: '', remember: false}` in localStorage and the key in sessionStorage. (c) Build 3: the options in localStorage and the key in sessionStorage. (d) "remember" turned on and then off: a key in both stores. In every case the key is gone from both stores, `remember` is gone, and the options are kept. Two more tests: "also cleans unreadable or hostile config values" covers a cut-off JSON value that still holds a key and a planted `qalam.claude.key` in either store. "runs the migration when the app starts" covers a build 3 session key after a fresh module load. In e2e, storage.spec.ts :187 seeds the build 1 and 2 value and then the build 3 session key with a reload (which build 3 would have kept), and both are deleted. Every claude.ts before TO-19 (9c8243b, eae30c0, 0038e84) uses `qalam.claude.v1` for localStorage and `qalam.claude.key` for sessionStorage. 0.1.0 and builds 1 and 2 carry the 0038e84 version. The TO-19 second record also found that `qalam.claude.v1` is the only localStorage name that ever held the key.

**3. Profile scans find the fake key in no file at any of the four points. MET.** disk.cjs launches Chrome 153 headless by hand, with no `--enable-automation`. It uses a persistent profile with "continue where you left off" and a mocked API. The script clicks Show, pastes the key, clicks Hide, runs Test connection, then moves to free write and back by hash route, and confirms the key is still in the field. scan.cjs searches every file in the profile for the key tag as ASCII, as UTF-16LE, as base64 at all three alignments, and inside zstd frames. Its self-test hits all four forms, including a zstd frame that holds the tag only through a back-reference. There were two full runs, results-run1.txt and results.txt (written by run.sh), and they agree.

| Point | Positive control: build 3 candidate (ef6729a) | This version (7f1b83f) |
|---|---|---|
| Open, scanned every 2 s for 40 s | Found: Default/SessionStorage-wal from about 4 s | Not found in any of 180 files, in all three runs |
| After a normal close (Browser.close) | not run | Not found |
| After SIGTERM | Found: SessionStorage-wal, and still there through the next start | Not found |
| After SIGKILL | not run | Not found |
| Later start, then a normal close | Gone after the normal close | Not found in any run. After the normal and SIGTERM ends, the Qalam tab came back with an empty field; after SIGKILL, Chrome opened a new tab page |

`Login Data` had 0 rows in every run. The control run shows that the scanner and the run method find a key when one is on disk.

**4. A framing page reads no key from Qalam in a frame (measured). MET.** storage.spec.ts :156 and attack.cjs. hostile.html, saved in its own folder, frames Qalam. The key is typed into the frame and Test connection runs twice. The framing page finds no key in localStorage or sessionStorage. Each attempt to reach the frame's document, inputs, `fetch` or `__qalam` throws SecurityError, because Chromium gives each file:// document its own origin. A postMessage got no reply. The same page opening Qalam with window.open was blocked the same way, and after it moved that window to another file, that file read nothing. Other cases read no key either: a probe opened in Qalam's own tab after the key was typed, a probe in another tab, and a probe opened later. The key went out only on requests to api.anthropic.com/v1/messages, in the authorization header, and never in a URL or a body. Control on ef6729a: the framing page read the key from sessionStorage (TO-19 F-2 reproduced), and so did the probe opened in the Qalam tab.

Password field check. pm.cjs logs from chrome://password-manager-internals. On file://, Chrome logged "Security origin cannot access password manager" and made no save decision. Control, the same file served from http://127.0.0.1: the password manager parsed the field, saw a dynamic form submission, and logged "Decision: ASK the user" and "Show password prompt". So a password field with autocomplete off would invite a save prompt on a website. Opened from disk, as Qalam runs, the password manager is off for the page. The field also has no name, no id, no form and no autocomplete token that names a password.

**5. Every user-facing statement about the key and stored data, with what makes it true. MET.**

| Where | Statement | What makes it true |
|---|---|---|
| Settings :169-171, README :46 and :172, CHANGELOG :44 | The key is kept in memory for this (the open Qalam) window only | claude.ts `cfg`; `loadClaudeConfig` returns `apiKey: ''`; unit "the key is gone when the page loads again"; e2e :68 (a new window has no key) |
| Settings, README :172, CHANGELOG :44 | Qalam does not save it in Edge's storage | EVIDENCE 1; scans at four points (EVIDENCE 3); Login Data 0 rows; password manager off on file:// |
| Settings, README :172, CHANGELOG :44 | ... or in a progress file | backup.ts `claudeOptions` (:35, :50, :137); backup.test.ts; words.spec backup test |
| Settings, README :172, CHANGELOG :44 | Paste it again each time you open or reload Qalam | e2e :68 (a reload empties the field and free write asks for the key) and :136 (a new open, and back from another page) |
| Settings, CHANGELOG :44 | Sent only to api.anthropic.com, when you tap Check with Claude, Try again after a check that did not go through, or Test connection (corrected in fix round 1; the round 0 text left out Try again) | `callClaude` fetches only `API_URL` (:203), and it has two callers. One is `auditWriting` (audit.ts :225). It is called from `check` in writingPage.tsx :136, and `check` is wired to two buttons: Check with Claude (FreeWrite.tsx :136, Compose.tsx :243) and Try again in the error panel (writingPage.tsx :256, through `onRetry` at FreeWrite.tsx :78 and Compose.tsx :172). The other caller is `testConnection` (:226). Also the attack.cjs request log, and freewrite.spec.ts, where a 401 is followed by Try again |
| README :172 | What leaves the device: your key and a request, sent to api.anthropic.com only on those two taps; Check with Claude sends the ink picture, the "meant to write" text and the recurring patterns; Test connection sends a one-line test message (F-6) | audit.ts :217-241; claude.ts `testConnection` |
| README :46, CHANGELOG :44 | Any key an earlier version saved is deleted the first time this version opens (F-3: "earlier version", not "test build") | EVIDENCE 2; migrate.cjs shows both stores clean on first load (see LIMITS 3 for the bytes on disk) |
| README :46 | The key is not in the saved data that other HTML files can read | EVIDENCE 1 and 4 |
| README :44 (F-5) | Progress is lost if you clear Edge's site data, or if another HTML file changes it | Shared file:// storage (RT-01 record); stored.ts loaders drop a bad value (RT-02) |
| CHANGELOG :45 (F-4) | Free write keeps the letters and words you last chose to practice, the recurring mistakes, the page count, and the time and mistake count of each of the last 30 | practice.ts :11-17; profile.ts history `{at, issues}` (TO-19 RT-03, verified) |
| Settings :43, :75, :94; README :101; CHANGELOG :26 | The key is not in, and never saved in, the progress file; it stays as it is when a file loads | backup.ts; backup.test.ts "a key inside a file is ignored"; words.spec checks the field after a load |
| CHANGELOG :44 | The Remember the key setting is gone; other files could read a saved key | No `remember` in `ClaudeConfig`; e2e :68 checks the text is absent; RT-01 |

The sentences that F-1 and F-2 were about are gone: Edge's session data copy, the start-up setting, clearing the field before close, and "unless one is opened in the Qalam window". Nothing they described exists any more. A grep of the added lines (ef6729a..7f1b83f, dist excluded) finds no U+2014, no U+2013, and no to-do or insert markers.

**6. tsc, eslint, prettier, vitest, e2e green; dist reproducible. MET.**
```
npx tsc --noEmit                    exit 0
npx eslint .                        exit 0
npx prettier --check .              exit 0
npx vitest run                      20 files, 189 passed
npm run build x2 in a git-archive export of 7f1b83f   both e2515246..., equal to the committed dist
CHROME_PATH=/usr/bin/google-chrome npx playwright test <every spec but course-writing> --workers=1   82 passed (9.0 m)
CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/course-writing.spec.ts --workers=1   50 passed (16.5 m)
New storage.spec key tests against the ef6729a dist: :68, :156 and :187 fail; :136 passes (build 3 also dropped the key on navigate and back)
```

## LIMITS

1. Chrome, not Edge. Chrome for Testing 153, headless on Linux, stood in for Edge on Windows. SIGTERM stands in for a Windows shutdown or sign-out (as the TO-19 second record explains). The password-manager result is Chrome's. Edge's own password manager, Startup boost and a real Windows restart were not run. Surface check S-1 can repeat: paste a fake key, restart Windows with Edge open, then search the Edge profile folder.
2. Memory is not storage. Windows can write process memory to disk in the page file, the hibernation file or a crash dump. Qalam cannot control that, and the docs make no claim about it. They speak only about what Qalam does.
3. Old keys on disk. migrate.cjs: when this version deletes a build 3 session key and a build 1 or 2 localStorage key, both stores read clean at once. Their bytes stay in Default/SessionStorage-wal and Default/LocalStorage-wal while Edge runs and after a SIGTERM end. In both runs they were gone after the next normal close. SIGKILL after the delete was not run; the TO-19 second record found that a cleared session key survives a SIGKILL and later normal closes. So "deleted" is exact for Edge's storage as pages see it, not for every byte in the profile folder (see concern 1).
4. Mocked network. The real request to api.anthropic.com was not made, so whether Edge keeps any part of a real request on disk was not measured.
5. Shared host. Load was 5 to 8 on 2 cores. The main e2e run overlapped with my measurement scripts and still passed.
6. Run 1 (results-run1.txt) was copied from the console as printed, while the workspace shell was refusing commands for a while. Run 2 (results.txt) was written by run.sh itself at 07:30 UTC, and it gives the same result in every case.

## NOT DONE

- context/02-architecture.md :67-68 still describe "Remember the key" and the sessionStorage key. These are developer notes, not user text. R-48 gives them to the final context refresh.
- No Edge or Surface run (LIMITS 1).

## CONCERNS

1. If Cal pasted a real key into test build 1 or 2, or into a build 3 candidate, Edge's files may still hold that key's bytes after this version deletes it. They stay until a normal Edge close, and longer after a crash. The build 3 read-me should tell him to delete that key in the Console and make a new one.
2. README :172 opens with "What leaves the device", but Qalam prefers Edge's natural voices, which may be online voices that send the spoken text to Microsoft. This predates TO-24 and is not about the key. The PM may route it to the docs order.
3. If Qalam is ever served from a website, the password field would invite Edge to save the key (pm.cjs http control). Revisit the field type then.

## Fix round 1

Ruling R-59. Records: verification/TO-24-ivv-a.md (F-1 to F-4) and TO-24-ivv-b.md (F-1, F-2). Commits 728fa22 (fix: code, tests, Settings, dist) and 9ba334a (docs: README, CHANGELOG), on 7f1b83f. Not pushed. The EVIDENCE 5 rows above for "What leaves the device" and "deleted the first time this version opens" describe round 0. The final text is below.

| Item | Final sentence(s) | Evidence |
|---|---|---|
| A F-1 / B F-1, Settings.tsx :171-172 | "The key is sent only to api.anthropic.com, when you tap Check with Claude, Try again after a check that did not go through, or Test connection." | Three buttons reach `callClaude`. Check with Claude (FreeWrite.tsx :136, Compose.tsx :243) and Try again (writingPage.tsx :256, via `onRetry` at FreeWrite.tsx :78 and Compose.tsx :172) both call `check`, which leads to `auditWriting` (audit.ts :225). Test connection calls `testConnection`. freewrite.spec.ts passes its 401-then-Try-again case. |
| A F-1, CHANGELOG.md :44 | "The key is sent only to api.anthropic.com, when you tap Check with Claude, Try again after a check that did not go through, or Test connection." | As above. |
| A F-1 + F-3 + F-4, README.md :172 | "What Qalam sends to Claude: your key and a request, sent to api.anthropic.com only when you tap Check with Claude, Try again after a check that did not go through, or Test connection. For Check with Claude and Try again in Free write, the request holds a picture of your ink, your optional "meant to write" text, and the short list of recurring patterns. In Write about it, the task and its cues take the place of that text. For Test connection, it holds a one-line test message." | Covered by the code above, plus these lines: audit.ts :217-241 builds the request; Compose.tsx :116 sets `intended` to "My answer to this task. <prompt> Cues: <cues>", which compose.spec.ts asserts; and `testConnection` sends "Reply with exactly: جاهز". The heading follows A F-4. |
| A F-2, README.md :46 | "Your Claude key is not in that saved data: Qalam keeps it in memory for the open Qalam window only, and each time it opens it deletes any key an earlier version saved there. If you pasted a real key into an earlier version, delete that key in the Console and create a new one." | `loadClaudeConfig` runs on every load and deletes `qalam.claude.key` from both stores and any key field in `qalam.claude.v1`. The SHAPES unit tests and storage.spec.ts :187 cover it. The R-59 limit, Chromium's 30 to 45 s commit window, is why the text says "each time it opens" and gives the Console advice. |
| A F-2, CHANGELOG.md :44 | "The Remember the key setting is gone, and Qalam deletes any key an earlier version saved each time it opens. If you pasted a real key into an earlier version, delete it in the Console and create a new one." | As above. |
| B F-2, code | Settings alert: "That looks like an API key. Paste it in the API key field." | claude.ts `looksLikeKey` (a trimmed value that starts with `sk-ant-`) is checked in `readClaudeOptions`, so a stored value is dropped on load and a value in a loaded file is ignored. The Settings Workspace ID `onChange` never passes such a value to `updateClaude`. Unit test: claude.test.ts "drops a key that was saved as the Workspace ID, on load and from a loaded file"; removing the check fails it, 1 of 26. E2e: storage.spec.ts :68 types a key into Workspace ID and gets the alert; the field reads empty, no store holds the value, and `qalam.claude.v1.workspaceId` is ''. CLAUDE.md asks for a CHANGELOG entry for anything a learner would notice, so CHANGELOG.md :45 adds: "A Claude API key pasted into the Workspace ID field by mistake is not saved, and Settings says to paste it in the API key field. Each time it opens, Qalam drops a key that was saved there before." |

Checks at 9ba334a:
```
npx tsc --noEmit                    exit 0
npx eslint .                        exit 0
npx prettier --check .              exit 0
npx vitest run                      20 files, 190 passed
npm run build x2 in a git-archive export of 9ba334a   both aae3f1003866841dee8a384d7bd8122c68079aa378b0d2697df993396a50b67f, equal to the committed dist
CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/storage.spec.ts tests/e2e/freewrite.spec.ts tests/e2e/compose.spec.ts tests/e2e/words.spec.ts --workers=1   18 passed (2.7 m)
grep of added lines 7f1b83f..9ba334a (dist excluded) for U+2014, U+2013, to-do and insert markers   no match
```
Not rerun this round: the full e2e suite, course-writing, and the disk and attack measurements. The key path did not change; only `readClaudeOptions` and the Workspace ID field did.

## Fix round 2

Ruling R-60, record verification/TO-24-ivv-r2.md (N-1). Commit 083ce0e (fix), on 9ba334a. Not pushed. O-1 (a key typed one character at a time) is left as it is, per R-60.

| Item | Change | Evidence |
|---|---|---|
| N-1, claude.ts :48-51 | `export const looksLikeKey = (v: string) => v.includes('sk-ant-');` JSDoc: "True for a value that holds an API key anywhere (R-60), such as a key pasted after a workspace ID. Such a value never goes in the Workspace ID; a real workspace ID never contains this text." | `readClaudeOptions` (:61) drops any stored or loaded value that holds a key; the Settings field (:185) never passes one to `updateClaude`. |
| N-1, claude.test.ts | :276 is now `expect(looksLikeKey('wrkspc_sk-ant-')).toBe(true)`; added `expect(readClaudeOptions({ workspaceId: \`ws1${KEY}\` })).toEqual({})` | Going back to the old `startsWith` guard fails this test (1 of 26). |
| N-1, storage.spec.ts :118-129 | Fills `wrkspc_01e2eValidWorkspace9`, presses End, inserts the key with `keyboard.insertText` | The alert reads "That looks like an API key. Paste it in the API key field."; the field still shows the valid ID; no store holds the key; `qalam.claude.v1.workspaceId` is the valid ID. |
| Comments, claude.ts :59-60, Settings.tsx :184 | "A value that holds an API key anywhere is dropped, so a stored one is removed on load (IV&V B F-2, R-60)." and "A value that holds an API key anywhere, even after other text, is never stored (IV&V B F-2, R-60)." | Match the code. |

CHANGELOG.md :45 is unchanged and now true as written: "A Claude API key pasted into the Workspace ID field by mistake is not saved, and Settings says to paste it in the API key field. Each time it opens, Qalam drops a key that was saved there before."

wsguard.cjs from the record (verification/TO-24-ivv-r2/), run on the new dist (f4bbddc5…): exit 0, 39 PASS, 0 FAIL. Log: reports/TO-24-measure/wsguard-r2.txt. Section 3, quoted:
```
INFO  3a key pasted after "wrkspc_01IVVR2validWorkspace9" (137 chars): field 29 chars, alert 1, stored holds key false
INFO  3a Test connection: anthropic-workspace-id holds the pasted key false
INFO  3a after reload: stored holds key false; field 29 chars
INFO  3b key pasted after "ws1" (111 chars): alert 1, stored holds key false
INFO  3b after reload: stored holds key false; field 3 chars
INFO  3b after reload, Test connection: anthropic-workspace-id holds the pasted key false
INFO  3c "ANTHROPIC_API_KEY=<key>" pasted: alert 1, stored holds key false
INFO  3c after reload: stored holds key false
```
For comparison, the record's run on 9ba334a showed the key stored in all three cases, with no alert. In 3a the ID now survives the reload (29 characters, against 0 before). 3d is unchanged (107 characters stored, no alert), which is O-1, left by R-60.

Checks at 083ce0e:
```
npx tsc --noEmit                    exit 0
npx eslint .                        exit 0
npx prettier --check .              exit 0
npx vitest run                      20 files, 190 passed
npm run build x2 in a git-archive export of 083ce0e   both f4bbddc5c748f79f3b9a1bcc3b830cf693f07936d5209ae74806d6133b013cad, equal to the committed dist
CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/storage.spec.ts tests/e2e/freewrite.spec.ts tests/e2e/compose.spec.ts tests/e2e/words.spec.ts --workers=1   18 passed (3.4 m)
grep of added lines 9ba334a..083ce0e (dist excluded) for U+2014, U+2013, to-do and insert markers   no match
```
Not rerun this round: the full e2e suite, course-writing, and the disk and attack measurements. The key path did not change.
