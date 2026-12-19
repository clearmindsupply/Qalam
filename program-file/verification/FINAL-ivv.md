VERDICT: FAIL | FINAL | MER-06 whole-program audit | head 646cc99 (test build 4 source 83b1301, later commits docs only) | confidence: high

Scope: Charter AC-1 to AC-12 as amended by rulings; Task Orders TO-01 to TO-26; every ruling R-01 to R-65; the ledger; the verification records; the test build 4 artifacts and read-me; the TO-25 backlog; Arabic, IP and context spot checks; the standard sweep. Every check ran in a clean `git archive` export of 646cc99 at /tmp/final, node_modules symlinked to /home/claude/qalam/node_modules, nothing installed. No deliverable was edited, nothing was committed or pushed, no agent was dispatched. The repo's only local change (two uncommitted ledger lines, 12:17) was read and left as is.

Why FAIL: three criteria are NOT MET (AC-1, AC-11, and the unit-test half of AC-3 and AC-4), each a MAJOR finding. The product itself checks out: the dist and both installers rebuild byte for byte to the build 4 hashes, every content count meets its criterion, the Arabic and IP spot checks are clean, and the read-me's checkable claims hold except two MINOR misstatements.

## Acceptance criteria (as amended)

| AC | Result | Evidence |
|----|--------|----------|
| 1 `npm run check` exits 0 (R-22: judged on a quiet machine and in CI) | NOT MET | Export, quiet host (load 0.1 to 1.5): typecheck, lint, format, vitest (29 files, 281 tests), build all exit 0; `playwright test` 168 passed, 1 failed, exit 1: xp.spec.ts:148 "at 390x844, crossing the goal bursts inside the top bar" (dot opacity 0 at :197). Not a pen-writing timeout. Rerun alone 5 times: 2 failed, 3 passed. CI run 47818446912 on 646cc99 (same source as build 4): Browser tests failure, retry.spec.ts:312 "F-7 ... at 390x844" failed on the attempt and the retry (W2 pad 221 < 240 at :358), dragdrop.spec.ts:91 flaky. The build 4 commit's own run 47815767241 was cancelled. F-1. |
| 2 Non-empty New words part per lesson, one intro per word, at least one graded check per word (R-08, R-30, R-33) | MET | words.test.ts:81 "every lesson has at least one New words part ..." and :150 pen-first order pass. Recomputed (/tmp/ivv-final-scripts/facts.ts): 0 lessons without a part outside R-30 (ab-u1 only), checks >= intros in every New words part. |
| 3 Part One, Two, Three lessons list at least 18 words; keys in VOCAB with voc, tr, en; no duplicate keys. Unit test | NOT MET (data met, unit test missing for the 18-word floor) | Data: ak1 19 to 24, ak2 22 to 28, ak3 22 to 27 words; every key has voc, tr, en (facts.ts, 0 fails). vocab.test.ts:45 (no duplicates) and course.test.ts:60 (tr, en) pass. No test asserts 18: course.test.ts:78 asserts `words.length > 0`; `git log --all -S"toBeGreaterThanOrEqual(18)"` finds none ever. F-2. |
| 4 Part Two and Three cover every INTEL-map chapter in order; each lesson has 6+ dialogue lines, five non-empty parts, one 5+ word sentence. Unit test | NOT MET (data met, unit test incomplete) | Data: 10 lessons each, titles in map order (MER-02-intel.md:105-114, :138-147 against facts.ts titles); dialogue ak2 11 to 12, ak3 12; five or more non-empty parts; 5+ word sentence in every lesson. Tested: course.test.ts:124 (5+ words), :75 (four authored parts) plus words.test.ts:81 (New words). Not tested: the dialogue floor (course.test.ts:77 asserts 4, not 6) and map coverage or count. F-2. |
| 5 Every written word passes the per-word scorer test, all modules | MET | course-writing.spec.ts 50 of 50 in the full local run (9.3 min, no rerun) and in CI run 47818446912 (failures there are retry.spec and dragdrop.spec only). |
| 6 Path: banners, unit headers, one node per part, states, highlighted next, keyboard. E2e | MET | path.spec.ts:53, :80, :112, :145, :188, :217, :226, :252, :291 all pass locally and in CI. |
| 7 Intro cards speak through speech.ts; choose items graded and recorded to review. E2e | MET | words.spec.ts:67 (spoken from `e.voc` at :87, review keys `choose|` present and `intro|` absent at :179-181), :197, :220 pass. |
| 8 Original content; 30+ sentence spot check per new module, no CRITICAL | MET | Module language reviews: TO-08, TO-09, TO-10, TO-11, TO-12, TO-13 records (all closed PASS or PASS WITH FINDINGS); later content edits re-checked in TO-22 (R-44 F2, R-45, R-50). This audit: 20 sentences clean, IP M3 over all modules clean, M4 on 5 dialogues clean (spot checks below). |
| 9 Settings shows version and a reproducible fingerprint (R-09) | MET | words.spec.ts:290 passes. Build 4 page in headless Chrome: "Version 0.2.0, source 46a7823", as the read-me says. |
| 10 `npm run build:windows` reproducibly builds the installers (x64 and ARM64, R-11) that install offline, make shortcuts, launch, replace on re-run (R-15, R-16 revised, R-18, R-20, R-24) | MET (with F-5) | Export rebuild, exit 0: x64 664a2a5c..., arm64 7a09ce2e..., Qalam.html ab1b9003..., `cmp` identical to /home/claude/out/v0.2.0-test.4/. Wine x64, fresh prefix: no Edge, exit 3, Qalam.html written, no shortcuts (R-15); stand-in msedge.exe and Local State last_used "Profile 2", tampered Qalam.html: exit 0, file restored to ab1b9003, Desktop and Start menu Qalam.lnk target msedge.exe with `"--profile-directory=Profile 2" --app=file:///C:/users/root/AppData/Local/Qalam/Qalam.html`. Launch path tested end to end in TO-06 second IV&V; not repeated (--no-launch). Reproducibility depends on the caller's Go environment (F-5, reproduced). |
| 11 Pre-release with both assets; README "Install on Windows" (R-31) | NOT MET | README.md:13-50 has the section and says test builds come by message. `gh api repos/clearmindsupply/Qalam/releases` returns 0 releases and `git/matching-refs/tags` 0 tags (authenticated: repo private, readable). R-31 still requires "cuts a numbered test pre-release"; LEDGER line 181 records creation blocked; no ruling waives D8. context/06-status.md:48 lists it as left. F-3. |
| 12 CHANGELOG and README updated; plain, sentence case, no em dashes | MET | CHANGELOG.md Unreleased lists build 4 (lines 33-45); 0 em dashes in README, CHANGELOG, CONTRIBUTING, context/; src sweep below. |

