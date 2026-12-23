# TO-53 report: the writing surface and Write's order

STATUS: DONE WITH LIMITS. Items A, B, C, E, F, G and H fixed, each pinned by a test that fails on df97194 and passes on head; item D not reproduced (the cold run's probe never pressed the button) and pinned as working; all acceptance slices green at --workers=1 except recognize.spec:490, the host-limited timing test (R-134), which fails the same way on df97194. Not pushed.

Branch wt/TO-53 (/home/claude/wt/TO-53), from df97194, head 26a42a0. Commits, oldest first:

| Commit | Item | What |
|---|---|---|
| 7edde73 | A | Show me draws each body in writing order, its hamza or madda straight after it, dots last (ScriptConfig `bareSeats`) |
| bf8bce1 | B, C | The answer line follows the item's own sentence while the words written fit it |
| 2e3fb66 | F | Skip on a listening item shows what was said and its meaning, then Continue |
| 76c3b50 | G | The Hint's Arabic word keeps a 10 px gap to its speaker button |
| d017788 | H | A miss on a Copy or Trace line is explained against the word the line highlights |
| 5fafbee | E | Write starts with its Trace (38 parts reordered) |
| ae0859c | D | Tests only: Show me draws on every kind of writing item |
| 26a42a0 | E | Test only: flow.spec R-71 (5) finds m1-l4's Copy by its text |

Every commit that touches src/ carries dist/index.html rebuilt; a fresh build of each commit's tree equals its committed dist (TO-53-data/dist-fresh-build-per-commit.txt). scorer.ts, its thresholds, scorer.spec, boundary.ts, padGate.ts, FlowLayer.tsx, .github/ and TO-52's files are untouched (`git diff --stat df97194..HEAD` on them is empty).

## Items

**A, Show me's order (cold run item 2; R-140 friction 22).** demo.ts sorted every part by its right edge, and the hamza of أ reaches further right than its alif, so it came first. The ScriptConfig now names the marks written after their body (`bareSeats`: the text with أ إ آ as ا, ؤ as و, ئ as ى); the parts the bare text does not draw are marks. Show me draws each body in writing order, its marks right after it, then every dot. A body's soft edge no longer takes in pixels a pixel away from another part, so at 390 the alif is not drawn with the bottom of its hamza. The order holds for every course word: course-writing checks all 1,166 words at three sizes (only lam-alif-hamza ligatures such as الأكل have no separate hamza in this font; nothing to reorder there). Pen proof: flow.spec reads Show me's order off the pad's overlay frame by frame, then writes two words at once in that order, the next 0.39F to the left: أنا then طالب, أنا then أمريكية, and أنا then أسكن (on the Copy "I live in Chicago.", which also takes أنا أسكن في شيكاغو), at 1368 and 390, all right on the first try. On df97194 the order test fails and أنا then أمريكية and أنا then أسكن are marked wrong at both sizes ("Check the dots ... Your ink has 13 dots": A-1368/390-df97194-showme-order-anaamrikiyya-miss.png).

**B, a Copy's prompt and model (item 3).** A pattern, not one item: since the answer pool, 35 Copy and Trace items take a longer answer (mostly with أنا) and the answer line followed the longest. The line now follows the item's own sentence while the words set so far fit it and it has a word left, then the longest answer still possible. Course-wide check through the app: every Copy and Trace item that takes another answer (50) shows its own sentence, highlights its own first word and names it in the pad's label; on df97194 it fails on exactly the 35 (TO-53-data/BC-df97194-failures.txt). Every answer stays accepted.

**C, Listen and answer's slots (item 4).** The same rule: the line shows the model's words, the answer the Hint describes ("One answer: أَسْكُن (askun) and 2 more words": 3 slots, not 4). Course-wide check: every Listen and answer item in a Listen and write part has as many slots as the Hint says; on df97194, 75 items do not. flow.spec writes في واشنطن and أنا أسكن في واشنطن with the pen at both sizes: both accepted, and the slots follow the answer once its first word is set (fails on df97194: 4 slots).

**D, Show me on Listen and answer (item 8).** Not reproduced, nothing changed in the app. Cause: the cold run's probe pressed buttons whose text matched /^Show me this word$/, but the button's text is " Show me this word" (icon, then a space), so no button matched and nothing was pressed; its screenshots show the button enabled at 0.6 s and 2.1 s, which it never is while a demo plays. Pressed for real, it draws (983 to 1,591 overlay pixels at 2.1 s). Pinned: flow.spec presses Show me on Trace, Copy, Write from memory, Listen and write and Listen and answer items, single pads and the line, at both sizes (passes on df97194 and head); course-writing checks it draws a body for every course word.

**E, Write's order (item 10).** 38 of 48 Write parts opened with the long Copy. The Trace moves to the front in all 38: First conversations lessons 1 to 5, Part One chapters 1 to 13 (chapter 13's Trace was third, every other second), Part Two lessons 1 to 10, Part Three lessons 1 to 10, which leaves each Trace, Copy, then Write from memory. Alif Baa units 4 and 7 already start with a Trace and pair a traced letter with a copied look-alike; left as they are, and features.md says so. Only the order changed: the sorted review keys of every part of every module are identical on df97194 and head (TO-53-data/E-review-keys-per-part-head.txt), so nothing starts over in Review and no best score resets. Today, Keep writing and Practice draw from these items in a seeded order, so on the update day they may draw other items (in the CHANGELOG). Pinned by course.test (fails on df97194: m1-l1 Write starts with copy). Unit tests that named Write items by position now name them by kind or new place.

