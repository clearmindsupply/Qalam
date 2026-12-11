# TO-29 report: listening items, part A                                  v4 (fix round 3)

Worktree /home/claude/wt/TO-29, branch wt/TO-29 (from feat/full-course at 6dfe6df). Commits a160a75 (source and tests) and ed33719 (CHANGELOG and rebuilt dist); fix round 1: 297c982 (source and test) and cae7cec (CHANGELOG and rebuilt dist); fix round 2: a0c2110 (source and rebuilt dist); fix round 3: a066db7 and c0d63d8 (source and rebuilt dist). Not pushed.

## STATUS

COMPLETE after fix round 3. IV&V round 3's F-1r2 and F-5 are fixed: one short-answer rule now holds over all 73 items (see "Fix round 3"). IV&V round 2's F-1r is fixed, and the seat's own gloss-free scan is done (see "Fix round 2"). Fix round 1 status: IV&V round 1 findings are resolved: F-1 and F-3 are fixed, F-2 stands under R-74, and F-4 removed the exemption. On wt/TO-29 alone, one vitest test (listening check 3) fails on TO-29B's 12 items until wt/TO-29B merges. On a scratch merge, every test passes. See "Fix round 1" below.

## FILES

Shared (section A, and R-70):
- src/exercises/types.ts: `hint?: string` on WriteExercise, with the ordered doc comment; `en?: string` on each `answers` entry (R-70).
- src/course/build.ts: respond() sets `hint: model.en`, takes an optional fourth `opts?: { hint?: string }`, and sets each other answer's `en`. Every existing call compiles unchanged.
- src/course/drills.ts: asMode drops `hint` in every mode. Dictation drops `answers`. Trace, copy and recall keep only answers whose `en` equals the item's `en` (R-70). writablesOf now gives a word back every form whose New words recall accepts it, once both are in scope (R-50).
- src/course/words.ts: recallOf sets each other answer's `en` (its VOCAB English, the same as the word's). Without it R-70 would drop the R-44 F3 answers (فطور and الفطور) from drills.
- src/course/listening.test.ts (new): checks 1 to 6, run over every lesson item and every item asMode makes, with a broken copy for each check.
- src/course/drills.test.ts, src/course/words.test.ts: updated for dictation without answers and for the `en` on answers. Added the R-50 and R-70 tests.

Content (sections B and C):
- src/course/alifbaa.ts: 3 Listen and answer items.
- src/course/module1.ts: 17 items.
- src/course/alkitaab1.ts: 53 items. ak1-c2 drops one wrong answer; ak1-c13 together gets a new question audio.
- letters.ts, vocab.ts, vocab-ak1a.ts, vocab-ak1b.ts: audited. No change was needed. No word was added, because every variant uses words already taught at its lesson.
- CHANGELOG.md (Unreleased: Changed, Fixed) and dist/index.html, rebuilt.

