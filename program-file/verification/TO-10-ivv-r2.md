VERDICT: PASS WITH FINDINGS | TO-10 | round 2 | confidence: high

Scope: the round 1 findings (verification/TO-10-ivv.md: 2 MAJOR, 8 MINOR) plus everything the fix touched. Deliverable: worktree /home/claude/wt/TO-10, branch wt/TO-10, new commits 2e46319 (content) and 4cb4b4e (dist rebuild) on top of cc65760. The fix diff changes src/course/alkitaab2a.ts, src/course/vocab-ak2a.ts and dist/index.html only. The seat's claims are in "Fix round 1" of reports/TO-10-report.md. IV&V did not change any tracked or untracked file in the worktree (`git status --short` shows only the pre-existing node_modules symlink). The one exception: IV&V deleted test-results/, the gitignored Playwright output that its own timed-out runs had written there.

Summary: both MAJOR findings are closed, and the three case forms are now visible. Seven of the eight MINOR findings are closed. The one still open is the cross-seat duplicate keys, which the PM resolves at merge. Every new or changed line is correct Arabic. vitest passes, M2 has 0 misses, the dist rebuild matches the commit byte for byte, and the Part Two scorer spec passes.

| AC | Result  | Evidence |
|----|---------|----------|
| 1  | MET     | Five lessons, numbers 1 to 5. Words: 27 / 24 / 28 / 27 / 26, 0 missing from VOCAB. Dialogue lines: 11 / 11 / 12 / 12 / 11, Ziyad (m) and Salma (f). Parts: L4 is now 8 / 7 / 8 / 7, the others are unchanged (7 to 9 items each). Longest line: 12 words (L2 D4, L2 D7, L4 D9). VOCAB_AK2A: 153 entries. |
| 2  | MET     | IV&V M2 script, exact method: 0 misses in all five lessons. Seat script reports/TO-10-m2-check.ts, rerun by IV&V: "TOTAL MISSES: 0 (sentences-only pass: 0)". |
| 3  | MET     | L3, من الـ + verbal noun: D7 (alkitaab2a.ts:413) مِنَ الصَّعْبِ دَفْعُ أَرْبَعِينَ دُولارًا, and `possibleTomorrow` (:353) من الممكن الذهاب إلى السوق غدا. L4, أب/أخ in idafa: accusative D3 (:560) أَدْعُوكَ وَأَخاكَ, nominative D9 (:586) وَأَبُو العَرُوسِ, genitive D12 (:604) لِأَخِيكِ; exercises `inviteYouAndBrother` (:528) and `brideFatherKind` (:529). L1, L2 and L5 points are unchanged from round 1 (all present). |
| 4  | MET     | `npx vitest run`: 11 files, 82 tests passed. |
| 5  | MET     | course-writing spec "Al-Kitaab Part Two": passed (2.8m) on a snapshot of 4cb4b4e with only the test timeout lifted. Two runs in the worktree hit the spec's 180 s timeout while other agents loaded the 2-CPU host. These were timeouts, not score failures (see CHECKS and LIMITS). |
| 6  | MET     | Report fix-round notes: no web URLs consulted, and the P7 statement is repeated verbatim. |
| 7  | MET     | U+2014 and U+2013: 0 in both source files. |

Round 1 findings, disposition:

