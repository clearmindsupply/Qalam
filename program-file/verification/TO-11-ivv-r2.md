VERDICT: PASS WITH FINDINGS | TO-11 | round 2 | confidence: high

Deliverable: worktree /home/claude/wt/TO-11, branch wt/TO-11 at a9e2903. Two new commits on 1fd8599: df7df67 (content, fix round 1) and a9e2903 (dist). The seat's fix section is reports/TO-11-report.md lines 169-220.

Scope of this round:
- the 11 round 1 findings;
- every line changed in df7df67 (src/course/alkitaab2b.ts and src/course/vocab-ak2b.ts, 30 insertions and 24 deletions);
- the dist rebuild;
- the checks the change can affect.

IV&V did not modify any tracked file. `git status --porcelain` after all checks shows only the untracked node_modules link.

Note on the round 1 count: the round 1 record has 9 MINOR bullets but counts 10 MINOR findings. Its last bullet held two findings: (1) the seat's M2 script and (2) the merge duplicates. The seat's fix table lists them as 9 (1) and 9 (2). This record keeps that split.

Summary: the MAJOR is closed. Lesson 7 now shows the form II passive (فُعِّلَ) in its dialogue and in a written exercise. Eight language and content MINORs and the evidence MINOR are closed. Every changed line is correct Arabic with a matching transliteration and English. The build reproduces the committed dist. vitest has only the expected numbering failure, M2 has 0 misses, and the Part Two scorer spec passes (R-22). One MINOR stays open: the duplicate vocabulary keys, which belong to the PM at merge.

| AC | Result | Evidence |
|----|--------|----------|
| 1  | MET    | IV&V script /tmp/ivv-to11/check.ts on a9e2903. Words 25/27/22/24/25, 0 unknown. Dialogue 11/11/11/12/12, Yusuf (m) and Nadia (f). Longest line 12 words. Parts 7/7/7/9, 8/7/7/8, 7/7/7/8, 7/7/6/8, 7/7/7/8, all within 6 to 9. |
| 2  | MET    | M2 with the exact method: 0 misses in all five lessons. VOCAB_AK2B has 209 entries; it overrides no vocab.ts key, and every key is used. |
| 3  | MET    | L7 now has the form I passive (D4 وُلِدَ, D8 كُتِبَتْ, D9 يُقْرَأُ) and the form II passive (D2 alkitaab2b.ts:302 نُظِّمَتِ الرِّحْلَةُ جَيِّدًا; written recall(tripOrganized) :379, text نظمت الرحلة جيدا). L6, L8, L9 and L10 are unchanged in grammar coverage from round 1. |
| 4  | MET    | `npx vitest run`: Test Files 1 failed, 10 passed (11); Tests 1 failed, 81 passed (82). The only failure is "have unique ids and numbers in order" (expected 6 to be 1), which the TO expects. |
| 5  | MET    | Under R-22, from a `git archive wt/TO-11` snapshot (/tmp/ivv-to11/snap2) with the committed dist (sha256 09a442ff...e63f) and only `test.setTimeout(180_000)` raised to 600_000 (diff checked): "everything in Al-Kitaab Part Two passes when written correctly", 1 passed (4.9m), exit 0, load average about 13. The new written words نظمت and جيدا pass. |
| 6  | MET    | Unchanged from round 1. The fix added no source; the report's fix section lists no new URL. |
| 7  | MET    | U+2014 and U+2013: 0 in alkitaab2b.ts and vocab-ak2b.ts. |

ROUND 1 FINDINGS, STATUS

- [MAJOR] L7 form II passive: CLOSED.
  - D2 (:302) reads 'رائِعَة! نُظِّمَتِ الرِّحْلَةُ جَيِّدًا، وَزُرْنا أَرْبَعَ مُدُنٍ في عَشَرَةِ أَيّام.' (10 words), with the record's tr and en.
  - New keys 'نظمت|pass' (vocab-ak2b.ts:81, نُظِّمَتْ, 'it was organized (feminine)') and جيدا (:82, جَيِّدًا, 'well').
  - tripOrganized (:63) is in the L7 written part (:379), and 'نظمت|pass' is in L7 words (:360).
  - The report's lesson 7 citation is updated (report lines 193-195).
