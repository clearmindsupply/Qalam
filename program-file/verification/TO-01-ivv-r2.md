# TO-01 IV&V record, round 2 / INTEL: Al-Kitaab series map and Duolingo patterns

Deliverable: program-file/baseline/MER-02-intel.md (v2, fix round 1). Fix map: program-file/reports/TO-01-report.md, "Fix round 1". Scope: round 1 findings 1 to 10 plus everything the fix touched. Verified 2026-12-06.

```
VERDICT: PASS WITH FINDINGS | TO-01 | round 2 | confidence: high
```

| AC | Result | Evidence |
|----|--------|----------|
| 1 | MET | Part Two: 10 lessons with themes and grammar, rechecked against S3 (MER-02:103 to 114). Part Three: 10 lessons with S5 titles and per-lesson grammar; lesson 10 stated as having no grammar section (MER-02:136 to 147). Re-fetched S5 matches every title and every grammar line. |
| 2 | MET | Script count: Part One 20 x13; Part Two 24 x9, 23 x1; Part Three 22 x9, 25 x1; no duplicates within a list. Alif Baa is now per unit, short by stated letter limit (count wording in finding 1). |
| 3 | MET | Round 1 misattributions fixed: English titles now labeled INTEL translations (MER-02:4, 45, 101); Part One comparison uses S2 culture headings; Part Three grammar from S5. Remaining precision issues are MINOR (findings 2 to 5). |
| 4 | MET | New Arabic is limited to the 13 Part One lesson titles and translated heading labels. The Fairouz song is described, not titled. No dialogue, reading, exercise text, or word list. |
| 5 | MET | S6 to S9 (grade A) cited; the S6 quote now matches the page; S6 icon list and S7 Legendary wording are as printed. |

## Round 1 findings

| R1 | Status | Check |
|----|--------|-------|
| 1 MAJOR Part Three grammar | CLOSED | MER-02:138 to 147 match re-fetched S5 lesson by lesson, including L4 blanks, L6 four items, L9 "The Form of ...: Deepen and Expand", L10 none. Rec 4 (MER-02:187), Limits (MER-02:220), report lines 10 and 20 corrected. |
| 2 MAJOR truncated titles | CLOSED | L5 and L7 full titles; all ten titles match S5 exactly, capitalization included. |
| 3 MAJOR English title provenance | CLOSED | Relabeled as derived translations; Part One and Part Two Arabic titles shown beside them. Translations are faithful. One wording slip on Alif Baa (finding 5). |
| 4 MAJOR Part One comparison | CLOSED | ch4, ch6, ch11 now ok on S2 culture headings (Arab food, hobbies, friendships); comparison uses each repo `goal` (alkitaab1.ts:111 to 971); S13 "(review)" note correct; ch6 list has hobbies and free time; ch7 list has the secondary exam; rec 3 rewritten; Limits line removed. Two heading slips in the new culture column (finding 4). |
| 5 MINOR Duolingo precision | CLOSED | S6 quote exact; S6 icon list; S7 "will apply to an entire unit". |
| 6 MINOR Alif Baa vocab | CLOSED, with a new count error | Per-unit lists for units 1 to 10. Not letter-limited, but the repo already lists spoken items outside the letter rule in `words` (alifbaa.ts:41, تشرفنا), so semantic fields with an author check are acceptable. The stated count is wrong (finding 1). |
| 7 MINOR unit 1 vs letter rule | CLOSED | MER-02:12 and rec 2: listen-and-recognize only; writing needs a Charter ruling. |
| 8 MINOR theme labels | CLOSED | Part Two cells split "S3 heading" and "derived"; Part Three all "derived". One Part Two label overstated (finding 3). |
| 9 MINOR Arabic omitted | CLOSED, with a new grouping error | 13 Part One Arabic titles added and checked against S2 (L9 included); laysa and abb/akh added. The L2 placement is wrong (finding 2). |
| 10 MINOR source bookkeeping | CLOSED | Range S1 to S17, S12 removed, S13 "7 to 9", retailer sentence gone. |

## FINDINGS

- [MINOR] 1. The Alif Baa topic-area count is misstated. MER-02:29 and MER-02:224 say "8 to 12 per unit", and report line 33 says "8 to 12 each". The lists hold 10, 9, 7, 7, 6, 8, 6, 5, 5, 6 fields (units 1 to 10, split on ";").
  Fix: change the wording in all three places to "5 to 10 per unit", or add fields to reach 8.