| # | Round 1 finding | Round 2 | Evidence |
|---|-----------------|---------|----------|
| M1 | [MAJOR] L3 من الـ + verbal noun | CLOSED | D7 and `possibleTomorrow` as above. New key الذهاب (vocab-ak2a.ts:92) is in L3 `words`. `hardToPay` keeps the أن + verb contrast and keeps أدفع in the lesson text. |
| M2 | [MAJOR] L4 أب/أخ in idafa | CLOSED | D3, D9 and D12 as above. New keys أبو, العروس and وأخاك; أبو is in L4 `words`. |
| 1 | [MINOR] هل ... أم | CLOSED | L2 D5 (:241) أَتَشْعُرِينَ أَنَّكِ عَرَبِيَّةٌ أَمْ أَمْرِيكِيَّة؟; heard line (:339) أَأَنْتِ عَرَبِيَّةٌ أَمْ أَمْرِيكِيَّة؟. The writing item stays, as round 1 allowed. |
| 2 | [MINOR] يفهمان بعضهما | CLOSED | L5 D10 (:758) الصَّدِيقانِ الحَقِيقِيّانِ يَتَفاهَمان. يفهمان stays in the text through `twoUnderstand`, so M2 holds. |
| 3 | [MINOR] الهوية سؤال صعب | CLOSED | `identityHard` (:198) سؤال الهوية صعب, "The question of identity is hard." |
| 4 | [MINOR] Colors match | CLOSED | (:489) ['أبيض', 'white']. |
| 5 | [MINOR] May/June | CLOSED | `inviteYouWedding` (:527) now says June in Arabic and English. |
| 6 | [MINOR] Seat M2 script | CLOSED | The script strips exactly U+064B..U+065F, U+0670 and U+0640 (codepoints decoded by IV&V), maps إ أ آ ٱ, and counts every Arabic string in parts. |
| 7 | [MINOR] Together reuse claim | CLOSED | The L1 together part now dictates the Part One chapter 13 sentence قررت أن أبقى هنا (:42). It is the same sentence as alkitaab1.ts:470; its keys are at vocab.ts:394-396. الأثاث stays in L1 text through D10 and the match. |
| 8 | [MINOR] Duplicate keys at merge | OPEN | See FINDINGS. |

FINDINGS

- [MINOR] Merge, Charter AC-3 (carried from round 1, finding 8, left for the PM as directed). Rescanned on 2026-12-06 against the uncommitted worktrees:
  - TO-08 vocab-ak1b.ts duplicates 8 keys, now all with the same voc (TO-08 changed بعد to بَعْدَ).
  - TO-11 vocab-ak2b.ts duplicates 13 keys: بوسطن, غالية, رجل, ولدت, معا, كثيرة, ليس, هدية, كم, خبر, العيد, كل عام وأنت بخير, طويلة. All have the same voc.
  - None of the four new keys (الذهاب, العروس, أبو, وأخاك) adds a duplicate.
  Fix (at merge): the second file to land deletes its copies. Keep the طويلة gloss "tall, long (feminine)", because L5 uses it for "tall" (match at alkitaab2a.ts:808).

Count: CRITICAL 0, MAJOR 0, MINOR 1.

LANGUAGE REVIEW OF NEW AND CHANGED LINES

All 9 changed or new dialogue lines and 8 new or changed exercise items were checked for grammar, vowelling, transliteration, English and naturalness. All are correct.
- L2 D5, أَتَشْعُرِينَ أَنَّكِ عَرَبِيَّةٌ أَمْ أَمْرِيكِيَّة؟: the interrogative hamza is paired with أم. The tr "a-tashʿurīna ..." matches. The English keeps a leading "And" with no وَ. That is a natural discourse rendering, and it follows round 1's own "en unchanged" fix text. Not a finding.
- L2 heard line, أَأَنْتِ عَرَبِيَّةٌ أَمْ أَمْرِيكِيَّة؟: correct.
- L3 D7, مِنَ الصَّعْبِ دَفْعُ أَرْبَعِينَ دُولارًا: دَفْعُ is a nominative subject, أَرْبَعِينَ is genitive as the masdar's complement, and دُولارًا is the accusative tamyiz. tr and English match.
- L4 D3, أَدْعُوكَ وَأَخاكَ: أخا is accusative, coordinated with the object suffix. 11 words. tr "wa-akhāka" matches.
- L4 D9, وَأَبُو العَرُوسِ دَعا أَصْدِقاءَه: أبو is nominative in idafa, العروس genitive, أصدقاءَه accusative in pausal form. 12 words. tr and English match.
- L4 D12, لِأَخِيكِ: genitive with the feminine suffix, so Ziyad is addressing Salma. tr "li-akhīki" matches.
- L5 D10, يَتَفاهَمان: form VI dual, "understand each other". It also ties to تفاهم in the title.
- Exercises, all grammatical and correctly translated:
  - قررت أن أبقى هنا
  - سؤال الهوية صعب
  - من الممكن الذهاب إلى السوق غدا
  - أدعوك إلى العرس في شهر يونيو
  - أدعوك وأخاك إلى العرس
  - أبو العروس رجل لطيف
  - word bank أَتَمَنّى لِأَخِيكَ حَياةً سَعِيدَة => "I wish your brother a happy life"
  - colors match with أبيض
