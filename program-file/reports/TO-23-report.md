# TO-23 report

STATUS: DONE
FILES: /home/claude/qalam/program-file/baseline/MER-02-gamify-addendum.md; /home/claude/qalam/program-file/baseline/img/TO-23/prototype.html; /home/claude/qalam/program-file/baseline/img/TO-23/01-wrong-choose-1440.png to 25-streak-100-1440-final.png (32 screenshots, listed in addendum section 10); this report.
EVIDENCE: Loaded the frontend-design skill; its plan and review are addendum section 1. Read the order, MER-02-gamify.md in full, TO-20-ivv.md (F1 to F13), R-35, R-36, R-43, R-51, CLAUDE.md, the TO-20 prototype, and the TO-21 worktree read only (29bbfb6 at the start; 70d8cc6 plus its step 4 working tree later, to match the names TO-21 has already built: `grantXp`, `GrantResult`, `rewardAnswer`, `StatsBar`, the `moment` slot in `celebrations.ts`). Screenshotted the live app (dist at 29bbfb6) in a choose and a pen wrong state at 1440 and 390 to measure today's bars and pad. Extracted the addendum's `tries.ts` code block and ran it under Node 22 against RT-1, RT-2, RT-3, RT-8 and RT-9 ("all statements hold"), and ran RT-4 against a copy of the real `run.ts`: a miss then a right retry gives the same state as a plain miss, queue `["0", "1", "0r" (retry)]`, report true. Computed every new colour pair with the WCAG 2 formula (script below). Built the prototype as a copy of TO-20's (fonts embedded, F9 and F11 applied) with 11 new hashes and captured it with Playwright and system Chrome at 1440x960 and 390x844, mid-animation, final, after clicks and key presses (Enter for Try again, a wrong retry, Show answer), with OS reduced motion and with the Motion setting class.
SOURCES: No new web sources. Structure only follows the Duolingo patterns already cited in MER-02 section 13 (R-35); no Duolingo name, mascot, colour, sound or artwork is used. Course data read from the TO-21 worktree: VOCAB entries (السلام عليكم, الحمد لله, شكرا, كيف حالك|f, بيت, مطبخ), `LETTER_SOUNDS`, `describe`, `ARABIC_LETTER_NAMES`, the scorer's hint strings, `partsOf`, ak2-l1 titles.
LIMITS: The scorer reports no per-letter or join location inside a word, and TO-21 may not change it, so pen explanations name letters only through `confusedWith` (single letters), the dot checks and a dot map from new ScriptConfig data. Prototype pen ink is the Naskh face, not a recorded stroke; its red marks are a pixel difference of the model with and without the missing dots, not the scorer's. Segoe UI Variable is not on this host (body text uses a fallback). No screen reader was run; the live text was read back from the DOM. Mid-animation frames are timing-approximate. Timings are design values, not user-tested.
NOT DONE: No source edits (by order). MER-02-gamify.md and the TO-20 prototype are untouched: section 3 of the order says to update `baseline/img/TO-20/prototype.html`, section 5 puts prototype updates in `baseline/img/TO-23/`; I extended a copy in TO-23 so the file IV&V checked for TO-20 stays as checked.

## Acceptance

| AC | Where |
|---|---|
| 1. a), b), c) for every exercise kind and moment, with the data each line uses | a) states 3.1, actions per kind 3.7, templates per kind with a data column 3.5 (choose meaning, choose Arabic, heard, match, word bank, drag and drop, letter builder, copy, recall, dictation, sentence word; intro and compose have no wrong state), pen flags 3.6, new item fields 3.4, slip layout and CSS 3.9, keyboard, pen, focus, screen reader 3.10, scope 3.11. b) events and data 4.1, XP pop per kind 4.2, combo 4.3, goal drawer with timeline 4.4, measured layout 4.5, reduced and screen reader 4.6. c) moments table C1 to C12 with trigger data, reuse or new, queue slot and reduced form 5.1; keyframes 5.2 to 5.7; queue 5.0. |
| 2. Retry rules match R-51, each unit-testable | 3.2 RT-1 to RT-12 and the code in 3.3; RT-1 to RT-4, RT-8, RT-9 executed (EVIDENCE). Explanation from course data only, retry earns no XP, never first-try right, later re-queue and review unchanged. |
| 3. Layout at 1440 and 390, no overlap with pad or CheckBar, no sideways scroll | 3.9 and 4.5 wireframes with measured boxes; every screenshot run asserted `scrollWidth === clientWidth` and no intersection of `.xp-pop` or `.goal-drawer` with `.pad` or `.checkbar` (20 of 20 frames clear). |
| 4. Contrast table for new pairs; copy list complete | Section 6 (text and non-text, plus pairs noted as not required); section 7 copy list including templates, screen reader text, letter names and the MER-02 plural fixes. |
| 5. Prototype opens from disk, no console errors or network requests; screenshots listed | Section 10. All 32 captures: 0 console errors or warnings, 0 requests other than `file:` and `data:`, 0 running animations at 100 ms under reduced motion. |

