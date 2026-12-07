VERDICT: PASS WITH FINDINGS | TO-07 | round 2 | confidence: high

Deliverable: branch wt/TO-07 at 9c9bbd8 ("fix: ink focus rings and unique names on the course path", on top of round 1 HEAD 3d16ff1), worktree /home/claude/wt/TO-07. Fix map: reports/TO-07-report.md, "Fix round 1". Scope per the PM: round 1 findings F1 to F4 and everything the fix touched (src/styles.css path block, src/screens/path.ts, CoursePath.tsx, path.test.ts, tests/e2e/path.spec.ts, dist/index.html). Round 1 record: verification/TO-07-ivv.md.

Summary: the MAJOR and all three MINORs are closed. Every focus ring on the path is now ink: 14.67:1 on the sheet, 13.31:1 on the saffron card. The next node's ring clears its label by 1px, and labels stay aligned across each row. All 108 node names and 27 row labels are distinct, and each name still contains its visible label. One new MINOR: the unit title's focus ring runs into the meta line below it. That geometry dates from round 1 and IV&V missed it then; the ink ring now makes it plain.

| AC | Result | Evidence |
|----|--------|----------|
| 1 | MET (R-22) | Clean export of 9c9bbd8: typecheck, lint and format:check exit 0. `npx vitest run`: 12 files, 94 passed. `npm run build` exit 0, and the rebuilt dist is byte-identical to the committed one. Browser suite, 67 tests: path.spec 9 of 9 at stock timeouts. course.spec 15 of 15, and the other six specs 43 of 43, in an IV&V copy where only the timeouts were lifted (describe timeout 90 s to 900 s, course-writing `test.setTimeout` 180 s to 1800 s, CLI `--timeout=900000`). At stock timeouts, run alone at load 7.8: "listen and write" passes (1.1 m) and "a full sentence is written one word at a time" times out at 90 s. It passes with the lifted timeout (2.2 m) and fails the same way on base 9bf5ef8 (round 1). The stock-timeout run of that test remains for the quiet machine or CI that R-22 names; this record does not close it. |
| 2 | MET | The round 1 spec walk stands. The fix changes three spec values: 1.3 focus ring saffron to ink (also on banners, chips and top card buttons), 1.4 label margin 6px to 12px, and 1.7 and 1.8 names gain the module prefix. Each is the change the round 1 record asked for and the report lists for a PM ruling. |
| 3 | MET | path.spec.ts 9 of 9 pass, including the new focus-ring test (path.spec:74). The three rewritten course.spec tests pass (course.spec:13, :33, :253). |
| 4 | MET | 10 files in reports/img/TO-07, retaken after the fix, with two new ones. path-1440-focus-start.png opened: the ink ring is on Start and matches the report. |
| 5 | MET | Unchanged text and glyph pairs (round 1). New pairs: ink outline on sheet 14.67:1, on saffron-bg 13.31:1, on the white chip 15.10:1. |

ROUND 1 FINDINGS, CLOSURE

| ID | Status | Verified at |
|----|--------|-------------|
| F1 MAJOR | Closed | styles.css path block, one rule for `.path-unit-title-btn`, `.path-module-toggle`, `.path-jump .chip` and `.path-next .btn` under `:focus-visible`: `3px solid var(--ink)`, offset 2px. In a render, each control was reached by Shift+Tab then Tab, and `:focus-visible` matched. Measured at 1440, 800 and 390: Start, Show on path, Continue and Go to practice show `solid 3px rgb(28, 37, 65)` on saffron-bg, 13.31:1. The chip, banner, unit title, a not-started node and the next node show it on the sheet, 14.67:1. Crops: r2-1440-focus-{start,show-on-path,continue,go-to-practice,chip,banner,title}.png, r2-390-focus-{show-on-path,chip,banner,title}.png. The new path.spec test asserts the colour for five stops. |
| F2 MINOR | Closed | path.ts:92-96: `nodeAriaLabel` now starts with `shortOf(m)`, and the new `trackLabel` gives "Part One, Chapter 4 parts". CoursePath.tsx:352 uses it. With every module open, measured at all three sizes: 108 node names, 108 distinct; 27 row labels, 27 distinct. ARIA snapshot shows toolbar "Conversations, Unit 3 parts" with button "Conversations, Unit 3, Drag and drop, up next". Each name contains its visible label text. path.test.ts:75-82 checks uniqueness over the course data. Copied into IV&V's trial merge with feat/full-course (four modules; "Lesson" in two of them), path.test.ts passes 12 of 12, uniqueness included. |
| F3 MINOR | Closed | `.path-node-label {margin-top: 12px}`. Measured with the ring drawn by keyboard: next node outline bottom 590.5px, label top 591.5px at 1440 (1px clear); 560.8 and 561.8 at 800; 550.4 and 551.4 at 390. A not-started node clears by 7px. One label top per row, so the columns stay aligned. Rows are 197px, 232px with the tag, at 1440, matching the report. No sideways scroll from the path at 1440, 922, 921, 800, 761, 390 or 360. |
| F4 MINOR | Closed | path.test.ts:93-96 checks each module by id against the full map, with explicit ak2 and ak3 cases. Passes on this branch (3 modules) and on the trial merge (4 modules). |

