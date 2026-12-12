VERDICT: PASS | TO-12 | round 2 | confidence: high

Deliverable: worktree /home/claude/wt/TO-12, branch wt/TO-12. Round 2 commits: 74031cd (content: Part Three lessons 1 to 5, IV&V polish round) and 9402d39 (content: rebuild dist after Part Three lessons 1 to 5 polish round), on top of 8609a7b. Seat report: reports/TO-12-report.md, section "Polish round". Scope, set by the PM: the 12 round 1 findings and every changed line, including a language review of the changed lines and a dist rebuild check. Finding 9 (the merge hazard) is the PM's. IV&V did not modify the worktree: after all checks, `git status --short` in the worktree prints 0 lines, and dist/index.html hashes to 81a3ed0a...63df. Builds and browser runs used a `git archive HEAD` copy at /tmp/ivv-to12/r2/repo.

Summary: 11 of the 12 round 1 MINOR findings are closed as specified. Finding 9 is transferred to the PM and stays open on the integration list. Every changed line is correct Arabic, with correct vowelling, transliteration and English. No new finding. All acceptance criteria are still met: static checks, the build reproduction, M2, M3, the changed-line M4 queries and the Part Three scorer spec (R-22 copy) all pass.

| AC | Result | Evidence |
|----|--------|----------|
| 1 | MET | /tmp/ivv-to12/scripts/ivv-r2.ts: lessons ak3-l1..l5, numbers 1..5. Words 26/26/27/24/22, all in VOCAB. Dialogue 12 lines per lesson, Nabil (m) and Rana (f). Parts 7/7/7/8, 7/7/7/8, 7/7/7/8, 7/7/7/8, 7/7/8/8. Writing items at most 7 words. Distinct 5 to 8 word writing sentences: 6, 8, 7, 7, 10. |
| 2 | MET | M2, exact method, recursive walk over `parts`: 0 misses in all five lessons. مكتمل, which replaces كامل in L3 `words`, is in D7 and in `wentOutFullMoon`. |
| 3 | MET | The round 1 table stands. Changed citations: the و of oath is now L3 D8 :441 وَاللّهِ إِنَّها لَقِصَّةٌ مُخِيفَة; the L4 hollow-verb exercise `visitedOldest` :555 still opens with زرت. |
| 3b | MET | L2 D8 is now neutral (finding 10 closed). No other position line changed. |
| 4 | MET | `npx vitest run`: Tests 1 failed, 81 passed (82). The only failure is the expected "modules are numbered in study order" (`[1, 2, 3, 5]`), because Part Two is absent from this branch. |
| 5 | MET (R-22) | Official spec timed out at 180 s (3.2m, load 7 to 11). The copy with only line 108 changed (`test.setTimeout(180_000)` to `3_600_000`) passed: 1 passed (4.3m, load 10 to 13). That is 334 write cases (330 before the round, plus recall عدة, يقال, إنها and copy الجامعات), all scoring 60 or more. |
| 6 | MET | No new source. The seat's polish round lists no URL. |
| 7 | MET | U+2014 and U+2013: 0 in both files. |

IP (changed lines): M2 0 misses. M3: 1,958 literals and comments, 0 hits; self-test passes. M4: 6 changed lines searched, 0 tied hits (below). VOCAB_AK3A has 262 entries, overrides no base key, and has no unused entry. No `words` key overlaps another lesson file in any worktree.

ROUND 1 FINDINGS

