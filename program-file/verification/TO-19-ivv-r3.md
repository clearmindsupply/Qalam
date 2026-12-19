VERDICT: FAIL | TO-19 | round 3 (scoped re-check of fix round 2, head 2184756) | confidence: high

R-47's code does what the ruling asks, and the tests prove it. In a real browser with a persistent profile, under both start-up settings, for a normal tab and for `--app=` launches, every first open and every restored tab had an empty key field and no key in sessionStorage, and a reload kept the key. Removing or bending the rule fails both the unit tests and the e2e test. N-2 was applied word for word. The round fails on the docs. Three of the key sentences that R-47 prescribes, and that the seat copied exactly, are not exactly true: N3-1 and N3-2, both MAJOR. Part of that miss is IV&V's own. Round 2's proposed ruling text contained "Other HTML files cannot read it", and the N-2 text that N3-3 corrects came from round 2. Because R-47 says "Docs say only this", the PM must amend R-47 before the seat can fix N3-1 and N3-2.

| ID | Sev | Status | Pointer and evidence |
|----|-----|--------|----------------------|
| N-1 | MAJOR | Code FIXED. Docs REPLACED, but the new text is not exact (N3-1, N3-2) | src/ai/claude.ts:62-72 (`isReload`), :111-118 (key read only on `reload`, otherwise removed). Behaviour table below: restored tab `back_forward`, field empty, sessionStorage null (screenshot img/TO-19/shot-r3-restored-tab.png). Round 2's failing case `1 tab plain` now passes. |
| N-2 | MINOR | FIXED as specified | README.md:46 sentences 2 and 3 and README.md:161's last two sentences match the round 2 record's text word for word. The round 2 wording still leaves gaps: N3-3. |
| N3-1 | MAJOR | NEW | "Other HTML files cannot read it." Settings.tsx:172 and CHANGELOG.md:35 state it with no exception. README.md:161 states it and points to README.md:46, which says the opposite for a file opened in the Qalam window. Measured: that file reads the key. |
| N3-2 | MAJOR | NEW | "After Qalam closes, that copy can stay on disk until a later Edge start" and "Clearing the key field before you close Qalam removes it". Settings.tsx:171-173, CHANGELOG.md:35, README.md:161. Measured: the copy survives a later start, and clearing the field leaves the key in the profile folder while Edge keeps running. |
| N3-3 | MINOR | NEW | Stored-data lists. README.md:46 ("everything Qalam saves there") and :161 leave out the page count and say "each page" where only the last 30 are kept. CHANGELOG.md:36 leaves out the per-page mistake counts and the practice set. |
| O-1 | obs | carried | context/02-architecture.md:67-68 still describe "Remember the key". Outside TO-19's areas. |
| O-2 | obs | carried | dist changed again (sha256 76e38f5d...), so the installers need a rebuild before any build ships. |
| O-3 | obs | NEW | tests/e2e/words.spec.ts:244 (backup test) is flaky on this host. It failed 2 of 4 full-spec runs both at 2184756 and at b91b6ba, always at :287 (after the reload, the removed progress still shows). It passed 10 of 10 when run alone. The flake predates fix round 2, and fix round 2 changed only the test's key setup. Root cause not established. This is a TO-17 file. |
| O-4 | obs | NEW | The Settings note no longer says the key "is sent only to api.anthropic.com" or "is not saved with your progress and settings" (seat concern 1). Both were true (round 2), and README.md:46 and :90 still cover the second. Whether to put them back is a PM call on R-47's scope, not a defect. |