NEW IN ROUND 2

- [MINOR] R2-1. The unit title's focus ring runs into the meta line below it. The ring ends 5px below the title button (2px offset plus 3px width). The meta paragraph starts 3.7px below the button at 1440, so the ring enters its line box by 1.3px. Where the title wraps at 390 the paragraph starts flush with the button, so the ring enters by 5px. In r2-390-focus-title.png the ring touches the tops of "11 words, 1 of 4 parts". The geometry is unchanged since round 1 (IV&V missed it then); the ink ring makes it plain. The text stays readable.
  Fix: `.path-unit-head {row-gap: 6px}`. That clears the ring by at least 1px at every width measured (1.3px worst case at 1440, 5px at 390). The PM notes it with the other spec 1.3 deltas.

Count: CRITICAL 0, MAJOR 0, MINOR 1.

Notes for the PM (not findings against the seat)
1. DECISIONS.md has no ruling yet for the spec deltas the fix introduces (1.3 ink focus ring on title, banner, chips and top card buttons; 1.4 label margin 12px; 1.7, 1.8 and section 4 module prefix in node and row names). The report asks for one.
2. Two observations, not findings. In the narrow chip row (760px and under) the scroller pads 4px and the ring extends 5px, so the outermost pixel of the ring is clipped. The ring stays at least 2px wide and 14.67:1 (r2-390-focus-chip.png). On Start, Continue and Go to practice, the ring's bottom edge sits over the button's 4px ink shadow, so only the top and sides show a saffron-bg gap. The ring is plain on three sides at 13.31:1 (r2-1440-focus-continue.png).
3. Round 1 notes 1 to 5 still apply. That includes the styles.css merge trap in note 1 and the app-wide saffron `:focus-visible` on other screens in note 3.

CHECKS RUN
- Read: report section "Fix round 1"; `git diff 3d16ff1 9c9bbd8` (6 files: CoursePath.tsx +2 -1, path.ts +5 -2, path.test.ts +18 -4, styles.css +7 -3, path.spec.ts +39 -2, dist). Sweep of added lines: no em or en dashes, no TODO, TBD, XXX, FIXME, lorem or "[insert"; no new colour literals.
- `git archive 9c9bbd8` to /tmp/ivv-to07/r2/tree (node_modules linked). `npm run typecheck` exit 0; `npm run lint` exit 0; `npm run format:check` exit 0; `npx vitest run` "Test Files 12 passed (12), Tests 94 passed (94)"; `npm run build` exit 0; `cmp` with the committed dist: identical.
- `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/path.spec.ts --workers=1`: 9 passed (1.5 m), load about 10.
- IV&V copy with lifted timeouts only: course.spec 15 passed (5.4 m); course-writing, dragdrop, freewrite, scorer, speech and writing 43 passed (4.0 m), Part One scoring included (1.4 m). Stock course.spec, the two pen tests alone at load 7.8 to 12.4: 1 passed, 1 timed out at 90 s.
- Render: Playwright with /usr/bin/google-chrome on /home/claude/wt/TO-07/dist/index.html (HEAD 9c9bbd8) at 1440x960, 800x900 and 390x844. States: fresh, mixed progress (Letters done, Greetings and Names done, Do you speak Arabic? Write done), and all done. Each focus stop was reached by keyboard, and its computed outline was read against the first opaque background behind it, with contrast computed in the page. Label clearance was taken from bounding boxes plus outline offset and width. Names came from aria-label and toolbar labels with every module open. axe-core 4.14.1 on `.home`: 0 violations at 1440, 800 and 390. One incomplete at 390, the header's Settings button partly hidden by the existing header overflow (as in round 1). Document width: 1440, 800, 922, 921 and 761 equal the viewport; 390 and 360 give 419, the existing header (round 1 note 4).
- Title clearance: bounding boxes of `.path-unit-title-btn` plus 5px against `.path-unit-meta` for the first nine units at 1440 (worst 1.3px into the line box) and 390 (worst 5px).
- Trial merge (/tmp/ivv-to07/merge, IV&V's round 1 resolution) with 9c9bbd8's path.ts, path.test.ts and CoursePath.tsx copied in: `npx vitest run src/screens/path.test.ts` 12 passed.
- Screenshots added: verification/img/TO-07/r2-*.png (focus crops listed above, r2-{1440,800,390}-focus-next-node.png, r2-{1440,800,390}-progress.png).
- Worktree untouched: HEAD 9c9bbd8, `git status --short` empty.

LIMITS
- One stock-timeout browser test ("a full sentence is written one word at a time") passed only with its timeout lifted on this loaded 2-core host. Its stock run belongs to the quiet machine or CI under R-22.
- Not run in Edge, on the Surface Pro, with pen input, or with a screen reader. axe covers static rules only; repeated names were measured from the DOM, not heard.
- Segoe UI Variable is not installed; title wrap points, and so the 390 clearance figure, use the fallback face.