| # | Round 1 finding | Status | Evidence (src/course/...) |
|---|---|---|---|
| 1 | L3 D8 oath without إنّ and the لام | CLOSED | alkitaab3a.ts:441 'وَاللّهِ إِنَّها لَقِصَّةٌ مُخِيفَة! وَكَيْفَ نَجَتْ مِنْه؟', tr 'wa-llāhi innahā la-qiṣṣatun mukhīfa! wa-kayfa najat minh?'. Matches the fix. |
| 2 | Full moon as كامل | CLOSED | D7 :435 'خَرَجَتْ وَالقَمَرُ مُكْتَمِل، ...', tr 'muktamil'. `wentOutFullMoon` :381 خرجت والقمر مكتمل. L3 `words` :479 'مكتمل'. vocab-ak3a.ts:159 مكتمل { مُكْتَمِل, muktamil, 'full (of the moon)' }. The كامل entry is gone, and no reference to it remains (grep: 0). |
| 3 | يُوقِفُ for "to endow" | CLOSED | L4 D5 :604 يَقِفُ الشَّخْصُ مالًا, tr 'yaqifu sh-shakhṣu mālan'. |
| 4 | A graduate called طالبة | CLOSED | L5 D4 :770 'كَتَبَتْ لِي شابَّةٌ: ...', tr 'shābbatun', en 'A young woman wrote to me: ...'. |
| 5 | "comic books" | CLOSED | L3 D11 :461 en '... films, TV series and illustrated books.' |
| 6 | في سنوات unfinished | CLOSED | `mayTakeYears` :32 قد يكتب الكاتب رواية في عدة سنوات (7 words). vocab-ak3a.ts:65 عدة { عِدَّة, ʿidda, 'several' }; no other vocab file defines it. |
| 7 | L4 exercises without hedges | CLOSED | (a) `visitedOldest` :555 زرت جامعة من أقدم الجامعات في العالم (7 words). toEnglish :692 'زُرْتُ جامِعَةً مِنْ أَقْدَمِ الجامِعاتِ في العالَم', tiles "I visited one of the oldest universities in the world". (b) `spentInheritance` :558 يقال إنها أنفقت ميراثها كله عليها. vocab-ak3a.ts:199-200 يقال { يُقال, yuqāl, 'it is said' } is identical to TO-13's entry and is listed in the header (:14) as a known duplicate; إنها { إِنَّها, innahā, 'that she (after قال)' }. |
| 8 | VOCAB form and glosses | CLOSED | :257 'وسائل التواصل' voc 'وَسائِلُ التَّواصُل', tr 'wasāʾilu t-tawāṣul'. :31 بجائزة 'a prize (after فاز)'. :285 كرة القدم 'soccer (after a verb)', now equal to TO-08 and INT (the clash scan shows no gloss difference). |
| 9 | Merge hazard (الماضي sense) and report clash list | TRANSFERRED to PM, open | Not in the seat's round (PM ruling). The الماضي glosses still differ: 'the past' here, 'last (with a masculine word)' in TO-11 and INT vocab-ak2b.ts. The merge note stands: keep 'the past; last (with a masculine word)' in whichever file survives. Today's scan finds 48 shared keys, all with the same voc (47 plus يقال, which is identical to TO-13's), and 12 gloss differences across 9 keys. Not counted in this TO's verdict. |
| 10 | L2 D8 praises one view | CLOSED | :266 'رَأْيانِ مُخْتَلِفان. وَماذا عَنِ المَرْأَةِ في البَرْلَمان؟', tr 'raʾyāni mukhtalifān. ...', en 'Two different views. ...'. |
| 11 | L4 D3 helping vowel | CLOSED | :593 tr 'assasathā mraʾatuni smuhā ...'. |
| 12 | Bidi reordering in goals | CLOSED | Goals :225, :400, :576, :748 changed as specified. IV&V render of the rebuilt dist (screenshots TO-12-r2-*.png in verification/img/TO-12/): L2 shows "such as محامٍ (lawyer), القاضي (the judge) and الماضي (the past)", L3 "narrate with كان, then صار and ظل", L4 "زار (visit), قال (say), قام (carry out) and استفاد (benefit)", L5 "after أن, after لن and after لم". Every item is in order. |

FINDINGS (round 2)

None.

Count: CRITICAL 0, MAJOR 0, MINOR 0 open against TO-12. 11 round 1 MINOR closed; 1 (finding 9) transferred to the PM and still open there.

LANGUAGE REVIEW OF CHANGED LINES

Every changed Arabic line was read for grammar, vowelling, transliteration, English and register:
- L3 D8: the oath answer is a nominal sentence with إنّ and the لام of emphasis, لَقِصَّةٌ in the nominative. The pronoun ـها refers to the story. The English "Honestly, what a scary story!" is still accurate.
- L3 D7 and `wentOutFullMoon`: وَالقَمَرُ مُكْتَمِل is a و of circumstance with a nominal clause, pausal at the comma as in house style.
- L4 D5: يَقِفُ (Form I, transitive) is the lexicon verb for endowing. The rest of the line is unchanged.
- L5 D4: شابَّةٌ is nominative, the subject of كَتَبَتْ.
- L2 D8: رَأْيانِ مُخْتَلِفان is a nominal phrase in the dual, adjective agreeing, pausal.
- `visitedOldest` and its toEnglish line: جامِعَةً is the object of زُرْتُ; مِنْ أَقْدَمِ الجامِعاتِ is a partitive phrase with genitive elative and plural. The English "one of the oldest universities" renders it faithfully.
- `spentInheritance`: يقال إنها, with إنّ after a form of قال, is correct. The per-word audio reads يُقال إِنَّها أَنْفَقَتْ مِيراثَها كُلَّه عَلَيْها.
- `mayTakeYears`: في عِدَّةِ سَنَوات is idiomatic. The English "over several years" now matches the Arabic.
- Goals: English wording only; Arabic items unchanged.
- VOCAB: voc, tr and gloss of عدة, يقال, إنها and مكتمل checked; every voc equals its key with harakat stripped. The وسائل التواصل citation is now nominative. The vowel scan (/tmp/ivv-to12/scripts/vowel-r2.py) flags nothing new; its only hits are the house spelling في and Arabic words inside the L2 English goal.

CHECKS RUN

All worktree commands were run as `cd /home/claude/wt/TO-12 && ...`.
- `git diff 8609a7b..HEAD`: alkitaab3a.ts (50 lines), vocab-ak3a.ts (13 lines), dist/index.html. Nothing outside the deliverable files. Both commit messages have the `content:` prefix and the required trailers.
- `npx tsc --noEmit -p .`: exit 0. `npx eslint src --max-warnings 0`: exit 0. `npx prettier --check src`: "All matched files use Prettier code style!", exit 0.
- `npx vitest run`: Test Files 1 failed, 10 passed (11); Tests 1 failed, 81 passed (82). The failure is the expected module-numbering test.
- Build reproduction: `npx vite build --outDir /tmp/ivv-to12/r2/dist --emptyOutDir` (outside the worktree), 550.26 kB. sha256 81a3ed0aae54dd1e07fd32955d81374e57cfe3d15c343e3925343d9f106263df. This is identical to the committed dist/index.html and to `git show HEAD:dist/index.html` (`cmp`: identical). It matches the seat's stated hash.
- Scorer, official, in /tmp/ivv-to12/r2/repo: `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/course-writing.spec.ts -g "Part Three"` gave 1 failed (3.2m), "Test timeout of 180000ms exceeded" in page.evaluate, load 7 to 11.
- Scorer, R-22 copy: tests/e2e/ivv-course-writing.spec.ts. `diff` shows only line 108 changed, and no CLI timeout flag was used this round. Result: 1 passed (4.3m). Case count from the spec's itemsOf logic: 334.
- Render: /tmp/ivv-to12/scripts/shot-r2.mjs against the rebuilt dist. The "Al-Kitaab Part Three" heading is visible. Lessons 2 to 5 open as "Module 5, lesson N of 5", with 26/27/24/22 word cards. Page and console errors: none.
- M2, M3, structure, base-override, unused-key and clash scans: /tmp/ivv-to12/scripts/ivv-r2.ts, results as above. New-word overlap with every other lesson file in /home/claude/wt/*: 0.
- M4, changed lines of 5 or more words, unvowelled, quoted:
  1. "خرجت والقمر مكتمل وظلت تمشي حتى وصلت إلى قصر الغول": ocf.berkeley.edu (ghoul folklore paper), archive.org, safahat.org (Thousand and One Nights pages), ar.wikisource.org. No exact line; no tie.
  2. "والله إنها لقصة مخيفة" + "وكيف نجت منه": midad.com, sozai.app, aol.com, huggingface.co, gate.ahram.org.eg. No tie.
  3. "وهذه فكرة الوقف يقف الشخص مالا أو بيتا لخدمة الناس": fiqh.islamonline.net, ajnet.me, yaqeeninstitute.org, islamweb.net, uqu.edu.sa. Topical waqf pages; no tie.
  4. "زرت جامعة من أقدم الجامعات في العالم": for9a.com, arabicpost.net, studyshoot.com, thestar.com.my, theculturetrip.com, areq.net. No tie.
  5. "يقال إنها أنفقت ميراثها كله عليها": sunnah.com, hadithunlocked.com, islamqa.info, islamqa.org. No tie.
  6. "قد يكتب الكاتب رواية في عدة سنوات": majalla.com, alyaum.com, goodreads.com, ireadhub.com, arabi21.com, aljazeera.net blogs. No tie.
  Tied hits: 0. L2 D8 and L5 D4 were not searched separately. L2 D8 is a short new phrase plus an unchanged sentence. In L5 D4 only the first noun changed, and the quoted message was already searched in round 1.
- Report check: the "Polish round" figures match IV&V's (262 entries, 0 misses, 334 cases, dist hash). The report's "IV&V counts 47 shared keys" was true in round 1; the count is 48 today with يقال (finding 9, PM).

LIMITS

- AC 5 is judged under R-22 again. The unmodified spec timed out even at load 7 to 11. A quiet-machine or CI run was not possible here. The round 1 risk note stands for the PM: the merged Part Three test (about 670 cases once TO-13 lands) may exceed 180 s in CI.
- M4 search did not appear to enforce exact-phrase matching; results were topical. AR-7 applies.
- Scope was limited by the PM to the round 1 findings and the changed lines. Unchanged lines were not re-reviewed.
- Finding 9 was not re-verified beyond the clash scan, because the PM owns the merge.
- The clash scan reflects other seats' worktrees at about 20:30 local time on 2026-12-06.