- [MINOR 1] العيدين, L8 D7: CLOSED. :460 reads المَعْمُولُ مَعْرُوفٌ في العِيدِ وَفي الفِصْح, with en "Yes, maamoul is known at both Eid and Easter."
- [MINOR 2] عشرات البلاد, L7 D6: CLOSED. :316 reads وَزارَ عَشَراتِ البُلْدان, with tr ʿasharāti l-buldān.
- [MINOR 3] القاعة ما زالت مهمة, L10 D7: CLOSED. :753 reads لٰكِنَّ الحُضُورَ في القاعَةِ ما زالَ مُهِمًّا, with tr and en as given.
- [MINOR 4] editor in chief, L9 toEnglish: CLOSED. :673 answer is The editor in chief of the newspaper is busy.
- [MINOR 5] منتصف الليل: CLOSED. The voc is kept; the gloss is 'midnight (after حتى)' (vocab-ak2b.ts:183).
- [MINOR 6] glosses of عشرين and عاما: CLOSED. They read 'twenty (as an object or after a preposition)' (:46) and 'years (after 11 to 99)' (:32).
- [MINOR 7] L10 title: CLOSED. It reads 'University today' (:711). No other source or test file referenced the old title (grep src, tests).
- [MINOR 8] L6 mixed round: CLOSED. A ninth together item (:282) is recall(S('I study Arabic at the university.', 'أدرس', 'العربية', 'في', 'الجامعة')). Both أدرس and العربية are Part One vocabulary (vocab.ts:391, :65; alkitaab1.ts:466, :472), so the item reviews Part One. L6 together has 9 items, the TO maximum.
- [MINOR 9 (1)] seat M2 script: CLOSED. /home/claude/scratch/TO-11/m2.ts:11 now strips exactly U+064B..U+065F, U+0670 and U+0640 (code points decoded by IV&V) and maps إ أ آ ٱ. Per its line 13, it counts match pairs and build words. Its result (0 misses) agrees with IV&V's.
- [MINOR 9 (2)] duplicate vocabulary keys (Charter AC-3): OPEN. It is a merge item; the owner is the PM, as the seat's fix table says. It has grown since round 1 because TO-08 moved on (now e09ba7f) and added الدراسة. That entry is identical to TO-11's.
  - Current count: 24 keys. 13 are shared with TO-10 vocab-ak2a.ts, 10 with TO-08 vocab-ak1b.ts, and 1 with TO-09's uncommitted vocab-ak1a.ts (الربيع).
  - All 24 have the same voc and tr.
  - Glosses differ for 7: كثيرة, كم, خبر, طويلة, الغربة, أشتاق and عملا.
  - The two new TO-11 keys, 'نظمت|pass' and جيدا, collide with no other seat's file.
  Fix (at merge): the second file to land deletes its copies. Keep 'tall, long (feminine)' for طويلة. Rerun the scan over all vocab-*.ts files just before merging.

FINDINGS (this round)

- [MINOR] Duplicate vocabulary keys, carried open from round 1 finding 9 (2). See above; the owner is the PM at merge.

No new findings. Count: CRITICAL 0, MAJOR 0, MINOR 1.

LANGUAGE REVIEW OF CHANGED LINES

Every changed or added line was read for grammar, case, vowelling, transliteration and English.
- L7 D2: نُظِّمَتِ is the form II passive, with a kasra before the article. الرِّحْلَةُ is in the nominative as the deputy subject (نائب فاعل). جَيِّدًا is an adverbial accusative. The feminine verb agrees with الرحلة. The tr "nuẓẓimati r-riḥlatu jayyidan, wa-zurnā ..." matches, and the English is accurate. Correct.
- tripOrganized نظمت الرحلة جيدا: the per-word voc is نُظِّمَتْ الرِّحْلَة جَيِّدًا (house citation style), and the en "The trip was well organized." is right. Correct.
- VOCAB 'نظمت|pass' نُظِّمَتْ / nuẓẓimat / 'it was organized (feminine)' and جيدا جَيِّدًا / jayyidan / 'well' are both correct, in house style.
- L7 D6: عَشَراتِ البُلْدان is the genitive after a plural of number, and البلدان is the natural plural for "countries". Correct.
- L8 D7: في العِيدِ وَفي الفِصْح. الفصح alone is standard for Easter, and repeating في is correct. The ambiguity is gone. Correct.
- L10 D7: لٰكِنَّ الحُضُورَ (accusative noun of لكنّ) في القاعَةِ ما زالَ مُهِمًّا. The verbal sentence with ما زال is the predicate of لكنّ, and مُهِمًّا is ما زال's predicate in the accusative. The tanwin is kept at the sentence end as Part One does (alkitaab1.ts:917). Correct. The en "being there in the lecture hall" is accurate.
- L9 toEnglish: "The editor in chief of the newspaper is busy" is accurate for رَئِيسُ تَحْرِيرِ الجَرِيدَةِ مَشْغُول.
- L6 together: أدرس العربية في الجامعة / "I study Arabic at the university." Correct.
- Glosses: all four changed glosses are accurate and in vocab.ts style.
Errors found in changed lines: 0.

