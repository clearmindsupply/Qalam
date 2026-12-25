# Council 3, seat 05 (user): sentence line and answers

Status: IN PROGRESS (record written as I go; a resumed session skips what is here).

Build: /home/claude/review3, clean export at commit d6b97e6. `dist/index.html` opened from disk (file://) in the system Chrome 159 through Playwright, the way the README says to open it in Edge. Sizes: 1368x912 (Surface landscape), 912x1368 (Surface portrait), 390x844 (phone). Read only README.md and docs/. Pen input through CDP pen events (pointerType pen, pressure 0.55, 8 ms between samples). Speech faked with two ar-SA voices and an en-US voice; every utterance logged. Claude key left empty; api.anthropic.com blocked.

The learner's hand: strokes from the README's test hook `window.__qalam.skeletonStrokes(word, 2400, 520)` (about twice the pad's size), placed on the line at the flow layer's own size and baseline, at the diamond. Body strokes right to left, then dots and hamzas. Dots are short three-point dabs. Jitter about 1 px with a small per-stroke offset. Widths 1.0 unless stated; 0.7 and 1.3 of the print's width where stated.

## Working log (raw, folded into the findings below)

- First word set after a rest at Normal: 1214 ms and 1290 ms (miss) after the last pen-up; the saffron cue appears 480 ms after the pen-up and fills for 720 ms. Load 0.12 to 0.35.
- Word set when the next word starts: 18 ms after the lift of the next word's first stroke (load 0.3); in a six-word copy, 105, 109, 54, 55 ms (load 2.7).
- Six-word copy at 1368x912 in rest mode: line lifts after the fifth word, sixth word starts at the margin. All right first try, +6 XP.
- Listen and answer: the first word of every item waited 2106 to 2120 ms after the last pen-up (complete words: أنا, لا, أدرس, آكل, الحمص), later words 1206 to 1352 ms. Load 1.4 to 2.5.
