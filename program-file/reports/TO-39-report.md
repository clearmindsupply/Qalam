# TO-39 report / DOCS / README and context follow-up: flow writing, stale facts, citations

Program PATH, phases FLOW and TIDY (A-3, A-4) | Seat DOCS (opus) | worktree /home/claude/wt/TO-39, branch wt/TO-39, from wt/FLOW at 37ae002

## STATUS

DONE WITH CONCERNS. Two commits on wt/TO-39, not pushed, no agents dispatched:

- f12340c docs: describe flow writing, wrong answers, Listen and answer and You wrote; fix stale README facts
- e242955 docs(context): point citations at README and docs/, name Part One's files, add phase state

Concerns: (1) the flow files the docs cite (src/exercises/FlowLayer.tsx, src/writing/flowLine.ts, src/writing/boundary.ts) and flow behaviour were read on wt/TO-30 (402427b plus its uncommitted R-87 work), not on this branch; (2) "You wrote" is described for any written word or letter that misses, following TO-31's wiring notes, and the wiring itself happens at integration; (3) out-of-scope stale text remains (NOT DONE).

## FILES

`git diff --name-only 37ae002 HEAD`: README.md, docs/features.md, docs/data-and-privacy.md, docs/install-windows.md, context/README.md, context/01-overview.md to context/06-status.md, program-file/CONTENT-STANDARD.md (line 7 only: `git diff -U0` shows one hunk, `@@ -7 +7 @@`). CONTRIBUTING.md and docs/platforms.md unchanged (no link broke). No code, CHANGELOG, dist, CLAUDE.md or other program-file change.

What changed:

- README.md: What you can do gains the sentence line (Across the app, line 69), the wrong-answer flow with "You wrote" (line 71), Listen and answer prompts, answers and Hint (Course, line 39), and the two Grading settings (Settings, line 56). Develop warns against `npm run dev` on Windows and links CONTRIBUTING.md (lines 87, 93). Layout tree rebuilt (lines 106 to 131). Known limits updated (lines 142 to 152). First screen keeps its structure (lines 1 to 23); it grew from 2,328 to 2,539 characters.
- docs/features.md: new Listening items (line 57), Sentence writing rewritten for the flow line (lines 177 to 193), new Wrong answers with a You wrote subsection (lines 222 and 231), Settings split into Grading and Goals and motion (lines 127 to 129).
- docs/data-and-privacy.md: F-2 wording; a progress file without the two new settings; pen checks and You wrote send nothing.
- docs/install-windows.md: no release published yet; hashes come with each test build's read-me.
- context/: citations, sentence writing, the writing-check data flow, the directory map (src/writing flow and recognizer rows, src/exercises flow row, src/platform, native/, docs/), the saved settings key, Part One file names, the dev server note, and a "Phases FLOW, TIDY and REACH" section in 06-status.md.

## EVIDENCE

Acceptance 1 (features described, checked against the TO-30 report, spec and code):

| Feature | README.md | docs/features.md | Checked against |
|---|---|---|---|
| Flow writing: check on pause or next word, ink to print in place, spoken, same line, lift when full, misses in place, Done, Check word, Show me this word | 69 | 177 to 193 | TO-30 report AF-1 to AF-6; MER-02-flow-design 2 to 8; TO-30 CHANGELOG diff; wt/TO-30 WritingExercise.tsx (aword states 1420, sayChoice and chime 875 to 876, Show me this word 1117 to 1121, Done note 1343), FlowLayer.tsx:248 (nuqta) |
| The two settings and their values | 56 | 127, 187 | wt/TO-30 Settings.tsx:343 to 365, settings.ts:55 to 56 (autoCheck true, checkPause normal), boundary.ts:132 (Short 700, Normal 1200, Long 2000 ms), backup.ts:139 |
| Short words such as لا checked automatically | | 184 | R-87; wt/TO-30 boundary.ts header (uncommitted fix round) |
| Wrong-answer flow (explanation, one Try again with no XP, Show answer; match exception) | 71 | 222 to 229, 76 | tries.ts:10 to 38; ChooseExercise.tsx:95 to 130; explain.ts; R-51, R-52, R-55; CHANGELOG |
| Done scoring after an extra word misses | | 189 | R-72 |
| Listen and answer: clear prompts, natural answers, Hint, dictation exact, same-English rule | 39 | 57 to 65 | TO-29 report; CHANGELOG Changed; build.ts:94 to 104 (hint); alkitaab1a.ts:204, 209; module1.ts:32, 173 to 179 (hint "Yes, I'm a student.") |
| "You wrote" | 71 | 231 to 237 | TO-31 report (named only at score 95 and margin 10, lesson scope, target excluded, no network); explain.ts:335 to 350; recognize.ts:406 to 428 |

Acceptance 2 (seven stale facts and four MINORs, new locations):

