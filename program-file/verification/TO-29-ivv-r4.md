VERDICT: PASS WITH FINDINGS | TO-29 v1 (with R-70, R-74) | round 4 | confidence: high

Deliverable: worktree /home/claude/wt/TO-29, branch wt/TO-29, head c0d63d8. The fix commits a066db7 and c0d63d8 sit on a0c2110 and touch alkitaab1.ts, module1.ts and dist. Read against verification/TO-29-ivv-r3.md, R-74, the report's "Fix round 3" and audit v4 rules 3 and 4 (claims). Scope: F-1r2, F-5 and everything the two commits touched. IV&V did not modify the worktree or any branch: `git status --porcelain` empty and head c0d63d8 before and after. The scratch merge was made in a separate clone, /tmp/ivv29r4/merge (`git merge --no-commit --no-ff 7496515` on a detached c0d63d8), and never committed.

Summary: F-1r2 and F-5 are fixed. The seat applied one short-answer rule to all 73 items, and the data bears it out. Every one of the 52 items whose prompt does not ask for a full sentence accepts a short answer, and each of the 21 that still ask for one does so for a reason a teacher would give. All 31 added answers are correct, natural, and agree with the addressee. The new written word سعيد is taught (Alif Baa) and passes the scorer spec. The two لا exclusions are right, and no accepted answer puts لا before an indefinite word. All gates pass: tsc, eslint, prettier, course-writing.spec 18 of 18 for both changed modules, dist byte-identical, 299 of 299 on the scratch merge. One MINOR: a miscount in the audit's header.

| Item | Result | Evidence |
|------|--------|----------|
| AC 1 (rule B) | MET | Data diff a0c2110 to c0d63d8: exactly 15 items change. 10 prompts lose "in a full sentence", 5 keep their prompt, 31 answers are added, none removed, no audio changed. Short-answer check over all 73: each of the 52 items without "in a full sentence" accepts a short answer (listed in CHECKS RUN). The pronoun, yes/no and greeting closure from rounds 2 and 3 is unchanged. |
| AC 2 | MET | Audit v4: all 73 Listen and answer rows match the course at c0d63d8 cell for cell, "(also in drills)" marks included. The appendix has 154 rows: A 70, B 5, C 3, D 23, E 6, F 47, as the report says. The R-74 note counts 13 early-end items, 7 new, and IV&V's scan finds the same 13. |
| AC 3 | MET | Engine unchanged. drillPool over 'all' and every module: 0 dictations with answers, 0 Hints, every kept answer says the item's English (177). None of the 31 new answers says its model's English, so R-70 keeps all of them out of drills, as the report says. |
| AC 4 (with R-74) | MET | wt/TO-29 alone: `npx vitest run` gives 1 failed and 298 passed. The failure is listening check 3, only on TO-29B's 12 items (ak2-l5, ak2-l8 x3, ak2-l9, ak3-l3, ak3-l4, ak3-l7, ak3-l8, ak3-l9 x2, ak3-l10), with 0 ab, m1 or ak1 items. Scratch merge with wt/TO-29B at 7496515 (clean, no shared file): `npx tsc --noEmit` exit 0, `npx eslint src` exit 0, `npx prettier --check src` clean, `npx vitest run` 30 files, 299 passed. listening.test.ts is unchanged since round 2, where all 14 broken copies failed on the merge. |
| AC 5 | MET | Written triples against base: one new triple, ak1 recall سعيد (as the report says), none dropped. `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/course-writing.spec.ts -g "First conversations\|Al-Kitaab Part One"`: 18 passed (3.3m), exit 0. That covers all 11 changed lessons (Names, What's this?, Who you are, On my own, My father's family, The oldest and the youngest, My day, Where the family lives, Friends with سعيد, A big decision, Why I stayed). |
| AC 6 | MET | Unchanged (R-50 back map still changes only خبز, شاي, سرير). |
| AC 7 | MET | Worktree: `npx tsc --noEmit` exit 0; `npx eslint .` exit 0; `npx prettier --check .` clean. dist: `npm run build` of `git archive c0d63d8` gives sha256 2fbbb8911ce5bac7bc98429130496b61e121e47dfad5ac7d55f55456eff94ba7, and `cmp` matches the worktree file and `git show c0d63d8:dist/index.html`. |
| F-1r2 | FIXED | ak1-c1 listen accepts أمريكي; ak1-c11 listen accepts خجول قليلا and نعم خجول قليلا. The class C rule was rewritten as audit rule 3; class C now holds 3 rows, all correctly refused: وحدي for "Who cleans the house?", and أكبر إخوتي and نعم أكبر إخوتي in a full-sentence item. |
| F-5 | FIXED | Report, Fix round 2, ak1-c6 now reads: its English is not the model's, so R-70 leaves it out of drills. |

FINDINGS

- [MINOR] F-6. The audit v4 header says the fifteen changed items split "six gained ... and nine dropped an 'in a full sentence'". The data shows 5 and 10. The prompt changes in ak1-c1 together, ak1-c2, ak1-c3, ak1-c7, ak1-c9 together, ak1-c10 together, ak1-c11 together, ak1-c12 listen, ak1-c12 together and ak1-c13 together; it stays the same in m1-l2, m1-l5 x2, ak1-c1 listen and ak1-c11 listen. Commit a066db7 says "Ten prompts". Fix: "five ... and ten" in the audit header.

