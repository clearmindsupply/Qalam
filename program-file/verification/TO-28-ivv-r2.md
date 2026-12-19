VERDICT: FAIL | TO-28 | round 2 | confidence: high

Deliverable: commit f64a6ea on `wt/TO-28` (worktree `/home/claude/wt/TO-28`, 8 files under `tests/spike/`), the memo `reports/TO-28-findings.md` and data `reports/TO-28-data/` as of 2026-12-10 20:00, and the seat report's "Fix round 1" section, read as a claim. Scope: round 1 findings F-1 to F-7 and everything f64a6ea touched. IV&V changed nothing in the worktree or the branch: `git status --porcelain` empty and head f64a6ea before and after. The seat's measure, next, models, timing and platform files match their round 1 SHA-256, so only `results.*` and the new `prefix-*.json` changed. IV&V's runs wrote only under `/tmp/ivv-to28r2/`. Its scripts are in `verification/TO-28-ivv/` (`boundary_probe_r2.ts`, `shapes.ts`, `compare_prefix.py`).

Summary: every round 1 failure case is fixed, and so are F-2 through F-7. All checks pass. The new prefix measurement is exact: IV&V re-ran it at medium and got 101 of 101 rows identical. The verdict is FAIL on one new MAJOR. The fix makes a split depend on the first word passing and counting whole. As a result, a correctly written word that counts short (10.9% of the multi-part synthetic words at medium, and every shorter alternative answer) is merged with a next word started straight away and marked wrong. The memo calls this "merged words" and never says a correct word is marked wrong. Q4's change list names only spec 5.2 as affected, but the rule also changes Charter AF-1 and AF-3, makes ruling R-73 N-1 and two section 14 e2e tests impossible to build, and TO-30 is already building against it. Two MINOR findings: residual early cuts at the pause that the Limits leave out, and leftover inaccurate text.

| Item | Result | Evidence |
|------|--------|----------|
| F-1 (MAJOR) | FIXED, residual in F-9 | IV&V translated its round 1 cases to the new interface (`boundary_probe_r2.ts`, seat prototype unchanged, F 200 px, Normal unless noted). A: سلا in one stroke, 1.5 s look, then م: kept whole (finish 5400 ms, 2 of 2). B, (a): سلا letter by letter with joins of 0.02 and 0.06 em: kept (5400, 4 of 4). C, (b) and (d): أفهم with the page's real shapes (hamza 0.15 x 0.20 em counted as a mark: `expectationFor` gives marks 2, parts 2), with {أفهم, نعم}: kept (4260, 4 of 4). D, (c): م started 0.6F left with the prefix passing, on Long: one word (3900, 2 of 2). The seat's unit tests cover each case. IV&V's round 1 probe run unchanged still shows cuts. That is only because its expectation objects use the old field names (`minDots`, `minParts`), which the new prototype ignores at runtime. TypeScript rejects that shape, since `marks` and `parts` are required. |
| F-2 | FIXED | E: two words 0.39F apart with the first passing split at the pause (2700, 2 of 3). F: a dot-sized stroke 0.6F left does not end the word (wait). The band's reason is corrected in Q3, and the unsourced "learners' gaps are wider than print" is dropped. |
| F-3 | FIXED, one stale sentence (F-10) | `results.md` split-half table: the search on shard 1 picks 92 and 2, giving 89.9% on shard 2; the fixed 95 and 10 gives 94.8% to 98.4%. These equal IV&V's round 1 figures. In-scope precision and out-of-scope false naming are now reported separately, and the 1 to 1 weighting is stated. The formula q c p / (q c + (1 - q) f) with c 0.882, p 1, f 0.021 gives 82.4% at q 0.1 and 95% at q 0.31, as stated. The rule of three: 3 / 150 = 2%. |
| F-4 | FIXED | Q3 answer (9) is accurate. A next-word finish needs `passes(j)` (boundary.ts:256, 259), so a check started by the next word's stroke is always a pass, and the 5.2 path is never reached from the boundary. What follows from that is F-8. |
| F-5 | FIXED at light; repeated at heavy (F-10) | Light now says الفطور and فطور tied at 97 and that the app keeps the first target on a tie. |
| F-6 | FIXED | `recognize` is async. It awaits `deps.yieldNow()` before each scorer call and resolves to null once `signal.aborted` is set. `policy` defaults to `RECOGNIZE` = {size 3, 0.12, 0.06, 95, 10, ['lesson']}, which the memo pins and a test checks. `DEFAULT_SHORTLIST.size` is 3. `normaliseOutline` and `DEFAULT_SHORTLIST` are pinned exports. 10 recognizer tests pass, including yields and cancel. |
| F-7 | FIXED | Every Q1 and Q3 source carries a URL and a read date. IV&V opened the 4 that were new or changed. Windows Report: "Windows 11 expands language support for 'Ink Anywhere' feature", 2023-09-25, no Arabic. Strathprints 29271: AlKhateeb, Jiang, Ren, Ipson, 2009. Office support URL: same language list and "Language is determined based upon the Windows input language." arXiv abs 1410.4688: v3 dated 17 Oct 2015, so round 1's year point was weak; "2014, version 3 read" is acceptable. The Windows tips quote now matches the page. |
| AC 4 | MET | `boundary.test.ts`, 31 tests: the five sequences, guards, and IV&V cases a to f. Thresholds carry reasons (Q3 values table). |
| AC 5 | MET, see F-8 | Q4 interface matches the prototype: `TargetShape`, `WordExpectation {minWidthEm, marks, parts, passes?}`, `expectationFor`, `inkCounts`, `BoundaryPolicy` with `splitGapEm` 0.25 and `partJoinEm` 0.08, `SPLIT_GAP_EM`, and the async `recognize` with `yieldNow` and a signal. Both modules are pure. The TO-31 change list is complete. The TO-30 list is complete as to signatures, not as to consequences (F-8). |
| AC 7 | MET | `npx tsc --noEmit` exit 0; `npx eslint .` exit 0; `npx prettier --check .` clean; `npx vitest run -c tests/spike/vitest.spike.config.ts`: 2 files, 41 passed. |
| Prefix measurement | VERIFIED | Recomputed from `prefix-medium.json` and `prefix-heavy.json`. Medium: 101 cut inks; 21 (20.8%) pass their own word; 71 (70.3%) pass another lesson word; 91 (90.1%) count short; 3 pass and count whole (شاء, مشغول, الموضوع); 11 (10.9%) whole words count short. Heavy: 101, 19, 77, 100, 1 (مشغول), 54 (53.5%). All as the memo and report say. IV&V re-ran `--project=prefix -g medium` from a scratch directory: 1 passed in 6.3 min, and all 101 rows are identical to the seat's. |

