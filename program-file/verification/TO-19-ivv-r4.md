VERDICT: PASS WITH FINDINGS | TO-19 | round 4 (scoped re-check of fix round 3, head 11ce0a3) | confidence: high

Fix round 3 closes N3-1 and N3-2. Every changed sentence about the key matches R-49 word for word, and each one held when IV&V reran the round 3 browser runs against the HEAD build. The two new statements were measured for the first time this round. The key went only to api.anthropic.com, in the authorization header, during Test connection and a free write check. The downloaded progress file did not hold it. N3-3 is fixed as the round 3 record specified. One MINOR residual remains, N4-1. It comes from IV&V's own round 3 replacement text: CHANGELOG.md:36 names the practice words but not the practice letters, and R-48 asks for the whole practice set. No code changed. claude.ts compiles to the same output once comments are removed, Settings.tsx differs only in the note string, and the dist diff is the note text plus the source fingerprint.

| ID | Sev | Status | Pointer and evidence |
|----|-----|--------|----------------------|
| N-1 | MAJOR | CLOSED | Code fixed and verified in round 3 (unchanged since, see No-code check). The docs that replaced it are now exact (N3-1, N3-2 below). |
| N-2 | MINOR | CLOSED | Fixed in round 2. Its remaining gaps (N3-3) are fixed this round. |
| N3-1 | MAJOR | CLOSED | Settings.tsx:172-173 "Other HTML files cannot read it unless one is opened in this Qalam window while the key is there." README.md:161 and CHANGELOG.md:35 "...unless one is opened in the Qalam window itself while the key is there." All three match R-49 and the round 3 record word for word. README.md:46 s5 and :161 now agree. Rerun `r3-sametab app`: another file in a new tab reads null, and another file in the Qalam app window reads the key. Back to Qalam: back_forward, field empty, key deleted. Forward again reads null. |
| N3-2 | MAJOR | CLOSED | (a) "After Qalam closes, that copy can stay on disk, even through later Edge starts, depending on your Edge start-up setting." Settings.tsx:171-172, README.md:161, CHANGELOG.md:35. Rerun `r3-key 1 tab reload 6 plain`: SessionStorage still holds the key 6 s and 12 s into run 2 and is gone at run 2 close. `r3-key 1 app reload 6 app app plain`: the key stays through runs 2 and 3 and both closes, and is gone at run 4 close. `r3-key 5 tab reload 6 plain`: gone 6 s into run 2. So the start-up setting decides it. (b) "Clearing ... removes it from the window, and Edge's copy goes when Edge itself closes." Settings.tsx:173-174, README.md:161, CHANGELOG.md:35. Rerun `r3-closetab 1 tab clear plain`: after clearing, sessionStorage is null and the field empty. SessionStorage-wal still holds the key at 15 s and 60 s with the browser running. After the browser closes, nothing is on disk, and run 2 finds nothing. |
| N3-3 | MINOR | CLOSED as specified (residual: N4-1) | README.md:46, README.md:161 and CHANGELOG.md:36 match the round 3 record word for word. Measured (r4-net): the writing profile holds `sessions`, `patterns` and `history`. With 30 pages seeded, one more check gives sessions=31 and history.length=30, newest first, and each entry is `{at, issues}` with issues=2, the mistake count. The practice set holds the letter ت and the word بيت. The page word باب is in no localStorage entry. |
| O-1 | obs | carried | context/02-architecture.md:67-68 still describe Remember the key. Outside TO-19's areas, and R-48 routes it to the final context refresh. |
| O-2 | obs | carried | dist changed again (sha256 cad665dd...), so the installers need a rebuild before any build ships. The seat flags this too (concern 3). |
| O-3 | obs | carried | words.spec full-spec flake (TO-17's file). Not rerun in full this round. The backup test (:244) alone passed. |
| O-4 | obs | CLOSED | R-48 kept statements are back. Settings.tsx:174 "The key is sent only to api.anthropic.com" was measured TRUE (r4-net). README.md:161 "The key is never in a progress file" was measured TRUE (r4-net, words.spec:244). |
| N4-1 | MINOR | NEW | CHANGELOG.md:36 does not name the practice letters. See FINDINGS. |

R-49 CODE COMMENT (src/ai/claude.ts:75-80)
- The comment says the key "comes from this window's sessionStorage, and only when the page was reloaded". The code does that at :113-114 (`isReload()` gates the read).
- The comment says "On any other load it deletes the key from the window's session data". The code does that at :115 (`removeItem` whenever no key was kept). On a reload with an invalid value, the key is deleted too. That does not contradict "only when the page was reloaded".
- "so a Qalam tab that Edge restores never has it" was measured: the restored tab loads as back_forward, with sessionStorage null and the field empty.
- "its bytes leave the profile folder when Edge closes" was measured. After the restored tab deletes the key, the bytes stay at 6 s and 12 s and are gone when that Edge session closes.
- In the shortcut runs, the bytes survive whole Edge sessions. That does not contradict the comment: each shortcut start opens a new window whose session data never held the key, so no load deletes anything there.
- The rest of the comment is unchanged and still true.
- The text matches R-49's code clause, with the restore consequence inserted.

NO-CODE CHECK
- `git diff -U0 2184756..HEAD -- src`: claude.ts changes only comment lines 76-78. Settings.tsx changes only JSX text lines 171-174 inside `<small>`.
- TypeScript `transpileModule` with `removeComments`:
  - claude.ts at 2184756 and at HEAD compile to the same output.
  - Settings.tsx at both revisions compiles to the same output once the note string is masked.
- `git diff --word-diff=porcelain 2184756..HEAD -- dist/index.html` shows only the source fingerprint (`U2` "2e23f3d" to "0c59bd4"; R-09 hashes src/, so the comment change moves it) and the note text.
- The rendered note (r4-net innerText, and the screenshot img/TO-19/shot-r4-settings-note.png) reads exactly as the source, with single spaces where the JSX lines break.

STATEMENT AUDIT (every statement about the key or stored data in README.md, Settings.tsx, CHANGELOG.md at 11ce0a3)

| Where | Statement (short) | Result | Evidence |
|---|---|---|---|
| README.md:11 | Settings and progress saved in Edge on this device | TRUE | unchanged; settings.ts:70, progress.ts:28 |
| README.md:44 | Progress, settings, review queue saved in Edge; lost only if site data cleared | TRUE | unchanged |
| README.md:46 s1 | Every file opened from disk in the profile shares Qalam's saved data | TRUE | unchanged (round 1) |
| README.md:46 s2 | A file can read and change everything Qalam saves there: list | TRUE | It names all 7 localStorage keys (course, settings, review, path.open, claude.v1, writingProfile, practice; grep of src). The page count is now named, and history is limited to the last 30 (profile.ts:46, :146; r4-net 30 kept after 31 checks). |
| README.md:46 s3 | Each saved value is checked; a bad one dropped | TRUE | unchanged; storage.spec hostile tests pass |
| README.md:46 s4 | Key not in that saved data; kept for the open window; earlier key deleted | TRUE | r4-net: no localStorage entry holds the key; storage.spec:143 passes |
| README.md:46 s5 | A file opened inside the Qalam window could read the key | TRUE | r3-sametab app rerun |
| README.md:90 | Key never written to the progress file | TRUE | r4-net: file has no key (top level: format, version, app, saved, progress, review, settings, claude); words.spec:244 passes |
| README.md:161 s1 | Only on Check: ink, intent text, patterns, to api.anthropic.com | TRUE | r4-net: the only non-file requests were 2 to api.anthropic.com/v1/messages |
| README.md:161 s2, s3 | Kept for the open window, survives a reload; paste again each open | TRUE | r3-key reruns: reload kept it twice; every navigate and back_forward open was empty |
| README.md:161 s4 | Edge writes session data including the key while open | TRUE | SessionStorage-wal in every rerun |
| README.md:161 s5 | Copy can stay on disk, even through later Edge starts, by start-up setting | TRUE | N3-2 (a) reruns |
| README.md:161 s6 | Other files cannot read it unless opened in the Qalam window itself | TRUE | N3-1 rerun |
| README.md:161 s7 | Clearing removes it from the window; Edge's copy goes when Edge closes | TRUE | N3-2 (b) rerun |
| README.md:161 s8 | The key is never in a progress file | TRUE | as README.md:90 |
| README.md:161 s9 | Keeps patterns, page count, time and mistake count of the last 30, practice letters and words | TRUE | r4-net profile and practice dump |
| README.md:161 s10 | Apart from practice words, no page text kept | TRUE | r4-net: باب (page word) in no entry; بيت (practice word) only in practice set |
| README.md:163, :212, :214 | API from the browser with your key; free write needs a key; review queue in one browser | TRUE | unchanged |
| Settings.tsx:43, :74-76 | Key not in the file; progress, review, settings kept in Edge on this device | TRUE | r4-net progress file |
| Settings.tsx:93-94 | Loading a file leaves the key as it is | TRUE | unchanged; words.spec:244 passes |
| Settings.tsx:169-170 | Kept for this window, survives a reload; paste again each time | TRUE | as README.md:161 s2, s3 |
| Settings.tsx:170-171 | Edge writes the session data including the key while open | TRUE | as README.md:161 s4 |
| Settings.tsx:171-172 | Copy can stay on disk, even through later Edge starts | TRUE | N3-2 (a) |
| Settings.tsx:172-173 | Other files cannot read it unless opened in this Qalam window | TRUE | N3-1 |
| Settings.tsx:173-174 | Clearing removes it from the window; Edge's copy goes when Edge closes | TRUE | N3-2 (b) |
| Settings.tsx:174 | The key is sent only to api.anthropic.com | TRUE | The only fetch is at claude.ts:219, to API_URL (:28), and the key is used only at :211. r4-net: 2 requests held the key, both api.anthropic.com, header `authorization` only, with no websocket and no other host. |
| Settings.tsx:237-239 | N pages checked, M patterns on this device | TRUE | unchanged |
| CHANGELOG.md:26 | Key never saved in the file | TRUE | as README.md:90 |
| CHANGELOG.md:35 | Key sentences as README.md:161 s2-s7; Remember gone; earlier key deleted; other files could read a saved key | TRUE | as above; storage.spec:143 |
| CHANGELOG.md:36 | No page text kept apart from practice words; keeps mistakes, page count, time and mistake count of the last 30 | TRUE but incomplete (N4-1) | the practice letters are kept and not named |
| CHANGELOG.md:41 | A bad saved value no longer blanks a screen | TRUE | storage.spec hostile tests pass |

FINDINGS

- [MINOR] N4-1. CHANGELOG.md:36 does not name the practice letters.
  - The line now reads: "It keeps the recurring mistakes, how many pages you checked, and when you checked each of the last 30 and how many mistakes each had."
  - The practice set also keeps the letters you last chose to practice (practice.ts:11-14, 20; r4-net stored ت). The first sentence covers only the practice words.
  - R-48 asks that "CHANGELOG's stored-data line lists the practice set too". Round 3's N3-3 (c) named the practice set as missing. IV&V's own round 3 replacement text added only the words, and R-49 adopted that text. The seat applied it word for word and raised the gap as concern 1.
  - Nothing in the line is false, and README.md:46 and :161 give the full list.
  - Fix (CHANGELOG.md:36, second sentence): "It keeps the recurring mistakes, how many pages you checked, when you checked each of the last 30 and how many mistakes each had, and the letters you last chose to practice."
  - Under R-48, this can ride with TO-22's docs edits. It does not reopen TO-19's code.

STANDARD AND SCOPE SWEEP (c7cdcdb, 11ce0a3)
- Every changed line was read: CHANGELOG.md (2 lines), README.md (2 lines), claude.ts (comment, 3 lines), Settings.tsx (note, 4 lines), and dist (fingerprint and note).
- Counts:
  - U+2014 and U+2013: 0 in added lines (dist excluded), 0 in both commit messages, and 0 in the four files.
  - TODO, TBD, XXX, FIXME, lorem, "[insert": 0.
  - Old phrases ("until a later Edge start", "cannot read it.", "removes it.", "each page and how many", "disk copy is cleared", "cleared at that load"): none in src, tests, README.md, CHANGELOG.md or dist.
- Each new sentence starts with a capital and is in sentence case. Edge, Qalam and Settings keep their capitals as names. The voice is plain.
- Commits:
  - Prefixes are `fix:` and `docs:`, and both commits carry both trailer lines.
  - c7cdcdb's message corrects d257220's "clears the disk copy" claim. History was not rewritten.
  - The report's claims (word-for-word texts, sha256 cad665dd..., 149 unit tests, storage 5 of 5) all match what IV&V found.
- Scope:
  - The changes stay in TO-19's areas: README security and Free write paragraphs, the Settings key note, src/ai/ and the CHANGELOG.
  - c7cdcdb holds the source and dist, and 11ce0a3 holds docs only. dist does not depend on README or CHANGELOG, and the HEAD build matches the committed dist.
  - No feature was added.

CHECKS RUN (worktree /home/claude/wt/TO-19 at 11ce0a3; `git status --porcelain` empty at start and end; scratch in /tmp/ivv19r4 and /tmp/ivv19r3; new scripts in verification/img/TO-19/scripts/r4-*)
- `git log --oneline 2184756..HEAD` exit 0: 11ce0a3, c7cdcdb.
- `git diff --stat 2184756..HEAD` exit 0: 5 files, +13 -11. Per commit: c7cdcdb dist, claude.ts, Settings.tsx; 11ce0a3 CHANGELOG.md, README.md.
- `git diff -U0 2184756..HEAD -- src` and `git diff --word-diff=porcelain ... -- dist/index.html` exit 0 (see No-code check).
- `node -e` with `typescript.transpileModule` (`removeComments`) on both revisions exit 0: claude.ts identical; Settings.tsx identical outside the note string.
- `npx tsc --noEmit` exit 0. `npx eslint .` exit 0. `npx prettier --check .` exit 0.
- `npx vitest run` exit 0: 16 files, 149 passed.
- `npx vite build --outDir /tmp/ivv19r4/dist --emptyOutDir` exit 0. `cmp` with dist/index.html exit 0. sha256 cad665ddc3fa5af5d87355f36bdcf58e66f2771d50d44a8c630b9c40d32be06b for both, matching the report.
- `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/storage.spec.ts --workers=1` exit 0: 5 passed.
- `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/freewrite.spec.ts tests/e2e/words.spec.ts:244 --workers=1` exit 0: 4 passed.
- Browser reruns (Google Chrome for Testing 153.0.8010.12, headful under `xvfb-run -a`, persistent profile, api.anthropic.com mapped to nothing, fake key only):
  - `r3-key.cjs 1 tab reload 6 plain`, `5 tab reload 6 plain` and `1 app reload 6 app app plain`: exit 0 each.
  - `r3-closetab.cjs 1 tab clear plain`: exit 0. The first attempt exited 1 because IV&V's shell started it before the log folder existed. It was rerun alone, and no deliverable was involved.
  - `r3-sametab.cjs app`: exit 0.
- `npx playwright test --config verification/img/TO-19/scripts/r4-net.config.ts --workers=1`, run from the worktree with system Chrome: exit 0, 1 passed. Fake key `sk-ant-api03-ivv-r4-probe-fake-...`. api.anthropic.com was mocked and every other http(s) request was recorded and aborted. Two earlier attempts exited 1 on IV&V's own config (module resolution from /tmp, then `__dirname` in ESM). Both were fixed, and no deliverable was involved.
- `node r4-shot.cjs` exit 0: img/TO-19/shot-r4-settings-note.png. IV&V viewed it: the note renders in full, and the field is empty with no key.
- Greps of src:
  - 7 localStorage keys and 2 sessionStorage keys.
  - Exactly one network call (`fetch(API_URL)`), with no XMLHttpRequest, sendBeacon, WebSocket or EventSource.
  - The key is used only in callClaude's authorization header and in sessionStorage.

LIMITS
- Edge on Windows was not run. Chrome for Testing stood in, as in rounds 2 and 3.
  - Edge's startup boost could not be tested. Startup boost keeps Edge running after its last window closes, which would delay "Edge's copy goes when Edge itself closes".
  - The sentence stays true as written, because it ties the deletion to Edge closing. The delay is still a residual Cal should know.
  - Surface check S-1 should repeat `1 tab reload 6 plain`, `1 app reload 6 app app plain` and `r3-closetab 1 tab clear plain` in Edge.
- Still not tested (carried): Reopen closed tab, Duplicate tab, crash recovery, discarded tabs, and lazily loaded background tabs at restore. Only clean closes were measured.
- Mutation tests were not rerun. No code changed, as the No-code check shows, so round 3's mutation results still apply.
- The full words.spec was not rerun (O-3).
- The protocol's second, independent IV&V for a security control is still outstanding. Rounds 1 to 4 are one lineage, and this round read the earlier records. TO-19 should not close on this record alone.
