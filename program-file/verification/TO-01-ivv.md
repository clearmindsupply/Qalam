# TO-01 IV&V record / INTEL: Al-Kitaab series map and Duolingo patterns

Deliverable: program-file/baseline/MER-02-intel.md (v1). Seat report: program-file/reports/TO-01-report.md. Verified 2026-12-06.

```
VERDICT: FAIL | TO-01 | round 1 | confidence: high
```

| AC | Result | Evidence |
|----|--------|----------|
| 1 | NOT MET | Part Two: all 10 lessons listed; titles and grammar match S3 (Press TOC PDF), checked lesson by lesson. Part Three: all 10 listed, but grammar is "unconfirmed" with the reason "the publisher page gives ... one aggregate grammar list, not a per-lesson grammar assignment" (MER-02:125). That reason is false. The cited page S5 has a Table of Contents tab that nests named grammar items under Lessons 1 to 9 and shows no grammar for Lesson 10. Two Part Three titles are also truncated (finding 2). |
| 2 | MET | Counted by script: Part One 20 per chapter (13), Part Two 23 to 24 (10), Part Three 22 (10); no duplicates within a list. Alif Baa has one pooled list of 20, not per unit (finding 6). |
| 3 | NOT MET | Several claims carry a grade A source that does not say them: English lesson titles attributed to the Part One and Part Two TOCs (finding 3); "the TOC gives no theme text" for Part One (finding 4); "no per-lesson grammar" for Part Three (finding 1); S6 node-icon claim (finding 5). |
| 4 | MET | Arabic in the file is limited to Part Two lesson titles and repo titles. Quoted strings are Duolingo blog phrases, grammar names, and INTEL labels. No dialogue, reading, exercise text, or word list found. |
| 5 | MET | S6, S7, S8, S9 opened; all are official Duolingo blog pages (grade A) and support the main claims. Precision issues in finding 5. |

## FINDINGS

- [MAJOR] 1. Part Three per-lesson grammar is in the cited source but is reported as unconfirmed (MER-02:125, 127, 131 to 140, 142; section 06 rec 4, MER-02:179; section 08, MER-02:214; report line 10 and NOT DONE line 20). S5 (press.georgetown.edu/book/Al-Kitaab-Part-Three-with-Website, Table of Contents tab) lists grammar under each lesson. The "aggregate list" at MER-02:127 also drops items, merges L7 into L4, and its order is not the page order.
  Fix: replace the Grammar column with the per-lesson items from S5, mark them grade A, and delete the "unconfirmed" wording, the aggregate paragraph, and the "teaching order from Part Two's endpoint" advice at MER-02:142. Per S5:
  L1: uses of qad and laqad; description and comparison: the unreal addition and the superlative af'al; distinction.
  L2: case; the defective noun.
  L3: waaw; the imperative; using (yaa) ayyuha; kaana and its sisters and narration.
  L4: a form (name blank on the page); the hollow verb; a construction (name blank, listed twice).
  L5: verb forms; imperfect verbs.
  L6: a traditional grammar lesson: the undeclinable; the subjunctive, remember and expand; the absolute object; the forms infa'ala and "itfa'ala" (spelled as on S5) in Syrian and Egyptian colloquial.
  L7: negation and gender; passive voice with the hollow verb.
  L8: the quadriliteral verb.
  L9: the object of purpose; verbs of initiation; a form (name blank): deepen and expand.
  L10: no grammar section on the page; say so.
  Mark the blank form names as "not given on S5". Rewrite rec 4 to "use S5's per-lesson grammar". Correct the report's AC1 evidence and NOT DONE line.

- [MAJOR] 2. Two Part Three titles are truncated but labeled "Title (grade A)" (MER-02:135, 137). S5 gives Lesson 5 as "The World of Youth: Concerns, Interests and Hopes" and Lesson 7 as "Islam and Politics: Visions and Positions". The subtitles set lesson scope, so authors would build from the wrong frame.
  Fix: use the full titles from S5 for L5 and L7. Recheck the other eight against S5 character for character.

- [MAJOR] 3. English lesson titles for Part One and Part Two are presented as published, grade A, but the cited TOCs print Arabic titles only. MER-02:35 says "Titles below are the published English translations given in the TOC" [S2]; MER-02:92 says "Published English and Arabic titles are from the Press TOC" [S3]. S2 and S3 show "درس N Lesson" headings followed by Arabic titles, with no English title for any lesson. S4 (Part Two product page) lists no lesson titles. No other source for these English titles was found. The translations themselves are faithful; the provenance claim is not.
  Fix: relabel the English titles in sections 02 and 03 as "INTEL translation of the published Arabic title (derived)", or cite a source that publishes English titles. Add the Part One Arabic titles (see finding 9), so the published form sits next to the translation.

