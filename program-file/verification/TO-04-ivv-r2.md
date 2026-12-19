VERDICT: PASS WITH FINDINGS | TO-04 v2 | round 2 | confidence: high

Deliverable: program-file/baseline/MER-02-design.md v1.1 (working tree). Fix map: reports/TO-04-report.md, "Fix round 1". Scope: round 1 findings F1 to F16, plus everything the fix touched, against TO-04 v2.

| AC | Result | Evidence |
|----|--------|----------|
| 1  | MET    | 1.4 table gives not started, next, done, hover, focus and pressed with values, including the combined next-node `box-shadow` and its pressed form; 1.5 gives the top card, the course-complete card and the tag with its triangle. Rendered in the built app at 1440: states, green done connectors, ring and tag display as specified. |
| 2  | MET    | 1.7 (tab order, toolbar per track with Left, Right, Home, End, roving rule, E9 focus return through sessionStorage), 1.8 (one name pattern, `aria-current`), 2.4, 3.4 (Enter after Check runs Continue; one group name). Every round 1 gap is closed. One markup defect remains (N2). |
| 3  | MET    | Strings are written out in 1.3, 1.5, 1.6, 1.7, 1.8, 2.x, 3.x and section 4; the last four part labels match types.ts:6-11. Section 4 is not complete, though it says it is (N4). |
| 4  | MET    | 1440: 6-, 7- and 9-node rows on one line, no overflow, rows 191px (226px with the tag), node columns aligned (first slot at x=315 in every row). Stacks at 760px and under: 720 (9 nodes, one line), 600, 390 and 360 (7 nodes on 2 lines, 9 on 3) measured, no overflow from the path. The band from 761 to 921px overflows (N1). Intro and choose layouts are unchanged in size from round 1, where they fit. |

FINDINGS

Round 1 status
| ID | Status | Verified at |
|----|--------|-------------|
| F1 | Closed | 1.2, 1.3 meta, 1.4 88px slots, 1.8 "New words {i} of {k}", 1.10, 2.1, E8 (9-node cap). Rendered with 6, 7 and 9 nodes. |
| F2 | Closed | 1.3 single DOM tree with grid areas, built and rendered as written. Residual markup issue in N2. |
| F3 | Closed | 1.1 and E7 (`unitLabel`; number equals the Arabic ordinal; TO-09 renumbers). Residual test scope in N5. |
| F4 | Closed | (a) 3.4; (b) E9 and 1.7, consistent with App.tsx:93; (c) toolbar pattern; (d) one group name. |
| F5 | Closed | Figures recomputed and correct except one (N4). All new text in `--ink-2` or better; `--ink-3` only for non-text borders (3.52:1 on sheet, 3.63:1 on white). |
| F6 | Closed | E1 to E6 and E10. Back removed; E6's claim that the skip button renders only with `onSkip` is true (ui.tsx:207). |
| F7 | Closed | 818px content, 940px max-width, `.choose-prompt` new, 20px title, `.ex-title` 26px/700, bold banner, 191px rows (measured 191). |
| F8 | Closed | Ink edge on the next node; `#1c5737` and `#8a2a1f`; no new token. |
| F9 | Closed | All six CSS fixes present; the ring and the tag render correctly. |
| F10 | Closed | Fixed 88px slots and 180px Arabic column; الدرس الحادي عشر fills exactly 180px. |
| F11 | Closed | Stacks at 760px; 720 measured. The fix's fixed slots open a new band, N1. |
| F12 | Closed | Book, grip, star and chevron path data render as intended at 22px. |
| F13 | Closed | E10 (`sayNow(written(key), entry(key).voc)`, signatures match speech.ts:96 and vocab.ts:407-409); no setting; E7 `short`. |
| F14 | Closed | Decisions only in 3.3 and 3.4; one finished string; as-stored transliteration; DOM order matches; course-complete copy. Wireframe residue in N3. |
| F15 | Closed | 1.9 rule and 3.5 reference. |
| F16 | Closed | Version, Purpose, Scope, Limits at the top. |

New in round 2

