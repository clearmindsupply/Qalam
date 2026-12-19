VERDICT: FAIL | TO-07 | round 1 | confidence: high

Deliverable: branch wt/TO-07 at 3d16ff1 (commits 84ea06e feat, 3d16ff1 test), worktree /home/claude/wt/TO-07, diff `feat/full-course...wt/TO-07` (merge base 9bf5ef8). Judged against TO-07 v1, MER-02 v1.1 sections 1, 4 and 5 with round 2 minors N1, N2, N4 and N5a, rulings R-02, R-04, R-08, R-22, and R-27 (found in DECISIONS.md; it settles the "started" state). Seat report: reports/TO-07-report.md. IV&V screenshots: verification/img/TO-07/ivv-*.png.

| AC | Result | Evidence |
|----|--------|----------|
| 1 | CANNOT VERIFY | Clean export of 3d16ff1: `npm run typecheck`, `lint`, `format:check` exit 0; `npx vitest run` 12 files, 93 passed; `npm run build` exit 0 and the rebuilt dist/index.html is byte-identical to the committed one (`cmp`). Browser stage: path.spec 8 of 8 and course.spec 13 of 15 pass. The two failures are pen-writing timeouts (course.spec:117 listen and write, :167 full sentence) at load average 12 to 22 on 2 cores. They time out alone too, time out the same way on base 9bf5ef8 under the same load, and pass when given a 900 s timeout (1.1 m and 3.3 m). Neither opens the Course tab, and the diff touches no runner, pad or scorer code. R-22 puts AC-1 on a quiet machine or CI; IV&V had neither and did not run the full 66-test suite. |
| 2 | MET | Spec walk below. Every item of section 1 and N1, N2, N4, N5a maps to code and renders as specified. Two deviations, both disclosed and forced by the TO: path icons live in CoursePath.tsx, not `Icon` in ui.tsx (TO section 4 forbids editing exercise components); every module reads "Unit" until TO-05's `unitLabel` merges (TO section 1). |
| 3 | MET | path.spec.ts 8 of 8 pass; the three rewritten course.spec tests (lines 13, 33, 253) pass. All five behaviours the TO names are tested: nodes equal partsOf (path.spec:47 and path.test.ts), next node marked and focused by Continue (path.spec:69), arrow, Home and End reach every node in every unit (path.spec:102), finished part shows done (path.spec:143), collapsed module expands (path.spec:181). |
| 4 | MET | 8 files in reports/img/TO-07 at 1440, 800 and 390. path-1440-show-on-path.png and path-800.png opened and match their descriptions. |
| 5 | MET | 17 pairs recomputed with the WCAG formula; every figure in the report reproduces (7.13, 4.90, 14.67, 15.10, 13.31, 5.61, 6.47, 7.34, 6.89, 5.05, 7.34, 6.97, 3.52, 4.08). All text is 4.5:1 or better, glyphs and node borders 3:1 or better. Focus indicators fall outside AC-5's wording; they are F1. |

FINDINGS

- [MAJOR] F1. Focus indicators on the new path controls fail WCAG 2.x SC 1.4.11 Non-text Contrast (AA, 3:1 against adjacent colours). Measured computed styles: the unit title buttons (27), the module banner toggles (3) and the chips (3) show `3px solid #e0a526` at 2px offset on the sheet, 2.13:1. The top card buttons (Show on path, Continue or Start, Go to practice) show the same ring on saffron-bg, 1.93:1. Nodes use ink and pass (14.67:1). Source: spec 1.3 sets saffron on `.path-unit-title-btn:focus-visible` (styles.css:2389 in the deliverable), and the other controls inherit the app-wide `:focus-visible` (styles.css:50-53). The TO mission requires the path to be fully keyboard usable, and the program standard is WCAG AA; this is a conformance failure on the main keyboard stops of the new screen, not polish. Rings are visible in ivv-1440-kbd-focus-title.png, -banner.png, -chip.png and -show-on-path.png, but faint.
  Fix: in the path block of src/styles.css, set `outline: 3px solid var(--ink); outline-offset: 2px` on `.path-unit-title-btn:focus-visible, .path-module-toggle:focus-visible, .path-jump .chip:focus-visible, .path-next .btn:focus-visible` (ink is 14.67:1 on sheet, 13.31:1 on saffron-bg, 15.10:1 on the white chip). Add one path.spec assertion that the focused title, banner and chip have an ink outline colour. Rebuild dist. The PM records the change to spec 1.3 (saffron to ink) by ruling. The app-wide saffron ring on other screens is outside TO-07 (PM note 3).