**F, skipping a dictation (item 11).** Skip on any item that plays its Arabic (Listen and write, letter and drill dictations, Listen and answer) shows "Skipped" with what was said and what it means, and for Listen and answer one answer; the pad locks, pending checks and the recognizer stop, and Continue or Enter moves on through the same onDone as before, so a skip still counts as missed. Pinned at both sizes (fails on df97194: the next item at once). Specs that skip through parts now use `skipItem` (helpers.ts), which presses Continue after a listening item's Skip.

**G, the Hint's word and its speaker (item 17).** A 10 px margin on the button's word side. Pinned at both sizes by the gap from the word's box and from its ink (fails on df97194: gap 0 px).

**H, R-140.** Friction 22 is item A (أسكن pinned, above). Friction 20's item-3 part: with B the line highlights عملت on "I worked at a bank.", but a miss was still explained against whichever target fit the ink best, so ink such as أين read "Word 1 is أنا" while the line asked for عملت. In Copy and Trace a miss is now explained against the highlighted word; hidden items keep the best fit, as their line shows no word. Pinned at both sizes with كتب and أين (fails on df97194, where the line highlights أنا, and on bf8bce1, B alone: "Word 1 is أنا").

**I, docs.** CHANGELOG under Unreleased (Changed: E; Fixed: A, B, C, F, G, H), README (the Hint's slots), docs/features.md (Show me's order and the ScriptConfig field, the answer line, Skip on listening items, Write's order, misses in Copy and Trace).

## Evidence per acceptance criterion

1. Items A to G and H: fixed and pinned as above (D: cause reported, nothing to change). Before and after runs: TO-53-data/results.md.
2. Item A with the pen through the app, the README's skeletonStrokes as ink, in Show me's own order read off the screen: three word pairs at 1368 and 390 right on the first try on head, two of them marked wrong on df97194.
3. answers.spec: all five modules passed with only the two known cuts listed in the spec (ab 0.3 min, m1 1.3, ak1 4.6, ak2 2.8, ak3 3.6). m1's first run broke on a trace file that my own concurrent one-test run deleted from test-results/, not on an answer; re-run alone, it passed.
4. Screenshots at 1368x912 and 390x844 in TO-53-data/: A-showme-ana-{250,650,1100,1700}ms, A-pen-ana-amrikiyya-showme-order-right, B-copy-i-live-in-chicago, C-G-listen-answer-hint-open, E-ak1-c1-write-first-item, F-dictation-skipped, F-listen-answer-skipped, H-worked-at-a-bank-miss-named-as-highlighted (each -1368 and -390), and the two df97194 misses for A.
5. Static and specs at head, --workers=1, each slice under 10 minutes, load as it occurred (TO-53-data/acceptance/summary.txt and one log per slice):

| Slice | Result | Time, load |
|---|---|---|
| tsc, eslint ., prettier --check . | clean | 15 to 29 s |
| vitest | 62 files, 808 tests passed | 74 s |
| build | dist equals a fresh build | 4 s |
| writing | 4 passed | 22 s |
| retry | 11 passed | 1.3 min, 3.5 to 4.5 |
| padgate | 22 passed | 4.3 min, 4.5 |
| recognize | 9 of 10 passed; :490 fails, as on df97194 (below) | 1.0 + 1.2 min |
| course-writing | 1/3 18, 2/3 18, 3/3 16 passed before its 590 s limit, and its 17th test (the Listen and answer sweep) passed alone: 53 of 53 | 3.2, 5.9, 9.8 + 2.9 min, load 3 to 5.5 |
| flow | 1/6 24, 2/6 16 before its 590 s limit and its other 7 alone, 3/6 23, 4/6 23, 5/6 23, 6/6 22 plus R-71 (5) after its fix (26a42a0): 139 of 139 | 2.6 to 9.1 min, load 2.7 to 5.8 |
| answers | ab, m1 (re-run alone), ak1, ak2, ak3: 5 of 5, only the two known cuts | 0.3 to 4.6 min, load 2.2 to 4.4 |

recognize.spec:490 (a run under 250 ms) failed at head at 264 ms (load 1.4) and on df97194 at 283 ms (load 1.2 to 2.0), run alone each: the host limit R-134 names, not a TO-53 change (TO-53 does not touch the recognizer). Other specs whose Skip clicks moved to skipItem, at head: course + today + wrote 37 passed, path 15, xp 16, gamify + celebrate 15, dragdrop + speech + words 29. Slices up to answers ran at ae0859c, the rest at 26a42a0; the only change between them is the R-71 (5) test.

## Limits and concerns

- F adds a step to every listening item's Skip. TO-52 works in parallel: any of its specs that skip through Listen and write or Listen and answer items will need `skipItem` (tests/e2e/helpers.ts) once both branches meet; its specs I edited are listed in the commit (xp, gamify, celebrate, today, path, words, retry and others).
- C follows the order's second option: the slots match the Hint, so they still show one length (the model's) while shorter and longer answers count.
- The README's skeletonStrokes hook and the e2e helper lineInk still give bodies in their own order (lineInk: rightmost first, which puts the hamza of أ first). Only Show me's order changed; TO-54 and later probes should not read lineInk's order as a hand's.
- H covers Copy and Trace. In hidden items a miss is still explained against the best fit, which can be another answer's first word.
- Friction 20's main part (right first words marked wrong at 390 when the next word follows at once) and frictions 19, 21, 23 to 27 are TO-54's, as R-140 rules; not touched.
- My one concurrent run (the R-71 fix check, one test) cleared test-results/ under the answers m1 slice and broke its trace file; the slice was re-run alone.

## Files

- Report: /home/claude/qalam/program-file/reports/TO-53-report.md
- Data: /home/claude/qalam/program-file/reports/TO-53-data/ (results.md, acceptance/summary.txt and slice logs, BC-df97194-failures.txt, E-review-keys-per-part-head.txt, dist-fresh-build-per-commit.txt, screenshots, progress.md)
- Changed in the worktree: src/script/types.ts, src/script/arabic.ts (+ test), src/writing/demo.ts, src/debug.ts (demoOrder hook), src/exercises/WritingExercise.tsx, src/styles.css, src/course/{module1,alkitaab1a,alkitaab1b,alkitaab2a,alkitaab2b,alkitaab3a,alkitaab3b}.ts and five course unit tests, tests/e2e (flow, course-writing, helpers, and skipItem in 15 specs), CHANGELOG.md, README.md, docs/features.md, dist/index.html.
- Scratch outside the repo, not needed: /home/claude/to53-scratch (the df97194 tree used for the before runs, probes, runners).