- [MINOR] N1. Between 761 and 921px wide, 8- and 9-node rows overflow the page. Above 760px the slots stay at 88px, and a 9-node row needs 792px. At 761px the row's track is 631px, the 9-node row runs to x=857, and the page scrolls sideways (document 857px). The row content is viewport minus 130px up to the 940px cap, so 9 nodes fit only from 922px and 8 nodes from 834px. The 1.2 and section 6 claim "a 9-node row fits" holds only at 922px and wider.
  Fix: Move the three track rules of 1.10 (`.path-track {flex-wrap:wrap; row-gap:12px}`, `.path-node-item {width:70px}`, connectors hidden) into `@media (max-width: 921px)`. Keep the header and card stacking at 760px. At 761px, 9 x 70 = 630px fits the 631px track on one line. Add the 921px figure to section 6.

- [MINOR] N2. The track puts `li` elements inside `ol role="toolbar"`, which breaks list semantics. axe-core 4.14.1 on the built-app prototype (rows inside `section.path-module`, nodes named per 1.8) reports `listitem` (impact serious) on all 28 `li.path-node-item`. With `role="none"` on each `li` the same run reports no violations.
  Fix: In the 1.3 DOM tree write `li.path-node-item role="none"` (or build the track from `div` elements), and add it to the class and markup list in section 5.

- [MINOR] N3. The wireframes contradict the spec's own rules and the data. 1.2 shows "34 words, 3 of 7 parts" with three New words nodes, but R-08 and E8 give 34 words five New words nodes (9 parts). The 1.2 top card says "New words 2" while the in-path next node is the third (New words 3). 1.2 uses الفصل الرابع, "Chapter 5 Daily life" and "Follows Al-Kitaab Part One, chapters 1 to 13"; the data has الدرس الرابع for ak1-c4, "Hot summers, cold winters" for ak1-c5, and "Follows the topics and grammar of Al-Kitaab Part One, chapters 1 to 13" (alkitaab1.ts:1036). 2.1 shows كِتَابٌ, "kitābun" and "a book", while vocab.ts:93 stores كِتَاب, "kitāb" and "book", and 2.2 says `tr` is shown as stored.
  Fix: Redraw with consistent, real values. For example "Chapter 4  Food and drink ... الدرس الرابع", "24 words, 2 of 7 parts", next on New words 3, top card "Chapter 4, Food and drink: New words 3", the real `follows` text, and the intro card كتاب / كِتَاب / kitāb / book.

- [MINOR] N4. Sections 4 and 5 claim completeness they lack, and one figure is wrong. Section 4 is headed "every string" but omits strings the body defines: "Audio question" (3.4); the node name pattern "{label} {n}, {part name}, {state}" and "New words {i} of {k}" (1.8); the toolbar label "{label} {n} parts" (1.7); the bar label "{done} of {total} parts done" (1.6); the top-card title "{label} {n}, {title}: {part label}" (1.5); and the unit meta "{n} words, all {total} parts done" (1.3). Section 5 lists `sheet` as "Reused unchanged", but 1.10 sets its narrow padding to 18px 14px (existing 18px 16px, styles.css:2210-2212). 1.5 gives `#7a5a10` on saffron-bg as 5.3:1; recomputed, it is 5.61:1. The Scope line reads "the only new token is none".
  Fix: Add the seven strings to section 4. Drop the `.sheet` padding change: the fits hold at 16px (720px gives a 642px row for 630px of slots; 360px gives 282px, four slots per line). Otherwise list it as a change. Correct the ratio to 5.61:1. Write "No new tokens."

- [MINOR] N5. Two rules are underspecified. (a) 1.6 says the next module's chip "gets `.path-chip-dot` (8px circle ...)", which reads as a class on the chip itself, and the chip would then become the circle. (b) E7's unit test "compares the ordinal word to the number", but First conversations titles have no ordinal (التحية, الأسماء, هل تتكلم العربية؟; module1.ts:67, 118, 167), so the test as written fails or needs an unstated exception.
  Fix: (a) Make it a child `span.path-chip-dot aria-hidden="true"` with `display:inline-block; width:8px; height:8px; border-radius:50%; background:var(--saffron); border:1px solid var(--ink); margin-right:6px`. (b) Scope the test to modules whose `titleAr` carries an ordinal (Alif Baa, Al-Kitaab Part One), and state that the other modules are exempt.