- [MINOR] F2. Accessible names repeat across modules. With every module open (mixed progress): 108 nodes carry 89 distinct names (19 repeated, for example "Unit 1, Write, done" twice), and 27 toolbars carry 13 distinct labels ("Unit 1 parts" three times). On this base every module says "Unit"; after TO-05 merges, First conversations, Part Two and Part Three all say "Lesson", so "Lesson 3, Write, not started" still repeats (confirmed on IV&V's trial merge: unit labels Unit, Lesson, Chapter). Each track sits inside a named region, so context exists, but a screen reader's button list and a toolbar entered by Tab do not give it. The deliverable follows spec 1.8's pattern; the gap is in the spec.
  Fix: prefix the module's chip text to the node name and the toolbar label: `${shortOf(m)}, ${unitName(m, l)}, ${n.spoken}, ${STATE_WORDS[state]}` ("Part Two, Lesson 3, Write, not started") in path.ts `nodeAriaLabel` (line 92), and ``aria-label={`${shortOf(m)}, ${unit} parts`}`` at CoursePath.tsx:351. Update path.spec.ts:59 and path.test.ts:68-70 to match. The PM amends spec 1.7, 1.8 and section 4.

- [MINOR] F3. The next node's focus outline runs into its label. The outline ends 11px below the node (8px offset plus 3px width) and the label starts 6px below it, so 5px overlap at 1440, 800 and 390 (measured; outline bottom 338px, label top 333px at 1440). In ivv-1440-focus-next-node.png the ring touches the top of "Drag and". Text stays readable. The seat noted it as cosmetic.
  Fix: `.path-node-label {margin-top: 12px}` for every node, so columns stay aligned and the outline clears by 1px (rows grow 6px). PM notes the change against spec 1.4.

- [MINOR] F4. path.test.ts:81-82 "gives each module short chip text" pins exactly three modules (`['Letters', 'Conversations', 'Part One']`), although the SHORT map already covers ak2 and ak3. On IV&V's trial merge with feat/full-course (four modules) it fails: expected 3 items, received 4. The report's merge note says no change is needed for `short` at merge; the code needs none, the test does.
  Fix: assert per module, for example `for (const m of MODULES) expect(shortOf(m), m.id).toBe(({ ab: 'Letters', m1: 'Conversations', ak1: 'Part One', ak2: 'Part Two', ak3: 'Part Three' } as Record<string, string>)[m.id])`, and correct the merge note.

Count: CRITICAL 0, MAJOR 1, MINOR 3.

Rulings on the seat's open concerns
- Missing "started" state: no finding. R-27 drops the state (progress.ts `recordPart` stores only finished runs), and the path shows done, next and not started, as built. The TO-07 text still lists "started"; R-27 governs.
- Repeated node names across modules: MINOR, F2.
- Saffron focus ring at 2.13:1: MAJOR, F1. Also covers the top card buttons at 1.93:1, which the report did not list.

Spec walk, MER-02 v1.1 section 1 plus N1, N2, N4, N5a

| Item | Code | IV&V evidence |
|---|---|---|
| 1.1 order: next card, review card, chips, modules | CoursePath.tsx:138-166 | Tab order measured: Show on path, Continue, three chips, banners, then title and track per unit |
| 1.1 default open, done modules closed, `qalam.path.open` | CoursePath.tsx:86; path.ts:100-116 | Fresh: only ab open. Letters done: ab closed, m1 open. All done: all closed. Stored `[]`, `["m1"]` after toggles |
| 1.1 unit label + number everywhere | path.ts:14, 28 | "Unit 3" in h3, top card, node names, toolbar label. Trial merge shows Unit, Lesson, Chapter |
| 1.2 88px slots, left aligned, 9 nodes fit | styles.css path block | 9-node row at 1440: one line, 88px; at 922: one line, 88px |
| 1.3 DOM tree and grid | CoursePath.tsx:326-384 | ARIA snapshot: listitem > heading level 3 > button "Unit 3 Do you speak Arabic?", paragraph meta, toolbar "Unit 3 parts"; Arabic aria-hidden |
| 1.3 routes | CoursePath.tsx:333-336, 365-368 | Title to course/{lesson}, node to course/{lesson}/{part} (path.spec:143, :172) |
| 1.3 meta text and done colour | CoursePath.tsx:348 | "11 words, 1 of 4 parts" ink-2 400; "8 words, all 4 parts done" green 600 |
| 1.4 track, connectors, green between done | styles.css | 6 green connectors between done pairs at 1440; hidden at 921 and under |
| 1.4 node base, 22px icons, part icons | styles.css; path.ts:41; CoursePath.tsx:44-71 | 48x48, ink-3 border, white, ink-2 icon, svg 22px; SVG data equals spec section 5 |
| 1.4 states table | styles.css | Next: saffron, ink border, ink icon, box-shadow exactly as spec; label ink 600. Done: green, white check; label green 600. Not started: label ink-2 400 |
| 1.4 hover, focus, pressed | styles.css | Node focus ink 2px offset; next node 8px offset (F3); `:active` translate and next shadow present |
| 1.4 never locked, one next node | CoursePath.tsx:357; path.ts:75 | 0 disabled nodes; exactly 1 `aria-current="step"` and 1 tag in every state |
| 1.5 top card, labels, title, buttons | CoursePath.tsx:170-218 | "Start here"/"Start" fresh; "Pick up where you left off"/"Continue"; title "Unit 3, Do you speak Arabic?: Drag and drop" |
| 1.5 Show on path | CoursePath.tsx:125-129 | Opens a closed module (expanded false to true), centres the node (offset 0 at all sizes), focuses it |
| 1.5 course complete | CoursePath.tsx:181-194 | "Course complete", "Every part is done.", "Go to practice"; no Show on path, no tag, no dot |
| 1.5 tag | CoursePath.tsx:375-379 | One tag, aria-hidden, ink, 10px under the label, centred on the node |
| 1.6 banner, chevron, count, check | CoursePath.tsx:237-256 | aria-expanded and aria-controls correct; chevron rotate(90deg) open; "All 36 parts done" green |
| 1.6 follows ink-2, summary, bar | CoursePath.tsx:257-265 | role img "9 of 20 parts done", scaleX(0.45); follows ink-2 |
| 1.6 chips, dot (N5a), jump | CoursePath.tsx:143-150 | Child `span.path-chip-dot` aria-hidden on the next module's chip only; chip opens, scrolls banner to top, focuses it |
| 1.7 keyboard and roving | CoursePath.tsx:303-323 | Right, Right, Right stops at last; Home first; Left at first stays; End last; Up, Down, Page Down leave focus; e2e covers all 27 units |
| 1.7 / E9 focus return | path.ts:118-137; CoursePath.tsx:101-110 | e2e for node, title and Continue pass |
| 1.8 names and aria-current | path.ts:92 | "Unit 3, Drag and drop, up next" with aria-current step (F2 on repeats) |
| 1.9 motion | styles.css | Chevron 0.15s; reduced motion: transition 0s and the `.path-node:active, .choose-opt:active` rule present; scroll 'auto' under reduce |
| 1.10 narrow at 760 | styles.css | Head grid, Arabic 22px, card stacks with full-width buttons, chips scroll in their row |
| N1 track wraps under 922 | `@media (max-width: 921px)` | 921 and 761: 9 nodes in 70px slots on one line, no overflow |
| N2 `li role="none"` | CoursePath.tsx:356 | axe 0 violations on .home |
| N4 `.sheet` padding unchanged | no new `.sheet` rule | Confirmed in diff |
| Section 4 copy, section 5 classes | throughout | Every listed string and class present; retired `lesson-row`, `lesson-num`, `lesson-progress` have no remaining references |

Notes for the PM (not findings against the seat)
1. Integration. A trial merge of wt/TO-07 into feat/full-course (48e249a) in a scratch clone conflicts in Home.tsx (4 hunks), styles.css (4), course.spec.ts (2), CHANGELOG.md (1) and dist. Home.tsx: take TO-07's side; every feat change there is inside the CourseTab that TO-07 removes. styles.css: a keep-both resolution breaks the CSS because one conflict boundary falls inside `.intro-eg-label`; IV&V saw the fit test fail from that and pass after a clean resolution (feat's file whole, plus TO-07's path block and its three in-place edits). With that resolution: tsc exit 0, path.spec 8 of 8 pass, the longest unit has 8 nodes (E8 holds), ak1-c1 shows "New words 1" to "New words 3" with names "New words 2 of 3", Alif Baa starts at Unit 1 beside الوحدة الأولى (E7 met through TO-09), and F4's test fails.
2. feat/full-course fails two of its own unit tests in course.test.ts (ak2-l7 words-3 كتب not speakable; `nextAfter` expects written after ak1-c1 but gets words-3). Not TO-07's.
3. The app-wide `:focus-visible` saffron ring (styles.css:50-53) fails 1.4.11 on every screen, not only the path. A program-level ruling is needed; F1 fixes only the path.
4. Pre-existing and unchanged by TO-07: the header overflows below about 420px (nav.home-nav to 419px at 390 and 360, same on base 9bf5ef8); document-level axe reports landmark-one-main, page-has-heading-one and region (moderate) on base and deliverable alike. TO-07 removed the base's two serious color-contrast violations (`.module-follows` moved from ink-3 to ink-2).
5. As spec 1.1 is written, once `qalam.path.open` exists a module reached later stays closed until opened. The top card, Show on path and chips all open it. DESIGN may want the next node's module opened on arrival.
6. R-27 settles a concern the dispatch asked IV&V to rule on, but the dispatch did not list it. IV&V applied it.

CHECKS RUN
- Read: IVV-PROTOCOL.md, TO-07.md, DECISIONS.md (R-02, R-04, R-08, R-22, R-27), MER-02-design.md v1.1, TO-04-ivv-r2.md, TO-07-report.md, the full diff of 9 files, progress.ts, course/index.ts, helpers.ts, playwright.config.ts.
- `git archive wt/TO-07` to /tmp/ivv-to07/tree (node_modules linked). `npm run typecheck` exit 0; `npm run lint` exit 0; `npm run format:check` "All matched files use Prettier code style!" exit 0; `npx vitest run` "Test Files 12 passed (12), Tests 93 passed (93)"; `npm run build` exit 0, `cmp` with committed dist: identical.
- `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/path.spec.ts tests/e2e/course.spec.ts` (1 worker): 21 passed, 2 failed (course.spec:117 and :167, "Test timeout of 90000ms exceeded"). Each rerun alone: same timeout. Base 9bf5ef8 exported and built (dist matches its commit): the same two tests time out alone. Scratch copy with a 900 s timeout: both pass (1.1 m, 3.3 m). Load average 12 to 22 on 2 cores throughout.
- Rendering: Playwright with /usr/bin/google-chrome on /home/claude/wt/TO-07/dist/index.html at 1440x960, 800x900 and 390x844, fresh and with mixed progress (Letters done, Greetings and Names done, Do you speak Arabic? Write done), plus all-done with reduced motion. Overflow: 0 at 1440 and 800; 29px at 390 from nav.home-nav only (no element in the sheet). Bands 922, 921, 761, 760 and 360: no path element overflows. Node states, tag, top card, collapse and expand by click and Space, keys, tab order, focus outlines read from computed styles. Screenshots: ivv-{1440,800,390}-{start,progress,show-on-path,collapsed,focus-node,focus-next-node,focus-title,focus-show-on-path}.png, ivv-{1440,390}-full.png, ivv-390-focus-chip.png, ivv-1440-complete.png, ivv-1440-kbd-focus-{show-on-path,continue,chip,banner,title,done-node}.png. Five first-pass element crops (banner and chip at 1440, 800, 390) were deleted because the element clip hides the outline; use the kbd crops. They had already been committed at 48e249a, so the deletion shows in the main repo's working tree.
- axe-core 4.14.1 installed fresh in /tmp/ivv-to07/axe (sha256 of axe.min.js 29348999...ed95c, same as the TO-04 copy). On `.home` with every module open: 0 violations at 1440, 800 and 390 (mixed progress) and at 1440 (all done, reduced motion). One incomplete at 390: the header's Settings button, partly hidden by the header overflow.
- Contrast: Python, WCAG relative luminance, 37 pairs (scripts/contrast.py). Failing non-text pairs that carry no required information: saffron next-node fill and ring on sheet 2.13 (the ink border, 14.67, identifies the node), connector #8fb9aa 2.11 (decoration), bar track on sheet 1.20 (the fill on the track is 4.08 and the count is in text), chip dot saffron 2.19 (its ink border is 15.10). Failing pairs that carry required information: the focus rings in F1.
- Sweeps on the added lines: no em or en dashes, no TODO, TBD, XXX, FIXME, lorem or "[insert"; user text in sentence case. Colour literals added: #fff and #f6faf8, both already in the base stylesheet (R-02 holds). No dependency changes. Fabrication: SVG data matches spec section 5; `partsOf`, `useProgress`, `Mixed`, `Icon.pen`, `Icon.speaker`, `Icon.check` exist at the base.
- Scope: additions (node labels aria-hidden, Continue writes the focus key, two wrapper classes, a rule between banners, hover underline on the unit name, `overflow:hidden` on the bar, "1 word" singular) were reviewed as implementation detail serving spec items, not features.
- Trial merge in /tmp/ivv-to07/merge (clone of /home/claude/qalam, branch trial): see PM note 1.
- Worktree untouched: `git status --short` in /home/claude/wt/TO-07 shows only the pre-existing untracked node_modules link; HEAD 3d16ff1.

LIMITS
- AC-1 needs a quiet machine or CI (R-22). IV&V ran path.spec and course.spec only, not the full suite.
- Not run in Edge, on the Surface Pro, with pen input, or with a screen reader (none on this host). axe covers static rules only.
- Segoe UI Variable is not installed; English label widths are in the fallback face.
- The W3C Understanding page for SC 1.4.11 (w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) could not be opened: the fetch was blocked waiting for a permission prompt. F1 rests on the SC text, which requires 3:1 against adjacent colours for visual information needed to identify a component's state, and focus is a state.
- Focus rings after a mouse click on Show on path or a chip are not drawn (Chrome's `:focus-visible` rule); focus does move. Keyboard activation draws them.
- The trial merge is IV&V's own conflict resolution, for information only; it is not the integration deliverable (TO-16).
- Scratch files: /tmp/ivv-to07 (scripts, logs, render-results.json, tree, base, feat, merge).
