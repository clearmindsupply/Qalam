VERDICT: FAIL | TO-24 | IV&V round 2, scoped re-check after fix round 1 (R-59), head 9ba334a | confidence: high

Material: git worktree /home/claude/wt/TO-24, branch wt/TO-24, fix commits 728fa22 and 9ba334a over 7f1b83f (7 files). Every check ran on a clean `git archive` export of 9ba334a under /tmp/ivvr2/co (node_modules symlinked, not modified); the worktree was not touched and is clean at 9ba334a. Browser: Google Chrome for Testing 153 at /usr/bin/google-chrome (stands in for Edge), headless for the guard checks, headed under my own Xvfb (:171) and launched by hand for the disk scans. Fake keys only. api.anthropic.com was mocked; every other request was aborted or sent to a dead proxy. Scripts and logs: verification/TO-24-ivv-r2/.

Why FAIL: five of the six round 1 findings are fixed with the records' text, and the memory-only control is unchanged and held in every scan. The sixth, B F-2, is fixed exactly as the record and R-59 specified, but the CHANGELOG line the seat added for it says more than the guard does (N-1, MAJOR under AC 5). The guard checks only whether the value starts with `sk-ant-`, and the field saves anything else at once. A key pasted after text already in the Workspace ID field (a workspace ID, or a copied `ANTHROPIC_API_KEY=` line) is saved in shared localStorage, where another local HTML file read it. It is also sent as the workspace header, and with a short prefix it stays through reloads. The fix is one token of code plus one test line. I tried it in a scratch copy, and it closes every paste case I measured.

## Round 1 findings

| Finding | Result | Evidence |
|---|---|---|
| A F-1 / B F-1 (Try again also sends the key) | FIXED | Settings.tsx:172-173, README.md:172, CHANGELOG.md:44 carry R-59's text. Every caller: `fetch` only at claude.ts:208 in `callClaude`; `callClaude` only from `auditWriting` (audit.ts:225) and `testConnection` (claude.ts:232). `auditWriting` only from `check` (writingPage.tsx:136). `check` only from FreeWrite.tsx:26 (Check with Claude :136, ErrorPanel `onRetry` :78) and Compose.tsx:117 (Check with Claude :243, ErrorPanel :172). The ErrorPanel button wired to `onRetry` is Try again (writingPage.tsx:256). `testConnection` only from Settings.tsx:138, the Test connection button (:235). No keyboard handler calls `check`. No sendBeacon, XMLHttpRequest, WebSocket or EventSource in src. The `__qalam` hook (debug.ts) exposes no Claude code. freewrite.spec.ts:138 (401, then Try again reaches the mocked 529) passes. |
| A F-2 (old key deleted "the first time this version opens") | FIXED | README.md:46 and CHANGELOG.md:44 match the record's replacement text word for word, rotation advice included. `loadClaudeConfig` runs at module load (claude.ts:113) on every open. homeroute.cjs, 2 runs: build 1 and 2 shapes planted by a probe in another folder are gone when Qalam opens at #/, #/free and #/path, with model and depth kept. The commit-window limit is recorded in R-59. |
| A F-3 (Write about it sends the task and cues) | FIXED | README.md:172 "In Write about it, the task and its cues take the place of that text." Compose.tsx:116 builds that text. audit.ts:218-241 sends the ink, that text and the recurring patterns from both screens. |
| A F-4 (heading claims too much) | FIXED | README.md:172 opens "What Qalam sends to Claude:". |
| B F-2 (a key pasted into Workspace ID is saved) | FIXED AS SPECIFIED, residual in N-1 | claude.ts:48 `looksLikeKey`, :58 in `readClaudeOptions`. Settings.tsx:184-195. Unit claude.test.ts:266. e2e storage.spec.ts:110-117. Measured in wsguard.cjs (all PASS). A key pasted into the empty field by fill, by a real Ctrl+V, or by insertText at the caret: the alert reads "That looks like an API key. Paste it in the API key field.", the field reads empty, no store holds it, a probe in another folder sees no storage event, and Test connection sends no workspace header. A stored key is dropped on load and the other options are kept: plain, with a leading space, and the build 2 shape with a key in both fields. Each case leaves `{"workspaceId":"","model":...,"effort":...}`, Settings shows the kept model and depth, and no workspace header is sent. A valid ID is still stored and sent: `wrkspc_01IVVR2validWorkspace9` is stored at once, sent as `anthropic-workspace-id`, still in the field and still sent after a reload, and typing it clears the alert. A progress file whose workspaceId is a key leaves the current ID in place. Mutations, each caught: guard removed from `readClaudeOptions` (unit, 1 fail); no trim (unit, 1 fail); Settings stores the value anyway (storage.spec :68 fails); no alert (storage.spec :68 fails). |