Arabic review (as an Arabic teacher), every item the commits changed
- m1-l2 listen: طالب; نعم طالب. Masculine for a man. A bare noun after نعم is plain but correct.
- m1-l5 listen, Is this a book?: كتاب; نعم كتاب. Is this a pen?: كتاب ("A book."). Correct and natural.
- ak1-c1 listen: أمريكي, the word the prompt names. ak1-c1 together: طالبة; نعم طالبة, feminine for Mona. The prompt is now "Answer as Mona, yes: you are a student.", the order's own example.
- ak1-c2 listen: وحدي; لا وحدي; أنا وحدي; لا أنا وحدي. All natural ways to say "(No,) alone / on my own". لا before the definite وحدي reads as "No, ...", and the excluded لا أسكن وحدي stays out.
- ak1-c3 listen, married: متزوج; نعم متزوج. Masculine, agreeing with خال.
- ak1-c7 listen: كل يوم; نعم كل يوم. Natural.
- ak1-c9 together: الدرس الثاني; لا الدرس الثاني; الثاني; لا الثاني. Masculine ordinal agreeing with الدرس. The ordinal survives in the short answer.
- ak1-c10 together: أحسن; نعم أحسن. The comparative survives.
- ak1-c11 listen: خجول قليلا; نعم خجول قليلا. Natural.
- ak1-c11 together: سعيد; أنا سعيد; سعيد أحيانا; أنا سعيد أحيانا. Masculine for "(to a man)", and the new prompt "Answer as a man: you feel happy sometimes." says so. سعيد is taught in Alif Baa (alifbaa.ts:232, :242) and has its VOCAB entry; no entry was added.
- ak1-c12 listen: مبروك alone, a natural first reply to "I got a scholarship!". It starts the model, so this item ends early until Done (R-74, counted in the audit's 13).
- ak1-c12 together: صعب. Masculine, agreeing with القرار.
- ak1-c13 together: أن أبقى هنا ("To stay here."). An elliptical أنْ clause answering مَاذا قَرَّرْت؟, grammatical and natural in speech, and it keeps أن with the subjunctive.
- Every English is accurate; vowelled forms are the course's key-built forms (0 sukun junctions); prompts are sentence case with no em dash.

The two لا exclusions, judged
- لا كتاب (m1-l5, "Is this a pen?") and لا صعب (ak1-c12 together, "Is the decision easy?"): excluding both is right. On the pad, with no comma, لا before an indefinite word reads as the لا of absolute negation ("there is no book", "nothing is hard", as in لا مستحيل), not as "No, a book." This is the same reason round 1 accepted for removing لا أسكن وحدي. IV&V's scan of every accepted answer that starts with لا finds the rule held throughout. لا is followed only by a verb negator (لا, لم, لن, ما), a pronoun or demonstrative, a preposition (من), or a definite word (وحدي, الدرس الثاني, الثاني, القرار, عائلة أمي).

The 21 kept full-sentence items, judged
- All 21 are justified under the order, which lets a prompt ask for a full sentence and then refuse the short answer. In each, the short answer would drop the lesson's target:
  - ab-u9 and ab-u10: sentence-writing units with no new letters.
  - m1-l3, ak1-c4, ak1-c4 together, ak1-c5 x2: only a bare لا or نعم is shorter.
  - ak1-c8 x3: the past verb.
  - ak1-c10 x3: أن with a verb; the comparative with من.
  - ak1-c11: قال.
  - ak1-c12 x2: the future; لن.
  - ak1-c13 x3: لم, إنّ, أنّ.
  - ak1-c3 (idafa) and ak1-c7 (superlative).
- Observation, not a finding: two stated reasons are looser than the items. ak1-c3 also accepts هي صغيرة, which has no idafa. ak1-c10's house item also accepts أفضل البيت, which has no أن with a verb. Both are still full sentences, so the prompt's requirement holds, and refusing صغيرة and البيت is consistent with it.

CHECKS RUN
- `git log a0c2110..c0d63d8`: two commits, `content:` with the trailer lines. `git diff --stat`: dist/index.html, alkitaab1.ts (+57, -40), module1.ts (+16, -2).
- `npm run build` of `git archive c0d63d8` in /tmp/ivv29r4/build; `cmp` with the worktree's and the committed dist: identical.
- Worktree: tsc, eslint, prettier, vitest (the 1 expected failure, listed above), course-writing.spec 18 of 18.
- Scratch merge: tsc, eslint src, prettier src, vitest 30 files and 299 tests.
- Course dumps at a0c2110 and c0d63d8: 15-item diff; audit v4 cross-check (73 of 73 rows); appendix parse (154 rows, class counts); full-sentence list (21) and short answers for the other 52 (every one accepts a phrase or bare predicate: تعبان, بخير, وعليكم السلام, ليلى, نعم/طالب, قليلا, من أمريكا, من الإسكندرية, كتاب, باب, أمريكي, في واشنطن, العربية, طالبة, وحدي, في بنك, أنا وحدي, أستاذة, مهندس, متزوج, في كاليفورنيا, الشاي, الحمص مع الخبز, سامي, بارد, ثلاثون, خمس وعشرون, القراءة, معيد, لأني أحب السفر, أختان, كل يوم, غدا, الاقتصاد, الساعة السادسة, مساء, الساعة السابعة, الثاني, أحسن, the student phrase, قليلا, سعيد, مبروك, صعب, أن أبقى هنا); لا-led answer scan; early-end scan (13); written triples; junction scan; drill scopes and R-50.

LIMITS
- Audio was judged from the vowelled text, without an Edge voice. The two commits change no audio.
- The broken copies were not rerun, because listening.test.ts and the engine are unchanged since round 2, when all 14 failed on the merge.
- TO-29B's content was not reviewed. The merge was used only to run the suite.
- The early-end behaviour of the 13 R-74 items (now including مبروك) depends on TO-30's Done, which IV&V has not seen; R-74 makes Done a condition of shipping this content.
