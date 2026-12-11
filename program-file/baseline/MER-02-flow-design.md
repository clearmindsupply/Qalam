# MER-02 flow design v1.1: a sentence written on one line that types itself

Seat DESIGN. Program PATH, phase FLOW (Charter amendment A-3). Task order TO-30D. Rulings and rules in force: A-3 (AF-1 to AF-6), R-51, R-52, R-55 (retry rules, unchanged here), R-58 N-2, R-61, R-68 (phone-width limits), R-69 (an automatic check that misses counts as the first answer), R-70 (answer variants), R-71 (this spec's departures accepted: the F-7 replacement for sentence items, the retry banner on the idle bar, no chime for a spoken word, set words follow the speech setting, `endSentence`, the 139 px line).

v1.1 changes, from `verification/TO-30D-ivv.md` round 1 (F-1 MAJOR, F-2 to F-14 MINOR): a settle time after a miss found on the next word's pen-down, so the learner's next stroke cannot spend his retry (F-1, 5.2); the lift decided at the set and run when the sweep ends, the nuqta never at a slot too small, ink past the pad's edge kept (F-2, 2.4, 2.5, 3.2); one print placement formula (F-3, 3.1); backup.ts named (F-4, 7.3); the banner's CSS and state R, with mockup 07 (F-5, 5.4); the answer-line reserve over every candidate (F-6, 7.2); one pad height formula (F-7, 2.1); the Hint at phone width recorded (F-8, 10); whole mock ink at 390 and a note for the e2e ink (F-9, 14, 15); seven edge cases settled (F-10); `endSentence` refuses an empty sentence (F-11, 6.2); the Done scoring consequence stated for a ruling (F-12, 6.2, 16); the course counts named (F-13, 2.5); flow.css fallbacks (F-14).

Purpose. The one spec TO-30 builds flow writing from. Today a sentence is written one word at a time on a pad laid out for that word, the learner presses Check word, the word is set in the answer line and the pad clears. Cal wants OneNote's ink to text: "as I write one word, it checks it, and then it puts it into a text to font like format ... and then I'm able to keep writing, and ... it announces the word that was just written." This spec turns the pad into one notebook line: each word is checked when the pen rests or the next word starts, the line types it in place in Naskh, says it, and the learner keeps writing to its left.

Inputs read. CLAUDE.md; CHARTER.md (A-3, AF-1 to AF-10); DECISIONS.md (R-51 to R-69); MER-02-design.md; MER-02-gamify.md (sections 0, 1, 5.7, 7); MER-02-gamify-addendum.md (all; retry states 3.1, rules 3.2, tries.ts 3.3, slip 3.9, pen and focus 3.10, XP pop 4.2); task orders TO-28 and TO-29 (interfaces this spec meets); `src/exercises/WritingExercise.tsx`, `src/ink/InkPad.tsx`, `src/ink/render.ts`, `src/exercises/ExplainSlip.tsx`, `src/exercises/ui.tsx` (CheckBar), `src/exercises/XpPop.tsx` (RetryBanner), `src/writing/layout.ts`, `src/writing/guides.ts`, `src/debug.ts`, `src/audio/speech.ts`, `src/audio/tts.ts`, `src/core/settings.ts`, `src/core/backup.ts`, `src/screens/Settings.tsx`, `src/course/build.ts` (respond), `src/course/module1.ts`; `src/styles.css` (.write-body, .pad, .answer, .answer-line, .aword, .checkbar, .slip, the 760 px and reduced-motion blocks); `tests/e2e/helpers.ts`, `tests/e2e/retry.spec.ts` (RT-14, F-7). The built app (`npm run build` at 6dfe6df, byte-identical to the committed `dist/index.html`, SHA-256 913eefb8...0531) was opened in the system Chrome at 1368x912 and 390x844 and driven to a sentence item with a synthetic pen: `baseline/flow/today/*.png`.

Limits. The mockups are static pages: the app's own markup (captured from the running app, including the real W1 slip) with the app's own stylesheet and this spec's CSS. Their ink is the font's skeleton (the strokes the e2e helpers write with), scaled 1.15 and slanted like a hand and drawn with perfect-freehand using the app's pen options; it is not a pen recording. Segoe UI Variable is not on the build host (body text falls back to the Linux face, as in every earlier design seat); Nunito and Naskh are the bundled files. Timings are design values, not user-tested. No screen reader was run. Word-boundary thresholds (pause lengths, next-word gap, minimum ink size) belong to TO-28 and appear here as parameters (section 13).

Mockups: `baseline/flow/*.html` and `*.png`, the six states the order names plus state R, at 1368x912 and 390x844, listed in section 15; `baseline/flow/index.html` links them. The CSS in section 9 is `baseline/flow/flow.css`, verbatim.

## 0. Decisions

| Topic | Decision | Why |
|---|---|---|
| Writing surface | The pad becomes one writing line of a fixed word size: 104 px Naskh at 761 px and up, 56 px at 760 and under. The pad is the line's height (250 px and 136 px), top-aligned under the answer line. Words are written right to left from the red margin. | A fixed size keeps the hand's size the same in every item (muscle memory) and does not leak the sentence's length, which a line laid out for the whole sentence would (a long sentence would get small guides). At 104 px the body of a letter is 52 px, about 10 mm on Cal's Surface Pro (267 ppi at 200 percent, 0.19 mm a CSS pixel), the body height of a beginner's Arabic exercise book. |
| Line full | Decided when a word is set: if the room left of it is less than the next word needs, the typed words lift toward the answer line as soon as the sweep ends (380 to 620 ms) and the line is clear again; the next word starts at the margin. The nuqta never marks a slot that is too small. | Scrolling moves the place the pen is aiming at, and a second ruled line needs room 390 px does not have. A lift moves only print, never ink, and the pen always writes on the same line at the same height. |
| Ink to print | A right word's ink is typed in place: a saffron caret sweeps right to left across the word in 380 ms; behind it the ink has become Naskh print sitting on the baseline, right-aligned to where the word began. The answer line takes the word as the sweep ends. Reduced motion: print at once. | This is the one memorable motion, and it moves in the direction of writing. The print snaps to the line, so the line tidies itself as the learner goes. |
| Print colour | Typed words on the line are `--ink-2`; fresh ink is the pen's `#1C2541`. A filled-in word is red; a word right on its retry keeps a thin red line under it. | The darkest thing on the line is what the learner is writing now. Red keeps the teacher's red pen of the answer line (`.aword.is-fixed`, `.is-skipped`). |
| Pen-up wait | A 3 px saffron line appears under the word after 40 percent of the pause and fills right to left over the rest. Never while the pen is down, never for ink too small to judge, gone the moment the pen touches down. | It warns "a check is coming", which is when a learner adds forgotten dots; quick lifts between letter groups and dots never show it. |
| Verdict line | The same line becomes the verdict: it fades with the ink when the word is right, turns red and stays when it is wrong. | One element, three meanings; the miss is marked in place without striking the learner's ink (addendum principle). |
| Nothing moves under the pen | No layout change while the pen is down. A check fired by the next word's pen-down shows a miss, or the finished sentence, only when that pen lifts. The answer line keeps one height for the whole item; nothing above the pad changes size between idle and result states. | The pen-down trigger (AF-1) means checks land mid-stroke. A pad that shifts under a stroke ruins the stroke. |
| A wrong word | Marked in place (red line, green model and red marks as today). The CheckBar shows today's slip and actions: W1 Skip word, Try again; W2 Show answer, Continue; S Continue. A pen-down on the pad at W1 is Try again, as today. Strokes the learner made after the missed word are held at 35 percent: Try again clears them with the missed word, Skip word keeps them as the start of the next word. When the miss was found on the next word's pen-down, a pen-down counts as Try again only after the pen has rested 600 ms (`FLOW_SETTLE`); a stroke before that is held too. | The CheckBar is where every kind shows right and wrong (addendum decision), with its focus, Enter and live-region rules already tested. In-place marks answer AF-3's "marked in place". The settle time exists because a learner who started the next word is mid-word when that miss appears: his next stroke lands 100 to 400 ms later, before he can react, and must not spend his one retry on a fragment of the next word. |
| Retry banner | In flow it moves from the head into the CheckBar's idle left area, and shows while the current word is on its retry. | A pen-down starts the retry; a banner appearing above the pad would push the pad down under that stroke. |
| Hint | A quiet "Hint" button beside Play and Slow on Listen and answer items (`ex.hint`); it opens a saffron line under the prompt: "One answer: “Yes, I'm a student.”". The button becomes "Hide hint". No cost. | Sits with the other listening aids. "One answer" says it is one of several, as the slip's Listen and answer row already does. A cost would be a new scoring rule A-3 does not ask for (open point 3). |
| Done | When the words set form a full answer and a longer accepted answer is still possible, the idle bar shows "That is a full answer. Keep writing, or press Done." and a Done button (secondary) left of Check word. Enter runs Check word when there is unchecked ink, else Done. Not offered in W1, R, W2 or S. | Buttons keep their places while the learner writes (no swap under the hand). The note says why the item did not finish by itself. Keeping W1's actions exactly as today keeps the retry flow unchanged. |
| Check word | Stays as the bar's primary, enabled whenever the line has unchecked ink, with or without the setting. Pressing it checks at once. | AF-1 manual fallback; it is also the keyboard and screen-reader path. |
| Settings | Grading section, after the pass score: toggle "Check words as I write" (on), then "Pause before checking" Short, Normal, Long (Normal), shown only while the toggle is on. | Checking is grading; the conditional row follows the Nib angle pattern. |
| Speech | Each set word is spoken as the sweep starts, from its vowelled form, through the "Speak what you choose and write" setting (on by default). No chime for a word that is spoken; the chime plays when it is not spoken, and when the sentence is complete, as today. The whole sentence is spoken 1100 ms after the last word, as today. | Cal asked for the word to be announced; a chime and a voice on every word while writing is noise. |
| Screen reader | The answer's status line announces each set word ("Right: {word}. Write the next word."), the full answer case and fills; misses use the CheckBar's live text unchanged. | Same channel as today; nothing new to learn. |

## 1. Design plan and review

Frontend-design method: plan, review against the brief, build, critique.

Plan.
- Colour: the house palette only (paper `#eef3ef`, sheet `#fbfcf9`, ink `#1c2541`, ink-2 `#4a5578`, saffron `#e0a526`, red pen `#c0392b`, green `#2e7d4f`). No new token. New uses: ink-2 for typed words on the line, saffron for the caret, the wait line and the next-word nuqta, red for the verdict line.
- Type: Qalam Naskh 400 at the line size for typed words (the same face the scorer renders and the guides are measured from); Qalam Rounded 800 for buttons; the body face for notes.
- Layout: head, answer line, one writing line, tools, then free paper down to the bar. The free paper is deliberate: it is the room the bar grows into when a result shows, so the line never moves.
- Principles: (1) nothing the learner writes moves, and nothing moves under the pen; (2) the line types itself in the direction of writing; (3) one motion per word, the sweep; everything else appears or fades; (4) mistakes keep the teacher's red pen and the existing slip; (5) signals while writing are quiet and under the word, never over it.

Review against the default. The default "ink to text" build crossfades the ink into a text box, shows a spinner or "Checking..." while it waits, puts a green tick and a chime on every word, scrolls the line sideways when it fills, and opens a toast for mistakes. What this spec does instead, and why:
- The sweep replaces the crossfade: the change travels right to left like the pen, and the caret makes it read as typing rather than fading.
- The wait is a line under the word that fills and then becomes the verdict, not a spinner; a spinner over the word would cover the ink the learner is checking for dots.
- No tick or chime per word: the spoken word is the confirmation Cal asked for.
- The line lifts instead of scrolling: scrolling moves the target under a pen that may already be down.
- Mistakes stay in the CheckBar with today's slip; the only new marks are on the word itself.
- Changed after the first mockup pass: the air above the line grew from 0.42F to 0.5F (pad 240 to 250 px at 1368, 130 to 136 at 390) once slanted, larger ink came close to the pad's edge; `FLOW_ROOM` went from 1.35 to 1.3 after the first pass lifted the 7-word sentence after word 3 with a word's room still free; a stray answer-line rule showed at 390 and is fixed (7.2).
- Left out on purpose: a green flash on a right word (the change from ink to ink-2 print already says "set") and a first-use tip in the bar (the settings note and the wait line explain the behaviour).

## 2. The writing line

### 2.1 Geometry (pad pixels)

`F` is the word size: 104 at viewport widths of 761 px and up, 56 at 760 and under (the existing breakpoint). `m` is `measureScript(script)` (layout.ts; for Qalam Naskh ascent 0.91, descent 0.43, body 0.50). New `src/writing/flowLine.ts`:

```ts
export interface FlowLine {
  w: number; h: number; F: number;
  ascender: number; body: number; baseline: number; descender: number;
  cue: number;      // y of the wait and verdict line
  marginX: number;  // the red margin, w - 40 for a right-margin script (layout.ts MARGIN)
  firstRight: number; // where the first word's ink starts: marginX - 0.2F
  inset: number;    // the left end of the writing room: 24 (12 at 760 and under)
}
export function flowLine(w: number, narrow: boolean, script: ScriptConfig): FlowLine;
/** A LineLayout for one word slot, for scoring, drawFeedback and playDemo at the line size. */
export function slotLayout(L: FlowLine, right: number, text: string, script: ScriptConfig): LineLayout;
```

| Value | Formula | 1368 (w 1144, F 104) | 390 (w 358, F 56) |
|---|---|---|---|
| ascender (top guide) | `round(0.50F)` | 52 | 28 |
| baseline | `round(ascender + m.ascent F)` | 147 | 79 |
| body (dotted) | `round(baseline - m.body F)` | 95 | 51 |
| descender | `round(baseline + m.descent F)` | 192 | 103 |
| cue | `round(descender + 0.12F)` | 204 | 110 |
| pad height `h` | `evenCeil((above + m.ascent + m.descent + 0.12 + below) F)`, with `flowAir` above 0.5, below 0.44 (2.40F for Qalam Naskh) | 250 | 136 |
| marginX | `w - 40` | 1104 | 318 |
| firstRight | `marginX - round(0.2F)` | 1083 | 307 |
| inset | | 24 | 12 |

The air above the ascender (0.50F) and below the cue (0.44F) is for learners who write larger than the guides; ink outside the pad is lost, so the line is generous. The air factors are script data: `ScriptConfig` gains `flowAir: { above: 0.5, below: 0.44 }` (CLAUDE.md: writing-system details belong in a ScriptConfig); `flowLine` reads both, and `h` comes only from the formula in the table (`evenCeil(x)` rounds up to the next even integer), so a script with other metrics or air gets its own height. Guides are today's `drawGuides` with these y values (same colours, dashes and red margin).

### 2.2 Write body and pad

- `.write-body.has-flow` (added beside `.has-words` on every multi-word write item, whatever the setting): rows `auto auto auto auto` (head, answer, pad, tools), `align-content: start`.
- `.pad.is-flow { height: var(--flow-h) }` with `--flow-h` set inline from `flowLine(...).h`. The pad no longer fills the remaining height and never changes size during an item, so its canvases are sized once and its ink and print never rescale.
- InkPad gains an `underlay?: ReactNode` prop rendered between the background canvas and the dry ink canvas: `div.flow-layer` holds the typed words, the wait and verdict lines and the nuqta, under the learner's ink.

### 2.3 Strokes: unchecked, set, held

- Unchecked ink: strokes on the pad that belong to the word being written. The boundary module (TO-28) decides when they form a word to check.
- Set: when a word is set its strokes leave the pad: new InkPad handle `takeStrokes(ids): Stroke[]` removes them and clears the undo and redo stacks, so Undo cannot bring back a word that was decided. Undo, Eraser and Clear act on unchecked ink only; Clear is disabled when there is none.
- Held: strokes started after the missed word's last stroke when a check fired on the next word's pen-down and missed, and any stroke started inside the settle time (section 5.2). Drawn at 35 percent (new handle `setAlpha(ids, alpha)`; `drawStroke` gets a global alpha), not part of any check while held.
- Off the pad: InkPad captures the pointer, so a stroke that runs past the pad's edge keeps every point, including those outside the box (today's `toPoint` does not clamp). They are not drawn (the canvas ends at the box) but they are part of the stroke and are scored like the rest.

