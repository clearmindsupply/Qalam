# TO-05 report: New words lessons, choose exercise, version stamp, progress backup

Seat 02 ENGINEERING. Program PATH. Task Order TO-05 v2.
Worktree `/home/claude/wt/TO-05`, branch `wt/TO-05`, 6 commits on top of 9bf5ef8 (b29695a is the head). Nothing pushed, no PR.

## STATUS

DONE WITH LIMITS. Every criterion is built and tested. `npm run check` passes typecheck, lint, format, 109 unit tests, the build, and 62 of 64 browser tests. The other 2 are pen-writing tests that hit their time caps on this loaded 2-core host (load average 8 to 15). Neither test touches this TO's code. The untouched base commit 9bf5ef8 times out on the same test the same way. With its cap lifted, the sentence test passes against this branch's committed dist, and the freewrite test passes alone (20.9 s). Under R-22 these timeouts do not count; final AC-1 belongs on a quiet machine or CI. See EVIDENCE 1 and LIMITS 1.

## FILES

New:
- `src/course/words.ts`: `wordsParts(lesson, module)` and `withWords`, grouping, intro and choose builders, distractors, examples, seeded PRNG
- `src/course/words.test.ts`: grouping, AC-2, AC-3, examples, review and runner rules, routes, unit labels, Word quiz
- `src/course/vocab.test.ts`: duplicate-key scan over `vocab.ts` and `vocab-*.ts`
- `src/exercises/IntroCard.tsx`, `src/exercises/ChooseExercise.tsx`
- `src/exercises/run.ts`: the Runner queue as pure steps (`startRun`, `advance`, `isGraded`, `gradedCount`)
- `src/script/arabicText.ts`: letter folding and consonant skeleton (kept outside `arabic.ts`, which imports font files, so Playwright can load course data)
- `src/core/backup.ts`, `src/core/backup.test.ts`: progress backup serializer and validator
- `src/version.ts`
- `tests/e2e/words.spec.ts`

Changed:
- `src/exercises/types.ts`: `IntroExercise`, `ChooseExercise`, `ChooseVariant`
- `src/exercises/Runner.tsx`, `src/exercises/ui.tsx` (CheckBar ignores Enter on `.choose-opt`, E6)
- `src/course/types.ts`: `FixedPartId`, `WordsPartId`, `PartId`, `UnitLabel`, `CourseModule.unitLabel`, `CourseLesson.parts`
- `src/course/index.ts`: `BOOKS` to `MODULES` via `assemble`, `partsOf`, `isPart(p, lesson?)`, `partLabel`, `partSet`, `nextAfter`, `unitLabelOf`
- `src/course/review.ts` (choose and intro keys, intro never recorded), `progress.ts` (`saveProgress`, `partsDone(p, id, ids?)`), `drills.ts` (Word quiz)
- `src/course/vocab.ts`: comment on how `vocab-*.ts` files are spread in, plus the spot for them; no entries changed
- `src/course/alkitaab2.ts`, `alkitaab3.ts`: `unitLabel: 'Lesson'`
- `src/script/types.ts`, `src/script/arabic.ts`: `normalize` and `skeleton` on the ScriptConfig (CLAUDE.md convention)
- `src/App.tsx`, `src/screens/Home.tsx` (continue card and row counts only), `src/screens/LessonOverview.tsx`, `src/screens/Settings.tsx`
- `src/styles.css`: one appended block (intro, choose, Settings); nothing above it touched
- `vite.config.ts`, `src/vite-env.d.ts`, `package.json` and `package-lock.json` (0.2.0)
- `src/course/course.test.ts`, `src/course/review.test.ts`, `tests/e2e/course.spec.ts`
- `README.md` (New words and Settings sections), `CHANGELOG.md` (Unreleased), `dist/index.html`

Not touched: `alifbaa.ts`, `module1.ts`, `alkitaab1.ts`, the Home Course tab layout.

## EVIDENCE

