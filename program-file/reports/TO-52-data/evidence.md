# TO-52 evidence log (one line per check, in run order; all runs on 2026-12-23 between about 08:10 and 09:35 UTC)

Base = df97194 extracted to /tmp/to52-base (git archive, node_modules linked), new test files copied over.

| Step | Item | Check | On df97194 | On head |
|---|---|---|---|---|
| 1 | F | src/core/settings.test.ts (9 cases, 5 new) | 3 of 5 new fail | 9 pass |
| 2 | F | storage.spec.ts "a second window does not turn Check words as I write back off" | fails: autoCheck false after the older window picks a goal | passes (6.0 s) |
| 3 | G13 | explain.test.ts with the oneStop import left out, on df97194 | 5 fail (double full stop) | 28 pass |
| 4 | G15 | storage.spec.ts "a key Claude refuses" | fails: "Check it in Settings." | passes |
| 5 | G16 | speech.spec.ts "Match cards that say a sound" | fails: "th as in think", "long a" spoken in en-US | passes |
| 6 | G14 | gamify.spec.ts "at 390 by 844" (2 tests) | .pill-short does not exist | 2 pass |
| 7 | G18 | today.test.ts (5 regexes) and the new-learner line in today.spec | unit: see step 9 (the browser test fails earlier on base, at the cards) | pass |
| 8 | all | vitest full on head | | 63 files, 818 tests pass |
| 9 | G14, G18 | gamify.spec "at 390 by 844" x2; today.test.ts | base: 2 browser fail (no .pill-short), 4 unit fail ("The next new words") | pass |
| 10 | E | speech.test.ts (4 new) and celebrate.spec "an item that opens under a level page" | base: 4 unit fail; browser: أَلِف spoken under the Level 3 page | pass (7.3 s) |
| 11 | B | celebrations.test.ts (finish XP, nothing answered); xp.spec "a part with every item skipped"; gamify.spec Keep writing (no praise) | base: unit 1 fail; xp.spec fails (.done-word present); gamify Keep fails (.done-word present) | pass |
| 12 | B | celebrate.spec + gamify.spec full run after the B code (load 3 to 5) | | 15 pass, 2 fail (both needed an answer for +5); after answerOne: those 2 rerun alone pass (streak test 3 of 4 runs; the 1 fail was the helper's first match version) |
| 13 | A | gamify.spec "skipping every item of Write earns no letters badge" and "Keep writing runs past 20" | base: letters badge page opens after skipping; base heading "Keep writing: 24 written" | pass |
| 14 | A | stored.test.ts written-list case | base: 1 fail (wrote dropped) | pass |
| 15 | A | celebrate.spec + gamify.spec full, load 3.5 to 3.9 | | 18 of 18 pass (3.6 min) |
| 16 | all | vitest full | | 63 files, 832 tests pass |
| 17 | C | today.test.ts (card before check + 10 updated cases); today.spec "Today's new words never come from a finished New words part" (cards read on the way) | base: 11 unit fail; browser fails (no cards: 0 of 2) | pass |
| 18 | D | todayStore.test.ts (5); today.spec "after Today is done the card says so" | base: module absent; browser fails (no is-done) | pass; today.spec 7 of 7 pass (43.5 s) |
| 19 | all | vitest full | | 64 files, 838 tests pass |
| 20 | dist | every commit after df97194 that touches src: fresh build of its tree against its committed dist (dist-check.txt) | | 6 of 6 EQUAL |
| 21 | G14 | xp.spec full on 39af193 (load about 4) | | 16 pass, 1 fail: the 390 drawer for a 120 goal showed "41 of 120 XP" where the test asked "41/120 XP" (the wider pill narrows the bar, so the long form fits; the same test passes on df97194). Test relaxed in 5f62f9d to either form, with its unit and the fit check kept |
| 22 | B | gamify.spec full on 5f62f9d | | 7 pass, 1 fail: the streak test found the last round's complete screen under the same route (answerOne "part ended", try 0). Test fixed in 7bd95ff (each round opens Practice first); rerun alone 3 of 3 pass |
| 23 | specs | runspec at --workers=1, results in specs/ (load 1.4 to 6.0, other seats running, no synthetic load) | | speech 10, xp 17, today 7, celebrate 10 on 5f62f9d; gamify 8, path 15, course 19, words 13 (2 shards: 7 in 4.3 min, 6) on 7bd95ff; all pass. 5f62f9d and 7bd95ff have the same src/ and dist |
| 24 | extra | storage.spec (9) and flow.spec Today and Keep writing sentence tests (2) on 7bd95ff | | 10 of 10 listed pass (specs/extra-7bd95ff.txt) |
| 25 | static | tsc, eslint ., prettier --check ., vitest, build on 7bd95ff (static-7bd95ff.txt) | | all green: 64 files, 838 tests; fresh build equals the committed dist |
| 26 | shots | shots/ at 1368x912 and 390x844 (shots/INDEX.md) | | 13 views a size: B, A, C, D, G13, G14, G15, G18 |
