VERDICT: PASS | TO-24 | IV&V round 3, scoped re-check after fix round 2 (R-60), head 083ce0e | confidence: high

Material: git worktree /home/claude/wt/TO-24, branch wt/TO-24, fix commit 083ce0e over 9ba334a (5 files: src/ai/claude.ts, src/ai/claude.test.ts, src/screens/Settings.tsx, tests/e2e/storage.spec.ts, dist/index.html). Every check ran on a clean `git archive` export of 083ce0e under /tmp/ivvr3/co (node_modules symlinked to /home/claude/qalam/node_modules, not modified, no install). The worktree was clean at 083ce0e before and after and was not touched. Browser: Google Chrome for Testing 153.0.8010.12 at /usr/bin/google-chrome (stands in for Edge), headless for the guard checks, headed under my own Xvfb (:173) and launched by hand for the disk scans. Node 22.23.5. Fake keys only. api.anthropic.com was mocked; every other request was aborted or sent to a dead proxy. Scripts and logs: verification/TO-24-ivv-r3/.

Summary: N-1 is fixed as R-60 ruled. `looksLikeKey` is `v.includes('sk-ant-')` (claude.ts:51), so a key pasted anywhere in the Workspace ID field is refused, the field keeps what it held, and no store holds any fragment of the key. A valid ID is still stored and sent. Shapes that 9ba334a could leave in storage are dropped on open with the other options kept. The record's scripts, my wider paste matrix, two profile-folder scans and a positive control all agree. CHANGELOG.md:45 and the two changed comments are true for what I measured. No other code path changed, and no code path reads or writes the key in Web Storage. All checks are green and the committed dist is the build of the source. O-1 (typing a key one character at a time) is unchanged and was ruled no action by R-60.

## Finding table

| Item | Result | Evidence |
|---|---|---|
| N-1 (a key pasted after text already in Workspace ID is saved) | FIXED | claude.ts:51 `looksLikeKey = (v) => v.includes('sk-ant-')`; Settings.tsx:185-187 refuses the change; claude.ts:61 drops it on load and from a loaded file. wsguard.cjs 39 PASS, 0 FAIL; n1probe.cjs probe reads no key; n1r3.cjs 94 PASS, 0 FAIL; disk-r3 d1 and d2 0 hits in 46 scans; positive control d3 on 9ba334a hits. Details below. |
| AC 1 (no code path reads or writes the key in Web Storage) | MET (re-checked) | Web Storage calls in claude.ts unchanged: :81 getItem CFG_KEY, :95 and :98 set/remove CFG_KEY with `clean` (options only), :104 and :109 remove OLD_KEY, :122 setItem CFG_KEY `optionsOf(cfg)` (no apiKey). `apiKey` appears in src only at claude.ts:18, 26, 113, 136, 138, 200, 203, Compose.tsx:111, FreeWrite.tsx:23, Settings.tsx:154, 157, 235; none touches storage. No other src file reads or writes Web Storage near the key. dist: `qalam.claude.key` 1 (the delete), `getEntriesByType`, `indexedDB`, `document.cookie` 0. vitest green, storage.spec green. |
| AC 2 (stored keys removed on load) | MET (re-checked, wider) | wsguard section 4 (plain, leading space, build 2 shape) and n1r3 B1 to B4 (`ws1`+key, `wrkspc_01ab`+key, key+`ws1` with spaces, `ANTHROPIC_API_KEY=` line): each rewritten to `workspaceId: ""` with model and depth kept, the probe reads no fragment after open, no workspace header sent. B5 valid ID kept and sent. Unit claude.test.ts:266-277. |
| AC 3 (profile scans find no key) | MET for the changed path | disk-r3.cjs: the four N-1 paste shapes added to the round 2 run. d1 tab, SIGKILL, restore: 0 hits in 23 scans. d2 `--app`, normal close: 0 hits in 23 scans. Control d3, same script on the 9ba334a dist: the Workspace ID key is in Default/LocalStorage-wal from about 3 s and through the reload, so the scan sees the shape when it is stored. SIGTERM and quit not rerun (key path unchanged). |
| AC 4 (a framing page reads no key) | MET (spec only) | storage.spec.ts:176 "a page that frames Qalam cannot read the key typed into it" passed. The hand-run framing and opener attacks were not rerun; the key path did not change. |
| AC 5 (every statement about the key and stored data true) | MET for the changed lines | Table below. |
| AC 6 (tsc, eslint, prettier, vitest, e2e green; dist reproducible) | MET for the scope | CHECKS RUN. Two builds and the committed dist are byte-identical (f4bbddc5...). The only differences from the 9ba334a dist are the guard expression and the source fingerprint (`a6eff6e` to `084a1a6`, vite.config.ts:26-36). Full e2e and course-writing not rerun (scope). |