## Statements about the key and stored data, lines changed this round

| Where | Statement | Result | What makes it true, or not |
|---|---|---|---|
| Settings.tsx:172-173; CHANGELOG.md:44 | The key is sent only to api.anthropic.com, when you tap Check with Claude, Try again after a check that did not go through, or Test connection | TRUE | Caller list above. Disk runs: 3 API requests each, the key only in `authorization`, no other request carries it. |
| README.md:172 | What Qalam sends to Claude: your key and a request, only on those three taps; contents for Free write, Write about it, Test connection | TRUE | Caller list; audit.ts:218-241; Compose.tsx:116; claude.ts:236 |
| README.md:46; CHANGELOG.md:44 | Each time it opens, Qalam deletes any key an earlier version saved; if you pasted a real key into an earlier version, delete it in the Console and create a new one | TRUE | claude.ts:75-113; homeroute.cjs; round 1 seed and migrate runs; R-59 limit |
| CHANGELOG.md:45, first sentence | A Claude API key pasted into the Workspace ID field by mistake is not saved, and Settings says to paste it in the API key field | NOT TRUE when the field already holds text | N-1 |
| CHANGELOG.md:45, second sentence | Each time it opens, Qalam drops a key that was saved there before | TRUE only for a saved value that starts with `sk-ant-` | wsguard 3b: `ws1` plus a pasted key is kept through reloads and sent each request |
| Settings.tsx:192 | That looks like an API key. Paste it in the API key field. | TRUE when shown | wsguard 1a to 1c |
| Settings.tsx:184 and claude.ts:56-57, code comments | A key pasted here is never stored; a stored one is removed on load | Same gap as N-1 | N-1 |

## New findings

- **N-1 [MAJOR] A key pasted after text already in the Workspace ID field is saved, and CHANGELOG.md:45 says it is not.**
  - **Where:** claude.ts:48 (`v.trim().startsWith('sk-ant-')`), Settings.tsx:185-187. Settings passes any other value to `updateClaude`, and `persist` (claude.ts:117-122) writes it to localStorage at once without the format check. CHANGELOG.md:45, and the comments at Settings.tsx:184 and claude.ts:56-57.
  - **Measured** (wsguard.cjs section 3, n1probe.cjs; 108-character fake keys):
    - 3a. The field holds `wrkspc_01IVVR2validWorkspace9`, and the key is pasted at the end (137 characters). No alert. The value is in `qalam.claude.v1` at once. A probe page in another folder read the key from localStorage. Test connection sent it as `anthropic-workspace-id`. After a reload the value is dropped (over 128 characters), and the learner's real workspace ID goes with it.
    - 3b. The field holds `ws1`, and the key is pasted at the end (111 characters). Stored, still stored and shown after a reload, and sent as the workspace header on every request. The CHANGELOG's "drops a key that was saved there before" does not cover it.
    - 3c. `ANTHROPIC_API_KEY=<key>` pasted into the empty field: stored at once, readable by any local file until the next open drops it.
    - n1probe.cjs: with a short ID and with a 29-character ID, a probe in another folder read the pasted key from `qalam.claude.v1`.
  - **Why MAJOR:** TO-24's mission is to make every statement about the key and stored data exactly true, and AC 5 holds each one to its evidence. This sentence's evidence is a guard on the start of the value and an e2e test that pastes into an empty field. That evidence does not make the sentence true when the field already holds text. A learner who keeps a workspace ID and mis-pastes the key into that field is told it was not saved, while any local HTML file can read it (RT-01, the threat R-54 closes). The likelihood is low, since most keys need no workspace ID, and the code meets R-59's wording. On the program's round 1 bar, an inexact security claim is MAJOR. The PM may rule otherwise.
  - **Fix (code, keeps the text true):** claude.ts:48 `export const looksLikeKey = (v: string) => v.includes('sk-ant-');`. Update the JSDoc to "True for a value that holds an API key ...". In claude.test.ts:274, change `expect(looksLikeKey('wrkspc_sk-ant-')).toBe(false)` to `.toBe(true)`. Add `expect(readClaudeOptions({ workspaceId: \`ws1${KEY}\` })).toEqual({})` and an e2e step in storage.spec.ts: fill a valid ID, press End, `page.keyboard.insertText(misplaced)`, expect the alert, expect the field to still show the valid ID, and expect no store to hold `misplaced`. Rebuild dist. A Workspace ID never contains `sk-ant-`, so valid IDs are unaffected. **Trial:** in a scratch copy with only the `includes` change, claude.test.ts failed only the line above. wsguard.cjs on that build: 3a, 3b and 3c each showed the alert and stored nothing. 3a kept the 29-character ID through a reload, and sections 1, 2, 4 and 5 all passed (logs/wsguard-fix-trial.txt).
  - **Fix (text only, if the PM keeps the guard):** CHANGELOG.md:45: "A Claude API key pasted into an empty Workspace ID field by mistake is not saved, and Settings says to paste it in the API key field. Each time it opens, Qalam drops a Workspace ID that starts with a key." Adjust the two code comments the same way.