- [MAJOR] 4. The Part One repo comparison flags chapters 4 and 6 as theme mismatches on a false premise, and the Limits repeat it (MER-02:60, 62, 67, 71, 178, 216). The deliverable says the TOC "gives no topic text beyond title and grammar". S2 prints a culture heading for most lessons: ch4 "الثقافة: الأكل العربي" (Arabic food), ch6 "الثقافة (1): الهوايات" (hobbies) and "الثقافة (2): من هو المعيد؟", ch7 "الثقافة: الثانوية العامة" (general secondary exam), ch11 "الثقافة: كيف هي صداقاتك وعلاقاتك؟" (friendships and relationships). The repo is therefore on theme: alkitaab1.ts:302 to 304 (ch4 "Food and drink", present tense and its negation) and alkitaab1.ts:478 to 480 (ch6 "Free time", verbal nouns, dual, why) match S2's grammar and culture headings exactly. ch11 "Friends" (alkitaab1.ts:822) matches S2's culture heading. The ch6 note "Hobbies appear in chapter 8 per a syllabus [S13]" misreads S13, which lists hobbies under chapter 8 as "(review)". The comparison also used titles only; the repo has no `topic` field, and the lesson `goal` fields (alkitaab1.ts:111 to 971) carry the topic and grammar and were not compared. Knock-on errors: rec 3 tells authors to steer ch4 and ch6 vocabulary away from food and hobbies and to "optionally retitle chapters 4, 6, 10"; the ch6 topic-area list (MER-02:79) has no hobby or free-time field; the ch7 list (MER-02:80) builds on death and mourning and has no secondary-school or exam field.
  Fix: in the comparison table set ch4, ch6, and ch11 to "ok" and cite the S2 culture headings; keep ch10 and ch12 as partial. Add a column for the S2 culture heading per chapter, and compare against each repo lesson's `goal`, not only its `title`. Delete the S13 hobbies sentence, or quote S13 with "(review)". Add hobbies and free time fields to the ch6 list, and secondary school and exams to the ch7 list and its theme. Rewrite rec 3 to drop chapters 4 and 6. Delete "since the TOC gives no theme text" at MER-02:216.

- [MINOR] 5. Duolingo section precision (MER-02:162, 164). The quoted phrase "such as recognizing a new word" is not on S6; S6 says "you might learn to recognize a new word, and eventually you'll be typing it out yourself." S6 does not tie node icons to speaking, writing, reading, listening; it lists "a star, an open book, a microphone, a barbell, a video camera, and headphones". S7 says Legendary status "will apply to an entire unit", not that Legendary challenges "sit at the end of a unit".
  Fix: quote S6 exactly, replace the four-skill icon claim with S6's own icon list, and restate the Legendary point as S7 words it.

- [MINOR] 6. Alif Baa vocabulary topic areas are one pooled list, not per unit as TO-01 section 3 asks ("per unit/chapter"), and the text says "fewer than 20" while the list has 20 items (MER-02:29, 219).
  Fix: give a topic-area list per unit (2 to 10, plus unit 1), each limited to letters taught by that unit, and correct the count statement.

- [MINOR] 7. The unit 1 recommendation conflicts with the repo's letter rule (MER-02:12). It suggests writing words "using only letters from units 2 to 4", but unit 1 comes before those units and alifbaa.ts:8 to 9 states "Every word written in a unit uses only letters taught up to that unit."
  Fix: make unit 1 listen-and-recognize only (sounds, script features, spoken greetings) with no written words, or state that unit 1 writing is an exception that the Charter must rule on.

- [MINOR] 8. Theme columns mix published and derived content without a label. Part Three themes (MER-02:131 to 140, for example L4 "endowments, schools, hospitals") are INTEL inferences from titles; Part Two themes are partly from S3 culture headings and partly inferred. Only the functional goals are marked derived.
  Fix: mark each theme cell as "S3/S5 heading" or "derived".

