VERDICT: FAIL | TO-14 | round 1 | confidence: high

Deliverable: worktree /home/claude/wt/TO-14, branch wt/TO-14 at 0b2f359 (5beae66 then 0b2f359, on 69518f4). `git diff --name-only 69518f4 HEAD` lists only the seven context/*.md files. Not pushed (`git ls-remote --heads origin wt/TO-14` gives 0 lines). Seat report: reports/TO-14-report.md. IV&V did not modify the worktree: `git status --short` shows only the pre-existing untracked node_modules link before and after.

Summary: the folder is well built, short, and mostly accurate. 71 claims were checked; 62 hold. A new session could work from it once the fixes below land. It fails on two MAJOR findings. 06-status.md reports TO-10 as still under IV&V when the ledger it cites records a round 2 PASS and closure at 21:40, a record that was on disk before both commits. 04-workflow.md tells future sessions that, when the Surface is not connected, Cal installs from the GitHub release. No release exists, and the installer is unmerged and failed IV&V round 2.

| AC | Result  | Evidence |
|----|---------|----------|
| 1  | MET     | `wc -l context/*.md`: README 41, 01 68, 02 84, 03 70, 04 75, 05 53, 06 61 (452 total). Seven files, all under 150. |
| 2  | NOT MET | 71 claims sampled (table below): 62 check, 2 are wrong (TO-10 state in 06; "review keyed by lesson id" in 03), 1 is not recorded in any repo or program file (the Surface working rule in 04), 6 were stale or imprecise when committed or are now. |
| 3  | NOT MET | Labelling is good in 01, 02, 03, 06, and the 04 installer section. The 04 working rule presents "installs from the GitHub release instead (the installer or `Qalam.html`)" as the current path. `gh api repos/clearmindsupply/Qalam/releases` returns `[]`; the installer is on wt/TO-06 only, IV&V round 2 FAIL (verification/TO-06-ivv-r2.md). |
| 4  | MET     | `npx prettier --check context`: "All matched files use Prettier code style!" exit 0. `grep -nP "[\x{2010}-\x{2015}\x{2212}]" context/*.md`: no matches. |

Constraints: no secrets or keys (grep for sk-ant, api_key, token, password, secret: only rule text). Personal data: only "Cal" and his Surface Pro; no surname, repo owner, email, or phone (grep for skelton, caleb, clearmindsupply, @, phone patterns: one hit, the npm scope `@fontsource`). No source edits. `docs:` messages with both trailer lines on both commits.

FINDINGS

- [MAJOR] 06-status.md, In progress table, TO-10 row: "IV&V round 1 FAIL (two grammar points unused); fix round 1 done; IV&V round 2 dispatched 21:12". LEDGER.md 21:40 records `TO-10 | IVV | IVV-PASS | round 2 | PASS WITH FINDINGS (1 MINOR: duplicate keys, PM at merge ...)` and `TO-10 | CONTENT | CLOSED`. verification/TO-10-ivv-r2.md (VERDICT: PASS WITH FINDINGS) was written at 19:24:46, before 5beae66 (19:25:27) and 0b2f359 (19:26:42). The file says it covers ledger entries through 21:45, and it reports the TO-06 and TO-11 results logged at the same 21:40 time.
  Fix: TO-10 state "IV&V round 2 PASS WITH FINDINGS (1 MINOR: duplicate vocab keys, resolved by the PM at merge); closed 21:40 (verification/TO-10-ivv-r2.md); not merged". Keep the row, because the table header says nothing in it is merged. Keep the R-23 paragraph, which is still true as history.

- [MAJOR] 04-workflow.md, "The Surface: sync and install", first bullet: "When the Surface is not connected, Cal installs from the GitHub release instead (the installer or `Qalam.html`, see the installer section above)." No GitHub release exists (`gh api .../releases` gives `[]`; `git ls-remote --tags origin` gives nothing). The installer is unmerged and failed IV&V round 2, and the planned pre-release `v0.2.0-test.1` does not exist yet (01 says so). A session that follows this rule sends Cal to an empty release page. The next bullet ("Today: ... Open Qalam.cmd") is the real current path.
  Fix: "When the Surface is not connected: today, pull the repo on the Surface and open `Open Qalam.cmd`. Once the first pre-release exists (none yet; installer in progress under TO-06), install from it instead."

- [MINOR] 04-workflow.md, working rule source. The rule and its quote ("update on device version as you make changes", "Never sync `.github/`") appear in no repo file and no program file. The report says the PM added them on request. IV&V can confirm only the substance: Cal's saved Qalam preference in claude.ai memory says the on-device copy (Surface project folder) should be updated as changes are made. Nothing confirms the quote or the `.github/` exclusion. TO-14 requires every claim to check against a file or commit.
  Fix: the PM records the rule as a ruling (for example R-24 in DECISIONS.md) or in CLAUDE.md, and 04 cites it in place of "said in the PATH session, relayed by the PM".

- [MINOR] 03-course.md, "How a lesson is authored", first bullet: "Progress and review are keyed by lesson id, so ids never change." Progress is keyed by lesson id and part (src/course/progress.ts:29-32). Review is keyed by `itemKey(ex)`, built from the item's kind and content (src/course/review.ts:31-42). `dueKeys` drops keys no longer found in the course (review.ts:108-114). So editing an item's text silently drops its review entry, whatever the lesson id. 02 states this correctly ("Review queue by item key").
  Fix: "Progress is keyed by lesson id and part, so ids never change. Review is keyed by the item's content (`itemKey`), so changing an item's text drops it from the review queue."

- [MINOR] 04-workflow.md, installer section, "State: IV&V round 1 failed; fix round 1 done (338b49c); IV&V round 2 under way (LEDGER.md, 20:32 to 20:55)". This contradicts 06 (round 2 FAIL, fix round 2 started 21:42). The record verification/TO-06-ivv-r2.md (19:23:13) existed before both commits. Also, 338b49c was amended into fae13fd at 19:26:31 (wt/TO-06 reflog: "commit (amend)"), and `git branch -a --contains 338b49c` is now empty. 06 cites the same hash.
  Fix: in 04, replace the State line with "State: see 06-status.md". In 06, write "fix round 1 (338b49c, since amended as fae13fd)" or drop the hash.

- [MINOR] 06-status.md, TO-09 row: "commit 9b937a9 on wt/TO-09 plus uncommitted changes; not reported." When 0b2f359 was made, wt/TO-09 already had de3274c (dist rebuild, 19:25:22) and a clean tree.
  Fix: "commits 9b937a9 and de3274c".

- [MINOR] Drift after the commit; the PM should refresh before mirroring. LEDGER 21:52: TO-08 IV&V round 1 FAIL (2 MAJOR), fix round 1 started; TO-09 reported DONE, IV&V dispatched; TO-14 IV&V dispatched. wt/TO-11 has fix commits df7df67 and a9e2903, and Part Two lesson 10 is now titled "University today" (src/course/alkitaab2b.ts:711 on wt/TO-11), not "University in a changing world" as 03 lists. task-orders/TO-15.md (QA, split the per-word scorer spec) exists and appears nowhere in 06.
  Fix: update the TO-08, TO-09, TO-11, and TO-14 rows, add a TO-15 row, update the lesson 10 working title in 03, and move the "entries through" time.

- [MINOR] 01-overview.md ("Tag `v0.1.0` points at commit 0038e84") and 04-workflow.md ("tag `v0.1.0` on 0038e84"). The tag is a local annotated tag only. `git ls-remote --tags origin` returns nothing, and the releases API returns `[]`. A fresh clone has no tag, and the CONTRIBUTING release steps (push tag, create release) were never completed for 0.1.0.
  Fix: "local tag `v0.1.0` on 0038e84, not pushed; no GitHub release yet".

- [MINOR] Paths outside the repo. README.md and 04 send readers to `/home/claude/qalam/program-file/` and `/home/claude/wt/`. Those exist only in this cloud workspace, not in a fresh clone or a claude.ai Project chat. The committed program file on feat/full-course (69518f4) lags the live copy: its DECISIONS.md ends at R-22 (24 ruling lines, against 25 live), so R-23, which 05 and 06 cite, is not in any commit.
  Fix: one sentence in README. Paths under /home/claude/ exist only in the cloud workspace. Elsewhere, read program-file/ on feat/full-course, which lags the live copy (R-23 and ledger entries after 69518f4 are not committed yet).

- [MINOR] Citation slips.
  - 04 cites CLAUDE.md for `CHROME_PATH=/usr/bin/google-chrome npm run check`. CLAUDE.md gives `... npm run test:e2e`; the `check` form is CHARTER.md AC-1. Cite both.
  - README says the PM mirrors the folder "after a change". TO-14 says "after IV&V".
  - 02 is headed "origin/main at b2bc183", but its directory map lists `partsOf` in src/course/index.ts. That function is on feat/full-course only (`git diff origin/main 69518f4 -- src`). Mark it "(feat/full-course)" as 01 does.

- [MINOR] Seat report (not the folder). FILES lists the 5beae66 line counts and EVIDENCE 1 says "448 total". After 0b2f359 the counts are 04 = 75, 05 = 53, 06 = 61, 452 total. LIMITS still says the ledger runs "through 21:20", which the addition paragraph contradicts.
  Fix: update the counts and the LIMITS line.

Count: CRITICAL 0, MAJOR 2, MINOR 9.

Usability: yes, after the two MAJOR fixes. The reading order is sensible (01 and 06 first), and the "code and source files win, fix the note" rule is right. Every section cites a checkable path, and the unmerged work is mostly fenced off clearly. The weak point is 06: within minutes of the commit, four of its ten rows had moved. It points to LEDGER.md for live status, which is the right guard. The PM should refresh 06 just before each mirror.

CLAIMS SAMPLED (71; ✓ checks, ✗ wrong, ~ stale or imprecise, ? not verifiable)

| # | File | Claim | Result | Evidence |
|---|------|-------|--------|----------|
| 1 | README | origin/main at b2bc183 (PR #12) | ✓ | `git rev-parse origin/main` b2bc183; subject "(#12)" |
| 2 | README | feat/full-course at 69518f4 | ✓ | `git rev-parse --short feat/full-course` |
| 3 | README | DECISIONS rulings R-01 to R-23 | ✓ | live DECISIONS.md (R-23 live only, see finding) |
| 4 | README | PM mirrors after a change | ~ | TO-14 says after IV&V |
| 5 | 01 | Four ways to practice, opening paragraph | ✓ | README.md line 3 |
| 6 | 01 | package.json 0.1.0; 0.1.0 dated 2026-11-23 | ✓ | package.json:4; CHANGELOG.md:35 |
| 7 | 01 | Tag v0.1.0 at 0038e84 | ~ | `git rev-list -n1 v0.1.0` 0038e84; not on origin |
| 8 | 01 | 0.2.0 set by TO-05, unmerged | ✓ | wt/TO-05 package.json "0.2.0" |
| 9 | 01 | Modules: 9, 5, 13 lessons | ✓ | vite-node over MODULES: ab 9, m1 5, ak1 13 |
| 10 | 01 | Review after 1, 3, 7, 14, 30 days | ✓ | review.ts:18 STEPS |
| 11 | 01 | Eight drills plus free write | ✓ | drills.ts: trace, copy, recall, dictation, respond, wordbank, match, build |
| 12 | 01 | partsOf and module shells on feat/full-course only | ✓ | `git diff --stat origin/main 69518f4 -- src` |
| 13 | 01 | Objective wording | ✓ | CHARTER.md section 1 |
| 14 | 01 | Out of scope list | ✓ | CHARTER.md section 3 "Out" |
| 15 | 02 | React 18, Vite 5, singlefile, base './' | ✓ | package.json; vite.config.ts |
| 16 | 02 | Node >= 20, .nvmrc 22 | ✓ | package.json engines; .nvmrc |
| 17 | 02 | Vitest with jsdom | ✓ | vitest.config.ts environment 'jsdom' |
| 18 | 02 | Only network call is the Claude API | ✓ | grep fetch: only ai/claude.ts:141 |
| 19 | 02 | build = tsc --noEmit then vite build | ✓ | package.json scripts.build |
| 20 | 02 | Route list | ✓ | App.tsx:17-18 |
| 21 | 02 | Seven storage keys, storage types, files | ✓ | grep: settings.ts:23, progress.ts:16, review.ts:13, claude.ts:34-35, profile.ts:27, practice.ts:4 |
| 22 | 02 | Default pass score 60 | ✓ | settings.ts:34 |
| 23 | 02 | `__qalam` hooks | ✓ | debug.ts:12-19 (also exposes arabic, names) |
| 24 | 02 | Runner: miss once at end; first try only to onResult; onFinish to recordPart | ✓ | Runner.tsx:24, 48, 53, 71; App.tsx:95-96 |
| 25 | 02 | Events qalam:progress, qalam:review | ✓ | progress.ts:17; review.ts:14 |
| 26 | 02 | speechFor order: letter name, vowelled, VOCALIZED, text | ✓ | speech.ts:72-86 |
| 27 | 02 | Review round of up to ten | ✓ | review.ts:133 REVIEW_SIZE = 10 |
| 28 | 02 | Free write: JSON schema to api.anthropic.com/v1/messages | ✓ | audit.ts:230; claude.ts:25 |
| 29 | 02 | Saudi natural voice; man's and woman's voice | ✓ | tts.ts:5, 27-29, 59 |
| 30 | 02 | TO-05 files words.ts, IntroCard, ChooseExercise, backup.ts, version.ts | ✓ | `git -C wt/TO-05 diff --stat 69518f4 HEAD` |
| 31 | 02 | TO-07 files and keys qalam.path.open, qalam.path.focus | ✓ | wt/TO-07 src/screens/path.ts:96-98 |
| 32 | 02 | TO-06 adds tools/windows, build-windows.mjs | ✓ | wt/TO-06 tree |
| 33 | 02 | A1 most likely harm; T-16 installer never touches data | ✓ | MER-02-security.md section 01 A1; T-16 line 80 |
| 34 | 03 | VOCAB 332 entries | ✓ | vite-node: 332 |
| 35 | 03 | Word counts 7-15, 6-11, 9-15 | ✓ | vite-node min/max per module |
| 36 | 03 | Casts per module | ✓ | vite-node speakers: Karim, Huda; Sami, Layla, Adam; Mona, Omar |
| 37 | 03 | VOCAB key tags `|f`, `من|who`, `written()` | ✓ | vocab.ts:2-4, 224, 407 |
| 38 | 03 | Progress and review keyed by lesson id | ✗ | review keyed by itemKey, review.ts:31-42 |
| 39 | 03 | Part Two working titles | ~ | true at wt/TO-11 1fd8599; lesson 10 renamed in df7df67 after commit |
| 40 | 03 | Part Three topics | ✓ | alkitaab3.ts summary |
| 41 | 03 | ab-u1, renumber 1 to 10, ids unchanged | ✓ | TO-09.md lines 14-15 |
| 42 | 03 | Unit label per module | ✓ | TO-04.md amendment v2, lines 6-7 |
| 43 | 03 | New words generation rules | ✓ | TO-05.md 3b, lines 26-34 |
| 44 | 03 | P1 to P8, Tier A names, M1 to M5 | ✓ | MER-02-security.md section 05 |
| 45 | 03 | Part Two and Three sizes (20-28 words, 8-12 lines, 6-9 items) | ✓ | CONTENT-STANDARD.md section 1; TO-10.md:19-20 |
| 46 | 03 | course.test.ts checks (>= 4 lines, >= 4 items, <= 8 words, 5-word sentence) | ✓ | course.test.ts:63-118 |
| 47 | 03 | course-writing spec passes at 60 or more | ✓ | course-writing.spec.ts:86, 114 |
| 48 | 03 | M2 scripts in reports/ | ✓ | ls reports/TO-09-m2-check.ts, TO-10-m2-check.ts |
| 49 | 04 | Branch prefixes, commit example, plus perf | ✓ | CONTRIBUTING.md:9-21 |
| 50 | 04 | Squash-merge with PR title | ✓ | CONTRIBUTING.md Commits step 3 |
| 51 | 04 | Attribution lines on every commit since 9c8243b | ✓ | loop over `git rev-list 9c8243b..HEAD`: all carry both (be6ba7f lowercase "Co-authored-by") |
| 52 | 04 | CI: contents read; jobs; retention 7 and 14 days; best effort | ✓ | ci.yml |
| 53 | 04 | Dependabot weekly, grouped npm, Actions | ✓ | dependabot.yml |
| 54 | 04 | Browser tests at 1440 by 960, CHROME_PATH | ✓ | playwright.config.ts |
| 55 | 04 | CHROME_PATH command cited to CLAUDE.md | ~ | CLAUDE.md gives test:e2e |
| 56 | 04 | Release steps | ✓ | CONTRIBUTING.md:57-61 |
| 57 | 04 | Installer outputs, paths, no admin, no registry, exit 3 | ✓ | wt/TO-06 HEAD README "Install on Windows"; R-15 |
| 58 | 04 | TO-06 state: round 2 under way, 338b49c | ~ | r2 FAIL on disk 19:23; 338b49c amended |
| 59 | 04 | Working rule: Surface sync, never .github/ | ? | in no repo or program file; substance only in Cal's saved preference |
| 60 | 04 | Install from the GitHub release when not connected | ✗ | releases API `[]`; installer unmerged |
| 61 | 04 | Open Qalam.cmd uses msedge --app= | ✓ | Open Qalam.cmd |
| 62 | 04 | Worktrees by hand, ledger 19:21 | ✓ | LEDGER.md 19:21 |
| 63 | 04 | Local main at be6ba7f | ✓ | `git -C /home/claude/qalam rev-parse main` |
| 64 | 05 | Dot check per word in c8b1b91 | ✓ | c8b1b91 body line 15 |
| 65 | 05 | Wide dot counts as two, larger as three, 1957b9b | ✓ | 1957b9b body lines 30-35 |
| 66 | 05 | Sentence scorer removed b2bc183; four-word cap from be6ba7f | ✓ | commit bodies |
| 67 | 05 | Artifact upload best effort, ledger 18:40 | ✓ | LEDGER.md 18:40; ci.yml continue-on-error |
| 68 | 05 | R-01 to R-23 one-liners | ✓ | each line against DECISIONS.md, revised rulings used |
| 69 | 06 | Baseline TO-01 to TO-04 states | ✓ | LEDGER 19:58, 20:32, 20:41 |
| 70 | 06 | TO-05, TO-07, TO-11, TO-12, TO-13 rows | ✓ | worktree logs; TO-07 report "STATUS: __STATUS__"; LEDGER 21:40-21:42 |
| 71 | 06 | TO-10 row; TO-09 row | ✗ / ~ | LEDGER 21:40 PASS and CLOSED; wt/TO-09 de3274c |

CHECKS RUN

- `cd /home/claude/wt/TO-14 && npx prettier --check context` -> "All matched files use Prettier code style!", exit 0.
- `grep -nP "[\x{2012}\x{2013}\x{2014}\x{2015}]" context/*.md` -> no match; also U+2010, U+2011, U+2212 -> no match.
- `grep -niE "sk-ant|api[_-]?key\s*[:=]|token\s*[:=]|password|secret" context/*.md` -> 2 hits, both rule text (README:39, 04:16).
- `grep -niE "skelton|caleb|clearmindsupply|@|phone|\d{3}-\d{3}-\d{4}" context/*.md` -> 1 hit, `@fontsource/noto-naskh-arabic`.
- `grep -niE "TODO|TBD|XXX|lorem|\[insert|FIXME" context/*.md` -> none; no empty headings or bullets.
- `wc -l context/*.md` -> 41 to 84, 452 total.
- `git diff --name-only 69518f4 HEAD` -> the seven context files only. `git ls-remote --heads origin wt/TO-14` -> 0 lines.
- `npx vite-node /tmp/ivv14/count.ts` (script outside the worktree, imports src/course) -> VOCAB 332; ab 9 lessons ab-u2..ab-u10 numbered 1..9, words 7-15; m1 5, words 6-11; ak1 13, words 9-15; speakers as claimed; PARTS written, drag, listen, together.
- `stat -c '%y'` on verification/*.md, LEDGER.md, DECISIONS.md, TO-15.md, set against `git log --format=%ci`: TO-06-ivv-r2 19:23:13, TO-11-ivv 19:23:56, TO-10-ivv-r2 19:24:46, 5beae66 19:25:27, 0b2f359 19:26:42, TO-08-ivv 19:27:16, LEDGER and TO-15 19:28:51.
- `git -C /home/claude/wt/TO-06 reflog` -> fae13fd "commit (amend)" over 338b49c; `git branch -a --contains 338b49c` -> empty.
- Per worktree `git log 69518f4..HEAD` and `git status --short` for TO-05 to TO-13.
- `gh api repos/clearmindsupply/Qalam/releases` -> `[]`. `git ls-remote --tags origin` -> no tags. `git ls-remote origin` -> heads listed, so access works.
- `git show 69518f4:program-file/DECISIONS.md | grep -c "^R-"` -> 24 (live copy 25; R-23 uncommitted).
- Source reads: package.json, vite.config.ts, vitest.config.ts, playwright.config.ts, ci.yml, dependabot.yml, .gitignore, CONTRIBUTING.md, README.md, CHANGELOG.md, Open Qalam.cmd, src/App.tsx, debug.ts, main.tsx, course/review.ts, progress.ts, types.ts, index.ts, vocab.ts, drills.ts, alkitaab2.ts, alkitaab3.ts, exercises/Runner.tsx, WritingExercise.tsx, audio/speech.ts, tts.ts, ai/claude.ts, audit.ts, screens/FreeWrite.tsx, core/settings.ts, fonts.ts, course.test.ts, course-writing.spec.ts; program file CHARTER, DECISIONS, LEDGER, CONTENT-STANDARD, TO-04, TO-05, TO-08, TO-09, TO-10, TO-15, MER-02-security sections 01, 02, 05, 06, MER-02-intel section 01, MER-02-user headings, TO-07 report, IV&V records TO-06 r2, TO-08, TO-10 r2, TO-11.

LIMITS

- The Surface working rule came from the PM, relaying Cal. IV&V cannot see that conversation. Its substance matches Cal's saved Qalam preference; the exact quote and the `.github/` exclusion could not be checked.
- 06 is a moving snapshot. IV&V judged it against what was on disk when 0b2f359 was committed, using file mtimes, and separately lists what has moved since. Later ledger lines may change the rows again before the mirror.
- `npm run check` was not run: the change touches only context/*.md, so it cannot affect the build or tests. Prettier was run on the folder.
- Baseline documents were checked in the sections the folder cites, not read in full.
- No second IV&V is required under the high-stakes rule. The folder is not published, holds no real personal data beyond Cal's first name and device, and is not a security control.
