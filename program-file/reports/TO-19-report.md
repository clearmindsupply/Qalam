# TO-19 report / SECURITY-ENG / Red-team fixes: Claude key out of persistent storage, hardening

Program PATH | Seat SECURITY-ENG (opus) | 2026-12-06 | worktree /home/claude/wt/TO-19, branch wt/TO-19 from feat/full-course at d20027d. Not pushed.

## STATUS

DONE WITH LIMITS. RT-01 closed per R-34, RT-02 to RT-05, RT-07 and RT-08 fixed with tests, RT-06 patched where a patch level exists and the rest listed. tsc, eslint, prettier, vitest (143 of 143), build (reproducible, equal to the committed dist) and go test are green. E2e: every spec except course-writing, 70 of 72 in the full run; the 2 failures are load related and not from this change (see EVIDENCE 6). Installers rebuilt twice with identical hashes.

## COMMITS

| Commit | What |
|---|---|
| 5e6da8e | fix: keep the Claude key for the window only and check every stored value (RT-01, RT-02, RT-03, README, CHANGELOG, dist rebuilt) |
| 8a33378 | fix: CI runs the installer tests and the sink grep, and drops the token (RT-04, RT-05) |
| 88a3dad | fix: installer prefers HKLM App Paths and reads Local State keys exactly (RT-07, RT-08) |
| ed26315 | fix: move minimatch to 11.0.10 for GHSA-3924-r96c-gp9w (RT-06) |

## WHAT CHANGED

**RT-01 (R-34).** src/ai/claude.ts: `ClaudeConfig` has no `remember`. The key is held in memory and in sessionStorage `qalam.claude.key` only; localStorage `qalam.claude.v1` holds `{workspaceId, model, effort}` and nothing else. `loadClaudeConfig()` runs at startup: it validates the options, rewrites `qalam.claude.v1` whenever the stored text differs from the clean options (this deletes any `apiKey` and `remember` an earlier build saved, and any unreadable value that might hold a key; if the rewrite fails it removes the item), and removes a planted `qalam.claude.key` from localStorage. `updateClaude` copies only the four known fields, so a stray `remember` from any caller is dropped. The key read back from sessionStorage must be a string of at most 256 characters with no control characters. src/screens/Settings.tsx: the Remember toggle is gone; the note under the key now says it is kept for this Qalam window only and is not saved with progress and settings. Backups were already key-free; `ClaudeOptions` and `readClaudeOptions` now live in claude.ts and backup.ts uses them.

