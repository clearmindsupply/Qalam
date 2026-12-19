# TO-22 report: integration of TO-18 and TO-19 on test build 2, rulings R-38 to R-40, R-44, R-45, R-50

Seat INTEGRATION. Program PATH. Task Order TO-22 v1, plus the PM's criterion 11 (words.spec CI failure), R-50 item 3, and the TO-19 round 4 residual N4-1.
Worktree `/home/claude/wt/TO-22`, branch `wt/TO-22`, from feat/full-course at e06c975, head 29bbfb6. Nothing pushed, no agents dispatched.

## STATUS

DONE. Both branches are merged, every ruling item is done, and every check in the order is green on head 29bbfb6: tsc, eslint, prettier, vitest (191 of 191), a reproducible dist, all e2e specs (81 of 81, then course-writing 50 of 50 alone), words.spec 6 of 6 in each of 3 runs at `--workers=1` and 1 run at `--workers=2`, `npm audit --omit=dev` 0, go test and go vet.

## COMMITS (on wt/TO-22, oldest first)

| Commit | What |
|---|---|
| 898cf03 | merge wt/TO-18 (500fab1), `--no-ff`; dist rebuilt |
| b0e2122 | R-39: one row of up to 10 nodes, 56 px nodes, "at most 10" checks |
| f197c72 | criterion 11: drop a checked word's late speech when the item closes (app fix) |
| 12cd226 | R-40: top-level error boundary |
| d580641 | R-44: TO-17 F1 to F6 |
| 5fdb6e3 | R-45: TO-18 F-1 to F-3, O-1, O-3, O-4 |
| 51434cc | R-38: cross-spawn 7.0.6 to 7.1.2 by `overrides` |
| 714a3d7 | test: the backup e2e seeds after load (pre-existing flake found while proving criterion 11) |
| 6609b76 | R-50 item 3: the other 18 junctions take the joining vowel; course-wide test |
| 29bbfb6 | merge wt/TO-19 (11ce0a3), `--no-ff`; N4-1 applied; dist rebuilt |

Every commit ends with the Co-Authored-By and Claude-Session lines and rebuilds dist/index.html last. One intermediate commit is red: 898cf03 fails the two "at most 9 nodes" unit checks until b0e2122 raises them (R-39). Every later commit is green.

## FILES

- New: `src/exercises/later.ts`, `src/screens/ErrorBoundary.tsx`, `src/screens/ErrorBoundary.test.ts`, `src/App.test.ts`.
- Changed outside the two merges: `src/styles.css`, `src/App.tsx`, `src/exercises/WritingExercise.tsx`, `WordBank.tsx`, `LetterBuilder.tsx`, `src/course/words.ts`, `progress.ts`, `review.ts`, `drills.ts`, `compose.ts`, `build.ts`, `types.ts`, `vocab-ak3a.ts` (lines 241-242 only), and in `module1.ts`, `alkitaab1.ts`, `alkitaab2a.ts`, `alkitaab2b.ts`, `alkitaab3a.ts`, `alkitaab3b.ts` only the `joinArticle` wraps and the Drag and drop answers listed under 10 and 12. Tests: `words.test.ts`, `progress.test.ts`, `review.test.ts`, `drills.test.ts`, `compose.test.ts`, `course.test.ts`, `path.test.ts`, `backup.test.ts`, `path.spec.ts`, `speech.spec.ts`, `today.spec.ts`, `compose.spec.ts`, `course.spec.ts`, `words.spec.ts`. Docs: `README.md`, `CHANGELOG.md`. Packages: `package.json`, `package-lock.json`. `dist/index.html`.
- Program file: this report; screenshots in `program-file/reports/img/TO-22/`.

## EVIDENCE (all on head 29bbfb6 unless a line says otherwise)

### 1. Both branches merged
- 898cf03, parents e06c975 and 500fab1 (wt/TO-18). course.test.ts auto-merged with TO-18's nextAfter lines (compose after together; `m1-l1 compose` to `m1-l2 words-1`). Only dist/index.html conflicted.
- 29bbfb6, parents 6609b76 and 11ce0a3 (wt/TO-19 as cleared). Conflicts resolved so each seat's behaviour survives:
  - `loadProgress` = `dropStaleWords(cleanProgress(readStored(PROGRESS_KEY)))`; `loadReview` = `mapStaleChecks(cleanReview(readStored(REVIEW_KEY), STEPS.length + 1))`. TO-19's validation runs first, then R-44 F6.
  - words.spec backup test: seeds after load (714a3d7) with TO-19's key-free options, reloads, then types the key in Settings as TO-19 does.
  - CHANGELOG: both Fixed lists kept.
  - package-lock.json: minimatch 11.0.10 (TO-19) and cross-spawn 7.1.2 (R-38), no other lock change.