## Statements on the changed lines

| Where | Statement | Result | What makes it true |
|---|---|---|---|
| CHANGELOG.md:45, first sentence (unchanged text) | A Claude API key pasted into the Workspace ID field by mistake is not saved, and Settings says to paste it in the API key field. | TRUE | n1r3 A1 to A12: a key inserted into an empty field, after a valid ID, after `ws1`, in the middle, at the start, replacing a selection, by a real Ctrl+V, as an `ANTHROPIC_API_KEY=` line (empty field, after an ID, by Ctrl+V after `ws1`), quoted with spaces, and by one fill of ID plus key. Each time the alert reads "That looks like an API key. Paste it in the API key field.", the field reads what it held before, `qalam.claude.v1.workspaceId` is that value, and no localStorage or sessionStorage key or value holds any of three fragments of the key. A probe page in another folder read no fragment in either store or in its 7 storage events. disk-r3 d1, d2: no file in the profile holds it. |
| CHANGELOG.md:45, second sentence | Each time it opens, Qalam drops a key that was saved there before. | TRUE for every stored value that holds a whole key | wsguard 4; n1r3 B1 to B4 (above); `loadClaudeConfig` rewrites the store when the raw value differs (claude.ts:91-95). The only key-derived value that stays is O-1's (a key typed one character at a time in a TO-24 build, which lacks its 7th character, n1r3 B6); earlier builds had no guard, so a key they saved there holds `sk-ant-` and is dropped. R-60 ruled O-1 needs no action. |
| claude.ts:47-50, JSDoc | True for a value that holds an API key anywhere (R-60), such as a key pasted after a workspace ID. Such a value never goes in the Workspace ID; a real workspace ID never contains this text. | TRUE | claude.ts:51; Settings.tsx:187 and claude.ts:61 are the only users. Workspace IDs are "the tagged format `wrkspc_` followed by an alphanumeric identifier" (docs.aws.amazon.com/claude-platform/latest/userguide/workspaces.md); every example ID on platform.claude.com/docs/en/api/admin/workspaces.md is `wrkspc_01AbCdEfGhJkLmNpQrStUvWx`. No hyphen, so `sk-ant-` cannot occur. |
| claude.ts:59-60, comment | A value that holds an API key anywhere is dropped, so a stored one is removed on load (IV&V B F-2, R-60). | TRUE | claude.ts:61; n1r3 B1 to B4 and C1, C2 (a progress file with `ws1`+key or `wrkspc_01ab`+key keeps the current ID and stores nothing of the key). |
| Settings.tsx:184, comment | A value that holds an API key anywhere, even after other text, is never stored (IV&V B F-2, R-60). | TRUE | Settings.tsx:185-187; n1r3 A1 to A12; wsguard 1a to 1c and 3a to 3c. |
| Settings.tsx:192 (unchanged) | That looks like an API key. Paste it in the API key field. | TRUE when shown | Shown in every paste case above; typing a further character clears it and stores the edited ID (n1r3 A). |

Valid workspace ID still stored and sent: wsguard section 2 (`wrkspc_01IVVR2validWorkspace9` stored at once, sent as `anthropic-workspace-id`, kept and sent after a reload). n1r3 A: after a refused paste after `wrkspc_01IVVR3validWorkspace9`, Test connection sends that ID, `authorization` carries only the key from the API key field, no header or body holds any of the pasted key; after a reload the ID is in the field and the store and is still sent. wsguard 3a: the 29-character ID now survives the reload (29 characters, against 0 on 9ba334a).

Tests guard the fix (mutation in a scratch export, /tmp/ivvr3/mut): with `looksLikeKey` put back to `v.trim().startsWith('sk-ant-')`, vitest fails 1 of 26 in claude.test.ts at :273 (the new `ws1${KEY}` line), and after a rebuild storage.spec.ts:68 fails at :124 (the alert after the inserted key).

Seat report, Fix round 2: every claim checked holds. Pointers match (claude.ts :51 and :61, Settings.tsx :184 and :185, claude.test.ts :273 and :276, storage.spec.ts :118-129, comments at claude.ts :59-60). The quoted wsguard section 3 lines are what I measured. dist hash, vitest count (190) and the 1-of-26 mutation result are reproduced.

## New findings

None.

## Observations (no finding)