Count: CRITICAL 0, MAJOR 0, MINOR 5. Round 1 findings F1 to F16 are all closed.

Notes for the PM (not findings against the seat)
- E7 says the path must not ship before TO-09 renumbers Alif Baa. R-14 puts TO-07 (path UI) in wave 2 and TO-09 in wave 3, so TO-07 can build but cannot pass its own gate on unit numbers until TO-09 lands.
- E8 caps a row at 9 nodes, which limits a lesson to 40 words (5 New words nodes of 8). Content task orders should carry that ceiling.

CHECKS RUN
- Read TO-04 v2 (amendment lines 3-10, section 3 "5 to 9"), the report's "Fix round 1" map, and MER-02 v1.1 in full. Read DECISIONS.md R-08, R-12 and R-14.
- Source unchanged since round 1 for every cited file: `git diff --stat ee120e1 HEAD -- src tests` shows only new Part Two and Part Three scaffolds (alkitaab2*.ts, alkitaab3*.ts); `git status --short src tests dist` is clean, so the seat edited no source. Cited lines rechecked: ui.tsx:85, 191, 207; styles.css:1089, 1118, 1803, 2210; App.tsx:93; WritingExercise.tsx:137-140; course/index.ts:32; speech.ts:96; vocab.ts:93, 407-409; alkitaab1.ts:1036; module1.ts titles.
- Sweeps on MER-02 v1.1: em dash, en dash, TODO, TBD, XXX, lorem, "[insert", "!" -> none. No all-caps labels. Screenshots in baseline/img unchanged (4 files, same sizes).
- Contrast, WCAG relative luminance (Python): ink/sheet 14.67, ink-2/sheet 7.13, ink-2/paper 6.54, ink-2/saffron-bg 6.47, ink-2/white 7.34, green/sheet 4.90, white/green 5.05, ink/saffron 6.89, ink-3/sheet 3.52, ink-3/white 3.63, #1c5737/green-bg 7.10, #8a2a1f/red-bg 7.01, #7a5a10/saffron-bg 5.61 (spec 5.3).
- Rendering: Playwright with /usr/bin/google-chrome against dist/index.html. Injected the v1.1 CSS (1.3, 1.4, 1.5, 1.10) and the 1.3 DOM tree with four real units (ab-u4 renumbered as Unit 4 with 6 nodes all done; ak1-c4 with 7 nodes and next on New words 3; ak1-c11 with 9 nodes; m1-l3 with 6 nodes), the new icon paths, and the tag. Results: 1440, all rows on one line, 191px (226px with the tag), no overflow, first slot x=315 in every row; 761, the 9-node row overflows (document 857px); 720, all on one line; 600, the 9-node row on 2 lines; 390 and 360, 7 nodes on 2 lines and 9 nodes on 3. Document width at 390 and 360 is 419px both with and without the path, the existing header overflow the spec names in its Limits.
- Accessibility: axe-core 4.14.1 (installed in a scratch directory) on the prototype inside `section.path-module` with named nodes: `listitem` serious x28; with `li role="none"`: no violations.
- Report accuracy: every measured figure in "Fix round 1" (191px rows; 7 and 9 nodes on one line at 1440; 9 on one line at 720; 2 and 3 lines at 360) reproduced.
- Scratch files: /tmp/ivv-to04/proto3.cjs, axe-run2.cjs, r2-*.png (not part of the record).

LIMITS
- No Segoe UI Variable on this host; English label wraps were measured in the fallback face. Qalam Naskh is bundled, so Arabic widths are representative.
- The prototype is IV&V's build of the spec's CSS and DOM tree. It omits the real Write and Listen icons (`Icon.pen`, `Icon.speaker`), which are existing, so it does not affect layout.
- No screen reader run (NVDA and Narrator are not available here). axe covers static ARIA rules only, not announcement quality.
- Not run in Edge, on the Surface Pro, or with pen input.
- The intro and choose layouts were not re-rendered in round 2; their sizes and CSS did not change from round 1 apart from colours and the removed Back button.