CHECKS RUN

All worktree commands were run as `cd /home/claude/wt/TO-11 && ...`. The log is /tmp/ivv-to11/checks-r2.log.
- HEAD is a9e2903. The dist sha256 before the build was 09a442ff243c174960e9316d89a98b26c9199aad0277dc5b2b3313d06849e63f.
- `npx vitest run`: 1 failed (expected numbering), 81 passed (82).
- `npx tsc --noEmit -p .`: exit 0. `npx eslint src --max-warnings 0`: exit 0. `npx prettier --check src`: "All matched files use Prettier code style!".
- `npm run build`: exit 0, dist/index.html 544.69 kB. The sha256 after the build is 09a442ff...e63f, identical to the committed file, so the rebuild is confirmed. `git status` shows no change.
- Scorer spec: see AC 5. The run took 4.9m, which is over the spec's own 180 s cap, as in round 1.
- M2 (IV&V script, exact method): 0 misses. ak2-l7's dialogue-only misses fell from 8 to 7, because رحلة is now in D2 through الرِّحْلَةُ.
- M3 (IV&V script): 2,813 fields, 0 hits. Speakers: Yusuf and Nadia.
- M4 scoped to the changed dialogue lines, each searched unvowelled and in quotes:
  1. "رائعة! نظمت الرحلة جيدا، وزرنا أربع مدن في عشرة أيام": kimkim.com, exodus.co.uk, tourlane.com, checkyeti.com (trip reviews). No exact line; no tie.
  2. "سافر نحو ثلاثين عاما، وزار عشرات البلدان": gulfnews.com, alaraby.co.uk, history.com, aramcoworld.com. No exact line; no tie.
  3. "نعم، المعمول معروف في العيد وفي الفصح. وهم يشاركوننا في كل احتفال": christianitytoday.com, npr.org, Wikipedia "Mamoul", tastymediterraneo.com. No exact line; no tie.
  4. "صحيح، لكن الحضور في القاعة ما زال مهما. متى تنتهي دراستك": tawjihnet.net, uqu.edu.sa, mcgill.ca, uwaterloo.ca. No exact line; no tie.
  Tied hits: 0. The other changed strings are under 5 words.
- Duplicate-key scan against TO-10 (4cb4b4e), TO-08 (e09ba7f) and TO-09 (uncommitted): 24 keys; see finding 9 (2).
- Scope: the fix commit touches only alkitaab2b.ts and vocab-ak2b.ts, plus dist in a9e2903. Both commits carry the `content:` prefix and the required trailers.
- Placeholder and em dash sweep of the fix diff: none.

LIMITS

- The report's top lessons table (line 34) still shows the old L10 title. The fix section records the change. This is informational, not graded.
- The scorer spec could pass only with its hard-coded 180 s timeout lifted; R-22 applies. Final acceptance is in CI on a quiet machine. The PM should expect the Part Two case to run longer once lessons 1 to 5 merge.
- The New words engine (TO-05) is not on this branch, so IV&V could not check how |pass keys such as 'نظمت|pass' are spoken on New words cards. Round 1 already had four |pass keys in words lists, so the fix did not change this. The PM should check it at integration.
- M4 is limited as in round 1: the search tool did not appear to enforce exact phrases, and login-gated deck sites cannot be searched.
- The duplicate-key scan used other seats' worktrees as of 2026-12-06, and the result may change before merge.
