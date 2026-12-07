VERDICT: PASS WITH FINDINGS | TO-05 v2 | round 2 | confidence: high

Deliverable: worktree /home/claude/wt/TO-05, branch wt/TO-05, head 3680c3c ("fix: TO-05 polish round (IV&V F1 to F10)") on b29695a. Fix map: reports/TO-05-report.md, "Polish round". Scope: round 1 findings F1 to F10, everything 3680c3c touched (17 files), the hostile-import case, the review-key collision case, and silence of hearing items before Check. The worktree was not modified (`git status` clean before and after; committed dist unchanged).

Acceptance criteria the fix touched
| AC | Result | Evidence |
|----|--------|----------|
| 1  | MET (R-22) | `tsc --noEmit` exit 0, `eslint .` exit 0, `prettier --check .` clean, `vitest run` 14 files, 111 passed. words.spec.ts 6 of 6 passed in the worktree (32.1 s, load 11). The hearing test passed 6 of 6 with `--repeat-each=6` at load 10 to 14. The full suite was not rerun this round; the pen-writing timeouts from round 1 are in files the fix did not touch. |
| 3  | MET    | 606 choose items, 0 with a bad option set; every distractor from the item's own lesson. The generation hash, recomputed in two separate processes, is `6eedacc259db9ab3` both times. It changed from round 1 because items now carry `key`. |
| 5  | MET    | review.ts:45 `choose|<variant>|<key>`. 593 distinct keys over the course, none naming two different questions (round 1: 2 collisions). In the browser, review entries seeded for `choose|meaning|فطور` and `choose|meaning|الفطور` replay two different items (الفُطُور, then فُطُور). The Word quiz pool still collapses them (R2-1). |
| 6  | MET    | `npm run build` twice, `cmp` identical, equal to the committed dist (sha256 3356ea2a...b649). A clean `git archive` built with `vite build <root>` from cwd /tmp is byte-identical. Fingerprint recomputed in Python over 84 files: `8b8a21c`; Settings shows "Version 0.2.0, source 8b8a21c". |
| 8  | MET    | Hostile file rerun on the new build: no script ran, no prototype pollution, nothing written outside the four Qalam keys, device key and `remember` kept, the file's key ignored, saved files without the key (remember on and off). Two new gaps in what a load keeps and reports (R2-2, R2-3). |

Round 1 status
| ID | Status | Verified at |
|----|--------|-------------|
| F1 | Closed | words.spec.ts:31-50 clears the speech record before each step; :177 polls for the last utterance being one of the options. 6 of 6 under load. |
| F2 | Closed | words.spec.ts:9 `test.describe.configure({ timeout: 90_000 })`. |
| F3 | Partly closed | Review keys closed (review.ts:45, types.ts:91, words.ts:207/218/229, unit test words.test.ts "two words with the same meaning keep separate review keys"). Word quiz still dedupes by answer text: R2-1. |
| F4 | Closed for values | backup.ts:72-158. Rerun: out-of-range nibSize, nibAngle, passScore fall back to defaults; CRLF workspaceId dropped (stored ""); unknown lesson, part and review keys dropped; `app` "<img ...>" stored as "unknown"; the 4.59 MB file refused as too large (limit 2 MB). New issues in what is dropped and reported: R2-2, R2-3. |
| F5 | Closed | Version "1" and 1.5 now get "That file is not a Qalam progress file."; version 2 keeps the newer-version message. Checked in the browser and in backup.test.ts. |
| F6 | Closed | README.md:47 and the Settings note now name profiles, cleared data and devices; the file:// claim is marked as measured in Chrome only. |
| F7 | Closed | ChooseExercise.tsx:51 speaks options only in the `arabic` variant. Browser: in a hearing item, clicking all four options, then keys 2, Right, Down, Left, 1 and Space, said nothing; Check (wrong) said exactly the heard word, كَيْفَ حالُك. The `arabic` variant still speaks each option on select, by design. e2e words.spec.ts:182-191 asserts the same. |
| F8 | Closed | LessonOverview.tsx:178 `gradedCount`. ak1-c1 New words rows read "13 items."; e2e words.spec.ts:138. |
| F9 | Closed | vite.config.ts:9 root from `import.meta.url`; build from cwd /tmp identical. |
| F10 | Closed | words.ts:69, :74 read `arabic.normalize` and `arabic.skeleton`; arabicText.ts removed; arabic.ts imports `fontFamily.ts`. Fonts still load (main.tsx:3 `loadFonts`): `document.fonts` reports "Qalam Naskh" 400 and 700 loaded, and the Arabic renders in Naskh in the screenshots. |