| AC | Result | Evidence |
|----|--------|----------|
| 1 | MET under R-22 | Run 1 tail below. Lint, format, 109/109 unit, build, 62/64 e2e. The 2 failures are load timeouts in tests this TO does not touch. Base commit 9bf5ef8, built in a scratch copy at /tmp: same test, same 1.6 min timeout. A HEAD snapshot (`git archive`) with only that spec's `timeout: 90_000` raised, run against the committed dist (sha256 ffdcfd52...a6d, identical): "a full sentence is written..." passed in 4.5 min at load 15. Freewrite "a check sends..." passed alone in 20.9 s. Scratch copies deleted. |
| 2 | MET | `words.test.ts` "every lesson in every module has at least one New words part...": for all 27 lessons, words-N parts come first in `partsOf`, their words concatenate to `lessonWords(lesson)` in order, at most 8 each, and the assembled lesson equals the generator's output. Grouping test covers sizes 1 to 40. |
| 3 | MET | "have four distinct options with exactly one right" over every generated choose item (more than 100). "never offer two options that share a consonant skeleton, or two of the same meaning". "are deterministic": generating twice gives deep-equal output, plus an inline snapshot of a pinned lesson built from long-standing words. |
| 4 | MET | e2e "New words: an intro card shows and speaks the word...": the first card's spoken text equals `VOCAB[word].voc` (`spoken()` helper), and so does the speaker button. Intro autoplay is `sayNow(word, voc)` after 350 ms (E10). |
| 5 | MET | Unit "a choose item is recorded to review under choose\|variant\|answer; an intro card never is". e2e: after the part, the review store holds a `choose\|` key and no `intro\|` key. |
| 6 | MET | e2e "Settings shows the version and the source fingerprint" compares the line to a fingerprint recomputed in the test: "Version 0.2.0, source 286b6be". Two consecutive `npm run build` runs: `cmp` printed IDENTICAL, both sha256 ffdcfd52498589ef078ca58dbfb69af7417482263d2a335ca437dbab22842a6d. The check's own rebuild left the committed dist unchanged (`git status` clean). |
| 7 | MET | Unit "the runner leaves intro cards out of first-try counts, totals, retries, and results" (run.ts, used by Runner). e2e: summary "N of M right on the first try" uses graded items only; the bar counts every card (`intros + graded == total`); the part row shows "Best: N of M". |
| 8 | MET | e2e "progress saves to a file and loads back...": the download is named `qalam-progress-YYYY-MM-DD.json` and contains neither the seeded key nor `apiKey`. Progress and review are cleared and the page reloaded. The file is loaded, the confirm says "0 finished parts and 0 review items become 2 finished parts and 1 review item", and the stored progress and review equal what they were before. The key on the device is kept. A non-backup file is refused. Unit tests cover the serializer, the validator (format, newer version, damaged shapes, mistyped settings, oversize), and that a key inside a file is ignored. |

TO items: a) to l) are built as written, with the exceptions listed under Deviations. g) The vocab duplicate scan reads `vocab.ts` and every `vocab-*.ts` file. It checks that no key is written twice, that every written key is in VOCAB, and that the scan count equals `Object.keys(VOCAB).length`, which shows the scan catches every key. PM delta: the E7 ordinal test is in `course.test.ts`, limited to Alif Baa and Part One, and states that the other modules are exempt. Part One checks now. The Alif Baa check switches on by itself once its first lesson is unit 1 (TO-09); until then it asserts the current off-by-one. Intro cards use the stored VOCAB `voc`, `tr`, and `en`. Screens were checked by screenshot at 1440x960 and 390x844 (intro, choose idle, choose checked, Settings).

Run 1 tail (`CHROME_PATH=/usr/bin/google-chrome npm run check`, load average 8 to 15):

```
 Test Files  14 passed (14)
      Tests  109 passed (109)
✓ built in 6.79s
  ✘  16 [chromium] › tests/e2e/course.spec.ts:168:1 › a full sentence is written one word at a time: a wrong word is shown, retried, or filled in (1.6m)
  ✘  28 [chromium] › tests/e2e/freewrite.spec.ts:91:1 › a check sends a well-formed request and shows the review on the page (32.2s)
  2 failed
  62 passed (14.6m)
EXIT 1
```

Run 2 (19:35 to 19:53, load average 13 to 16). Typecheck, lint, format, 109/109 unit tests, and the build passed again. In e2e, three pen-writing tests timed out before I stopped the run to free CPU for the other seats: course-writing "Al-Kitaab Part One" (3.2 min), course "listen and write" (1.6 min), and course "a full sentence" (1.6 min). Run 1 passed the first two of these. The New words, words.spec, and other course.spec tests reached before the stop all passed.

## Deviations from the design spec (TO-05 governs where they differ)