**RT-02.** New src/core/stored.ts (type-only imports, so no import cycles): shared checks (`isObj`, `isInt`, `isText`, `isDate`, `isSafeKey`, `readStored`) and shape validators for progress and review. Every loader now falls back per key or per entry:
- progress (src/course/progress.ts, `loadProgress` body only): unsound parts dropped, best clamped to total, unknown lessons kept (an older copy must not erase a newer one's progress), `__proto__`, `constructor`, `prototype` keys dropped;
- review (src/course/review.ts, `loadReview` body only): entry shape checked (step 1 to 6, finite due within Date range, integer misses), unknown item keys kept (review already skips them);
- settings (src/core/settings.ts): `SETTING_RULES` moved here from backup.ts; `cleanSettings` checks each key on its own;
- Claude options: as above;
- writing profile (src/ai/profile.ts): `cleanProfile`; each pattern is rebuilt from its key (`category` or `category:letter`), so its label is regenerated and stored text never reaches the prompt; counts and dates checked; at most 500 patterns;
- practice set (src/ai/practice.ts): only `write` items with mode copy or recall, Arabic text of 1 to 60 characters, a prompt of at most 120 characters, optional Arabic `say`; at most 40 items; id and title fixed.
No error boundary was added (see CONCERNS 3).

**RT-03.** History entries are now `{at, issues}`. `loadProfile` strips `transcription` and `corrected` from stored entries and saves the cleaned profile back.

**RT-04, RT-05.** .github/workflows/ci.yml: step "No HTML injection sinks (T-08)" in the checks job (the red team's pattern, with `\beval\(` so "retrieval(" does not match, in the `if ... exit 1` form); new job "Installer tests" (setup-go 1.24.7, cache off, `GOTOOLCHAIN=local`, `go test ./...`, then payload copy and `go vet` for windows amd64 and arm64); `persist-credentials: false` on all three checkout steps. `cache: npm` was left as is (optional in RT-05).

**RT-07 (R-34).** tools/windows/edge.go (no build tag): `edgeCandidates(hklm, hkcu, programFilesX86, programFiles)` gives HKLM App Paths, HKCU App Paths, Program Files (x86), Program Files; `pickEdge` returns the first that exists. main.go `findEdge` calls them. HKCU is still used when HKLM names no existing file (per-user Edge).

**RT-08.** tools/windows/internal/edgeprofile/edgeprofile.go decodes `map[string]json.RawMessage` for the exact keys `profile` then `last_used`, as the red team's record gives. Duplicates: last wins, which matches Chromium (base/json/json_parser.cc reverses the dict storage "to keep the last of elements with the same key in the input"). Also added: input that is not valid UTF-8 pins Default (Chromium's reader rejects it unless JSON_REPLACE_INVALID_CHARACTERS is set; encoding/json would repair it). The validation pattern still appears once in source.

**Docs.** README "Your progress" split, with a new "Other files you open in Edge" paragraph: what another local HTML file can read and change, that saved values are checked at start, that the key is not in that data and old saved keys are deleted, the remaining limit (a file opened inside the Qalam window while the key is there), and spend limit and expiry advice. The Free write paragraph drops "Remember the key" and says the page text is not kept. tools/windows/README.md names edge.go, the exact-key decode, and the CI job. CHANGELOG Unreleased: two Changed lines (key per window, page text not kept), one Fixed line (a bad saved value no longer blanks a screen).

## RT-06 / dev advisories (npm audit, 2026-12-06)

`npm audit --omit=dev`: 0. Dev only, 7 entries:

| Package | Sev | In lockfile | Fixed by | Done here |
|---|---|---|---|---|
| minimatch (GHSA-3924-r96c-gp9w) | low | 11.0.9 | 11.0.10 (patch) | Yes, ed26315 |
| cross-spawn (GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh, GHSA-w3gc-668g-rf8f; Windows spawn) | critical | 7.0.6 | 7.1.1 (minor, within eslint's ^7.0.6) | No: not a patch level |
| vitest, @vitest/mocker (GHSA-82fw-gwwq-j7x9, GHSA-qxg6-89mg-rqv8) | critical, moderate | 3.2.7 | 4.1.12 or later (major); npm proposes 5.1.2 | No |
| tinypool (GHSA-5gmw-xhrv-c9v3, GHSA-85c8-ppgw-ccpr) | critical | 1.1.1 | via vitest major | No |
| vite (launch-editor on Windows, dev-server path and fs.deny issues, 8 advisories) | high | 5.4.21 | above 6.4.3 (major); npm proposes 8.4.1 | No |
| esbuild (GHSA-67mh-4wv8-2f99, dev server) | moderate | 0.21.5 | via vite major | No |

The minimatch change was checked in a scratch copy (/tmp/to19-ci) with a fresh `npm ci` from the new lockfile: minimatch 11.0.10 installed; typecheck, lint, format check, vitest 143 of 143 and build pass; dist/index.html byte-identical to the worktree build. Only the three minimatch lines of package-lock.json changed (`npm update` also wanted to add a root `engines` block; left out).

## EVIDENCE

1. **No code path writes the key to localStorage.** Grep: the only `localStorage.setItem` calls in src/ai/claude.ts write `clean` (the options) and `optionsOf(cfg)`; `apiKey` appears in src only in claude.ts (memory, sessionStorage, the Authorization header), FreeWrite.tsx and Settings.tsx (reads, and `updateClaude` from the field). Test: claude.test.ts "no call writes the key to localStorage, whatever is changed" spies on `Storage.prototype.setItem` for localStorage across every update plus a load; "a page that turns remember back on gets nothing" replays the red team's probe step. E2e storage.spec.ts runs the red team's probe page from another folder: after paste and Test connection (API mocked, `Bearer` header checked), no localStorage value holds the key, the probe's storage events saw no key-like value, a reload of the window keeps the key, a new window has none and Free write asks for it, and clearing the field removes it from sessionStorage.
2. **Migration deletes a stored key.** claude.test.ts: "first run of this build deletes a key and the remember flag", "also cleans unreadable or hostile config values, and a planted key under the session name" (cut-off JSON holding the key, wrong types, an array, `null`), and "runs the migration when the app starts" (fresh module import). E2e: "the first run of this build deletes a key an earlier build saved" (Free write asks for a key; options survive).
3. **Hostile storage does not blank a screen.** Unit: stored.test.ts (progress, review including the red team's `{"write|x||ا":null}`, settings per key, and every loader started over hostile and over unreadable storage), profile.test.ts (`patterns:null`, labels rebuilt, page text stripped and saved back), practice.test.ts. E2e: storage.spec.ts loads #/, practice, review, run/practice, course/m1-l1, settings, free and pen on fresh pages over wrong-typed values for all seven keys (including the three red team crash cases) and over unreadable JSON for all seven, with no page errors. Run against the base build d20027d, the e2e key tests and the wrong-types test fail (Home tabpanel missing), as expected; the unreadable-JSON test passes there too, since the old loaders already caught parse errors. The new Go rows LS-21, LS-22, LS-24 and LS-26 fail on the old decoder.
4. **CI.** ci.yml parses with PyYAML (jobs checks, installer, e2e). The sink step and the installer step were extracted from the YAML and run with `bash -e`: sink step exit 0 on src/, exit 1 with an `innerHTML` or `eval(` planted in a copy, exit 0 for `retrieval(`; installer step exit 0.
5. **Installer.** `go test ./...` passes (TestEdgeOrder new; TestFolder with LS-21 to LS-30 new; TestRefuse and fileurl unchanged). `go vet` clean for windows/amd64, windows/arm64 and linux. `gofmt -l` empty. `npm run build:windows` twice, identical SHA256SUMS:
   - Qalam-Setup-x64.exe 9f389700de23fd0caf358709990eac80fccd11aa89139394c9a48682057d13b8
   - Qalam-Setup-arm64.exe e2a02dfdb5c3422c0aad0d56ae477e69749d7663dab138f52cb455e7c9b49774
   - Qalam.html = dist/index.html 2fdec0c47b5ba35895a0f9331f79eef20ff5f1fc67d4e470f55cb0fc6cf520a7
   These differ from test build 1, as expected. Not run under Wine.
6. **Checks.** tsc exit 0; eslint exit 0; prettier clean; vitest 16 files, 143 of 143; `npm run build` leaves dist equal to the commit. E2e (all specs but course-writing, 72 tests, 2 workers, host load 7 to 10 with other seats running): 70 passed. course.spec "a full sentence is written one word at a time" hit its own 90 s cap; it fails the same way alone on the base build d20027d under the same load (the R-22 load timeout TO-16 recorded). words.spec "progress saves to a file and loads back" failed once (progress still present after remove and reload); it passed alone, and storage.spec plus that test passed 15 of 15 with `--repeat-each=3` at load 8.6. My edit to that test only moves the key seed to sessionStorage. course-writing.spec was not run (no writing or scorer change).
7. No em or en dashes in any changed source, test or doc line (grep of the diff, dist excluded).

## CONCERNS

1. **Parallel seats.** TO-18's compose e2e (with a key) must seed `sessionStorage['qalam.claude.key']`, not `qalam.claude.v1` in localStorage: the migration deletes a key found there. I changed `withKey` in tests/e2e/freewrite.spec.ts and the key seed in the backup test of tests/e2e/words.spec.ts (TO-17 edits that file elsewhere). I changed only the bodies of `loadProgress` (TO-17 edits `recordPart` next to it) and `loadReview` (TO-18 may touch review.ts). CHANGELOG and README edits are confined to the lines named above. Expect small merge conflicts at most.
2. **Version drift (AR-2).** Test build 1 run after this build reads no `remember`, defaults it to on, and would save a pasted key in localStorage again; this build deletes it on its next start. Cal should not go back to test build 1 once build 2 is installed.
3. **No error boundary.** RT-02 also asked for an App error boundary with Save my progress and Open Settings. It needs main.tsx or App.tsx, outside this order's file list (TO-18 edits App routes). Storage can no longer blank a screen, but any other render error still unmounts the app with no way back in an `--app` window. Recommend a small follow-up order.
4. **RT-06 not fully closed.** cross-spawn (critical, Windows) needs a minor bump (`npm audit fix`), and vitest, tinypool, vite and esbuild need majors. Needs a PM call: a chore order for `npm audit fix`, and a planned one for vitest 4.1.12 or later and vite above 6.4.3, or record an accepted risk (dev only, production 0). Until then, run `npm run dev` only on the default localhost binding on the Surface.
5. **RT-07 is the ruling's fix, not the red team's full one.** HKLM wins when it names an existing file; when it does not, HKCU is still trusted without the red team's suggested name and folder check (`msedge.exe` under `\Microsoft\Edge\Application`). Baseline MER-02-security IN-04 still says "HKCU then HKLM" and IN-21 rule 2 still describes a struct decode; both need the PM's wording update (program-file docs were not edited).
6. **RT-08 limits.** Matches Chromium on exact keys and duplicates. Deliberately stricter on a UTF-8 BOM (Chromium skips it; we pin Default) and invalid UTF-8. Still looser than Chromium on nesting depth and lone surrogate escapes. Every outcome is Default or a name that passes the pattern, so T-25 stays closed.
7. **Residual for the key (R-34).** A hostile page opened inside the Qalam window itself (for example a file dragged onto it) shares that window's sessionStorage and can read the key. Chromium may also keep session storage on disk for crash restore, so the docs say "for this window" and avoid "never on the device". Other local pages can still read and change progress, settings, review, recurring patterns and the Claude options (model, effort, workspace id), within the validated values.
8. **Newer-version settings.** Settings now keep only known keys, so an older copy that saves settings drops a newer copy's new settings (before, unknown keys were carried along). Progress and review keep unknown entries.

## Fix round 1

Record: verification/TO-19-ivv.md (FAIL, one MAJOR docs finding). Commits on wt/TO-19 over ed26315: cb02991 (F-1, F-2), 3fe6fcb (F-3), b91b6ba (F-4, dist rebuilt).

| Finding | Fix and evidence |
|---|---|
| F-1 (MAJOR) | README.md:161 now uses the record's sentences: the key "is not in the saved data that other files can read, and not in a progress file", and "Edge does write the window's session data, including the key, to your Edge profile folder while Qalam is open, and may keep it there until Edge next starts." Re-read README.md:46 ("not in that saved data", meaning the data other files share) and the Settings note ("not saved with your progress and settings"): both still say only what is true, as the record found, so they are unchanged. |
| F-2 | README.md:46 list adds "the practice letters and words from your last free write check, and your Claude model, depth, and workspace ID"; README.md:161 now reads "keeps the recurring patterns, how many pages you checked and when, and the practice letters and words from your last check". |
| F-3 | ci.yml sink step: `set +e`, grep, `rc=$?`, `set -e`; rc 0 fails ("HTML injection sink found"), rc other than 1 fails ("The sink grep could not run (exit N)"). Extracted from the parsed YAML (PyYAML, `python3 -I`) and run under `bash -eo pipefail`: clean src/ exit 0; planted `innerHTML` exit 1; no src/ prints "No such file or directory" then exit 1. |
| F-4 | profile.test.ts builds `patterns` with JSON.parse from text that has an own `"__proto__"` key (asserted with `Object.hasOwn` before the call), then asserts the result has no own `__proto__`, `Object.getPrototypeOf(p.patterns) === Object.prototype`, and `({}).count` is undefined. Mutation check: letting `__proto__` through in cleanProfile makes the test fail (prototype assertion); reverted. |

Checks on b91b6ba: tsc 0; eslint 0; prettier clean; vitest 16 files, 143 of 143; `npm run build` twice gives the same dist/index.html, sha256 a79f74257c393373c5dffbf39684144ab48c17fb6db48a92b1e0cfba1b8350c4 (source fingerprint ec3ce44 to 6194c35, because the fingerprint covers src/ including tests), committed. E2e, system Chrome, 1 worker, load about 2: storage.spec 4 of 4 and freewrite.spec 3 of 3 passed; words.spec "Settings shows the version and the source fingerprint" passed. No em or en dashes in added lines.

Concerns for this round:
1. dist/index.html changed (fingerprint only), so the round 1 installer hashes in EVIDENCE 5 no longer match the head. Rebuild the installers from the release commit before any test build ships.
2. The record's suggestion that R-34 and T-07 say "for the open window, and on disk until Edge next starts" is a PM document change; not made here.

## Fix round 2

Record: verification/TO-19-ivv-r2.md (FAIL, N-1 MAJOR, N-2 MINOR). Ruling R-47 (replaces R-46). Commits on wt/TO-19 over b91b6ba: d257220 (code, Settings note, tests, dist), 2184756 (README, CHANGELOG).

| Item | Fix and evidence |
|---|---|
| R-47 code | src/ai/claude.ts `isReload()` reads `performance.getEntriesByType?.('navigation')[0]?.type`; `loadClaudeConfig` keeps the sessionStorage key only on `reload` and removes it on any other type, with no entry, or when the read throws (also when the stored value is not a plausible key). |
| R-47 unit test | claude.test.ts stubs the navigation entry: reload keeps the key; navigate, back_forward, prerender, no entry and a throwing read each give `''` and remove `qalam.claude.key`. 27 of 27 pass; with the gate removed (`isReload() \|\| true`) 5 fail. |
| R-47 e2e | storage.spec.ts "only a reload keeps the key" drives a reload (type `reload`, key kept), `about:blank` then a new open in the same tab (type `navigate`, field empty, sessionStorage null), and `about:blank` then Back (type `back_forward`, field empty, sessionStorage null). Passes on d257220; on the b91b6ba build it fails at the navigate step (field still holds the key). freewrite.spec now opens, sets the key, and reloads; the words.spec backup test types the key in Settings (TO-17 file, that test only). |
| N-1 docs | README.md:161, the Settings note (Settings.tsx:169-173) and CHANGELOG.md:35 now say only R-47's list: kept for the open Qalam window and survives a reload; you paste it again each time you open Qalam; Edge writes the window's session data, including the key, to the profile folder while Qalam is open; after Qalam closes that copy can stay on disk until a later Edge start, depending on the start-up setting; other HTML files cannot read it; clearing the key field before closing removes it. Dropped as outside that list: "not in a progress file" (README.md:161; README.md:90 still says it) and, in the Settings note, "not saved with your progress and settings" and "sent only to api.anthropic.com". The CHANGELOG line keeps the R-34 change itself (Remember removed, old saved keys deleted). |
| N-2 | README.md:46 sentences 2 and 3 and README.md:161's last sentence are the record's replacement text, word for word; R-47 changes no statement in them. |

Checks on 2184756: tsc 0; eslint 0; prettier clean; vitest 16 files, 149 of 149; `npm run build` twice, same dist/index.html sha256 76e38f5d3b26d91f4a55bb3f5116f43971c53e0a06b88150be10617486b1cd90, committed. E2e, system Chrome, 1 worker, load about 1.8: storage.spec 5 of 5, freewrite.spec 3 of 3, words.spec 6 of 6 (14 passed). No em or en dashes in added lines.

Concerns for this round:
1. Removing "sent only to api.anthropic.com" from the Settings note follows "docs say only this" strictly. It was verified true in round 2. The PM can put it back if R-47 is about storage claims only.
2. The N-2 text says "when you checked each page"; free write keeps the last 30 pages' times and mistake counts, plus a total page count, which Settings shows. CHANGELOG.md:36 still says it keeps "the recurring mistakes, how many pages you checked, and when", which is not in this round's list and does not mention the practice set. Left as is.
3. The README.md:46 list says "everything Qalam saves there". If TO-18 adds stored values (Today, Practice scope), the list must grow at merge.
4. R-47's residual: a closed app-mode window can still leave the key in the profile folder on disk until a later Edge start (R-47 docs say so). A reload that Edge reported as another type would ask Cal to paste the key again.
5. dist changed again, so the installers need a rebuild before any test build ships (O-2).
6. context/02-architecture.md:66-67 still describe Remember (O-1); not in this order's areas.

## Fix round 3

Record: verification/TO-19-ivv-r3.md (FAIL on prescribed wording: N3-1, N3-2 MAJOR, N3-3 MINOR; R-47 code verified). Rulings R-48, R-49. Commits on wt/TO-19 over 2184756: c7cdcdb (Settings note, claude.ts comment, dist), 11ce0a3 (README, CHANGELOG).

| Item | Final text and evidence |
|---|---|
| N3-1 | Settings note: "Other HTML files cannot read it unless one is opened in this Qalam window while the key is there." README.md:161: "Other HTML files cannot read it unless one is opened in the Qalam window itself while the key is there (see Other files you open in Edge, above)." CHANGELOG.md:35: "Other HTML files cannot read it unless one is opened in the Qalam window itself while the key is there." |
| N3-2 (a) | Settings note, README.md:161 and CHANGELOG.md:35: "After Qalam closes, that copy can stay on disk, even through later Edge starts, depending on your Edge start-up setting." |
| N3-2 (b) | Settings note: "Clearing this field before you close Qalam removes it from the window, and Edge's copy goes when Edge itself closes." README.md:161: "Clearing the key field in Settings before you close Qalam removes it from the window, and Edge's copy goes when Edge itself closes." CHANGELOG.md:35: "Clearing the key field before you close Qalam removes it from the window, and Edge's copy goes when Edge itself closes." |
| R-48 | Settings note: "The key is sent only to api.anthropic.com." README.md:161: "The key is never in a progress file." |
| N3-3 | README.md:46: "and from free write the recurring mistakes, how many pages you have checked, when you checked each of the last 30 and how many mistakes each had, and the letters and words you last chose to practice." README.md:161: "On this device Qalam keeps the recurring patterns, how many pages you have checked, when you checked each of the last 30 and how many mistakes each had, and the letters and words you last chose to practice." CHANGELOG.md:36: "Free write no longer keeps the text of your checked pages on the device, apart from the words you last chose to practice. It keeps the recurring mistakes, how many pages you checked, and when you checked each of the last 30 and how many mistakes each had." All are the record's text word for word. |
| Code comment | The old claim was not in any comment (grep for "disk copy" and "cleared at that load" in src and tests: none). The loadClaudeConfig comment now states R-49's code clause: "On any other load it deletes the key from the window's session data, so a Qalam tab that Edge restores never has it; its bytes leave the profile folder when Edge closes." No code changed. The d257220 commit message's "clears the disk copy" claim is corrected in c7cdcdb's message; the earlier commit was not rewritten. |

Checks on 11ce0a3: tsc 0; eslint 0; prettier clean; vitest 16 files, 149 of 149; `npm run build` twice, same dist/index.html sha256 cad665ddc3fa5af5d87355f36bdcf58e66f2771d50d44a8c630b9c40d32be06b, committed, and the built page holds the new note. storage.spec 5 of 5 (system Chrome, 1 worker). Sweeps: grep of src, tests, README and CHANGELOG for the old phrases ("until a later Edge start", "cannot read it.", "removes it.", "each page and how many"): none. U+2014 and U+2013 in added lines (dist excluded): none. Every changed sentence starts with a capital and uses sentence case; Edge, Qalam, Settings and Course stay capitalized as names.

Concerns for this round:
1. R-48 says CHANGELOG's stored-data line should list the practice set. The record's CHANGELOG.md:36 text, which R-49 adopts, names the practice words but not the practice letters. Applied as written.
2. R-49's residuals (on disk through later starts; Edge's copy goes only when Edge closes, and Windows startup boost can keep Edge running) are documented, not removed. Surface check S-1 should repeat the round 3 runs in Edge.
3. dist changed again (cad665dd...), so the installers need a rebuild before any test build ships.
4. O-3 (words.spec backup test flaky in full-spec runs, from before round 2, TO-17's file) and O-1 (context/02-architecture.md still describes Remember the key) remain open, outside this order's areas.