## Task Orders

| TO | Final record | Result | Closure basis |
|----|--------------|--------|---------------|
| 01 | TO-01-ivv-r2 | PASS WITH FINDINGS (5 MINOR) | IV&V. Minors never fixed (open item O-3). |
| 02 | TO-02-ivv-r3 | FAIL (1 MAJOR, 2 MINOR) | Parked by R-18. R3-1 built (main.go:132, Wine shortcut quoted). R3-2, R3-3 wait for the Brief's Surface test plan. |
| 03 | TO-03-ivv-r3 | PASS WITH FINDINGS (4 MINOR) | IV&V; second check substituted by R-19. H1 to H3 met in the build (ci.yml:40-52, main.go:119-121, :141); H4 harness wording only. |
| 04 | TO-04-ivv-r2 | PASS WITH FINDINGS (5 MINOR) | IV&V. Spec minors superseded by the built path (N2: li role="none", CoursePath.tsx:400; N1: no overflow, path.spec.ts:291). |
| 05 | TO-05-ivv-r3 | PASS WITH FINDINGS (R3-1) | IV&V; R3-1 fixed in TO-22 (progress.ts:76, R-44 F5), verified TO-22-ivv AC 9. |
| 06 | TO-06-ivv-r3 and TO-06-ivv-second-r2 | PASS WITH FINDINGS (2 + 2 MINOR) | IV&V, both keys. Four minors still open in the code (F-5). |
| 07 | TO-07-ivv-r2 | PASS WITH FINDINGS (1 MINOR) | IV&V; minor to TO-25 by R-65. |
| 08 | TO-08-ivv-r2 | PASS | IV&V. |
| 09 | TO-09-ivv-r2 | PASS WITH FINDINGS (N1) | IV&V; N1 ruled by R-30. |
| 10 | TO-10-ivv-r2 | PASS WITH FINDINGS (1 MINOR) | IV&V; duplicate keys cleared at merge (vocab.test.ts:45 passes). |
| 11 | TO-11-ivv-r2 | PASS WITH FINDINGS (1 MINOR) | IV&V; same. |
| 12 | TO-12-ivv-r2 | PASS | IV&V; merge hazards (الأمازيغية, الماضي) resolved (vocab-ak2b.ts:118, :200). |
| 13 | TO-13-ivv-r2 | PASS | IV&V; يكتب restored (vocab-ak3a.ts:61). |
| 14 | TO-14-ivv-r2 | PASS WITH FINDINGS (2 MINOR) | IV&V; both closed by TO-26 (context cites R-26; feat/full-course is on origin). |
| 15 | TO-15-ivv | PASS WITH FINDINGS (3 MINOR) | IV&V. Minors 1 and 2 never corrected (O-3); 3 moot (Part Two lessons 13 to 17 s each in this run). |
| 16 | none | no IV&V record | Closed by PM on CI (PR #14 green at d20027d) and a quiet-host run. No ruling. Not a closure the protocol allows (F-7). |
| 17 | TO-17-ivv | PASS WITH FINDINGS (6 MINOR) | IV&V; minors fixed in TO-22 (R-44), verified TO-22-ivv AC 9. |
| 18 | TO-18-ivv | PASS WITH FINDINGS (3 MINOR, 6 obs) | IV&V; fixed in TO-22 (R-45), verified TO-22-ivv AC 10. |
| 19 | TO-19-ivv-r4 PASS WITH FINDINGS; TO-19-ivv-second FAIL (F-1 MAJOR) | FAIL on the second key | Closed by PM and re-scoped by R-54 to TO-24, which closes F-1 and F-2 (TO-24-ivv-b AC 3, AC 4; TO-24-ivv-r3 PASS). |
| 20 | TO-20-ivv | PASS WITH FINDINGS (13 MINOR) | IV&V; built in TO-21 (R-43), verified TO-21-ivv-logic AC 2 and TO-21-ivv-ui. |
| 21 | TO-21-ivv-r2 | PASS WITH FINDINGS (4 MINOR) | IV&V; N-3 ruled, N-1, N-2, N-4 to TO-25 (R-64). |
| 22 | TO-22-ivv | PASS WITH FINDINGS (3 MINOR) | IV&V; R-53 (F-1 fixed in TO-21, words.test.ts:626). |
| 23 | TO-23-ivv-r2 | PASS WITH FINDINGS (3 MINOR) | IV&V; built in TO-21 (R-58). |
| 24 | TO-24-ivv-r3 PASS (A); TO-24-ivv-b PASS WITH FINDINGS (B) | PASS, both keys | IV&V; B F-1, F-2 fixed per R-59 and re-checked in r2 and r3. |
| 25 | none | not issued | Backlog order after Cal's test pass (R-64, R-65). Parked by ruling. |
| 26 | none | no IV&V record | Closed by PM read-through (uncommitted ledger line 12:17), "final audit covers it". This audit covers it: AC 1 (12 storage keys, diff clean), AC 2 (counts recomputed), AC 3 (02 quotes R-54), AC 4 (every R number exists), AC 5 (bundle = folder + header) all hold; two stale facts (F-8). |

MAJOR or CRITICAL findings never closed: none from the verification records. Every MAJOR in every round is CLOSED in a later round of the same lineage, or carried by ruling and then closed: TO-02 R3-1 (R-18, built), TO-19 second F-1 (R-54, closed by TO-24). The three MAJORs in this record are new.

## PM overrides and narrowings of IV&V by ruling (for the top of the Brief)

1. R-18: TO-02 round 3 FAIL (R3-1 MAJOR) parked at the round cap, baseline accepted with limits. R3-2 and R3-3 deferred to the Brief's Surface test plan, not yet written.
2. R-19: the protocol's high-stakes second IV&V of TO-03 (security baseline) replaced by TO-06's second IV&V of the installer.
3. R-20: TO-06 round 1 F6 (IN-14 wording, bare-name kernel32 load) waived; showing the previous version dropped.
4. R-22: browser-test timeouts during the program not counted as failures when the test passes alone or in CI. Narrows every per-order AC-1 judgment; final AC-1 still on a quiet host and in CI.
5. R-23: Part Three started before Part Two passed its gates, against R-07.
6. R-24: IN-01 wording waived for genrsrc (IV&V verified its output).
7. R-30: AC-2 amended in response to TO-09 round 2 N1.
8. R-31: TO-05 R2-1 to R2-3 and the TO-07 round 2 minor shipped in later builds.
9. R-37 and R-44: test build 2 shipped TO-17 with its six MINOR findings open (fixed in build 3).
10. R-49: pre-committed that a round 4 wording failure on TO-19 would be settled by PM ruling (not triggered).
11. R-53: TO-22 F-1 accepted into build 3, fixed in TO-21.
12. R-54: TO-19 closed after its second independent IV&V failed (F-1 MAJOR); the key control re-scoped to TO-24.
13. R-56: overrode R-55's first-option rule for TO-23 F-3.
14. R-60: TO-24 round 2 O-1 (a key typed one character at a time into Workspace ID is stored less one character) needs no action.
15. R-61: TO-21 phone-width limits accepted before its IV&V, including the 240 px pad floor at 360x780 (TO-23 round 2 N-2).
16. R-64: TO-21 round 2 N-1 ruled a phone-width limit "that does not occur on the Surface in landscape", though the record measures it at 760 px and under, which a half-screen snap reaches (F-4); N-3 settled by 1368 px standing in for 1440 px; N-1, N-2, N-4 deferred.
17. R-65: TO-07 round 2 MINOR deferred to TO-25.
18. Red team, not IV&V: R-38 (RT-06 major dev-tool updates deferred, risk accepted) and R-41 (RT-07 extra msedge.exe folder check not required).
19. Baseline overrides: R-15 (IN-16 success dialog, IN-11 Edge-missing deviation) and R-16 (the baseline's ban on --profile-directory).
20. Closed without IV&V and without a ruling: TO-16 and TO-26 (F-7).

## Open items: TO-25 backlog completeness

R-64 and R-65 list: TO-21 r2 N-1, N-2, N-4; bread, tea, bed Recall prompts (R-50); m1-l1 Hello cue and an ak2-l1 question (R-45); Edge online voices line and README paragraph split (R-58, R-60); dev-tool major updates (R-38); TO-07 r2 focus ring (R-65). Each is still open at the head (README.md:176 is still one paragraph; no online-voices line; retry and dragdrop specs as in F-1).

Open MINOR findings in the verification records that are missing from the backlog:

- O-1. TO-06-ivv-r3 H1: "but 1 shortcut(s) were skipped" (tools/windows/main.go:152) and "These shortcuts were skipped:" for one (main.go:145). Open.
- O-2. TO-06-ivv-r3 H2: `rmSync(out)` still runs after the dist guard (tools/build-windows.mjs:33-36 then :55), so a guard failure leaves the old dist-windows/ in place; guard.go is not listed in tools/windows/README.md:5. Open.
- O-3. TO-06-ivv-second-r2 R2-1: GOENV and GOFIPS140 not pinned (build-windows.mjs:78-88). Reproduced: `GOFIPS140=latest npm run build:windows` gives x64 e5863608..., arm64 38cfbff0... instead of the build 4 hashes. Open.
- O-4. TO-06-ivv-second-r2 R2-2: the Edge start failure message embeds Go's raw error (main.go:143, `err.Error()`). Open.
- O-5. TO-01-ivv-r2 MINOR 1 to 5: MER-02-intel.md errata still present ("8 to 12" at :29 and :224, "Jaami' al-Husayni" at :58, "Ramadan greetings" at :112, "character-for-character" at :134, provenance at :4). Open, documentation only.
- O-6. TO-15-ivv MINOR 1 and 2: the report's claim that Playwright allows duplicate titles, and the undocumented jitter change. Open, report only.

Also open, not backlog items but due elsewhere: R-18's R3-2 and R3-3 in the Brief's Surface test plan; Surface check S-1 (MER-02-security section 03); Cal's GitHub two-factor confirmation (R-11, AR-9; no ledger line); observations without a disposition (TO-24 A O-1 planted `qalam.claude.v1` in sessionStorage left, B O-5 `writingsuggestions`; TO-22 O-1 build 2 review keys of re-vowelled sentences skipped, O-2 390 px row affordance; TO-21 r2 O-1 streak walk from a 2000-01-01 key).

## Spot checks

Arabic, Part Two (10 dialogue lines, seeded sample) and Part Three (10). Grammar, vowelling, translation:

| Line | Check |
|------|-------|
| alkitaab2a.ts:90 نَعَم، المَكْتَبَةُ قَرِيبَة. وَفي الحَيِّ مَخْبَزٌ وَمَطْعَمٌ صَغِير. | Correct; fronted predicate with indefinite subject. |
| alkitaab2a.ts:275 النّادِي الَّذِي تَتَكَلَّمُ عَنْهُ لَيْسَ بَعِيدًا عَنْ بَيْتِي ... | Correct; relative with resumptive عنه, ليس with accusative. |
| alkitaab2a.ts:436 ثَلاثِينَ دُولارًا، وَأَحْضَرَ لِيَ البائِعُ كِيسًا ... | Correct; accusative answer, helping vowel on لِيَ before the article. |
| alkitaab2a.ts:589 سَهْل! وَأَيْنَ سَتَكُونُ الحَفْلَة؟ | Correct. |
| alkitaab2a.ts:762 الصَّدِيقانِ الحَقِيقِيّانِ يَتَفاهَمان. | Correct dual agreement; "True friends" generalizes the dual, acceptable. |
| alkitaab2b.ts:177 كَيْفَ الحَياةُ في الغُرْبَة؟ هَلْ تَشْتاقُ إِلى عَمّان؟ | Correct. |
| alkitaab2b.ts:309 هُناكَ وُلِدَ ابْنُ بَطُّوطَة، الرَّحّالَةُ المَشْهُور. | Correct; fact right (Tangier). |
| alkitaab2b.ts:602 لَنا مُراسِلُونَ في كُلِّ مُدُنِ البَلَد ... | Correct. |
| alkitaab2b.ts:608 وَما الخَبَر؟ | Correct. |
| alkitaab2b.ts:783 سَأَزُورُكِ هُناك، وَسَنَرى الجامِعَةَ مَعًا! | Correct; feminine suffix to Nadia. |
| alkitaab3a.ts:409 كانَتْ جَدَّتِي تَحْكِي لَنا حِكايَةً كُلَّ لَيْلَةٍ وَنَحْنُ في الفِراش. | Correct; habitual كان + imperfect, circumstantial clause. |
| alkitaab3a.ts:458 يا أَيُّها المُسْتَمِعُون، اُكْتُبُوا لَنا ... | Correct; nominative after أيها, hamzat wasl imperative. |
| alkitaab3a.ts:573 قُلْتَ إِنَّكَ زُرْتَ فاسَ الأُسْبُوعَ الماضِي ... | Correct; قال + إنّ, diptote فاسَ. |
| alkitaab3a.ts:757 كَثِيرٌ مِنْهُمْ يَبْحَثُونَ عَنْ عَمَلٍ وَلا يَجِدُونَه. | Correct. |
| alkitaab3a.ts:770 بَعْضُهُمْ يُرِيدُ أَنْ يُهاجِر، وَبَعْضُهُمْ يُفَضِّلُ أَنْ يَبْقى ... | Correct; subjunctive after أن. |
| alkitaab3b.ts:478 تُرْجِمَتْ رِواياتٌ عَرَبِيَّةٌ كَثِيرَةٌ ... وَوَجَدَتْ قُرّاءً جُدُدًا. | Correct; passive, non-human plural agreement, triptote قُرّاءً. |
| alkitaab3b.ts:605 حُقُوقٌ وَواجِباتٌ مُتَساوِيَةٌ ... مَهْما كانَ دِينُهُمْ ... | Correct. |
| alkitaab3b.ts:644 وَهَلْ تَغَيَّرَ شَيْءٌ في الحَيّ؟ | Correct. |
| alkitaab3b.ts:749 هٰذِهِ آخِرُ حَلْقَةٍ في سِلْسِلَتِنا ... | Correct. |
| alkitaab3b.ts:755 حَرارَةُ الصَّيْفِ تَرْتَفِعُ سَنَةً بَعْدَ سَنَة. | Correct. |

Four generated exercise sentences (ak2-l1 written, ak2-l6 together, ak3-l5 written, ak3-l9 listen) speak with the joining vowel (مِنَ الجامِعَة, مِنَ الشَّباب) and translate correctly. Result: 0 CRITICAL, 0 MAJOR, 0 MINOR.

IP rule, 5 dialogues (ak2-l3, ak2-l8, ak3-l2, ak3-l7, ak1-c10):
- M3 name check, scripted over every src/course file (/tmp/ivv-final-scripts/m3.py): no Tier A name. One fold hit, `aṭ-ṭarīq` "the road" (vocab-ak2a.ts:72), a non-person use. Mona appears only in Part One, never with Ibrahim or Ghassan; no engagement story in any module (grep for خطوب، خطيب، engag, fianc: 0).
- Speakers: Salma and Ziyad, Nadia and Yusuf, Rana and Nabil, Lina and Faris, Mona and Omar. All Qalam's own.
- M4 exact-phrase web search of each dialogue's longest line (quoted, unvowelled): هناك شال أحمر عند ذلك البائع; المعمول معروف في العيد وفي الفصح; موضوع حلقتنا اليوم المرأة والعمل; يرى آخرون أن الدين مصدر مهم للقيم والقوانين; في البداية كانت صعبة، لكني تعلمت الكثير + وأمي تقول إنها فخورة بي. 0 hits tie any line to Al-Kitaab (shop pages, encyclopedia and news pages only).
- Result: PASS for all 5.

Context bundle /home/claude/out/qalam-context.md against the code (15 facts):
1. Bundle equals README and 01 to 06 plus its header (diff differs only by separators). Holds.
2. Build 1 to 4 hashes in 06: all 12 match the files in /home/claude/out and the committed dist at d20027d, e06c975, aa8eeda, 83b1301. Holds.
3. Build 4 Settings "source 46a7823": headless Chrome. Holds.
4. 5 modules, 48 units, 403 parts, VOCAB 1180, 9 drills (facts.ts). Holds.
5. 24 badges (BADGES.length; Achievements renders 24 in Chrome). Holds.
6. Daily goals 30, 60, 90, 120, default 60 (settings.ts:7, :48). Holds.
7. Streak at 10 XP, rest day every 7, at most 2 (stats.ts:22-26). Holds.
8. RETRY_LIMIT 1 (tries.ts:10). Holds.
9. Review after 1, 3, 7, 14, 30 days (review.ts:20). Holds.
10. Finish 5 XP, 5 more for perfect, pen item min(6, 1 + words) (stats.ts:73-84). Holds.
11. 12 storage keys, no others (grep diff against 02). Holds.
12. Fingerprint is the first 7 hex digits of SHA-256 over src/** and package.json (vite.config.ts:20-36). Holds.
13. First run credits backfill XP and stores earned badges silently (measured in Chrome). Holds.
14. Build 4 CI "Lint, types, unit tests, build and Installer tests green; Browser tests running" (06). Stale: that run was cancelled and the same source now fails Browser tests in CI (F-8).
15. 06 Open, TO-25 list: lacks R-65's TO-07 focus ring item (F-8).

## Build 4 artifacts and read-me

- Rebuild from the export (git initialized in /tmp/final so the build's dist and .syso guards have a base): `npm run build:windows` exit 0. All three files `cmp` identical to /home/claude/out/v0.2.0-test.4/ and equal to the read-me's SHA256 block. dist/index.html also equals `git show 83b1301:dist/index.html`.
- Read-me claims checked in headless Chrome on the build 4 Qalam.html (/tmp/ivv-final-scripts/readme-check.cjs): Settings line; goals 30, 60, 90, 120 XP in Goals and motion; Motion Full and Reduced; Badges count in the top bar opens #/achievements/badges; 24 badges; Keep writing on Practice and at the end of the path; key field empty; 0 page errors, 0 requests outside file:, data:, blob:. All PASS. Keep writing from the complete screen, the retry rules and streak rules hold by gamify.spec, retry.spec and xp.spec (passed locally), and by stats.ts.
- "Older builds cannot load them": build 3's backup.ts refuses version > 1 with NEWER (aa8eeda src/core/backup.ts:120). Holds.
- "Your streak and XP start today. Badges you have already earned ... appear the first time you earn XP or finish a part in this build." Wrong (F-6).
- "Phone-width windows (under about 400 px)" understates the measured limit (F-4).

## Standard sweep (src, non-test)

- Em dashes: 0 in src and in dist. En dashes: 2 (PenLab.tsx:77, :105, empty-value marks, pre-existing).
- Exclamation marks: 0 in UI strings. 185 string literals with "!" are course content (dialogue lines, their translations, imperative glosses such as 'write! (to a group)'), natural to the language taught.
- Sentence case: a scan for Title Case in short UI strings found only product names (Claude Sonnet 5.5, Qalam Rounded) and sentence starts. Installer copy (Go) has one breach: "shortcut(s)" (O-1).

## FINDINGS

- [MAJOR] F-1. AC-1 is not met on a quiet host or in CI, and test build 4 shipped without a green CI run.
  - Local: xp.spec.ts:148 at 390x844 failed in the full run and in 2 of 5 runs alone. Cause, measured: the test reads `drawer-open`'s `startTime` (xp.spec.ts:168) while the animation can still be pending, so `startTime` is null, `wait` goes negative and the dots are read inside their 1100 ms delay. A copy that waits for `open.ready` first passed 6 of 6. The product's burst is not at fault.
  - CI 47818446912 (646cc99): retry.spec.ts:312 at 390x844 fails on the attempt and the retry, W2 pad 221 against 240 (:358), on the runner's fonts (this host gives 240). dragdrop.spec.ts:91 is flaky (TO-21 r2 N-4).
  - CI 47815767241 (83b1301, the build 4 commit) was cancelled; the ledger has no CI line for BUILD-4.
  - Fix: (a) xp.spec.ts:168, `await open.ready` (or wait until `open.startTime !== null`) before computing `wait`; (b) retry.spec.ts:308, run the 390x844 case non-strict like 360x780, as R-61 makes phone widths a stated limit, or give W2 a pad floor that does not depend on font metrics; (c) bring TO-25's N-4 fix forward (`await settle(page)` after dragdrop.spec.ts:106); (d) rerun `npm run check` on a quiet host and get a green CI run on the head, and record both in the ledger before the Brief.
- [MAJOR] F-2. AC-3 and AC-4 name a unit test that does not exist for three of their conditions: at least 18 words in every Part One, Two and Three lesson; at least 6 dialogue lines in every Part Two and Three lesson; and Part Two and Part Three each covering all 10 map chapters in order. The content meets all three today.
  - Fix: in src/course/course.test.ts add (1) for MODULE_AK1, MODULE_AK2, MODULE_AK3 lessons `expect(l.words.length, l.id).toBeGreaterThanOrEqual(18)`; (2) for MODULE_AK2 and MODULE_AK3 lessons `expect(l.dialogue.length, l.id).toBeGreaterThanOrEqual(6)`; (3) `expect(MODULE_AK2.lessons).toHaveLength(10)` and the same for MODULE_AK3, with each lesson's number equal to its map row (1 to 10). Rebuild dist only if source changes (tests are outside the fingerprint).
- [MAJOR] F-3. AC-11 and D8: no GitHub pre-release or tag exists (0 releases, 0 tags on origin). R-31 keeps the pre-release; the block is recorded in the ledger, not ruled.
  - Fix: create pre-release v0.2.0-test.4 on 83b1301 with Qalam-Setup-x64.exe, Qalam-Setup-arm64.exe and Qalam.html and the read-me's SHA256 block as notes, from an environment that can (Cal in the GitHub web UI, or a session with release rights). Or the PM rules, with Cal's written acceptance, that chat delivery replaces D8 and AC-11 for test builds, and the Brief says so.
- [MINOR] F-4. Build 4 read-me, Known limits: "Phone-width windows (under about 400 px) can squeeze the pad" omits the R-64 N-1 limit measured at 760 px and under (the Keep writing toast covers the top of the pad for 3 s, and a pen-down there lands on the toast). The Surface at 1368 px snapped to half the screen is under 760 px. R-64's "does not occur on the Surface in landscape" holds only for a full-width window.
  - Fix: next read-me: "In a window 760 px wide or less, such as Edge snapped to half the screen, the Keep writing toast can cover the top of the pad for 3 seconds." Amend R-64's wording to "full-width window".
- [MINOR] F-5. Four installer minors from TO-06's two lineages are still in the code and missing from TO-25 (O-1 to O-4). One affects AC-10's reproducibility claim: `GOFIPS140=latest` changes both exe hashes.
  - Fix, each as its record says: build-windows.mjs env add `GOENV: 'off'` and `GOFIPS140: 'off'`; main.go:143 drop `err.Error()` and name the Edge path; main.go:152 and :145 singular and plural wording; move `rmSync(out ...)` above the dist guard; list guard.go in tools/windows/README.md:5. Add them to TO-25 by ruling.
- [MINOR] F-6. Build 4 read-me, Before you install, item 3 misstates the first run. Measured on the build 4 page with build 3 progress only (ab-u2 finished): at the first Home render, before any XP, `qalam.badges.v1` holds letters-ab-u2 and perfect, the pill reads "Badges: 2 earned, new", and stats hold `backfill: 76`. So earned badges appear at once, silently, and finished parts count toward XP and level.
  - Fix: next read-me (or a note to Cal now): "Badges you already earned are added when you first open this build, without a celebration, and your finished parts count toward your XP and level. Your streak starts today."
- [MINOR] F-7. TO-16 and TO-26 closed without an IV&V record and without a ruling. TO-16's work was later exercised by every IV&V on trees that contain it; TO-26 is covered by this record. The TO-26 CLOSED and FINAL DISPATCHED ledger lines are uncommitted.
  - Fix: one ruling recording both closures and their evidence (PR #14 CI at d20027d for TO-16; this record for TO-26); commit the ledger lines.
- [MINOR] F-8. context/06-status.md (and the bundle and Project copy) carry two stale facts: build 4 CI "Browser tests running" (cancelled at 83b1301; failing at 646cc99), and the TO-25 list without R-65's TO-07 focus ring item.
  - Fix: at the next context refresh, set build 4's CI line from the run that goes green under F-1, add the TO-07 item, regenerate the bundle and the Project copy.
- [MINOR] F-9. Open documentation minors outside TO-25: TO-01 r2 MINOR 1 to 5 in MER-02-intel.md (O-5) and TO-15 MINOR 1 and 2 in its report (O-6).
  - Fix: apply each record's text, or a ruling that closes them as superseded baseline and report text.

Count: CRITICAL 0, MAJOR 3, MINOR 6.

## CHECKS RUN (exit codes in brackets)

```
git -C /home/claude/qalam rev-parse HEAD                      646cc99 [0]; git diff --stat 83b1301 HEAD: context/ and program-file/ only [0]
git archive HEAD | tar -x -C /tmp/final; ln -s .../node_modules  [0]
CHROME_PATH=/usr/bin/google-chrome npm run check (/tmp/final)  [1]: tsc 0, eslint 0, prettier 0, vitest 29 files 281 passed,
                                                                 vite build 0, playwright 168 passed 1 failed (xp.spec.ts:148 390x844), 18.2 min
  tail: "1 failed [chromium] › tests/e2e/xp.spec.ts:148:3 › at 390x844, crossing the goal ... 168 passed (18.2m)"
playwright test xp.spec.ts -g "at 390x844, crossing the goal", 5 runs alone   [1, 1, 0, 0, 0]
same test with `await open.ready` (scratch copy, removed), 6 runs              [0, 0, 0, 0, 0, 0]
diagnostic spec (scratch, removed): drawer-open startTime null at read time, burst pieces in delay, opacity 0  [0]
sha256 dist/index.html (export, HEAD, 83b1301)                 ab1b9003... x3 [0]
gh api .../actions/runs?branch=feat/full-course                [0]: 47815767241 83b1301 cancelled; 47818446912 646cc99 failure
gh api .../actions/jobs/146627449844/logs                      [0]: retry.spec.ts:312 failed twice (W2 221), dragdrop.spec.ts:91 flaky, 167 passed
gh api repos/clearmindsupply/Qalam/releases --jq length        0 [0]; git/matching-refs/tags 0 [0]; repo private true [0]
npx vite-node /tmp/ivv-final-scripts/facts.ts                  [0]: units 48, parts 403, VOCAB 1180, badges 24, drills 9, fails 0
npx vite-node /tmp/ivv-final-scripts/sent.ts                   [0]
python3 -I /tmp/ivv-final-scripts/m3.py /tmp/final             [0]: Tier A 0 (one non-person fold hit)
python3 -I longest.py (5 lessons)                              [0]; WebSearch x5 exact phrase: 0 tied hits
git init/commit in /tmp/final; npm run build:windows           [0]: 664a2a5c / 7a09ce2e / ab1b9003; cmp with out/v0.2.0-test.4 [0 x3]
GOFIPS140=latest npm run build:windows                         [0]: x64 e5863608..., arm64 38cfbff0... (differs); rebuild restored [0]
wineboot; xvfb-run wine Qalam-Setup-x64.exe --quiet --no-launch  no Edge [3]; stand-in Edge + Local State "Profile 2" [0]
strings -el Qalam.lnk (Desktop, Start menu)                    quoted --profile-directory, --app=file:///...Qalam.html
node readme-check.cjs out/v0.2.0-test.4/Qalam.html             [0]: 11 PASS
node backfill.cjs out/v0.2.0-test.4/Qalam.html                 [0]: badges stored at first render, backfill 76
sha256sum out/v0.2.0-test.{1..4}/*                             12 hashes = context 06 and ledger
grep sweeps: U+2014 src 0, dist 0; U+2013 src 2 (PenLab); "!" UI 0; Title Case scan 0 UI hits
grep "8 to 12|Ramadan greetings|Husayni|character-for-character" MER-02-intel.md  4 hits (O-5)
grep GOENV|GOFIPS140 build-windows.mjs  none; grep "shortcut(s)" main.go  :152 (O-1, O-3)
```

## LIMITS

- Chrome on Linux stands in for Edge on Windows; Wine x64 for Windows (ARM64 not runnable). No Surface, pen, real voice or screen reader.
- The installer launch path was run with --no-launch; TO-06's second IV&V ran the .lnk end to end.
- One full `npm run check` was run. Flake rates rest on 6 local runs of one test and one CI run with its retry.
- The claude.ai Project copy of the context bundle (claude/qalam-context.md) is not reachable from this session; only /home/claude/out/qalam-context.md was checked.
- Earlier rounds' measurements were spot-checked through later records and the code at the head, not all re-run.
- The diagnosis in F-1 (a pending animation) rests on the scratch test passing 6 of 6 with `open.ready`; the CI failure in retry.spec was read from the log, not reproduced (this host gives 240 px).