1. Variant names follow the TO (`meaning`, `arabic`, `heard`), not E3's `ar-en`, `en-ar`, `audio-ar`. The review key is the TO's `choose|<variant>|<answer>`, where `answer` is the right option's text (English gloss or vowelled Arabic), not a VOCAB key. Effect: two different words with the same English gloss would share one meaning-variant review key, so a review round could replay the other word's question. Distractors never pair two words of the same meaning in one item.
2. Options are shuffled once, at build time, seeded from the lesson id (TO b), not at render (E4). They are just as stable.
3. Distractors skip E4's "similar length" preference. They do avoid any shared consonant skeleton (article, long vowels, and hamza seats dropped; ة read as ه) and any repeated meaning.
4. No-voice fallback (E5): a hearing item is asked as "Which word means '...'?" with the same Arabic options, because its options are Arabic. Its review key stays `choose|heard|...`.
5. Intro cards and checks alternate by pairs (TO b). The spec's "cards come first" is not followed. "Start the check" shows on every card that a check follows, so on the second card of each pair.
6. A lesson with one New words part labels it "New words" (spec 1.8), not "New words 1". Two or more parts are "New words 1", "New words 2". TO-07 should read the label from `partsOf`.
7. Groups are as even as possible (9 words become 5 and 4, not 8 and 1). They stay at most 8 and in order.
8. The intro example is generated from the lesson's own sentences (TO j), not from `eg`/`egEn` vocab fields (spec open point 1). It is shown on 195 of 303 intro cards. A key with a sense marker (`|f`) only gets an example whose vowelled text has that exact form.
9. `CourseModule.short` (E7) is not added; the TO does not ask for it. `unitLabel` is optional on the authored type, because the content files for Alif Baa, First conversations, and Part One are off limits. `index.ts` fills it for every assembled module ('Unit', 'Lesson', 'Chapter'), and a unit test checks every module in MODULES. `alkitaab2.ts` and `alkitaab3.ts` set 'Lesson' themselves.
10. Home: besides the continue card, the lesson-row counter now counts real parts ("1 of 6 parts done.", "All 6 parts done."), because "All four parts done." became wrong. No layout change.

## LIMITS

1. AC-1 on this host: pen-writing browser tests time out under parallel load (R-22). The full check needs one pass on a quiet machine or in CI.
2. No screen reader was run. ARIA follows spec 2.4 and 3.4 (radiogroup and radios, roving tabindex, group labelled by the heading, focus to the heading on each card).
3. The screenshots used Chrome on Linux, not Edge on the Surface, and Segoe UI is not installed here.
4. The Save download was tested in Chromium from a file:// page. It was not tried in Edge on Windows.

## NOT DONE

- Nothing in the TO is left undone.
- Not in this TO: the path view (TO-07), `CourseModule.short`, and the E9 focus return.

## Merge notes for the PM

- `index.ts`: modules are listed in `BOOKS` and assembled into `MODULES`. A content seat that adds `MODULE_AK2` or `MODULE_AK3` must add it to `BOOKS`, or its lessons get no New words parts. `words.test.ts` "every lesson in every module..." fails if one is missed.
- `vocab.ts`: the comment and the "spread in here" line sit at the end of the VOCAB literal, where content seats add their `...VOCAB_X` lines. Expect a trivial conflict.
- TO-07 can drop its `unitLabel` fallback helper and use `module.unitLabel` or `unitLabelOf(module)`. `partsOf` keeps its signature. Ids are `words-1`, `words-2`, ...; `isWordsPartId` and `wordsPartLabel` are exported from `words.ts`.
- `Home.tsx` edits are limited to `nextUp` and the row counter, so they should resolve easily against TO-07's rewrite.
- `styles.css`: one block appended at the end of the file.
- When content seats change a lesson's words, its generated items change (distractors, order) but not its review keys, which depend only on the variant and the answer. The pinned snapshot uses a synthetic lesson, so it does not break when content changes.

## Polish round

Commit 3680c3c on `wt/TO-05` ("fix: TO-05 polish round (IV&V F1 to F10)"), on top of b29695a. This fixes all 10 MINOR findings in verification/TO-05-ivv.md, as the PM directed.