- [MINOR] 2. The Part Two lesson 2 grammar grouping is wrong (MER-02:106). The row reads "negation review (the verb laysa, with baqiya "to remain" [S15])". In S3, بقي and ليس are separate "تعلموا هذا الفعل" (learn this verb) headings in the vocabulary block, before the stories. Negation review is its own grammar heading (القواعد 2). An author could read baqiya as a negation item. S3 itself names بقي, so the S15-only tag undersells the source.
  Fix: "relative pronouns (with maa and man); negation review; comparison particles (mithl, ka-, kamaa); verbs to learn: baqiya (to remain), laysa [S3; baqiya also S15]".

- [MINOR] 3. One Part Two theme label overstates its heading (MER-02:112). Lesson 8 lists "S3 heading: Ramadan greetings". S3 has a general holiday greeting heading (كل عام وأنتم بخير) and a reading on Ramadan in the Arab countries. Neither is a Ramadan-greetings heading.
  Fix: "S3 heading: a holiday greeting; Ramadan in the Arab countries (reading); fasting among Coptic Christians; the Amazigh New Year (reading)".

- [MINOR] 4. There are two slips in the new Part One culture column. (a) Ch3 (MER-02:51) leaves out S2's second culture heading, "الثقافة: الجامعات العربية" (Arab universities). (b) Ch10 (MER-02:58) gives the mosque as "Jaami' al-Husayni". That follows the garbled extraction "جامع الحسني". The same letter-pair swap turns في into يف and حياتي into حيايت throughout S2, so the heading reads جامع الحسين, the al-Husayn mosque in Cairo.
  Fix: add "Arab universities" to ch3's culture cell (and optionally an "Arab universities" field to the ch3 topic list); change ch10 to "the al-Husayn mosque in Cairo (Jaami' al-Husayn), reconstructed from garbled extraction".

- [MINOR] 5. The provenance wording overreaches in two places. (a) MER-02:4 says the Press TOCs for "Alif Baa, Part One and Part Two print Arabic lesson titles only". S1 (Alif Baa) prints English unit headings, such as "Letters and Sounds" and "Greetings and Introductions". The Alif Baa map has no English unit titles, so nothing downstream is affected. (b) MER-02:134 says grammar items are "character-for-character" from S5, but they are case-normalized ("uses of "qad" and "laqad"" against S5's "Uses of "Qad" and "Laqad""), and MER-02:220 says they are not letter-verified.
  Fix: (a) drop "Alif Baa" from the sentence at MER-02:4. (b) Say "titles exact; grammar names as on S5, case normalized".

## CHECKS RUN

- Read v2 MER-02-intel.md in full and the TO-01-report.md fix map.
- Repo: alkitaab1.ts `title` and `goal` for all 13 lessons, rechecked against the v2 comparison table; alifbaa.ts:27 to 55 (u2 `words` includes the spoken item تشرفنا) and the `words` lists for u2 to u10.
- Topic-area count by awk split on ";" for every "- ChN:" and "- Unit N" line; duplicate check: none.
- Em dash and en dash sweep (U+2014, U+2013) on MER-02 and the report: none. Placeholder sweep (TODO, TBD, XXX, lorem, "[insert", FIXME): none. S12 and S18 references: only the conventions note.
- Re-fetched S5 (Table of Contents tab): ten titles exact; grammar lines per lesson as in v2; L4 has three blank-name lines (form, construction twice); L9 "The Form of "": Deepen and Expand" sits under L9 without a Grammar label; L10 none.
- Re-fetched S2: L3 culture headings include عمّ, the Prophet's family, and الجامعات العربية; L5 Fairouz heading names the song "حبيتك بالصيف"; L10 culture headings are بيت العائلة and "جامع الحسني" (garbled); L9 title extraction consistent with جدتي توقظني في السادسة والنصف. Round 1 fetches already confirmed L4 Arab food, L6 hobbies, L7 secondary exam, L11 friendships.
- Re-fetched S3: L2 heading order (بقي and ليس as "learn this verb" items before the stories; negation review as القواعد 2); L6 listening "تحديات الهجرة"; L8 culture "كل عام وأنتم بخير", Coptic fasting, readings on Ramadan and the Amazigh New Year; L10 culture "الجامعة والصداقة بين الجنسين", listening and reading on university education.

## LIMITS

- The Press PDFs and pages were read through WebFetch's summarizer, because the egress proxy refuses direct download from press.georgetown.edu (403 in round 1). Arabic was read from OCR-garbled extraction. The al-Husayn reading in finding 4 rests on the consistent letter-pair swap seen across S2, not on a clean copy.
- S6 to S9 were not re-fetched in round 2. The finding 5 fix was checked against the round 1 fetch text.
- No code, tests, or build apply to this TO.
- The derived vocabulary topic areas were checked for count, duplication, and fit with published headings only, not against the books.
