# TO-21 report: Keep writing, XP and streak, badges, celebrations and the visual refresh

## Running log

- Step 1 done: pure logic and unit tests (motion.ts, stats.ts, badges.ts, keep.ts, celebrations.ts, rewards.ts, review.ts exerciseFor, backup v2, settings dailyGoal and motion). dist before 812,056 bytes.
- Step 2 done: visual refresh (tokens, Nunito via @fontsource/nunito, lips, CheckBar, path nodes, tabs, progress width fills, F2 margin line, F8 JS motion paths, F12 range).
- Step 3 done: StatsBar on Home, Runner, Compose, Lesson overview, Settings, Pen check, Free write (F7); F1 narrow rules (ring-only goal, Lv n); Seal.tsx drawn in code.
- Steps 4 and 5 done (one commit): CompleteScreen, celebration queue and overlays (badge, level, streak), confetti, path node done, F9 finite rays; Keep writing session, summary and entry points. TO-23 addendum not received: built so it can be extended (rewardNote hook in WritingExercise, 'moment' celebration kind).
- Step 6 done: Achievements screen (#/achievements/<section>), seals with F5 glyph details, detail dialog.
- Step 7 done: Settings Goals and motion, README Fonts note (both OFL notices) and gamify features, CHANGELOG under Unreleased.
- R-53: TO-22 F-1 fixed (exampleFor reads the sentence as it was before the joining vowel; unit test over the 726 cards with examples at 5fdb6e3).
- R-52 scoring fixes done: LetterBuilder reports its first check, MatchPairs reports mistakes === 0, with e2e.
- Checks and screenshots done; TO-23 addendum still in IV&V (round 1 FAIL), so it is listed under NOT DONE.
- Base build accepted (R-57). TO-23 addendum v2 cleared; built under R-52, R-55, R-56 and R-58 in three commits on e4a14ca: 29cef73 logic (tries.ts, explain.ts, ExplainSlip, course data on items, letterDots), f9d821a wrong answers, retry, Show answer, XP at the check, pop and goal drawer (with e2e), 7268359 celebrations (with e2e).
- Addendum checks, e2e (course-writing alone at --workers=1), screenshots 08 to 12 and this report updated for acceptance 2a.
- PM: merged feat/full-course at aa8eeda (test build 3 with TO-24, the Claude key in memory only; R-54, R-59, R-60) with `git merge --no-ff` as fa5eb8d. Two conflicts: compose.spec's helper import (both names kept) and dist (rebuilt). TO-24's src/ai, Settings key and Workspace ID code, helpers, storage.spec and its README and CHANGELOG lines are unchanged from aa8eeda (git diff against it shows only TO-21 additions). Then f4bd959: README's "Other files you open in Edge" list names the gamify data, and RT-15 types its key with helpers.openWithKey. Every check rerun.

## STATUS

DONE WITH LIMITS. The MER-02-gamify spec (sections 2 to 12) is built, with every TO-20 finding F1 to F13 applied as R-43 says, plus R-52's scoring fixes and R-53's TO-22 F-1 (accepted as R-57). The TO-23 addendum v2 (acceptance 2a) is built: wrong-answer slip, one retry that earns nothing, Show answer, the sentence and match rules, XP at the check with the pop and the goal drawer, and the new celebrations, with R-58's N-1 and N-2 and e2e coverage. The stated limit is R-58's: at 360x780 a long sentence word keeps 240 px of pad in W1 and S only by scrolling the write body, and W2 has 139 px (LIMITS). tsc, eslint, prettier, vitest and every e2e spec pass, before and after merging feat/full-course (TO-24) as the PM asked.

## FILES

Worktree /home/claude/wt/TO-21, branch wt/TO-21, 13 commits on 29bbfb6, then the merge of feat/full-course (aa8eeda) and one commit after it (not pushed):
14cee51 step 1, 1338773 step 2, 70d8cc6 step 3, e12717d steps 4 and 5, eb95dd5 step 6, 008dd26 step 7, 4b6557c gamify e2e, e9899cd TO-22 F-1, 3f15380 seal tests, e4a14ca R-52 fixes; addendum: 29cef73 logic, f9d821a wrong answers and scoring feedback, 7268359 celebrations; fa5eb8d merge of feat/full-course; f4bd959 README saved-data list and RT-15 on openWithKey.
- README.md:46 ("Other files you open in Edge"), added in the list's own style after "review queue,": "your XP for each day with its goal and answer counts (which make your streak and level), your Keep writing counts and the new words it has shown you, the badges you have earned and when,". These are qalam.stats.v1 and qalam.badges.v1; the daily goal and Motion are in the settings the list already names. TO-21's only other new key is the session-storage qalam.path.justDone (the path's done animation, one value, cleared when read).
- New: src/core/motion.ts; src/course/stats.ts, badges.ts, keep.ts, celebrations.ts, rewards.ts; src/exercises/CompleteScreen.tsx, KeepRunner.tsx; src/screens/StatsBar.tsx, Seal.tsx, Celebrate.tsx, confetti.ts, Achievements.tsx. Tests: src/core/motion.test.ts, src/course/stats.test.ts, badges.test.ts, keep.test.ts, celebrations.test.ts, src/screens/seal.test.ts, tests/e2e/gamify.spec.ts; fixture src/course/examples-5fdb6e3.json.
- Changed: App.tsx, main.tsx, core/settings.ts, backup.ts, fonts.ts, course/review.ts (exerciseFor), words.ts (F-1), exercises/Runner.tsx, WritingExercise.tsx, IntroCard.tsx, LetterBuilder.tsx, MatchPairs.tsx, dnd/useFlip.ts, screens/Home.tsx, CoursePath.tsx, path.ts, Compose.tsx, LessonOverview.tsx, Settings.tsx, PenLab.tsx, FreeWrite.tsx, styles.css, README.md, CHANGELOG.md, package.json, package-lock.json, dist/index.html. E2E helpers and the compose, course, dragdrop, path, today and words specs changed too: the summary is now the complete screen, and its footer buttons play celebrations first.
- Addendum, new: src/exercises/tries.ts, explain.ts, ExplainSlip.tsx, XpPop.tsx; tests src/exercises/tries.test.ts, explain.test.ts, src/screens/milestone.test.ts, tests/e2e/retry.spec.ts, xp.spec.ts, celebrate.spec.ts. Changed: exercises/types.ts, ui.tsx (CheckBar), ChooseExercise.tsx, WordBank.tsx, MatchPairs.tsx, LetterBuilder.tsx, WritingExercise.tsx, Runner.tsx, KeepRunner.tsx, CompleteScreen.tsx; ink/InkPad.tsx (unlockPen); script/types.ts and arabic.ts (letterDots); course/build.ts, words.ts, drills.ts (keys), badges.ts (lessonComplete, completesUnit), celebrations.ts (unit moment dropped beside a units or module badge), rewards.ts (rewardAnswer returns the grant); screens/StatsBar.tsx (drawer, FanBurst), Celebrate.tsx; App.tsx; styles.css; CHANGELOG.md; dist/index.html. Existing e2e that followed the old wrong state: course.spec:179, dragdrop.spec:59 and :91, words.spec:67, writing.spec:13. Unit tests updated: words.test (keys), celebrations.test (rewardAnswer, unit moment), keep.test (RT-11).
- Screenshots: program-file/reports/img/TO-21/ (32 files, listed under EVIDENCE 6).

### npm change (@fontsource/nunito, R-36)

node_modules in the worktree is a symlink to /home/claude/qalam/node_modules (checked with `test -L`). A plain `npm install` from the worktree would also have moved the shared tree to this branch's lock: the dry run showed minimatch 11.0.9 to 11.0.10 and cross-spawn 7.0.6 to 7.1.2 (both from the TO-22 lock) and a reify of every package, while other seats were running tests on that tree. So the install was done in two npm steps that change nothing else:
1. `npm install @fontsource/nunito@^5.3.1 --package-lock-only` in the worktree. package.json: `"@fontsource/nunito": "^5.3.1"` added to dependencies. package-lock.json: the same line in the root package's dependencies; a `node_modules/@fontsource/nunito` entry (version 5.3.1, resolved https://registry.npmjs.org/@fontsource/nunito/-/nunito-5.3.1.tgz, integrity sha512-3/rJbalkzyF1Hj6lXnS15AJc+B8fLWLmSGtseDLYFKaNyamJXz6fMNUMbvpnkAQShRaLiS+su5t7oap4UpvlIA==, license OFL-1.1, funding); and npm added `"engines": { "node": ">=20" }` to the root package entry, copied from package.json's existing engines field. Nothing else.
2. `npm pack @fontsource/nunito@5.3.1` in a temp folder. Its sha512 equals the lock's integrity. The package folder was copied to /home/claude/qalam/node_modules/@fontsource/nunito (2.9 MB, 5.3.1). That one new folder is the only change to the shared node_modules. Its .package-lock.json was not touched (npm treats the hidden lock as a cache and re-reads the folder). The minimatch and cross-spawn versions in the shared tree are unchanged.

## EVIDENCE

### 1. Spec sections 2 to 12

- G1 stats store: course/stats.ts, key qalam.stats.v1. cleanStats checks each key (day keys must be real dates, the 4000 newest are kept, counters are ranged, seen holds VOCAB keys deduped, at most 3000). First run computes the backfill and levelShown, so no level-up plays for old progress (stats.test.ts).
- G2 XP grants: App wraps every Runner (course parts, Today, Review, drills). First-try answers grant itemXp; finishes grant +5, and course parts +5 more when perfect (rewards.ts). Write about it grants +5 plus 3 a marked sentence. Keep writing grants per item, and +2 at each multiple of 5 in a row.
- G3 badges: course/badges.ts holds 24 badges in table order. Letter groups come from the course, and a test checks their union is all 28. syncBadges stores tiers with times and queues the highest tier once. It is silent on first run and after a loaded file, and tiers never go down (badges.test.ts).
- G4 celebrations: the screens/Celebrate.tsx host sits at the App root. Queue order is streak, level, then badges in BADGES order, at most 3 badges, with "{k} more new badges are on your Achievements page.". Overlays are dialogs with aria-modal: the app is inert, focus goes to the heading, Tab stays inside and Escape is Continue (gamify.spec badge test). confetti.ts follows 5.6.
- G5 complete screen: exercises/CompleteScreen.tsx serves parts, rounds, Today, Write about it and Keep writing. It has the tiles and the goal row with the crossing check, and footer buttons flush celebrations first. Runner tracks time and XP, and Enter runs the primary.
- G6 stats bar: the full bar is on Home (in the tab row at 761 px and up, its own row below that), Lesson overview, Settings, Pen check, Achievements and Free write, compact at 760 px and under. Runner, Keep writing and Compose carry the compact bar. Accessible names follow 3.7.
- G7 Keep writing: course/keep.ts is the picker (due first, cooldown 8, a retry after 3, recall 4 after copy, a new word once 7 practice items have passed, never empty; keep.test.ts). exercises/KeepRunner.tsx has the meter, run chip, session XP with float, streak and milestone toasts, and a summary with To practice again, Keep going and Done. Routes are #/keep and #/keep/<lessonId>.
- G8 Achievements: screens/Achievements.tsx at #/achievements and #/achievements/<section> (sections streak, goal, level, badges, badge-<id>; hash routing cannot carry a second #). Opening it clears the new-badge dot.
- G9 seal: screens/Seal.tsx, sealPath as 4.4, five looks plus locked, the illuminated ring with 16 rhombi, gloss, and Arabic (one or two lines), number and icon glyphs (seal.test.ts).
- G10 settings: dailyGoal (30, 60, 90, 120, default 60) and motion ('full' or 'reduced'), both in the rules backup.ts uses, and Settings, Goals and motion.
- G11 backup v2: BACKUP_VERSION 2 with stats and badges, both cleaned. A v1 file keeps this device's stats and badges.
- G12 path: the node done animation on return (sessionStorage qalam.path.justDone), a closing Keep writing row after the last module, and the Course complete card with Keep writing (primary) and Go to practice.
- G13 visual refresh: styles.css tokens and rules from section 7, Qalam Rounded from @fontsource/nunito in core/fonts.ts, and progress fills by width with the shine.
- G14 reduced motion: core/motion.ts reducedMotion(). main.tsx keeps the reduce-motion root class in step with Settings, and CSS treats the class exactly as the media query.
- G15 tests: unit (stats, badges, keep, celebrations and rewards, motion, backup v2, seal) and e2e (gamify.spec.ts plus the updated specs).

### 2. TO-20 findings (R-43)

- F1: at 760 px and under, the goal pill is the ring alone and the level pill reads "Lv 22" (the numbers stay in the names). The Achievements h1 is 22 px. gamify.spec "at 390 by 844 ..." seeds streak 365, 130 of 120 XP, level 22 and 24 badges. It asserts no sideways scroll on Home, Runner, Keep writing and Achievements, and no top-bar overflow: passed.
- F2: .page is the main area only. .page::after has pointer-events none and sits under the content (z-index -1 in an isolated page). At 760 px and under the page gets padding-right 28 px (the first option). Screens 02-complete-390 and 05-keep-summary-390: the line clears every control.
- F3: Sentences written counts write items of 2 or more words outside New words parts, plus Keep writing sentences, with tiers 10, 50, 150, 400, 700. badges.test "keeps every top tier at most 90 percent" passes (700 of 795).
- F4: perfectParts counts only parts the lesson has, never compose, with total > 0 and best >= total. badges.test "counts perfect parts only among parts the lesson has, never Write about it".
- F5: the goal icon is the ring drawn full, with a check. LOOKS gives every look a drop fill and outline that show on its face. Number seals show the highest threshold reached, or the first when locked (tierNumber; badges.test, seal.test).
- F6: review.ts exports exerciseFor. keep.ts missesOf sums the matching entries (see LIMITS for how "then cap at 3" is read).
- F7: the FreeWrite top bar has the stats bar (full at 761 px and up, compact below).
- F8: WritingExercise (Show me), dnd/useFlip and CoursePath scrolling call reducedMotion(). The press reset list covers .btn, .stat-pill, .path-node, .choose-opt, .tile, .chip, .badge-card, .drill, .match-card, .keep-card .btn, .tab and .seal-btn, in both the media query and the class block.
- F9: the rays turn once, rotate 0 to 90 deg over 6 s ease-out (rays-turn, fill both). Nothing in the build is infinite.
- F10: the Motion setting, the Daily goal badge and the Write about it badge are built (R-43 accepted them).
- F11: the tiered unlock sentence adds "Next level at {n}." (the first option: added to the copy). The reduce-motion class block mirrors the pressable reset. The seal captions belong to the prototype and are not in the build.
- F12: LATIN_RANGE in fonts.ts is copied from @fontsource/nunito 5.3.1 latin (U+0304, U+0308, U+0329 added, U+2074 removed). README gains a Fonts section with both copyright lines (Noto 2022, Nunito 2014) and the OFL 1.1 link.
- F13: a wording fix to the spec's decision table. No learner-visible string depends on it.

### 2a. TO-23 addendum v2 (R-52, R-55, R-56, R-58)

Built as v2 says, section by section. Rules R-55 changed in v2 are built as written: sentence items call onAnswer once when the last word is set; pen templates route on ex.reveal; Keep writing grants at the check; session.xp adds what onAnswer returns; the added letter names live in EXPLAIN_LETTER_NAMES inside explain.ts; the crossing burst is a top-bar layer; the narrow packing CSS is in. rewardAnswer, GrantResult and the moment slot are kept.

- H1 tries.ts: the addendum's machine verbatim, plus currentWord, nextCombo and the Reward type. tries.test.ts covers RT-1, 2, 3, 8, 9, 13, 16, showsAnswerRow in W1, W2 and S, and the combo rules; keep.test RT-11; run.test RT-4 and review.test RT-5 hold unchanged (run.ts and review scheduling not touched).
- H2 explain.ts and ExplainSlip.tsx: every 3.5 row, the 3.6 Why rows (confusedWith, dot count with the dot map, other hints, "Compare with the green model." after the retry) and the F-6 fallbacks. explain.test.ts has the 3.5 fixtures from real VOCAB keys, tileDiff, letterDiff, firstLetterDiff (كتاب against كلب, the article in السلام عليكم), dotMap('بيت'), F-2 (recallOf('بيت') gives Recall), F-6 (makePracticeSet(['ب']) gives "ب is bāʾ, the b sound. It has 1 dot below."), F-11, no U+2014 or "!", and the RT-15 import check.
- H3 and H4: keys on choose options, tiles, build items and write items (and asMode); ScriptConfig.letterDots in arabic.ts; ARABIC_LETTER_NAMES unchanged.
- H5 CheckBar: actions (W1 Continue and Try again; W2 Show answer and Continue; S, RR and RF Continue), the is-explain slip, one live paragraph per result state, focus on the primary, Enter on a focused non-primary button is that button. R-58 N-2: the W1 note "Retries earn no XP." moves to the actions row at 760 px and under (the slip keeps it above that).
- H6 components: options rotate (RT-9), tiles and letters reshuffle, the pad clears; the retry banner (on pen items above the title, focused); Show answer puts the answer in place (is-shown; on the pad playDemo draws the model and it is spoken); right option or pad scrolled into view in W1 and S. Pen W1: a pen-down on the pad is Try again (InkPad unlockPen); mouse and touch must press the button. Sentences: one retry per word, Skip word in W1, Show answer and Continue (fills the word in) in W2; the whole-sentence restart is removed. Match: a note per mistake in the bar, Show answer from the second mistake, the board keeps taking taps, decided when complete.
- H7 to H10: Runner onAnswer only for a first appearance of a graded item, once, with false when an item ends unanswered (RT-6); combo per run; session.xp from onAnswer (F-9); the drawer from the grant. App grants in onAnswer, records review in onResult, and queues 'unit:<lessonId>' after recordPart. KeepRunner grants at the check (F-10) and its chip bursts on multiples of 5.
- H8 XpPop and H9 drawer: the pop on the right option's corner, the answer line, the build line, above the ink or over the last word set, clamped to the body; the drawer grows from the compact goal pill, fills, counts up, tucks back, and extends on a second grant. R-58 N-1: burst-out runs with fill mode forwards on a base opacity 0 (styles.css .fan-burst i), and xp.spec asserts no drawer-burst nuqta has opacity above 0 before 1084 ms from the drawer's start (sampled every 50 ms; the first shown frame in five runs was at 1116 to 1166 ms).
- H11 celebrations: unit overlay (title written in, saffron stroke, one node per part, confetti from the row's ends; focus on the heading, Escape closes), streak milestone form (16-nuqta ring, splat, dots, confetti, rays from 100, the milestone line), rays and confetti for the saffron module badges, the alphabet wreath, the complete screen's goal-check burst at 2180 ms, the teacher's mark on a perfect course part, .done and .runner-top overflow-x clip.
- H12 copy: the section 7 strings. The singular unlock sentences were already in the base build.
- Acceptance 2a e2e: retry.spec "a wrong choice explains itself, the retry earns nothing, and the item still comes back" (slip rows with the right words, day XP unchanged, rotation, banner, Right on the retry with XP unchanged, the item back with "Another try at one you missed.", review misses 1) and "a wrong pen answer shows Why, the retry clears the pad, and Show answer draws the model" (XP unchanged). Also W2 and S on choose, pen-down as Try again, RT-14, RT-15 (key typed in Settings, api.anthropic.com routed to a counting mock: 0 requests), F-7 and N-2. xp.spec: pop and drawer clear of .pad and .checkbar at 1440 and 390 and gone by 2.5 s; goal crossing at 360x780, 390x844 and 1440x960 (scrollWidth equal to clientWidth in every 50 ms sample for 3 s; at 1300 ms all 8 nuqta shown, topmost, inside the top bar, off the drawer's number, not inside .goal-drawer; N-1); F-9; F-10; RT-16 twice; reduced motion from the OS and from Settings at 100 ms. celebrate.spec: unit overlay, unit overlay reduced (both ways), streak 14 and 5, complete-screen crossing at 360x780, perfect mark.
- R-58 N-2 measurements (retry.spec F-7, ak3-l9 All together, "لا فرق بين المواطنين أمام القانون", word 4 المواطنين, on its re-queued appearance with "Another try at one you missed." shown): 390x844 W1 240 px (body scrolled 82 px), W2 240 px (not scrolled), S 240 px (scrolled 82 px), asserted at least 240. 360x780: W1 240 px (scrolled 199 px), W2 139 px, S 240 px (scrolled 199 px), recorded as the stated limit (LIMITS).

### 3. Static checks and unit tests

```
HEAD f4bd959 (after the merge):
npx tsc --noEmit            -> exit 0, no output
npx eslint .                -> exit 0, no output
npx prettier --check .      -> All matched files use Prettier code style!
npx vitest run              -> Test Files  29 passed (29)
                               Tests  280 passed (280)
```
At 7268359, before the merge: the same, with 281 tests (TO-24 rewrote claude.test.ts). At e4a14ca, before the addendum: 26 files, 248 tests.

### 4. Browser tests (CHROME_PATH=/usr/bin/google-chrome)

```
HEAD f4bd959 (after the merge):
  Every spec except course-writing, --workers=2:   114 passed (6.3m)
  course-writing.spec.ts alone, --workers=1:         50 passed (9.5m)
HEAD 7268359 (addendum, before the merge):
  Every spec except course-writing, --workers=2:   112 passed, 1 failed (7.0m); the failure was words.spec:290,
                                                    the source fingerprint: milestone.test.ts was added after the
                                                    build, so the dist was rebuilt and the commit amended; it then
                                                    passed alone
  course-writing.spec.ts alone, --workers=1:         50 passed (10.6m)
HEAD e4a14ca (base build):
  Every spec except course-writing, --workers=2:    88 passed (8.3m)
  course-writing.spec.ts alone, --workers=1:         50 passed (13.1m)
```

Reruns during the build (none open now):
- Addendum: the first full run after the components changed failed course.spec:179, dragdrop.spec:59 and :91, words.spec:67 and writing.spec:13 on the old wrong state (updated to the slip and one retry), words.spec:288 (stale dist) and speech.spec:54 (30 s timeout under load; it passed in every later run). xp.spec's crossing test failed once at 390 under load with --workers=3 because it timed from the click; it now times from the drawer's own start and passed 2 of 2 with --repeat-each=2 and in every later run.
- Mid-build run at step 4 and 5: freewrite.spec:89 (30 s test timeout while Claude "Checking…") and speech.spec:54 (30 s timeout) failed under load and passed alone with --workers=1 (R-22). course.spec:179 hit its 150 s limit under load and passed in both later full runs (2.1 min). compose.spec:100 was a real test change: the first Write about it now earns a badge that plays before Write again, so the test goes past it (fixed).
- words.spec:288 (source fingerprint) failed twice because test files were added after the dist was built; it passed after the rebuild.
- dragdrop.spec:59 needed one expectation fix after the R-52 change (both matches now count as missed: 0/2, not 1/2).

### 5. Reproducible dist

`npm run build` twice at f4bd959: both 91ad237c5add50b65ecd6e5fb830ebf5f9348f3e863a9943bb0902bcafed7a8d, byte-identical to the committed dist/index.html (at 7268359, three builds gave 4fca8576953cc31a80ac65489d61666e5acfdd15b992d34201d6a5016a5deda8). Each addendum commit's dist carries the fingerprint of its own src (checked with git archive: 29cef73 1a083c1, f9d821a 2e1c177, 7268359 106e3e0). Size: 812,056 bytes at 29bbfb6, 936,486 at e4a14ca, 977,797 at 7268359 (+41,311 for the addendum), 977,572 at f4bd959 (with TO-24).

### 6. Screenshots (program-file/reports/img/TO-21/, each at 1440x960 and 390x844, no sideways scroll in any)

01-home, 02-complete (a Write part skipped to its end), 03-overlay-1-streak, 03-overlay-2-level, 03-overlay-3-badge (Letters ب ت ث), 03-overlay-4-badge (Sentences written, tiered), 04-keep, 05-keep-summary, 06-achievements, 07-settings (Goals and motion; taken before the merge, and TO-24 changed only the Claude section). Each was looked at. Earlier checks at both widths covered reduced motion at 100 ms (final states) and the F1 seed.

Addendum (taken by a Playwright script outside the repo, headless system Chrome, no console errors or warnings; each looked at):
- 08-wrong-choose-w1: choose W1 on السَّلامُ عَلَيْكُم picked as "thank God": slip with Answer and You chose, Continue and Try again (the W1 note in the slip at 1440, on the actions row at 390).
- 09-wrong-pen-w1: copy باب written without its dots: "Check the dots", Answer (bāb), Why with "This word has 2 dots. You wrote 0." and the dot map; tools hidden at 390.
- 10-xp-pop-goal: right first try on باب at 620 ms: "+2 XP" above the ink, the goal drawer open over the lesson bar and counting (41 to 43 of 60).
- 10b-xp-goal-crossed (extra): the goal crossed (58 to 60) at 1250 ms: the check in the drawer and its burst above and below it, inside the top bar.
- 11-unit-complete: Finding a home complete (ak2-l1), 10 nodes, final.
- 12-streak-14: the milestone form, final: ring of 16 nuqta, "Two full weeks of writing.".
Also looked at, not kept: choose W2 and S, pen W2 and S, the sentence word in W1, W2 and S at 390 and 360, module-ab with rays and confetti, all-28-letters with the wreath (both widths, no sideways scroll).

### 7. Backup v2

backup.test.ts:
- "version 2 round-trips XP, days, Keep writing counters, badges, and the goal and motion settings": save, clear and load give deep-equal stats, badges and settings, with no celebration queued.
- "a version 1 file still loads, and leaves this device's stats and badges as they are": badges catch up silently from the loaded progress.
- "checks the stats and badges in a version 2 file".
E2E words.spec "progress saves to a file and loads back" asserts version 2, with stats and badges in the file.

## LIMITS

- Path nodes stay 56 px (R-39's hit area) instead of the spec's 52 px. The lip and states are the spec's.
- F6 reading: "sum the matching entries' terms, then cap at 3" is built as min(3, summed misses), doubled while any matching entry is at step 1 or 2. That keeps the 6.2 formula's double weight for a recent miss; a literal cap of the final term at 3 would erase the doubling.
- The Runner complete screen drops the old "N of M right on the first try." line; the First try tile shows the percent. Write about it keeps "You wrote N of the lesson's M sentences." under its heading, because its Sentences tile has no denominator. Tests that read the old line now read the tile.
- Small copy adaptations: singulars ("Streak: 1 day.", "1 more new badge is on your Achievements page.", "1 perfect part"), "New word" as the heading of Keep writing's single intro card, and the level text "Level 3 is at 250 XP.".
- Keep writing: when a retry or recall falls on the 8th slot it goes first, and the new word follows at the next slot (the picker uses sinceNew >= 7). Skipped items count as written in the session total.
- Badges sync at grants, part finishes, Write about it and Keep writing items (spec 4.6). Progress written into storage by hand, as tests do, shows its badges at the next grant, with celebrations. A loaded file syncs silently.
- E2E specs that finish a run press complete-screen buttons through finishWith, which goes past any celebration overlays first.
- Steps 4 and 5 are one commit: the Keep writing summary needed the CompleteScreen secondary action while step 4 was still open.
- No screen reader was run. Segoe UI Variable is not on the build host, so body text in screenshots uses the fallback face.
- New tests read or write no 'qalam.claude.key' and seed no Web Storage key; RT-15 types its key with helpers.openWithKey (R-54).
- The addendum went in as three commits: logic; then the wrong-answer flow together with XP at the check, the pop and the drawer, because the components' onAnswer replaced Keep writing's rewardNote hook in the same change; then the celebrations.
- R-58 N-2, stated limit at 360x780: with a long sentence word (word 4 of a six-word sentence, المواطنين) on its re-queued appearance, W2 keeps 139 px of visible pad; W1 and S keep the full 240 px only because the write body scrolls the pad into view (199 px), which takes the title, the prompt and the answer line out of view while the result shows. At 390x844 all three states hold 240 px; W1 and S do it by scrolling 82 px (the title and prompt go out of view, the answer line stays). The scroll is the addendum's own rule (3.9: the answer is scrolled into view in W1 and S; on a pen item the answer is drawn on the pad). The six-word, two-row answer line is heavier than the IV&V case.
- One packing rule beyond the addendum's list, at 760 px and under while a result shows: the write head does not wrap, so the speak or Play button stays beside the title instead of taking its own row (W2 went from 187 to 240 px at 390x844 with it).
- On pen items the retry banner sits inside the head, above the title, as the prototype has it (the write body is a grid with fixed rows).
- The slip's markers sit on the first line of their row (align-self: baseline) instead of the addendum's centre: a three-line Why row left a centred marker beside the second line, below its label.
- In the dot map a line break also follows the map when another hint comes after it (at 761 px and up); at 760 px and under both breaks are hidden and the hints run on, as 3.9 says.
- The drawer closes by a timed class (is-closing, drawer-close 240 ms) rather than a --close-at delay on the opening animation, so a second grant can move the close time by restarting a timer. Timings are the addendum's: open 180 ms, fill and count 420 to 1020 ms, check 1020 ms, burst 1100 ms, close 1920 or 2620 ms; an extension closes 1740 or 2440 ms after the new grant. The drawer holds Daily goal, the bar, the number and the check (no ring icon).
- The XP pop is placed once when it appears (not again on resize during its 1.3 s). In Keep writing there is no pop: the session counter's float is the pop, and the result line says " +N XP" (4.2).
- Keyframe names: the unit row reuses the base build's node-done, connector and check-draw; draw-line was added for the perfect mark. The addendum's grow-x name is not used.
- RT-7 (a re-queued appearance gets its own retry) is exercised by the F-7 test, which runs W1, R, W2 and S on a re-queued sentence word; its XP is not asserted there.
- The goal-crossing sampling covers the lesson at 360, 390 and 1440 and the complete screen at 360, not every hash the TO-23 IV&V sampled. The wreath and the module rays have no e2e; they were checked by screenshot only.


## NOT DONE

- Nothing in the order or the addendum.

## Fix round 1 (R-62: TO-21-ivv-logic.md F-1 to F-5, TO-21-ivv-ui.md F-1 to F-10)

Four commits on f4bd959, each with its dist rebuilt (each commit's dist carries its own source fingerprint: 1fe79a8 d67e17c, a4a9357 d67e17c, eafe5b2 716eda8, 80c169c 46a7823): 1fe79a8 logic F-1, F-2, F-4, F-5; a4a9357 logic F-3 tests; eafe5b2 UI F-1, F-2, F-3, F-5, F-6, F-10 with tests; 80c169c UI F-4, F-7, F-8, F-9. Head 80c169c, clean tree, not pushed. Each fix takes its record's fix, the first option where there is a choice.

Logic
- F-1: isDayKey accepts years 2000 to 2100 only (MIN_YEAR, MAX_YEAR) and dayKey pads the year to four digits. stats.test "drops day keys outside 2000 to 2100": with 0100-01-01, 1000-01-01 and 2101-01-01 planted, cleanStats keeps only 2026-12-05 and 2026-12-06 and the streak is current 2, longest 2; dayKey(new Date(999, 0, 2)) is "0999-01-02".
- F-2: parseBackup keeps this device's dailyGoal and motion when the file's settings lack them (a version 1 file). backup.test's v1 case now starts from 120 and Reduced and ends with dailyGoal 120 and motion 'reduced'. README and CHANGELOG say so.
- F-3: retry.spec "RT-6": a Skip before any answer leaves XP unchanged and adds 1 item. "RT-7": on re-queued appearances (with "Another try at one you missed."), wrong then right on the retry, and right at once, leave XP and items unchanged at Check and at Continue, with no pop or drawer.
- F-4: badges.ts formats counts with toLocaleString('en-US') in plural and in the Keep writing rule. badges.test: "Level 4 of 5. You have written 1,000 items in Keep writing. Next level at 3,000." and "Write 3,000 items in Keep writing.".
- F-5: todayXp is deleted (it had no caller).

UI
- F-1: splat, ink-dots, node-dots, chip-ring and chip-dot run with fill mode forwards on their base opacity 0, as burst-out does. celebrate.spec installs a sampler in every document that checks every 25 ms that no burst animation still in its delay leaves its piece above opacity 0. It ran over every overlay kind (streak milestone, unit, level, tiered badge, plain streak, one-off badge, the illuminated all-letters badge with the wreath, the saffron module badge with rays), the run chip at 5 in a row and the goal crossing in a Word quiz round, and the path node on return: 0 violations. Pieces were seen in their delay for splat, ink-dots, chip-ring, chip-dot, burst-out and node-dots. With splat and chip-ring put back to `both` in a copy of the dist, both tests failed ("splat 0ms opacity 0.7").
- F-2: overlays (Celebrate Page) and the Achievements badge dialog listen for Escape and Tab on the document while open. celebrate.spec clicks the page at (8, 8), checks focus is not on a button, presses Escape, and the overlay closes. This covers all 8 overlay kinds above and, in a separate test, the badge detail dialog after a click inside it.
- F-3: chip-ring now scales to (1.25, 1), widening only. The ring is 34 px tall at most (2 px inset either side of the 30 px chip), centred in the pop whose bottom sits 6 px above the pad, so it stays 4 px clear of the pad.
- F-4: In Keep writing the .xp-float starts at top: 100% of the counter and rises 18 px to its line. The goal drawer's left edge is capped 8 px right of .keep-xp; under 300 px wide it drops the label and the unit. At 760 px and under the streak toast sits 8 px below the exercise's head. xp.spec F-10 at 1440 checks: float top 0 or more, and drawer left at or right of the counter's right edge. Screenshots (not kept) at 1368 and 390 confirmed the toast below the head.
- F-5: CompleteScreen keeps the confetti's cancel function, and the footer actions (and Enter) call it before flushThen. celebrate.spec presses the footer 1200 ms after the complete screen opens (confetti starts at 950 ms) and finds no canvas.confetti over the streak overlay. It also finds none over the level and plain-streak overlays in every flow.
- F-6: the section focus uses `el.matches('h2, h3, button') ? el : el.querySelector(...)`. celebrate.spec checks that #/achievements/badges focuses #badges.
- F-7: `.score-ring span { font-size: 13px }` inside the 760 px block. 09-wrong-pen-w1-390 shows "59" and a check at 390 showed "100" inside the ring.
- F-8: the heading reads "Daily goal: <span class=nowrap>60 XP</span>". .week-bar-xp has a white background at z-index 1 over the dashed line at z-index 0. A check at 1368 with days 44, 44, 44, 40 under a goal of 60 showed "60 XP" on one line and the line passing behind the numbers.
- F-9: `.settings-body h2` uses --ink-2 (6.54:1 on paper, the record's figure).
- F-10: .goal-drawer is visibility hidden until a 1 ms drawer-show animation at 180 ms makes it visible. .is-closing and both reduced-motion rules set it visible. xp.spec's crossing test asserts no frame before 160 ms has the drawer visible, and some frame from 200 to 1500 ms has it visible, at 360, 390 and 1440.

Checks at 80c169c
```
npx tsc --noEmit            -> exit 0, no output
npx eslint .                -> exit 0, no output
npx prettier --check .      -> All matched files use Prettier code style!
npx vitest run              -> Test Files  29 passed (29)
                               Tests  281 passed (281)
Every spec except course-writing, --workers=2:   119 passed (6.9m)
course-writing.spec.ts alone, --workers=1:         50 passed (9.5m)
npm run build three times: ab1b900302181ab533637e621be48245f90641515c03bc7f1bae4189a52ec91a each, byte-identical to the committed dist; 978,971 bytes.
```
No reruns were needed in these runs. While the tests were being written: one expectation fixed (the Streak badge's look is slate at level 2, not green), and the burst test's goal seed was raised to 56 XP so the run crosses the goal.

Screenshots retaken at 1368x912 and 390x844 (the 1440 copies of these were removed): 02-complete, 03-overlay-1-streak (now the 3-day milestone form), 03-overlay-2-level, 03-overlay-3-badge (Letters ب ت ث), 03-overlay-4-badge (Streak, tiered), 08-wrong-choose-w1, 09-wrong-pen-w1, 10-xp-pop-goal, 10b-xp-goal-crossed, 11-unit-complete, 12-streak-14. Each was looked at; there was no sideways scroll and no console error or warning. 01 and 04 to 07 stay at 1440 and 390.

Limits of this round
- F-10 takes the first option: the drawer is hidden for its first 180 ms, so the pill shows its own new value until the drawer opens. From 180 to 300 ms the opening drawer still shows its face before the contents fade in, as the addendum's timings say.
- F-4: the Keep writing float now overlaps the counter's line as it rises (the record's own example). The drawer in Keep writing is about 200 px wide at 1368, so it shows the bar and "8 of 60" without the label.
- F-2 (UI): focus after the last overlay closes is still left where the next screen puts it; the spec names no target.
