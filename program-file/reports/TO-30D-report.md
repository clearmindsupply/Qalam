# TO-30D report

STATUS: DONE WITH CONCERNS

FILES:
- /home/claude/qalam/program-file/baseline/MER-02-flow-design.md (the spec, sections 0 to 16)
- /home/claude/qalam/program-file/baseline/flow/flow.css (the CSS TO-30 appends to src/styles.css, verbatim; spec section 9)
- /home/claude/qalam/program-file/baseline/flow/01-write-word-2, 02-ink-to-print, 03-miss-w1, 04-line-full, 05-hint-shown, 06-done-offered, and (fix round 1) 07-retry, each `-1368` and `-390`, `.html` and `.png` (28 files); index.html linking them
- /home/claude/qalam/program-file/baseline/flow/app.css (the app's stylesheet extracted from dist/index.html, unedited), fonts.css, fonts/ (the four bundled woff2 files, OFL), mock.css (mockup-only layers)
- /home/claude/qalam/program-file/baseline/flow/today/ (today's build: 9 PNGs, idle, word ink, word 1 set, W1 at 1368 and 390, and the stray answer-line rule at 390)
- /home/claude/qalam/program-file/baseline/flow/tools/today.mjs, capture.mjs, compose.mjs, count.ts (regenerate everything: capture then compose, from the repo root after `npm run build`), capture.json (pass 1 output), measure.json (boxes, errors and font checks per page)
- this report

EVIDENCE:
- Loaded the frontend-design skill; its plan, review against the default and the changes after the first mockup pass are spec section 1.
- Read the order, CLAUDE.md, CHARTER.md A-3 (AF-1 to AF-10), DECISIONS.md R-51 to R-69, MER-02-design.md, MER-02-gamify.md (0, 1, 5.7, 7), MER-02-gamify-addendum.md in full, TO-28 and TO-29, and the source files the order lists plus layout.ts, guides.ts, render.ts, debug.ts, speech.ts, tts.ts, settings.ts, backup.ts, Settings.tsx, XpPop.tsx (RetryBanner), build.ts (respond), module1.ts, tests/e2e/helpers.ts and retry.spec.ts.
- `npm run build` in /home/claude/qalam: dist/index.html SHA-256 913eefb8c841f207aa18c6adb9b78306904dbc65220b94dbc520b36e51220531 before and after (reproducible, unchanged). `git status` shows no change outside program-file; nothing committed.
- Today's app driven in the system Chrome with a synthetic pen (CDP pen events, the e2e helpers' method) at 1368x912 and 390x844 to m1-l4's "أنا من مصر": screenshots in flow/today; measured pad 1144 by 497 idle, 354 to 377 in W1 at 1368; at 390 the pad moves up 65 px when the head repacks.
- Course data extracted with vite-node from `ALL_LESSONS`: 2761 write items, 885 multi-word, 599 distinct multi-word texts; 861 distinct by (text, mode, audio) with a model of 2 or more words (2 words 217, 3 250, 4 180, 5 97, 6 85, 7 25, 8 7); 7 Listen and answer items where a shorter accepted answer is a prefix of the model (the Done case), including m1-l2 "Answer yes." (نعم / نعم أنا طالب).
- Measured Qalam Naskh in the browser through `window.__qalam.layoutLine`: ascent 0.91, descent 0.43, body 0.50 em; print widths of every course word at 56 to 104 px (word median 191 px at 104).
- Mockups: pass 1 drove the real app to three sentence items at both sizes, wrote and checked real words (4 words of the ak1-c8 sentence, 1 of m1-l4) and captured the app's own markup, including a real W1 slip from word 2 written without its dots ("Check the dots ... Dots: ي 2 below."). Pass 2 composed static pages from that markup with app.css plus flow.css, mock ink from the font skeleton drawn with perfect-freehand and the app's pen options. Pass 3 screenshotted every page after its entrances settled (1000 ms; paused frames for the sweep at 190 ms, the wait line at 60 percent, the lift at 160 ms).
- All 12 final screenshots opened and looked at (and today's 9). Every page: 0 console errors or warnings, 0 page errors, 0 failed requests, bundled fonts loaded (`document.fonts.check` true), no sideways scroll, no write-body overflow; pad fully visible in every state (250 of 250 at 1368, 136 of 136 at 390) and at the same top in idle and W1. The 390 W1 page at 360x780: bar top 478, pad bottom 467.
- Found and verified in today's build an existing stray: the sentence answer line inherits the word bank's 70 px ruled background, which draws a green line through a two-row answer line at 390 (today-05). The fix is one rule in flow.css (spec 7.2).
- Contrast of every new pair computed with the WCAG 2 formula (spec section 9).
- Copy checked: no em dash (U+2014) in the spec, flow.css or any mockup; sentence case; no exclamation marks.

LIMITS:
- Mock ink is the font skeleton, scaled 1.15 and slanted, not a pen recording; real handwriting will look rougher, which makes the ink-to-print change more visible, not less.
- Segoe UI Variable is not on the build host; body text uses the Linux fallback, as in every earlier design seat. Nunito and Naskh are the bundled files.
- Word-boundary thresholds are TO-28's and were not available (its findings were not yet written when this order closed); the spec uses `P`, the next-word gap and the minimum ink as parameters (section 13).
- Timings (380 ms sweep, 240 ms lift, wait line from 0.4P) and the room factor 1.3 are design values, not user-tested.
- No screen reader was run; live texts are specified and the W1 live text was read back from the app's DOM.
- Mockup measurements come from static pages with the app's CSS and the spec's CSS, not from a built TO-30.

NOT DONE:
- No app code changed, nothing committed or pushed, no agents dispatched (by order).
- No reduced-motion screenshots: the reduced forms are stated (spec 3.3, 4) and backed by CSS; the order did not ask for them.
- The retry.spec F-7 replacement and the open points in spec section 16 need the PM.

## Acceptance

| AC | Where |
|---|---|
| 1. Every bullet in section 3 decided, with reasons, buildable | Writing surface and line full: 0, 2.1 to 2.6 (sizes, formulas, the lift rule and timing). Ink to print: 0, 3.1 to 3.3 (DOM, where the print sits, timeline, easing, reduced). Pen-up wait: 0, 4 (timing, geometry, cancel rules, reduced). Wrong word: 0, 5.1 to 5.4 (states, held strokes, pen-down retry, banner). Hint and Done: 0, 6.1, 6.2 (placement, labels, states, `endSentence`). Check word and Settings: 7.1, 7.3 (labels, keys, defaults, placement). Speech: 8.1. Screen reader and keyboard: 8.2, 8.3. Layout at 1368 and 390 within R-61: 10. Class names, props and files: 9, 11; copy: 12. |
| 2. Six states at 1368x912 and 390x844, opened and looked at | Spec 15; 12 PNGs in baseline/flow, each viewed; measure.json. |
| 3. Copy rules; R-51, R-52, R-55 unchanged in the miss flow | Copy list 12 (no em dashes, sentence case). Retry rules table 5.3; mockup 03 shows the real W1 slip and today's W1 actions. |
| 4. What is left to TO-28 | Spec 13 (8 items). |

## Concerns for the PM

Round 1 note: R-71 has since ruled on concerns 1 to 3 (accepted) and on the line size (concern 3, ships). What is still open after fix round 1 is in spec section 16: the Done scoring consequence (F-12) needs a ruling, and the synthetic-ink warning goes to TO-28 and TO-30.


1. retry.spec F-7 (240 px of pad at 390x844) cannot hold for a line-sized pad (136 px at 390). The spec replaces it with "the whole line is visible and its top does not move" (10, open point 1); that changes a test born from an IV&V finding, so it needs a ruling before TO-30 edits it.
2. Behaviour changes TO-30 will make that a reviewer could read as rule changes, all stated with reasons: the retry banner moves from the head into the bar in flow and shows only while the word is on its retry (5.4); a right word that is spoken plays no chime (8.1); set words go through the "Speak what you choose and write" setting, which today's sentence words ignore (8.1); `tries.ts` gains `endSentence` for Done, with no change to the existing functions (6.2).
3. The writing size drops from today's one-word pad (about 388 px from ascender to descender at 1368) to a 104 px line (139 px band). It is a deliberate notebook size, but it is the biggest change Cal will feel; open point 3 offers a later "Line size" setting if the cold run says so.
4. At 390 px a line holds one or two words of Part One length, so lifts are frequent on phones (R-61 limit).

## Fix round 1

IV&V round 1 (`verification/TO-30D-ivv.md`): FAIL on F-1 MAJOR and F-2 to F-14 MINOR. Each is fixed by the record's suggested fix unless noted. The spec is now v1.1 and lists the changes under its header. R-71 is applied throughout: the F-7 replacement for sentence items, the banner on the idle bar, no chime for a spoken word, set words following the speech setting, `endSentence`, and the 139 px line. No app code was changed and nothing was committed. dist/index.html is unchanged (913eefb8...0531).

| Finding | Fix | Spec sections |
|---|---|---|
| F-1 MAJOR, a next-word-trigger miss lets the learner's next stroke spend the retry | `FLOW_SETTLE` = 600 ms. This only applies when W1 came from the next word's pen-down. The settle clock starts when W1 appears and restarts at every pen-up. A pen-down before it reaches 600 ms is held (35 percent, never checked) and the bar stays in W1. A pen-down after the pen has rested 600 ms is Try again, as today. The buttons work at once. A W1 from a pause or Check word keeps today's immediate pen-down. The record's e2e is added: a second stroke 200 ms after the first pen-up, W1 still shown, both held strokes drawn, tries `n` 1 phase `wrong`; then a pen-down after the settle starts the retry. I also added a button case and a pause case. The constant is in FL1 and section 13. Mockup 03 now shows two held strokes. | 0, 2.3, 5.1, 5.2, 5.3, 11 FL1 and FL3, 13 item 9, 14, 15 |
| F-2 lift timing, the nuqta in a slot too small, ink off the pad | `needsLift` is decided at the set. The lift runs from the sweep end, 380 to 620 ms, stated once in 2.5 and once in 3.2. The nuqta never marks a slot that fails `needsLift`; after a lift it appears at the margin when the lift ends. Unchecked ink no longer holds the lift back. It is never moved, and it is checked and printed where it is. Off-pad points are kept and scored, which matches today's `toPoint`. I added the narrow-room e2e. Mockup 04 shows no nuqta mid-lift, and its lift rule now uses print boxes only. | 2.3, 2.4, 2.5, 3.2, 14, 15 |
| F-3 print placement stated two ways | One formula: `printRight = min(inkRight, marginX - 8, prevPrintLeft - 0.3F)`. "Closes up neatly" is deleted. `.flow-set` carries `data-print-right`, and the AF-2 test reads it plus the canvas glyph's right column. `printRight()` is added to FL1. | 3.1, 11, 14 |
| F-4 backup keys | backup.ts is named in FL7. It gets the two `raw.autoCheck`, `raw.checkPause === undefined` lines beside `dailyGoal` and `motion`. | 7.3, 11 FL7 |
| F-5 banner CSS and state R | I used the record's second option: flow.css resets `.checkbar .retry-note { margin: 0 }`. This needs no XpPop change, because the banner keeps today's markup. At 760 and under the banner shares Skip's row. State R's bar (Skip, banner, Check word) is described, and the `focus` prop is true only for the button. Mockup 07-retry is added at both sizes. | 5.4, 9, 11 FL12, 15 |
| F-6 answer-line reserve | The reserve is the tallest of every accepted answer, each measured with all its words. The mockup script does the same; 06 measures both answers. | 7.2 |
| F-7 two pad heights | `h = evenCeil((above + ascent + descent + 0.12 + below) F)`. It still gives 250 and 136, and the unit test now checks that it follows `flowAir`. | 2.1, 11 FL1, 14 |
| F-8 Hint open at 390 | Recorded as a phone-width limit under R-61: up to 8 px of bottom air sits under the bar, while the band and the verdict line stay visible. At 1368 there are 148 px clear. The F-7 replacement e2e runs on a Listen and write item with no Hint. | 6.1, 10, 14 |
| F-9 mock ink at 390 missing letters | The cause is wider than one word. I measured 15 course words: the skeleton keeps 37 to 93 percent of its body points at 56 px, and 57 to 106 percent at 104 px. So the mockups now take every skeleton at 208 px and scale it to F; اسمي at 390 has its alif. Section 14 tells TO-30's e2e to do the same, or to assert the skeleton is whole. Open point 7 passes the same warning to TO-28. | 14, 15, 16 |
| F-10 edge cases | (a) A stroke in progress when the last word is set fades at its pen-up and is never checked (2.6 item 5). (b) Width change: typed words are placed with `right:`, so they keep their distance from the margin. They lift at once if they would cross the inset or `F` changes. Unchecked ink is not moved (new 2.7, plus an e2e). (c) `offersDone` lives in `src/writing/sentence.ts` (FL11, unit test). (d) `penDown(): boolean` returns true while any pointer has a stroke or an erase in progress (FL2). (e) `BarAction` gains `className`, which gives Done its `flow-done` class (6.2, FL6). (f) In flow the idle primary is always inside `.checkbar-actions.is-idle`, so Check word keeps its place (FL6; mockups regenerated). (g) A filled-in word has no sweep: its ink fades in 160 ms, the red print shows at once, and its answer slot has no delay (`.has-flow .aword.is-skipped.is-new`; 3.2 plus an e2e). | 2.6, 2.7, 3.2, 6.2, 9, 11, 14 |
| F-11 `endSentence` on an empty sentence | Guard `if (s.words.length < 2) return s;` and a unit case. | 6.2, 14 |
| F-12 Done scoring consequence | Stated for a ruling. The spec keeps R-55 and R-69 as written, which leaves W1's actions as today; my recommendation is to accept it. Done in W1 is named as the alternative scoring rule. | 5.3, 6.2, 16 item 2 |
| F-13 course counts | The key is named, and 2761, 885 and 599 are quoted. The 861 figure is distinct by (text, mode, audio) with a model of 2 or more words, recounted with `baseline/flow/tools/count.ts`. The same fix is in this report. | 2.5, EVIDENCE |
| F-14 flow.css fallbacks | 250px and 136px. | flow.css |

Evidence for this round:
- Recaptured from the real app (`capture.mjs`) and recomposed (`compose.mjs`): 14 pages, each with 0 console messages, 0 errors and 0 failed requests. No sideways scroll and no body overflow. The pad was fully visible on every page (250 of 250 and 136 of 136) and its top was unchanged from idle through W1 and R.
- Every one of the 14 PNGs was opened and looked at.
- No U+2014 appears in the spec, flow.css, the mockups or this report.
