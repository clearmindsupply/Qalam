# TO-29B report: listening items, Al-Kitaab Parts Two and Three

## STATUS

COMPLETE. All 88 Listen and answer items and all 114 Listen and write items in alkitaab2a.ts, alkitaab2b.ts, alkitaab3a.ts and alkitaab3b.ts are audited and listed with a disposition. The respond items now meet TO-29 rule B. No dictation mismatches were found. No model text changed.

Worktree `/home/claude/wt/TO-29B`, branch `wt/TO-29B` (from `feat/full-course` at 6dfe6df). Not pushed.

Commits:
- 8ddff42 content: Part Two listening items say what to answer and accept natural answers (TO-29B)
- db47279 content: Part Three listening items say what to answer and accept natural answers (TO-29B)
- e42bf63 content: say as whom in the Part Three translation item (TO-29B)
- 7496515 content: TO-29B fix round 1: full-sentence prompts, more natural answers, matching English

## FILES

- `src/course/alkitaab2a.ts`: 22 respond items. Prompts rewritten and variants added. Dropped الشقة مريحة and أفضل الأزرق, which their prompts ruled out, and removed the two consts that became unused.
- `src/course/alkitaab2b.ts`: 21 respond items. Prompts rewritten and variants added. Added the fatha to ماذا in two question audios.
- `src/course/alkitaab3a.ts`: 21 respond items. Prompts rewritten and variants added. Rewrote one question audio (ak3-l5, worries) so it asks what its answer answers.
- `src/course/alkitaab3b.ts`: 24 respond items. Prompts rewritten and variants added.
- `src/course/vocab-ak3b.ts`: added يكتبون (they write, ak3-l6 dialogue) and خسروا (they lost, ak3-l8 dialogue). Both are taught in their lesson, and neither key existed anywhere before (grep).
- `/home/claude/qalam/program-file/reports/TO-29B-audit.md`: the audit. It has 88 respond rows and 114 dictate rows with the required columns, plus the audio changes, the variant policy and the summary counts.
- This report.

No other file was edited. The scratch scripts (item dump, dictation check, table generator) are in /tmp/to29b, outside the repository.

## EVIDENCE

1. **Every respond item meets rule B, each listed with a disposition.** The audit table has 88 rows R01 to R88, each with a finding and a disposition: 87 prompts rewritten, 1 already clear, 76 answer sets changed. Accepted answers went from 120 to 279 after fix round 1. Each item has at most 8 answers, and each answer has at most 8 words. Every variant is built with `S(...)` from VOCAB keys. A script check over all accepted answers confirms that every key is in VOCAB and that each vowelled form has as many words as its text, with letters equal after the marks are stripped: 0 problems.
   I also checked against TO-29's work-in-progress `src/course/listening.test.ts`. I copied it, with TO-29's build.ts, types.ts and drills.ts, into a scratch copy of this branch and emptied its list of items awaiting TO-29B. Checks 1 to 5 then report 0 failures in these four files. That includes check 3 (hint, prompt, no em dash, instruction, names what the hint says, as whom) and check 4, over lesson items and over the items asMode makes.
2. **Every dictate item listed; every mismatch fixed.** The audit table has 114 dictate rows. Script `/tmp/to29b/check.ts` compares each item's audio, marks stripped, with its text word by word: 114 of 114 match, so no mismatches. I also read each item's English against its Arabic and found no issue.
3. **Every model `text` change listed with its reason.** There are none. The audit lists the 3 question audio changes with their reasons. Review history restarts for those 3 items, because the review key includes the audio.
4. **Every new written word passes course-writing.spec.** The new (mode, word) pairs, computed from MODULES at 6dfe6df and at the branch head (New words parts included), are six, all recall: نحن in Part Two; أنا, نحن, يستفيدون, يكتبون and خسروا in Part Three. (Round 1 of this report also listed اخترت, wrongly: recall|اخترت was already asked in Part Two at base, in a New words part. Corrected in fix round 1, IV&V F-4.) I ran `npm run build` and then `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/course-writing.spec.ts -g "Al-Kitaab Part T"`, which covers every word of both modules: 20 passed (9.1 min). After the run I restored the built dist/index.html with `git checkout`.
5. **tsc, eslint, prettier, vitest green.**
   - `npx tsc --noEmit -p .`: OK
   - `npx eslint src --max-warnings 0`: OK
   - `npx prettier --check src`: all files formatted
   - `npx vitest run`: 29 files, 284 tests passed. This includes course.test.ts: vowelling, the joining vowel before the article, and a vowelled form for every written word.

SOURCES: no URLs were consulted. Arabic was checked from general knowledge of Modern Standard Arabic and against the course's own VOCAB and dialogue lines. No book text, book word list, or third-party copy of either was open while writing.

## LIMITS