## Observations (no finding)

- **O-1.** A key typed into Workspace ID one character at a time is saved without its seventh character. Each keystroke is checked on its own, so only the `-` after `sk-ant` is refused (wsguard 3d: 107 characters stored, kept through a reload, no alert left showing). The CHANGELOG says "pasted", and nobody types a 108-character key by hand. The `includes` fix does not change this. No action unless the PM wants it.
- **O-2.** README.md:172's heading "What Qalam sends to Claude:" now also introduces the paragraph's last sentences, which say what stays on the device. The text is accurate and is the record's text. The final docs pass could split the paragraph.
- **O-3.** The seat's fix-round table points Check with Claude at "audit.ts :225". That line is the `callClaude` call inside `auditWriting` (defined at :212). The pointer is accurate enough to find.
- **O-4.** Carried, not re-checked: A O-1 (a `qalam.claude.v1` planted in sessionStorage is left), the context/02-architecture.md refresh (R-48), and B O-5 (`writingsuggestions`).

## Memory-only control (unchanged)

- Diff 7f1b83f..9ba334a in src touches only `looksLikeKey`, the `workspaceId` condition in `readClaudeOptions`, and the Settings Workspace ID field and key note. The key path is unchanged: `loadClaudeConfig`, `persist`, `updateClaude` and `callClaude` have the same Web Storage calls as round 1, moved down 5 lines. These are claude.ts:78 (getItem CFG_KEY), :92 and :95 (set/remove CFG_KEY, options only), :101 and :106 (remove OLD_KEY), and :119 (set CFG_KEY, `optionsOf(cfg)`). No other src file reads or writes Web Storage near `apiKey`. dist: `qalam.claude.key` 1 (the delete), `getEntriesByType` 0, `indexedDB` 0, `document.cookie` 0.
- Profile scans with IV&V A's disk.cjs (zstd-aware scan.cjs, self-test PASS). I added a second fake key, pasted into Workspace ID, to every run on this build. Each run types the key with Show on, pastes into Workspace ID (alert shown, no store holds it), runs Test connection and a free write Check, makes 5 route changes, waits 45 s (15 scans), reloads, types again and runs Test connection, then ends Chrome. Two more starts follow, each closed normally. 23 scans a run.
  - d1: tab, normal close, "continue where you left off": 0 hits.
  - d2: tab, SIGKILL, "continue where you left off": 0 hits.
  - d3: `--app`, normal close, default start-up: 0 hits.
  - d4: `--app`, SIGKILL, "continue where you left off": 0 hits.
  - In total, 92 scans of 173 to 207 files found nothing. Login Data had 0 rows. Each run made 3 API requests, with the key only in `authorization`, and no other request carried it.
  - Positive control, d5, ef6729a (build 3 candidate), tab, SIGKILL: the key is in Default/SessionStorage-wal from about 3 s, still there after the SIGKILL, and in Default/SessionStorage after two later normal closes.
  - A first batch (logs/disk-runs-void-tag-in-path.txt) is void. I put the tag in the profile path, so LevelDB's own LOG files matched it. The batch above uses tag-free paths, as round 1 did.