- Key seeds after the merge (R-47): compose.spec now opens, puts the key in `sessionStorage['qalam.claude.key']`, and reloads; freewrite.spec (TO-19) does the same; words.spec types it in Settings; storage.spec plants an old localStorage key on purpose (the migration test). A grep of tests for `apiKey`, `qalam.claude` and `sk-ant` finds no other seed. Unit tests call `updateClaude`.
- TO-19's README and CHANGELOG key and stored-data lines are kept word for word. N4-1 applied: CHANGELOG.md:45 (TO-19's line 36), second sentence, now reads "It keeps the recurring mistakes, how many pages you checked, when you checked each of the last 30 and how many mistakes each had, and the letters you last chose to practice." Write about it adds no new saved key; its result is course progress (already "your progress") and a Claude check of its page goes into the free write record (`recordAudit`, writingPage.tsx:137). So README.md:46 gets one added sentence after the list, with the list itself unchanged: "A Write about it page that Claude checks is added to that free write record too."
- CI sink-grep step from ci.yml, run under `bash -eo pipefail` on the merged src/: exit 0.

### 2. Static checks and unit tests
- `npx tsc --noEmit -p .` exit 0. `npx eslint .` exit 0. `npx prettier --check .`: "All matched files use Prettier code style!"
- `npx vitest run`: "Test Files 20 passed (20) / Tests 191 passed (191)".

### 3. E2e
- Every spec except course-writing, one run, `--workers=1`: "81 passed (6.8m)", exit 0, load 3.3 to 3.7. Includes TO-19's storage.spec (5) and the course.spec sentence test (58.5 s under its 150 s limit).
- course-writing.spec alone, `--workers=1`: "50 passed (14.3m)", exit 0, load 3.6 rising to 7.3.
- No test needed an R-22 rerun.

### 4. Reproducible dist
- `npm run build` twice: sha256 76e409776c713ec28ca0a45042cbb9352d678fb12269802b38006f92f1ad288c both times, `cmp` identical, equal to the committed dist; `git status` clean after.
- A fresh `npm ci` from the R-38 lockfile in /tmp/to22-ci (cross-spawn 7.1.2 installed) built a byte-identical dist at 51434cc and passed tsc, eslint, prettier and vitest.

### 5. Path (R-39)
- CSS: `.path-node-item {width: clamp(64px, 10%, 80px)}`, `.path-node {width: 56px; height: 56px}`, the track `overflow-x: auto` with 12 px top padding so the next node's ring and focus outline are not clipped. The wrap rule below 922 px is gone, so a row never wraps.
- Measured on ak2-l1, a real 10-node row (system Chrome, `/home/claude/scratch/TO-22/measure.cjs`, final dist):

| Width | Nodes | Lines | Slot | Node hit area | Scroll inside the track | Page scrollWidth minus clientWidth |
|---|---|---|---|---|---|---|
| 1440 | 10 | 1 | 80 px | 56 x 56 | 0 | 0 |
| 1024 | 10 | 1 | 80 px | 56 x 56 | 0 | 0 |
| 390 | 10 | 1 | 64 px | 56 x 56 | 328 px (the row scrolls in its own track) | 0 |

- Screenshots: `reports/img/TO-22/path-ak2-l1-1440.png`, `path-ak2-l1-1024.png`, `path-ak2-l1-390.png`.
- Tests: path.test.ts and words.test.ts "at most 10 (R-39)"; path.spec "the path fits the window: 10 nodes on one line, a 56px hit area, and no sideways scroll on the page" measures the real longest row at 1440, 1024 and 390 and checks that End reaches the last node and the track scrolls it into view. ak2-l9 is now one of 14 ten-node lessons (R-50 item 1).

### 6. Error boundary (R-40)
- `App` renders `<ErrorBoundary><Screen /></ErrorBoundary>`. A render error shows h1 "Something went wrong. Your progress is saved." and a focused "Back to home" button, which sets `#/` and resets the boundary.
- ErrorBoundary.test.ts (2 tests) forces a render error and checks the text, the focused button and recovery. App.test.ts mocks Home to throw, renders App at `#/practice`, sees the screen, and Back to home routes to `#/` and shows Home. Both pass. CHANGELOG Added line present.