FINDINGS

- [MINOR] R2-1. The Word quiz pool still dedupes choose items by answer text. src/course/drills.ts:115-119 is unchanged in 3680c3c and keys on `${ex.variant}|${ex.answer}`. The pool holds 590 items against 593 distinct review keys: `meaning|breakfast` keeps one of فطور and الفطور, `meaning|hungry (man)` one of جوعان and جائع, and `heard|تَسْكُن` one of تسكن and تسكن|she. The drill card still reads "590 to draw from". The report's F3 line says the Word quiz dedupes by variant and key. It does not.
  Fix: dedupe by `itemKey(ex)` in `wordChecks`. Extend words.test.ts "the Word quiz drill draws choose items..." to assert that `drillPool('words', 'all').length` equals the number of distinct `itemKey`s over all course choose items (593 today).

- [MINOR] R2-2. A load drops entries but never says so. `parseBackup` counts what it leaves out (`skipped`), and Settings.tsx:28 and :57 store the count in `pending`, but the confirm (Settings.tsx:88-104) never renders it. Browser: a file whose only lesson is unknown and whose only review key is unknown shows "1 finished part and 0 review items become 0 finished parts and 0 review items" with no word about the two dropped entries, and loading it replaces the device's progress with nothing. The report's F4 line says "the confirm says how many entries were left out". It does not. No test covers the message.
  Fix: when `pending.skipped > 0`, add a sentence to the confirm, for example "{n} entries in the file are left out, because this copy of Qalam has no such lesson or item, or their values are not valid." Assert it in the e2e backup test with a file that holds one unknown lesson.

- [MINOR] R2-3. A real progress entry can be dropped on load. backup.ts:96 requires `best <= total`, and backup.test.ts:111 tests the drop as intended. But `recordPart` (progress.ts) writes `best: Math.max(firstTry, prev.best)` with the current `total`, so a part whose graded count shrinks after a content change keeps a `best` above its new `total`. A New words group that goes from 8 words (17 graded) to 6 (13 graded) when a lesson's word list changes is enough. Browser: a file with `words-1 {best: 17, total: 13}` and `written {best: 4, total: 6}` loads as "1 finished part" and stores only `written`. Combined with R2-2, the user is not told.
  Fix: in `readProgress` keep such an entry with `best: Math.min(best, total)` instead of dropping it, and in `recordPart` start `best` over (or clamp it) when `total` changes. Update backup.test.ts:111 to expect the clamped entry.

Count: CRITICAL 0, MAJOR 0, MINOR 3. Round 1: 8 of 10 closed, F3 and F4 closed in part (residues R2-1, R2-2; R2-3 is new in code the fix added).

Notes for the PM (not findings against the seat)
- Two lines of the seat's "Polish round" table describe work that is not in 3680c3c (R2-1, R2-2). Check the remaining claims against this record, not the report.
- The review key format changed from `choose|<variant>|<answer>` to `choose|<variant>|<key>`. Entries written by a b29695a build become orphans: they are filtered at use and dropped from backups. If that build reached the Surface under R-26, Cal's missed New words items from it will not come back for review.
- feat/full-course holds b29695a (merge 91a7830). 3680c3c is on wt/TO-05 only.