- **O-1 (carried, R-60).** A key typed into Workspace ID one character at a time is still stored without its 7th character (wsguard 3d: 107 characters, kept through a reload; n1r3 B6: such a stored value is kept on open). Any local file can read it, and it differs from the key by one known character. R-60 ruled no action because the CHANGELOG says "pasted". Recorded so the limit stays visible; README.md:46 "Your Claude key is not in that saved data" carries the same edge.
- **O-2.** The new e2e step (storage.spec.ts:118-128) checks Qalam's own stores for the whole pasted string, not the probe page or a fragment. Its exact assertion on `workspaceId` (toBe(validId)) and the field value would still catch a partial store, and the mutation run shows it catches the old guard. No action.
- **O-3.** The first run of n1r3.cjs reported 5 FAIL, all harness faults: the precondition "no alert" before cases A6 to A9 (React fires no change when the field is set to the value it already holds, so the previous case's alert stayed), and one keypress that went to the focused Test connection button. Every product check in that run passed. The script was corrected (a reset value before each case; click the field before typing) and rerun: 94 PASS, 0 FAIL. Only the second log is kept.
- **O-4 (carried, not re-checked).** Round 1 A O-1 (a `qalam.claude.v1` planted in sessionStorage is left), the context/02-architecture.md refresh (R-48; :67 still describes the old key storage), B O-5 (`writingsuggestions`), and r2 O-2 (README.md:172 paragraph split, sent to the final docs pass by R-60).

## CHECKS RUN

```
git -C /home/claude/wt/TO-24 archive 083ce0e | tar -x -C /tmp/ivvr3/co      worktree clean at 083ce0e before and after
git diff --stat 9ba334a..083ce0e                       5 files (claude.ts, claude.test.ts, Settings.tsx, storage.spec.ts, dist); README, CHANGELOG, CI, tools, package files unchanged
npx tsc --noEmit                                       exit 0
npx eslint .                                           exit 0
npx prettier --check .                                 exit 0
npx vitest run                                         exit 0, 20 files, 190 passed (claude.test.ts 26)
npm run build (x2); sha256sum; cmp with committed      exit 0 each; both f4bbddc5c748f79f3b9a1bcc3b830cf693f07936d5209ae74806d6133b013cad; cmp exit 0
dist 9ba334a vs 083ce0e                                only `e.trim().startsWith("sk-ant-")` -> `e.includes("sk-ant-")` and the source fingerprint a6eff6e -> 084a1a6
CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/storage.spec.ts --workers=1   exit 0, 6 passed (32.8 s)
node wsguard.cjs /tmp/ivvr3/app ...                    exit 0, 39 PASS, 0 FAIL; 3a/3b/3c alert 1, stored holds key false; 3d as O-1
node n1probe.cjs /tmp/ivvr3/app ...                    exit 0; short ID and 29-character ID: alert 1, probe reads the key false
node n1r3.cjs /tmp/ivvr3/app ...                       first run exit 1 (5 harness FAIL, O-3); corrected run exit 0, 94 PASS, 0 FAIL
node scan.cjs --selftest                               exit 0, PASS
run-disk-r3.sh: disk-r3.cjs d1 (tab, kill, restore)    exit 0, 0 hits in 23 scans; 3 API requests, key only in authorization
                disk-r3.cjs d2 (app, normal, default)  exit 0, 0 hits in 23 scans; 3 API requests, key only in authorization
disk-r3.cjs d3 on the 9ba334a dist (positive control)  exit 0; hits ascii:Default/LocalStorage-wal from ~3 s through the reload
mutation (scratch export /tmp/ivvr3/mut), guard reverted to trim().startsWith:
  npx vitest run src/ai/claude.test.ts                 exit 1, 1 failed | 25 passed (claude.test.ts:273)
  npx vite build; playwright storage.spec.ts:68        build exit 0; spec exit 1, fails at storage.spec.ts:124
grep -rn "localStorage|sessionStorage" src; grep -rn apiKey src      as AC 1
grep of the 22 added lines 9ba334a..083ce0e (dist excluded) and the commit message: U+2014 0, U+2013 0, TODO/TBD/XXX/FIXME/lorem/[insert 0
```

Commit 083ce0e: `fix:` prefix, both trailer lines present, branch not pushed (no remote ref). No dependency, installer or CI change. Changed copy is comments and tests only; no user-facing text changed.

## LIMITS

- Chrome for Testing 153 on Linux stands in for Edge on Windows. A real paste on the Surface (pen, touch keyboard, the Windows handwriting panel, clipboard history) was not run. insertText, fill and a real Ctrl+V all arrive as one change here.
- Disk scans: two runs on the head (SIGKILL and normal close) plus one control. SIGTERM and quit closes were not rerun; the key path is unchanged since round 1, which covered them on 7f1b83f.
- Not rerun this round, by scope: the full e2e suite, course-writing, and the hand-run framing and opener attacks (AC 4 rests on storage.spec.ts:176 here).
- No request reached the real API.
- The claim that a workspace ID never contains `sk-ant-` rests on the AWS Claude Platform page's stated format and the Admin API examples. Neither page states a character set for every Anthropic workspace ID in so many words beyond "alphanumeric identifier".
