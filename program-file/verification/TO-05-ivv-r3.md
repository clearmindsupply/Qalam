VERDICT: PASS WITH FINDINGS | TO-05 v2 | round 3 | confidence: high

Deliverable: worktree /home/claude/wt/TO-05, branch wt/TO-05, head 8323ad3 ("fix: TO-05 polish round 2 (IV&V R2-1 to R2-3)") on 3680c3c. Fix map: reports/TO-05-report.md, "Polish round 2". Scope: R2-1 to R2-3, everything 8323ad3 touched (7 files), and whether the report claims only what the diff shows. The worktree was not modified (`git status` clean before and after; committed dist unchanged).

Acceptance criteria the fix touched
| AC | Result | Evidence |
|----|--------|----------|
| 1  | MET    | On a quiet machine (load 0.6 to 5.5): `tsc --noEmit` exit 0, `eslint .` exit 0, `prettier --check .` clean, `vitest run` 14 files, 112 passed, `npm run build` passed, then the full Playwright suite in the worktree with CHROME_PATH=/usr/bin/google-chrome: 64 of 64 passed (6.8 min). These are every step of `npm run check`, run one after another on the same tree, not as the single command. |
| 5  | MET    | Review keys unchanged from round 2. In the browser, review entries for `choose|meaning|فطور` and `choose|meaning|الفطور` replay two different items. |
| 6  | MET    | Two builds `cmp` identical and equal to the committed dist, sha256 4ba0d6703826df8ef8d7a0f920610f8615bc3f4f636e238943a2a1f9795f08c7. Python fingerprint over 84 files `c19e87f`. Settings shows "Version 0.2.0, source c19e87f". |
| 8  | MET    | Hostile file rerun on the new build: no script ran, no prototype pollution, nothing written outside the four Qalam keys, device key and `remember` kept, no key in saved files (remember on and off). Refusals are unchanged from round 2. |

Round 2 status
| ID | Status | Verified at |
|----|--------|-------------|
| R2-1 | Closed | drills.ts:118-121 dedupes by `${ex.variant}|${ex.key}`. The pool now equals the 593 distinct review keys (unit test words.test.ts "the Word quiz keeps one item per review key..."; it asserts equal length and the same key set, and that one answer text maps to two keys). The browser drill card reads "593 to draw from" (round 2: 590). |
| R2-2 | Closed | Settings.tsx:95-96 adds the sentence when `pending.skipped > 0`. Browser: one unknown lesson plus one unknown review key gives "2 entries in the file are left out, because this copy of Qalam has no such lesson or item, or the values are not valid."; a single drop gives "1 entry in the file is left out, ..."; a clean file shows no sentence. The e2e backup test asserts the one-entry case and Cancel. Screenshot r3-load-confirm-skipped-1440.png. |
| R2-3 | Closed for load; device residue open (R3-1) | backup.ts:97 accepts `best` as an integer from 0 to 10000, and :102 stores `Math.min(best, total)`. Browser: a file with `words-1 {best: 17, total: 13}` and `written {best: 4, total: 6}` now loads as 2 finished parts and stores `words-1 {best: 13, total: 13}`. backup.test.ts expects `drag {best: 4, total: 4}`, with skipped 8 and 2 kept parts. `recordPart` is unchanged, as the report states. |

FINDINGS

- [MINOR] R3-1. A device can still hold and show a best above its total. `recordPart` (src/course/progress.ts) still writes `best: Math.max(firstTry, prev.best)` with the part's current `total`, so a New words part that loses graded items when its lesson's word list changes keeps the old best. Browser: with `m1-l1 words-1 {best: 17, total: 13}` in storage, the lesson row reads "Best: 17 of 13 first try" (screenshot r3-device-best-above-total-1440.png). A save and load now clamps it, so no data is lost. The report says this was left unchanged because the PM's list did not include it. This is the part of the round 2 R2-3 fix that was not taken.
  Fix: in `recordPart`, start over when the total changes (`best: prev && prev.total === total ? Math.max(firstTry, prev.best) : firstTry`), or clamp to `Math.min(..., total)`. Add a progress.test.ts case.

Count: CRITICAL 0, MAJOR 0, MINOR 1. Round 2: R2-1 and R2-2 closed; R2-3 closed for loading, with its device-side residue carried as R3-1.

Report against the diff
- `git diff --stat 3680c3c HEAD`: 7 files, +50 -18, as the report states. Each row of the "Polish round 2" table matches a hunk: drills.ts `wordChecks` key, Settings.tsx skipped sentence (wording identical to the report), backup.ts `isInt(r.best, 0, 10_000)` and `Math.min`, backup.test.ts skipped 9 to 8 and parts 1 to 2, words.test.ts new Word quiz test, words.spec.ts partial-file assertions and Cancel.
- The report's figures reproduce: 112 unit tests, sha256 4ba0d670...08c7, fingerprint c19e87f, words.spec 6 passed (IV&V ran the whole suite: 64 passed).
- The report's correction paragraph is accurate. 3680c3c did not contain the Word quiz dedupe or the skipped sentence (round 2 R2-1, R2-2), and 8323ad3 now does. The "Not changed" note on `recordPart` matches the code. No claim in "Polish round 2" goes beyond the diff.

Notes for the PM (not findings against the seat)
- feat/full-course still holds b29695a (merge 91a7830). 3680c3c and 8323ad3 are on wt/TO-05 only.
- AC-1 was run here on a quiet machine as separate steps. CI remains the other half of R-22's final check.

CHECKS RUN
- `git log --oneline -4`, `git diff --stat 3680c3c HEAD`, full read of the source and test diff (backup.ts, backup.test.ts, drills.ts, words.test.ts, Settings.tsx, words.spec.ts). The commit has the Co-Authored-By and Claude-Session trailers.
- `npx tsc --noEmit` exit 0; `npx eslint .` exit 0; `npx prettier --check .` "All matched files use Prettier code style!"; `npx vitest run` 14 files, 112 passed.
- `npm run build` twice, `cmp` IDENTICAL, `git show HEAD:dist/index.html | cmp -` same. Fingerprint recomputed in Python (`python3 -I`, 84 files): c19e87f; `grep -c c19e87f dist/index.html` 1.
- `CHROME_PATH=/usr/bin/google-chrome npx playwright test --output=/tmp/ivv-to05/r3/pw-full` in the worktree: 64 passed (6.8 min), load 2.2 at start and 5.5 at end.
- Browser (headless Chrome 153 on the r3 build, file://): Word quiz card "593 to draw from"; load confirms for a partial file (2 left out), a one-entry file (1 left out) and a clean file (no sentence); best above total in a file (kept, clamped to 13 of 13); best above total in device storage (row "Best: 17 of 13 first try"). No page errors.
- Hostile import rerun (hostile3.cjs): the same file and shapes as round 2, with the same outcome except that the extra skipped sentence now appears. `__pwned` null, `({}).polluted` null, no dialog, no page error. Review round on the two breakfast keys asked الفُطُور and فُطُور separately.
- Sweeps on lines added in 8323ad3 (dist excluded) and on the "Polish round 2" section: em and en dashes none; TODO, TBD, XXX, lorem, "[insert", FIXME none.
- Screenshots added: verification/img/TO-05/r3-load-confirm-skipped-1440.png, r3-device-best-above-total-1440.png.

LIMITS
- Not run in Edge on Windows or on the Surface Pro. No screen reader was run.
- `npm run check` was run as its steps in sequence, not as one command, and not in CI.
- R3-1 was shown by writing the state to storage, not by changing content and replaying a part.
