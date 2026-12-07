VERDICT: PASS WITH FINDINGS | TO-14 | round 2 | confidence: high

Scope: the round 1 findings (verification/TO-14-ivv.md: 2 MAJOR, 9 MINOR), everything fix commit 3295488 touched, 06-status.md checked again against LEDGER.md at its stated time (22:10), and 10 new claims. Deliverable: worktree /home/claude/wt/TO-14, branch wt/TO-14 at 3295488 (on 0b2f359). `git diff --name-only 0b2f359 3295488` lists only the seven context/*.md files. Seat report: "Fix round 1" in reports/TO-14-report.md. IV&V did not modify the worktree: `git status --short` shows only the pre-existing node_modules link.

Summary: both MAJOR findings are closed. 06 now matches the ledger at 22:10, and 04 no longer sends Cal to a release that does not exist. Nine of the nine round 1 MINOR findings are closed or superseded. Two new MINOR items remain. Ruling R-26 was recorded about two minutes after the fix commit, so 04 still calls the Surface rule "not yet a ruling". The new README paragraph tells a fresh clone to read `feat/full-course`, which has not been pushed. All 10 resampled claims check.

| AC | Result | Evidence |
|----|--------|----------|
| 1  | MET    | `wc -l context/*.md`: README 43, 01 69, 02 84, 03 70, 04 77, 05 55, 06 62 (460 total). |
| 2  | MET    | Every round 1 wrong or stale claim is corrected (table below), and 10 of 10 new claims check. One navigational sentence in README is incomplete (MINOR 2 below). It is not a factual claim about the code or the program. |
| 3  | MET    | 04 has "Release and installer path (planned for PATH, not yet available)": "Nothing below exists for Cal to use yet". The not-connected bullet gives the last synced build or a pull, and a release only "once the first pre-release exists (none yet)". 01 ("for the planned pre-release") and 06 ("The planned installer", "No release exists yet") agree. `gh api repos/clearmindsupply/Qalam/releases` gives `[]`. |
| 4  | MET    | `npx prettier --check context`: "All matched files use Prettier code style!", exit 0. `grep -nP "[\x{2010}-\x{2015}\x{2212}]" context/*.md`: no match. |

Constraints: the secrets grep finds only rule text (README:41, 04:16). The personal data grep (surname, first name, repo owner, @, phone) finds only `@fontsource`. No placeholders. Commit `docs: context folder fix round 1 (...)` carries both trailer lines. Not pushed.

ROUND 1 FINDINGS

| # | Round 1 finding | Status | Evidence |
|---|-----------------|--------|----------|
| 1 | [MAJOR] 06 TO-10 state | CLOSED | 06 "Closed Task Orders": TO-10 "passed IV&V round 2 with one minor finding ... closed 21:40, not merged". LEDGER 21:40 IVV-PASS and CLOSED. |
| 2 | [MAJOR] 04 install from a nonexistent release | CLOSED | 04:44-60 and 04:63; see AC 3. |
| 3 | [MINOR] Working rule not recorded | SUPERSEDED | R-26 now records it (DECISIONS.md); 04 does not cite it yet. New MINOR 1. |
| 4 | [MINOR] Review keyed by lesson id | CLOSED | 03:38 "Review is keyed by the item's content (`itemKey` ...)", matching review.ts:31-42. |
| 5 | [MINOR] 04 TO-06 state and 338b49c | CLOSED | 04 "State: see program-file/LEDGER.md (TO-06 entries)"; `grep 338b49c context/*.md` finds nothing. |
| 6 | [MINOR] 06 TO-09 row | CLOSED | Per-order state removed; TO-09 listed as open, by scope. |
| 7 | [MINOR] Drift after commit | CLOSED | TO-15 added (01, 06); lesson 10 "University today" (03) matches wt/TO-11 a9e2903 alkitaab2b.ts:711; as-of moved to 22:10. |
| 8 | [MINOR] v0.1.0 local tag | CLOSED | 01:35 and 04:43 say local annotated tag, not pushed, no release. `git ls-remote --tags origin` gives 0 lines. |
| 9 | [MINOR] Workspace-local paths, R-23 uncommitted | PARTIAL | README:25 added. The "fresh clone" pointer is wrong. New MINOR 2. |
| 10 | [MINOR] Citation slips | CLOSED | 04:22 cites CLAUDE.md for `test:e2e` and CHARTER AC-1 for `check`. README:43 says "after IV&V". 02:38 marks `partsOf` "on feat/full-course only". |
| 11 | [MINOR] Seat report counts | CLOSED | Report gives 460 total; wc agrees. |

06 AGAINST LEDGER AT 22:10

- Closed: TO-01 (19:58), TO-03 (20:41), TO-04 (19:58), TO-10 (21:40) closed; TO-02 parked (20:32). Matches.
- Open: TO-05, 06, 07, 08, 09, 11, 12, 13, 14, 15. None has a CLOSED or PARKED line by 22:10. TO-15 was dispatched 22:02, and /home/claude/wt/TO-15 exists. Matches.
- Shipped: "No Task Order has been merged into feat/full-course yet". `git rev-parse --short feat/full-course` gives 69518f4; the ledger has no merge line. Matches.
- R-23 paragraph: true as history (LEDGER 21:42; DECISIONS R-23).
- Known limits: the installer is worded as planned. The new TO-15 line matches task-orders/TO-15.md section 1 and R-22.
- Entries after 22:10 (22:20: TO-11 fix done, TO-14 fix done, R-26, two IV&V dispatches) change no open or closed status in 06.

NEW CLAIMS SAMPLED (10, all ✓)

| # | File | Claim | Evidence |
|---|------|-------|----------|
| 1 | 02 | Settings key holds pen style, nib size and angle, pen only, low latency, sounds, spoken tiles, voice, pass score | settings.ts:7-20 |
| 2 | 02 | `qalam.claude.v1` holds model, effort, workspace, and the key when remembered | claude.ts:15-22, 36, 54 |
| 3 | 03 | Builders trace, copy, recall, dictate, respond, match, toArabic, toEnglish, buildWord | build.ts:27-115 |
| 4 | 03 | respond: first answer is the model, others also count | build.ts:58-64 |
| 5 | 02 | sfx.ts synthesizes sound cues | sfx.ts:3-24 AudioContext, createOscillator |
| 6 | 01 | Lesson page plays the conversation in a man's and a woman's voice | LessonOverview.tsx:56, 65 pass `line.gender` |
| 7 | 05 | Trace keeps position; copy and recall search scale and position | scorer.ts:417-427 (trace: IDENT transform; others: fitFree) |
| 8 | 05 | R-24 genrsrc and R-25 titleAr lines | DECISIONS.md R-24, R-25 |
| 9 | 04 | Installer: no admin, no registry, replaces only Qalam.html, default-browser fallback | wt/TO-06 HEAD 28e8ebf README.md:30-40 (claims hold after fix round 2) |
| 10 | 06 | TO-15 is a QA seat splitting the per-word spec, same checks and thresholds | task-orders/TO-15.md header and section 2 |

FINDINGS

- [MINOR] 1. R-26 is not cited. 04:62 says the Surface rule is "logged with this folder (LEDGER.md, 21:52; not yet a ruling)". That was true when 3295488 was committed (19:41:17). DECISIONS.md now has R-26 (file written 19:43:23; LEDGER 22:20 "RULING | R-26 Surface sync working rule"). 05 and README stop at R-25.
  Fix: in 04, cite "(DECISIONS.md R-26; goes into CLAUDE.md at integration)" in place of the parenthesis. Add an R-26 line to 05 ("Surface sync working rule ... Cal asked for it"). Change README:23 and 05:3 to R-01 to R-26.

- [MINOR] 2. `feat/full-course` is local only. README:25 tells readers outside the workspace ("a fresh clone, or a chat in the claude.ai Project") to read `program-file/` on `feat/full-course`. The branch is not on GitHub: `git ls-remote --heads origin feat/full-course` gives 0 lines. A fresh clone has neither the branch nor program-file/, and a Project chat cannot read branches. 06:8 also lists the feat/full-course commits under "Shipped".
  Fix: README:25 should say "`feat/full-course` has not been pushed yet, so outside the cloud workspace the program file is unavailable until the PM pushes or merges it". In 06, retitle the section "Shipped and committed" or label the bullet "committed on the local program branch, not pushed, not on main".

Count: CRITICAL 0, MAJOR 0, MINOR 2.

NOTE FOR THE PM (outside the deliverable, not counted): LEDGER 22:00 records "TO-14 | PM | DELIVERED | context bundle sent to Cal on request (pre-IV&V copy)". That copy predates round 1 and carries both round 1 MAJOR errors: TO-10 shown as under IV&V, and "installs from the GitHub release". Send Cal the fixed folder and tell him to replace the earlier copy, including any copy already loaded into the claude.ai Project.

Usability: a new session can work from this folder. It reads 01 and 06, learns what is shipped, closed, open, and planned, and is sent to LEDGER.md for live state. 06 now lists only states that change slowly, so it stays true longer. The two MINOR items are one-line fixes. They need not block the mirror, provided R-26 is cited before the folder goes into the Project.

CHECKS RUN

- `git log --format='%h %ci %s' -3` -> 3295488 19:41:17; `git diff --name-only 0b2f359 3295488` -> seven context files.
- `npx prettier --check context` -> pass, exit 0. Dash grep (U+2010 to U+2015, U+2212) -> none. Secret, personal data, and placeholder greps as above.
- `wc -l context/*.md` -> 43, 69, 84, 70, 77, 55, 62.
- `grep -n "338b49c\|changing world\|21:45\|not yet a ruling\|R-26\|R-25" context/*.md` -> only 04:62 "not yet a ruling", 05:3 and README:23 "R-01 to R-25", 05:55 R-25.
- LEDGER.md read from 21:40 to the end (22:20); DECISIONS.md R-23 to R-26; `stat -c '%y'` LEDGER.md and DECISIONS.md 19:43:23.
- `git ls-remote --tags origin | wc -l` -> 0. `git ls-remote --heads origin feat/full-course | wc -l` -> 0. `gh api repos/clearmindsupply/Qalam/releases` -> `[]`.
- `git -C /home/claude/wt/TO-11 log -1` -> a9e2903; alkitaab2b.ts:711 'University today'. `git -C /home/claude/wt/TO-06 log --oneline -4` -> 28e8ebf on fae13fd. `ls -d /home/claude/wt/TO-15` -> exists.
- Source reads for the 10 new claims: settings.ts, claude.ts, build.ts, sfx.ts, LessonOverview.tsx, scorer.ts:412-432, wt/TO-06 README.md, task-orders/TO-15.md.

LIMITS

- The rest of each file was not re-read in full. Round 2 covers the fix diff, the round 1 findings, 06, and 10 new claims, as scoped.
- 06 was judged at ledger time 22:10, its stated time. Later ledger lines may move open orders to closed before the mirror. The README tells the PM to refresh 06 just before each mirror.
- IV&V cannot see the copy delivered to Cal at 22:00. The note above rests on the ledger line that says it was the pre-IV&V copy.