### 7. npm audit and cross-spawn (R-38)
- cross-spawn before 7.0.6 (via eslint 10.15.0, range `^7.0.6`); after 7.1.2 ("cross-spawn@7.1.2 overridden" in the fresh install).
- package.json: added `"overrides": { "cross-spawn": "^7.1.1" }` and nothing else. 7.1.1 is the first version outside GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh and GHSA-w3gc-668g-rf8f; npm resolves 7.1.2, the latest 7.x.
- package-lock.json: only the `node_modules/cross-spawn` entry, 7.0.6 to 7.1.2 with its resolved URL and integrity (sha512-8BPK2r+s...). Written with `npm install --package-lock-only --ignore-scripts`, so the shared node_modules was not touched. npm also added a root `engines` block, which I removed. TO-19's minimatch 11.0.10 entry came in with the merge.
- `npm audit --omit=dev`:
  ```
  found 0 vulnerabilities
  ```
- Full audit now: 5 dev entries, all the majors R-38 defers (vitest, @vitest/mocker, tinypool, vite, esbuild). Before this order: 7, with cross-spawn critical and minimatch low.

### 8. Installer
- tools/windows, `GOTOOLCHAIN=local`: `go test -count=1 ./...` exit 0 (qalam-setup ok, internal/edgeprofile ok); `go vet ./...` exit 0; `GOOS=windows go vet .` exit 0 for amd64 and arm64 with a temporary payload copy, removed after; `gofmt -l` empty.

### 9. TO-17 F1 to F6 (R-44), with the new unit tests passing
- F1: words.ts `groupWords(words, 6, (k) => entry(k).en)`; a word sharing its English with one already in its part moves to the next part, first. Test "no New words part holds two words with the same English" passes over every part (ak2-l9: أصبح in New words 4, صار in New words 5).
- F2: vocab-ak3a.ts:241 تقلق "(she, it) worries (someone)", :242 يقلق "(he, it) worries (someone)"; no other line of that file changed.
- F3: drills.ts `asMode` spreads `answers`, and `writablesOf` keeps a word's New words recall answers on its first item. Test "Recall accepts either word an English cue names" passes (فطور and الفطور each list the other; every New words recall's answers reach trace, copy, recall and dictation). CHANGELOG: "each draws from 1483 items across the course instead of 657 ... Word quiz asks one check per word" (pools recomputed: 1483 each, Word quiz 915).
- F4: words.ts:27 `WORDS_NOTE = 'Meet each new word and copy it. Then check what it means. Last, write each word from memory.'`
- F5: progress.ts `const best = prev && prev.total === total ? Math.max(firstTry, prev.best) : firstTry;` Test "starts the best over when a part's total changes" passes.
- F6 (a): `dropStaleWords` and `mapStaleChecks` run on load (section 1). Tests "drops a New words record made for other words on load, and keeps one with the current total" and "a check an earlier build asked moves to the word's current check and keeps its schedule" pass.

### 10. TO-18 F-1 to F-3, O-1, O-3, O-4 (R-45)
- F-1: README: "When the goal asks you to ask something, a question from the lesson is among the cues, if the lesson writes one."; compose.test.ts names ak2-l1 as the lesson with no question.
- F-2: `cueOf` quotes "I said / I told / I asked" and any sentence with we, us or our; `clash` treats two sentences that differ only by a leading نعم or لا as one cue. All 38 tasks regenerated and diffed: only m1-l5, ak3-l3 and ak3-l4 changed, and all three read correctly. m1-l5: Ask “Excuse me, what is this? Is this a book?”, Say “This is a pen.”, Say “Yes, this is a book.”, Say “Yes, this is a door.” ak3-l3: Say “My grandmother used to tell us a story every night.” ak3-l4: Say “I want us to do an episode on the endowment.” and Say “I said that the museum is old.”
- F-3: types.ts `Partial<Record<ComposePartId, Exercise[]>>`. tsc then flagged five unguarded readers (course.test.ts, words.test.ts, compose.spec.ts, path.spec.ts, today.spec.ts); all now guarded.
- O-1: the nine sentences use `joinArticle(...)` (build.ts), which changes only the vowel at the junction. Before and after (the Write about it model sentences):
  - أَنا مِنْ القاهِرَة to أَنا مِنَ القاهِرَة (m1-l4)
  - أَتَمَنّى أَنْ أَجِد شَقَّة قَرِيبَة مِنْ الجامِعَة to ... مِنَ الجامِعَة (ak2-l1, also its Drag and drop answer)
  - أَحْبَبْتُ بُوسْطُن مِنْ اليَوْم الأَوَّل to ... مِنَ اليَوْم الأَوَّل (ak2-l6)
  - اِشْتَرَيْتُ نُسْخَة مِنْ الكِتاب to ... مِنَ الكِتاب (ak2-l7)
  - حَكَتْ الحِكايَة وَنَحْن في الفِراش to حَكَتِ الحِكايَة ... (ak3-l3)
  - أُرِيد أَنْ نُقَدِّم حَلْقَة عَنْ الوَقْف to ... عَنِ الوَقْف (ak3-l4)
  - تَغَيَّرَتْ اللُّغَة تَغَيُّرًا كَبِيرًا to تَغَيَّرَتِ اللُّغَة ... (ak3-l6, also its Drag and drop answer)
  - بَعْضُهُم يُرِيد فَصْل الدِّين عَنْ السِّياسَة to ... عَنِ السِّياسَة (ak3-l7)
  - أُتَرْجِم مَقالات مِنْ الفَرَنْسِيَّة إِلى العَرَبِيَّة to ... مِنَ الفَرَنْسِيَّة ... (ak3-l8)