FINDINGS

- [MAJOR] F-8. The fixed rule marks correct words wrong when the next word follows straight away, and the memo flags neither that plainly nor what it breaks for TO-30.
  The rule: a split, at once or at the pause, needs the ink before it to pass and not count short (boundary.ts:256). A first word that fails or counts short is therefore checked together with the next word at the pause, and that check misses.
  Correct words that count short:
  - 11 of the 101 multi-part synthetic words (10.9%) at medium and 54 (53.5%) at heavy, measured against their own word alone. Single-part words were not measured, so across all 144 sampled words the share is at least 7.6% at medium.
  - Every shorter alternative in a next-word set, because marks and parts are now the most any target has.
  Probe M: ما written correctly, then the next word started 0.6F to its left 300 ms later. With ما the only target it splits at once (next-word, 1700 ms, 1 of 2). With {ما, نعم} possible there is one finish at the pause, 2 of 2, which fails as ما: a correct word marked wrong and its first try spent. The seat's own test "written compactly, it never splits" shows the same for كتاب (count 6).
  What the memo says:
  - Bottom line 5 calls the costs "slower checks and merged words".
  - The costs table's shorter-alternative row says it "cannot split at once", but it cannot split at the pause either.
  - No sentence says a correctly written word is marked wrong.
  What it changes, unflagged:
  - Charter AF-1 ("checked ... at once when the pen starts the next word to its left") now holds only for words that pass and count whole.
  - AF-3 ("XP and review results unchanged from build 4 for the same answers") no longer holds for a correct short word followed at once.
  - These can no longer occur: R-73 N-1 (a TO-30 requirement: a stroke held during `FLOW_SETTLE` does not clear the W1 marks, and the settle e2e asserts it), MER-02-flow 2.3 held strokes, 2.6 item 2, 5.2, and section 14's "Nothing moves under the pen: during a next-word trigger that misses" and "Settle (F-1)" e2e.
  - The section 4 wait line fills from 0.4P to P, but more inks now wait until `until` = P + 0.75P.
  - Q4 change item 6 names only 5.2. The memo never mentions AF-1, AF-3 or R-73, and TO-30 is building against this interface (LEDGER 369).
  Fix:
  - Say plainly in the bottom line, Q3's costs and Limits that a correct word that counts short, and every shorter alternative, is marked wrong when the next word starts within P + 0.75P, and that a failing word takes the next word's ink with it.
  - Add to Q4's change list each Charter and spec item above, what replaces the two e2e tests (for example a merge e2e), how a merged miss is drawn and retried, and that the wait line runs to `until`.
  - Ask the PM for a ruling on AF-1, AF-3 and R-73 N-1 before TO-30 builds those parts.
  - If the seat would rather cut the cost, one option to measure with `prefix.spike.ts`: at the pause, once the full grace has run, allow a split on a passing prefix that counts short. Its risk is accepting a word whose last part was botched.

