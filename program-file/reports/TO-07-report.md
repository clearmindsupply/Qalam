# TO-07 report: Course tab as a Duolingo-style path        DESIGN-ENG

STATUS: DONE WITH CONCERNS. Path built and tested; `npm run check` exits 1 on this host only through three pen-writing timeouts under load that the base commit shows too (AC-1 not met here; needs a rerun on a quiet host).

Worktree /home/claude/wt/TO-07, branch wt/TO-07. Commits 84ea06e (feat) and 3d16ff1 (test) on top of 9bf5ef8. Not pushed.
Built to MER-02 design spec v1.1 section 1 plus the PM delta from verification round 2 (N1, N2, N4, N5a).

## FILES

| File | Change |
|---|---|
| src/screens/CoursePath.tsx | New. The Course tab: next card, review slot, chips, module banners, unit rows, tracks, keyboard, focus return. Path icons (book, grip, star, chevron). |
| src/screens/path.ts | New. Pure model shared by the screen and the tests: `pathNodes(lesson)` from `partsOf`, labels and spoken names, `nextNode`, `unitLabelOf`, `shortOf`, storage keys `qalam.path.open` and `qalam.path.focus`, DOM ids. |
| src/screens/path.test.ts | New. 11 unit tests: nodes equal partsOf, at most 9 nodes (E8), New words labels and names with a mocked R-08 lesson, next node rules, stored state. |
| src/screens/Home.tsx | CourseTab, nextUp and the lesson rows removed; Course tab renders `<CoursePath review={<ReviewCard/>}>`. Practice tab unchanged. |
| src/styles.css | New path block at the end. `.continue` selectors extended to `.path-next`; `.module-follows` colour to `--ink-2`; retired `lesson-row`, `lesson-num`, `lesson-progress`. |
| tests/e2e/path.spec.ts | New. 8 browser tests (list below). |
| tests/e2e/course.spec.ts | Three tests moved from lesson rows and `.continue` to the path; expectations computed from `pathNodes`, so they hold after TO-05 adds New words parts. |
| dist/index.html | Rebuilt. |
| CHANGELOG.md | One line under Unreleased, Changed. |
| program-file/reports/img/TO-07/*.png | 8 screenshots (described below). |

## Merge notes for the PM

- `unitLabel` (TO-05): one line, src/screens/path.ts `unitLabelOf`: replace `(m as { unitLabel?: string }).unitLabel ?? 'Unit'` with `m.unitLabel`. Until then every module shows "Unit".
- `short` (chip text): spec E7 adds `CourseModule.short`, but TO-05 does not. `shortOf` reads `short` if present, else a local map (ab Letters, m1 Conversations, ak1 Part One, ak2 Part Two, ak3 Part Three). The code needs no change at merge. The round 0 unit test pinned exactly three modules and failed on a four-module merge; fix round 1 (F4) makes it check each module by id.
- New words parts (TO-05): `pathNodes` treats part ids `words-N` as New words, numbering them only when a unit has more than one ("New words" / "New words 1", spoken "New words 2 of 3"), whatever label TO-05 gives them. Unit-tested with a mocked lesson.
- Conflict risk is low: TO-05 touches Home.tsx only for the drill list (PracticeTab); the Course tab now lives in CoursePath.tsx. `nextAfter` in App.tsx still uses PARTS (TO-05 owns it).
- Path icons are local to CoursePath.tsx, not added to `Icon` in ui.tsx as spec section 5 says, because the TO forbids editing exercise components and TO-05 is editing ui.tsx. Same SVG data; move them at merge if wanted.

## EVIDENCE

### 1. npm run check

Run twice in the worktree (`CHROME_PATH=/usr/bin/google-chrome npm run check`, logs /tmp/to07/check1.log and check2.log). Both runs: typecheck, lint, format check, unit tests (12 files, 93 tests, including the 11 new path tests) and build pass; e2e 63 of 66 pass, including all 8 path tests and the 3 updated course tests. Exit 1 from three timeouts. Tail of the second run:

```
> qalam@0.1.0 check
> npm run typecheck && npm run lint && npm run format:check && npm test && npm run build && npm run test:e2e
All matched files use Prettier code style!
 Test Files  12 passed (12)
      Tests  93 passed (93)
✓ built in 6.95s
> playwright test
  ✘   3 ... course-writing.spec.ts:107:3 › everything in Al-Kitaab Part One passes when written correctly (3.2m)
        Test timeout of 180000ms exceeded. Error: page.evaluate: Test timeout of 180000ms exceeded.
  ✘  16 ... course.spec.ts:167:1 › a full sentence is written one word at a time: ... (1.6m)
  ✘  28 ... freewrite.spec.ts:91:1 › a check sends a well-formed request and shows the review on the page (31.8s)
  3 failed
  63 passed (15.3m)
EXIT 1
```

Why this is the host, not the change: the machine has 2 CPUs and ran at load average 8 to 16 throughout (other seats' Playwright runs). All three failures are test timeouts in pen-writing or scoring code; none of those tests opens the Course tab, and this TO changed no runner, pad, scorer or exercise code (`git diff 9bf5ef8 --stat`: Home.tsx, CoursePath.tsx, path.ts, path.test.ts, styles.css, the two specs, dist, CHANGELOG; the only CSS removed is the retired `lesson-row`, `lesson-num`, `lesson-progress` rules and the `.continue` and `.module-follows` lines replaced in place). The base commit 9bf5ef8, extracted with `git archive` to /tmp/to07-base and built, fails "a full sentence is written one word at a time" the same way under the same load (1.6m, browser closed at the 90s timeout). Run alone, the Letters and First conversations writing tests passed at 2.8m and 2.0m against a normal 51s to 1.3m, and the three above still timed out. IV&V should rerun `npm run check` when the host is quiet.

### 2. Spec section 1 mapped to code

| Spec item | Where |
|---|---|
| 1.1 order: next card, review card, chips, modules | CoursePath.tsx `CoursePath` return |
| 1.1 default open = module of the next node, others closed, done modules closed; `localStorage` `qalam.path.open`, default when absent | `useState(() => loadOpen() ?? [next.module.id])`; path.ts `loadOpen`, `saveOpen`. Written only on user changes, so the default keeps following the next node until the learner opens or closes something |
| 1.1 unit label + number everywhere ("Chapter 4") | path.ts `unitLabelOf`, `unitName`; used in h3, top card, node names, toolbar label |
| 1.2 fixed 88px slots, left aligned, 9 nodes fit | `.path-node-item {width:88px}`; e2e "fits the window" grows a row to 9 nodes: one line, 88px slots at 1440 |
| 1.3 DOM tree: `li.path-unit` (+is-done) > `header.path-unit-head` > `h3.path-unit-title > button.path-unit-title-btn` (label, name via Mixed), `span.path-unit-ar` (lang ar, aria-hidden), `p.path-unit-meta`; `ol.path-track role=toolbar` | `PathUnit` |
| 1.3 title opens `course/{lesson}`, node opens `course/{lesson}/{part}` | `PathUnit` onClick handlers |
| 1.3 CSS values (grid, 180px Arabic column, 20px title, 14px ink-2 label and meta, 26px Arabic) | styles.css `.path-unit*` |
| 1.3 meta "{n} words, {done} of {total} parts" / "{n} words, all {total} parts done" in green 600 | `PathUnit` meta; `.path-unit.is-done .path-unit-meta` |
| 1.4 track, slots, connectors, green connector between done items (`is-done` on li) | `.path-track`, `.path-node-item`, `::before` rules |
| 1.4 node base 48px, 2px ink-3 border, white, ink-2 icon, 22px svg | `.path-node`, `.path-node svg` |
| 1.4 states: not started, next (saffron, ink border, ink edge, sheet and saffron rings), done (green, white check) | `.path-node-item.is-next .path-node`, `.is-done .path-node`; check icon on done |
| 1.4 hover, focus (ink outline, 8px offset on next), pressed (translate; next edge 2px) | `.path-node:hover`, `:focus-visible`, `:active` rules |
| 1.4 labels 14px, two lines reserved; done label green 600, next label ink 600 | `.path-node-label` rules |
| 1.4 icons: New words book, Write pen, Drag grip, Listen speaker, All together star | path.ts `ICONS`, CoursePath.tsx `PathIcon`, `iconFor` |
| 1.4 never locked; done node reopens its part; one next node in the course | every node is an enabled button; `nextNode` returns one; e2e asserts one `aria-current="step"` |
| 1.5 top card `.path-next` with `.continue` look; "Start here" / "Pick up where you left off"; title "{Unit} {n}, {title}: {part}"; "Show on path" + "Continue"/"Start" | `NextCard`; `.continue, .path-next` |
| 1.5 Show on path opens the module, scrolls the node to centre, focuses it | `showNext` + focus request effect |
| 1.5 course complete: "Course complete", "Every part is done.", "Go to practice" | `NextCard` with `next === null`; e2e |
| 1.5 tag `.path-next-tag` "Start here" / "Up next", aria-hidden, triangle | `PathUnit`; `.path-next-tag`, `::before` |
| 1.6 banner `h2 > button.path-module-toggle` with `aria-expanded`, `aria-controls="mod-{id}-units"`; chevron rotates; title; count right; green check when complete | `PathModule`; `.path-module-*` rules |
| 1.6 follows (ink-2), summary, `.path-bar` (role img, label), units `ol#mod-{id}-units` hidden when closed | `PathModule`; `.module-follows` colour changed |
| 1.6 chips: `role=group` "Jump to module", `.chip` per module with short text, child `span.path-chip-dot` aria-hidden on the next module's chip (N5a); chip opens module, scrolls banner to top, focuses it | `CoursePath` chips, `jump`; `.path-chip-dot`; e2e |
| 1.7 tab order; one stop per track (roving tabindex: last focused, else next, else first) | `rove` state, `stop` in `PathUnit`; e2e checks Tab enters each row once and Shift+Tab returns to the last-focused node |
| 1.7 Left/Right (no wrap), Home/End; Up, Down, Page keys not captured; modifiers ignored | `onTrackKey`; e2e covers every node in every unit, no wrap, ArrowDown leaves focus alone |
| 1.7 Enter/Space open node, title, toggle | native buttons |
| 1.7 / E9 focus return via `sessionStorage` `qalam.path.focus` = `{lessonId}:{partId}`, read and removed on mount, module opened, node or title focused | path.ts `rememberFocus`, `takeFocus`; mount effect in `CoursePath`; e2e for node, title and Continue |
| 1.7 Escape does nothing | no handler |
| 1.8 section `aria-labelledby="mod-{id}"`; h3 name = visible text; Arabic aria-hidden | `PathModule`, `PathUnit` |
| 1.8 node name "{Unit n}, {part name}, {state}", "New words {i} of {k}", `aria-current="step"` on next | path.ts `nodeAriaLabel`; e2e compares every node's name |
| 1.9 chevron 150ms, smooth scroll unless reduced motion; reduced-motion rule for `.path-node:active, .choose-opt:active` | `.path-chevron` transition, `scrollBehavior()`, media rule |
| 1.10 narrow (760px): unit head grid, Arabic 22px, top card stacks with full-width buttons, chips scroll sideways | `@media (max-width: 760px)` path block |
| N1: track wraps in 70px slots, connectors hidden, below 922px | `@media (max-width: 921px)`; e2e at 800px |
| N2: `role="none"` on each `li.path-node-item` | `PathUnit`; axe clean |
| N4: `.sheet` padding unchanged | no `.sheet` rule added |
| E8: at most 9 nodes per lesson | path.test.ts |

Additions the spec does not name (small, all within the tokens):
- Node labels are `aria-hidden`, since the node's name already carries them (the label text is inside the name, so label-in-name holds).
- "Continue" in the top card also writes the focus key, so coming back after that part lands on its node (the TO's "focused by Continue" test).
- `path-next-actions` wraps the two card buttons; `path-module-name` keeps the module title beside the chevron and lets the count drop under it at 760px and below.
- A rule between module banners, a faint underline on the unit name on hover, and `overflow:hidden` on the bar.

### 3. Browser tests (tests/e2e/path.spec.ts, all pass)

1. Every unit has one node per part, named for its unit, part, and state (all modules opened; counts, labels and names compared with `pathNodes` and `nodeAriaLabel`; meta and module counts).
2. The next node is marked, and Show on path and Continue both land focus on it (one `aria-current`, `is-next`, tag text, chip dot, top card title; Continue, close, Course, node focused).
3. Keyboard: Tab enters each row once, and arrow keys, Home and End reach every node (every unit in every module; no wrap; roving stop remembered; ArrowDown not captured).
4. A finished part shows as done on the path, with focus back on its node (chip opens Module 2 and focuses its banner; node opens Listen and write; skip through; back to Course; node focused, `is-done`, name ends "done", meta and module count updated).
5. A unit title opens the lesson page, and focus comes back to the title.
6. A collapsed module expands, and the path remembers which modules are open (click and Enter, `aria-controls`, reload).
7. With every part done, the top card says so and leads to practice.
8. The path fits the window: 9 nodes on one line at 1440, and no sideways scroll at 800 (N1).

Updated in course.spec.ts: "home shows the course path by module...", "the top card starts at the first unfinished part", "finishing a part marks it done on the lesson and on the path". All pass.

axe-core 4.14.1 (IV&V's scratch copy, not a project dependency) on `.home` with every module open and done, next and not-started nodes present: 0 violations at 1440x960 and 390x844 (WCAG 2.0/2.1 A and AA plus best practice).

### 4. Screenshots (program-file/reports/img/TO-07/)

- `path-1440-start.png`: first run at 1440x960. Top card "Start here", "Unit 1, Long vowels and ب ت ث: Write", Show on path and Start. Letters chip has the dot. Module 1 open, follows and summary, empty bar, Unit 1 row with the saffron next node, ink ring and "Start here" tag; Unit 2 not started.
- `path-1440.png`: with progress. Module 1 closed with a green check and "All 36 parts done"; Module 2 open at 10 of 20 with a half-filled bar; Greetings and Names all green with green connectors and green meta.
- `path-1440-show-on-path.png`: after Show on path by keyboard: Module 2 open, the next node (Unit 2, Drag and drop) scrolled to centre with the ink focus ring outside the saffron ring.
- `path-1440-arrow.png`: one ArrowRight later: ink focus ring on the not-started Listen and write node.
- `path-390-start.png`, `path-390.png`: 390x844. Top card stacks with full-width buttons; chips on one line; module titles wrap beside the chevron with the count beneath.
- `path-390-full.png`: full page at 390. Rows wrap in 70px slots without connectors; the Arabic title stays on the first line; the next node keeps its ring and tag.
- `path-800.png`: 800x900, the N1 band. 70px slots, no connectors, no sideways scroll (document 800px).

Measured: 1440, track 810px, rows 191px (226px with the tag), document 1440px. 800, track 670px, document 800px. 390, track 312px, document 419px: the existing header overflow below about 420px (brand plus Pen check and Settings), present before this work and outside the path (spec Limits).

### 5. Contrast (WCAG 2.x relative luminance, computed in Python)

| Pair | Ratio | Needs |
|---|---|---|
| `--ink-2` #4a5578 on sheet #fbfcf9: unit label, meta, node label, module count, follows | 7.13:1 | 4.5 |
| `--green` #2e7d4f on sheet: done meta, done label, "All N parts done" (600) | 4.90:1 | 4.5 |
| `--ink` #1c2541 on sheet: unit title, module title, next label | 14.67:1 | 4.5 |
| white on `--ink`: "Up next" / "Start here" tag, primary buttons | 15.10:1 | 4.5 |
| `--ink` on saffron-bg #fbf0d3: top card title | 13.31:1 | 4.5 |
| #7a5a10 on saffron-bg: top card label (existing) | 5.61:1 | 4.5 |
| `--ink-2` on saffron-bg: "Show on path" | 6.47:1 | 4.5 |
| `--ink-2` on white: chip text | 7.34:1 | 4.5 |
| `--ink` on `--saffron` #e0a526: next node glyph | 6.89:1 | 3 |
| white on `--green`: done check glyph | 5.05:1 | 3 |
| `--ink-2` on white / on hover #f6faf8: not-started glyph | 7.34 / 6.97:1 | 3 |
| `--green` on sheet: module check glyph | 4.90:1 | 3 |
| `--ink-2` on sheet: chevron | 7.13:1 | 3 |
| `--ink-3` #7c86a2 on sheet: not-started node border | 3.52:1 | 3 |
| `--ink` on sheet: node focus outline, next node border | 14.67:1 | 3 |
| `--green` on `--slot` #e1e9e4: progress bar fill | 4.08:1 | 3 |
| `--saffron` on sheet: focus outline on unit title, banner and chips (spec and app-wide `:focus-visible`) | 2.13:1 | 3 (see LIMITS) |

All new text and node glyphs meet the TO's thresholds.

## LIMITS

- Not run in Edge, on the Surface Pro, with pen input, or with a screen reader. Segoe UI Variable is not on this host; English label widths are in the fallback face.
- `npm run check` on this host is slowed by other seats' browser tests (2 CPUs, load average 8 to 14). The pen-writing tests (course-writing Part One, course "a full sentence...", freewrite "a check sends...") time out under that load; the base commit 9bf5ef8, built in a scratch copy, times out on the same course test the same way. None of those tests open the Course tab.
- Focus outlines on the unit title button, the banner toggles and the chips use the app-wide saffron ring as the spec says (2.13:1 on the sheet), below the 3:1 that WCAG 1.4.11 asks of focus indicators. Nodes use ink (14.67:1). Recommend ink for all path controls, or the whole app, in a later change.
- The next node's focus outline (8px offset, per spec) touches the top of its label at 1440. Cosmetic.
- Once a learner opens or closes any module, `qalam.path.open` exists and the default no longer applies, so a module reached later stays closed until opened. Show on path, Continue, chips and focus return all open it. This is the spec as written.
- At 390 the 70px slots wrap "Listen and write" to three lines; rows grow to fit.

## NOT DONE

- The TO lists a "started" node state. Spec v1.1 defines three states (not started, up next, done), and progress records only finished runs (`recordPart` on finish), so no data exists for a part that is started but not finished. Not built; needs a spec and a progress change if wanted.
- E7 renumbering: `ab-u2` still has `number: 1`, so the path shows "Unit 1" beside الوحدة الثانية until TO-09 lands. Per E7 the path must not ship before that.
- Node names can repeat across modules. Until TO-05 merges every module says "Unit", so "Unit 3, Listen and write, not started" exists in Letters and in First conversations. After the merge First conversations and Part Two both say "Lesson", so "Lesson 3, Write, not started" will repeat. Each track sits inside its module's named region, so a screen reader has the context, but the spec's name pattern does not include the module. A DESIGN call if it matters.

## Fix round 1

IV&V record: verification/TO-07-ivv.md (FAIL, round 1: 1 major, 3 minor). All four fixed as the record states. Commit 9c9bbd8 on wt/TO-07 (after 84ea06e, 3d16ff1). dist/index.html rebuilt; a fresh build matches the committed file.

| Finding | Fix | Where | Test |
|---|---|---|---|
| F1 (MAJOR) saffron focus ring 2.13:1 on sheet, 1.93:1 on saffron-bg | `outline: 3px solid var(--ink); outline-offset: 2px` on `.path-unit-title-btn`, `.path-module-toggle`, `.path-jump .chip`, `.path-next .btn` under `:focus-visible`. Ink is 14.67:1 on the sheet, 13.31:1 on saffron-bg, 15.10:1 on white chips. The app-wide saffron ring elsewhere is unchanged (outside TO-07) | styles.css path block | New path.spec test: each of Show on path, Start, a chip, a banner and a unit title, reached by keyboard, matches `:focus-visible` with a 3px solid rgb(28, 37, 65) outline |
| F2 (MINOR) repeated names across modules | Node name `${shortOf(m)}, ${unitName}, ${part}, ${state}` ("Part One, Chapter 4, New words 2 of 3, up next"); toolbar label `${shortOf(m)}, ${unitName} parts` via a new `trackLabel` | path.ts `nodeAriaLabel`, `trackLabel`; CoursePath.tsx toolbar | path.test.ts: new expected strings, and every node name and row label in the course is unique; path.spec: toolbars found by `trackLabel` (exact), and all 108 node names and 27 row labels in the DOM are distinct |
| F3 (MINOR) next node's focus ring overlaps its label by 5px | `.path-node-label {margin-top: 12px}` for every node, so columns stay aligned | styles.css | Measured with the ring drawn by keyboard: outline bottom 485.1px, label top 486.1px at 1440 and 800 (486.5 at 390), so 1px clear. Rows grow 6px (197px, 232px with the tag) |
| F4 (MINOR) chip text test pinned three modules | Per-module check by id against the full map, plus explicit ak2 and ak3 cases | path.test.ts | Passes on today's three modules and on any subset of the five |

Checks run in /home/claude/wt/TO-07 after the fixes:
- `npx tsc --noEmit` exit 0; `npx eslint .` exit 0; `npx prettier --check .` "All matched files use Prettier code style!".
- `npx vitest run`: Test Files 12 passed (12), Tests 94 passed (94).
- `npm run build` exit 0; `CHROME_PATH=/usr/bin/google-chrome npx playwright test tests/e2e/path.spec.ts`: 9 passed (1.1m), at load average about 11 on 2 cores.
- The full `npm run check` was not rerun (the PM asked for the steps above; AC-1 stays with a quiet machine or CI per R-22).

Screenshots in reports/img/TO-07 retaken after the fixes (rows now 6px taller). Two added:
- `path-1440-focus-title.png`: ink ring on the Unit 1 title button.
- `path-1440-focus-start.png`: ink ring on Start in the top card.
`path-1440-show-on-path.png` shows the next node's ink ring clear of its "Drag and drop" label.

Spec deltas the PM records by ruling: 1.3 title focus ring saffron to ink (and the banner, chip and top card buttons); 1.7 and 1.8 toolbar and node names gain the module prefix; 1.4 label margin 6px to 12px.