- O-3: course.spec sentence test `test.setTimeout(150_000)` with the reason in a comment; it ran 58.5 s.
- O-4: README's stale line now says the sample sets are off the home screen, Practice drills from the course, and each set still opens at `#/run/<set>`.

### 11. The words.spec CI failure
- Cause: the app, not the test. A single checked word is said 400 ms after its check (`setTimeout(() => sayChoice(...), 400)` in WritingExercise.tsx), and that timeout was never cleared when the item closed. The next item plays its own word 350 ms after it opens. When Continue comes less than 50 ms after the check, which is normal on a fast CI runner and rare on this loaded host, the old word is said last and cuts off the new one. In CI the تسكن recall's late تَسْكُن landed after تسكنين's own word, so the last spoken text stayed تَسْكُن. The same leak was in a finished sentence (1100 ms: a learner who taps Continue within 750 ms hears the old sentence over the next dictation), WordBank (450 ms) and LetterBuilder (400 ms).
- Why not the test: Continue is a discrete click, so React commits the next item before the click resolves, and the failing state had the new item's prompt on screen. Only the late speech explains a final spoken text from the previous item.
- Reproduced before the fix: speech.spec "a word said after a check never talks over the next item, however soon Continue comes" pauses the page clock from the check to Continue, then runs it 2 s. Spoken was ["تَسْكُن", "أَسْكُن"] (the next card's word, then the copied word, late). After the fix: ["تَسْكُن"]. It passes in the final run.
- Fix: `src/exercises/later.ts` `useLater()`, a timeout cleared on unmount, used for the four delayed speech calls (R-50 item 4 accepts WordBank and LetterBuilder).
- While proving it, the backup test "progress saves to a file and loads back" failed once. Pre-existing (TO-17 and TO-19 saw it): the test seeded storage from an init script at document start, and Chrome can drop those writes by the next reload. A probe saw the seed flag gone after the reload in 2 of 20 runs, so the script seeded again and the removed progress came back. It failed 3 of 20 on this branch and 5 or more of 20 on base e06c975. Writes made after load survived 30 of 30 reloads, so 714a3d7 seeds after load; the test then passed 30 of 30 at `--workers=2`.
- words.spec on the final head, 3 runs in a row at `--workers=1` and then 1 at `--workers=2`, on a host at load 6 to 11: 6 of 6 passed each time (2.9, 2.9, 4.8 and 3.8 min). The walkthrough took 2.4, 2.6, 4.2 and 3.7 min, under its 300 s limit. Earlier, on 714a3d7 before the TO-19 merge, the same 3 plus 1 runs were also 6 of 6 each.

### 12. R-50 item 3: the other 18 junctions
- The sentences behind every remaining sukun-before-article spelling take `joinArticle`. Four Drag and drop items pass their sentence instead of its keys so the spoken answer matches (alkitaab1.ts houseRoomier, alkitaab2b.ts fastDawnSunset, alkitaab3a.ts mindStronger, girlBecameHero, studentsBenefit, alkitaab3b.ts pictureNotSimple); alkitaab2a.ts builds "The house is bigger than the apartment." inline the same way. Tiles and written answers are unchanged.
- A diff of every spoken form in the course (1784 distinct strings before and after) shows exactly these 22 changes, one vowel each:
  - مِنْ الإِسْكَنْدَرِيَّة to مِنَ الإِسْكَنْدَرِيَّة; أَنا مِنْ الإِسْكَنْدَرِيَّة to أَنا مِنَ ...; لا مِنْ الإِسْكَنْدَرِيَّة to لا مِنَ ... (m1-l4)
  - أَعْرِفُه مِنْ الجامِعَة to أَعْرِفُه مِنَ الجامِعَة (ak1-c4)
  - تَخَرَّجْتُ مِنْ الجامِعَة to تَخَرَّجْتُ مِنَ الجامِعَة (ak1-c8)
  - المَطْبَخ أَكْبَر مِنْ الغُرْفَة to ... مِنَ الغُرْفَة (ak1-c10)
  - البَيْت أَكْبَر مِنْ الشَّقَّة to ... مِنَ الشَّقَّة (ak1-c10, ak1-c12, ak2-l1)
  - البَيْت أَوْسَع مِنْ الشَّقَّة to ... مِنَ الشَّقَّة (ak1-c10)
  - العَرَبِيَّة أَسْهَل مِنْ الفَرَنْسِيَّة to ... مِنَ الفَرَنْسِيَّة (ak1-c10)
  - في رَأْيِي الكَلام أَحْسَن مِنْ الرَّسائِل to ... مِنَ الرَّسائِل (ak2-l5)
  - يُهاجِر بَعْض النّاس بِسَبَب الحَرْب أَوْ الفَقْر to ... أَوِ الفَقْر (ak2-l6)
  - نُظِّمَتْ الرِّحْلَة جَيِّدًا to نُظِّمَتِ الرِّحْلَة جَيِّدًا (ak2-l7)
  - يَصُوم النّاس مِنْ الفَجْر إِلى غُرُوب الشَّمْس to ... مِنَ الفَجْر ... (ak2-l8)
  - اِنْتَهَتْ الاِمْتِحانات الأُسْبُوع الماضِي to اِنْتَهَتِ الاِمْتِحانات ... (ak2-l10)
  - في بَعْض الجامِعات الطّالِبات أَكْثَر مِنْ الطُّلّاب to ... مِنَ الطُّلّاب (ak3-l2)
  - العَقْل أَقْوى مِنْ القُوَّة to ... مِنَ القُوَّة (ak3-l3)
  - صارَتْ البِنْت بَطَلَة القَرْيَة to صارَتِ البِنْت ... (ak3-l3, ak3-l4)
  - أَصْبَحَتْ الحِكايات الشَّعْبِيَّة أَفْلامًا وَمُسَلْسَلات to أَصْبَحَتِ الحِكايات ... (ak3-l3)
  - يَسْتَفِيد الطُّلّاب مِنْ المَكْتَبَة to ... مِنَ المَكْتَبَة (ak3-l4, ak3-l5)
  - صارَتْ المَدْرَسَة القَدِيمَة مَتْحَفًا to صارَتِ المَدْرَسَة ... (ak3-l4)
  - كَثِير مِنْ الشَّباب يَبْحَثُون عَنْ عَمَل to كَثِير مِنَ الشَّباب ... (ak3-l5)
  - لَيْسَتْ الصُّورَة بَسِيطَة to لَيْسَتِ الصُّورَة بَسِيطَة (ak3-l7)
- New test (course.test.ts) "no vowelled sentence has a sukun directly before a word starting with ال": it checks every vocabulary entry, dialogue line and spoken form of every exercise (more than 5000 strings), passes now, and fails on the previous content ("m1-l4 words-2: expected 'لا مِنْ الإِسْكَنْدَرِيَّة' not to match"). A scan that also covers VOCALIZED finds 0 junctions left (25 before R-45). Dialogue lines and vocabulary had none to change. No word with a bare ending (no mark) stands before the article where a joining vowel is due.
- CHANGELOG line now covers all 31 sentences.

## LIMITS

- Chrome on Linux only; no Edge, Surface, pen or real voice. Speech in tests is the fake in tests/e2e/helpers.ts.
- The error boundary is tested in jsdom (unit), not in the built page: the app has no way to force a render error without a test hook, and I did not add one.
- The second independent IV&V of TO-19 was still running when I merged; nothing from it reached me.
- The host was shared: load 3 to 4 for the main e2e run and up to 11 for the words.spec runs. No timing test failed.
- Surface sync (R-26) is the PM's step and was not done.

## NOT DONE

- Correcting the TO-18 seat report's question-cue sentence (F-1 "correct the report"): that report is a program file outside my worktree. The corrected rule is in README and in section 10.
- context/02-architecture.md:67-68 still describe Remember the key; TO-19's round 4 record and R-48 route that to the final context refresh.

## CONCERNS

1. Review keys of the 31 re-vowelled sentences' dictation items changed (the audio is part of the key), so a build 2 review entry for one of them is skipped. Few, if any, exist.
2. The CHANGELOG pool count (1483) and the review mapping assume the course as built today; a later content change moves those numbers.