- [MINOR] F-9. The Limits state the remaining early-cut risk only for splits (3 of 101). They leave out the pause path, where ink that is missing a part but counts whole gets only P, not P + 0.75P. Evidence:
  - Probe B2 and B3: سلا letter by letter with joins of 0.10 em, then of 0.09 em (just over the 0.08F join), a 1.5 s look, then م. Cut at 2400 ms, 3 of 4, on Normal, whether or not the prefix passes.
  - In the seat's own data, 10 of 101 cut inks at medium count whole (السلامة, شاء, مشغول, قصيرة, الشاي, طالبان, السابعة, المرضى, الموضوع, المشاركة). The 3 of them that pass would be set right without their last part, and that part would land on the next word.
  - Madda: the dash rule (a flat mark counts as two dots) is applied to the ink only. The model's madda is a 0.29 x 0.08 em piece (measured in the page at F 146 and 279) and counts as one mark, 0.01 em under the 0.3F line. Probe H2: آسف with the alif apart from سف and a flat madda is cut before its ف dot (2800 ms, 3 of 4). With a hook-shaped madda it is kept (4360, 4 of 4).
  - Course words with madda and dots: آسف, آلاف, الآن, آخرون.
  - The memo's "the same 0.3F rule" and its "None measured" cost for F-1 d do not cover this.
  Fix: state the pause-path residual in Limits with the 10 of 101 figure and the join dial. Apply the dash rule to the model's dot-sized pieces too, so the model never counts fewer marks than the ink can show. Add B3 and H2 as tests.

- [MINOR] F-10. Leftover inaccurate or stale text.
  - Bottom line 4 and the Q2 paragraph say that at heavy "the other target scored higher in 3 of 128 pairs". It scored higher in 2 (أفهم and نعم, 59 against 86; كتب and في, 82 against 86). The third was a tie (القهوة and قهوة, 91 each) that the harness broke on shape.
  - Memo line 191 still says to re-run the rule search "on a small set of his written words", against line 189's 150 out-of-scope inks.
  - The costs table calls 10.9% a share "of whole words". It is a share of multi-part words.
  - The same table cites IV&V's round 1 counts (45 sets with different dot counts, 49 with different part counts), which used the old counting (hamza as a part); recount them with `expectationFor`.
  - Report LIMITS still says "the part grace and the pause cover the rest", and report FILES omits the `prefix-*.json` copies.
  Fix: correct each.

CHECKS RUN
- `git show --stat f64a6ea`: 8 files, all under `tests/spike/`; `git status --porcelain` empty; head f64a6ea.
- `npx vitest run -c tests/spike/vitest.spike.config.ts`: 41 passed (31 boundary, 10 recognizer). `npx tsc --noEmit` exit 0, `npx eslint .` exit 0, `npx prettier --check .` clean.
- Read `proto/boundary.ts` and `proto/recognize.ts` in full, plus `boundary.test.ts`, `recognize.test.ts`, `prefix.spike.ts`, and the diffs of `page.ts`, `report.spike.ts` and `spike.config.ts`. Read the memo's bottom line, Q2 confidence rule, Q3 and Q4 in full, the seat report's "Fix round 1", R-72, R-73, LEDGER 368 to 371, and MER-02-flow 2.3, 2.6, 4, 5.2 and 14.
- `vite-node verification/TO-28-ivv/boundary_probe.ts` (round 1, unchanged): cuts that come only from old field names, as noted under F-1. `vite-node boundary_probe_r2.ts`: cases A to F, B2, B3, H, H2 and M, with the results above.
- `vite-node /tmp/ivv-to28r2/shapes.ts` (copy at `verification/TO-28-ivv/shapes.ts`) measured `getRefInfo` main boxes and `expectationFor` in the page for 19 words. Examples: أفهم marks 2 parts 2; آسف marks 2 parts 2 (madda 0.29 x 0.08 em); مساء marks 0 parts 2; سؤال marks 1 parts 3.
- Prefix: tables recomputed from both JSON copies (worktree and program file, identical). Re-run: `CHROME_PATH=/usr/bin/google-chrome .../playwright test -c /home/claude/wt/TO-28/tests/spike/spike.config.ts --project=prefix -g medium --output /tmp/ivv-to28r2/run/pw-out`, run from `/tmp/ivv-to28r2/run`: 1 passed in 6.3 min. `compare_prefix.py`: 101 of 101 rows identical.
- Next-word sets from raw records: pairs where the other target passes and ties or beats the right one. Light: الفطور and فطور tie at 97. Heavy: أفهم and نعم, 59 against 86; القهوة and قهوة tie at 91; كتب and في, 82 against 86.
- Sources: WebFetch on Windows Report, strathprints 29271, arXiv abs 1410.4688 and the support.microsoft.com Office URL, with results as in the F-7 row.

LIMITS
- No Edge, no Surface, no real handwriting. How often Cal writes compactly, writes the shorter alternative, or goes straight on to the next word decides how costly F-8 is, and only the cold run can measure it.
- The prefix step was re-run at medium only; heavy rests on recomputation from the seat's file. The measure steps were not re-run; their files are unchanged since round 1 (SHA-256).
- The F-8 and F-9 cases are synthetic event sequences built with the seat's stroke helper and the page's measured shapes. The madda size was measured at F 146 and 279, not at the flow line's F 104.
