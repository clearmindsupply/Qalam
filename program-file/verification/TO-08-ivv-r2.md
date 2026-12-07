VERDICT: PASS | TO-08 | round 2 | confidence: high

Deliverable: worktree /home/claude/wt/TO-08, branch wt/TO-08, HEAD e09ba7f (fix round commits b963083 content and e09ba7f dist, on top of round 1 HEAD 189e221). Seat report: reports/TO-08-report.md, section "Fix round 1". Scope per the PM: the round 1 findings, everything the fix touched, a fresh grep of chapters 6 to 13 for a demonstrative plus a definite noun translated "This is", vitest, the M2 tie, and the dist rebuild. Rulings: R-25 (titleAr stays the lesson-number label) settles round 1 MINOR 7. AC 5's time limit is handled by TO-15 under R-22. IV&V did not modify the worktree: after all checks `git status --porcelain --ignored` shows only the pre-existing untracked node_modules symlink, and HEAD and the dist hash are unchanged.

Summary: both MAJOR findings and all nine MINOR findings are closed: eight fixed in b963083, one settled by R-25. Every changed line was reviewed for language, and the review found no new error. The grep finds no demonstrative plus definite noun translated "This is" anywhere in chapters 6 to 13. vitest, typecheck, lint and format pass. M2 has 0 misses, and the rebuild reproduces the committed dist. All 418 Part One writing items, including the 2 the fix added, pass the scorer in an IV&V copy with a longer time limit. Open findings: none.