Reports: /home/claude/qalam/program-file/reports/TO-29-audit.md (1,413 table rows: every listening item in my files and every words.ts item in TO-29B's lessons) and this file.

## EVIDENCE

1. Every Listen and answer item in my files meets rule B. All 73 are in the audit table, each marked "fixed", with prompt before and after, Hint, answers before and after, and finding. The question audio was read for each one. In listening.test.ts, check 3 runs on all of them: `npx vitest run src/course/listening.test.ts` passes.
2. Every Listen and write item and every other listening item in my files is in the table: 161 dictations, 412 New words recalls that play their word, 107 heard checks, plus 635 words.ts items in TO-29B's lessons. Checks 1, 2 and 5 found no mismatch. The one Q and A mismatch, ak1-c13 "Why did you stay here?" answered with "I decided to stay here.", is fixed by a new question audio.
3. types.ts, build.ts and drills.ts are as A and R-70 say. `npx tsc --noEmit -p .` is clean with every existing respond() call unchanged. today.ts (penItems) and keep.ts (modeFor) ask only through asMode('recall' or 'dictation'), and Review's due items come through drillPool, so they are covered.
4. listening.test.ts checks 1 to 6 pass over the whole course. The only exception is the 12 Part Two and Three items in AWAITING_TO_29B, all on check 3, named in the audit report. A block of six tests ("each listening check fails on a broken copy") breaks real items and expects each check to fail:
   - (1) audio swapped for another sentence, a vowel changed, the joining vowel wrong, a letter's name swapped, and a dictation made from a respond item playing the question;
   - (2) dictation with the respond item's answers, as asMode did before;
   - (3) no hint, empty prompt, em dash, "Write your answer.", "Answer.", ALL CAPS, the build 4 prompt "Answer: you don't." for ak1-c4, and "as Mona" removed from a question put to a woman;
   - (4) an unknown key, an unknown word, a vowelled form one word short, and no vowelled form;
   - (5) the right option made to play another word, and the wrong key;
   - (6) a recall, trace or copy item given the respond item's short answers, and its answers with no English.
5. Every new written word passes the scorer test. Run: `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/course-writing.spec.ts`. Result: 50 passed (18.4 min). No new word appears: the module|mode|word pairs written before and after are identical (an empty diff). The spec ran on the build before R-70's change, which only added English labels. The pairs diff after R-70 is also empty.
6. Bread, tea and bed accept both forms in Write from memory, Today and Keep writing once both forms are taught (drills.test.ts "bread, tea and bed accept both their forms once both are taught (R-50)"). Alif Baa units 4 and 5 keep one form in the lesson: الخبز, الشاي and الفراش use the lām, which is not taught until unit 7 (R-30, the letters test).
7. Results:
   - `npx tsc --noEmit -p .`: clean.
   - `npm run lint`: clean.
   - `npm run format:check`: clean.
   - `npx vitest run`: 30 files, 299 tests passed.
   - course-writing.spec: 50 passed.
   - `npm run build`: dist/index.html is reproducible (sha256 f6d9f90a… on two builds).

## SOURCES

No URLs were consulted. Every word comes from the course's own VOCAB and lessons.

No book text, book word list, or third-party copy of either was open while writing.

## LIMITS

- Check 3 is mechanical. It needs an instruction word, a content word shared with the Hint, sentence case and no em dash, and "as" where the question is put to a woman or the answer is marked as a man's or a woman's words. It cannot judge meaning. My own files were judged item by item, as the audit table shows.
- Until TO-30's Done lands, an item ends at the first complete accepted answer (kept under R-74). In 12 of my items the model starts with a shorter accepted answer, so a learner writing the model is stopped after its first words and marked right. 6 of those 12 are new (see the audit note).
- A Listen and answer prompt now asks for a full sentence on most yes or no items, where a bare نعم or لا would practise no writing. Bare yes or no is kept only where it was already accepted (m1-l2, m1-l5). As a result, ak1-c1 together reads "Answer as Mona, yes, in a full sentence: you are a student.", which is the order's example with "in a full sentence" added.
- ak1-c13 together's new audio changes that item's review key. A build 4 review entry for it is no longer found.
- (Superseded in fix round 1, F-3: m1-l4 and m1-l5 now play مِنْ أَيْنَ أَنْتَ؟, and their two review keys change.)

## NOT DONE

- TO-29B's four files: not touched. The AWAITING_TO_29B list is removed in fix round 1 (R-74), so wt/TO-29 needs wt/TO-29B merged for listening check 3 to pass.
- The Hint button and Done (TO-30): out of scope, no UI change.
- Surface sync: not done from this seat, which does not push.

## Fix round 1

IV&V round 1 (verification/TO-29-ivv.md) failed AC 1 on F-1 and raised three MINOR findings. Rulings: R-74 (F-2 and F-4).

- F-1, fixed. I added 14 natural answers in 9 items, each built with S(...) from existing keys, with its English set per R-70. Answers that say the model's English are kept in drills; the rest are not.
  - m1-l3 هَلْ تَفْهَمُ العَرَبِيَّة؟: أنا أفهم العربية قليلا, نعم أنا أفهم قليلا, نعم أنا أفهم العربية قليلا
  - m1-l3 هَلْ تَفْهَم؟: لا أنا لا أفهم
  - m1-l4 together: أنا أتكلم قليلا, نعم أنا أتكلم قليلا, نعم أنا أتكلم العربية قليلا
  - ak1-c6: أنا أحب القراءة في وقت الفراغ
  - ak1-c9: أنا أعود الساعة السابعة
  - ak1-c10: أنا أريد أن أزور عائلتي في الصيف, and أنا أفضل البيت
  - ak1-c11 together: أنا أشعر بالسعادة. Its prompt now reads "Answer in a full sentence: you feel happy sometimes.", which keeps the chapter's أشعر بـ, so no short answer is accepted.
  - ak1-c12: أنا سوف أسافر إلى مصر, and أنا سأسافر إلى مصر السنة القادمة

  The CHANGELOG claim "with or without أنا" now holds. The 9 audit rows are updated.
- F-2: stands under R-74. Answers that begin a longer accepted answer stay. The content ships only with TO-30's Done, in the same test build. The audit note is relabelled R-74 and still counts 12 items, 6 of them new.
- F-3, fixed. m1-l4 Listen and write and m1-l5 All together now play `{ voc: 'مِنْ أَيْنَ أَنْتَ؟', en: 'Where are you from? (to a man)' }` (module1.ts `whereFromQ`): أَيْنَ with its fatha, and a question mark, as ak1-c1 plays it. The review keys of these two items change. The audit's review-key section now lists three changed question audios. The dictation, copy and recall items that write the sentence keep the key-built form, like every key-built sentence. The CHANGELOG Fixed line notes the change.
- F-4: done as R-74 rules. AWAITING_TO_29B and its filter are removed, so checks 1 to 6 hold every lesson.
  - On wt/TO-29 alone: `npx vitest run` gives 29 files passed and 1 failed (298 tests passed, 1 failed). The one failure is listening check 3, on exactly TO-29B's 12 items, which TO-29B fixed in 7496515. It fails until wt/TO-29B merges.
  - Scratch merge, not committed: `git archive` of this branch's tree into /tmp/to29-merge, then `git diff 6dfe6df wt/TO-29B -- src` applied on top. The patch applied cleanly; TO-29B touches only its four lesson files and vocab-ak3b.ts.
  - On the scratch merge: `npx tsc --noEmit -p .` is clean; `npx prettier --check src` is clean; `npx vitest run` gives 30 files and 299 tests passed; listening.test.ts passes all 13 tests (checks 1 to 6 and the six broken copies).

Checks after the fix, on wt/TO-29 at cae7cec:
- `npx tsc --noEmit -p .`: clean.
- `npm run lint`: clean.
- `npm run format:check`: clean.
- `npx vitest run`: as above, with the one expected failure on this branch alone.
- No new written word: the module|mode|word triples are identical before and after the fix.
- `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/course-writing.spec.ts -g` over the 8 changed lessons (First conversations: Do you speak Arabic?, Where are you from?, What's this?; Al-Kitaab Part One: Free time, My day, Where the family lives, Friends, A big decision): 8 passed (2.5 min).
- `npm run build` twice: dist/index.html sha256 bf38403f… both times, the same as the committed file.

The audit report is regenerated from the course at the new head as v2, with all 1,413 rows.

## Fix round 2

IV&V round 2 (verification/TO-29-ivv-r2.md) closed F-2, F-3 and F-4 and found F-1r: 8 natural answers still refused in 3 items.

- F-1r, fixed. All 8 answers are accepted, each with its English per R-70.
  - m1-l2 together: greetFine now maps every FINE answer after the greeting (8 forms, was 4). That adds مرحبا الحمد لله, مرحبا الحمد لله بخير, مرحبا أنا بخير الحمد لله and مرحبا أنا بخير شكرا.
  - m1-l3 together: the same map after وعليكم السلام adds وعليكم السلام الحمد لله, وعليكم السلام الحمد لله بخير and وعليكم السلام أنا بخير شكرا. helloFine is no longer listed twice.
  - ak1-c6: أنا أدرس العربية لأني أحب السفر. Its English ("I study Arabic because I like travel.") is not the model's ("Because I like travel."), so R-70 leaves it out of drills, as the audit row shows. (Corrected in fix round 3, F-5.)
- The seat's own scan. /tmp/to29/scan.py ran over all 73 items without reading any gloss. For every accepted answer it tries:
  - أنا added or dropped;
  - every core answer crossed with every lead-word combination the item uses (وعليكم السلام, مرحبا, نعم, لا, عفوا), and the core alone;
  - for an answer with لأني, the reason clause alone.

  After the 8 IV&V answers it found 146 candidates, each judged by hand. Three were natural and are now accepted, each with أنا before a fronted time phrase:
  - ak1-c6: أنا في وقت الفراغ أحب القراءة
  - ak1-c11 together: أنا أحيانا أشعر بالسعادة
  - ak1-c12: أنا السنة القادمة سأسافر إلى مصر

  The other 143 are not accepted. Every one is listed in the audit appendix with its class:

  | Class | Count | Why not accepted |
  |---|---|---|
  | A | 59 | أنا before a word that is not a verb, which makes a different or broken sentence (أنا في واشنطن, أنا الشاي) |
  | B | 5 | أنا اسمي, أنا عندي, أنا تخصصي: colloquial topic and comment, not required, as IV&V ruled for أنا عندي |
  | C | 10 | The subject of a nominal sentence dropped (نعم طالب, أكبر إخوتي), or وحدي alone |
  | D | 21 | The negation lost or reversed, or لا put straight before a present verb (لا أسكن وحدي, لا أعتقد ...) |
  | E | 6 | Yes or no doubled |
  | F | 42 | أنا before a sentence about someone else (أنا هو مهندس, أنا قالت شكرا): wrong person |
- Audit v3: the 6 changed rows (m1-l2 together, m1-l3 together, ak1-c6 twice, ak1-c11 together, ak1-c12) are updated. Rule 2's closure sentence now states what was closed and points to the appendix.
- CHANGELOG: unchanged. Its "with or without أنا" claim now holds.

Checks after fix round 2, on wt/TO-29 at a0c2110:
- `npx tsc --noEmit -p .`: clean.
- `npx eslint src --max-warnings 0`: clean.
- `npx prettier --check src`: clean.
- `npx vitest run`: 29 files passed and 1 failed (298 tests passed, 1 failed). The one failure is listening check 3 on TO-29B's 12 items only (ak2-l5, ak2-l8 ×3, ak2-l9, ak3-l3, ak3-l4, ak3-l7, ak3-l8, ak3-l9 ×2, ak3-l10), as R-74 expects on this branch alone.
- No new written word: the module|mode|word triples are identical to round 1 and to base.
- course-writing.spec over the 5 changed lessons (First conversations: Names, Do you speak Arabic?; Al-Kitaab Part One: Free time, Friends, A big decision): 5 passed.
- `npm run build` twice: dist/index.html sha256 ab7e273f… both times, the same as the committed file.

Scratch merge: this branch's tree with `git diff 6dfe6df wt/TO-29B -- src` (7496515) applied in /tmp/to29-merge, not committed.
- tsc: clean.
- eslint src: clean.
- prettier src: clean.
- `npx vitest run`: 30 files, 299 tests passed. listening.test.ts passed 13 of 13.

## Fix round 3

IV&V round 3 (verification/TO-29-ivv-r3.md) closed F-1r and found F-1r2 (MAJOR) and F-5 (MINOR).

F-1r2, fixed with one rule over all 73 items, the coordinator's:
- Where the prompt does not say "in a full sentence", the bare predicate or the asked-for phrase alone is accepted, with and without نعم or لا where the question is yes or no, agreeing with the addressee.
- Where an earlier round had added "in a full sentence" and the short answer is natural, the phrase is dropped and the short answer accepted, unless the lesson's point is the full sentence.

Every item checked; 15 changed:

| Item | Prompt | Added answers |
|---|---|---|
| m1-l2 listen, Are you a student? | unchanged | طالب; نعم طالب |
| m1-l5 listen, Is this a book? | unchanged | كتاب; نعم كتاب |
| m1-l5 listen, Is this a pen? | unchanged | كتاب (not لا كتاب, which reads "there is no book") |
| ak1-c1 listen, Where are you from? | unchanged | أمريكي |
| ak1-c1 together, Are you a student? | "Answer as Mona, yes: you are a student." (the order's example) | طالبة; نعم طالبة |
| ak1-c2 listen, Do you live with your family? | "Answer no: you live alone." | وحدي; لا وحدي; أنا وحدي; لا أنا وحدي |
| ak1-c3 listen, Is your mother's brother married? | "Answer yes: your mother's brother is married." | متزوج; نعم متزوج |
| ak1-c7 listen, Do you study every day? | "Answer yes: you study every day." | كل يوم; نعم كل يوم |
| ak1-c9 together, Is this the first lesson? | "Answer no: this is the second lesson." | الدرس الثاني; لا الدرس الثاني; الثاني; لا الثاني |
| ak1-c10 together, Is this better? | "Answer yes: this is better." | أحسن; نعم أحسن |
| ak1-c11 listen, Are you shy? | unchanged | خجول قليلا; نعم خجول قليلا |
| ak1-c11 together, How do you feel? | "Answer as a man: you feel happy sometimes." | سعيد أحيانا; أنا سعيد أحيانا; سعيد; أنا سعيد |
| ak1-c12 listen, I got a scholarship! | "Say congratulations, and that this is a big opportunity." | مبروك |
| ak1-c12 together, Is the decision easy? | "Answer no: the decision is hard." | صعب (not لا صعب, which reads "there is nothing hard") |
| ak1-c13 together, What did you decide? | "Answer that you decided to stay here." | أن أبقى هنا |

Notes on the changes:
- Every added answer is built with S(...) from existing keys. None says its model's English, so R-70 keeps all of them out of drills.
- ak1-c2's أنا وحدي forms came from the rescan after the short answers were in.
- لا before an indefinite word is now excluded, like لا before a present verb. Audit rule 4 says so, and a comment in the source marks each case.

Items that still ask for a full sentence (21), because the lesson's point is that sentence:
- ab-u9 and ab-u10: the units' goals are full and longer sentences.
- m1-l3: لا أفهم.
- ak1-c3: the idafa عائلة أمي.
- ak1-c4 and ak1-c5: the present with لا, where nothing shorter than a bare نعم or لا exists.
- ak1-c7: the superlative; the natural short reply أكبرهم is not taught.
- ak1-c8: the past tense (3 items).
- ak1-c10: أن with a verb and the comparative with من (3 items).
- ak1-c11: قال.
- ak1-c12: the future and لن (2 items).
- ak1-c13: لم, إنّ and أنّ (3 items).

Class C after the change. Of round 2's 10 class C rejections, 7 are now accepted. Three stand:
- وحدي alone, in ak1-c2 "Who cleans the house?": it does not answer "who".
- أكبر إخوتي and نعم أكبر إخوتي, in ak1-c7: a full-sentence item, as above.

The appendix is the rescan at the new head: 154 candidates, A 70, B 5, C 3, D 23, E 6, F 47. Each was judged by hand, and the class texts are corrected.

F-5, fixed. The "Fix round 2" sentence about ak1-c6 now says R-70 keeps that answer out of drills.

R-74: مبروك starts the ak1-c12 model, so that item now ends early until Done lands. Early-end items: 13, of which 7 are new. The audit note is updated.

Checks after fix round 3, at c0d63d8:
- `npx tsc --noEmit -p .`, `npx eslint src --max-warnings 0` and `npx prettier --check src`: all clean.
- `npx vitest run`: 29 files passed and 1 failed (298 tests passed, 1 failed). The failure is listening check 3, on TO-29B's 12 items only, with no ab, m1 or ak1 item failing (R-74, this branch alone).
- Written words: one new triple, Al-Kitaab Part One|recall|سعيد.
- course-writing.spec, `-g "First conversations|Al-Kitaab Part One"`: 18 passed (4.0 min), covering سعيد and every changed lesson. After the last change, "Al-Kitaab Part One: On my own" passed again: 1 passed.
- Scratch merge with wt/TO-29B (7496515) in /tmp/to29-merge, not committed: tsc, eslint src and prettier src clean; vitest 30 files and 299 tests passed.
- `npm run build` twice: dist/index.html sha256 2fbbb891… both times, the same as the committed file.

Audit v4: 15 rows updated, rule 3 rewritten as the one short-answer rule, rule 4 extended to لا before an indefinite word, the R-74 note now counts 13, and the appendix is regenerated.