### 2.4 Where the next word goes, and the nuqta

`lineLeft` is the left edge of the leftmost thing typed on the line (the union of each set word's print box), or `firstRight` on an empty line. The next word's slot starts at `nextRight = lineLeft - 0.3F` (the first word at `firstRight`). While the line has no unchecked ink, no result shows and the pen is up, `i.flow-here` (a 9 px saffron rhombus with a 1.5 px ink edge, as the burst nuqta) sits on the baseline at `nextRight`. It hides at pen-down without a transition, and appears again when a sweep ends, unless a lift is due: it never marks a slot that fails `needsLift` (2.5), and after a lift it appears at the margin slot when the lift ends. It is the "write here" mark, most useful on an empty line and after a lift.

"Show me this word" plays the next word's model at its slot (`playDemo` with `slotLayout(L, nextRight, text)`), not at the pad's centre. In trace mode the ghost is the remaining words laid right to left from `nextRight`, 0.3F apart, up to the inset (`drawGhost` per word with `slotLayout`), redrawn after every set and every lift.

### 2.5 Line full

Decided once, at the set of each word, when the sentence is not finished (the room is known then: the print box is placed at the set):

```
room  = lineLeft - L.inset            // lineLeft: the typed words' left edge, including the word just set
need  = 1.3 * max(printWidth(t, F) for each next target t) + 0.3 * F
lift  = room < need                   // needsLift(room, nextWidths, F)
```

`printWidth` is `textWidth(t, script, F)` (layout.ts). 1.3 is the design estimate of a learner's handwriting against print (the mock ink is 1.15; the margin covers larger writers); it is a named constant `FLOW_ROOM = 1.3` so the cold run can tune it.

The lift starts when that word's sweep ends, 380 ms after the set, and ends at 620 ms: every `.flow-set` on the line gets `.is-leaving` (240 ms, `cubic-bezier(.4, 0, 1, 1)`, `translateY(-28px)` and opacity 0; -18 px at 760 and under), then they are removed, `lineLeft` resets to `firstRight` and the nuqta appears at the margin slot if the line has no unchecked ink. The answer line already holds every word, so nothing is lost and nothing is added to it. Reduced motion: the words are removed at the set's frame and the nuqta appears at the margin at once.

The lift moves print only. Unchecked ink on the line when it runs (a learner who started the next word in the narrow room during the sweep, or whose pen-down trigger set the word) is not moved and does not hold the lift back: it stays where it is, is checked there like any word, and its print sits at its own place. A word that runs past the pad's left edge keeps its off-pad points (2.3) and is scored whole. After that word is set the room is small again, so the next lift follows at its sweep end. A word written over the typed words before a lift is unchecked ink like any other.

Course data (`ALL_LESSONS` at 6dfe6df): 2761 write items, 885 of them multi-word (addendum 3.1), 599 distinct multi-word texts; counted as distinct (text, mode, audio) with a model of 2 or more words, 861 items of 2 to 8 words (2: 217, 3: 250, 4: 180, 5: 97, 6: 85, 7: 25, 8: 7). At 1368 the line holds about 4 words of Part One length (the mockup's 7-word sentence lifts after word 4); at 390 it holds one or two (phone widths stay a stated limit, R-61).

### 2.6 Nothing moves under the pen

These are invariants TO-30 tests (section 14):
1. While a pointer is down on the pad, nothing above or around the pad changes size or position, and no ink moves.
2. A miss, and the finished sentence's result state, are shown at the pen-up of the stroke during which the check fired (or at once if the pen was up). A right word's sweep happens at once: it changes only the word to the right of the pen.
3. The answer line keeps one height for the whole item (7.2). The head keeps its idle layout in result states (the 760 px repacking from F-7 and R-68 does not apply to `.has-flow`). The only thing that hides in a result state is the tools row at 760 px and under, which is below the pad.
4. The bar grows into the free paper below the tools; at 1368 the pad's bottom is 491 and the tallest measured W1 bar top is 698.
5. A stroke in progress when the last word is set (the next-word trigger completed the sentence): the line is finished, so at that stroke's pen-up it fades out (160 ms, at once under reduced motion), is never checked, and the done state shows at that pen-up.

### 2.7 A pad width change during an item

Typed words are placed from the pad's right edge (`right:` in pad px), as the margin and `firstRight` are, so a width change (a window resize, or the Surface rotated) keeps them at their distance from the margin; the guides redraw at the new width. If the new width puts the leftmost typed word left of the inset, all typed words lift at once (no animation). If the width crosses 760 px, `F` changes: all typed words lift at once and the line redraws at the new size. Unchecked ink is not moved in either case; the scorer does not depend on position, so it is checked as written.

## 3. Ink to print

### 3.1 What is drawn

A set word is one `div.flow-set` in the flow layer, positioned in pad pixels from the pad's right edge (`right`, `top`, `width`, `height`) at the union box of its ink and its print, padded 6 px left and right, with `data-print-right` (the print's right edge in pad px, for tests), holding:
- `canvas.flow-word`: the word printed in Qalam Naskh 400 at `F`, colour from the element's computed `color` (`--ink-2`), drawn with `setFont` and `fillText` at the line's baseline, so it sits exactly on the guide the scorer and `drawText` use.
- During the sweep only: `canvas.flow-ink-out` (the word's strokes taken off the pad, drawn with the pen style at full alpha) and `i.flow-caret`.

Where the print sits: baseline on the line's baseline, and `printRight = min(inkRight, marginX - 8, prevPrintLeft - 0.3F)`, where `inkRight` is the right edge of the word's ink box and `prevPrintLeft` is the previous typed word's print left (no term for the first word on a line). So the typed word begins where the learner began it, never over the margin or within 0.3F of the word before; a gap the learner left stays.

### 3.2 Timeline (full motion), from the check that sets the word

| Time | What happens |
|---|---|
| 0 | The word is spoken (8). `takeStrokes` moves its strokes into `.flow-ink-out` (no visible change). `.flow-set.is-sweeping` mounts. The wait line, if shown, gets `.is-gone` (fades in 160 ms). The answer-line slot is set with `.is-new`. |
| 0 to 380 ms | The sweep, `cubic-bezier(.45, .05, .35, 1)` (MER-02 write-in): `.flow-word` clip from `inset(-30% 0 -30% 100%)` to `inset(-30% 0 -30% 0)`; `.flow-ink-out` from `inset(-30% 0 -30% 0)` to `inset(-30% 100% -30% 0)`; both share the box, so their edges meet; the caret (2 px saffron, 6 percent inset top and bottom) rides the edge from `right: 0` to `right: 100%` and fades over the last quarter. Right of the edge is print, left of it is still ink. |
| 380 | `.flow-ink-out`, the caret and `.is-sweeping` are removed. The answer-line word plays `set-word` (260 ms, existing keyframes) with a 380 ms delay, so it arrives now. If the set decided a lift (2.5), the lift starts now; else the nuqta appears at the next slot if the line has no unchecked ink. |
| 620 | A lift ends: the typed words are removed and the nuqta appears at the margin slot (if the line has no unchecked ink). |
| 640 | Settled. |
| 1100 | If this was the last word, the whole sentence is spoken (today's timing). |

A filled-in word (Skip word, or Continue after W2 or S) has no sweep: the missed ink and its marks fade out in 160 ms, the red print appears at once at the missed ink's slot, and its answer-line slot plays `set-word` with no delay (`.has-flow .aword.is-skipped.is-new`). The lift rule applies to it as to any set.

The last word: the CheckBar's done state appears at the set (or at pen-up, 2.6) as today; the XP pop (addendum 4.2, anchored on the last `.aword`) starts at 380 ms so it rises over a word that is there. XP is still granted at the set (onAnswer time unchanged).

### 3.3 Reduced motion (OS setting, or Settings, Motion, Reduced)

`reducedMotion()` true: no `.flow-ink-out`, no caret, no `.is-sweeping`: the strokes are taken and the print is drawn in the same frame. The answer-line word appears at once (the global rule removes its animation). The XP pop shows in place at once. Lifts remove the words at once. The flow.css reduced block hides the snapshot, caret and leaving words as a backstop.

## 4. The pen-up wait

Only when "Check words as I write" is on and the boundary module says the unchecked ink is a word to judge after the pause (not too small, AF-4). With `P` the pause for the chosen setting (TO-28):

| Time from pen-up | What happens |
|---|---|
| 0 | Nothing visible. |
| `0.4P` | `i.flow-cue.is-waiting` mounts under the unchecked ink with `--fill: 0.6P`: `left` = ink box left + 4, `width` = ink width - 8, `top` = `min(h - 8, max(L.cue, ink bottom + 6))`. It grows from the right edge (`transform-origin: 100% 50%`, `scaleX(0)` to `scaleX(1)`, linear). |
| `P` | The check fires. Right: the line gets `.is-gone` (3.2). Wrong: it becomes `.is-miss` (red, full width) at pen-up (5). |

Any pen-down on the pad removes the wait line at once (no fade) and restarts the timer at the next pen-up. So does any press on Undo, Eraser, Clear or Show me this word, and switching to the eraser stops automatic checks until the pen tool is back. The wait line is never shown while the pen is down, never shown for ink the boundary module will not judge, and never covers ink (it sits below the descender guide). Reduced motion: it appears at `0.4P` already full (`transform: none`) and stays until the check. Saffron on the sheet is 2.13:1; the line is a supplementary cue (the check happens and is announced whether or not it is seen), as the saffron decorations in MER-02 were noted.

When the check fires because the pen started the next word to the left (TO-28's gap rule), the wait line, if any, is handled as at `P`.

## 5. A wrong word

### 5.1 States (addendum 3.1, per word, unchanged)

| State | On the line | CheckBar | Pen on the pad |
|---|---|---|---|
| W1 first miss | The word's ink stays; the green model and red marks are drawn over it (`drawFeedback` with the attempt's `slotLayout`); its wait line becomes `.flow-cue.is-miss`. Typed words stay. Held strokes at 35 percent. | Today's wrong state: title from `titleFor`, the slip (Answer "Word {k} is ...", Why), "Retries earn no XP."; actions Skip word (quiet), Try again (primary); live text unchanged. | Pen-down is Try again (`unlockPen`), and the stroke is the retry's first; when the miss came from the next word's pen-down, only after the settle time (5.2). Mouse and touch press the button. |
| R retry | The missed word's ink, its marks and the red line are cleared, and held strokes are cleared; typed words stay. | Idle: Skip, the banner "Try again. No XP for this one." in the left area (5.4), Check word. | Writing as normal; the retry is checked like any word (pause, next word, Check word). |
| RR right on the retry | The sweep as for any right word, and the typed word keeps `.flow-cue.is-fixed` (2 px red) under it, as the answer line's `.is-fixed`. | Idle, the sentence goes on. | Normal. |
| W2 retry missed | As W1 (held strokes too, if the retry's check fired on the next word's pen-down). | Today's: the slip without the Answer row; Show answer (secondary), Continue (primary). | Locked. |
| S shown | The model is played at the word's slot (`playDemo` with `slotLayout`) and spoken. | Today's: the Answer row back; Continue only. | Locked. |
| Filled in | Skip word (W1) or Continue (W2, S): the word is typed at the missed ink's slot in red (`.flow-set.is-skipped`), the ink and marks are cleared, and held strokes become unchecked ink again at full alpha: the start of the next word. | Idle. | Normal. |

A missed word is the current word: the sentence does not advance until it is set (right, right on the retry, or filled in), because the next targets depend on which word is set.

### 5.2 A miss found on the next word's pen-down

The check fires as the pen touches down to the left. The stroke goes on being drawn normally. At its pen-up: sfx('bad'), the expected word is spoken (today's `sayNow`), W1 shows, and that stroke is held.

The learner is mid-word at that moment: his next stroke usually lands 100 to 400 ms later, before he can take in the red bar or the voice. So a W1 that came from the next word's pen-down has a settle time, `FLOW_SETTLE` = 600 ms (a design value, a named constant tuned with TO-28's pause values and the cold run):
- The settle clock starts when W1 appears and restarts at every pen-up while W1 shows.
- A pen-down before the clock reaches `FLOW_SETTLE` is not Try again: the stroke is drawn, held like the first (35 percent, never checked), and the bar stays in W1 with the same slip, focus and live text.
- A pen-down once the pen has rested `FLOW_SETTLE` is Try again, as today: the missed word, its marks and every held stroke are cleared, and the new stroke is the retry's first.
- The Try again and Skip word buttons work at once, settle or not. Skip word keeps the held strokes as the start of the next word.
- A W1 from a pause or from Check word has no settle time: the pen was already up and resting, so its first pen-down is Try again, as today.

This is the only new rule in the miss flow, and it adds no try: held strokes are never checked, and the word's one retry is spent only by a deliberate pen-down or the button. Test: section 14.

### 5.3 Retry rules, shown unchanged

| Rule | Statement | In flow |
|---|---|---|
| R-51 | The explanation comes from course data, never the Claude API. | `explain()` and `ExplainSlip` unchanged; the same "Word {k} is ..." rows (mockup 03 shows the real slip captured from the app). |
| R-51 | A retry earns no XP, never counts as first-try right; the item comes back later and goes to review. | `tries.ts` `answerWord`, `retryWord`, `showWord`, `setWord` unchanged; Runner and review see `sentenceFirst` as today. |
| R-52 | One immediate retry per word (`RETRY_LIMIT` 1), then Show answer and Continue; the whole-sentence restart stays removed. | W1 Skip word, Try again; W2 Show answer, Continue; S Continue; the same actions and order as today. |
| R-55 | A word-by-word item is decided once, at sentence level, when its last word is set: first-try right, XP and combo only if every word passed its first check; `onAnswer` once. | Unchanged. With Done (6.2) the last word set is the one before Done; `endSentence` decides the item at that point, once. |
| R-69 | An automatic check that misses counts as the first answer, the same as pressing Check. | Pause, next-word and Check word all call the same check. |
| AF-4 | No automatic check while the pen is down; never on ink too small to be the word. | The boundary module decides; the wait line only shows for ink it will judge. |
| R-51 (a chance to retry) | The retry is the learner's own. | The settle time (5.2): a stroke of the next word that lands while W1 is still new is held, not taken as Try again. |
| R-55 and R-69 with Done | (not ruled) | A consequence for the PM, stated in 6.2: on a Done item, an extra word that misses after a full answer makes the item a miss. |

### 5.4 The retry banner in flow

`RetryBanner` (XpPop.tsx, markup unchanged: `p.retry-note.retry-now[role=status][tabindex=-1]`) renders in the CheckBar's idle left area (`aside`, after Skip), from Try again until the retried word is set, then it goes. flow.css resets `.retry-note`'s auto margin inside the bar (`.checkbar .retry-note { margin: 0 }`), so the pill sits beside Skip, not centred; at 760 and under the left area takes its own row (Skip and the pill), with Check word on the row below. Its `focus` prop is true when Try again came from the button (focus moves to it with `preventScroll`, as today) and false when it came from a pen-down (no focus move). Today it sits above the title and stays until the item closes; in flow that would push the pad down under the retry's first stroke.

State R's bar, then: Skip (quiet), the banner, and Check word (primary, in `.checkbar-actions.is-idle`, enabled once the retry has ink). Mockup 07 shows it at both sizes: word 1 typed, the missed word's ink and held strokes gone, the nuqta at word 2's slot.

## 6. Hint and Done

### 6.1 Hint (Listen and answer items: `ex.hint`, TO-29)

- Button: `button.btn.btn-quiet.hint-btn` after Slow in `.listen-btns`, `aria-expanded`, `aria-controls="hint-{n}"`. Label "Hint"; "Hide hint" while open. Rendered only when `ex.hint` is set (dictation drops `hint`, TO-29).
- Line: `p.hint-line#hint-{n}` under `.ex-sub`, `aria-live="polite"`, saffron-bg pill: `span.hint-label` "One answer:" then the English in curly quotes, `“{hint}”`. Ink on saffron-bg 13.31:1; the label ink-2 6.47:1. `fade-up` 200 ms; none under reduced motion.
- States: closed (default on every appearance), open. It stays as set through result states. Opening it moves the pad down by one line (36 px at 1368, 36 px at 390, measured); that is a tap with the pen up, so 2.6 holds. At 390x844 an open hint with a long answer line and the tallest slip can put up to 8 px of the pad's bottom air under the bar (the line and its verdict line stay visible); that is a phone-width limit (10).
- No effect on XP, first try or review.

### 6.2 Done

- Offered when, in the idle state with the current word unanswered (`currentWord(s).n === 0`) and at least one word set: some live candidate has exactly the `k` words set and another live candidate is longer. Today such an item finishes at once; with flow it waits. The test is a pure function in `src/writing/sentence.ts`: `offersDone(candidates: string[][], set: string[]): boolean` (candidates as word lists, `set` the words set so far).
- Bar: left area Skip, then `p.flow-note` (`role="status"`) "That is a full answer. Keep writing, or press Done."; right area `.checkbar-actions.is-idle` with `button.btn.btn-secondary.flow-done` "Done" (an idle `BarAction` with `kind: 'secondary'` and `className: 'flow-done'`) then Check word (primary). At 760 and under the note takes its own row and the two buttons share the row below (mockup 06 at 390).
- Enter: Check word when there is unchecked ink, else Done.
- Done: drops any unchecked ink (it was never checked and does not count), decides the item with the words set (`endSentence`), speaks the matched sentence through `sayChoice` at once, shows today's done state (title, "{n} of {m} words right on the first try." or "Every word right on the first try.", the reveal line with "Answer: {matched}") with Continue, and the XP pop when every set word passed first try.
- If the learner keeps writing, the next word is checked against the longer candidates; when a word set completes the longest live candidate, the item finishes by itself as today.
- `tries.ts` gains one function, no change to the others:

```ts
/** Done (AF-6): the sentence ends with the words already set. An untouched current word is dropped. */
export function endSentence(s: SentenceTries): SentenceTries {
  if (s.done) return s;
  if (s.words.length < 2) return s;              // Done needs at least one word set
  const t = cur(s);
  if (t.n !== 0) return s;                       // a word in W1, R, W2 or S: Done is not offered
  return { words: s.words.slice(0, -1), done: true };
}
```

`sentenceFirst` and `sentenceXp` then read the set words only; without the length guard an empty sentence would end as first-try right (`[].every` is true). Unit tests in section 14.

A scoring consequence, stated for the PM (open point 2): build 4 decided an item with a complete shorter answer at that answer (7 items, for example m1-l2 "نعم"). In flow the item waits, and the learner may go on. If an extra word then misses (an automatic miss counts, R-69), Done is not offered in W1, R, W2 or S, so the word is retried or filled in, and the item reports a miss with 0 XP although a full answer was set first. That follows R-55 and R-69 as written, and this spec keeps it: it keeps W1's actions exactly as today, and a learner who writes more has chosen to answer more. The alternative, Done in W1 when the set words already form a full answer (ending the item first-try right if every set word passed), is a scoring rule for a ruling, not a design choice.

## 7. Check word, the answer line, Settings

### 7.1 Check word

`checkLabel` "Check word" (today). Enabled when the line has unchecked ink. Pressing it checks the unchecked ink at once and cancels the wait. With the setting off it is the only trigger; the line still types words in place and never clears between words.

### 7.2 The answer line

- Unchanged look and states (`is-set`, `is-fixed`, `is-skipped`, `is-current`, `is-todo`, blanks, tap to hear).
- Slots follow the longest live candidate (not the matched one), so blanks stay for a longer answer while Done is offered. After Done the line shows the matched answer only (its reserved height stays).
- Reserve: at mount and on width change, every accepted answer is measured in a hidden clone of the line (`visibility: hidden`) with all its own words showing, and the largest of those heights is set as `min-height`. Whichever candidate the line follows after a set, and with whatever words, the line then never changes height during the item. The mockups run this script (06 measures both "نعم" and "نعم أنا طالب").
- At 760 and under the words are 30 px and blanks 56 by 40 in every state (today only in result states), so idle and result look the same.
- `.write-body.has-words .answer-line { background-image: none }`: drops the 70 px word-bank rule the sentence line inherits from `.answer-line` (styles.css:839), which today draws a stray green line once the line wraps to two rows at 390 px (`flow/today/today-05-answer-line-rule-390.png`, the 6-word item in today's build).

### 7.3 Settings

Grading section, after "Handwriting score to pass":

```
[Toggle]  Check words as I write
          In sentences, each word is checked when you pause or start the next word. Check word still works.
[Field]   Pause before checking        ( Short | Normal | Long )      shown only while the toggle is on
          How long the pen rests before a word is checked.
```

- `Settings` gains `autoCheck: boolean` (default `true`, validator `isBool`) and `checkPause: 'short' | 'normal' | 'long'` (default `'normal'`). Existing `Toggle` and `.seg role="radiogroup" aria-label="Pause before checking"` markup.
- They travel in the progress file with the rest of `settings`. `cleanSettings` fills a missing key with its default, so backup.ts (after `const raw = ...`, beside the `dailyGoal` and `motion` lines) gains `if (raw.autoCheck === undefined) settings.autoCheck = getSettings().autoCheck;` and `if (raw.checkPause === undefined) settings.checkPause = getSettings().checkPause;`: a file without them leaves this device's values as they are (the R-62 F-2 rule for goal and Motion).
- "Restore defaults" resets them.

## 8. Speech, sound, screen reader, keyboard

### 8.1 Speech and sound

| Moment | Speech | Sound |
|---|---|---|
| A word is set (right, or right on its retry) | `sayChoice(word, say)` at the set, from the word's vowelled form | none if it was spoken; `sfx('good')` if not (setting off, no Arabic voice). `sayChoice` returns whether it spoke. |
| A word is filled in | the word, `sayNow` (today) | none |
| A miss (W1, W2) | the expected word, `sayNow`, at pen-up (today) | `sfx('bad')` at pen-up (today) |
| The last word completes the sentence | the word at the set; the whole sentence through `sayChoice` at 1100 ms (today) | `sfx('good')` at the set (today's check sound) |
| Done | the matched sentence through `sayChoice` at once | none |

A word set while the previous one is still being spoken cuts it off (`speak` cancels, tts.ts): the voice always says the newest word.

### 8.2 Screen reader

- The answer's status line (`.answer p.sr-only[role=status]`, exists) announces each set word, the Arabic in `<span lang="ar">`: "Right: {word}. Write the next word."; "Right on the retry: {word}. Write the next word."; "Right: {word}. That is a full answer. Keep writing, or press Done."; "Right: {word}." for the last word, followed by the CheckBar's result text as today; "Filled in: {word}. Write the next word." ("Filled in: {word}." when it is the last).
- A miss uses the CheckBar's live text unchanged, read from the app in mockup 03: "Check the dots. Answer: Word 2 is اِسْمي (ismī), “my name”. Why: This word has 2 dots. You wrote 0. Dots: ي 2 below. Retries earn no XP. Try again, or continue."
- The typed words on the line, the caret, the wait and verdict line, the nuqta and the lift are `aria-hidden` and say nothing; a lift is silent because the answer line already holds every word. The answer line stays the record: `ol` "Your answer", each set word a button "Word {k}: hear it".
- The retry banner and the Done note are `role="status"` and are read when they appear; the hint line is `aria-live="polite"` and is read when opened.
- The pad keeps `role="img"` with "Writing pad. {title}, word {k}", plus ", or press Done" while Done is offered.

### 8.3 Keyboard and focus

- Enter: Check word when there is unchecked ink, else Done when offered; in a result state the bar's primary (today). Enter on a focused button runs that button (today's rule in CheckBar).
- Tab order: Close, the stats pills; Play, Slow, Hint; the answer-line words; the pen tools; Skip, Done, Check word.
- Ctrl+Z and Ctrl+Y undo and redo unchecked ink only, never a set word.
- Focus: setting a word moves no focus. W1, W2 and S move focus to the bar's primary with `preventScroll` (today). Try again by button moves focus to the banner in the bar (`preventScroll`); by pen it moves nothing. Done moves focus to Continue. Hint keeps focus on its button.
- A learner without a pen or mouse cannot write; Skip works as today.

## 9. CSS

`baseline/flow/flow.css` is the CSS TO-30 adds to `src/styles.css`, verbatim (the mockups load it after the app's stylesheet). It holds: the line (`.write-body.has-flow`, `.pad.is-flow`, `.flow-layer`), typed words (`.flow-set`, `.flow-word`, `.flow-ink-out`, `.is-skipped`), the sweep (`.flow-caret`, `.is-sweeping`, keyframes `flow-type`, `flow-unink`, `flow-caret`), the answer line's delayed arrival (`.has-flow .aword.is-new`, and no delay for a filled-in word, `.is-skipped.is-new`), the lift (`.is-leaving`, `flow-feed`, `--lift`), the wait and verdict line (`.flow-cue`, `.is-waiting`, `flow-wait`, `--fill`, `.is-gone`, `.is-miss`, `.is-fixed`), the nuqta (`.flow-here`), the hint (`.hint-line`, `.hint-label`, `.hint-btn`), the idle bar (`.flow-note`, `.checkbar-actions.is-idle`, `.checkbar .retry-note` for the banner), the stray-rule fix (7.2), the 760 px block (pad height, answer line at 30 px in every state, head not repacked in results, the note or banner row, lift distance; the `--flow-h` fallbacks are 250 px and 136 px) and the reduced-motion backstops (both `@media (prefers-reduced-motion: reduce)` and `.reduce-motion`).

Keyframes added: `flow-type`, `flow-unink`, `flow-caret`, `flow-feed`, `flow-wait`. Reused: `set-word`, `fade-up`.

Contrast (WCAG 2 formula): typed words ink-2 on sheet 7.13:1; a filled-in word red on sheet 5.28; fresh ink on sheet 14.67; hint text ink on saffron-bg 13.31, its label ink-2 6.47; the Done note ink-2 on paper 6.54; Hide hint ink on paper 13.45; the red verdict line on sheet 5.28 (non-text, needs 3:1); the nuqta's ink edge 14.67 on sheet and 6.89 on its saffron face. Noted, not required: the saffron wait line and caret on sheet 2.13 (supplementary; the check and its announcement do not depend on them).

## 10. Layout at 1368x912 and at 760 px and under

Measured in the mockup pages (system Chrome, boxes are left, top, right, bottom in CSS px; `measure.json`):

| State | Size | Head | Answer | Pad | Tools | Bar |
|---|---|---|---|---|---|---|
| 01 writing word 2 | 1368x912 | 76 to 135 | 147 to 229 | 241 to 491 | 503 to 547 | 818 to 912 |
| 03 W1 | 1368x912 | 76 to 135 | 147 to 229 | 241 to 491 | 503 to 547 | 698 to 912 |
| 05 Hint shown | 1368x912 | 76 to 171 | 183 to 265 | 277 to 527 | 539 to 583 | 818 to 912 |
| 01 writing word 2 | 390x844 | 76 to 199 | 211 to 319 | 331 to 467 | 479 to 627 | 756 to 844 |
| 03 W1 | 390x844 | 76 to 199 | 211 to 319 | 331 to 467 | hidden | 542 to 844 |
| 06 Done offered | 390x844 | 76 to 199 | 211 to 271 | 283 to 419 | 431 to 579 | 683 to 844 |
| 07 R (retry) | 1368x912 | 76 to 135 | 147 to 229 | 241 to 491 | 503 to 547 | 818 to 912 |
| 07 R (retry) | 390x844 | 76 to 199 | 211 to 319 | 331 to 467 | 479 to 627 | 712 to 844 |
| 03 W1 (the 390 page at 360x780) | 360x780 | 76 to 199 | 211 to 319 | 331 to 467 | hidden | 478 to 780 |

- The pad does not move between idle and W1 at either size, and is fully visible in every state (250 of 250 px at 1368, 136 of 136 at 390). No sideways scroll in any page; no body overflow.
- Today, for comparison (`today/`, and the pass 1 capture): the pad is 1144 by 497 at 1368 idle and shrinks to 354 to 377 in W1 with the slip's length; at 390 it is 240 in idle and W1 and moves up 65 px (top 359 to 294) when the head repacks.
- R-61 and F-7, as ruled in R-71 (1): the 240 px rule was written for a pad that holds one large word (today's guides make the word about 388 px tall at 1368). For sentence items in flow the pad is the line, 136 px at 390, and `retry.spec.ts` F-7's `>= 240` becomes: in W1, W2 and S at 390x844 the pad's visible height equals its full height and its top equals its idle top. Single letters and single words keep the 240 px check. The test runs on a Listen and write sentence item (no Hint), as F-7's long-word item does today.
- The Hint at phone width (IV&V F-8): with the hint open, a two-row answer line and the tallest measured W1 slip (349 px bar), the pad's bottom 8 px at 390x844 sit under the bar; the writing band, the baseline and the verdict line stay visible. Listen and answer items carry hints and run to 7 words (ak2-l1), so this happens. It is recorded as a phone-width limit under R-61; at 1368 the same case leaves 148 px between the pad and the bar (hint-open pad bottom 527 in mockup 05, tallest measured W1 bar top 675 in `today-04`).
- Phone widths stay a stated limit (R-61): at 390 a line holds one or two words; with the slip's tallest measured W1 (today's 349 px bar with a two-line Why) the pad still clears the bar at 390x844 (bar top 495, pad bottom 467); at 360x780 it would not, and the body scrolls the pad into view as today.

## 11. Requirements for ENGINEERING (TO-30)

Behaviour that does not exist today, each with the file that changes.

- FL1 `src/writing/flowLine.ts` (new, pure): `flowLine` (with `h = evenCeil((above + ascent + descent + 0.12 + below) F)`), `slotLayout`, `needsLift(room, nextWidths, F)`, `printRight(inkRight, L, prevPrintLeft?)` (3.1), `FLOW_ROOM = 1.3`, `FLOW_SETTLE = 600` (ms, 5.2), `FLOW_F = { wide: 104, narrow: 56 }`. `ScriptConfig.flowAir` in `src/script/types.ts` and `arabic.ts`.
- FL2 `src/ink/InkPad.tsx`: `underlay` prop; handles `takeStrokes(ids)`, `setAlpha(ids, alpha)`, `penDown(): boolean` (true while any pointer, pen, mouse or touch, has a stroke or an erase in progress on the pad: `active.current !== null`); `onStrokeStart(at: { x: number; y: number; t: number })` (the start point, for the boundary module); `onStrokeEnd(stroke)`. `render.ts drawStroke` takes an optional alpha.
- FL3 `src/exercises/WritingExercise.tsx`, sentence branch: the flow line (sections 2 to 6) with the boundary module from TO-28 (`src/writing/boundary.ts`); scoring of the unchecked strokes against `targets` with `slotLayout`; the held-stroke rule and the settle time (5.2); deferral to pen-up and the stroke after the last word (2.6); the width change (2.7); Done (6.2); the banner in the bar (5.4); single letters and words keep today's pad and Check (A3.3).
- FL4 `src/exercises/FlowLayer.tsx` (new): renders `.flow-set` canvases, the caret, the wait and verdict line and the nuqta from props; no state of its own beyond animation end.
- FL5 `src/exercises/tries.ts`: `endSentence` (6.2); nothing else changes.
- FL6 `src/exercises/ui.tsx` CheckBar: `BarAction` gains `className?: string`; idle `idleActions?: BarAction[]` rendered before the primary. In flow the idle primary is always inside `.checkbar-actions.is-idle` (with or without Done), so Check word keeps one place whether Done shows or not. Idle Enter runs `onCheck` when `canCheck`, else the first idle action. `aside` (exists) carries the banner and the note.
- FL7 `src/core/settings.ts`: `autoCheck`, `checkPause` with validators and defaults; `src/core/backup.ts`: the two `raw ... === undefined` lines (7.3); `src/screens/Settings.tsx`: the two rows (7.3).
- FL8 `src/audio/speech.ts`: `sayChoice` returns `boolean`.
- FL9 `src/styles.css`: flow.css appended (section 9).
- FL10 Copy exactly as section 12. CHANGELOG under Unreleased.
- FL11 `src/writing/sentence.ts`: `offersDone(candidates, set)` (6.2), pure, beside `splitWords`.
- FL12 `src/exercises/XpPop.tsx`: no change; `RetryBanner` is rendered in the bar's `aside` with `focus` true only for the button (5.4).

## 12. Copy list (every new or moved string)

Sentence case, no em dashes, no exclamation marks.

- Bar: "Check word" (existing), "Done", "That is a full answer. Keep writing, or press Done.", "Try again. No XP for this one." (existing, moved into the bar in flow).
- Head: "Hint", "Hide hint", "One answer:", "“{hint}”".
- Settings: "Check words as I write", "In sentences, each word is checked when you pause or start the next word. Check word still works.", "Pause before checking", "Short", "Normal", "Long", "How long the pen rests before a word is checked."
- Screen reader, the answer's status line: "Right: {word}. Write the next word." (existing), "Right on the retry: {word}. Write the next word.", "Right: {word}. That is a full answer. Keep writing, or press Done.", "Right: {word}." (last word, existing), "Filled in: {word}." (existing) plus " Write the next word." when more remain.
- Pad label: "Writing pad. {title}, word {k}" (existing) plus ", or press Done" while Done is offered.
- Unchanged and reused: every slip string, "Skip word", "Try again", "Show answer", "Continue", "Retries earn no XP.", "Sentence done", "Every word right on the first try.", "{n} of {m} words right on the first try.".

## 13. What this spec leaves to TO-28

TO-30 takes these from the TO-28 findings; nothing in the design depends on their values beyond what is said.

1. `P` for Short, Normal and Long (the wait line uses `0.4P` and `0.6P`).
2. The next-word rule: how far left of the unchecked ink (and how far up or down) a new stroke must start to count as the next word, in pad px or in `F`.
3. The minimum ink to judge (AF-4), relative to the targets at `F`: below it no wait line shows and no automatic check fires.
4. Whether the pause timer restarts on every pen-up (this spec assumes yes) and any extra grace after a stroke that looks like a dot or hamza.
5. Whether a pen hovering over the pad holds the timer (Edge reports pen hover as pointer moves).
6. Whether a new stroke started right of, or over, the unchecked ink belongs to it (assumed yes).
7. Whether automatic checks are safe for single words (A3.3); this spec covers sentences only.
8. Any tuning of `FLOW_ROOM` (1.3) once real ink widths are measured.
9. `FLOW_SETTLE` (600 ms, 5.2): it should be at least the longest gap between two strokes of one word that TO-28 measures or assumes, and short enough that a learner who has seen the red bar is not kept waiting; tune it with `P` and the cold run.

## 14. Tests (TO-30)

Unit (vitest):
- `flowLine.test.ts`: the section 2.1 table for widths 1144 (wide) and 358 (narrow); `h` from the formula equals 250 and 136, and changes with `flowAir`; `needsLift` true just below and false just at `need`; `printRight` for the three cases of 3.1; `slotLayout` font size equals `F` and its baseline equals the line's.
- `tries.test.ts`: `endSentence` drops an untouched current word and sets `done`; returns the sentence unchanged when no word is set (`startSentence()` stays not done and `sentenceFirst` false), when the current word has `n > 0`, or when it is already done; after it `sentenceFirst` is true only if every set word passed first, and a second `endSentence` or `setWord` changes nothing (decided once, R-55).
- `settings` and `backup` tests: defaults `autoCheck: true`, `checkPause: 'normal'`; bad values cleaned; a progress file without the keys keeps this device's values (set them to non-defaults on the device first).
- `sentence.test.ts`: `offersDone(candidates, set)` true for ["نعم"] in m1-l2's "Answer yes.", false for [] and for ["نعم", "أنا", "طالب"], false for a dictation (one candidate).

E2E (Playwright, system Chrome, synthetic pen, FAKE_SPEECH).

Synthetic ink at the line size: `window.__qalam.skeletonStrokes` drops short parts below about 150 px (debug.ts `minLen` and its 12 px jump rule). Measured on 15 course words, the skeleton taken at 56 px keeps 37 to 93 percent of the 208 px skeleton's body points (اسمي loses its alif), and at 104 px 57 to 106 percent (آدم 57, درست 76). Flow e2e must write ink taken from the skeleton at 208 px and scaled to the line's `F` (as `tools/capture.mjs` and `compose.mjs` now do for the mockups), or assert that the word's skeleton is whole before writing it; otherwise a test at 390x844 writes words with letters missing.

- AF-1: a word is set after the pause with no Check press; a stroke started the gap to its left sets it at once.
- AF-2: after a set, the print's right edge (`.flow-set[data-print-right]`, and the rightmost inked column of `canvas.flow-word` within 3 px of it) equals `printRight` (3.1) within 2 px and its baseline is the line's; the dry canvas has no ink pixels of that word; the answer slot is set; the word's vowelled form was spoken; no `.flow-ink-out` after 500 ms; under reduced motion `document.getAnimations()` is empty 50 ms after the set.
- Line full: at 1368x912 a 7-word sentence lifts after the word where `needsLift` says so; `.is-leaving` starts 380 ms after that set; at 700 ms the line has no `.flow-set` and the nuqta is at the margin slot; the pad's box is unchanged; the next word written at the margin is checked normally. At no time between the set and the lift's end is `.flow-here` placed at a slot where `needsLift` is true.
- Narrow room before the lift (F-2): on the same sentence, start the next word's first stroke 200 ms after the set that decided the lift, in the room left of the last word: the lift still runs at 380 to 620 ms; the stroke's points are unchanged (InkPad `strokes()` before and after); that word is checked where it is, set, and followed by a lift at its own sweep end.
- Nothing moves under the pen: during a next-word trigger that misses, sample the pad's and the head's boxes every 16 ms from pen-down to pen-up: unchanged; W1 appears after pen-up; the held stroke draws at 35 percent.
- Settle (F-1): miss word 2 through the next-word trigger (word 2 written without its dots, then word 3's first stroke started the gap to its left). 200 ms after that stroke's pen-up, write a second stroke. Assert: the bar is still W1 with the same slip; the missed word's ink and both held strokes are drawn (the held ones at 35 percent); the current word's tries are `n` 1, phase `wrong` (W1, retry not spent). Then wait `FLOW_SETTLE` with the pen up and pen-down once more: the bar goes to idle with the retry banner, the missed word and both held strokes are cleared, and the new stroke is the retry's first. Same flow with the Try again button pressed 100 ms after W1: it works at once. A W1 reached by the pause: its first pen-down is Try again at once.
- AF-3 and RT-14 in flow: miss, Try again by pen-down clears only the missed word and held strokes (word 1's print stays); right on the retry gives `.flow-cue.is-fixed` and `.aword.is-fixed`; day XP unchanged; `onAnswer` once with false; review misses 1; the item comes back with "Another try at one you missed.".
- AF-4: body strokes, a pause shorter than `P`, then dots: one check, after the dots, and it passes; a single dot alone never shows the wait line or fires.
- AF-5: setting off: no check after 3P; Check word sets the word; Short and Long change the wait.
- AF-6: m1-l2 "Answer yes.": write نعم: Done and the note show; Enter (no ink) runs Done; the item is first-try right with XP; in a second run writing أنا then طالب finishes by itself.
- Hint: the button opens and closes the line, the label and `aria-expanded` follow.
- F-7 replacement at 390x844 (10, R-71 (1)), on a Listen and write sentence item with no Hint.
- Filled in: Skip word on a W1 word: no `.is-sweeping`; the red print shows within one frame; the answer slot's `set-word` runs with no delay.
- Width change: resize the window from 1368 to 1100 with two words typed: they keep their distance from the margin (`right` unchanged); resize to 700: the typed words are gone and the line is at `F` 56.

## 15. Mockups and screenshots

Mock ink is taken from the font skeleton at 208 px and scaled to the line (v1 took it at the line size, which dropped the alif of اسمي at 390; IV&V F-9). Typed words are placed with `right:` (2.7). Every page opens from disk with no network request (fonts are the bundled woff2 files in `flow/fonts/`); no console errors or warnings in any of them (pass 3 of `tools/compose.mjs`). Click a pad to replay its sweep, wait line or lift. Regenerate: `node program-file/baseline/flow/tools/capture.mjs` then `node program-file/baseline/flow/tools/compose.mjs` from the repo root after `npm run build`.

| File (`.html` and `.png`, at 1368 and 390) | What |
|---|---|
| `01-write-word-2` | Listen and write, "مرحبا اسمي آدم أنا من أمريكا": word 1 typed on the line and set in the answer line; word 2 written, pen lifted, the wait line 60 percent filled; Check word live, Clear live. |
| `02-ink-to-print` | Word 2 at 190 ms of its 380 ms sweep: print right of the saffron caret, ink left of it; the answer slot still waiting (it fills at 380). |
| `03-miss-w1` | Word 2 written without its two dots and checked when word 3's first stroke started: the real W1 slip ("Check the dots", "Word 2 is اِسْمي (ismī), “my name”.", the dot map), Skip word and Try again; on the line the red verdict line, the green model and red marks, and two held strokes at 35 percent (the one that fired the check and one started inside the settle time); tools disabled. At 390 the held strokes run past the pad's left edge: their points are kept (2.3). |
| `04-line-full` | "درست التجارة في جامعة القاهرة السنة الماضية": the typed words at 160 ms of their 240 ms lift (after word 4 at 1368, word 1 at 390); no nuqta yet (it appears at the margin when the lift ends, 620 ms). |
| `05-hint-shown` | Listen and answer, "Answer yes.": "One answer: “Yes, I'm a student.”", Hide hint; empty line with the nuqta at the margin. |
| `06-done-offered` | "نعم" typed and set; blanks for "أنا طالب"; the note and Done beside a disabled Check word. |
| `07-retry` | State R after Try again on word 2: word 1 typed, the missed ink and held strokes gone, the nuqta at word 2's slot; the bar shows Skip, the banner "Try again. No XP for this one." and Check word (at 390 the banner shares Skip's row and Check word takes the row below). |

Today's app for comparison: `flow/today/today-01-idle`, `today-02-word1-ink`, `today-03-word1-set-writing-word2`, `today-04-word2-miss-W1`, each at 1368 and 390 (`tools/today.mjs`), and `today-05-answer-line-rule-390` (the stray rule, 7.2).

## 16. Open points

1. Closed by R-71 (1): F-7's 240 px check is replaced for sentence items in flow (section 10); single letters and words keep it.
2. For a ruling (IV&V F-12): on an item that offers Done, an extra word that misses after a full answer makes the item a miss (6.2). This spec keeps R-55 and R-69 as written; Done in W1 would be a new scoring rule.
3. The Hint has no cost. If Cal wants a hinted answer to earn less, that is a scoring rule for a ruling, not a design change.
4. Per R-71 (4) the 139 px line ships; a "Line size" setting is opened only if the cold run or Cal's test asks for it.
5. At 390 the default 8 px ink width is heavy against 56 px letters; ink width is already a setting (3 to 20).
6. Per R-71 (3), `FLOW_ROOM` 1.3, the 0.3F word gap and `FLOW_SETTLE` 600 ms are design values for TO-30 to tune with TO-28's thresholds and the cold run on the Surface (TO-32).
7. For TO-28 and TO-30: the synthetic-ink helper drops letters below about 150 px (section 14). Any measurement or test that writes skeleton ink at the line's size (56 or 104) should take the skeleton at 208 px and scale it.