| Finding | Fix |
|---|---|
| F1 race | `toCheck` clears the speech record just before each step, so afterwards it holds only what the newly opened item said. The hearing test waits until the last utterance is one of the four options. `--repeat-each=2`: 4 of 4 passed. |
| F2 time | `test.describe.configure({ timeout: 90_000 })` at the top of words.spec.ts. |
| F3 keys | `ChooseExercise.key` (VOCAB key) is set by `chooseOf`. `itemKey` is `choose\|<variant>\|<key>`, and the Word quiz dedupes by variant and key. Unit tests: every key in the course names one word; فطور and الفطور share the answer "breakfast" and get the keys `choose\|meaning\|فطور` and `choose\|meaning\|الفطور`. This replaces the TO's `choose\|<variant>\|<answer>` format, as the PM directed. |
| F4 values | backup.ts keeps progress only for lessons `findLesson` knows and parts in that lesson's `partsOf`. Each entry needs `total` an integer from 0 to 10000, `best` from 0 to `total`, and `at` a parseable date. Review keys must be in the exercise index (`isKnownItem`), with `step` from 1 to 6, `due` from 0 to the Date maximum, and `misses` an integer. Settings follow one rule each, from what the Settings screen offers: nibSize 3 to 20, nibAngle 20 to 90, passScore 40 to 90 in steps of 5, penStyle pen or qalam, booleans, and voiceURI with no control characters, up to 300 chars. Claude: model from MODELS, effort low, medium, or high, and workspaceId matching `^[A-Za-z0-9_-]{0,128}$`. `app` must be a version string and `saved` a date. Anything else is dropped, and the confirm says how many entries were left out. The file limit drops from 5 MB to 2 MB. Unit tests cover each case, including an own `__proto__` key. |
| F5 version | A version that is not an integer, or is below 1, gets "That file is not a Qalam progress file." Integers above 1 keep the newer-version message. Tested with "1", 1.5, 0, -1, null, and "one". |
| F6 README | It now says pages opened from disk share one `file://` storage area (measured in Chrome, not in Edge on Windows), so moving the file keeps progress in the same profile. The save advice now covers updating, switching Edge profiles, clearing browsing data, and moving to another device. The Settings note carries the same advice. |
| F7 hearing | Options speak on select only in the `arabic` variant. A hearing item says nothing until Check, which says the answer. e2e: after a pick the speech record stays empty, and after Check it holds exactly the heard word. |
| F8 count | Lesson rows use `gradedCount`, so a New words row reads "... 13 items." beside "Best: N of 13". The e2e test asserts both. |
| F9 config | `root = fileURLToPath(new URL('.', import.meta.url))`. The config walks `join(root, 'src')` and hashes paths relative to the root, with forward slashes. A build run from /tmp with `--config` gives a byte-identical file. |
| F10 ScriptConfig | words.ts reads `arabic.normalize` and `arabic.skeleton`. arabic.ts no longer imports fonts.ts, because the family name moved to `src/core/fontFamily.ts`, and Playwright can load it. arabicText.ts is removed. |

Checks: `tsc --noEmit` exit 0. `eslint .` exit 0. `prettier --check .` reports all files formatted. `vitest run`: 14 files, 111 tests passed. `npm run build` twice, `cmp`: identical, sha256 3356ea2ab0730db86c743266934c521711749c3956344059cf545a48fc08b649, source fingerprint 8b8a21c. That equals the committed dist, and the tree is clean. `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/words.spec.ts`: 6 passed (41.2 s, load average 10). course.spec.ts without its three pen-writing tests: 12 passed. I did not rerun the full `npm run check` this round; the pen-writing timeouts under load are unchanged (R-22).

## Polish round 2

Commit 8323ad3 on `wt/TO-05` ("fix: TO-05 polish round 2 (IV&V R2-1 to R2-3)"), on top of 3680c3c. 7 files, +50 -18. It fixes R2-1 to R2-3 from verification/TO-05-ivv-r2.md.

A correction to the "Polish round" section above. Two of its lines described changes that 3680c3c did not contain. The Word quiz dedupe (F3) and the skipped-entries sentence in the load confirmation (F4) had been written as text replacements that did not match the formatted source, and I did not check them. Both are in 8323ad3. Every edit in this round was checked against its exact text before it was applied.

| Finding | Change in 8323ad3 | Test |
|---|---|---|
| R2-1 | `src/course/drills.ts` `wordChecks` dedupes by `${variant}\|${key}` (VOCAB key) instead of `${variant}\|${answer}`. | `words.test.ts` "the Word quiz keeps one item per review key...": the pool's length and set of `itemKey`s equal the distinct review keys of all course choose items, and at least one answer text maps to two keys. |
| R2-2 | `src/screens/Settings.tsx`: when `pending.skipped > 0`, the load confirmation adds "{n} entry in the file is / {n} entries in the file are left out, because this copy of Qalam has no such lesson or item, or the values are not valid." | `words.spec.ts` backup test: a file with one unknown lesson shows "become 2 finished parts and 1 review item" and "1 entry in the file is left out, ..."; Cancel closes it. |
| R2-3 | `src/core/backup.ts` `readProgress`: `best` is accepted as an integer from 0 to 10000 and stored as `Math.min(best, total)`, so best above total is clamped, not dropped. `recordPart` is unchanged. | `backup.test.ts`: `drag {best: 5, total: 4}` loads as `{best: 4, total: 4}`; the skipped count goes from 9 to 8 and the kept parts from 1 to 2. |

Checks: `npx tsc --noEmit` exit 0. `npx eslint .` exit 0. `npx prettier --check .` reports all files formatted. `npx vitest run`: 14 files, 112 tests passed. `npm run build` twice, `cmp`: identical, sha256 4ba0d6703826df8ef8d7a0f920610f8615bc3f4f636e238943a2a1f9795f08c7, source fingerprint c19e87f. That equals the committed dist. `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/words.spec.ts`: 6 passed (17.0 s, load average 3.7). The full `npm run check` was not run this round.

Not changed (IV&V suggested it; the PM's list did not include it): `recordPart` still keeps the old `best` when a part's `total` shrinks, so the device can still hold best above total. Loading a backup clamps it, and the screens show it as stored.
