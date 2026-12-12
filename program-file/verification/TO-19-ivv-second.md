VERDICT: FAIL | TO-19 | second independent IV&V (high-stakes double check), head 11ce0a3 | confidence: high

Material: git worktree /home/claude/wt/TO-19, branch wt/TO-19, head 11ce0a3, merge base d20027d (feat/full-course), 11 commits, 28 files. Every check ran on a clean export of 11ce0a3 (`git archive`) under /tmp/ivv2, never in the worktree. The first IV&V records (TO-19-ivv*.md) and verification/img/TO-19/ were not opened. Browser: Google Chrome for Testing 153.0.8010.12 (stands in for Edge; both Chromium), headless and headed under Xvfb. Wine 9.0 x64. Go 1.24.7. Node 22.23.5. Fake keys only; every network request was routed, aborted or mocked; no real API call.

Why FAIL: all six acceptance criteria are met, and the key control itself holds in every attack I ran. One MAJOR finding (F-1): a sentence that R-49 prescribes, and that README, Settings and CHANGELOG now carry, says Edge's copy of the key goes when Edge closes. I measured that this holds only when Edge closes normally. When Chromium ends through the path the operating system uses at shutdown or sign-out, or stops unexpectedly, the key's bytes stay in the profile folder. In the crash case they stayed even after a later normal close.

## Criteria