- **Hints.** The hints for these items come from TO-29's build.ts change (`hint: model.en`, branch wt/TO-29), which is not on this branch. Following the order, I passed no hints. Every model's English is non-empty and shares a content word with its prompt.
- **TO-29's waiting list.** TO-29's work-in-progress test lists 12 of my items as awaiting TO-29B. All 12 now pass, so its guard test, "the list ... names only items that still fail", will fail after merge until the list is deleted. The test's own comment says to delete it at integration.
- **Variant policy.** These are judgment calls, all recorded in the audit:
  - Not added: replies that drop an echoed phrase of the question, such as وصلت متأخرا اليوم without إلى السوق.
  - Not added: forms the lesson has not taught, such as عيد سعيد, بدؤوا and a plural passive of يختار. (في يونيو without شهر was on this list in round 1; fix round 1 adds it.)
  - Not added: لا before a verb-first form, because it reads as a negation.
  - Short answers are not accepted where the lesson's grammar point is the sentence itself (قد, يقال, بدأ + present). Those prompts say "in a full sentence".
  - A reviewer may want more or fewer forms. Each added form is listed per item.
- **Prefix answers.** Some accepted answers are prefixes of longer ones, for example لم يرد and لم يرد صديقي, or لا فرق and the full sentence. In build 4 the item finishes on the shorter answer. TO-30's Done (AF-6) is the intended handling.
- **Recall drills.** `asMode(..., 'recall')` keeps an item's answers (R-44 F3). A recall drill made from a respond item, such as "Write in Arabic: “I was born in Amman.”", therefore also accepts the short and pronoun variants. This already happened for items that had variants before this work, and drills.ts belongs to TO-29.
- Kept as is: question audios that vowel a final subjunctive before the pause, such as تَشْتَرِيَ؟. This is correct, and changing it would reset review history.

## Fix round 1

IV&V round 1 (`program-file/verification/TO-29B-ivv.md`) returned FAIL with one MAJOR and three MINOR findings. All four are fixed in commit 7496515. Only the four lesson files changed. The audit's summary, its new "Fix round 1" section and the changed rows (R13, R19, R37, R38, R41, R42, R49, R53, R58, R65, R72, R74, R75, R85) are updated.

- **F-1 (MAJOR): prompts that accept no short answer.**
  - Nine yes or no items accept no bare نعم or لا, so their prompts now say "in a full sentence": R19, R37, R38, R49, R53, R58, R65, R72 and R74.
  - R75 (مَاذا يَعْمَلُ أَخُوكِ؟) now accepts the short answer مبرمج.
  - All 88 prompts now follow the rule. 33 say "in a full sentence"; every other prompt accepts a short reply.
- **F-2 (MINOR): natural answers that were missing.**
  - R13 now accepts العرس في يونيو and في يونيو. يونيو is a lesson word, and the dialogue uses it without شهر. The audit's earlier reason for leaving these out is withdrawn.
  - R41 now accepts the full sentences with في: تنتهي المحاضرات في الساعة الرابعة, المحاضرات تنتهي في الساعة الرابعة and تنتهي في الساعة الرابعة.
  - R85 now accepts تنتشر الطاقة الشمسية بسرعة, الطاقة الشمسية تنتشر بسرعة and تنتشر بسرعة. The absolute object is taught here but not required.
- **F-3 (MINOR): English of hints and variants.**
  - R42's model English, which is the Hint, now reads "The master's program is taught in Arabic." The prompt now says "the master's program" too. The model text is unchanged.
  - The same-meaning variants of R41 and R42 now carry the model's English, so recall drills keep them (R-70).
  - I scanned all 88 items for variants with the model's meaning but different English and found no others.
- **F-4 (MINOR): new written words.** EVIDENCE 4 now lists the six correct pairs. اخترت was not new.
- **TO-29 final checks.** I copied TO-29's final files (branch wt/TO-29, commit a160a75) into a scratch copy of this branch: `listening.test.ts`, `build.ts`, `types.ts`, `drills.ts`, plus its content and test files, so the copy matches the merged state. The scratch copy was not committed. With `AWAITING_TO_29B` emptied:
  - `npx tsc --noEmit -p .`: OK
  - `npx vitest run src/course/listening.test.ts`: 13 of 13 passed, all six checks included, over lesson items and over the items asMode makes.
  - `npx vitest run`, all unit tests: 30 files, 299 tests passed.
- **Checks on the branch.**
  - `npx tsc --noEmit -p .`: OK
  - `npx eslint src --max-warnings 0`: OK
  - `npx prettier --check src`: all formatted
  - `npx vitest run`: 29 files, 284 tests
  - The item script finds 0 key, word-count or letter problems over all accepted answers. Model text: 0 changes. Audio: no change in this round.
  - This round adds no new written word (MODULES diff, base against head: the same six pairs).
  - I ran `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/course-writing.spec.ts` for the four lessons this round touched (Part Two: An invitation to a wedding, University today; Part Three: A smaller world, A greener future): 4 passed. I then restored the built dist/index.html.
- **Still to do at integration.** TO-29's final `listening.test.ts` still lists 12 of my items in `AWAITING_TO_29B`. All 12 now pass, so its guard test fails until that list is deleted, as its own comment says.

## NOT DONE

- `dist/index.html` was not rebuilt or committed, and there is no CHANGELOG entry. The order limits edits to the four lesson files and four vocab files, and TO-29 changes the build in parallel. Both belong at integration. Suggested CHANGELOG line under Unreleased: "Listen and answer in Al-Kitaab Parts Two and Three says what to write and accepts more natural answers (with or without the pronoun, yes or no, short answers)."
- Nothing pushed, no PR opened, no agents dispatched.