- [MINOR] 9. Published Arabic content left out. TO-01 asks for the Arabic title "if published". Part One Arabic titles are in S2 and recoverable (for example ch1 أنا ساكنة في مدينة نيويورك, ch10 بيت العائلة), the same way the seat recovered Part Two's from a similarly garbled extraction (MER-02:35). Part Two lesson 2 omits the verb ليس, which S3 names beside بقي (S14 also lists "It is not"); lesson 4 omits S3's "أب and أخ in idafa" item (MER-02:97, 99).
  Fix: add the 13 Part One Arabic titles from S2 with the same extraction caveat; add ليس to Part Two L2 and "أب and أخ in idafa" to L4.

- [MINOR] 10. Source bookkeeping. Conventions cite "[S1] to [S18]" but the table ends at S17 (MER-02:4); S12 is a duplicate of S1; the Part One header says S13 corroborates lessons 7 to 10, but the S13 schedule shows chapters 7 to 9 and no chapter 10 or comparative entry (MER-02:33); "one grade B retailer-type summary not used" names no source (MER-02:160).
  Fix: change the range to S1 to S17 or add S18; fold S12 into S1; change "7 to 10" to "7 to 9"; delete or identify the retailer summary.

## CHECKS RUN

- Read TO-01, IVV-PROTOCOL, CHARTER sections 1 to 5, MER-02-intel.md in full, TO-01-report.md.
- Repo: `grep -nE "title|titleAr|goal|number" src/course/alkitaab1.ts` -> 13 lessons, titles and goals as cited above; no `topic` field exists. `grep` on src/course/alifbaa.ts -> ids ab-u2 to ab-u10, module `follows` "units 2 to 10"; letter rule at lines 8 to 9.
- Topic-area count: awk split on ";" per "- ChN:" line -> Part One 20 x13, Part Two 24 x9 and 23 x1, Part Three 22 x10, Alif Baa pooled 20; duplicate check -> none.
- Em dash and en dash sweep (U+2014, U+2013) on MER-02 and the report -> none. Placeholder sweep (TODO, TBD, XXX, lorem, "[insert", FIXME) -> none.
- Reproduction sweep: listed every Arabic-script line and every quoted string in MER-02 -> titles, grammar names, and blog phrases only.
- Source audit by WebFetch (13 of 17 sources opened):
  - S1 Alif Baa TOC: 10 units; unit 1 headings match MER-02 section 01; units 2 to 10 letters and themes match.
  - S2 Part One TOC (two fetches): grammar for all 13 lessons matches; no English titles; culture headings present (ch4 Arabic food, ch6 hobbies, ch7 secondary exam, ch11 friendships).
  - S3 Part Two TOC (three fetches): Arabic titles and grammar match for all 10 lessons; no English titles; verbs per lesson: L1 تمنى, L2 بقي and ليس, L3 وصل and اشترى, L4 دعا and وضع, L6 أعطى and اختار, L10 رأى; L3 "من الـ ... + المصدر" present.
  - S4 Part Two page: Third Edition, Aug 2021; no lesson titles.
  - S5 Part Three page (two fetches): Second Edition, Feb 2026; ten titles (L5 and L7 longer than MER-02); grammar nested per lesson, none for L10.
  - S6, S7, S8, S9 Duolingo blog: core claims supported; precision issues in finding 5. S7 dated May 6, 2022.
  - S10 Wikipedia, S11 alkitaabtextbook.com FAQ, S13 UFL syllabus, S14 UWM, S15 Middlebury, S16 series multimedia index: support the claims made, except the S13 points in findings 4 and 10.
- Extra search for a published English title of Part Two lesson 1 -> none found. Fetched the Press "AK2-3e-IntroTeacher" PDF -> no English lesson titles.

## LIMITS

- Direct download of the Press PDFs with curl was refused by the egress proxy (403 on press.georgetown.edu). The PDFs were read only through WebFetch's summarizer, which works from OCR-garbled text. Key facts behind the MAJOR findings were confirmed by two or more separate fetches.
- WebFetch served stored copies for S4 (2026-10-23), S6, S7, S9, S10, and S11. If the seat saw an older copy of S5 without the Table of Contents tab, that would explain finding 1, but the deliverable's own aggregate list matches S5's per-lesson items, so the content was in view.
- S17 and Google Books or Amazon tables of contents were not opened. S12 is a duplicate of S1.
- No code, tests, or build apply to this TO. Nothing was run against the app.
- IV&V did not read the books, so the derived vocabulary topic areas were checked for count, duplication, and fit with published headings only.