Measured boxes (CSS px, left, top, right, bottom): 1440 pen right first try at 560 ms: pop 630,111,808,141; drawer 936,16,1316,55; pad 148,147,1292,786; bar 0,866,1440,960. 390 pen at 700 ms: pop 105,106,283,136; drawer 66,14,378,53; pad 16,143,374,650; bar 0,682,390,844. 390 choose: pop 196,414,374,444 (clamped). Pen W1 at 390: pad 306 px tall (minimum 240) with the slip open. Unit row of 10 nodes: 566 px at 1440, 323 px in 342 px of content at 390. Perfect mark right edge 949 against the margin line at 1368 (1440), 317 against 370 (390).

Contrast script (run with `python3 -I`):

```python
def hx(h): h = h.lstrip('#'); return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))
def lin(c): c = c / 255; return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
def L(rgb): r, g, b = (lin(x) for x in rgb); return 0.2126*r + 0.7152*g + 0.0722*b
def blend(fg, a, bg): return tuple(round(a*f + (1-a)*b) for f, b in zip(hx(fg), hx(bg)))
def cr(a, b):
    la, lb = L(a if isinstance(a, tuple) else hx(a)), L(b if isinstance(b, tuple) else hx(b))
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)
rule = blend('#8fb9aa', .32, '#fbfcf9'); rays = blend('#e0a526', .30, '#fbfcf9')
# ink/white 15.10, ink/paper 13.45, ink-2/white 7.34, ink-2/saffron-bg 6.47, right-ink/right-bg 6.81,
# ink/saffron 6.89, ink/sheet 14.67, ink/rule 11.81, ink/rays 11.79, ink-2/sheet 7.13, ink-2/rule 5.74,
# white/green 5.05, green/white 5.05, red/white 5.44, red/paper 4.84, green/right-bg 4.04,
# green/track 3.87, tile-lip/paper 3.07, saffron-lip/paper 4.17
```

## Concerns

1. Pen items go from unlimited Try again to one retry per appearance, as the order sets; the item still returns later, in review and in Keep writing. One constant (`RETRY_LIMIT`) if Cal wants more.
2. Three behaviour changes need the PM's nod: the whole-sentence restart is removed; a match with any mistake now counts as a miss (0 XP, back once at the end, into review); XP is granted at the check, so a learner who closes the lesson before Continue keeps it.
3. Two existing bugs the build must fix along the way: LetterBuilder reports its last result (a retried build counts as first-try right and gets review credit), and MatchPairs reports right whatever the mistakes.
4. "Drag and drop" in the order's list is read as the word bank with English tiles; if the PM meant something else, one template row is added.
5. MER-02's tier-1 unlock sentences read "1 units", "1 perfect parts", "1 lessons", "1 days"; the addendum's copy list fixes them, which TO-21 should fold into step 4.

## Fix round 1

STATUS: DONE (round 1 findings addressed; addendum v2)
FILES: /home/claude/qalam/program-file/baseline/MER-02-gamify-addendum.md (v2); /home/claude/qalam/program-file/baseline/img/TO-23/prototype.html (hashes `#wrong-word` and `#complete-goal` added); 38 screenshots in /home/claude/qalam/program-file/baseline/img/TO-23/ (all 32 retaken, plus 26 to 31); this section.
Inputs: verification/TO-23-ivv.md (F-1 to F-12), R-52, R-55, the fix-round order; TO-21 read only (now at e9899cd) for `session.xp` (Runner.tsx:72, 85-86), KeepRunner's grant in `onDone` (KeepRunner.tsx:137), `unitLabelOf` (course/index.ts:51), `makePracticeSet` (ai/practice.ts). The names TO-21 already built against are kept: `rewardAnswer`, `GrantResult`, the `moment` slot.