- New VOCAB entries:
  - الذهاب: الذَّهاب, "going"
  - العروس: العَرُوس, "the bride"
  - أبو: أَبُو, "father of (before a noun)"
  - وأخاك: وَأَخاك, "and your brother (as an object)"
  Each voc spells its key (script check over all 153 entries: 0 mismatches). Each gloss is right and uses the existing parenthetical style.
- Story and neutrality: unchanged. D3 now invites Ziyad's brother, and D12 refers to Salma's brother (Karim, named in D1), which is consistent.

CHECKS RUN

All commands were run as `cd /home/claude/wt/TO-10 && ...` unless noted.
- `npx vitest run`: Test Files 11 passed, Tests 82 passed.
- `npx tsc --noEmit -p .`: exit 0. `npx eslint src --max-warnings 0`: exit 0. `npx prettier --check src`: "All matched files use Prettier code style!".
- Dist: the committed dist/index.html (4cb4b4e) has sha256 d8220c38...65d42a3. `npm run build` (exit 0, 540.32 kB) produced the same hash, so the rebuild is confirmed and reproducible.
- M2:
  - IV&V script /tmp/ivv-to10/check.ts, exact method: 0 misses (27 / 24 / 28 / 27 / 26 keys).
  - Dialogue-only misses, for information: L1 أجد; L2 الهوية; L3 أفضل, أدفع, من الممكن, الذهاب; L5 يفهمان. All are in the lessons' own exercise sentences, which P2 allows.
  - Seat script, rerun: 0 misses, 0 in its sentences-only pass.
- M3, rerun over 2,461 fields: one Latin hit, `tariq` in vocab[الطريق].tr (the common noun "the road", same false positive as round 1). Arabic hits: 0. The new D3, D9 and D12 add no names; Karim stays only in D1.
- M4, for the two changed lines that entered the 10-longest set (both written to IV&V's round 1 fix text):
  - "دعونا كل الأقارب، وأبو العروس دعا أصدقاءه": Wikipedia "Arab wedding", alwatan.com.sa, islamweb.net, blogs.transparent.com/arabic, gulfnews.com. No exact line; no Al-Kitaab tie.
  - "وأنا أدعوك وأخاك باسم العائلة": jewishlink.news, alukah.net, preply.com, thegospelcoalition.org, jw.org. No exact line; no tie.
  Tied hits: 0.
- Vocab: VOCAB_AK2A overrides no base key, and has no unused key.
- Scorer spec, course-writing.spec.ts -g "Part Two":
  - First worktree run, concurrent with vitest: timed out at the spec's own 180 s limit in page.evaluate. Exit 1, no score assertion reached.
  - Second worktree run, alone: timed out again at 3m06s. Host: 2 CPUs, load average 8.6 to 10.9, with other agents running Playwright and Wine.
  - Third run: on a clean `git archive 4cb4b4e` snapshot in /tmp/ivv-to10/snap (dist hash identical, node_modules symlinked), with only `test.setTimeout(180_000)` raised to 1_500_000 and the score threshold (60) unchanged. It passed: "everything in Al-Kitaab Part Two passes when written correctly (2.8m)". This covers the new written words الذهاب, وأخاك, أبو and العروس.
- Worktree cleanliness: `git status --short` shows only `?? node_modules`. IV&V removed test-results/ (gitignored), which its own timed-out runs had written.

LIMITS

- The Part Two scorer spec runs every item in the module inside one page.evaluate under a fixed 180 s timeout set in the spec. On this loaded host lessons 1 to 5 alone took 2.8m (the seat measured 2.3m). When TO-11 adds lessons 6 to 10 to the same module, the test will likely pass 180 s even on an idle machine. This is a spec matter for the PM (for example, split the module test per lesson); the content seat may not change it.
- M4 caveats from round 1 apply: the search tool does not appear to enforce exact-phrase matching.
- `npm run check` and the full e2e suite were not run. That is the integration gate (Charter AC-1).
- CHANGELOG.md is still not updated. It is not a TO-10 deliverable, and Charter AC-12 belongs to the PM.
- The duplicate-key scan reads other seats' uncommitted worktrees and may change before merge.