CHECKS RUN
- `git log --oneline -5`, `git diff --stat b29695a HEAD` (17 files, +302 -127), full read of the diffs for backup.ts, review.ts, words.ts, ChooseExercise.tsx, types.ts, LessonOverview.tsx, Settings.tsx, arabic.ts, fontFamily.ts, fonts.ts, vite.config.ts, README.md, words.spec.ts, words.test.ts, the backup.test.ts additions; drills.ts confirmed unchanged (`git log -- src/course/drills.ts` last touched in 5f511ec).
- `npx tsc --noEmit` exit 0; `npm run lint` exit 0; `npx prettier --check .` "All matched files use Prettier code style!"; `npx vitest run` 14 files, 111 tests passed.
- `npm run build` twice, `cmp` IDENTICAL, `git show HEAD:dist/index.html | cmp -` same; sha256 3356ea2ab0730db86c743266934c521711749c3956344059cf545a48fc08b649. Python fingerprint over 84 files: 8b8a21c; `grep -c 8b8a21c dist/index.html` 1. `git archive HEAD` to /tmp/ivv-to05/r2/clean, `vite build /tmp/ivv-to05/r2/clean` run from cwd /tmp: identical.
- `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/words.spec.ts --workers=2 --output=/tmp/...` in the worktree: 6 passed (32.1 s). In the clean copy, `words.spec.ts:170 --repeat-each=6 --workers=2`: 6 passed (40.8 s, load 13.8).
- Generator audit (vite-node, two processes): 27 lessons, 50 parts, 606 choose items, 0 bad, 1818 own-lesson distractors, 593 review keys with 0 collisions, 303 intro cards with 195 examples, hash 6eedacc259db9ab3 twice. Word quiz collapse listing (dups.ts): 3 pairs, pool 590.
- Hostile import rerun (hostile2.cjs on the r2 build): the round 1 file (prototype keys, markup strings in file name, app, lesson id, review key and voiceURI, a key and `remember:false` in claude, out-of-range numbers, CRLF workspace id, extra top-level keys), then a walk through Home, Practice, a lesson, Review and Settings: `__pwned` null, `({}).polluted` null, no dialog, no page error. Stored: progress `m1-l1/words-1` only, review {}, settings at defaults except penStyle "qalam" and the markup voiceURI (rendered as text, used only to match a voice), claude workspaceId "". Shapes: array, null, version "1" and 1.5 refused as not a progress file; version 2 refused as newer; missing review refused as damaged; `m1-l1: {__proto__: ...}` now loads as an empty file (R2-2); the 4.59 MB file refused as too large. Extra cases: best above total (R2-3), all-unknown file (R2-2).
- Review-key case in the browser: seeded `choose|meaning|فطور` and `choose|meaning|الفطور` as due; the Review round asked الفُطُور and فُطُور as separate items (screenshots r2-review-breakfast-1 to 4).
- Hearing silence (r2-hear.cjs): described under F7. Overview rows "13 items."; Settings "Version 0.2.0, source 8b8a21c" and the new Progress note.
- Sweeps on lines added in 3680c3c (dist excluded) and on the report: em and en dashes none; TODO, TBD, XXX, lorem, "[insert", FIXME none. Commit carries both trailers.
- Screenshots added to verification/img/TO-05/: r2-heard-selected-silent-1440.png, r2-lesson-overview-ak1-c1-1440.png, r2-settings-1440.png, r2-hostile-load-result-1440.png, r2-hostile-home-after-load-1440.png, r2-review-breakfast-1-1440.png to r2-review-breakfast-4-1440.png.

LIMITS
- Not run in Edge on Windows or on the Surface Pro. The file:// storage scope was measured in Chrome on Linux only.
- The full e2e suite and `npm run check` were not rerun this round. The machine was loaded (load average 5 to 14), and final AC-1 belongs on a quiet machine and in CI (R-22).
- R2-3 was shown with a crafted file and from `recordPart`'s code. No device that actually reached best above total was observed.
- No screen reader was run.