| AC | Result | Evidence |
|----|--------|----------|
| 1 | MET | /home/claude/ivv-to08/m2.ts: words 23/19/22/23/19/23/19/20, 0 not in VOCAB, 0 repeated, 0 shared between lessons or with other modules' word lists. VOCAB 416, VOCAB_AK1B 84; 0 AK1B keys redefine a vocab.ts key; every AK1B key is used. |
| 2 | MET | M2 with the method's normalization over dialogue voc and every Arabic string in parts: TOTAL 0 misses. Sentences-only 0, whole-token 0. |
| 3 | MET | Round 1 table stands. Ch8 root and pattern now shows one verb in three forms: match(['درست', 'أدرس', 'الدراسة']) src/course/alkitaab1.ts:838, plus `studyImportant` الدراسة مهمة :455, dictated in Listen. Report line 59 now cites الدراسة, which is in the lesson. |
| 4 | MET | `npx vitest run`: Test Files 11 passed (11), Tests 82 passed (82). |
| 5 | MET (content) | Scoring: IV&V copy /home/claude/ivv-to08/copy-r2 (a tar of HEAD e09ba7f with only the spec's `test.setTimeout` raised to 900 s) -> "✓ everything in Al-Kitaab Part One passes when written correctly (8.2m)", 1 passed, load 10.8 to 20.7. Items: 418, up from 416, by /home/claude/ivv-to08/items.ts. The fixed 180 s limit of the unmodified spec is transferred to TO-15 and judged under R-22 (see LIMITS). |
| 6 | MET | Unchanged from round 1. The fix round cites no new sources. |
| 7 | MET | U+2014 and U+2013: 0 in alkitaab1.ts and vocab-ak1b.ts. |

Chapters 1 to 5: still untouched. `diff <(sed -n 14,412p base) <(sed -n 14,412p HEAD)` shows only the one-line offset from round 1. The fix diff (`git diff 189e221 e09ba7f`) touches only alkitaab1.ts from line 452 on, vocab-ak1b.ts, and dist/index.html.

ROUND 1 FINDINGS, CLOSURE

| R1 finding | Status | Evidence (src/course/alkitaab1.ts unless noted) |
|------------|--------|-----------------------------------------|
| MAJOR ch9 هذا الدرس الأول / الثاني | CLOSED | :462 S('This is the first lesson.', 'هذا', 'هو', 'الدرس', 'الأول'); :463 same with الثاني. The change carries to copy, dictate and the respond model answer. toArabic answer ['هذا', 'هو', 'الدرس', 'الأول'] :937. Heard question هَلْ هٰذا هُوَ الدَّرْسُ الأَوَّل؟ :955, correctly vowelled. |
| MAJOR ch11 هذه الطالبة التي تسكن معي | CLOSED | :1171 answer ['هذه', 'هي', 'الطالبة', 'التي', 'تسكن\|she', 'معي'] with distractors الذي, يسكن. The respond item مَنْ هٰذِهِ؟ keeps the noun-phrase answer, which is correct. |
| MINOR كرة القدم citation form | CLOSED | vocab-ak1b.ts:13 en 'soccer (after a verb)', the same notation as عملا and جميلا; voc and tr unchanged, so the sentence audio stays correct. |
| MINOR ch7 "oldest of mine" | CLOSED | :657 "I'm the oldest of my brothers and sisters. My little brother is in his last year of school." |
| MINOR ch7 إن شاء الله يحصل | CLOSED | :675-677 إِنْ شاءَ اللّٰهُ سَيَحْصُلُ عَلى أَعْلى الدَّرَجات! / in shāʾa llāhu sa-yaḥṣulu ʿalā aʿlā d-darajāt! / "God willing, he'll get the highest grades!". Vowelling, transliteration (house sa- hyphen) and English are correct. |
| MINOR ch10 لو كان عندي حديقة | CLOSED | :1042 لَوْ كانَتْ عِنْدِي حَدِيقَةٌ لَكُنْتُ سَعِيدًا; feminine كانت agrees with حديقة. |
| MINOR ch11 word order | CLOSED | :1175 ['صديقي', 'يتكلم', 'كثيرا'] matches the English order. |
| MINOR ch8 root and pattern / report | CLOSED | vocab-ak1b.ts:34 الدراسة { voc 'الدِّراسَة', tr 'ad-dirāsa', en 'studying, studies' }, identical to TO-11 vocab-ak2b.ts:51; in ch8 words :809; match :838; `studyImportant` :455 in listen. Report line 59 corrected. |
| MINOR titleAr | CLOSED by R-25 | No seat change needed. |
| MINOR ch8 ما ... أبدا | CLOSED | :777 أَنا ما سافَرْتُ إِلى أُورُوبّا قَطّ! / qaṭṭ. Pausal قَطّ (shadda kept, final vowel dropped) follows the house rule for sentence ends, as مُهِمّ does. |
| MINOR ch7 goal wording | CLOSED | :644 "... and say what someone has with عند first: عندي امتحان." |

DEMONSTRATIVE GREP (chapters 6 to 13)

Script /home/claude/ivv-to08/demgrep.ts scanned 357 Arabic/English pairs: dialogue lines, writing texts with their heard lines and alternate answers, and word bank prompts and answers. It strips harakat, then matches هذا / هذه / ذلك / تلك / هؤلاء followed directly by an ال word (not هو / هي / هم).
- Arabic hits: 1. ak1-c11 D1 مَنْ هٰذا الشّابُّ الَّذِي يَتَكَلَّمُ مَعَ أُخْتِك؟ "Who is that young man talking with your sister?". This is a question with the demonstrative phrase as its subject. It is correct and not translated "This is".
- English "this is / that is / is this" lines: 21. Each pairs with a correct Arabic sentence:
  - هذا هو الدرس الأول / الثاني, and the heard question هل هذا هو الدرس الأول؟
  - هذه هي الطالبة التي تسكن معي
  - هذا أصعب امتحان and هذه أجمل مدينة: an elative with an indefinite noun forms a full sentence.
  - هذا أحسن and هل هذا أحسن؟
  - هذا صديقي سامي: a noun with a possessive suffix.
  - هذه فرصة كبيرة: an indefinite predicate.
  - من هذه؟
- Result: 0 remaining cases.

LANGUAGE REVIEW OF CHANGED LINES

All 16 changed source lines in b963083 were read, along with the one new VOCAB entry. Besides the closures above:
- `studyImportant` الدراسة مهمة, "Studying is important.", vowelled الدِّراسَة مُهِمَّة: subject and predicate agree in the feminine. Correct.
- The new match pairs درست "I studied", أدرس "(I) study" and الدراسة "studying, studies". The three English sides are distinct, as course.test.ts checks, and accurate.
- The match uses 3 pairs, where other matches use 4 to 6. That is deliberate (one root in three forms), and the engine sets no minimum (src/exercises/MatchPairs.tsx compares against ex.pairs.length). No finding.
- Removing toArabic 'I traveled to France.' from ch8 drag leaves 8 items. فرنسا and سافرت remain in the ch8 dialogue (:773-777, M2 holds), and `traveledFrance` is still recalled in ch9.
No new CRITICAL, MAJOR or MINOR language finding.

FINDINGS

None open. Count: CRITICAL 0, MAJOR 0, MINOR 0.

CHECKS RUN (each from `cd /home/claude/wt/TO-08 && ...`, HEAD e09ba7f)

- `npx vitest run` -> Test Files 11 passed (11); Tests 82 passed (82).
- `npx tsc --noEmit -p .` -> exit 0. `npx eslint src --max-warnings 0` -> exit 0. `npx prettier --check src` -> "All matched files use Prettier code style!".
- `npm run build` -> dist/index.html 522.89 kB, built. sha256 before and after: 66f441a199eb803b622eee6497960f32e049a4de64b691e8afd740a95c67bd0f, equal to `git show HEAD:dist/index.html | sha256sum`. `git status --porcelain` unchanged. The rebuild reproduces the committed dist.
- `npx vite-node /home/claude/ivv-to08/m2.ts` -> TOTAL M2 misses 0; sentence-only 0; whole-token 0; VOCAB 416; VOCAB_AK1B 84.
- `npx vite-node /home/claude/ivv-to08/items.ts` -> Part One scored (mode, word) items 418; 168 ch6-13 write texts, longest 8 words, 0 over 8.
- `npx vite-node /home/claude/ivv-to08/demgrep.ts` -> see DEMONSTRATIVE GREP.
- IV&V copy scorer run (in /home/claude/ivv-to08/copy-r2, `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/course-writing.spec.ts -g "Part One"`) -> 1 passed (8.3m). Log /home/claude/ivv-to08/pw-r2-copy.log.
- `git diff --name-only 189e221 e09ba7f` -> dist/index.html, src/course/alkitaab1.ts, src/course/vocab-ak1b.ts. Chapters 1 to 5 diff: offset only.

LIMITS

- AC 5 time limit: the unmodified spec was not re-run in round 2. It already timed out at its in-test 180 s limit twice in round 1, and Part One grew from 416 to 418 items. The IV&V copy took 8.2 min at load 11 to 21. Per the PM, TO-15 changes the test and R-22 governs. This PASS covers the content: every word the module asks learners to write is scoreable. It does not cover the spec's run time.
- Merge note carried from round 1: TO-08 now shares 18 keys with the Part Two seats (8 with TO-10, 10 with TO-11, all with identical voc). Keep one definition of each at merge.