| AC | Result | Evidence |
|----|--------|----------|
| 1 No code path writes the key to localStorage (grep plus test) | MET | Grep: the only `localStorage.setItem` calls in src/ai/claude.ts write `clean` (options, :98) and `optionsOf(cfg)` (:128). `apiKey` is read in FreeWrite.tsx:45 and Settings.tsx:153 and written only through `updateClaude`, which copies four fields (:144-147). Unit: claude.test.ts:141, :150, :173. A mutation that writes `cfg` to localStorage makes 3 of 27 fail. E2e storage.spec.ts:64 passes. My attack run (attack1.cjs): Qalam localStorage holds no key. A probe page in another tab saw 1 storage event, for qalam.claude.v1, with no key in it. A probe opened later sees no key in localStorage or sessionStorage. A probe opened in a tab created from the Settings link (rel=noreferrer) sees no key. |
| 2 Migration deletes a stored key (test) | MET | claude.test.ts:184, :197, :253. Removing the rewrite at claude.ts:96 makes those 3 fail. E2e storage.spec.ts:143 passes. In the hostile run, an old-build value `{apiKey, remember:true, model:opus, effort:high}` became `{"workspaceId":"","model":"claude-opus-5-5","effort":"high"}`. A cut-off JSON value holding a key, `{"__proto__":{"apiKey":...}}`, and `{"apiKey":{"trim":1}}` were each rewritten to the defaults. In the git history, qalam.claude.v1 is the only localStorage key that ever held the key (every commit, all refs). |
| 3 Hostile storage values do not blank any screen (tests) | MET | E2e storage.spec.ts:197-212, both cases, pass. My own run (hostile.cjs, results in verification/TO-19-second/hostile-results.json) covered 118 cases over all 7 localStorage keys: null, number, string, true, [], [1,2], bad JSON, a 3 MB string, nesting 5,000 and 100,000 deep, `__proto__`, `constructor.prototype`, plus key-specific cases such as `toString` lesson and review keys, total 0, 1e308, 50,000 lessons, 100,000 patterns, an HTML label, page text in history, a 1 MB voiceURI, a NUL in voiceURI, and 100,000 module ids. Each case loaded #/, practice, review, run/practice, course/m1-l1, settings, free and pen on fresh pages: 0 broken, 0 page errors, `({}).polluted` undefined in every case. One case (100,000 practice items) could not be seeded: QuotaExceededError. Same-tab sessionStorage plants (key longer than 256 characters, key with LF, a 1 MB `qalam.path.focus`, `__proto__:constructor`, `:`): no errors. A key planted by another page is deleted when the tab navigates back to Qalam. |
| 4 CI changes present and valid YAML | MET | PyYAML parse: jobs checks, installer, e2e. `persist-credentials: false` on all three checkouts. The sink step, extracted and run under `bash --noprofile --norc -eo pipefail`: clean src exits 0. It exits 1 for each planted sink: innerHTML, eval(, window.eval(, outerHTML, new Function, document.write, dangerouslySetInnerHTML, insertAdjacentHTML, srcdoc. It exits 0 for `retrieval(`. With no src/ it reports "could not run (exit 2)" and exits 1. The installer step, extracted and run in a clean export with GOTOOLCHAIN=local, exits 0. |
| 5 Installer changes covered by go test; hashes reproducible | MET | `go test -count=1 ./...` passes (TestEdgeOrder, TestFolder LS-21 to LS-30). Mutations: weakening the profile pattern fails LS-16; putting HKCU first fails TestEdgeOrder; the d20027d decoder fails LS-21, LS-22, LS-24 and LS-26. I added 22 decode cases of my own; all behave as R-41 requires (see O-1). Wine, with my own argv-logging stubs: HKLM and HKCU both set gives the HKLM exe, in both .lnk files and at launch. HKLM naming a missing file gives the HKCU exe. With no App Paths, Program Files (x86) is used. A Local State of `{"profile":{"last_used":"Profile 2"},"PROFILE":{"LAST_USED":"Profile 7"}}` pins "Profile 2". `npm run build:windows` twice at head gives identical sums: Qalam-Setup-x64.exe 0edfa54f6d379c652cd49029d12c304640235df1b1aee6abe90ea915478379d3, Qalam-Setup-arm64.exe b0702ea9752dabceeadd6d186971d07949856792f98147aff414965175bbbb23, Qalam.html cad665ddc3fa5af5d87355f36bdcf58e66f2771d50d44a8c630b9c40d32be06b. The report's EVIDENCE 5 hashes, and the worktree's ignored dist-windows/, are from the round 0 head and are stale. The seat disclosed this. |
| 6 tsc, eslint, prettier, vitest, build green; affected e2e green | MET | tsc 0; eslint 0; prettier 0; vitest 16 files, 149 of 149. `npm run build` gives dist/index.html sha256 cad665dd..., byte-identical to the committed file. storage, freewrite and words specs, system Chrome, `--workers=1`: 14 of 14 passed. |

Execution items outside the AC list: RT-01 per R-34, R-47 and R-49 code (met; see the attack results below). RT-02 (met). RT-03 (met: history is `{at, issues}`; the pageText case was stripped and saved back). RT-04 and RT-05 (met). RT-06 (met: minimatch 11.0.10 exists on the registry and its integrity matches the lockfile; `npm audit --package-lock-only` at head lists 6 dev entries, `--omit=dev` lists 0). RT-07 and RT-08 per R-41 (met). The README security paragraph is NOT MET for exactness (F-1, F-5). Commits use Conventional Commit prefixes and carry the standard trailer lines.

## Attack results (key control)

- **First open, reload, hash change.** A first open reports `navigate` and has no key. A reload reports `reload` and keeps the key. A hash route change keeps it, since it is the same document.
- **File opened in the Qalam tab itself.** It reads the key. This is the documented residual. Back to Qalam reports `back_forward` (no back-forward cache for file://), and the key is gone from the field and from sessionStorage. A probe reached again by Forward sees nothing. After the field is cleared, a probe in the same tab sees nothing.
- **Restored tab.** I used the "continue where you left off" start-up setting and closed Chrome both by Browser.close and by SIGTERM. The Qalam tab came back as `back_forward`, with an empty field and no session key, in every run (8 restores).
- **The network.** Only the request to api.anthropic.com/v1/messages carries the key, in the authorization header. It is never in a URL or a body. The platform.claude.com link request carries nothing.
- **Disk.** Chrome 153 keeps session storage in Default/SessionStorage (SQLite) and SessionStorage-wal, sometimes zstd-compressed. The first plain-text scan therefore missed some copies, so every disk result below comes from the zstd-aware scanner (scan.cjs). With Qalam open, the key is on disk within about 6 to 8 s. The Sessions files never held it, even with Show on (password field, autocomplete off).

## Findings

- **F-1 [MAJOR] "Edge's copy goes when Edge itself closes" is true only for a normal close.**
  - **Where:** README.md:161, src/screens/Settings.tsx:172-174 (the key note), CHANGELOG.md:35, and the code comment at src/ai/claude.ts:77-78 ("its bytes leave the profile folder when Edge closes").
  - **Measured** in Chrome 153 with a fake key (restore.cjs and disk.cjs, zstd-aware scan of the whole profile):
    - **Normal close** (every window closed, or Browser.close): a key cleared before the close was gone at the close. An uncleared key under the restore setting stayed on disk and went at the first normal close after the restored tab had deleted it. These cases match the text.
    - **SIGTERM, with the field cleared before the close:** the bytes stayed in Default/SessionStorage-wal at the close, and through 2 later starts that also ended by SIGTERM. They left only at a later normal close. On Linux, Chromium handles SIGTERM with `chrome::SessionEnding()`, its "the OS is ending the session" path, which ends with `TerminateCurrentProcessImmediately(0)` (chrome_browser_main_posix.cc; application_lifetime_desktop.cc, which carries Windows-specific comments for that path). So this stands in for Windows shutting down, restarting or signing out while Edge runs.
    - **SIGTERM with the default start-up setting** (no restore preference): Chromium still restored the tab, and the bytes stayed through later starts. So whether the copy stays does not depend only on the start-up setting.
    - **SIGKILL** (crash, power loss, End task), with the field cleared first: the bytes stayed, moved into Default/SessionStorage at the next normal close, and were still there after a third start and its normal close.
  - **Why it matters:** each user-facing copy states, as a fact about Cal's disk, that clearing the field means the key leaves when Edge closes. Under the paths above it does not. If Edge on the Surface keeps running after its windows close (Startup boost or background apps; not verified), a Windows shutdown or restart may be the usual way Edge closes. Severity: misleading security content (protocol: MAJOR). The seat applied R-49's text faithfully. The defect is in the measured truth of that text.
  - **Fix (wording, in all three places):** replace "After Qalam closes, that copy can stay on disk, even through later Edge starts, depending on your Edge start-up setting." with "After Qalam closes, that copy can stay on disk, even through later Edge starts, depending on your Edge start-up setting and on how Edge closed." Replace "Clearing the key field (in Settings) before you close Qalam removes it from the window, and Edge's copy goes when Edge itself closes." with "Clearing the key field (in Settings) before you close Qalam removes it from the window. When Edge then closes normally, its copy goes too. If Windows shuts down or restarts while Edge is running, or Edge stops unexpectedly, the copy can stay in your Edge profile folder, even through later Edge starts." Change the claude.ts:77-78 comment to "its bytes leave the profile folder at a later normal Edge close". A test is not possible in CI. A Surface check S-1 row should repeat the cleared-field case with a Windows restart.
  - **Fix (decisive alternative, needs a ruling):** keep the key in memory only, as the red team's RT-01 fix 3 offered. Nothing then reaches the profile folder, and the disk sentences go. The cost is re-pasting after a reload, which reverses R-47's reload clause.

- **F-2 [MINOR] A file that frames Qalam reads the key typed into it.**
  - **Where:** README.md:46 and :161, the Settings note ("Other HTML files cannot read it unless one is opened in this Qalam window while the key is there"), and src/ai/claude.ts:126-138.
  - **Measured:** a page in another folder (frame.html) puts Qalam in an iframe. The key typed into the framed Qalam lands in the framing tab's sessionStorage, and the framing page reads it. The same follows for a Qalam window opened by a hostile page with window.open, which that page can later navigate. This needs Cal to paste his key into a Qalam that another file opened. It is not covered by "opened in the Qalam window".
  - **Fix:** in `persist()` and `loadClaudeConfig()`, when `window.top !== window.self`, keep the key in memory only: never read or write `qalam.claude.key`. Add one unit test with a stubbed `window.top`. Or add the case to the docs sentence: "or Qalam itself is opened inside another file".

- **F-3 [MINOR] CHANGELOG.md:35 "a key that an earlier test build saved is deleted".**
  - origin/main (0.1.0) also saved the key in localStorage by default (`remember: true`, src/ai/claude.ts:36 and :54-55 at b2bc183), and the code deletes that key too. README.md:46 already says "any key an earlier version saved".
  - **Fix:** "a key that an earlier version saved is deleted the first time this version opens".

- **F-4 [MINOR] CHANGELOG.md:36 leaves out the practice letters.**
  - The stored practice set holds letters as well as words (src/ai/practice.ts:11-17). README.md:46 and :161 say "the letters and words you last chose to practice". R-48 asked the CHANGELOG line to list the practice set. The seat noted this as round 3 concern 1.
  - **Fix:** "apart from the letters and words you last chose to practice".

- **F-5 [MINOR] README.md:44 "They are lost only if you clear Edge's site data."**
  - Two lines later, README.md:46, added by this order, says another HTML file "can read and change everything Qalam saves there". Under RT-02 such a file can also make Qalam drop a value. The two lines now contradict each other.
  - **Fix:** "They are lost if you clear Edge's site data, or if another HTML file changes them (see Other files you open in Edge)."

- **F-6 [MINOR, existed before this order] README.md:161 "What leaves the device: only when you tap Check, ...".**
  - Test connection also sends the key and a one-line test message to api.anthropic.com (claude.ts:242-250).
  - **Fix:** "only when you tap Check or Test connection: for Check, a picture of your ink, ...; for Test connection, a one-line test message." The PM may route this to the docs order instead.

## Observations (no finding)

- **O-1 RT-08 residual, within R-41.** These cases follow Chromium (base/json/json_parser.cc, checked at 1eb995a): escaped key names decode; the last duplicate wins, per the source's comment "Reverse |dict_storage| to keep the last of elements with the same key in the input"; a BOM gives Default, which is stricter than Chromium's skip; invalid UTF-8 gives Default. Two cases remain looser than Chromium's reader: a lone `\ud800` escape elsewhere in the file, and nesting 300 deep elsewhere. Both still pin "Profile 2", where Chromium's reader rejects the file. Every output passes the strict pattern, so T-25 stays closed. The seat disclosed this (concern 6), and R-41 asks only for exact key names.
- **O-2.** `loadProfile` compares with `JSON.stringify(stored)` outside a try (src/ai/profile.ts:88). Node 22 (V8 12.4) throws RangeError on 100,000-deep nesting. Chrome 153 does not, even at 1,000,000 deep, and no screen broke in the browser. A try/catch there would make the loader engine-proof.
- **O-3.** React mirrors the key into the input's `value` attribute while Settings shows it. No disk effect was measured: the Sessions files stayed clean, and the field restores empty.
- **O-4.** Sweeps found no U+2014 or U+2013 in the diff (dist and lockfile excluded), no TODO, TBD, XXX, FIXME or "[insert" in added lines, and no fabricated names: minimatch 11.0.10 and its integrity, the GHSA ids in npm audit, and the Chromium source comments cited by the seat all check out. Scope stays within the order's areas, plus the disclosed test-only edits in freewrite.spec.ts and words.spec.ts. Settings renders the note with no Remember toggle (verification/TO-19-second/settings-claude.png).

## Checks run (all exit 0 unless stated)

```
git -C /home/claude/wt/TO-19 archive 11ce0a3 | tar -x -C /tmp/ivv2/co    (node_modules symlinked, not modified)
npx tsc --noEmit                                  exit 0
npx eslint .                                      exit 0
npx prettier --check .                            exit 0
npx vitest run                                    exit 0, 16 files, 149 passed
npm run build; sha256sum / cmp with committed dist   exit 0, identical cad665dd...
CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/storage.spec.ts tests/e2e/freewrite.spec.ts tests/e2e/words.spec.ts --workers=1   exit 0, 14 passed
vitest mutations in src/ai/claude.ts (scratch, reverted, cmp clean): key to localStorage -> 3 fail; no migration rewrite -> 3 fail
GOTOOLCHAIN=local go test -count=1 ./...  (tools/windows)          exit 0
GOOS=windows GOARCH=amd64 go vet . ; GOOS=windows GOARCH=arm64 go vet . ; go vet ./... ; gofmt -l .   exit 0, gofmt empty
go test -run TestIVV2 ./internal/edgeprofile/  (22 own cases)       exit 0
Go mutations: weak pattern -> LS-16 fails; HKCU first -> TestEdgeOrder fails; d20027d decoder -> LS-21/22/24/26 fail   (exit 1 each, as intended)
python3 -I yaml parse of ci.yml; extracted sink and installer steps under bash -eo pipefail   as in AC 4
npm run build:windows x2 in a git-initialised clean export          exit 0 twice, identical SHA256SUMS
wcase.sh hklm-first / hklm-missing / pf-ls  (Wine 9.0, own stubs)  installer exit 0 each, results in AC 5
npm view minimatch@11.0.10 version dist.integrity                  matches lockfile
npm audit --package-lock-only --json / --omit=dev                  6 dev entries / 0
node attack1.cjs   (key exposure: tabs, same tab, link tab, iframe, network)   exit 0
node disk.cjs plain|clear|closeapp ; node restore.cjs tab|app <prof> cdp|term|term-clear-ntp|term-clear-thenclean-ntp|kill-clear-thenclean-ntp|term-show-thenclean   exit 0
node hostile.cjs   (118 cases x 8 routes)                           exit 0, 0 broken
node sess.cjs      (same-tab sessionStorage plants)                 exit 0
```

Scripts and raw results: verification/TO-19-second/ (attack1.cjs, disk.cjs, restore.cjs, scan.cjs, hostile.cjs, hostile-results.json, sess.cjs, wcase.sh, edgeprofile_ivv2_test.go.txt, settings-claude.png).

## Limits

- **Chrome, not Edge.** Chrome for Testing 153 on Linux stood in for Edge on Windows. The end-session case uses Linux SIGTERM, which Chromium routes to the same `SessionEnding()` function. I did not run Edge, Windows shutdown, Startup boost or Edge's password manager prompt. F-1's Windows effect is an inference from Chromium's shared code, labelled as such. Surface check S-1 should confirm it.
- **Wine and arm64.** Wine 9.0 stood in for Windows x64. The arm64 exe was checked by reproducible build only.
- **Shared node_modules.** It has minimatch 11.0.9, not the lockfile's 11.0.10. Lint ran with 11.0.9. Neither version reaches the shipped page.
- **Full e2e suite not run.** Only the three named specs ran, on a shared host (load 3 to 14).