| Item | Was | Now |
|---|---|---|
| 1 Motion and confetti | features.md:147, :117 | features.md:128 (Goals and motion, Reduced turns off confetti), :159 |
| 2 Wrong answers | features.md:66 (New words), :168 (Sentence writing), :202 (Lesson runner) | features.md:76, :188, :222 to 229, :241; README.md:71 |
| 3 Layout tree | README.md:105 to 122 | README.md:108 to 131 (screens, course modules, e2e specs, debug.ts, version.ts, platform/, native/, docs/, boundary.ts, recognize.ts, recognizeRun.ts, wordModel.ts, FlowLayer) |
| 4 "Everything else works offline" | README.md:138 | README.md:149 |
| 5 New browser starts empty | README.md:139 | README.md:150 |
| 6 Releases page | README.md:15; install-windows.md:20 to 22, 33, 39, 51, 87 | README.md:15; install-windows.md:20 to 22, 35, 41, 53, 89 (`gh api repos/clearmindsupply/Qalam/releases` and `/tags`: 0 and 0 today) |
| 7 Word quiz scope | features.md:67 | features.md:77 |
| F-1 Try again qualifier | README.md:77 | README.md:80 |
| F-2 "there" | data-and-privacy.md:48 | data-and-privacy.md:48 ("in Edge's storage") |
| F-3 hash check in the short fallback | README.md:19 | README.md:19 (links install-windows.md#check-the-file) |
| F-4 Open Qalam.cmd comes with the repository folder | README.md:7 | README.md:7 |
| R-86 dev server on the Surface | README.md:84, :90 | README.md:87, :93; context/04-workflow.md:67 |
| R-86, R-88 Part One file | CONTENT-STANDARD.md:7; context/03-course.md:13, :41 | same lines, alkitaab1a.ts and alkitaab1b.ts |

Acceptance 3 (context citations and phase state):

- Every line the TO-34 report lists under NOT DONE was rechecked: 01-overview 9, 26, 27; 02-architecture 67 (now 74); 04-workflow 56, 59, 64, 65, 67; 05-decisions 82; 06-status 52, 53 (now 61, 62); context/README 26 were changed. 01-overview 7, 14, 15, 22, 43; 02-architecture 9, 13; 04-workflow 49; 06-status 45 still point at valid README sections and stay.
- `python3 -I /tmp/to39/cites.py WORKTREE /home/claude/wt/TO-30 /home/claude/qalam -- context/*.md` (a scratch script that checks "(FILE.md, Section)" citations against headings and path tokens against the worktree, then wt/TO-30, then the live program file): 158 citations checked, 0 broken, exit 0. The same script on the base versions of context/ found the 7 stale section citations (01-overview 26 Writing pad and Drag and drop, 01-overview 27, 02-architecture 67, 04-workflow 59 and 64, 06-status 52). It cannot see a citation to a section name that still exists but no longer holds the fact (06-status 53, "README.md, Settings"; 04-workflow 56 and 65, bare "README.md"), so those were checked by reading. Negative test: "Open it on the Surface" put back in a scratch copy is reported, exit 1.
- 06-status.md lines 35 to 41: FLOW, TIDY and REACH, what is done and what is open, from LEDGER.md 2026-12-10 22:00 to 2026-12-12 22:40, with no ruling text copied.

Acceptance 4:

- `python3 -I program-file/reports/TO-34-data/linkcheck.py /home/claude/wt/TO-39 README.md docs/install-windows.md docs/features.md docs/data-and-privacy.md docs/platforms.md CONTRIBUTING.md context/*.md`: 68 relative links checked, 0 broken, exit 0. Negative test (a bad anchor in a scratch copy): 1 broken, exit 1.
- `npx prettier --check README.md docs context CONTRIBUTING.md program-file/CONTENT-STANDARD.md` and `npm run format:check`: clean.
- `grep -nP "\x{2014}|\x{2013}"` over every changed file: no match. Unslop pattern grep: no match.
- Rendered README (TO-34 IV&V render.py, headless Chrome at 960x1300): the first screen holds what Qalam is, Open it now, Install on Windows and the full-guide link, as before.
- Only the allowed files changed (FILES).

## LIMITS

- Flow behaviour was read from wt/TO-30, whose fix round for R-87 is uncommitted; the docs say short words such as لا are checked automatically, as R-87 orders. If the fix round or integration changes anything else, features.md lines 177 to 193 need a pass.
- "You wrote" is wired at integration; the docs follow TO-31's wiring notes (any written miss, letters by name). If integration wires it more narrowly, features.md:235 and README.md:71 need one edit.
- Pause values (0.7, 1.2, 2 s) are the boundary module's constants; the "runs longer" sentence summarizes its marks-and-parts grace in plain words.
- Context citations to program-file/reports/TO-30, TO-31 and TO-36 resolve in the live program file; the copy committed on wt/FLOW stops at R-74 and the ledger at 2026-12-11 00:08 (stated in context/README.md).
- Anchors follow GitHub's slug rules as the TO-34 script reimplements them; not checked on github.com. The render is headless Chrome with GitHub-like CSS, not Edge on the Surface.

## NOT DONE

- CLAUDE.md line 3 ("See README.md for features") and its Surface sync line pointing to "the GitHub release": R-79 names CLAUDE.md, but TO-39 forbids changing it.
- program-file/CONTENT-STANDARD.md line 13 still says writing items are "written one word at a time"; only line 7 was in scope.
- context/05-decisions.md does not digest R-65 to R-88; a pointer to DECISIONS.md and 06-status.md was added instead.
- The context bundle /home/claude/out/qalam-context.md was not rebuilt (outside the worktree).
- CHARTER.md:13 left unchanged, as the PM ruled at ledger 2026-12-12 22:40.
- No push, no PR, no agents.