R-47 BEHAVIOUR, MEASURED (Chrome for Testing 153 headful under Xvfb, spawned directly, so without Playwright's `--disable-back-forward-cache`; persistent `--user-data-dir`; `session.restore_on_startup` 1 = Continue where you left off, 5 = new tab page; clean close by CDP `Browser.close`; fake key `sk-ant-api03-ivv-r3-probe-fake-...` only; api.anthropic.com mapped to nothing. "Disk" = every profile file holding the key as ASCII or UTF-16LE.)

| Run (script args) | First open | Reload | Disk while open | After close | Later runs |
|---|---|---|---|---|---|
| `r3-key 1 tab reload 6 plain` | navigate, field empty, no key | reload twice: key kept in field and sessionStorage | SessionStorage-wal | SessionStorage | Run 2: tab restored, back_forward, field empty, no key. The key bytes stay in SessionStorage at 6 s and 18 s and are gone at run 2 close. |
| `r3-key 1 app reload 6 app app plain` | navigate, empty | kept | -wal | SessionStorage | Runs 2 and 3 (app): new window, navigate, empty, no key. The bytes stay during and after both runs. Run 4 (plain): no Qalam window restored, the bytes still there, gone at run 4 close. |
| `r3-key 1 app none 6 plain` | navigate, empty | not run | -wal | SessionStorage | Run 2 (plain): new tab page. The bytes stay during run 2 and are gone at close. |
| `r3-key 1 tab none 6 app plain` | navigate, empty | not run | -wal | SessionStorage | Run 2 (app): navigate, empty. The bytes stay through run 2 and its close. Run 3 (plain): old tab restored, back_forward, empty, no key. The bytes stay during run 3 and are gone at close. |
| `r3-key 5 tab reload 6 plain` | navigate, empty | kept | -wal | SessionStorage | Run 2: gone by 6 s. |
| `r3-key 5 app reload 6 app plain` | navigate, empty | kept | -wal | SessionStorage | Run 2 (app): navigate, empty, gone by 6 s. Run 3: none. |
| `r3-key 1 tab clear 6 plain` | navigate, empty | not run | -wal, still there after clearing | none | Run 2: restored tab, back_forward, empty. None on disk. |
| `r3-key 1 tab show 6 plain`, `1 app show 6 plain` | navigate, empty | not run | -wal only | SessionStorage only, none in Sessions/ (Show clicked, field type text) | Gone at run 2 close. |
| `r3-closetab 1 tab keep plain` | | | -wal | Qalam tab closed, browser still open: -wal at 15 s and 60 s. Browser closed: none. | Run 2: none. |
| `r3-closetab 1 tab clear plain`, `5 tab clear plain`, `1 app clear app` | | | -wal, still there after clearing | Qalam closed, browser still open: -wal at 15 s and 60 s. Browser closed: none. | Run 2: none. The app relaunch opens empty. |
| `r3-sametab tab`, `r3-sametab app` | | | | | Another file in a new tab reads null. Another file opened in the Qalam tab or app window reads the key. Back to Qalam: back_forward with a fresh load (no back-forward cache for file://), field empty, key deleted. Forward to the other file then reads null. A new open of Qalam in the same tab: navigate, empty. |
| `r3-hold tab` + sqlite (`python3 -I`) | | | | SessionStorage | Run 2 at 8 s: restored tab, no key. A copy of SessionStorage plus -wal (what Chrome reads) has 0 rows holding the key. The main file alone has 1 row. The bytes are still there at 90 s and gone at close. |

So R-47's code clause holds in every case: a restored Qalam never has the key. R-47's clause that "the disk copy is cleared at that load" does not hold. That load deletes the key from the live data, but its bytes stay in the SessionStorage file until Edge closes. The d257220 commit message repeats the claim.

STATEMENT AUDIT (every statement about the key or stored data in README.md, Settings.tsx, CHANGELOG.md at 2184756)

| Where | Statement (short) | Result | Evidence |
|---|---|---|---|
| README.md:11 | Settings and progress saved in Edge on this device | TRUE | settings.ts:70, progress.ts:28 |
| README.md:44 | Progress, settings, review queue saved in Edge, lost only if site data cleared | TRUE in context | unchanged since round 2 |
| README.md:46 s1 | Every file opened from disk in the profile shares Qalam's saved data | TRUE | round 1 (Chrome) |
| README.md:46 s2 | A file can read and change "everything Qalam saves there: ..." | NOT EXACT (N3-3) | localStorage holds 7 keys: course, settings, review, path.open, claude.v1, writingProfile, practice. All are listed except `sessions`, the page count (profile.ts:23, 144). History keeps only 30 pages (profile.ts:46, 146), so "each page" is wrong. |
| README.md:46 s3 | Each saved value is checked before use, a bad one dropped | TRUE | settings.ts:60, profile.ts:86, claude.ts:82-108 at module load; progress.ts:22, review.ts:55, practice.ts:43, path.ts:99-105 at read. storage.spec hostile tests pass. |
| README.md:46 s4 | Key not in that saved data; kept for the open window; earlier saved key deleted | TRUE | claude.ts:105-110, :124-137. Migration unit and e2e tests pass. |
| README.md:46 s5 | A file opened inside the Qalam window could read the key | TRUE | r3-sametab: reads the key in the tab and in the app window |
| README.md:90 | The key is never written to the progress file | TRUE | backup.ts unchanged. words.spec asserts it (10 of 10 alone). |
| README.md:161 s1 | Only on Check: ink, meant-to-write text, patterns, to api.anthropic.com | TRUE | unchanged since round 2 |
| README.md:161 s2 | Kept for the open window and survives a reload | TRUE | reload type kept the key in all reload runs (tab and app, settings 1 and 5) |
| README.md:161 s3 | You paste it again each time you open Qalam | TRUE | Field empty and no key on every first open (navigate), shortcut relaunch (navigate), restored tab (back_forward), same-tab new open, and Back |
| README.md:161 s4 | Edge writes the session data, including the key, to the profile while open | TRUE | SessionStorage-wal in every run |
| README.md:161 s5 | After Qalam closes, the copy can stay on disk until a later Edge start | NOT EXACT (N3-2a) | Setting 1: the bytes stay through later starts and are removed only when Edge closes after a plain start |
| README.md:161 s6 | Other HTML files cannot read it (see above) | NOT EXACT (N3-1) | Contradicts README.md:46 s5, which it points to. Measured readable in the Qalam window. |
| README.md:161 s7 | Clearing the key field before closing removes it | NOT EXACT (N3-2b) | The bytes stay in -wal while Edge keeps running (15 s and 60 s after Qalam closed) and go at browser close |
| README.md:161 s8 | Keeps patterns, when each page was checked and its mistake count, last chosen practice letters and words | NOT EXACT (N3-3) | Last 30 pages only. Page count not listed. |
| README.md:161 s9 | Apart from practice words, no page text kept | TRUE | cleanProfile keeps only {at, issues}. Practice words come from the page (practice.ts:17). |
| README.md:163, :212, :214 | API from the browser with your key; free write needs a key; review queue in one browser | TRUE | unchanged |
| Settings.tsx:43, :74-76 | Key not in the file; progress, review, settings kept in Edge on this device | TRUE | backup.ts; localStorage only |
| Settings.tsx:93-94 | Loading a file leaves the key as it is | TRUE | No reload in src (grep). words.spec asserts sessionStorage still holds the key after load. |
| Settings.tsx:170 | Kept for this window, survives a reload; paste again each time | TRUE | as README.md:161 s2, s3 |
| Settings.tsx:170-171 | Edge writes the session data, including the key, while open | TRUE | as README.md:161 s4 |
| Settings.tsx:171-172 | Can stay on disk until a later Edge start | NOT EXACT (N3-2a) | as README.md:161 s5 |
| Settings.tsx:172 | Other HTML files cannot read it | NOT EXACT (N3-1) | No exception given. Measured readable in the Qalam window. |
| Settings.tsx:172-173 | Clearing this field before you close Qalam removes it | NOT EXACT (N3-2b) | as README.md:161 s7 |
| Settings.tsx:237-238 | N pages checked, M patterns tracked on this device | TRUE | profile.sessions, profile.patterns |
| CHANGELOG.md:26 | Key never saved in the file | TRUE | as README.md:90 |
| CHANGELOG.md:35 | Same seven sentences as README.md:161 s2-s7, plus Remember gone, earlier key deleted, other files could read a saved key | s1-s3 TRUE; "until a later Edge start" N3-2a; "Other HTML files cannot read it" N3-1; "removes it" N3-2b; the last two TRUE | as above |
| CHANGELOG.md:36 | Free write keeps no page text; keeps recurring mistakes, how many pages, and when | NOT EXACT (N3-3) | Also keeps each page's mistake count (last 30 only) and the practice set, whose words come from your pages |
| CHANGELOG.md:41 | A bad saved value no longer blanks a screen; that value is dropped | TRUE | storage.spec hostile tests pass (round 1 method) |

TESTS AND MUTATIONS (src/ai/claude.ts mutated in the worktree, each mutant built to /tmp/ivv19r3/Mn/dist, `git checkout -- src/ai/claude.ts` after each, `git status --porcelain` empty after each and at the end)

| Mutant | vitest src/ai/claude.test.ts | e2e storage.spec against the mutant build |
|---|---|---|
| M0 control (HEAD build, same harness) | 27 passed | 5 passed, exit 0 |
| M1 rule removed (always read the key) | exit 1: navigate, back_forward, prerender, no entry, throwing read (5 failed, matches the seat's report) | exit 1 at storage.spec.ts:129 (navigate: field still has the key) |
| M2 no delete on a non-reload load | exit 1 (6 failed) | exit 1 at :130 (sessionStorage not null after navigate) |
| M3 `type !== 'navigate'` (back_forward kept) | exit 1: back_forward, prerender, no entry | exit 1 at :139 (back_forward step) |
| M4 `return false` (reload deletes) | exit 1: reload row, reload-and-bad-value row, migration row | exit 1 at :96 and :123 (reload steps) |

The unit tests cover reload, navigate, back_forward, prerender, no entry and a throwing read (claude.test.ts:213-252). The e2e test (storage.spec.ts:113-141) drives reload, navigate and back_forward and asserts each reported type. Playwright launches Chromium with `--disable-back-forward-cache`, so the e2e Back step never meets that cache. The real-browser runs, which have the cache on, show the same result for file://.

FINDINGS

- [MAJOR] N3-1. "Other HTML files cannot read it" is not true for a file opened in the Qalam window.
  - Pointers: Settings.tsx:172 and CHANGELOG.md:35 (no exception given), and README.md:161 (points to README.md:46, which says the opposite).
  - Measured: with the key in Qalam, another HTML file opened from disk in the same tab, or in the same `--app=` window, reads `qalam.claude.key` (`r3-sametab tab` and `app`: "read:FAKE KEY"). A file in a new tab reads null. README.md:46 s5 is right. The Settings note, which Cal reads when he pastes the key, says the reverse with no exception.
  - Origin: the sentence is in R-47's prescribed list, which took it from the R-46 replacement text in IV&V's round 2 record.
  - Severity: MAJOR. It is misleading content about the secret, in the same class as F-1 and N-1.
  - Fix (after the PM amends R-47):
    - Settings.tsx:172: "Other HTML files cannot read it." becomes "Other HTML files cannot read it unless one is opened in this Qalam window while the key is there."
    - CHANGELOG.md:35: "Other HTML files cannot read it." becomes "Other HTML files cannot read it unless one is opened in the Qalam window itself while the key is there."
    - README.md:161: "Other HTML files cannot read it (see Other files you open in Edge, above)." becomes "Other HTML files cannot read it unless one is opened in the Qalam window itself while the key is there (see Other files you open in Edge, above)."

- [MAJOR] N3-2. Two of the disk statements are not exact.
  - Pointers: Settings.tsx:171-173, CHANGELOG.md:35, README.md:161.
  - (a) "After Qalam closes, that copy can stay on disk until a later Edge start, depending on your Edge start-up setting." With the new tab page setting (5), this is true: the copy is gone by 6 s into the next start. With Continue where you left off (1), the copy survives the later start.
    - After a plain start, the restored tab drops the key from the live data at load. The bytes stay in `Default/SessionStorage` for the rest of that session: 6 s, 18 s and 90 s were measured, and the sqlite check found the row in the main file. They go only when Edge closes.
    - Shortcut starts (`--app=`) leave the copy through any number of starts and closes (`1 app reload 6 app app plain`, `1 tab none 6 app plain`).
    - So the copy ends when Edge closes after a later start, not at the start.
  - (b) "Clearing the key field before you close Qalam removes it." Clearing empties sessionStorage at once, and no restored tab gets the key. On disk, the key stays in `SessionStorage-wal` while Edge keeps running, at 15 s and 60 s after Qalam closed, under both settings, tab and app (`r3-closetab ... clear`). It goes only when Edge itself closes. On Windows, Edge's background mode (startup boost) can keep Edge running after its last window closes, so the bytes could stay longer there. That could not be tested here.
  - Origin: R-47 prescribes both sentences. Round 2 proposed "leaves nothing for Edge to bring back", which is exact. R-47 changed it to "removes it". R-47's code clause "the disk copy is cleared at that load" is also not what happens on disk, though no user-facing text repeats it.
  - Severity: MAJOR. Both sentences understate how long the secret stays on disk, the same class as N-1.
  - Fix (after the PM amends R-47; the same three edits in each file):
    - README.md:161 and CHANGELOG.md:35:
      - "After Qalam closes, that copy can stay on disk until a later Edge start, depending on your Edge start-up setting." becomes "After Qalam closes, that copy can stay on disk, even through later Edge starts, depending on your Edge start-up setting."
      - "Clearing the key field (in Settings) before you close Qalam removes it." becomes "Clearing the key field (in Settings) before you close Qalam removes it from the window, and Edge's copy goes when Edge itself closes." Keep "in Settings" in README.
    - Settings.tsx:171-173: the same, with "Clearing this field before you close Qalam removes it from the window, and Edge's copy goes when Edge itself closes."
    - Then rebuild dist (and later the installers, O-2). storage.spec.ts:72 asserts only "kept for this Qalam window and survives a reload", so it still passes.
  - Proposed R-47 docs clause covering N3-1 and N3-2: "the key is kept for the open Qalam window and survives a reload, and you paste it again each time you open Qalam; Edge writes the window's session data, including the key, to your Edge profile folder while Qalam is open; after Qalam closes that copy can stay on disk, even through later Edge starts, depending on your Edge start-up setting; other HTML files cannot read it unless one is opened in the Qalam window itself while the key is there; clearing the key field before you close Qalam removes it from the window, and Edge's copy goes when Edge itself closes."
  - Proposed R-47 code clause: replace "and the disk copy is cleared at that load" with "and that load deletes it from the window's session data; its bytes leave the profile folder when Edge closes".
  - Each proposed sentence was checked against the runs above.

- [MINOR] N3-3. The stored-data lists are still not exact.
  - (a) README.md:46 claims to list "everything Qalam saves there" but leaves out the page count (`sessions`, profile.ts:23, 144). Free write and Settings show that count ("N pages checked", FreeWrite.tsx:184, Settings.tsx:237), and another file can read and change it.
  - (b) README.md:46 and :161 say "when you checked each page and how many mistakes it had". Only the last 30 checked pages are kept (MAX_HISTORY, profile.ts:46, 146).
  - (c) CHANGELOG.md:36 ("It keeps the recurring mistakes, how many pages you checked, and when") leaves out the per-page mistake counts and the practice set. Its "no longer keeps the text of your checked pages" leaves out that the practice words come from your pages. That contradicts README.md:161 s9. The seat flagged this as concern 2.
  - Origin: (a) and (b) come from IV&V round 2's own replacement text.
  - Fix:
    - README.md:46: "and from free write the recurring mistakes, when you checked each page and how many mistakes it had, and the letters and words you last chose to practice." becomes "and from free write the recurring mistakes, how many pages you have checked, when you checked each of the last 30 and how many mistakes each had, and the letters and words you last chose to practice."
    - README.md:161: "On this device Qalam keeps the recurring patterns, when you checked each page and how many mistakes it had, and the letters and words you last chose to practice." becomes "On this device Qalam keeps the recurring patterns, how many pages you have checked, when you checked each of the last 30 and how many mistakes each had, and the letters and words you last chose to practice."
    - CHANGELOG.md:36 becomes "Free write no longer keeps the text of your checked pages on the device, apart from the words you last chose to practice. It keeps the recurring mistakes, how many pages you checked, and when you checked each of the last 30 and how many mistakes each had."

STANDARD SWEEP (fix commits d257220 and 2184756)
- Every changed line was read: claude.ts (+19 -6), claude.test.ts (+52 -2), Settings.tsx (4 lines), storage.spec.ts (+34 -1), freewrite.spec.ts, words.spec.ts (the backup test only), README.md (2 lines), CHANGELOG.md (1 line), dist (minifier renames plus the new note).
- Counts:
  - U+2014 and U+2013: 0 in added lines (dist excluded) and 0 in both commit messages.
  - TODO, TBD, XXX, FIXME, lorem, "[insert": 0.
- The changed user-facing text is plain and in sentence case.
- Both commits use Conventional prefixes (`fix:`, `docs:`) and carry both trailer lines.
- Scope: the files are in TO-19's areas, except words.spec.ts (TO-17), where the change is minimal, says so, and is in the report. No extra features.

CHECKS RUN (worktree /home/claude/wt/TO-19 at 2184756; `git status --porcelain` empty before, after every mutation and at the end; scratch in /tmp/ivv19r3; scripts in verification/img/TO-19/scripts/r3-*.cjs)
- `git log --oneline b91b6ba..HEAD` exit 0: 2184756, d257220. `git diff --stat b91b6ba..HEAD` exit 0: 9 files, +135 -34.
- `npx tsc --noEmit` exit 0. `npx eslint .` exit 0. `npx prettier --check .` exit 0. `npx vitest run` exit 0: 16 files, 149 passed.
- `npx vite build --outDir /tmp/ivv19r3/dist --emptyOutDir` exit 0. `cmp` with dist/index.html exit 0 (identical). sha256 for both is 76e38f5d3b26d91f4a55bb3f5116f43971c53e0a06b88150be10617486b1cd90, which matches the report.
- `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/<spec> --workers=1`:
  - storage: 5 passed, exit 0.
  - freewrite: 3 passed, exit 0.
  - words: 5 passed and 1 failed (O-3), exit 1. The backup test alone passed (exit 0). The backup test with `--repeat-each=10` passed 10 of 10 (exit 0).
  - words `--repeat-each=4`: 22 passed, 2 failed at :287, exit 1. The same at b91b6ba (git archive with node_modules linked): 22 passed, 2 failed at :287, exit 1.
- Mutations M1 to M4 (table above): vitest exit 1 each. Mutant builds exit 0, each differing from the HEAD dist. e2e storage exit 1 each. M0 control exit 0. The e2e ran from /tmp/ivv19r3/Mn with `--config /home/claude/wt/TO-19/playwright.config.ts`, so `dist/index.html` resolved to the mutant build.
- `xvfb-run -a node r3-key.cjs` exit 0 for each: `1 tab reload 6 plain`, `5 tab reload 6 plain`, `5 app reload 6 app plain`, `1 app reload 6 app app plain`, `1 app none 6 plain`, `1 tab clear 6 plain`, `1 tab show 6 plain`, `1 tab none 6 app plain`, `1 app show 6 plain`.
- `r3-closetab.cjs` exit 0 for each: `1 tab clear plain`, `5 tab clear plain`, `1 app clear app`, `1 tab keep plain`.
- `r3-sametab.cjs tab` and `app` exit 0. `r3-hold.cjs tab` exit 0, then a sqlite read of the copied files (`python3 -I`, sqlite 3.53.1) exit 0. `r3-shot.cjs` exit 0 (img/TO-19/shot-r3-restored-tab.png: restored tab, field empty with Show on, new note visible).
- Failed runs: the first runs of r3-sametab and r3-closetab exited 1 because IV&V's scripts filled the field before opening Settings, and two first r3-key runs exited 1 on a wrong script path. All were fixed and rerun as listed. No deliverable was involved.
- Sweeps: `git diff b91b6ba..HEAD -- . ':!dist' | grep '^+'` for U+2014, U+2013 and placeholder words: no match (rc 1).
- Code checks: grep of src for every localStorage and sessionStorage use (7 localStorage keys, 2 sessionStorage keys), and for `location.reload`, `location.assign` and `location.replace`: none. `grep -rn disable-back-forward-cache` in playwright-core: present in Chromium's default args.

LIMITS
- Edge on Windows was not run. Chrome for Testing 153 (Linux, headful under Xvfb) stood in, as in round 2. Edge's startup boost, which keeps Edge running after its last window closes, could not be tested. It would lengthen the N3-2 cases that depend on Edge running. Surface check S-1 should repeat `1 tab reload 6 plain`, `1 app reload 6 app app plain` and `r3-closetab 1 tab clear plain` in Edge.
- Not tested: Reopen closed tab (Ctrl+Shift+T), Duplicate tab, crash recovery, a tab discarded under memory pressure, and a lazily loaded background tab at restore. There was no X automation tool to send browser accelerators, and CDP has no command for these. R-47's stated cost covers a load type other than reload: you paste the key again.
- Only clean closes (CDP `Browser.close`) were measured. After a crash or kill, the WAL remains until the next start.
- The protocol's second, independent IV&V for a security control is still outstanding. Rounds 1 to 3 come from the same lineage, and two of this round's findings trace to round 2's own text.