| Finding | Fix | Evidence |
|---|---|---|
| F-1 MAJOR | 3.3 adds `SentenceTries` (`startSentence`, `answerWord`, `retryWord`, `showWord`, `setWord`, `sentenceFirst`, `sentenceXp`): one Tries per word, decided once when the last word is set; `onAnswer(sentenceFirst)` fires then, once (R-55); 4.1 combo changes only then; RT-6 amended, RT-13 (unit) and RT-14 (e2e) added. | The 3.3 block, extracted verbatim and run under Node 22: "sentence and match statements hold" (word 2 missed then right on its retry: `done` false until the last word, then `sentenceFirst` false, `sentenceXp` 0, a second `setWord` changes nothing); RT-1 to RT-4, RT-8, RT-9 rerun on the same block: all hold. |
| F-2 MAJOR | 3.5 routes pen items on `ex.reveal` first, then `mode`: reveal means Dictation, recall without reveal (with or without audio) means Recall, copy or trace means Copy; the Recall and Dictation rows renamed to match; an explain.test fixture from `recallOf('بيت')`. | 3.5 routing paragraph and rows; the `#wrong-pen` prototype item (recallOf's prompt, Recall rows) now agrees with the table. |
| F-3 MAJOR | The crossing burst leaves the drawer: a `.drawer-burst` layer in the top bar at the check's centre, above the drawer, 8 nuqta fanned up and down (no more than 30 degrees toward the right), 12 to 28 px; `.runner-top` and `.done` get `overflow-x: clip` as backstops; the complete screen's goal check and the perfect mark use the same fan; 4.5 corrected; e2e added. Kept visible, as the fix-round order asks (open point 2). | Sampled every 50 ms through the whole animation of 13 hashes at 360x780, 390x844 and 1440x960: 2237 frames, 0 with `scrollWidth !== clientWidth`, no exercise body, complete screen or top bar scrolling sideways. Burst: 8 of 8 nuqta visible at peak at all three widths, none inside `.goal-drawer`; sampled every 20 ms, furthest right 340.4 at 360 and 370.4 at 390 (19.6 px clear), inside the 64 px top bar (1 to 63). Complete-screen burst at 360: right 351.7; perfect mark burst at 360: right 306. Screens 09, 10, 29, 31. |
| F-4 MAJOR | Match written as the one exception (R-55): no forced stop, the first mistake makes it a miss, Show answer from the second mistake beside the board; `matchReported`, `matchOffersShowAnswer` in 3.3; RT-16. | 0.1, 3.1, 3.7 match row; RT-16 statements run with the RT-13 script: reported true only at 0 mistakes, Show answer only at 2 or more while the board is open. |
| F-5 | RT-15: no imports from `src/ai` in `explain.ts` and `ExplainSlip.tsx`; e2e with a key pasted and `api.anthropic.com` routed to a counting mock, 0 requests through W1, R, W2, S. | 3.2 RT-15, section 8. |
| F-6 | 3.4 fallback rules: letter with no `en` uses `describe(ch)`; missing clauses drop with their punctuation; Arabic falls back to the text; You chose with no key shows the pick as shown; empty rows left out. Fixture from `makePracticeSet(['ب'], [])`. | 3.4, section 7 strings `"{say} ({tr})."`, `"“{text}”."`, section 8 fixture. |
| F-7 | At 760 px and under, while a result shows: the retry banner hidden (first option), the sentence answer line packed (30 px words, 48 px line), the score ring 44 px, the slip tighter, the dot map run on after the hint. A 390x844 e2e asserts a visible pad of at least 240 px. Numbers labelled approximate. | Prototype `#wrong-word` (answer line from styles.css values): visible pad at 390x844 W2 384 px, S 295 px; at 360x780 W2 276, S 240; one-word pen W1 342 at 390, 255 at 360 (v1 without packing: S 240 at 390, 183 at 360). Screens 26, 27, 28. |
| F-8 | (a) `firstLetterDiff` compares normalized letters with spaces removed, the article counted; (b) word and letter numbers count from 1; (c) the choose meaning Answer row now reads `({A.tr})`, and the bare form is out of the copy list. | 3.5 table and paragraph; 01, 02, 04b retaken with the parentheses. |
| F-9 | H7: Runner adds `reward.xp` from `onAnswer` to `session.xp`; RT-12 and an e2e that the XP earned tile equals the stats change. | H7, 0.2 item 10, RT-12, section 8. |
| F-10 | Keep writing grants at the first answer's check (first option), not in `onDone`; its drawer then opens at 4.4's time 0. | 0.1, 0.2 item 1, H11, 4.1, 4.2, section 8. |
| F-11 | Names for ة ى ء أ إ آ ؤ ئ live in `EXPLAIN_LETTER_NAMES` inside explain.ts, read only there; `ARABIC_LETTER_NAMES` and `arabicNames.ts` unchanged, so no prompt or `describe()` text changes (R-55). | H4, 3.6, section 9 (arabicNames.ts off the changed list), section 8 test. |
| F-12 | (a) `unitLabelOf(module).toLowerCase()` replaces the invented `unitWord`; (b) the slip margin named as "the `.page::after` red at 32 percent", not a token. | 5.3, section 1; grep finds no `--margin-line` or `unitWord` left. |

Also changed so 360 px holds everywhere: unit row nodes at 760 px and under are 24 px with 6 px gaps (10 nodes in 294 px; 312 px of content at 360). Reduced motion, OS and the Motion class, on `#xp`, `#complete-goal`, `#wrong-word`, `#perfect`, `#unit` at 360 and 390: 0 running animations at 100 ms, no burst shown, no sideways scroll (20 of 20). All 38 captures: 0 console errors or warnings, 0 requests other than `file:` and `data:`. Sweeps: U+2014 and U+2013 0 in the addendum, report and prototype.

Concerns:
1. F-3: R-55 says take each finding's first option, which for F-3 was dropping the burst; the fix-round order says the burst must stay visible and unclipped. I kept it, out of the drawer and fanned away from the edge. The backstop clip holds either way, and dropping it later changes no measurement.
2. The sentence-word pad heights come from the prototype, not the real answer line. The F-7 e2e on the build is the measurement that counts. At 360x780 the S state lands on exactly 240 px.