## CHECKS RUN

```
git -C /home/claude/wt/TO-24 archive 9ba334a | tar -x -C /tmp/ivvr2/co   (worktree clean at 9ba334a before and after)
npx tsc --noEmit                                     exit 0
npx eslint .                                         exit 0
npx prettier --check .                               exit 0
npx vitest run                                       exit 0, 20 files, 190 passed (claude.test.ts 26)
npm run build (x2); sha256sum; cmp with committed     exit 0, both aae3f1003866841dee8a384d7bd8122c68079aa378b0d2697df993396a50b67f, identical to committed dist
CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/storage.spec.ts tests/e2e/freewrite.spec.ts tests/e2e/compose.spec.ts tests/e2e/words.spec.ts --workers=1   exit 0, 18 passed (5.3 m)
grep of added lines 7f1b83f..9ba334a (dist excluded): U+2014 0, U+2013 0, TODO/TBD/XXX/FIXME/lorem/[insert 0, "!" in user text 0
grep -rn "callClaude|auditWriting|testConnection|updateClaude|fetch(|sendBeacon|XMLHttpRequest|WebSocket" src   caller list above
node scan.cjs --selftest                             exit 0, PASS
node wsguard.cjs (9ba334a)                           exit 0, 39 PASS, 0 FAIL; section 3 measurements as N-1 and O-1
node homeroute.cjs (x2)                              exit 0 each, 3 PASS each
node n1probe.cjs                                     exit 0 (N-1)
run-disk.sh: disk.cjs d1 to d5                       exit 0 each; d1 to d4 0 hits, d5 control hits
mutate.py (scratch copy /tmp/ivvr2/mut; vitest on claude and backup tests, or rebuild + storage.spec):
  M1 guard removed from readClaudeOptions            exit 1, 1 failed
  M2 looksLikeKey without trim                       exit 1, 1 failed
  M3 Settings stores the value anyway                exit 1, storage.spec :68 failed
  M4 alert never shown                               exit 1, storage.spec :68 failed
  FIX-includes trial: vitest                         exit 1, only claude.test.ts:274 (the expected line)
  FIX-includes trial: wsguard.cjs                    exit 0, 39 PASS; 3a to 3c refused
```

Sweeps: no em or en dashes in the changed text. The new copy is sentence case. "Workspace ID" and "API key" match the field labels, and "Console" matches Settings' existing use. Commits 728fa22 (`fix:`) and 9ba334a (`docs:`) carry Conventional Commit prefixes and both trailer lines. No dependency, installer or CI change.

## LIMITS

- Chrome for Testing 153 on Linux stands in for Edge on Windows. A real paste on the Surface (pen, touch keyboard, clipboard history) was not run. insertText and a real Ctrl+V both behave as a single change here.
- No request reached the real API, so how Anthropic answers a key in `anthropic-workspace-id` was not measured. It goes only to api.anthropic.com.
- Not rerun this round, because the key path did not change: the framing and opener attacks (AC 4), SIGTERM and quit closes, the full e2e suite and course-writing. Round 1 covered them on 7f1b83f.
- The build 3 read-me's rotation advice (R-58, R-59) is a release file, not on the branch, and was not checked.
- Harness note: twice, a page opened right after a probe planted localStorage read nothing, because the other renderer had not committed the write yet. With a 2 s wait, every later run read the planted value. Not a product issue.
- Shared host: other agents ran at the same time (load up to 11 on 2 cores). Every test passed.
